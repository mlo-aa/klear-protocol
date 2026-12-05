// A derived XDR carries a filler source account and fee: they must not look like a real transaction.
import { describe, expect, it } from "vitest";
import { PLACEHOLDER_SOURCE } from "../src/context/cases";
import { screens } from "./screen";

const NOTICE = { es: "Caso de ejemplo, sin transacción real", "pt-BR": "Caso de exemplo, sem transação real", en: "Example case, no real transaction" };

describe.each(["es", "pt-BR", "en"] as const)("transaction card (%s)", (locale) => {
  it.each(["sac-usdc-transfer", "sac-usdc-approve"])("%s: derived XDR shows the notice first and no card", (id) => {
    for (const { view, html } of screens(id, locale)) {
      expect(view.title).toBeUndefined();
      expect(view.lines).toEqual([]);
      expect(html).not.toContain('class="tx"');
      expect(html).not.toContain(PLACEHOLDER_SOURCE);
      expect(html.indexOf(NOTICE[locale])).toBeGreaterThan(-1);
      expect(html.indexOf(NOTICE[locale])).toBeLessThan(html.indexOf("<section") >>> 0);
    }
  });

  it("a real transaction keeps its card and has no notice", () => {
    const [{ view, html }] = screens("aquarius-swap-chained", locale);
    expect(view.title).toBeDefined();
    expect(html).toContain('class="tx"');
    expect(html).not.toContain(NOTICE[locale]);
  });
});
