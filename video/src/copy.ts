// Video-only lines live in ../i18n; everything the site already says comes from the site's files.
import en from "../i18n/en.json";
import es from "../i18n/es.json";
import cardsEn from "../../src/i18n/locales/en.json";
import cardsEs from "../../src/i18n/locales/es.json";
import siteEn from "../../src/i18n/site/en.json";
import siteEs from "../../src/i18n/site/es.json";

export type Lang = "en" | "es";

export const COPY = {
  en: { ...en, line1: siteEn.hero.title1, line2: siteEn.hero.title2, described: cardsEn["state.described"], raw: cardsEn["state.raw"] },
  es: { ...es, line1: siteEs.hero.title1, line2: siteEs.hero.title2, described: cardsEs["state.described"], raw: cardsEs["state.raw"] },
} satisfies Record<Lang, Record<string, string>>;
