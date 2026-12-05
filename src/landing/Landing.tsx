// The landing page ("/"). Markup and copy from design/landing/reference and SPEC §7.
// All copy here is provisional. The viewers drawn on this page are static pictures with
// sample data: nothing on it is decoded. copy: provisional
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import card800 from "../../design/landing/images/card-glass-800.webp";
import card1152 from "../../design/landing/images/card-glass-1152.webp";
import hero800 from "../../design/landing/images/hero-glass-800.webp";
import hero1600 from "../../design/landing/images/hero-glass-1600.webp";
import { KlearLogo } from "../components/KlearLogo";
import { initMotion } from "./motion";
import { SAMPLE_XDR } from "./xdr";

const GITHUB = "https://github.com/mlo-aa/klear-protocol";
const vars = (v: Record<string, number>) => v as CSSProperties;

const TryViewer = ({ className = "" }: { className?: string }) => (
  <a href="/app" className={`btn btn--primary ${className}`}>Probar el viewer</a>
);

const GitHubButton = ({ kind = "secondary", className = "" }: { kind?: "primary" | "secondary"; className?: string }) => (
  <a href={GITHUB} className={`btn btn--${kind} ${className}`} rel="noopener">Ver en GitHub</a>
);

const NavLinks = ({ onClick }: { onClick?: () => void }) => (
  <>
    <a href="#como-funciona" onClick={onClick}>Cómo funciona</a>
    <a href="#wallets" onClick={onClick}>Para wallets</a>
    <a href={GITHUB} rel="noopener" onClick={onClick}>GitHub</a>
  </>
);

const Atmosphere = ({ kind }: { kind: "through" | "focus" }) => (
  <div className={`atmos klear-atmos klear-atmos--${kind}`} aria-hidden="true">
    <i className="b" /><i className="b" /><i className="b" /><i className="b" />
  </div>
);

const Title = ({ size = "t-h2", lines }: { size?: string; lines: [string, string] }) => (
  <h2 className={`${size} two-tone`}>
    <span>{lines[0]}</span>
    <span>{lines[1]}</span>
  </h2>
);

const stroke = { fill: "none", stroke: "currentColor", "aria-hidden": true } as const;
const DocIcon = () => (
  <svg viewBox="0 0 16 16" strokeWidth="1.3333" {...stroke}><path d="M4 1.5h5.5L13 5v9.5H4zM9.5 1.5V5H13M6 8h5M6 11h5" /></svg>
);
const CodeIcon = () => (
  <svg viewBox="0 0 16 16" strokeWidth="1.3333" strokeLinecap="round" strokeLinejoin="round" {...stroke}>
    <path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5M9 3l-2 10" />
  </svg>
);
const ClipboardIcon = () => (
  <svg viewBox="0 0 24 24" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" {...stroke}>
    <rect width="8" height="4" x="8" y="2" rx="1" />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
  </svg>
);

const Badge = ({ raw, step }: { raw?: boolean; step?: number }) => (
  <p className={`kv__badge kv__badge--${raw ? "raw" : "described"}${step ? " kv-step" : ""}`} style={step ? vars({ "--s": step }) : undefined}>
    {raw ? <CodeIcon /> : <DocIcon />}
    {raw ? "Sin descripción — vista técnica" : "Con descripción"}
  </p>
);

type Row = [term: string, value: string, mono?: "m"];

const DESCRIBED = {
  title: "Enviar tokens",
  label: "Monto",
  value: "250,00 USDC",
  rows: [["Red", "Stellar · Testnet"], ["Operación", "Pago"], ["Destinatario", "GBX4…7K2A", "m"], ["Comisión", "0,00001 XLM"]] as Row[],
  note: "Hay una descripción que coincide con esta llamada. Eso no garantiza que el contrato sea honesto.",
};
const RAW = {
  title: "Llamar a contrato",
  label: "Datos",
  value: "Sin descripción",
  rows: [["Red", "Stellar · Testnet"], ["Función", "transfer"], ["Contrato", "CDLZ…YSC5", "m"], ["Argumentos", "3 (ver datos originales)"]] as Row[],
  note: "No hay una descripción para esta llamada. Estás viendo los datos originales: revisalos con cuidado antes de firmar.",
};

