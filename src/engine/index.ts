// From a decoded input to what has to be shown.
import { StrKey, extractBaseAddress, hash } from "@stellar/stellar-sdk";
import type { Decoded } from "../decode/input";
import type { Json } from "../decode/xdr";
import { describedTree, rawTree, renderAuth } from "./auth";
import type { Context } from "./context";
import { fromHex, toHex } from "./hex";
import { renderCall } from "./render";
import type { AuthResult, CallResult } from "./types";

export type Operation =
  | { kind: "invoke"; source: string; invocation: CallResult; auth: AuthResult[] }
  /** contract creation or Wasm upload: outside the draft (§5.1), shown as is */
  | { kind: "other_host_function"; source: string; json: Json; auth: AuthResult[] }
  /** classic operations: outside the draft (§5.1), shown as is */
  | { kind: "classic"; source: string; json: Json };

export type Result =
  | { type: "transaction"; source: string; feeSource: string | null; fee: string; memo: Json; operations: Operation[] }
  | { type: "auth"; entry: AuthResult }
  | { type: "preimage"; entry: AuthResult; networkMismatch: boolean };

/** G... from a v0 transaction's raw key; muxed accounts count as their underlying account (§5.2). */
function account(value: string): string {
  if (/^[0-9a-f]{64}$/.test(value)) return StrKey.encodeEd25519PublicKey(fromHex(value) as never);
  return value.startsWith("M") ? extractBaseAddress(value) : value;
}

function renderTransaction(ctx: Context, envelope: Json): Result {
  const feeBump = envelope.tx_fee_bump?.tx;
  const tx = feeBump ? feeBump.inner_tx.tx.tx : (envelope.tx ?? envelope.tx_v0).tx;
  const source = account(tx.source_account ?? tx.source_account_ed25519);
  const operations: Operation[] = tx.operations.map((op: Json): Operation => {
    const opSource = op.source_account ? account(op.source_account) : source;
    const host = op.body?.invoke_host_function;
    if (!host) return { kind: "classic", source: opSource, json: op.body };
    const opCall = host.host_function.invoke_contract ?? null;
    const auth = host.auth.map((entry: Json) =>
      renderAuth(ctx, entry, { in: "transaction", opCall, opHasSource: !!op.source_account, source: opSource }),
    );
    if (!opCall) return { kind: "other_host_function", source: opSource, json: host.host_function, auth };
    return { kind: "invoke", source: opSource, invocation: renderCall(ctx, opCall, { authNode: false }), auth };
  });
  return {
    type: "transaction",
    source,
    feeSource: feeBump ? account(feeBump.fee_source) : null,
    fee: String(feeBump ? feeBump.fee : tx.fee),
    memo: tx.memo,
    operations,
  };
}

/** draft §5.2, "Signing a single entry". */
function renderPreimage(ctx: Context, preimage: Json): Result {
  const withAddress = preimage.soroban_authorization_with_address;
  const body = withAddress ?? preimage.soroban_authorization;
  const networkId = toHex(hash(new TextEncoder().encode(ctx.networkPassphrase) as never));
  const networkMismatch = body.network_id !== networkId;
  // Resolutions belong to one network; none applies to a preimage made for another.
  const usable: Context = networkMismatch ? { ...ctx, contracts: new Map() } : ctx;
  const expiration = body.signature_expiration_ledger;
  const entry: AuthResult = withAddress
    ? {
        credentials: { kind: "address_v2", address: body.address, signatureExpirationLedger: expiration },
        omittable: false,
        tree: describedTree(usable, body.invocation, body.address),
      }
    : {
        credentials: { kind: "address_legacy", signatureExpirationLedger: expiration },
        omittable: false,
        tree: rawTree(usable, body.invocation, {
          code: "legacy_preimage",
          text: "legacy preimage (ENVELOPE_TYPE_SOROBAN_AUTHORIZATION): it contains no address",
        }),
      };
  return { type: "preimage", entry, networkMismatch };
}

export function render(ctx: Context, decoded: Decoded): Result {
  switch (decoded.type) {
    case "TransactionEnvelope":
      return renderTransaction(ctx, decoded.json);
    case "SorobanAuthorizationEntry":
      return { type: "auth", entry: renderAuth(ctx, decoded.json, { in: "alone" }) };
    case "HashIdPreimage":
      return renderPreimage(ctx, decoded.json);
  }
}
