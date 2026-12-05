// Argument check (draft §4.4), host function invocation (§5.1), SAC calls (§5.3).
//
// A reading of the draft at b9142bc. Where the draft leaves a choice (omission count, reason
// strings) it follows KHADEVS/soroban-clear-sign-cases src/render.rs at 0a7d466
// (MIT, © 2026 Khadim; see THIRD_PARTY_NOTICES.md).
import type { Json } from "../decode/xdr";
import type { Context, Resolution } from "./context";
import { rawCall, rawValue } from "./fallback";
import { duration, rfc3339, scaled, shownSymbol } from "./numbers";
import { sacBuiltin, verifyAsset } from "./sac";
import { functionsNamed, inputsOf, type Input, type Spec } from "./spec";
import type { CallResult, DescriptorRef, Field, FieldValue, ReasonCode, Source, VerifiedAsset } from "./types";
import { stepType, validateFunction, type Path, type ValidField, type ValidFunction } from "./validate";

/** Thrown to fall back to the raw view (§6). */
export class NotDescribed extends Error {
  constructor(
    readonly code: ReasonCode,
    text: string,
  ) {
    super(text);
  }
}
const checkFailed = (why: string, code: ReasonCode = "argument_check") => new NotDescribed(code, `argument check failed: ${why}`);

export const kindOf = (v: Json): string => (typeof v === "string" ? v : Object.keys(v)[0]);

const SCV_NAMES = ["vec", "map", "address", "i128", "u128", "u64", "i64", "u32", "i32", "bool", "timepoint", "duration", "void"];
const scv = (v: Json) => (SCV_NAMES.includes(kindOf(v)) ? `SCV_${kindOf(v).toUpperCase()}` : "another SCVal");

// Strkey prefix: G account, C contract.
const isAccountOrContract = (v: Json) => typeof v?.address === "string" && /^[GC]/.test(v.address);

type Walk = { found: Json } | { beyond: true };

/** §4.4, rules 2 and 3. */
function follow(spec: Spec | null, inputs: Input[], args: Json[], path: Path): Walk {
  const position = inputs.findIndex((i) => i.name === path[0]);
  if (position < 0) throw checkFailed("no such input");
  let type = inputs[position].type;
  let value: Json = args[position];
  for (const step of path.slice(1)) {
    const next = stepType(spec, type, step);
    const k = next.kind;
    if (k.how === "member") {
      if (!value?.map) throw checkFailed(`expected SCV_MAP, found ${scv(value)}`);
      const entry = value.map.find((e: Json) => e.key?.symbol === k.name);
      if (entry) value = entry.val;
      else if (k.optional) value = "void"; // CAP-86
      else throw checkFailed(`no map entry "${k.name}"`);
    } else {
      if (!value?.vec) throw checkFailed(`expected SCV_VEC, found ${scv(value)}`);
      const items: Json[] = value.vec;
      if (k.how === "vec") {
        const i = k.index < 0 ? items.length + k.index : k.index;
        if (i < 0 || i >= items.length) return { beyond: true };
        value = items[i];
      } else {
        if (items.length !== k.arity) throw checkFailed(`a tuple of ${k.arity} holds ${items.length} elements`);
        value = items[k.position];
      }
    }
    type = next.type;
  }
  return { found: value };
}

/** §4.4 table. Spec types it does not list are not checked. */
function endOk(type: Json, v: Json): boolean {
  if (["u32", "i32", "u64", "i64", "u128", "i128", "timepoint", "duration", "bool"].includes(type)) return kindOf(v) === type;
  if (type === "address") return isAccountOrContract(v);
  // Claimable balance (B) and liquidity pool (L) addresses are not accepted.
  // TODO(draft): CAP-84 muxed contract addresses depend on the XDR library's version.
  if (type === "muxed_address") return typeof v?.address === "string" && !/^[BL]/.test(v.address);
  return true;
}

