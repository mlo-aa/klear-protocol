import { useState } from "react";
import { useSite } from "../site/context";
import { highlight } from "./highlight";

export function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const { docs } = useSite().copy;
  const [copied, setCopied] = useState(false);
  const copy = () =>
    navigator.clipboard?.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  return (
    <div className="docs__code">
      <button type="button" onClick={copy} aria-live="polite">{copied ? docs.copied : docs.copy}</button>
      <pre tabIndex={0}>
        <code>
          {highlight(code, lang).map((t, i) => (t.kind ? <span key={i} className={`tk-${t.kind}`}>{t.text}</span> : t.text))}
        </code>
      </pre>
    </div>
  );
}
