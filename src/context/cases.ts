// A case file as pasteable XDR. Cases that give `invocation`/`auth` as JSON are encoded here:
// those XDRs are DERIVED fixtures, not transactions seen on a network.
import { encodeXdr, type Json } from "../decode/xdr";
import { vendorText } from "./fixtures";

/** All-zero account: only a placeholder for derived envelopes, never an authorizer. */
export const PLACEHOLDER_SOURCE = "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";

export function invocationEnvelope(call: Json): string {
  return encodeXdr("TransactionEnvelope", {
    tx: {
      tx: {
        source_account: PLACEHOLDER_SOURCE,
        fee: 0,
        seq_num: "0",
        cond: "none",
        memo: "none",
        operations: [{ source_account: null, body: { invoke_host_function: { host_function: { invoke_contract: call }, auth: [] } } }],
        ext: "v0",
      },
      signatures: [],
    },
  });
}

export interface CaseInput {
  kind: "transaction" | "invocation" | "auth";
  derived: boolean;
  xdr: string;
}

export function caseInputs(c: Json): CaseInput[] {
  const inputs: CaseInput[] = [];
  if (c.transaction) inputs.push({ kind: "transaction", derived: false, xdr: JSON.parse(vendorText(c.transaction)).envelope_xdr });
  if (c.invocation) inputs.push({ kind: "invocation", derived: true, xdr: invocationEnvelope(c.invocation) });
  for (const entry of c.auth ?? []) inputs.push({ kind: "auth", derived: true, xdr: encodeXdr("SorobanAuthorizationEntry", entry) });
  return inputs;
}
