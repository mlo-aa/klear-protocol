// All the copy of the site (landing and docs chrome). Spanish is the reference. copy: provisional
import en from "./en.json" with { type: "json" };
import es from "./es.json" with { type: "json" };

export const SITE_LANGS = ["es", "en"] as const;
export type SiteLang = (typeof SITE_LANGS)[number];
export type SiteCopy = typeof es;
export const SITE: Record<SiteLang, SiteCopy> = { es, en };
