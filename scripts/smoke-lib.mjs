// The built package in plain Node, imported by its public names.
import assert from "node:assert/strict";
import { describe, init } from "klear-protocol";
import { KlearView } from "klear-protocol/react";

const REAL = "../vendor/khadevs-cases/real/";
const { readFileSync, readdirSync } = await import("node:fs");
const files = readdirSync(new URL(REAL, import.meta.url)).filter((f) => f.endsWith(".json"));
const envelopes = files.flatMap((f) => {
  const json = JSON.parse(readFileSync(new URL(REAL + f, import.meta.url), "utf8"));
  return json.envelope_xdr ? [[f, json.envelope_xdr]] : [];
});
assert.ok(envelopes.length > 0);
await init();
for (const [file, xdr] of envelopes) {
  const result = await describe(xdr, { network: "mainnet", lang: "es" });
  assert.ok(result.cards.length > 0, file);
  console.log(file, result.cards.map((c) => `${c.state}:${c.intent ?? "-"}`).join(" | "));
}
assert.equal(typeof KlearView, "function");
console.log("ok");
