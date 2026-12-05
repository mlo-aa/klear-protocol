import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import sample from "../vendor/khadevs-cases/real/blend-submit.json";
import { describeScreen } from "../src/lib/describe";
import { Screen } from "../src/ui/components/TxCard";
import demoEn from "../examples/wallet-demo/i18n/en.json";
import demoEs from "../examples/wallet-demo/i18n/es.json";
import { sections, SECTION_IDS } from "../src/docs/content";
import { SITE } from "../src/i18n/site";
import viewerEn from "../src/i18n/viewer/en.json";
import viewerEs from "../src/i18n/viewer/es.json";
import viewerPt from "../src/i18n/viewer/pt-BR.json";
import { Landing } from "../src/landing/Landing";
import { routePages } from "../src/site/head";
import { preferredLang, resolve } from "../src/site/routes";

const shape = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(shape)
    : value && typeof value === "object"
      ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, shape(v)]))
      : typeof value;
const at = (path: string, browser = ["fr-FR"]) => {
  const url = new URL(path, "https://x.test");
  return resolve(url, browser);
};

describe("site", () => {
  it("has the same keys in every language", () => {
    expect(shape(SITE.en)).toEqual(shape(SITE.es));
    expect(shape(viewerEn)).toEqual(shape(viewerEs));
    expect(shape(viewerPt)).toEqual(shape(viewerEs));
    expect(shape(demoEn)).toEqual(shape(demoEs));
  });

  it("picks the browser's language, Spanish otherwise", () => {
    expect(preferredLang(["en-US", "es"])).toBe("en");
    expect(preferredLang(["pt-BR", "es-AR"])).toBe("es");
    expect(preferredLang(["fr"])).toBe("es");
    expect(at("/", ["en-GB"])).toEqual({ redirect: "/en" });
    expect(at("/docs#types")).toEqual({ redirect: "/es/docs#types" });
  });

  it("serves the prefixed routes and keeps old viewer links working", () => {
    expect(at("/en/docs")).toEqual({ lang: "en", page: "docs" });
    expect(at("/es/app?caso=blend-submit")).toEqual({ lang: "es", page: "app" });
    expect(at("/?caso=blend-submit")).toEqual({ redirect: "/es/app?caso=blend-submit" });
    expect(at("/app?lang=en&caso=blend-submit")).toEqual({ redirect: "/en/app?caso=blend-submit" });
    expect(at("/app?lang=pt-BR")).toEqual({ redirect: "/es/app?lang=pt-BR" });
    expect(at("/en/nothing")).toEqual({ redirect: "/en" });
  });

  it("writes lang, title and hreflang into each route's HTML", () => {
    const pages = routePages('<html lang="es"><head><title>x</title></head></html>');
    expect(pages.map((p) => p.file)).toEqual(["es/index.html", "es/docs/index.html", "es/app/index.html", "en/index.html", "en/docs/index.html", "en/app/index.html"]);
    const docs = pages.find((p) => p.file === "en/docs/index.html")!.html;
    expect(docs).toContain('<html lang="en">');
    expect(docs).toContain(`<title>${SITE.en.meta.docsTitle}</title>`);
    expect(docs).toContain('hreflang="es" href="https://klear-protocol.vercel.app/es/docs"');
    expect(docs).toContain('hreflang="x-default" href="https://klear-protocol.vercel.app/docs"');
  });

  it("builds both docs from INTEGRATION.md with the same sections", () => {
    for (const lang of ["es", "en"] as const) {
      expect(sections(lang).map((s) => s.id)).toEqual(SECTION_IDS);
      expect(sections(lang).flatMap((s) => s.blocks).filter((b) => b.kind === "marker").map((b) => b.name)).toEqual(["demo", "types"]);
    }
  });

  it("renders the English landing without Spanish copy", () => {
    const html = renderToStaticMarkup(<Landing lang="en" />);
    expect(html).toContain("Know what you sign.");
    expect(html).toContain('href="/en/docs"');
    expect(html).not.toMatch(/Sabé|Firmá|Probar|Descripci|Comisión/);
  });
});

describe("copy buttons", () => {
  it("are named in the screen's language", async () => {
    for (const [lang, label] of [["es", "Copiar"], ["pt-BR", "Copiar"], ["en", "Copy"]] as const) {
      const { screen } = await describeScreen(sample.envelope_xdr, { network: "mainnet", lang });
      const html = renderToStaticMarkup(<Screen view={screen} />);
      expect(html).toContain(`aria-label="${label}"`);
      expect(html).not.toContain("Copiar / Copy");
    }
  });
});
