import { createRoot } from "react-dom/client";
import "../../design/landing/landing.css";
import "../landing/landing.css";
import "./docs.css";
import type { SiteLang } from "../i18n/site";
import { Docs } from "./Docs";

export function mount(lang: SiteLang) {
  document.body.classList.add("landing-body");
  createRoot(document.getElementById("root")!).render(<Docs lang={lang} />);
}
