import { createContext, type ReactNode, useContext, useMemo } from "react";
import { SITE, type SiteCopy, type SiteLang } from "../i18n/site";
import type { Page } from "./routes";

const Site = createContext<{ lang: SiteLang; page: Page; copy: SiteCopy }>({ lang: "es", page: "", copy: SITE.es });

export function SiteProvider({ lang, page, children }: { lang: SiteLang; page: Page; children: ReactNode }) {
  const value = useMemo(() => ({ lang, page, copy: SITE[lang] }), [lang, page]);
  return <Site value={value}>{children}</Site>;
}

export const useSite = () => useContext(Site);
