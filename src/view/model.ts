// Turns an engine result into what the screen says. Every visible string is an Atom that states
// where it came from; components render atoms and nothing else.
import type { Context } from "../engine/context";
import type { Result } from "../engine";
import { rfc3339 } from "../engine/numbers";
import type { AuthResult, CallResult, Field, FieldValue, Source, TreeNode, VerifiedAsset } from "../engine/types";
import { formatDate, formatDecimal, type Locale } from "../i18n/format";
import {
  MESSAGES,
  findTranslation,
  messagesComplete,
  pathKey,
  phrasesOf,
  t,
  type DescriptorTranslation,
  type Messages,
} from "../i18n/translate";

export interface Atom {
  text: string;
  source: Source;
  /** how to draw it */
  as?: "address" | "issuer" | "code";
}

export interface Line {
  label: Atom;
  value: Atom[];
}

export interface CardView {
  state: "described" | "raw";
  /** language the whole card is written in (all or nothing) */
  lang: Locale;
  badge: Atom;
  hint?: Atom;
  untranslated?: Atom;
  intent?: Atom;
  lines: Line[];
  omitted?: Atom;
  warnings: Atom[];
  origin?: Atom;
  reason?: { title: Atom; text: Atom; detailTitle: Atom; detail: Atom };
  rawTitle: Atom;
  raw: Line[];
  /** a raw card shows its arguments without being asked (§6) */
  rawOpen: boolean;
}

export interface TreeView {
  card: CardView;
  inside?: Atom;
  children: TreeView[];
}

export interface AuthView {
  title: Atom;
  lines: Line[];
  warnings: Atom[];
  /** §5.2 omission rule: collapsed, never removed */
  sameAsCall?: Atom;
  tree: TreeView;
}

export interface OperationView {
  title: Atom;
  warning?: Atom;
  invocationTitle?: Atom;
  invocation?: CardView;
  json?: Atom;
  auth: AuthView[];
  noAuth?: Atom;
}

export interface ScreenView {
  /** name of the buttons that copy an address */
  copy: Atom;
  /** shown on top when the XDR was built from a case */
  example?: Atom;
  warnings: Atom[];
  title?: Atom;
  lines: Line[];
  operations: OperationView[];
  auth: AuthView[];
}

export interface ViewOptions {
  locale: Locale;
  context: Context;
  messages?: Record<Locale, Messages>;
  translations?: DescriptorTranslation[];
  /** the XDR was built from a case: its transaction header is filler, so it is not shown */
  derived?: boolean;
}

/** Escapes anything outside printable ASCII, for text that quotes untrusted input. */
export const safeAscii = (s: string) =>
  s.replace(/[^\x20-\x7e]/gu, (c) => `\\u{${c.codePointAt(0)!.toString(16)}}`);

const i18n = (text: string): Atom => ({ text, source: "i18n" });
const xdr = (text: string, as?: Atom["as"]): Atom => ({ text, source: "xdr", as });

class Builder {
  readonly all: Record<Locale, Messages>;
  /** the chosen language, or English when its file is incomplete */
  readonly locale: Locale;
  readonly fellBack: boolean;

  constructor(readonly options: ViewOptions) {
    this.all = options.messages ?? MESSAGES;
    this.fellBack = !messagesComplete(this.all[options.locale], this.all.en);
    this.locale = this.fellBack ? "en" : options.locale;
  }

  say(key: string, params?: Record<string, string | number>, lang: Locale = this.locale): Atom {
    return i18n(t(this.all[lang], key, params));
  }

  /** Decides the language of one card and how its descriptor strings are written in it. */
  private wording(call: CallResult) {
    const ref = call.descriptor;
    const original = {
      lang: this.locale,
      untranslated: this.fellBack,
      intent: (): Atom => ({ text: call.intent!, source: ref?.origin === "builtin-sac" ? "builtin-sac" : "descriptor" }),
      label: (f: Field): Atom => ({ text: f.label, source: ref?.origin === "builtin-sac" ? "builtin-sac" : "descriptor" }),
      phrase: (_f: Field, english: string): Atom => ({ text: english, source: "descriptor" }),
    };
    if (!ref || this.locale === "en") return original;

    if (ref.origin === "builtin-sac") {
      return {
        ...original,
        intent: () => this.say(`sac.${call.function}.intent`),
        label: (f: Field) => this.say(`sac.${call.function}.${f.path[0]}`),
      };
    }
    const doc = this.options.context.documents.find((d) => d.sha256 === ref.sha256);
    const tr = doc && findTranslation(doc, this.locale, this.options.translations);
    if (!doc || !tr) return { ...original, lang: "en" as Locale, untranslated: true };

    const fn = tr.functions[call.function];
    const english = (doc.functions[call.function] as { fields?: any[] }).fields ?? [];
    return {
      ...original,
      intent: () => i18n(fn.intent),
      label: (f: Field) => i18n(fn.fields[pathKey(f.path)].label),
      phrase: (f: Field, text: string) => {
        const source = english.find((e) => pathKey(e.path) === pathKey(f.path));
        const key = Object.entries(phrasesOf(source)).find(([, v]) => v === text)![0];
        return i18n(fn.fields[pathKey(f.path)].phrases![key]);
      },
    };
  }

