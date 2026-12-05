// The static HTML of each route, so that lang, title and hreflang are there before any script.
import { SITE, SITE_LANGS, type SiteLang } from "../i18n/site/index.ts";
import { ORIGIN, type Page, PAGES, pathFor } from "./routes.ts";

const titleOf = (lang: SiteLang, page: Page) => {
  const { meta } = SITE[lang];
  return page === "app" ? meta.viewerTitle : page === "docs" ? meta.docsTitle : meta.title;
};

export function routePages(index: string): { file: string; html: string }[] {
  return SITE_LANGS.flatMap((lang) =>
    PAGES.map((page) => {
      const links = [
        ...SITE_LANGS.map((other) => `<link rel="alternate" hreflang="${other}" href="${ORIGIN}${pathFor(other, page)}" />`),
        `<link rel="alternate" hreflang="x-default" href="${ORIGIN}/${page}" />`,
        `<link rel="canonical" href="${ORIGIN}${pathFor(lang, page)}" />`,
      ];
      const html = index
        .replace('<html lang="es">', `<html lang="${lang}">`)
        .replace(/<title>[^<]*<\/title>/, `<title>${titleOf(lang, page)}</title>`)
        .replace("</head>", `  ${links.join("\n    ")}\n  </head>`);
      return { file: `${pathFor(lang, page).slice(1)}/index.html`, html };
    }),
  );
}
