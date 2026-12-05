// The landing page ("/es", "/en"). Markup from design/landing/reference and SPEC §7; the copy
// is in src/i18n/site, all provisional. The viewers drawn on this page are static pictures with
// sample data: nothing on it is decoded. copy: provisional
import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import card800 from "../../design/landing/images/card-glass-800.webp";
import card1152 from "../../design/landing/images/card-glass-1152.webp";
import hero800 from "../../design/landing/images/hero-glass-800.webp";
import hero1600 from "../../design/landing/images/hero-glass-1600.webp";
import testCount from "../generated/test-count.json";
import { KlearLogo } from "../components/KlearLogo";
import type { SiteLang } from "../i18n/site";
import { Footer, GitHubButton, Nav, TryViewer } from "../site/Chrome";
import { SiteProvider, useSite } from "../site/context";
import { initMotion } from "./motion";
import { SAMPLE_XDR } from "./xdr";

const vars = (v: Record<string, number>) => v as CSSProperties;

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

const Badge = ({ raw, step }: { raw?: boolean; step?: number }) => {
  const { badge } = useSite().copy;
  return (
    <p className={`kv__badge kv__badge--${raw ? "raw" : "described"}${step ? " kv-step" : ""}`} style={step ? vars({ "--s": step }) : undefined}>
      {raw ? <CodeIcon /> : <DocIcon />}
      {raw ? badge.raw : badge.described}
    </p>
  );
};

