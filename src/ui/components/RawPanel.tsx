// "Show raw data": the XDR as pasted and its unprocessed JSON decoding.  DESIGN: Emilio
export function RawPanel({ title, base64, json }: { title: string; base64: string; json: unknown }) {
  return (
    <details className="raw-panel">
      <summary>{title}</summary>
      <h4>XDR (base64)</h4>
      <pre>{base64}</pre>
      {json !== undefined && (
        <>
          <h4>JSON</h4>
          <pre>{JSON.stringify(json, null, 2)}</pre>
        </>
      )}
    </details>
  );
}
