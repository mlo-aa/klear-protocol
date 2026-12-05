// Text, AddressDisplay and IssuerTag: the only places where atoms become text.
// DESIGN: Emilio
import { useState } from "react";
import type { Atom } from "../../view/model";

export function T({ atom, className }: { atom: Atom; className?: string }) {
  return (
    <span className={className ?? (atom.as === "code" ? "code" : undefined)} data-source={atom.source}>
      {atom.text}
    </span>
  );
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  // The button's icon is drawn in CSS so it adds no unsourced text.
  return (
    <button
      type="button"
      className={copied ? "copy copied" : "copy"}
      title="Copiar / Copy"
      aria-label="Copiar / Copy"
      onClick={() => {
        void navigator.clipboard?.writeText(value).then(() => setCopied(true));
      }}
    />
  );
}

/** Full strkey, in groups so it can be compared by eye. */
export function AddressDisplay({ atom }: { atom: Atom }) {
  return (
    <span className="address">
      <T atom={atom} className="code" />
      <CopyButton value={atom.text} />
    </span>
  );
}

/** Abbreviated (first and last 6), never hidden: a click shows the full strkey (§3.0). */
export function IssuerTag({ atom }: { atom: Atom }) {
  const [open, setOpen] = useState(false);
  const short = `${atom.text.slice(0, 6)}…${atom.text.slice(-6)}`;
  return (
    <span className="issuer">
      <button type="button" className="issuer-toggle code" aria-expanded={open} title={atom.text} onClick={() => setOpen(!open)}>
        <span data-source={atom.source}>{open ? atom.text : short}</span>
      </button>
      <CopyButton value={atom.text} />
    </span>
  );
}

export function Value({ atom }: { atom: Atom }) {
  if (atom.as === "address") return <AddressDisplay atom={atom} />;
  if (atom.as === "issuer") return <IssuerTag atom={atom} />;
  // DESIGN: Emilio — amounts and other numbers are set in the mono face.
  return <T atom={atom} className={atom.as === "code" || /^-?\d[\d\s.,]*%?$/.test(atom.text) ? "code" : undefined} />;
}
