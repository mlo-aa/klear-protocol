// Exact decimal arithmetic on strings and BigInt. Never Number for amounts (§3.1).

/** magnitude / 10^decimals as integer and fraction digit strings, trailing zeros dropped. */
export function splitScaled(magnitude: bigint, decimals: number): { integer: string; fraction: string } {
  if (decimals <= 0) return { integer: (magnitude * 10n ** BigInt(-decimals)).toString(), fraction: "" };
  const digits = magnitude.toString().padStart(decimals + 1, "0");
  return { integer: digits.slice(0, -decimals), fraction: digits.slice(-decimals).replace(/0+$/, "") };
}

/** §3.1 rendering in the draft's English form: `.` separator, no grouping. */
export function scaled(negative: boolean, magnitude: bigint, decimals: number): string {
  const { integer, fraction } = splitScaled(magnitude, decimals);
  return `${negative && magnitude !== 0n ? "-" : ""}${integer}${fraction ? `.${fraction}` : ""}`;
}

/** §3.2: RFC 3339 in UTC, or null past 9999-12-31T23:59:59Z. */
export function rfc3339(seconds: bigint): string | null {
  if (seconds < 0n || seconds > 253402300799n) return null;
  return new Date(Number(seconds) * 1000).toISOString().replace(".000Z", "Z");
}

/** §3.3 */
export function duration(seconds: bigint): string {
  const units: [bigint, string][] = [
    [seconds / 86400n, "d"],
    [(seconds % 86400n) / 3600n, "h"],
    [(seconds % 3600n) / 60n, "m"],
    [seconds % 60n, "s"],
  ];
  return (
    units
      .filter(([v]) => v > 0n)
      .map(([v, u]) => `${v}${u}`)
      .join(" ") || "0s"
  );
}

/** §3.1: a symbol is displayed only when non-empty printable ASCII; cut past 32 bytes. */
export function shownSymbol(s: string): string | null {
  if (!/^[\x20-\x7e]+$/.test(s)) return null;
  return s.length <= 32 ? s : `${s.slice(0, 32)}…`;
}