/** The sample viewer. With `assemble`, each piece appears at its own point of the scroll. */
function SampleViewer({ raw, assemble }: { raw?: boolean; assemble?: boolean }) {
  const data = raw ? RAW : DESCRIBED;
  const at = (s: number, className = "") =>
    assemble ? { className: `${className} kv-step`.trim(), style: vars({ "--s": s }) } : { className: className || undefined };
  return (
    <div className="kv theme-light">
      <div {...at(0.26, "kv__top")}>
        <p className="kv__brand"><KlearLogo height={20} />Klear.</p>
        <span className="kv__net">Stellar / Testnet</span>
      </div>
      <p {...at(0.32, "kv__title")}>¿Qué estás por autorizar?</p>
      <article {...at(0.38, raw ? "kv__card kv__card--raw" : "kv__card")}>
        <p {...at(0.42, "kv__card-title")}>{data.title}</p>
        <Badge raw={raw} step={assemble ? 0.48 : undefined} />
        <div {...at(0.54, "kv__amount")}>
          <span className="l">{data.label}</span>
          <span className="v">{data.value}</span>
        </div>
        <hr />
        <dl>
          {data.rows.map(([term, value, mono], i) => (
            <div key={term} {...at(0.6 + i * 0.06, "kv__row")}>
              <dt>{term}</dt>
              <dd className={mono}>{value}</dd>
            </div>
          ))}
        </dl>
        <p {...at(0.84, "kv__note")}>{data.note}</p>
      </article>
    </div>
  );
}

function Step({ index, number, title, text, icon }: { index: number; number: string; title: string; text: string; icon: ReactNode }) {
  return (
    <article className="step tilt" data-step={index}>
      <span className="t-number">{number}</span>
      <div className="step__body">
        <span className="icon-chip">{icon}</span>
        <h3 className="t-card">{title}</h3>
        <p className="t-small">{text}</p>
      </div>
    </article>
  );
}

const STATS: { label: string; value: string; text: string; count?: boolean }[] = [
  { label: "LICENCIA", value: "Apache-2.0", text: "Open source" },
  { label: "RED", value: "Sin red", text: "No hace llamadas a la red" },
  { label: "IDIOMAS", value: "3", text: "es · pt-BR · en", count: true },
  { label: "PRUEBAS", value: "170", text: "Pruebas automatizadas", count: true },
];

