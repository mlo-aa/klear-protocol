// A pretend wallet: it shows Klear before "signing". It holds no keys, signs nothing and
// sends nothing. Its copy is in ./i18n (provisional). `?lang=en` or the selector change the language.
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import type { KlearResult } from "klear-protocol";
import { KlearView } from "klear-protocol/react";
import "klear-protocol/styles.css";
import "./demo.css";
import en from "./i18n/en.json";
import es from "./i18n/es.json";
import { SAMPLES } from "./samples";

type Sample = (typeof SAMPLES)[number];
type Lang = "es" | "en";
const COPY: Record<Lang, typeof es> = { es, en };

/** `?lang=`, else the browser's language, else Spanish. */
function initialLang(): Lang {
  const asked = new URLSearchParams(location.search).get("lang") ?? navigator.language;
  return asked.toLowerCase().startsWith("en") ? "en" : "es";
}

function Confirm({ sample, lang, onClose }: { sample: Sample; lang: Lang; onClose: (confirmed: boolean) => void }) {
  const copy = COPY[lang];
  const [result, setResult] = useState<KlearResult>();
  const undescribed = result?.cards.filter((c) => c.state === "raw").length ?? 0;
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="title">
      <h2 id="title">{copy.ask}</h2>
      <div className="scroll">
        <KlearView xdr={sample.xdr} network="mainnet" lang={lang} onResult={setResult} onError={() => setResult(undefined)} />
      </div>
      {undescribed > 0 && <p className="note">{copy.undescribed.replace("{count}", String(undescribed))}</p>}
      <div className="actions">
        <button type="button" onClick={() => onClose(false)}>{copy.cancel}</button>
        {/* Disabled until there is something on screen to read. */}
        <button type="button" className="primary" disabled={!result} onClick={() => onClose(true)}>
          {copy.confirm}
        </button>
      </div>
    </div>
  );
}

function Wallet({ lang: first }: { lang: Lang }) {
  const [lang, setLang] = useState(first);
  const [asking, setAsking] = useState<Sample>();
  const [last, setLast] = useState<"confirmed" | "cancelled">();
  const copy = COPY[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = copy.title;
  }, [lang, copy]);

  return (
    <main>
      <label className="lang">
        {copy.language}
        <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
          <option value="es">Español</option>
          <option value="en">English</option>
        </select>
      </label>
      <h1>{copy.heading}</h1>
      <p>{copy.intro}</p>
      <ul>
        {SAMPLES.map((sample) => (
          <li key={sample.id}>
            <span>{copy.samples[sample.id as keyof typeof copy.samples]}</span>
            <button type="button" onClick={() => setAsking(sample)}>{copy.sign}</button>
          </li>
        ))}
      </ul>
      <p role="status">{last && copy[last]}</p>
      {asking && (
        <Confirm
          key={asking.id}
          sample={asking}
          lang={lang}
          onClose={(confirmed) => {
            setLast(confirmed ? "confirmed" : "cancelled");
            setAsking(undefined);
          }}
        />
      )}
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Wallet lang={initialLang()} />
  </StrictMode>,
);
