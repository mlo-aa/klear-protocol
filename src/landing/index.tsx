import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Order matters: atmosphere, then the design's landing.css, then the integration fixes.
import "../../design/texture/klear-atmosphere.css";
import "../../design/landing/landing.css";
import "./landing.css";
import { Landing } from "./Landing";

document.documentElement.classList.add("js");
document.body.classList.add("landing-body");
document.title = "Klear — Sabé qué firmás"; // copy: provisional

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Landing />
  </StrictMode>,
);
