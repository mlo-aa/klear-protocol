import { useEffect, useMemo, useState } from "react";
import { KlearLogo } from "../components/KlearLogo";
import { caseInputs } from "../context/cases";
import { CRAFTED_CASE_IDS, VENDOR_CASE_IDS, caseContext, defaultContext, loadCase } from "../context/fixtures";
import { decodeInput } from "../decode/input";
import { render } from "../engine";
import type { Network } from "../engine/context";
import { LOCALES, type Locale } from "../i18n/format";
import { RawPanel } from "../ui/components/RawPanel";
import { Screen } from "../ui/components/TxCard";
import { buildView, safeAscii } from "../view/model";

// copy: provisional — the viewer's own controls (outside the cards).
const CHROME: Record<Locale, Record<string, string>> = {
  es: {
    title: "¿Qué estás por autorizar?",
    subtitle: "Prototipo de validación. No firma nada, no envía nada y no se conecta a ninguna red.",
    input: "Pegá un XDR en base64: transacción, entrada de autorización o preimagen",
    network: "Red",
    language: "Idioma",
    example: "Cargar un caso",
    none: "— ninguno —",
    part: "Parte del caso",
    real: "Transacción real de mainnet",
    invalid: "No se pudo leer: no es un XDR de transacción, de autorización ni una preimagen admitida.",
    failed: "No se pudo interpretar este XDR.",
    rawData: "Ver datos crudos",
    ignored: "Descripciones ignoradas por inválidas",
  },
  "pt-BR": {
    title: "O que você vai autorizar?",
    subtitle: "Protótipo de validação. Não assina nada, não envia nada e não se conecta a nenhuma rede.",
    input: "Cole um XDR em base64: transação, entrada de autorização ou pré-imagem",
    network: "Rede",
    language: "Idioma",
    example: "Carregar um caso",
    none: "— nenhum —",
    part: "Parte do caso",
    real: "Transação real da mainnet",
    invalid: "Não foi possível ler: não é um XDR de transação, de autorização nem uma pré-imagem aceita.",
    failed: "Não foi possível interpretar este XDR.",
    rawData: "Ver dados brutos",
    ignored: "Descrições ignoradas por serem inválidas",
  },
  en: {
    title: "What are you about to authorize?",
    subtitle: "Validation prototype. It signs nothing, sends nothing and connects to no network.",
    input: "Paste a base64 XDR: transaction, authorization entry or preimage",
    network: "Network",
    language: "Language",
    example: "Load a case",
    none: "— none —",
    part: "Part of the case",
    real: "Real mainnet transaction",
    invalid: "Could not read this: not a transaction, authorization entry or supported preimage XDR.",
    failed: "This XDR could not be interpreted.",
    rawData: "Show raw data",
    ignored: "Descriptions ignored as invalid",
  },
};

const ALL_CASES = [...CRAFTED_CASE_IDS, ...VENDOR_CASE_IDS];

function fromUrl() {
  const q = new URLSearchParams(location.search);
  const lang = q.get("lang") as Locale;
  const id = q.get("caso") ?? "";
  return {
    locale: LOCALES.includes(lang) ? lang : ("es" as Locale),
    caseId: ALL_CASES.includes(id) ? id : "",
    part: Math.max(0, Number(q.get("parte") ?? 1) - 1) || 0,
  };
}

