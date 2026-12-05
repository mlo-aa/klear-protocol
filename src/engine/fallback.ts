// draft §3.0 (raw rendering) and §6 (fallback).
import type { Json } from "../decode/xdr";
import type { Context } from "./context";
import { functionsNamed, inputsOf } from "./spec";
import type { CallResult, RawArg, Reason } from "./types";

/**
 * §3.0. Values other than addresses, integers, booleans and symbols are shown as XDR-JSON.
 * Symbols keep XDR-JSON's escaping, so no control or bidi character reaches the screen.
 */
export function rawValue(v: Json): string {
  if (typeof v !== "string") {
    for (const k of ["address", "u32", "i32", "u64", "i64", "u128", "i128", "timepoint", "duration", "bool", "symbol"])
      if (k in v) return String(v[k]);
  }
  return JSON.stringify(v);
}

function specNames(ctx: Context, contract: string, fn: string): string[] | null {
  const r = ctx.contracts.get(contract);
  if (r?.kind !== "wasm" || "error" in r.spec) return null;
  const found = functionsNamed(r.spec, fn)[0];
  return found ? inputsOf(found).map((i) => i.name) : null;
}

/** §6: spec names may label the host function invocation, never an authorization node. */
export function rawCall(ctx: Context, call: Json, authNode: boolean, reason: Reason): CallResult {
  const names = authNode ? null : specNames(ctx, call.contract_address, call.function_name);
  const raw: RawArg[] = call.args.map((v: Json, i: number) => ({
    name: names?.[i] ?? null,
    value: rawValue(v),
    isAddress: typeof v?.address === "string",
  }));
  return {
    kind: "call",
    described: false,
    contract: call.contract_address,
    function: call.function_name,
    raw,
    reason,
    fields: [],
    omitted: 0,
    unresolved: [],
  };
}

/** A contract-creation node: §6 shows its creation arguments. */
export function creationNode(authorizedFunction: Json, reason?: Reason): CallResult {
  return {
    kind: "create",
    described: false,
    contract: "",
    function: "create contract",
    raw: [{ name: null, value: JSON.stringify(authorizedFunction), isAddress: false }],
    reason: reason ?? { code: "contract_creation", text: "contract creation" },
    fields: [],
    omitted: 0,
    unresolved: [],
  };
}
