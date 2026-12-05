// draft §5.3: Stellar Asset Contracts and their built-in descriptors.
// The descriptors below are the ones in §5.3; names bind to argument positions.
import { Asset } from "@stellar/stellar-sdk";
import type { Input } from "./spec";
import type { VerifiedAsset } from "./types";
import { validateFunction, type ValidFunction } from "./validate";

const self = { self: true };

export const SAC_DESCRIPTORS = {
  transfer: {
    intent: "Send tokens",
    auth: ["from"],
    fields: [
      { path: ["amount"], label: "Amount", format: "amount", token: self },
      { path: ["to"], label: "Recipient" },
      { path: ["from"], label: "From" },
    ],
  },
  approve: {
    intent: "Approve token spending",
    auth: ["from"],
    fields: [
      { path: ["spender"], label: "Spender" },
      { path: ["amount"], label: "Allowance", format: "amount", token: self },
      { path: ["live_until_ledger"], label: "Expires (ledger)" },
      { path: ["from"], label: "Owner" },
    ],
  },
  burn: {
    intent: "Burn tokens",
    auth: ["from"],
    fields: [
      { path: ["amount"], label: "Amount", format: "amount", token: self },
      { path: ["from"], label: "From" },
    ],
  },
  trust: { intent: "Add trustline", auth: ["addr"], fields: [{ path: ["addr"], label: "Account" }] },
};

const SAC_INPUTS: Record<keyof typeof SAC_DESCRIPTORS, [string, string][]> = {
  transfer: [["from", "address"], ["to", "muxed_address"], ["amount", "i128"]],
  approve: [["from", "address"], ["spender", "address"], ["amount", "i128"], ["live_until_ledger", "u32"]],
  burn: [["from", "address"], ["amount", "i128"]],
  trust: [["addr", "address"]],
};

export function sacBuiltin(fn: string): { descriptor: ValidFunction; inputs: Input[] } | null {
  if (!Object.hasOwn(SAC_DESCRIPTORS, fn)) return null;
  const name = fn as keyof typeof SAC_DESCRIPTORS;
  const inputs = SAC_INPUTS[name].map(([n, type]) => ({ name: n, type }));
  return { descriptor: validateFunction(name, SAC_DESCRIPTORS[name], null, inputs), inputs };
}

/**
 * The asset behind a contract ID, only if it hashes to that ID on this network (§5.3).
 * `text` is "native" or "CODE:ISSUER".
 */
export function verifyAsset(text: string, contractId: string, networkPassphrase: string): VerifiedAsset | null {
  try {
    if (text === "native") {
      return Asset.native().contractId(networkPassphrase) === contractId ? { code: "XLM", issuer: null } : null;
    }
    const [code, issuer, extra] = text.split(":");
    if (extra !== undefined || !issuer) return null;
    return new Asset(code, issuer).contractId(networkPassphrase) === contractId ? { code, issuer } : null;
  } catch {
    return null;
  }
}