/** The sample viewer. With `assemble`, each piece appears at its own point of the scroll. */
function SampleViewer({ raw, assemble }: { raw?: boolean; assemble?: boolean }) {
  const { copy } = useSite();
  const data = raw ? copy.raw : copy.described;
  const at = (s: number, className = "") =>
    assemble ? { className: `${className} kv-step`.trim(), style: vars({ "--s": s }) } : { className: className || undefined };
  return (
    <div className="kv theme-light">
      <div {...at(0.26, "kv__top")}>
        <p className="kv__brand"><KlearLogo height={20} />{copy.viewer.brand}</p>
        <span className="kv__net">{copy.viewer.network}</span>
      </div>
      <p {...at(0.32, "kv__title")}>{copy.viewer.title}</p>
      <article {...at(0.38, raw ? "kv__card kv__card--raw" : "kv__card")}>
        <p {...at(0.42, "kv__card-title")}>{data.title}</p>
        <Badge raw={raw} step={assemble ? 0.48 : undefined} />
        <div {...at(0.54, "kv__amount")}>
          <span className="l">{data.label}</span>
          <span className="v">{data.value}</span>
        </div>
        <hr />
        <dl>
          {data.rows.map(([term, value], i) => (
            <div key={term} {...at(0.6 + i * 0.06, "kv__row")}>
              <dt>{term}</dt>
              {/* addresses are set in the mono face */}
              <dd className={value.includes("…") ? "m" : undefined}>{value}</dd>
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

export function Landing({ lang = "es" }: { lang?: SiteLang }) {
  return (
    <SiteProvider lang={lang} page="">
      <LandingPage />
    </SiteProvider>
  );
}

function LandingPage() {
  const { copy } = useSite();
  const { problem, how, product, wallets, stats, closing, hero } = copy;
  const STATS: { label: string; value: string; text: string; count?: boolean }[] = [
    { label: stats.license, value: "Apache-2.0", text: stats.licenseText },
    { label: stats.network, value: stats.networkValue, text: stats.networkText },
    { label: stats.languages, value: "3", text: stats.languagesText, count: true },
    { label: stats.tests, value: String(testCount.tests), text: stats.testsText, count: true },
  ];
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // The page is rendered by script, so a link to an anchor has to be applied here.
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    return initMotion(root.current!);
  }, []);

  return (
    <div className="landing theme-light" id="top" ref={root}>
      <Nav />

      <header className="hero-wrap">
        <div className="hero theme-dark">
          <Atmosphere kind="through" />
          <img className="hero__img" src={hero1600} srcSet={`${hero800} 800w, ${hero1600} 1600w`} sizes="1600px" width="1600" height="900" alt="" fetchPriority="high" decoding="async" />
          <div className="hero__veil" aria-hidden="true" />
          <div className="hero__inner">
            <div className="hero__content">
              <span className="tag t-label">{hero.tag}</span>
              <h1 className="t-display two-tone">
                <span data-hero-line style={vars({ "--i": 0 })}>{hero.title1}</span>
                <span data-hero-line style={vars({ "--i": 1 })}>{hero.title2}</span>
              </h1>
              <p className="t-lead sub">{hero.lead}</p>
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
              <span className="tag t-label">{problem.tag}</span>
              <Title lines={[problem.title1, problem.title2]} />
            </div>
            <div className="sec-head__right">
              <p className="t-body">{problem.body}</p>
            </div>
          </div>
          <div className="scrolly">
            <div className="scrolly__pin">
              <div className="compare">
                <article className="compare__card">
                  <div className="compare__top"><span className="t-label kicker">{problem.today}</span><span className="t-small">{problem.todayHint}</span></div>
                  <div className="xdr">
                    <div className="xdr__text" aria-hidden="true">{SAMPLE_XDR}</div>
                    <div className="xdr__scan" aria-hidden="true" />
                  </div>
                  <div className="verdict">
                    <h3 className="t-card">{problem.verdictTitle}</h3>
                    <p className="t-small">{problem.verdictText}</p>
                  </div>
                </article>
                <article className="compare__card compare__card--klear">
                  <div className="compare__top"><span className="t-label kicker">{problem.withKlear}</span><span className="t-small">{problem.withKlearHint}</span></div>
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
              <span className="tag t-label">{how.tag}</span>
              <Title lines={[how.title1, how.title2]} />
            </div>
            <div className="sec-head__right">
              <p className="t-body">{how.body}</p>
              <TryViewer className="btn--start" />
              <div className="como__progress" aria-hidden="true"><i /><i /><i /></div>
            </div>
          </div>
          <div className="scrolly">
            <div className="scrolly__pin">
              <div className="steps">
                <Step index={0} number="01." icon={<ClipboardIcon />} title={how.step1Title} text={how.step1Text} />
                <article className="step step--feat tilt" data-step={1}>
                  <div className="step__img">
                    <img src={card800} srcSet={`${card800} 800w, ${card1152} 1152w`} sizes="456px" width="456" height="280" alt={how.imageAlt} loading="lazy" decoding="async" />
                  </div>
                  <div className="step__body">
                    <div className="step__row"><span className="icon-chip"><DocIcon /></span><span className="t-label">02.</span></div>
                    <h3 className="t-h2-m">{how.step2Title}</h3>
                    <p className="t-body">{how.step2Text}</p>
                  </div>
                </article>
                <Step index={2} number="03." icon={<CodeIcon />} title={how.step3Title} text={how.step3Text} />
              </div>
            </div>
          </div>
        </section>

        <div className="hero-wrap">
          <section className="producto theme-dark">
            <Atmosphere kind="focus" />
            <div className="sec-head sec-head--center">
              <span className="tag t-label">{product.tag}</span>
              <Title lines={[product.title1, product.title2]} />
            </div>
            <div className="laptop" data-reveal>
              <div className="laptop__lid">
                <div className="laptop__screen">
                  <div className="laptop__bar"><i /><i /><i /><div className="laptop__url"><span className="t-label">{product.url}</span></div></div>
                  <div className="laptop__stage">
                    <SampleViewer />
                    <SampleViewer raw />
                  </div>
                </div>
              </div>
              <div className="laptop__base" aria-hidden="true" />
            </div>
            <div className="legend">
              <div className="legend__item"><Badge /><p className="t-small">{product.legendDescribed}</p></div>
              <div className="legend__item"><Badge raw /><p className="t-small">{product.legendRaw}</p></div>
            </div>
          </section>
        </div>

        <section className="sec wallets" id="wallets">
          <div className="sec-head">
            <div className="sec-head__left">
              <span className="tag t-label">{wallets.tag}</span>
              <Title lines={[wallets.title1, wallets.title2]} />
            </div>
            <div className="sec-head__right">
              <p className="t-body">{wallets.body}</p>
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
            <Title size="t-display" lines={[closing.title1, closing.title2]} />
            <p className="t-lead sub">{closing.lead}</p>
            <div className="cierre__ctas">
              <TryViewer />
              <GitHubButton />
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