/** §4.4, rules 1 to 4. A null value is a field omitted because its path stepped past a vector. */
function argumentCheck(fd: ValidFunction, spec: Spec | null, inputs: Input[], args: Json[]) {
  if (args.length !== inputs.length) throw checkFailed(`${args.length} arguments for ${inputs.length} inputs`);
  const values = fd.fields.map((f) => {
    const walk = follow(spec, inputs, args, f.path);
    if ("beyond" in walk) return null;
    const value = walk.found;
    if (!endOk(f.endType, value)) throw checkFailed(`field "${f.label}" holds ${scv(value)}, not the form its spec type requires`);
    let tokenId: string | null = null;
    if (f.format.name === "amount" && "path" in f.format.token) {
      const token = follow(spec, inputs, args, f.format.token.path);
      if ("beyond" in token) throw checkFailed(`token path of "${f.label}" steps past the end of a vector`);
      const address = token.found?.address;
      if (typeof address !== "string" || !address.startsWith("C"))
        throw checkFailed(`token path of "${f.label}" ends at ${scv(token.found)}, not a contract address`);
      tokenId = address;
    }
    return { value, tokenId };
  });
  let authAddress: string | null = null;
  if (fd.auth) {
    const walk = follow(spec, inputs, args, fd.auth);
    if ("beyond" in walk) throw checkFailed("the auth path steps past the end of a vector");
    if (!isAccountOrContract(walk.found))
      throw checkFailed(`the auth path ends at ${scv(walk.found)}, not an account or contract address`);
    authAddress = walk.found.address;
  }
  return { values, authAddress };
}

interface TokenResolution {
  decimals: number | null;
  symbol: string | null;
  asset: VerifiedAsset | null;
  unverified: boolean;
  source: Source | null;
}

/** §3.1 and §5.3. Throws for the two metadata conditions that fail the argument check. */
function resolveToken(ctx: Context, tokenId: string): TokenResolution {
  const resolution = ctx.contracts.get(tokenId);
  if (resolution?.kind === "stellar_asset") {
    const asset = verifyAsset(resolution.asset, tokenId, ctx.networkPassphrase);
    if (asset) return { decimals: 7, symbol: asset.code, asset, unverified: false, source: "fixture:contracts" };
  }
  const meta = ctx.tokens.get(tokenId);
  if (!meta) return { decimals: null, symbol: null, asset: null, unverified: false, source: null };
  const { decimals, secondSourceDecimals } = meta;
  if (decimals !== null && secondSourceDecimals !== undefined && decimals !== secondSourceDecimals)
    throw checkFailed(`two sources give ${decimals} and ${secondSourceDecimals} decimals for ${tokenId}`, "decimals_disagree");
  let symbol: string | null = null;
  if (meta.symbol !== null) {
    symbol = shownSymbol(meta.symbol);
    if (symbol === null) throw checkFailed(`the symbol of ${tokenId} is empty or not printable ASCII`, "symbol_hostile");
  }
  return {
    decimals: decimals !== null && decimals <= 38 ? decimals : null,
    symbol,
    asset: null,
    unverified: meta.source === "contract",
    source: "fixture:tokens",
  };
}

const integerOf = (v: Json): bigint => BigInt(v[kindOf(v)]);
const signed = (n: bigint) => ({ negative: n < 0n, magnitude: n < 0n ? -n : n });

/** §3. Throws for the check failures §3 defines. */
function formatField(ctx: Context, f: ValidField, value: Json, tokenId: string | null): FieldValue {
  const format = f.format;
  switch (format.name) {
    case "raw":
      return { kind: "raw", text: rawValue(value), isAddress: typeof value?.address === "string" };
    case "amount": {
      const meta = resolveToken(ctx, tokenId!);
      return {
        kind: "amount",
        ...signed(integerOf(value)),
        decimals: meta.decimals,
        symbol: meta.symbol,
        tokenId: tokenId!,
        asset: meta.asset,
        unverified: meta.unverified,
        metadataSource: meta.source,
      };
    }
    case "timestamp": {
      const seconds = integerOf(value);
      const iso = rfc3339(seconds);
      if (!iso) throw checkFailed(`"${f.label}": ${seconds} has no RFC 3339 form (past 9999-12-31T23:59:59Z)`, "timestamp_range");
      return { kind: "timestamp", seconds, iso };
    }
    case "duration":
      return { kind: "duration", text: duration(integerOf(value)) };
    case "percent":
      return { kind: "percent", ...signed(integerOf(value)), decimals: format.decimals };
    case "bool":
      return { kind: "phrase", text: value.bool ? format.whenTrue : format.whenFalse };
    case "enum": {
      const n = integerOf(value).toString();
      const phrase = format.values.get(n);
      if (phrase === undefined) throw checkFailed(`"${f.label}": the value ${n} has no entry`, "enum_unlisted");
      return { kind: "phrase", text: phrase };
    }
  }
}

/** The draft's English form of a value (§3). */
export function englishValue(v: FieldValue): string {
  switch (v.kind) {
    case "raw":
    case "duration":
    case "phrase":
      return v.text;
    case "timestamp":
      return v.iso;
    case "percent":
      return `${scaled(v.negative, v.magnitude, v.decimals - 2)}%`;
    case "amount": {
      if (v.decimals === null) return `${v.negative ? "-" : ""}${v.magnitude} (raw units)`;
      const text = `${scaled(v.negative, v.magnitude, v.decimals)} ${v.symbol ?? v.tokenId}`;
      return v.unverified ? `${text} (unverified)` : text;
    }
  }
}