  /** PR #2 (not merged): the issuer goes with the code wherever the code is shown. */
  private assetAtoms(asset: VerifiedAsset, lang: Locale): Atom[] {
    const code: Atom = { text: asset.code, source: "fixture:contracts", as: "code" };
    if (asset.issuer === null) return [code];
    return [code, this.say("card.issuer", {}, lang), { text: asset.issuer, source: "fixture:contracts", as: "issuer" }];
  }

  private value(v: FieldValue, phrase: (english: string) => Atom, lang: Locale): Atom[] {
    switch (v.kind) {
      case "raw":
        return [xdr(v.text, v.isAddress ? "address" : undefined)];
      case "phrase":
        return [phrase(v.text)];
      case "duration":
        return [xdr(v.text)];
      case "timestamp":
        return [xdr(rfc3339(v.seconds)!), xdr(`(${formatDate(v.seconds, lang)} UTC)`)];
      case "percent":
        return [xdr(`${formatDecimal(v.negative, v.magnitude, v.decimals - 2, lang)}%`)];
      case "amount": {
        if (v.decimals === null)
          return [
            xdr(`${v.negative ? "-" : ""}${v.magnitude}`),
            this.say("value.rawUnits", {}, lang),
            this.say("card.tokenContract", {}, lang),
            xdr(v.tokenId, "address"),
          ];
        const atoms: Atom[] = [xdr(formatDecimal(v.negative, v.magnitude, v.decimals, lang))];
        if (v.asset) return [...atoms, ...this.assetAtoms(v.asset, lang)];
        // A Wasm token has no issuer; its contract ID is what tells same-symbol tokens apart.
        if (v.symbol !== null)
          atoms.push(
            { text: v.symbol, source: v.metadataSource!, as: "code" },
            this.say("card.tokenContract", {}, lang),
            xdr(v.tokenId, "issuer"),
          );
        else atoms.push(xdr(v.tokenId, "address"));
        if (v.unverified) atoms.push(this.say("value.unverified", {}, lang));
        return atoms;
      }
    }
  }

  card(call: CallResult): CardView {
    const words = this.wording(call);
    const lang = words.lang;
    const say = (key: string, params?: Record<string, string | number>) => this.say(key, params, lang);

    const head: Line[] = [];
    if (call.kind === "call") {
      head.push({ label: say("card.contract"), value: [xdr(call.contract, "address")] });
      if (call.asset) {
        const value =
          call.asset.issuer === null
            ? [{ ...say("card.asset.native"), source: "fixture:contracts" as Source }]
            : this.assetAtoms(call.asset, lang);
        head.push({ label: say("card.asset"), value });
      }
      head.push({ label: say("card.function"), value: [xdr(call.function, "code")] });
    }

    const raw: Line[] = call.raw.map((r, index) => ({
      label: r.name === null ? say("card.argument", { index }) : { text: r.name, source: "xdr", as: "code" },
      value: [xdr(r.value, r.isAddress ? "address" : "code")],
    }));

    const card: CardView = {
      state: call.described ? "described" : "raw",
      lang,
      // copy: provisional — state words (state.*). Never "verified": only a matching description was checked.
      badge: say(call.described ? "state.described" : "state.raw"),
      untranslated: words.untranslated ? this.say("card.untranslated", {}, this.options.locale) : undefined,
      lines: head,
      warnings: [],
      rawTitle: raw.length ? say("card.raw") : say("card.noArguments"),
      raw,
      rawOpen: !call.described,
    };
    if (call.kind === "create") card.intent = say("card.creation");

    if (!call.described) {
      card.reason = {
        title: say("reason.title"),
        text: say(`reason.${call.reason!.code}`),
        detailTitle: say("reason.detail"),
        detail: i18n(safeAscii(call.reason!.text)),
      };
      return card;
    }

    card.hint = say("state.described.hint");
    card.intent = words.intent();
    card.lines = [
      ...call.fields.map((f) => ({
        label: words.label(f),
        value: this.value(f.value, (english) => words.phrase(f, english), lang),
      })),
      ...head,
    ];
    if (call.omitted > 0) card.omitted = say("card.omitted", { count: call.omitted });
    card.origin =
      call.descriptor!.origin === "builtin-sac"
        ? say("card.origin.builtin")
        : say("card.origin.document", { file: safeAscii(call.descriptor!.origin === "document" ? call.descriptor!.file : "") });

    const own = call.fields.find((f) => f.value.kind === "amount" && f.value.tokenId === call.contract);
    if (call.function === "approve" && own?.value.kind === "amount")
      card.warnings.push(say(own.value.magnitude === 0n ? "warning.approveZero" : "warning.approve"));
    if (call.descriptor!.origin === "builtin-sac" && call.function === "trust") card.warnings.push(say("warning.trust"));
    return card;
  }