export function Landing() {
  const root = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState(false);
  const close = () => setMenu(false);

  useEffect(() => {
    // The page is rendered by script, so a link to an anchor has to be applied here.
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    return initMotion(root.current!);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  return (
    <div className="landing theme-light" id="top" ref={root}>
      {/* motion.ts adds classes to the nav: keep its className constant. */}
      <nav className="nav theme-dark" aria-label="Principal">
        <a href="/" className="lockup" aria-label="Klear, inicio">
          <KlearLogo height={21} className="reveal-logo" />
          <span>Klear</span>
        </a>
        <div className="nav__links"><NavLinks /></div>
        <TryViewer />
        <button className="nav__menu" type="button" aria-label="Abrir menú" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth="1.75" strokeLinecap="round" {...stroke}><path d="M4 8h16M4 16h16" /></svg>
        </button>
      </nav>
      {menu && (
        <div className="nav-menu theme-dark">
          <NavLinks onClick={close} />
          <TryViewer />
        </div>
      )}

      <header className="hero-wrap">
        <div className="hero theme-dark">
          <Atmosphere kind="through" />
          <img className="hero__img" src={hero1600} srcSet={`${hero800} 800w, ${hero1600} 1600w`} sizes="1600px" width="1600" height="900" alt="" fetchPriority="high" decoding="async" />
          <div className="hero__veil" aria-hidden="true" />
          <div className="hero__inner">
            <div className="hero__content">
              <span className="tag t-label">CLEAR SIGNING PARA STELLAR</span>
              <h1 className="t-display two-tone">
                <span data-hero-line style={vars({ "--i": 0 })}>Sabé qué firmás.</span>
                <span data-hero-line style={vars({ "--i": 1 })}>Antes de firmar.</span>
              </h1>
              <p className="t-lead sub">Klear traduce cada transacción de Stellar a palabras claras, antes de la firma.</p>
              <div className="hero__ctas">
                <TryViewer />
                <GitHubButton />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className="sec problema" id="problema" data-scrolly="problema">
          <div className="sec-head">
            <div className="sec-head__left">
              <span className="tag t-label">EL PROBLEMA</span>
              <Title lines={["Las wallets muestran XDR.", "La gente firma a ciegas."]} />
            </div>
            <div className="sec-head__right">
              <p className="t-body">Antes de firmar, la mayoría de las wallets te muestra una cadena codificada. Como nadie puede leerla, se firma por confianza.</p>
            </div>
          </div>
          <div className="scrolly">
            <div className="scrolly__pin">
              <div className="compare">
                <article className="compare__card">
                  <div className="compare__top"><span className="t-label kicker">HOY</span><span className="t-small">Lo que muestra la wallet</span></div>
                  <div className="xdr">
                    <div className="xdr__text" aria-hidden="true">{SAMPLE_XDR}</div>
                    <div className="xdr__scan" aria-hidden="true" />
                  </div>
                  <div className="verdict">
                    <h3 className="t-card">Una cadena codificada.</h3>
                    <p className="t-small">Ni monto, ni destinatario, ni contrato a la vista.</p>
                  </div>
                </article>
                <article className="compare__card compare__card--klear">
                  <div className="compare__top"><span className="t-label kicker">CON KLEAR</span><span className="t-small">La misma transacción, en palabras</span></div>
                  <div className="stage theme-light"><SampleViewer assemble /></div>
                </article>
              </div>
            </div>
          </div>
        </section>

        <section className="sec como" id="como-funciona" data-scrolly="como">
          <div className="grid-bg" aria-hidden="true" />
          <div className="sec-head">
            <div className="sec-head__left">
              <span className="tag t-label">CÓMO FUNCIONA</span>
              <Title lines={["De XDR a palabras.", "En tres pasos."]} />
            </div>
            <div className="sec-head__right">
              <p className="t-body">Sin instalar nada: pegás, leés y decidís si firmás.</p>
              <TryViewer className="btn--start" />
              <div className="como__progress" aria-hidden="true"><i /><i /><i /></div>
            </div>
          </div>
          <div className="scrolly">
            <div className="scrolly__pin">
              <div className="steps">
                <Step index={0} number="01." icon={<ClipboardIcon />} title="Pegás la transacción" text="Copiás el XDR desde tu wallet o dApp y lo pegás en el viewer." />
                <article className="step step--feat tilt" data-step={1}>
                  <div className="step__img">
                    <img src={card800} srcSet={`${card800} 800w, ${card1152} 1152w`} sizes="456px" width="456" height="280" alt="Placas de vidrio apiladas que pasan de difusas a nítidas" loading="lazy" decoding="async" />
                  </div>
                  <div className="step__body">
                    <div className="step__row"><span className="icon-chip"><DocIcon /></span><span className="t-label">02.</span></div>
                    <h3 className="t-h2-m">Klear la traduce</h3>
                    <p className="t-body">Lee la operación y te la muestra en palabras: qué hacés, cuánto y a quién.</p>
                  </div>
                </article>
                <Step index={2} number="03." icon={<CodeIcon />} title="Te avisa cuando no puede describirla" text="Si no hay descripción, lo dice y te muestra los datos originales. No adivina." />
              </div>
            </div>
          </div>
        </section>

        <div className="hero-wrap">
          <section className="producto theme-dark">
            <Atmosphere kind="focus" />
            <div className="sec-head sec-head--center">
              <span className="tag t-label">PRODUCTO</span>
              <Title lines={["El viewer, tal cual.", "Lo que firmás, en claro."]} />
            </div>
            <div className="laptop" data-reveal>
              <div className="laptop__lid">
                <div className="laptop__screen">
                  <div className="laptop__bar"><i /><i /><i /><div className="laptop__url"><span className="t-label">klear · viewer</span></div></div>
                  <div className="laptop__stage">
                    <SampleViewer />
                    <SampleViewer raw />
                  </div>
                </div>
              </div>
              <div className="laptop__base" aria-hidden="true" />
            </div>
            <div className="legend">
              <div className="legend__item"><Badge /><p className="t-small">Hay una descripción que coincide con la llamada.</p></div>
              <div className="legend__item"><Badge raw /><p className="t-small">No hay descripción: ves los datos originales, sin adornos.</p></div>
            </div>
          </section>
        </div>

        <section className="sec wallets" id="wallets">
          <div className="sec-head">
            <div className="sec-head__left">
              <span className="tag t-label">PARA WALLETS</span>
              <Title lines={["Integralo en tu wallet.", "Abierto y sin red."]} />
            </div>
            <div className="sec-head__right">
              <p className="t-body">Tu wallet le pasa el XDR a Klear y recibe una descripción lista para mostrar, o el aviso de que no la hay. Corre en el dispositivo.</p>
              <GitHubButton kind="primary" className="btn--start" />
            </div>
          </div>
          <div className="stats">
            {STATS.map((s, i) => (
              <article key={s.label} className="stat tilt" data-reveal style={vars({ "--i": i })}>
                <span className="t-label">{s.label}</span>
                <div className="stat__value">
                  <p className="t-stat">{s.count ? <span data-count={s.value}>{s.value}</span> : s.value}</p>
                  <p className="t-small">{s.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="end-wrap">
          <section className="cierre theme-dark">
            <Atmosphere kind="through" />
            <Title size="t-display" lines={["Sabé qué firmás.", "Probalo ahora."]} />
            <p className="t-lead sub">Pegá una transacción de Stellar y mirá qué dice.</p>
            <div className="cierre__ctas">
              <TryViewer />
              <GitHubButton />
            </div>
          </section>
        </div>
      </main>

      <footer className="footer">
        <a href="/" className="lockup" aria-label="Klear, inicio"><KlearLogo height={21} /><span>Klear</span></a>
        <div className="footer__links"><NavLinks /></div>
        <span className="t-label">OPEN SOURCE · APACHE-2.0</span>
      </footer>
    </div>
  );
}
