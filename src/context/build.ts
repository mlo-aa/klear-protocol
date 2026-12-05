// Turns records of "network state" and descriptor texts into the engine's Context.
import { NETWORKS, type Context, type Network, type Resolution, type TokenMeta } from "../engine/context";
import type { Spec } from "../engine/spec";
import { parseDocument, type DescriptorDocument } from "../engine/validate";

export type SpecLoader = (hash: string, record: any) => Spec | { error: string };

export function addContracts(into: Map<string, Resolution>, records: Record<string, any> = {}, loadSpec: SpecLoader) {
  for (const [id, r] of Object.entries(records)) {
    if (typeof r !== "object" || r === null) continue;
    if (r.kind === "stellar_asset") into.set(id, { kind: "stellar_asset", asset: r.asset });
    else if ((r.kind === "wasm" || r.kind === "external_ref") && r.wasm_hash)
      into.set(id, { kind: "wasm", hash: r.wasm_hash, spec: loadSpec(r.wasm_hash, r) });
  }
}

export function addTokens(into: Map<string, TokenMeta>, records: Record<string, any> = {}) {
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

export function buildContext(
  network: Network,
  contracts: any[],
  tokens: any[],
  descriptors: { file: string; text: () => string }[],
  loadSpec: SpecLoader,
): LoadedContext {
  const context: Context = { networkPassphrase: NETWORKS[network], contracts: new Map(), tokens: new Map(), documents: [] };
  contracts.forEach((c) => addContracts(context.contracts, c, loadSpec));
  tokens.forEach((t) => addTokens(context.tokens, t));
  const documentsIgnored: string[] = [];
  const documents: DescriptorDocument[] = [];
  for (const { file, text } of descriptors) {
    try {
      documents.push(parseDocument(file, text()));
    } catch (e) {
      documentsIgnored.push(`${file}: ${(e as Error).message}`);
    }
  }
  context.documents = documents;
  return { context, documentsIgnored };
}
