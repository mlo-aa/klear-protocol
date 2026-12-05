import { lazy, Suspense, useEffect, useMemo } from "react";
import types from "../lib/types.ts?raw";
import type { SiteLang } from "../i18n/site";
import { Footer, Nav } from "../site/Chrome";
import { SiteProvider, useSite } from "../site/context";
import { CodeBlock } from "./CodeBlock";
import { sections } from "./content";
import { render } from "./markdown";

// The engine and its wasm load only after the text is on screen.
const Demo = lazy(() => import("./Demo"));

function Page() {
  const { lang, copy } = useSite();
  const list = useMemo(() => sections(lang), [lang]);

  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <div className="landing docs theme-light" id="top">
      <Nav compact />
      <div className="docs__layout">
        <nav className="docs__side" aria-label={copy.docs.sections}>
          <span className="t-label">{copy.docs.sections}</span>
          <ul>
            {list.map((s) => (
              <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>
            ))}
          </ul>
        </nav>
        <main className="docs__main">
          {list.map((section, n) => (
            <section key={section.id} id={section.id}>
              {n === 0 ? <h1>{section.title}</h1> : <h2>{section.title}</h2>}
              {section.blocks.map((block, i) => {
                if (block.kind !== "marker") return render(block, i);
                if (block.name === "types")
                  return (
                    <div key={i}>
                      <p>{copy.docs.field}:</p>
                      <CodeBlock lang="ts" code={types.trim()} />
                    </div>
                  );
                return (
                  <figure key={i} className="docs__demo">
                    <figcaption><strong>{copy.docs.demoTitle}</strong> {copy.docs.demoNote}</figcaption>
                    <div className="docs__stage" tabIndex={0}>
                      <Suspense fallback={<p>{copy.docs.loading}</p>}>
                        <Demo lang={lang} />
                      </Suspense>
                    </div>
                  </figure>
                );
              })}
            </section>
          ))}
        </main>
      </div>
      <Footer />
    </div>
  );
}

export const Docs = ({ lang }: { lang: SiteLang }) => (
  <SiteProvider lang={lang} page="docs">
    <Page />
  </SiteProvider>
);
