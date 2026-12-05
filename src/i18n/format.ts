// Localised presentation of values that already passed validation. No floats: amounts are
// formatted from BigInt and digit strings.
import { splitScaled } from "../engine/numbers";

export const LOCALES = ["es", "pt-BR", "en"] as const;
export type Locale = (typeof LOCALES)[number];

// copy: provisional — DESIGN: Emilio. es-CR vs es-419 is an open question.
export const NUMBER_LOCALE: Record<Locale, string> = { es: "es-CR", "pt-BR": "pt-BR", en: "en-US" };

const decimalSeparator = (locale: Locale) =>
  new Intl.NumberFormat(NUMBER_LOCALE[locale]).formatToParts(1.5).find((p) => p.type === "decimal")!.value;

/** magnitude / 10^decimals, exact, with the locale's grouping and decimal separator. */
export function formatDecimal(negative: boolean, magnitude: bigint, decimals: number, locale: Locale): string {
  const { integer, fraction } = splitScaled(magnitude, decimals);
  const grouped = new Intl.NumberFormat(NUMBER_LOCALE[locale]).format(BigInt(integer));
  const body = fraction ? `${grouped}${decimalSeparator(locale)}${fraction}` : grouped;
  return negative && magnitude !== 0n ? `-${body}` : body;
}

/** Readable UTC date, shown next to the RFC 3339 form that §3.2 requires. */
export const formatDate = (seconds: bigint, locale: Locale): string =>
  new Intl.DateTimeFormat(NUMBER_LOCALE[locale], { dateStyle: "long", timeStyle: "medium", timeZone: "UTC" }).format(
    new Date(Number(seconds) * 1000),
  );
