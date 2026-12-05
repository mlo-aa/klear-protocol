// XDR <-> XDR-JSON (SEP-51). The engine works on XDR-JSON, the same form KHADEVS' cases use.
// The wasm module must be initialised first (app: src/app/main.tsx; tests: tests/setup.ts).
import { decode, decode_stream, encode } from "@stellar/stellar-xdr-json";

export type Json = any; // XDR-JSON values are dynamic by nature

export const decodeXdr = (type: string, base64: string): Json => JSON.parse(decode(type, base64));
export const encodeXdr = (type: string, value: Json): string => encode(type, JSON.stringify(value));
export const decodeStream = (type: string, base64: string): Json[] => decode_stream(type, base64).map((s) => JSON.parse(s));
