// /es, /en and their /docs and /app pages. No router: every link is a full page load.
import { SITE_LANGS, type SiteLang } from "../i18n/site/index.ts";

export type Page = "" | "docs" | "app";
export const PAGES: Page[] = ["", "docs", "app"];
export const ORIGIN = "https://klear-protocol.vercel.app";

export const pathFor = (lang: SiteLang, page: Page) => (page ? `/${lang}/${page}` : `/${lang}`);

/** The first browser language the site speaks; Spanish otherwise. */
export function preferredLang(browser: readonly string[]): SiteLang {
  for (const tag of browser) {
    const base = tag.toLowerCase().split("-")[0] as SiteLang;
    if (SITE_LANGS.includes(base)) return base;
  }
  return "es";
}

export type Route = { lang: SiteLang; page: Page } | { redirect: string };

export function resolve(url: { pathname: string; search: string; hash: string }, browser: readonly string[]): Route {
  const parts = url.pathname.split("/").filter(Boolean);
  const prefixed = SITE_LANGS.includes(parts[0] as SiteLang);
  const rest = prefixed ? parts.slice(1) : parts;
  let page: Page = PAGES.includes(rest[0] as Page) ? (rest[0] as Page) : "";
  if (prefixed && rest.length === (page ? 1 : 0)) return { lang: parts[0] as SiteLang, page };

  // Viewer links shared before there were languages (/?caso=…, /app?lang=en) keep working.
  const query = new URLSearchParams(url.search);
  if (!page && ["caso", "lang", "parte"].some((k) => query.has(k))) page = "app";
  const asked = query.get("lang") as SiteLang;
  let lang = prefixed ? (parts[0] as SiteLang) : preferredLang(browser);
  if (!prefixed && SITE_LANGS.includes(asked)) {
    lang = asked;
    query.delete("lang");
  }
  const search = query.toString();
  return { redirect: pathFor(lang, page) + (search ? `?${search}` : "") + url.hash };
}
