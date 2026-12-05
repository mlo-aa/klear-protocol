// The public types of "klear-protocol". They depend on nothing else in the repository.
// Changes that break them need a new major version.

export type KlearNetwork = "mainnet" | "testnet";
export type KlearLang = "es" | "pt-BR" | "en";

/**
 * "described": a description matched this call and passed its checks. It does not mean the
 * contract is honest. "raw": there is no description; only the original data is shown.
 */
export type KlearCardState = "described" | "raw";

export interface KlearPart {
  text: string;
  /** set for values that need their own treatment on screen */
  kind?: "address" | "issuer" | "code";
}

export interface KlearRow {
  label: string;
  /** all the parts joined with spaces: nothing is abbreviated */
  value: string;
  parts: KlearPart[];
}

export interface KlearReason {
  title: string;
  text: string;
  detailTitle: string;
  detail: string;
}

export interface KlearAuthorization {
  title: string;
  /** who authorizes, and until when */
  rows: KlearRow[];
  warnings: string[];
  /** the authorization repeats the call of its operation; it is still listed */
  repeatsCall: boolean;
}

export interface KlearCard {
  state: KlearCardState;
  /** "Con descripción" / "Sin descripción — vista técnica", in the card's language */
  badge: string;
  /** the language this card is written in; may differ from the one asked for */
  lang: KlearLang;
  intent: string | null;
  rows: KlearRow[];
  warnings: string[];
  /** other things the person has to be told */
  notices: string[];
  hint: string | null;
  origin: string | null;
  /** only on raw cards that went through the description rules */
  reason: KlearReason | null;
  rawTitle: string;
  rawRows: KlearRow[];
  /** zero-based operation, or null for a standalone authorization entry */
  operation: number | null;
  operationTitle: string | null;
  /** null for the call of the operation itself */
  authorization: KlearAuthorization | null;
  /** 0 for the root of an authorization; more for its sub-invocations */
  depth: number;
}

export interface KlearResult {
  type: "transaction" | "auth" | "preimage";
  network: KlearNetwork;
  lang: KlearLang;
  /** source account, fee and memo; null for authorization entries and preimages */
  transaction: { title: string; rows: KlearRow[] } | null;
  /** about the input as a whole; show them above the cards */
  warnings: string[];
  /** every operation and authorization, in order. Show all of them before asking to sign. */
  cards: KlearCard[];
  /** descriptors from `context` that were rejected as invalid */
  ignoredDescriptors: string[];
}

/** Extra state your wallet trusts, added on top of the frozen state the library ships with. */
export interface KlearContext {
  contracts?: Record<
    string,
    | { kind: "stellar_asset"; asset: string }
    | { kind: "wasm"; wasmHash: string; spec?: { entries: unknown[] } | { contractspecv0: string } }
  >;
  tokens?: Record<string, { decimals: number | null; symbol: string | null; source?: "curated" | "contract" }>;
  /** descriptor documents as JSON text, exactly as published (they are identified by hash) */
  descriptors?: { name: string; json: string }[];
}

export interface DescribeOptions {
  network: KlearNetwork;
  lang: KlearLang;
  context?: KlearContext;
}

export interface InitOptions {
  /** where to load the stellar-xdr-json wasm from; by default, the copy shipped with the library */
  wasmUrl?: string;
}

/** "empty" and "invalid": the input is not a supported XDR. "failed": it could not be interpreted. */
export type KlearErrorCode = "empty" | "invalid" | "failed";
