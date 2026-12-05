// Loads the stellar-xdr-json wasm once, in a browser or in Node.
import wasmInit, { initSync } from "@stellar/stellar-xdr-json";
import type { InitOptions } from "./types.js";

// The library build replaces this marker with the URL of the wasm file shipped next to it.
// Run from source (tests), it stays as is and the wasm package finds its own file.
const SHIPPED = "__KLEAR_WASM_URL__";

let ready: Promise<void> | undefined;

async function load(wasmUrl?: string): Promise<void> {
  const url = wasmUrl ?? (SHIPPED.startsWith("__") ? undefined : SHIPPED);
  // Node's fetch does not read files.
  const node = (globalThis as { process?: { getBuiltinModule?: (name: string) => any } }).process;
  if (url?.startsWith("file:") && node?.getBuiltinModule) {
    initSync(node.getBuiltinModule("node:fs").readFileSync(new URL(url)));
    return;
  }
  await wasmInit(url); // this version takes the URL itself, not an options object
}

export function init(options: InitOptions = {}): Promise<void> {
  ready ??= load(options.wasmUrl).catch((e) => {
    ready = undefined; // a later call may succeed, e.g. with another wasmUrl
    throw e;
  });
  return ready;
}
