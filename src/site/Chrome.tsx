// The nav and footer shared by the landing and the docs.
import { useEffect, useState } from "react";
import { KlearLogo } from "../components/KlearLogo";
import { SITE_LANGS } from "../i18n/site";
import { useSite } from "./context";
import { pathFor } from "./routes";

export const GITHUB = "https://github.com/mlo-aa/klear-protocol";

export function TryViewer({ className = "" }: { className?: string }) {
  const { lang, copy } = useSite();
  return <a href={pathFor(lang, "app")} className={`btn btn--primary ${className}`}>{copy.cta.try}</a>;
}

export function GitHubButton({ kind = "secondary", className = "" }: { kind?: "primary" | "secondary"; className?: string }) {
  const { copy } = useSite();
  return <a href={GITHUB} className={`btn btn--${kind} ${className}`} rel="noopener">{copy.cta.github}</a>;
}

/** ES / EN, keeping the page, the query and the anchor. */
function LangSwitch() {
  const { lang, page, copy } = useSite();
  return (
    <div className="lang-switch" role="group" aria-label={copy.nav.language}>
      {SITE_LANGS.map((other) => (
        <a
          key={other}
          href={pathFor(other, page)}
          hrefLang={other}
          lang={other}
          aria-current={other === lang ? "true" : undefined}
          onClick={(e) => (e.currentTarget.href = pathFor(other, page) + location.search + location.hash)}
        >
          {other.toUpperCase()}
        </a>
      ))}
    </div>
  );
}

function NavLinks({ onClick }: { onClick?: () => void }) {
  const { lang, page, copy } = useSite();
  const home = page === "" ? "" : pathFor(lang, "");
  return (
    <>
      <a href={`${home}#como-funciona`} onClick={onClick}>{copy.nav.how}</a>
      <a href={`${home}#wallets`} onClick={onClick}>{copy.nav.wallets}</a>
      <a href={pathFor(lang, "docs")} aria-current={page === "docs" ? "page" : undefined} onClick={onClick}>{copy.nav.docs}</a>
      <a href={GITHUB} rel="noopener" onClick={onClick}>{copy.nav.github}</a>
    </>
  );
}

const Lockup = ({ className }: { className?: string }) => {
  const { lang, copy } = useSite();
  return (
    <a href={pathFor(lang, "")} className="lockup" aria-label={copy.nav.home}>
      <KlearLogo height={21} className={className} />
      <span>Klear</span>
    </a>
  );
};

export function Nav({ compact }: { compact?: boolean }) {
  const { copy } = useSite();
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  return (
    <>
      {/* motion.ts adds classes to the nav: keep its className constant. */}
      <nav className={compact ? "nav theme-dark is-compact" : "nav theme-dark"} aria-label={copy.nav.label}>
        <Lockup className="reveal-logo" />
        <div className="nav__links"><NavLinks /></div>
        <div className="nav__end">
          <LangSwitch />
          <TryViewer />
          <button className="nav__menu" type="button" aria-label={copy.nav.menu} aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true" strokeWidth="1.75" strokeLinecap="round">
              <path d="M4 8h16M4 16h16" />
            </svg>
          </button>
        </div>
      </nav>
      {menu && (
        <div className="nav-menu theme-dark">
          <NavLinks onClick={() => setMenu(false)} />
          <TryViewer />
        </div>
      )}
    </>
  );
}

export function Footer() {
  const { copy } = useSite();
  return (
    <footer className="footer">
      <Lockup />
      <div className="footer__links"><NavLinks /></div>
      <span className="t-label">{copy.footer.license}</span>
    </footer>
  );
}
