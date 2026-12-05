// A pretend wallet: it shows Klear before "signing". It holds no keys, signs nothing and
// sends nothing. copy: provisional
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import type { KlearResult } from "klear-protocol";
import { KlearView } from "klear-protocol/react";
import "klear-protocol/styles.css";
import "./demo.css";
import { SAMPLES } from "./samples";

type Sample = (typeof SAMPLES)[number];

function Confirm({ sample, onClose }: { sample: Sample; onClose: (confirmed: boolean) => void }) {
  const [result, setResult] = useState<KlearResult>();
  const undescribed = result?.cards.filter((c) => c.state === "raw").length ?? 0;
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="title">
      <h2 id="title">¿Qué estás por autorizar?</h2>
      <div className="scroll">
        <KlearView xdr={sample.xdr} network="mainnet" lang="es" onResult={setResult} onError={() => setResult(undefined)} />
      </div>
      {undescribed > 0 && <p className="note">Partes sin descripción: {undescribed}. Revisalas antes de confirmar.</p>}
      <div className="actions">
        <button type="button" onClick={() => onClose(false)}>Cancelar</button>
        {/* Disabled until there is something on screen to read. */}
        <button type="button" className="primary" disabled={!result} onClick={() => onClose(true)}>
          Confirmar (simulado)
        </button>
      </div>
    </div>
  );
}

function Wallet() {
  const [asking, setAsking] = useState<Sample>();
  const [last, setLast] = useState("");
  return (
    <main>
      <h1>Wallet de ejemplo</h1>
      <p>Simulación: no hay claves, no se firma ni se envía nada.</p>
      <ul>
        {SAMPLES.map((sample) => (
          <li key={sample.id}>
            <span>{sample.label}</span>
            <button type="button" onClick={() => setAsking(sample)}>Firmar</button>
          </li>
        ))}
      </ul>
      <p role="status">{last}</p>
      {asking && (
        <Confirm
          key={asking.id}
          sample={asking}
          onClose={(confirmed) => {
            setLast(confirmed ? "Confirmado en la simulación. No se firmó nada." : "Cancelado.");
            setAsking(undefined);
          }}
        />
      )}
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Wallet />
  </StrictMode>,
);
