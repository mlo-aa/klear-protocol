// The frozen "network state" and descriptor sources. No network access.
import { Asset } from "@stellar/stellar-sdk";
import { decodeStream } from "../decode/xdr";
import { NETWORKS, type Context, type Network, type Resolution, type TokenMeta } from "../engine/context";
import type { Spec } from "../engine/spec";
import { parseDocument, type DescriptorDocument } from "../engine/validate";

const vendorFiles = import.meta.glob("../../vendor/khadevs-cases/{cases,real,specs,descriptors}/**/*.json", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;
const craftedFiles = import.meta.glob("../../fixtures/crafted/**/*.json", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const VENDOR = "../../vendor/khadevs-cases/";
const CRAFTED = "../../fixtures/crafted/";

export function vendorText(path: string): string {
  const text = vendorFiles[VENDOR + path];
  if (text === undefined) throw new Error(`missing vendor file ${path}`);
  return text;
}
const vendorJson = (path: string) => JSON.parse(vendorText(path));
const craftedJson = (path: string) => (craftedFiles[CRAFTED + path] ? JSON.parse(craftedFiles[CRAFTED + path]) : undefined);

const idsIn = (prefix: string, files: Record<string, string>) =>
  Object.keys(files)
    .filter((p) => p.startsWith(prefix))
    .map((p) => p.slice(prefix.length, -".json".length))
    .sort();

export const VENDOR_CASE_IDS = idsIn(`${VENDOR}cases/`, vendorFiles);
export const CRAFTED_CASE_IDS = idsIn(`${CRAFTED}cases/`, craftedFiles);

export function loadCase(id: string): any {
  return CRAFTED_CASE_IDS.includes(id) ? craftedJson(`cases/${id}.json`) : vendorJson(`cases/${id}.json`);
}

/** Descriptors a free-pasted XDR is checked against on mainnet. */
export const DEFAULT_DESCRIPTORS = [
  "descriptors/draft/aquarius-front.json",
  "descriptors/draft/aquarius-router.json",
  "descriptors/draft/sep41-share-token.json",
  "descriptors/crafted/kale-plant.json",
  "descriptors/crafted/blend-submit.json",
];

function loadSpec(hash: string): Spec | { error: string } {
  try {
    const crafted = vendorFiles[`${VENDOR}specs/${hash}.json`] !== undefined;
    const file = vendorJson(crafted ? `specs/${hash}.json` : `real/specs/${hash}.json`);
    return { entries: file.entries ?? decodeStream("ScSpecEntry", file.contractspecv0) };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

function addContracts(into: Map<string, Resolution>, records: Record<string, any> = {}) {
  for (const [id, r] of Object.entries(records)) {
    if (typeof r !== "object" || r === null) continue;
    if (r.kind === "stellar_asset") into.set(id, { kind: "stellar_asset", asset: r.asset });
    else if ((r.kind === "wasm" || r.kind === "external_ref") && r.wasm_hash)
      into.set(id, { kind: "wasm", hash: r.wasm_hash, spec: loadSpec(r.wasm_hash) });
  }
}

function addTokens(into: Map<string, TokenMeta>, records: Record<string, any> = {}) {
  for (const [id, t] of Object.entries(records)) {
    into.set(id, {
      decimals: t.decimals ?? null,
      symbol: t.symbol ?? null,
      source: t.source === "curated" ? "curated" : "contract",
      secondSourceDecimals: t.second_source_decimals,
    });
  }
}

export interface LoadedContext {
  context: Context;
  documentsIgnored: string[];
}

function build(network: Network, contracts: any[], tokens: any[], descriptorPaths: string[]): LoadedContext {
  const context: Context = { networkPassphrase: NETWORKS[network], contracts: new Map(), tokens: new Map(), documents: [] };
  contracts.forEach((c) => addContracts(context.contracts, c));
  tokens.forEach((t) => addTokens(context.tokens, t));
  const documentsIgnored: string[] = [];
  const documents: DescriptorDocument[] = [];
  for (const path of descriptorPaths) {
    try {
      documents.push(parseDocument(path, vendorText(path)));
    } catch (e) {
      documentsIgnored.push(`${path}: ${(e as Error).message}`);
    }
  }
  context.documents = documents;
  return { context, documentsIgnored };
}

/** The context a case file defines: real/ state, overridden by the case. */
export function caseContext(c: any): LoadedContext {
  return build(
    "mainnet",
    [vendorJson("real/contracts.json"), c.contracts],
    [vendorJson("real/tokens.json"), c.tokens],
    c.descriptors ?? [],
  );
}

export function defaultContext(network: Network): LoadedContext {
  if (network === "mainnet")
    return build(
      network,
      [vendorJson("real/contracts.json"), craftedJson("contracts.json")],
      [vendorJson("real/tokens.json")],
      DEFAULT_DESCRIPTORS,
    );
  // The only asset a wallet holds on any network without being told: the native one.
  const native = { [Asset.native().contractId(NETWORKS[network])]: { kind: "stellar_asset", asset: "native" } };
  return build(network, [native], [], []);
}
