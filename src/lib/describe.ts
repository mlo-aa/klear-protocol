// The public layer: it calls the same decode → engine → view steps as the web app and
// reshapes the result. It decides nothing about how an XDR is read.
import { addContracts, addTokens, buildContext } from "../context/build";
import { defaultSources, loadSpec } from "../context/default";
import { decodeInput } from "../decode/input";
import { decodeStream } from "../decode/xdr";
import { render } from "../engine";
import { MESSAGES, t } from "../i18n/translate";
import { buildView, safeAscii, type Atom, type AuthView, type CardView, type Line, type ScreenView, type TreeView } from "../view/model";
import type {
  DescribeOptions,
  KlearAuthorization,
  KlearCard,
  KlearContext,
  KlearErrorCode,
  KlearResult,
  KlearRow,
} from "./types.js";
import { init } from "./wasm.js";

export class KlearError extends Error {
  constructor(readonly code: KlearErrorCode, cause?: unknown) {
    super(`klear: ${code}`, { cause });
    this.name = "KlearError";
  }
}

function loadContext(network: DescribeOptions["network"], extra: KlearContext = {}) {
  const base = defaultSources(network);
  const own = (extra.descriptors ?? []).map((d) => ({ file: d.name, text: () => d.json }));
  const loaded = buildContext(network, base.contracts, base.tokens, [...base.descriptors, ...own], loadSpec);
  for (const [id, record] of Object.entries(extra.contracts ?? {})) {
    const spec = record.kind === "wasm" ? record.spec : undefined;
    addContracts(
      loaded.context.contracts,
      { [id]: record.kind === "wasm" ? { kind: "wasm", wasm_hash: record.wasmHash } : record },
      (hash) => {
        if (!spec) return loadSpec(hash);
        try {
          return { entries: "entries" in spec ? (spec.entries as any[]) : decodeStream("ScSpecEntry", spec.contractspecv0) };
        } catch (e) {
          return { error: (e as Error).message };
        }
      },
    );
  }
  addTokens(loaded.context.tokens, extra.tokens);
  return loaded;
}

const text = (atom: Atom | undefined) => atom?.text ?? null;

const row = (line: Line): KlearRow => ({
  label: line.label.text,
  value: line.value.map((a) => a.text).join(" "),
  parts: line.value.map((a) => (a.as ? { text: a.text, kind: a.as } : { text: a.text })),
});

type Place = Pick<KlearCard, "operation" | "operationTitle" | "authorization" | "depth">;

const card = (view: CardView, place: Place): KlearCard => ({
  state: view.state,
  badge: view.badge.text,
  lang: view.lang,
  intent: text(view.intent),
  rows: view.lines.map(row),
  warnings: view.warnings.map((w) => w.text),
  notices: [view.untranslated, view.omitted].flatMap((a) => (a ? [a.text] : [])),
  hint: text(view.hint),
  origin: text(view.origin),
  reason: view.reason
    ? {
        title: view.reason.title.text,
        text: view.reason.text.text,
        detailTitle: view.reason.detailTitle.text,
        detail: view.reason.detail.text,
      }
    : null,
  rawTitle: view.rawTitle.text,
  rawRows: view.raw.map(row),
  ...place,
});

function toResult(screen: ScreenView, options: DescribeOptions): Pick<KlearResult, "transaction" | "warnings" | "cards"> {
  const say = (key: string) => t(MESSAGES[options.lang], key);
  const cards: KlearCard[] = [];

  const addTree = (tree: TreeView, place: Place) => {
    const c = card(tree.card, place);
    if (tree.inside) c.notices.push(tree.inside.text);
    cards.push(c);
    for (const child of tree.children) addTree(child, { ...place, depth: place.depth + 1 });
  };
  const addAuth = (auth: AuthView, operation: number | null, operationTitle: string | null) => {
    const authorization: KlearAuthorization = {
      title: auth.title.text,
      rows: auth.lines.map(row),
      warnings: auth.warnings.map((w) => w.text),
      repeatsCall: !!auth.sameAsCall,
    };
    addTree(auth.tree, { operation, operationTitle, authorization, depth: 0 });
  };

  screen.operations.forEach((op, operation) => {
    const place: Place = { operation, operationTitle: op.title.text, authorization: null, depth: 0 };
    if (op.invocation) {
      const c = card(op.invocation, place);
      if (op.noAuth) c.notices.push(op.noAuth.text);
      cards.push(c);
    } else {
      // Classic operations and contract creation have no card in the viewer, only their JSON.
      // Here they get a raw card, so a wallet that lists the cards cannot miss them.
      cards.push({
        state: "raw",
        badge: say("state.raw"),
        lang: options.lang,
        intent: null,
        rows: [],
        warnings: op.warning ? [op.warning.text] : [],
        notices: [],
        hint: null,
        origin: null,
        reason: null,
        rawTitle: say("card.raw"),
        rawRows: op.json ? [row({ label: { text: "XDR-JSON", source: "xdr" }, value: [op.json] })] : [],
        ...place,
      });
    }
    op.auth.forEach((a) => addAuth(a, operation, op.title.text));
  });
  screen.auth.forEach((a) => addAuth(a, null, null));

  return {
    transaction: screen.title ? { title: screen.title.text, rows: screen.lines.map(row) } : null,
    warnings: screen.warnings.map((w) => w.text),
    cards,
  };
}

/** The result together with the screen model that <KlearView> draws. */
export async function describeScreen(xdr: string, options: DescribeOptions) {
  await init();
  const decoded = decodeInput(xdr);
  if (!decoded.ok) throw new KlearError(decoded.error);
  try {
    const { context, documentsIgnored } = loadContext(options.network, options.context);
    const engine = render(context, decoded.decoded);
    const screen = buildView(engine, { locale: options.lang, context });
    const result: KlearResult = {
      type: engine.type,
      network: options.network,
      lang: options.lang,
      ...toResult(screen, options),
      ignoredDescriptors: documentsIgnored.map(safeAscii),
    };
    return { screen, result };
  } catch (e) {
    throw new KlearError("failed", e);
  }
}

export const describe = async (xdr: string, options: DescribeOptions): Promise<KlearResult> =>
  (await describeScreen(xdr, options)).result;