interface Applies {
  descriptor: ValidFunction;
  inputs: Input[];
  spec: Spec | null;
  ref: DescriptorRef;
  asset?: VerifiedAsset;
}

/** §4.1, §4.2, §4.3, §5.3: the descriptor that applies to a call, or why none does. */
function descriptorFor(ctx: Context, contract: string, fn: string): Applies {
  const resolution: Resolution | undefined = ctx.contracts.get(contract);
  if (!resolution) throw new NotDescribed("contract_not_resolved", "contract not resolved");
  if (resolution.kind === "stellar_asset") {
    const asset = verifyAsset(resolution.asset, contract, ctx.networkPassphrase);
    if (!asset) throw new NotDescribed("asset_unverified", "no asset the wallet holds hashes to this contract ID");
    const builtin = sacBuiltin(fn);
    if (!builtin)
      throw new NotDescribed("sac_function_unsupported", `Stellar Asset Contract function "${fn}" has no built-in rendering`);
    return { ...builtin, spec: null, ref: { origin: "builtin-sac" }, asset };
  }
  const spec = resolution.spec;
  if ("error" in spec) throw new NotDescribed("spec_unreadable", `spec unreadable: ${spec.error}`);
  const doc = ctx.documents.find((d) => d.wasmHashes.includes(resolution.hash));
  if (!doc) throw new NotDescribed("no_descriptor_wasm", "no descriptor for this Wasm");
  if (!Object.hasOwn(doc.functions, fn)) throw new NotDescribed("no_descriptor_function", `no descriptor for function "${fn}"`);
  const found = functionsNamed(spec, fn)[0];
  const inputs = found ? inputsOf(found) : [];
  try {
    const descriptor = validateFunction(fn, doc.functions[fn], spec, inputs);
    return { descriptor, inputs, spec, ref: { origin: "document", sha256: doc.sha256, file: doc.file } };
  } catch (e) {
    throw new NotDescribed("descriptor_invalid", `descriptor invalid: ${(e as Error).message}`);
  }
}

export type Role = { authNode: false } | { authNode: true; authorizer: string };

function described(ctx: Context, call: Json, role: Role): CallResult {
  const contract: string = call.contract_address;
  const fn: string = call.function_name;
  const args: Json[] = call.args;
  const { descriptor, inputs, spec, ref, asset } = descriptorFor(ctx, contract, fn);
  if (role.authNode && !descriptor.auth) throw new NotDescribed("no_auth_path", "the descriptor sets no auth path");
  const checked = argumentCheck(descriptor, spec, inputs, args);
  if (role.authNode && checked.authAddress !== role.authorizer)
    throw new NotDescribed(
      "authorizer_mismatch",
      `the address at the auth path (${checked.authAddress ?? "none"}) is not the entry's authorizer`,
    );

  const fields: Field[] = [];
  const unresolved: CallResult["unresolved"] = [];
  descriptor.fields.forEach((f, i) => {
    const found = checked.values[i];
    if (!found) return;
    const tokenId = f.format.name !== "amount" ? null : "self" in f.format.token ? contract : found.tokenId;
    const value = formatField(ctx, f, found.value, tokenId);
    if (value.kind === "amount" && value.decimals === null) unresolved.push({ label: f.label, tokenId: value.tokenId });
    fields.push({ label: f.label, path: f.path, value });
  });

  // §5.1 omission indication, as read by KHADEVS: a parameter is listed when some field's path
  // starts at it (a token path alone does not list it); each field omitted under §4.4 counts too.
  const listed = new Set(descriptor.fields.map((f) => f.path[0]));
  const omitted = inputs.filter((i) => !listed.has(i.name)).length + (checked.values.length - fields.length);

  return {
    kind: "call",
    described: true,
    contract,
    function: fn,
    intent: descriptor.intent,
    fields,
    omitted,
    asset,
    descriptor: ref,
    unresolved,
    raw: args.map((v, i) => ({ name: inputs[i].name, value: rawValue(v), isAddress: typeof v?.address === "string" })),
  };
}

/** One call under §5.1 or, for an authorization node, §5.2. */
export function renderCall(ctx: Context, call: Json, role: Role): CallResult {
  try {
    return described(ctx, call, role);
  } catch (e) {
    if (!(e instanceof NotDescribed)) throw e;
    return rawCall(ctx, call, role.authNode, { code: e.code, text: e.message });
  }
}
