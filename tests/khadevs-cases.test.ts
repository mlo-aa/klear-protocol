import { describe, expect, it } from "vitest";
import { VENDOR_CASE_IDS, loadCase } from "../src/context/fixtures";
import { runCase } from "./compat";

// The JSON parser's own error position differs between implementations; file and reason must match.
const normalise = (o: any) => ({
  ...o,
  documents_ignored: o.documents_ignored?.map((s: string) => s.replace(/ at line \d+ column \d+$/, "")),
});

describe("KHADEVS cases (commit 0a7d466)", () => {
  it("loads all 23", () => expect(VENDOR_CASE_IDS).toHaveLength(23));
  it.each(VENDOR_CASE_IDS)("%s matches expected", (id) => {
    const c = loadCase(id);
    expect(normalise(runCase(c))).toEqual(normalise(c.expected));
  });
});

describe("the comparison itself", () => {
  it("fails when a single displayed value changes", () => {
    const c = loadCase("aquarius-swap-chained");
    const altered = structuredClone(c.expected);
    altered.operations[0].invocation.fields[0].value = "2 XLM";
    expect(normalise(runCase(c))).not.toEqual(normalise(altered));
  });
});
