// A real <KlearView>, the one the library exports, on one of the frozen mainnet transactions.
import { StrictMode } from "react";
import sample from "../../vendor/khadevs-cases/real/blend-submit.json";
import type { SiteLang } from "../i18n/site";
import { KlearView } from "../lib/react";
import "../lib/styles.css";

export default function Demo({ lang }: { lang: SiteLang }) {
  return (
    <StrictMode>
      <KlearView xdr={sample.envelope_xdr} network="mainnet" lang={lang} theme="light" />
    </StrictMode>
  );
}
