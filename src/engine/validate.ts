// Descriptor documents (draft §1) and validation of a function descriptor against a spec (§4.3).
//
// A reading of the draft at b9142bc. Where the draft leaves a choice, and for the wording of the
// failure messages, it follows KHADEVS/soroban-clear-sign-cases src/descriptor.rs at 0a7d466
// (MIT, © 2026 Khadim; see THIRD_PARTY_NOTICES.md), so their `expected` outcomes can be compared.
import { hash as sha256 } from "@stellar/stellar-sdk";
import { toHex } from "./hex";
import { parseStrict } from "./json-strict";
import { functionsNamed, structNamed, tupleStructArity, typeName, type Input, type Spec, type SpecType } from "./spec";

export interface DescriptorDocument {
  /** SHA-256 of the exact bytes as published (§4.3) */
  sha256: string;
  file: string;
  wasmHashes: string[];
  functions: Record<string, unknown>; // validated on use, one function at a time
}

export type Path = (string | number)[];

export type Format =
  | { name: "raw" }
  | { name: "amount"; token: { self: true } | { path: Path } }
  | { name: "timestamp" }
  | { name: "duration" }
  | { name: "percent"; decimals: number }
  | { name: "bool"; whenTrue: string; whenFalse: string }
  | { name: "enum"; values: Map<string, string> };

export interface ValidField {
  path: Path;
  label: string;
  format: Format;
  endType: SpecType;
}

