// DESIGN: Emilio — colours come from the --logo-* tokens.
const BACK = "M27.9664 9.34448L2.95804 21.8487L1.34459 23.5966L1.07568 50.4873L27.9664 36.7731V9.34448Z";
const MID = "M45.2438 11.2268L20.2354 23.731L18.6219 25.4789L18.353 52.3697L45.2438 38.6554V11.2268Z";
const FRONT = "M62.5211 13.1091L37.5127 25.6133L35.8993 27.3612L35.6304 54.252L62.5211 40.5377V13.1091Z";

export function KlearLogo({ size = "default", height, className }: { size?: "default" | "small"; height?: number; className?: string }) {
  const small = size === "small";
  return (
    <svg className={className} height={height ?? (small ? 24 : 48)} viewBox={small ? "18.35 11.23 44.18 43.03" : "1.08 9.34 61.45 44.91"} aria-hidden="true" focusable="false">
      {!small && <path d={BACK} fill="var(--logo-back)" />}
      <path d={MID} fill="var(--logo-mid)" />
      <path d={FRONT} fill="var(--logo-front)" />
    </svg>
  );
}
