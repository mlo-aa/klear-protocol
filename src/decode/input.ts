// What a pasted base64 string is: a transaction, an authorization entry, or the preimage that
// SEP-43 signAuthEntry hands a wallet (draft §5.2, "Signing a single entry").
import { decodeXdr, type Json } from "./xdr";

export type Decoded =
  | { type: "TransactionEnvelope"; json: Json }
  | { type: "SorobanAuthorizationEntry"; json: Json }
  | { type: "HashIdPreimage"; json: Json };

export type DecodeResult =
  | { ok: true; decoded: Decoded; base64: string }
  | { ok: false; error: "empty" | "invalid"; base64: string };

export function decodeInput(input: string): DecodeResult {
  const base64 = input.replace(/\s+/g, "");
  if (!base64) return { ok: false, error: "empty", base64 };
  for (const type of ["TransactionEnvelope", "SorobanAuthorizationEntry", "HashIdPreimage"] as const) {
    try {
      const json = decodeXdr(type, base64);
      // Other preimage types are not covered by the draft.
      if (type === "HashIdPreimage" && !json.soroban_authorization && !json.soroban_authorization_with_address) continue;
      return { ok: true, decoded: { type, json }, base64 };
    } catch {
      // try the next type
    }
  }
  return { ok: false, error: "invalid", base64 };
}
