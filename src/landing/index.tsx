import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Order matters: atmosphere, then the design's landing.css, then the integration fixes.
import "../../design/texture/klear-atmosphere.css";
import "../../design/landing/landing.css";
import "./landing.css";
import type { SiteLang } from "../i18n/site";
import { Landing } from "./Landing";

export function mount(lang: SiteLang) {
  document.documentElement.classList.add("js");
  document.body.classList.add("landing-body");
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <Landing lang={lang} />
    </StrictMode>,
  );
}
