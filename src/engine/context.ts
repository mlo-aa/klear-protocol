// What the "wallet" holds: contract resolutions, token metadata and descriptors.
import type { Spec } from "./spec";
import type { DescriptorDocument } from "./validate";

export const NETWORKS = {
  mainnet: "Public Global Stellar Network ; September 2015",
  testnet: "Test SDF Network ; September 2015",
} as const;
export type Network = keyof typeof NETWORKS;

export type Resolution =
  | { kind: "wasm"; hash: string; spec: Spec | { error: string } }
  /** `asset` is "native" or "CODE:ISSUER"; it is only used after the hash check (§5.3). */
  | { kind: "stellar_asset"; asset: string };

export interface TokenMeta {
  decimals: number | null;
  symbol: string | null;
  /** "curated" (a list the wallet trusts) or "contract" (read from the token itself) */
  source: "curated" | "contract";
  secondSourceDecimals?: number;
}

export interface Context {
  networkPassphrase: string;
  contracts: Map<string, Resolution>;
  tokens: Map<string, TokenMeta>;
  documents: DescriptorDocument[];
}
