import init from "@stellar/stellar-xdr-json";
import wasmUrl from "@stellar/stellar-xdr-json/stellar_xdr_json_bg.wasm?url";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../../design/texture/klear-atmosphere.css";
import "../ui/styles.css";

// The XDR codec is a local wasm file; the app imports the engine only after it is ready.
await init(wasmUrl);
const { App } = await import("./App");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
