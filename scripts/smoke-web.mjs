// The built web app must keep the code that starts each page: once a "sideEffects" entry in
// package.json made the bundler drop it, and the site shipped blank while every test passed.
import { readdirSync, readFileSync } from "node:fs";

const assets = new URL("../dist/assets/", import.meta.url);
const code = readdirSync(assets)
  .filter((f) => f.endsWith(".js"))
  .map((f) => readFileSync(new URL(f, assets), "utf8"));
const starts = code.join("\n").match(/getElementById\([`"']root[`"']\)/g)?.length ?? 0;
const wasm = readdirSync(assets).some((f) => f.endsWith(".wasm"));
if (starts < 3 || !wasm) {
  console.error(`broken web build: ${starts} page entry points (expected 3: landing, docs, viewer), wasm ${wasm}`);
  process.exit(1);
}
console.log("web build ok");