  tree(node: TreeNode): TreeView {
    return {
      card: this.card(node.call),
      inside: node.subInvocations.length ? this.say("auth.inside") : undefined,
      children: node.subInvocations.map((n) => this.tree(n)),
    };
  }

  auth(a: AuthResult, index: number): AuthView {
    const c = a.credentials;
    const who = c.kind === "source_account" ? "auth.who.source_account" : c.address ? "auth.who.address" : "auth.who.unknown";
    const lines: Line[] = [{ label: this.say(c.address ? who : "auth.who.unknown"), value: c.address ? [xdr(c.address, "address")] : [] }];
    if (c.signatureExpirationLedger !== undefined)
      lines.push({ label: this.say("auth.expiration"), value: [xdr(String(c.signatureExpirationLedger))] });
    const warnings: Atom[] = [];
    if (c.kind === "address_legacy" && c.address) warnings.push(this.say("auth.legacyNote"));
    if (c.kind === "address_with_delegates") warnings.push(this.say("auth.delegatesNote"));
    return {
      title: this.say("auth.title", { index: index + 1 }),
      lines,
      warnings,
      sameAsCall: a.omittable ? this.say("auth.sameAsCall") : undefined,
      tree: this.tree(a.tree),
    };
  }

  screen(result: Result): ScreenView {
    const view: ScreenView = { copy: this.say("ui.copy"), warnings: [], lines: [], operations: [], auth: [] };
    // copy: provisional
    if (this.options.derived) view.example = this.say("tx.example");
    if (result.type !== "transaction") {
      if (result.type === "preimage" && result.networkMismatch) view.warnings.push(this.say("tx.networkMismatch"));
      view.auth = [this.auth(result.entry, 0)];
      return view;
    }
    if (!this.options.derived) {
      view.title = this.say("tx.title");
      view.lines.push({ label: this.say("tx.source"), value: [xdr(result.source, "address")] });
      if (result.feeSource) view.lines.push({ label: this.say("tx.feeSource"), value: [xdr(result.feeSource, "address")] });
      view.lines.push({ label: this.say("tx.fee"), value: [xdr(result.fee)] });
      if (result.memo !== "none") view.lines.push({ label: this.say("tx.memo"), value: [xdr(JSON.stringify(result.memo), "code")] });
    }
    view.operations = result.operations.map((op, i): OperationView => {
      const title = this.say("tx.operation", { index: i + 1 });
      if (op.kind === "classic")
        return { title, warning: this.say("tx.classic"), json: xdr(JSON.stringify(op.json, null, 2), "code"), auth: [] };
      const auth = op.auth.map((a, j) => this.auth(a, j));
      if (op.kind === "other_host_function")
        return { title, warning: this.say("tx.otherHost"), json: xdr(JSON.stringify(op.json, null, 2), "code"), auth };
      return {
        title,
        invocationTitle: this.say("tx.invocation"),
        invocation: this.card(op.invocation),
        auth,
        noAuth: auth.length ? undefined : this.say("auth.none"),
      };
    });
    return view;
  }
}

export const buildView = (result: Result, options: ViewOptions): ScreenView => new Builder(options).screen(result);
