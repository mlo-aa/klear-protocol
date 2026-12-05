import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { initSync } from "@stellar/stellar-xdr-json";

const require = createRequire(import.meta.url);
initSync(readFileSync(require.resolve("@stellar/stellar-xdr-json/stellar_xdr_json_bg.wasm")));
