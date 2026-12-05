// draft §5.2: authorization entries.
import type { Json } from "../decode/xdr";
import type { Context } from "./context";
import { creationNode, rawCall } from "./fallback";
import { kindOf, renderCall } from "./render";
import type { AuthResult, CallResult, Reason, TreeNode } from "./types";

/** How the wallet comes to see an entry. */
export type Seen =
  | { in: "transaction"; opCall: Json | null; opHasSource: boolean; source: string }
  /** alone, as handed to SEP-43 signAuthEntry */
  | { in: "alone" };

function tree(invocation: Json, render: (call: Json) => CallResult): TreeNode {
  const f = invocation.function;
  return {
    call: f.contract_fn ? render(f.contract_fn) : creationNode(f),
    subInvocations: invocation.sub_invocations.map((s: Json) => tree(s, render)),
  };
}

export const rawTree = (ctx: Context, invocation: Json, reason: Reason): TreeNode =>
  tree(invocation, (call) => rawCall(ctx, call, true, reason));

export const describedTree = (ctx: Context, invocation: Json, authorizer: string): TreeNode =>
  tree(invocation, (call) => renderCall(ctx, call, { authNode: true, authorizer }));

export function renderAuth(ctx: Context, entry: Json, seen: Seen): AuthResult {
  const kind = kindOf(entry.credentials);
  const body = kind === "source_account" ? null : entry.credentials[kind];
  const fromAddress = (c: Json) => ({
    address: c.address as string,
    signatureExpirationLedger: c.signature_expiration_ledger as number,
  });

  let credentials: AuthResult["credentials"];
  let authorizer: string | null = null;
  let why: Reason = { code: "unknown_credentials", text: "credential type not covered by this version" };
  let legacy = false;

  if (kind === "source_account") {
    if (seen.in === "transaction") {
      credentials = { kind: "source_account", address: seen.source };
      authorizer = seen.source;
    } else {
      credentials = { kind: "source_account" };
      why = { code: "source_creds_alone", text: "source-account credentials outside a transaction name no account" };
    }
  } else if (kind === "address") {
    credentials = { kind: "address_legacy", ...fromAddress(body) };
    if (seen.in === "transaction") {
      authorizer = body.address;
      legacy = true;
    } else {
      why = { code: "legacy_preimage", text: "legacy preimage (ENVELOPE_TYPE_SOROBAN_AUTHORIZATION): it contains no address" };
    }
  } else if (kind === "address_v2") {
    credentials = { kind: "address_v2", ...fromAddress(body) };
    authorizer = body.address;
  } else if (kind === "address_with_delegates") {
    credentials = { kind: "address_with_delegates", ...fromAddress(body.address_credentials) };
    authorizer = body.address_credentials.address;
  } else {
    credentials = { kind: "unknown" };
  }

  // §5.2 omission rule.
  const root = entry.root_invocation;
  const omittable =
    seen.in === "transaction" &&
    kind === "source_account" &&
    !seen.opHasSource &&
    root.sub_invocations.length === 0 &&
    !!root.function.contract_fn &&
    JSON.stringify(root.function.contract_fn) === JSON.stringify(seen.opCall);

  let result: TreeNode;
  if (authorizer === null) result = rawTree(ctx, root, why);
  else {
    result = describedTree(ctx, root, authorizer);
    // Legacy credentials: nodes are described only if the root node is.
    if (legacy && !result.call.described)
      result = rawTree(ctx, root, {
        code: "legacy_root_not_described",
        text: "legacy credentials and the entry's root node is not described",
      });
  }
  return { credentials, omittable, tree: result };
}
