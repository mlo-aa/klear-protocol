// The SEP-48 interface of a contract (contractspecv0), as XDR-JSON entries.
import type { Json } from "../decode/xdr";

export type SpecType = Json;
export type Input = { name: string; type: SpecType };

export interface Spec {
  entries: Json[];
}

export const functionsNamed = (spec: Spec, name: string): Json[] =>
  spec.entries.filter((e) => e.function_v0?.name === name).map((e) => e.function_v0);

/** The struct UDT with this name, only if exactly one is declared. */
export function structNamed(spec: Spec | null, name: string): Json | undefined {
  const found = spec?.entries.filter((e) => e.udt_struct_v0?.name === name) ?? [];
  return found.length === 1 ? found[0].udt_struct_v0 : undefined;
}

export const inputsOf = (fn: Json): Input[] => fn.inputs.map((i: Json) => ({ name: i.name, type: i.type }));

/** draft §2.1: members named exactly "0" to "n-1", in order. */
export function tupleStructArity(struct: Json): number | null {
  const n = struct.fields.length;
  return n > 0 && struct.fields.every((f: Json, i: number) => f.name === String(i)) ? n : null;
}

/** Short name of a spec type (snake_case, as the draft writes them). */
export function typeName(t: SpecType): string {
  if (typeof t === "string") return t;
  const [kind, v] = Object.entries(t)[0] as [string, Json];
  switch (kind) {
    case "option":
      return `option<${typeName(v.value_type)}>`;
    case "result":
      return `result<${typeName(v.ok_type)}>`;
    case "vec":
      return `vec<${typeName(v.element_type)}>`;
    case "map":
      return `map<${typeName(v.key_type)},${typeName(v.value_type)}>`;
    case "tuple":
      return `tuple<${v.value_types.map(typeName).join(",")}>`;
    case "bytes_n":
      return `bytes_n<${v.n}>`;
    case "udt":
      return `udt:${v.name}`;
    default:
      return kind;
  }
}
