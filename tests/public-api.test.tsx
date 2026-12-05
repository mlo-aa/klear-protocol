// The public API ("klear-protocol"), in Node, against cases that already exist.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { caseInputs } from "../src/context/cases";
import { loadCase } from "../src/context/fixtures";
import { describe as klear, init, KlearError, type KlearResult } from "../src/lib";
import { KlearView } from "../src/lib/react";

const xdrOf = (id: string) => caseInputs(loadCase(id))[0].xdr;
const everyString = (value: unknown): string[] =>
  typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(everyString) : [];

describe("describe()", () => {
  it("describes a SAC transfer, with the issuer next to the code", async () => {
    const result = await klear(xdrOf("sac-usdc-transfer"), { network: "mainnet", lang: "es" });
    const [card] = result.cards;
    expect(card).toMatchObject({ state: "described", badge: "Con descripción", intent: "Enviar tokens", operation: 0, depth: 0 });
    const issued = card.rows.find((r) => r.parts.some((p) => p.kind === "issuer"))!;
    expect(issued.value).toContain("USDC");
    expect(issued.value).toContain("GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN");
  });

  it("describes a standalone authorization", async () => {
    const result = await klear(xdrOf("sac-usdc-approve"), { network: "mainnet", lang: "en" });
    expect(result.type).toBe("auth");
    expect(result.transaction).toBeNull();
    expect(result.cards[0]).toMatchObject({ state: "described", badge: "With description", operation: null });
    expect(result.cards[0].authorization!.rows.length).toBeGreaterThan(0);
    expect(result.cards[0].warnings.length).toBeGreaterThan(0);
  });

  it("returns a raw card, with a reason and the arguments, when there is no description", async () => {
    const result = await klear(xdrOf("kale-batch-plant-no-descriptor"), { network: "mainnet", lang: "pt-BR" });
    const raw = result.cards.find((c) => c.state === "raw")!;
    expect(raw.badge).toMatch(/Sem descrição/);
    expect(raw.reason!.text).toBeTruthy();
    expect(raw.rawRows.length).toBeGreaterThan(0);
  });

  it("describes nothing on a network it has no state for", async () => {
    const result = await klear(xdrOf("sac-usdc-transfer"), { network: "testnet", lang: "es" });
    expect(result.cards.every((c) => c.state === "raw")).toBe(true);
  });

  it("takes extra state from context, and reports invalid descriptors", async () => {
    const result = await klear(xdrOf("sac-usdc-transfer"), {
      network: "mainnet",
      lang: "es",
      context: { descriptors: [{ name: "broken.json", json: "{" }] },
    });
    expect(result.ignoredDescriptors).toHaveLength(1);
    expect(result.cards[0].state).toBe("described");
  });

  it.each([
    ["", "empty"],
    ["not an xdr", "invalid"],
  ])("rejects %j", async (input, code) => {
    await expect(klear(input, { network: "mainnet", lang: "es" })).rejects.toMatchObject({ name: "KlearError", code });
    expect(new KlearError("empty")).toBeInstanceOf(Error);
  });

  it("never says verified", async () => {
    await init();
    const results: KlearResult[] = [];
    for (const lang of ["es", "pt-BR", "en"] as const)
      for (const id of ["sac-usdc-transfer", "sac-usdc-approve", "kale-batch-plant-no-descriptor"])
        results.push(await klear(xdrOf(id), { network: "mainnet", lang }));
    for (const r of results)
      for (const c of r.cards) expect([c.badge, c.intent ?? "", c.hint ?? ""].join(" ")).not.toMatch(/verific|verified/i);
    expect(everyString(results).filter((s) => /^(verificado|verified)$/i.test(s))).toEqual([]);
  });
});

describe("<KlearView>", () => {
  it("starts empty and busy: no cards before the XDR has been read", () => {
    const html = renderToStaticMarkup(<KlearView xdr="x" network="mainnet" lang="es" theme="dark" />);
    expect(html).toBe('<div class="klear" data-theme="dark" aria-busy="true" aria-live="polite"></div>');
  });
});
