// Engine output. It is language neutral: the i18n and view layers turn it into text.

export type Source = "xdr" | "fixture:contracts" | "fixture:tokens" | "descriptor" | "builtin-sac" | "i18n";

export type ReasonCode =
  | "contract_not_resolved"
  | "no_descriptor_wasm"
  | "no_descriptor_function"
  | "spec_unreadable"
  | "descriptor_invalid"
  | "asset_unverified"
  | "sac_function_unsupported"
  | "no_auth_path"
  | "argument_check"
  | "decimals_disagree"
  | "symbol_hostile"
  | "timestamp_range"
  | "enum_unlisted"
  | "authorizer_mismatch"
  | "source_creds_alone"
  | "legacy_preimage"
  | "legacy_root_not_described"
  | "contract_creation"
  | "unknown_credentials";

/** `text` is the English wording; it matches KHADEVS' `not_described` strings (see render.ts). */
export interface Reason {
  code: ReasonCode;
  text: string;
}

/** A Stellar asset whose contract ID was checked by hashing (§5.3). `issuer` is null for XLM. */
export interface VerifiedAsset {
  code: string;
  issuer: string | null;
}

export type FieldValue =
  | { kind: "raw"; text: string; isAddress: boolean }
  | {
      kind: "amount";
      negative: boolean;
      magnitude: bigint;
      /** null: unresolved, shown as raw units (§3.1) */
      decimals: number | null;
      symbol: string | null;
      tokenId: string;
      /** set when the token is a verified Stellar Asset Contract */
      asset: VerifiedAsset | null;
      unverified: boolean;
      metadataSource: Source | null;
    }
  | { kind: "timestamp"; seconds: bigint; iso: string }
  | { kind: "duration"; text: string }
  | { kind: "percent"; negative: boolean; magnitude: bigint; decimals: number }
  | { kind: "phrase"; text: string };

export interface Field {
  label: string;
  path: (string | number)[];
  value: FieldValue;
}

export interface RawArg {
  /** spec parameter name; null where §6 forbids spec labels or none is known */
  name: string | null;
  value: string;
  isAddress: boolean;
}

export type DescriptorRef = { origin: "builtin-sac" } | { origin: "document"; sha256: string; file: string };

export interface CallResult {
  kind: "call" | "create";
  described: boolean;
  contract: string;
  function: string;
  raw: RawArg[];
  // described only
  intent?: string;
  fields: Field[];
  omitted: number;
  asset?: VerifiedAsset;
  descriptor?: DescriptorRef;
  // not described only
  reason?: Reason;
  /** amount fields shown in raw units because `decimals` is unresolved */
  unresolved: { label: string; tokenId: string }[];
}

export interface TreeNode {
  call: CallResult;
  subInvocations: TreeNode[];
}

export type CredentialKind = "source_account" | "address_legacy" | "address_v2" | "address_with_delegates" | "unknown";

export interface AuthResult {
  credentials: { kind: CredentialKind; address?: string; signatureExpirationLedger?: number };
  /** §5.2 omission rule */
  omittable: boolean;
  tree: TreeNode;
}