export interface ValidFunction {
  intent: string;
  auth: Path | null;
  fields: ValidField[];
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** draft §1. Throws when the document is not usable at all. */
export function parseDocument(file: string, text: string): DescriptorDocument {
  let v: unknown;
  try {
    v = parseStrict(text);
  } catch (e) {
    throw new Error(`invalid JSON: ${(e as Error).message}`);
  }
  if (!isObject(v)) throw new Error("not a JSON object");
  if (v.version !== 1) throw new Error("unknown version: ignored");
  const hashes = v.wasm_hashes;
  if (!Array.isArray(hashes) || hashes.length === 0) throw new Error("wasm_hashes missing or empty");
  if (!hashes.every((h) => typeof h === "string" && /^[0-9a-f]{64}$/.test(h)))
    throw new Error("a wasm hash is not 64 lowercase hex characters");
  if (!isObject(v.functions)) throw new Error("functions missing or not an object");
  return {
    sha256: toHex(sha256(new TextEncoder().encode(text) as never)),
    file,
    wasmHashes: hashes as string[],
    functions: v.functions,
  };
}

// §3: non-empty printable ASCII, for intent, labels and phrases.
export const printableAscii = (s: unknown): s is string => typeof s === "string" && /^[\x20-\x7e]+$/.test(s);

// §3.6: the shortest decimal form of an integer.
export const enumKeyOk = (k: string) => /^(0|-?[1-9][0-9]*)$/.test(k);

function pathOf(v: unknown, what: string): Path {
  if (!Array.isArray(v)) throw new Error(`${what} is not an array`);
  if (v.length === 0) throw new Error(`${what} is empty`);
  v.forEach((s, i) => {
    if (typeof s === "string") return;
    if (i === 0) throw new Error(`${what} does not start with an input name`);
    if (!Number.isInteger(s)) throw new Error(`${what} has an element that is neither a name nor an integer`);
    if (s < -2147483648 || s > 2147483647) throw new Error(`${what} has an index ${s} that does not fit in a signed 32-bit value`);
  });
  return v as Path;
}

/** What a step does to a value, once the spec type it steps into is known (§2.1, §4.4). */
export type StepKind =
  | { how: "vec"; index: number }
  | { how: "positional"; arity: number; position: number }
  | { how: "member"; name: string; optional: boolean };

export function stepType(spec: Spec | null, t: SpecType, step: string | number): { type: SpecType; kind: StepKind } {
  const positional = (i: number, types: SpecType[], what: string): { type: SpecType; kind: StepKind } => {
    const position = i < 0 ? types.length + i : i;
    if (position < 0 || position >= types.length) throw new Error(`index ${i} is outside ${what} of ${types.length}`);
    return { type: types[position], kind: { how: "positional", arity: types.length, position } };
  };
  const structOf = (name: string) => {
    const st = structNamed(spec, name);
    if (!st) throw new Error(`"${name}" is not a struct UDT of the spec`);
    return st;
  };
  const udt: string | undefined = t?.udt?.name;
  if (typeof step === "number") {
    if (t?.vec) return { type: t.vec.element_type, kind: { how: "vec", index: step } };
    if (t?.tuple) return positional(step, t.tuple.value_types, "a tuple");
    if (udt !== undefined) {
      const st = structOf(udt);
      if (tupleStructArity(st) === null)
        throw new Error(`struct "${udt}" is not a tuple struct: an integer does not step into it`);
      return positional(
        step,
        st.fields.map((f: { type: SpecType }) => f.type),
        "a tuple struct",
      );
    }
  } else if (udt !== undefined) {
    const st = structOf(udt);
    if (tupleStructArity(st) !== null) throw new Error(`struct "${udt}" is a tuple struct: a string does not step into it`);
    const member = st.fields.find((f: { name: string }) => f.name === step);
    if (!member) throw new Error(`struct "${udt}" has no member "${step}"`);
    return { type: member.type, kind: { how: "member", name: step, optional: !!member.type?.option } };
  }
  throw new Error(`cannot step ${JSON.stringify(step)} into ${typeName(t)}`);
}

export function resolveType(spec: Spec | null, inputs: Input[], path: Path): SpecType {
  const input = inputs.find((i) => i.name === path[0]);
  if (!input) throw new Error(`no input named "${path[0]}"`);
  return path.slice(1).reduce((t: SpecType, step) => stepType(spec, t, step).type, input.type);
}

const INTEGERS = ["i128", "u128", "i64", "u64", "i32", "u32"];
const ACCEPTS: Record<string, string[]> = {
  amount: INTEGERS,
  percent: INTEGERS,
  timestamp: ["u64", "timepoint"],
  duration: ["u32", "u64", "duration"],
  bool: ["bool"],
  enum: ["u32", "i32", "u64", "i64"],
};

function onlyKeys(obj: Record<string, unknown>, allowed: string[], what: string) {
  const unknown = Object.keys(obj).find((k) => !allowed.includes(k));
  if (unknown !== undefined) throw new Error(`unknown key "${unknown}" in ${what}`);
}

function within<T>(prefix: string, run: () => T): T {
  try {
    return run();
  } catch (e) {
    throw new Error(`${prefix}: ${(e as Error).message}`);
  }
}

function formatOf(f: Record<string, unknown>, endType: SpecType, spec: Spec | null, inputs: Input[], what: string): Format {
  if ("format" in f && typeof f.format !== "string") throw new Error(`${what} format is not a string`);
  const fmt = f.format as string | undefined;
  const needs: [string, boolean][] = [
    ["token", fmt === "amount"],
    ["decimals", fmt === "percent"],
    ["true", fmt === "bool"],
    ["false", fmt === "bool"],
    ["values", fmt === "enum"],
  ];
  for (const [key, needed] of needs)
    if (key in f !== needed) throw new Error(`${what}: "${key}" must be present if and only if its format needs it`);
  if (fmt === undefined) return { name: "raw" };
  if (!Object.hasOwn(ACCEPTS, fmt)) throw new Error(`${what}: unknown format "${fmt}"`);
  if (!ACCEPTS[fmt].includes(endType as string)) throw new Error(`${what}: format ${fmt} does not accept ${typeName(endType)}`);

  switch (fmt) {
    case "amount": {
      const t = f.token;
      const keys = isObject(t) ? Object.keys(t) : [];
      if (isObject(t) && keys.length === 1 && t.self === true) return { name: "amount", token: { self: true } };
      if (isObject(t) && keys.length === 1 && keys[0] === "path") {
        const path = pathOf(t.path, `${what} token.path`);
        const end = within(`${what} token.path`, () => resolveType(spec, inputs, path));
        if (end !== "address") throw new Error(`${what}: token.path ends at ${typeName(end)}, not address`);
        return { name: "amount", token: { path } };
      }
      throw new Error(`${what}: token must be exactly {"self": true} or {"path": [...]}`);
    }
    case "percent": {
      const d = f.decimals as number;
      if (!Number.isInteger(d) || d < 0 || d > 38) throw new Error(`${what}: decimals must be an integer from 0 to 38`);
      return { name: "percent", decimals: d };
    }
    case "bool":
      if (!printableAscii(f.true)) throw new Error(`${what}: true is empty or not printable ASCII text`);
      if (!printableAscii(f.false)) throw new Error(`${what}: false is empty or not printable ASCII text`);
      return { name: "bool", whenTrue: f.true, whenFalse: f.false };
    case "enum": {
      if (!isObject(f.values)) throw new Error(`${what}: values is not an object`);
      const entries = Object.entries(f.values);
      if (entries.length === 0) throw new Error(`${what}: values has no entry`);
      const values = new Map<string, string>();
      for (const [k, v] of entries) {
        if (!enumKeyOk(k)) throw new Error(`${what}: values key "${k}" is not the shortest decimal form of an integer`);
        if (!printableAscii(v)) throw new Error(`${what}: values phrase is empty or not printable ASCII text`);
        values.set(k, v);
      }
      return { name: "enum", values };
    }
    default:
      return { name: fmt as "timestamp" | "duration" };
  }
}

/** draft §4.3. `spec` is null for the built-in Stellar Asset Contract descriptors (§5.3). */
export function validateFunction(name: string, fd: unknown, spec: Spec | null, inputs: Input[]): ValidFunction {
  if (spec) {
    const n = functionsNamed(spec, name).length;
    if (n !== 1) throw new Error(`the spec has ${n} functions named "${name}"`);
  }
  if (!isObject(fd)) throw new Error("function descriptor is not an object");
  onlyKeys(fd, ["intent", "auth", "fields"], "the function descriptor");
  if (typeof fd.intent !== "string") throw new Error("intent missing or not a string");
  if (!printableAscii(fd.intent)) throw new Error("intent is empty or not printable ASCII");

  let auth: Path | null = null;
  if ("auth" in fd) {
    const path = pathOf(fd.auth, "auth");
    const end = within("auth", () => resolveType(spec, inputs, path));
    if (end !== "address") throw new Error(`auth ends at ${typeName(end)}, not address`);
    auth = path;
  }

  const rawFields = "fields" in fd ? fd.fields : [];
  if (!Array.isArray(rawFields)) throw new Error("fields is not an array");
  const fields: ValidField[] = [];
  rawFields.forEach((f, i) => {
    const what = `field ${i}`;
    if (!isObject(f)) throw new Error(`${what} is not an object`);
    onlyKeys(f, ["path", "label", "format", "token", "decimals", "true", "false", "values"], what);
    if (!("path" in f)) throw new Error(`${what} has no path`);
    const path = pathOf(f.path, `${what} path`);
    if (!printableAscii(f.label)) throw new Error(`${what} label is empty or not printable ASCII`);
    const endType = within(what, () => resolveType(spec, inputs, path));
    const format = formatOf(f, endType, spec, inputs, what);
    if (fields.some((g) => JSON.stringify(g.path) === JSON.stringify(path))) throw new Error(`${what}: two fields have the same path`);
    fields.push({ path, label: f.label, format, endType });
  });
  return { intent: fd.intent, auth, fields };
}
