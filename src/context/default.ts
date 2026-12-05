// The frozen state a pasted XDR is read against. No network access. This is all the library
// ships with; the cases live in fixtures.ts, which only the app and the tests load.
import { Asset } from "@stellar/stellar-sdk";
import { decodeStream } from "../decode/xdr";
import { NETWORKS, type Network } from "../engine/context";
import type { Spec } from "../engine/spec";
import { buildContext, type LoadedContext } from "./build";

export const VENDOR = "../../vendor/khadevs-cases/";

export const stateFiles = import.meta.glob(
  [
    "../../vendor/khadevs-cases/{specs,descriptors}/**/*.json",
    "../../vendor/khadevs-cases/real/specs/*.json",
    "../../vendor/khadevs-cases/real/{contracts,tokens}.json",
  ],
  { query: "?raw", import: "default", eager: true },
) as Record<string, string>;

import craftedContracts from "../../fixtures/crafted/contracts.json?raw";

export function stateText(path: string): string {
  const text = stateFiles[VENDOR + path];
  if (text === undefined) throw new Error(`missing vendor file ${path}`);
  return text;
}
export const stateJson = (path: string) => JSON.parse(stateText(path));

/** Descriptors a free-pasted XDR is checked against on mainnet. */
export const DEFAULT_DESCRIPTORS = [
  "descriptors/draft/aquarius-front.json",
  "descriptors/draft/aquarius-router.json",
  "descriptors/draft/sep41-share-token.json",
  "descriptors/crafted/kale-plant.json",
  "descriptors/crafted/blend-submit.json",
];

export function loadSpec(hash: string): Spec | { error: string } {
  try {
    const crafted = stateFiles[`${VENDOR}specs/${hash}.json`] !== undefined;
    const file = stateJson(crafted ? `specs/${hash}.json` : `real/specs/${hash}.json`);
    return { entries: file.entries ?? decodeStream("ScSpecEntry", file.contractspecv0) };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export const documentAt = (file: string) => ({ file, text: () => stateText(file) });

/** The records and descriptors of a network, before they become a Context. */
export function defaultSources(network: Network) {
  if (network === "mainnet")
    return {
      contracts: [stateJson("real/contracts.json"), JSON.parse(craftedContracts)],
      tokens: [stateJson("real/tokens.json")],
      descriptors: DEFAULT_DESCRIPTORS.map(documentAt),
    };
  // The only asset a wallet holds on any network without being told: the native one.
  const native = { [Asset.native().contractId(NETWORKS[network])]: { kind: "stellar_asset", asset: "native" } };
  return { contracts: [native] as any[], tokens: [] as any[], descriptors: [] as ReturnType<typeof documentAt>[] };
}

export function defaultContext(network: Network): LoadedContext {
  const s = defaultSources(network);
  return buildContext(network, s.contracts, s.tokens, s.descriptors, loadSpec);
}
