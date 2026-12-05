// Self-hosted fonts: no request leaves the machine.
import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "../ui/tokens/tokens.css";
import { SITE } from "../i18n/site";
import { resolve } from "../site/routes";

// /es and /en, each with a landing, /docs and /app; no router. Every page loads its own CSS,
// because the viewer styles use global selectors, and only /app and /docs download the wasm codec.
const route = resolve(window.location, navigator.languages ?? [navigator.language]);

if ("redirect" in route) window.location.replace(route.redirect);
else {
  const { lang, page } = route;
  document.documentElement.lang = lang;
  const { meta } = SITE[lang];
  document.title = page === "app" ? meta.viewerTitle : page === "docs" ? meta.docsTitle : meta.title;
  if (page === "app") void import("./viewer");
  else if (page === "docs") void import("../docs").then((m) => m.mount(lang));
  else void import("../landing").then((m) => m.mount(lang));
}
