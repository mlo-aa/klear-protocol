// DESIGN: Emilio — colours come from the --logo-* tokens.
const BACK = "M208 7 L22 100 L10 113 L8 313 L208 211Z";
const MID = "M336.5 21 L150.5 114 L138.5 127 L136.5 327 L336.5 225Z";
const FRONT = "M465 35 L279 128 L267 141 L265 341 L465 239Z";

export function KlearLogo({ size = "default", height }: { size?: "default" | "small"; height?: number }) {
  const small = size === "small";
  return (
    <svg height={height ?? (small ? 24 : 48)} viewBox={small ? "130 15 341 332" : "0 0 476 351"} aria-hidden="true" focusable="false">
      {!small && <path d={BACK} fill="var(--logo-back)" />}
      <path d={MID} fill="var(--logo-mid)" />
      <path d={FRONT} fill="var(--logo-front)" />
    </svg>
  );
}
