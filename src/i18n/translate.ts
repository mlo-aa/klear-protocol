// PROPOSAL: not in draft. The draft is English only (§Limitations). See docs/proposals/i18n-layer.md.
// Inspired by ERC-8346: translations are bound to the descriptor's hash and are all-or-nothing.
import type { DescriptorDocument } from "../engine/validate";
import en from "./locales/en.json";
import es from "./locales/es.json";
import ptBR from "./locales/pt-BR.json";
import type { Locale } from "./format";

export type Messages = Record<string, string>;

export const MESSAGES: Record<Locale, Messages> = { en, es, "pt-BR": ptBR };

export interface DescriptorTranslation {
  $locale: string;
  $status: string;
  descriptorSha256: string;
  functions: Record<string, { intent: string; fields: Record<string, { label: string; phrases?: Record<string, string> }> }>;
}

const files = import.meta.glob("./descriptors/*/*.json", { eager: true, import: "default" }) as Record<
  string,
  DescriptorTranslation
>;
export const DESCRIPTOR_TRANSLATIONS = Object.values(files);

const placeholders = (s: string) => (s.match(/\{[^}]*\}/g) ?? []).sort().join();

/** Every key of `en`, with the same placeholders. */
export function messagesComplete(messages: Messages, base: Messages = en): boolean {
  return Object.keys(base).every(
    (k) => k.startsWith("$") || (typeof messages[k] === "string" && messages[k] !== "" && placeholders(messages[k]) === placeholders(base[k])),
  );
}

export function t(messages: Messages, key: string, params: Record<string, string | number> = {}): string {
  const text = messages[key];
  if (text === undefined) throw new Error(`missing message ${key}`);
  return text.replace(/\{(\w+)\}/g, (_, name) => String(params[name]));
}

/** The key a field path has in a translation file. */
export const pathKey = (path: (string | number)[]) => path.join(".");

const sameKeys = (a: object, b: object) => Object.keys(a).sort().join("\n") === Object.keys(b).sort().join("\n");

/** English phrases of a field: `bool` as true/false, `enum` by key. */
export function phrasesOf(field: any): Record<string, string> {
  if (field.format === "bool") return { true: field.true, false: field.false };
  if (field.format === "enum") return field.values;
  return {};
}

/** All or nothing: the translation covers exactly the document's strings, placeholders included. */
export function translationValid(doc: DescriptorDocument, tr: DescriptorTranslation): boolean {
  if (tr.descriptorSha256 !== doc.sha256 || !sameKeys(tr.functions, doc.functions)) return false;
  const ok = (source: string, target: unknown) =>
    typeof target === "string" && target !== "" && placeholders(source) === placeholders(target);
  return Object.entries(doc.functions as Record<string, any>).every(([name, fn]) => {
    const target = tr.functions[name];
    const fields: any[] = fn.fields ?? [];
    if (!ok(fn.intent, target.intent) || !sameKeys(target.fields, Object.fromEntries(fields.map((f) => [pathKey(f.path), 0]))))
      return false;
    return fields.every((f) => {
      const translated = target.fields[pathKey(f.path)];
      const phrases = phrasesOf(f);
      return (
        ok(f.label, translated.label) &&
        sameKeys(translated.phrases ?? {}, phrases) &&
        Object.entries(phrases).every(([k, v]) => ok(v, translated.phrases![k]))
      );
    });
  });
}

export const findTranslation = (
  doc: DescriptorDocument,
  locale: Locale,
  all: DescriptorTranslation[] = DESCRIPTOR_TRANSLATIONS,
): DescriptorTranslation | undefined => all.find((tr) => tr.$locale === locale && translationValid(doc, tr));