export function App() {
  const initial = useMemo(fromUrl, []);
  const [locale, setLocale] = useState<Locale>(initial.locale);
  const [network, setNetwork] = useState<Network>("mainnet");
  const [caseId, setCaseId] = useState(initial.caseId);
  const [part, setPart] = useState(initial.part);
  const [typed, setTyped] = useState("");
  const ui = CHROME[locale];
  const shownNetwork: Network = caseId ? "mainnet" : network;

  const inputs = useMemo(() => (caseId ? caseInputs(loadCase(caseId)) : []), [caseId]);
  const current = inputs[part] ?? inputs[0];
  const input = current ? current.xdr : typed;
  // A case brings its own frozen state; free text is read against the default one.
  const loaded = useMemo(() => (caseId ? caseContext(loadCase(caseId)) : defaultContext(network)), [caseId, network]);

  useEffect(() => {
    const q = new URLSearchParams({ lang: locale });
    if (caseId) q.set("caso", caseId);
    if (caseId && part > 0) q.set("parte", String(part + 1));
    history.replaceState(null, "", `?${q}`);
    document.documentElement.lang = locale;
  }, [locale, caseId, part]);

  const outcome = useMemo(() => {
    const decoded = decodeInput(input);
    if (!decoded.ok) return { decoded, view: null, error: decoded.error === "empty" ? null : "invalid" };
    try {
      const result = render(loaded.context, decoded.decoded);
      return { decoded, view: buildView(result, { locale, context: loaded.context, derived: current?.derived }), error: null };
    } catch (e) {
      console.error(e);
      return { decoded, view: null, error: "failed" };
    }
  }, [input, current, loaded, locale]);

  return (
    <main>
      {/* DESIGN: Emilio — decorative only */}
      <div className="page-bg" aria-hidden="true">
        <div className="klear-atmos klear-atmos--focus">
          <i className="b" />
          <i className="b" />
          <i className="b" />
          <i className="b" />
        </div>
      </div>
      <header>
        <div className="topbar">
          {/* copy: provisional */}
          <p className="brand">
            <KlearLogo />
            Klear.
          </p>
          {/* copy: provisional — the network the input is read against; a case is always mainnet */}
          <span className="network">Stellar / {shownNetwork === "mainnet" ? "Mainnet" : "Testnet"}</span>
        </div>
        <h1>{ui.title}</h1>
        <p className="muted">{ui.subtitle}</p>
      </header>

      <div className="controls">
        <label>
          {ui.language}
          <select value={locale} onChange={(e) => setLocale(e.target.value as Locale)}>
            <option value="es">Español</option>
            <option value="pt-BR">Português (BR)</option>
            <option value="en">English</option>
          </select>
        </label>
        <label>
          {ui.network}
          <select value={shownNetwork} disabled={!!caseId} onChange={(e) => setNetwork(e.target.value as Network)}>
            <option value="mainnet">Mainnet</option>
            <option value="testnet">Testnet</option>
          </select>
        </label>
        <label>
          {ui.example}
          <select
            value={caseId}
            onChange={(e) => {
              setCaseId(e.target.value);
              setPart(0);
              setTyped("");
            }}
          >
            <option value="">{ui.none}</option>
            {ALL_CASES.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </label>
        {inputs.length > 1 && (
          <label>
            {ui.part}
            <select value={part} onChange={(e) => setPart(Number(e.target.value))}>
              {inputs.map((p, i) => (
                <option key={i} value={i}>
                  {i + 1}: {p.kind}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <label className="xdr">
        {ui.input}
        <textarea
          rows={4}
          spellCheck={false}
          value={input}
          onChange={(e) => {
            // Editing leaves the case: its overrides must not apply to other input.
            setCaseId("");
            setTyped(e.target.value);
          }}
        />
      </label>
      {current && !current.derived && <p className="muted">{ui.real}</p>}

      {loaded.documentsIgnored.length > 0 && (
        <div className="warning">
          {ui.ignored}
          <ul>
            {loaded.documentsIgnored.map((d) => (
              <li key={d} className="code">
                {safeAscii(d)}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div aria-live="polite">
        {outcome.error && <p className="warning">{ui[outcome.error]}</p>}
        {outcome.view && <Screen view={outcome.view} />}
      </div>

      {outcome.decoded.base64 && (
        <RawPanel
          title={ui.rawData}
          base64={outcome.decoded.base64}
          json={outcome.decoded.ok ? outcome.decoded.decoded.json : undefined}
        />
      )}
    </main>
  );
}
