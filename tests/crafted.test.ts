// Our own cases, plus draft rules the KHADEVS cases do not reach.
import { Asset } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { caseInputs, invocationEnvelope } from "../src/context/cases";
import { CRAFTED_CASE_IDS, caseContext, defaultContext, loadCase, vendorText } from "../src/context/fixtures";
import { decodeInput } from "../src/decode/input";
import { encodeXdr } from "../src/decode/xdr";
import { render, type Result } from "../src/engine";
import { NETWORKS } from "../src/engine/context";
import { parseStrict } from "../src/engine/json-strict";
import { duration, rfc3339, scaled, shownSymbol } from "../src/engine/numbers";
import { runCase } from "./compat";

describe("crafted fixtures (ours)", () => {
  it.each(CRAFTED_CASE_IDS)("%s", (id) => {
    const c = loadCase(id);
    expect(runCase(c)).toEqual(c.expected);
  });

  it("the USDC asset hashes to the contract ID used", () => {
    const usdc = new Asset("USDC", "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN");
    expect(usdc.contractId(NETWORKS.mainnet)).toBe("CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75");
  });
});

const run = (xdr: string, network: "mainnet" | "testnet" = "mainnet"): Result => {
  const decoded = decodeInput(xdr);
  if (!decoded.ok) throw new Error(decoded.error);
  return render(defaultContext(network).context, decoded.decoded);
};

describe("input handling", () => {
  it.each(["", "   "])("empty input", (s) => expect(decodeInput(s)).toMatchObject({ ok: false, error: "empty" }));
  it.each(["hola", "AAAA", "%%%", "AAAAAgAAAAA="])("invalid input %s does not throw", (s) =>
    expect(decodeInput(s)).toMatchObject({ ok: false, error: "invalid" }),
  );
  it("ignores whitespace inside a pasted XDR", () => {
    const [input] = caseInputs(loadCase("sac-trust"));
    expect(decodeInput(input.xdr.replace(/(.{20})/g, "$1\n ")).ok).toBe(true);
  });
});

describe("networks and preimages (draft §5.2, §5.3)", () => {
  const c = loadCase("sac-usdc-approve");
  const entry = c.auth[0];
  const body = (networkId: string) => ({
    network_id: networkId,
    nonce: "1",
    signature_expiration_ledger: 65600000,
    invocation: entry.root_invocation,
  });
  const mainnetId = "7ac33997544e3175d266bd022439b22cdb16508c01163f26e5cb2a3e1045a979";
  const address = entry.credentials.address_v2.address;

  it("describes a preimage with address", () => {
    const result = run(encodeXdr("HashIdPreimage", { soroban_authorization_with_address: { ...body(mainnetId), address } }));
    expect(result).toMatchObject({ type: "preimage", networkMismatch: false, entry: { tree: { call: { described: true } } } });
  });

  it("renders a legacy preimage raw", () => {
    const result = run(encodeXdr("HashIdPreimage", { soroban_authorization: body(mainnetId) }));
    expect(result).toMatchObject({ entry: { tree: { call: { described: false, reason: { code: "legacy_preimage" } } } } });
  });

  it("describes nothing for a preimage of another network", () => {
    const result = run(encodeXdr("HashIdPreimage", { soroban_authorization_with_address: { ...body(mainnetId), address } }), "testnet");
    expect(result).toMatchObject({ networkMismatch: true, entry: { tree: { call: { described: false } } } });
  });

  it("does not apply mainnet contracts on testnet", () => {
    const result = run(invocationEnvelope(loadCase("sac-usdc-transfer").invocation), "testnet");
    expect(result).toMatchObject({ operations: [{ invocation: { described: false } }] });
  });

  it("a SAC function without a built-in rule is raw", () => {
    const call = { ...loadCase("sac-usdc-transfer").invocation, function_name: "mint" };
    expect(run(invocationEnvelope(call))).toMatchObject({
      operations: [{ invocation: { described: false, reason: { code: "sac_function_unsupported" } } }],
    });
  });

  it("a wrong argument count makes the call raw (§4.4)", () => {
    const call = structuredClone(loadCase("sac-usdc-transfer").invocation);
    call.args.pop();
    expect(run(invocationEnvelope(call))).toMatchObject({ operations: [{ invocation: { described: false } }] });
  });
});

describe("value rules (§3)", () => {
  it("scales exactly", () => {
    expect(scaled(false, 170141183460469231731687303715884105727n, 7)).toBe("17014118346046923173168730371588.4105727");
    expect(scaled(true, 5n, 7)).toBe("-0.0000005");
    expect(scaled(false, 9007199254740993n, 0)).toBe("9007199254740993");
    expect(scaled(false, 1n, 18)).toBe("0.000000000000000001");
  });
  it("durations", () => {
    expect([2592000n, 5400n, 3601n, 90061n, 0n].map(duration)).toEqual(["30d", "1h 30m", "1h 1s", "1d 1h 1m 1s", "0s"]);
  });
  it("timestamps", () => {
    expect(rfc3339(253402300799n)).toBe("9999-12-31T23:59:59Z");
    expect(rfc3339(253402300800n)).toBeNull();
  });
  it("symbols", () => {
    expect(shownSymbol("US‮DC")).toBeNull();
    expect(shownSymbol("")).toBeNull();
    expect(shownSymbol("A".repeat(40))).toBe(`${"A".repeat(32)}…`);
  });
});

describe("descriptor documents (§1, Appendix A)", () => {
  it("rejects duplicate keys, also escaped ones", () => {
    expect(() => parseStrict('{"a":1,"a":2}')).toThrow("duplicate key");
    expect(() => parseStrict('{"a":{"b":[{"c":1,"\\u0063":2}]}}')).toThrow("duplicate key");
    expect(parseStrict('{"a":{"a":1},"b":["a","a"],"c":"a\\":"}')).toBeTruthy();
  });

  it("the descriptors the viewer uses match the Appendix A schema", async () => {
    const { default: Ajv } = await import("ajv/dist/2020");
    const { default: schema } = await import("../third_party/sep-appendix-a/descriptor.schema.json");
    const validate = new Ajv({ strict: false }).compile(schema);
    const { DEFAULT_DESCRIPTORS } = await import("../src/context/fixtures");
    for (const path of DEFAULT_DESCRIPTORS) expect(validate(JSON.parse(vendorText(path))), path).toBe(true);
  });

  it("every default descriptor loads", () => expect(defaultContext("mainnet").documentsIgnored).toEqual([]));
  it("every case context builds", () => {
    for (const id of CRAFTED_CASE_IDS) expect(caseContext(loadCase(id)).documentsIgnored).toEqual([]);
  });
});
