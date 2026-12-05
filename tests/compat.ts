// Serialises engine results into the shape of KHADEVS' `expected` (case.rs / render.rs, MIT).
import { caseInputs } from "../src/context/cases";
import { caseContext } from "../src/context/fixtures";
import { decodeInput } from "../src/decode/input";
import { render } from "../src/engine";
import { englishValue } from "../src/engine/render";
import type { AuthResult, CallResult, TreeNode } from "../src/engine/types";

export function display(c: CallResult) {
  const asset = c.asset && (c.asset.issuer === null ? "XLM (native asset)" : `${c.asset.code} (issuer ${c.asset.issuer})`);
  return {
    described: c.described,
    ...(c.intent !== undefined && { intent: c.intent }),
    contract: c.contract,
    ...(asset && { asset }),
    function: c.function,
    ...(c.fields.length && { fields: c.fields.map((f) => ({ label: f.label, value: englishValue(f.value) })) }),
    ...(c.omitted && { omitted: c.omitted }),
    raw: c.raw.map((r, i) => ({ label: r.name ?? `arg ${i}`, value: r.value })),
    ...(c.reason && { not_described: c.reason.text }),
    ...(c.unresolved.length && { notes: c.unresolved.map((u) => `${u.label}: decimals of ${u.tokenId} unresolved`) }),
  };
}

const node = (n: TreeNode): object => ({
  display: display(n.call),
  ...(n.subInvocations.length && { sub_invocations: n.subInvocations.map(node) }),
});

export function auth(a: AuthResult) {
  const c = a.credentials;
  return {
    credentials: {
      kind: c.kind === "address_legacy" ? "address (legacy)" : c.kind,
      ...(c.address && { address: c.address }),
      ...(c.signatureExpirationLedger !== undefined && { signature_expiration_ledger: c.signatureExpirationLedger }),
      ...(c.kind === "address_legacy" && { note: "the signature does not cover this address" }),
    },
    ...(a.omittable && { omittable: true }),
    tree: node(a.tree),
  };
}

/** Runs a case through the real "paste XDR" path. */
export function runCase(c: any) {
  const { context, documentsIgnored } = caseContext(c);
  const operations: object[] = [];
  const standalone: object[] = [];
  for (const input of caseInputs(c)) {
    const decoded = decodeInput(input.xdr);
    if (!decoded.ok) throw new Error(`case input does not decode: ${decoded.error}`);
    const result = render(context, decoded.decoded);
    if (result.type === "transaction") {
      for (const op of result.operations) {
        if (op.kind !== "invoke") continue;
        operations.push({ invocation: display(op.invocation), ...(op.auth.length && { auth: op.auth.map(auth) }) });
      }
    } else standalone.push(auth(result.entry));
  }
  return {
    ...(documentsIgnored.length && { documents_ignored: documentsIgnored }),
    operations,
    ...(standalone.length && { standalone_auth: standalone }),
  };
}
