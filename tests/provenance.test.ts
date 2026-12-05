// Acceptance criterion 3: nothing on screen without a stated origin, and values that claim to
// come from the XDR or a fixture really do.
import { describe, expect, it } from "vitest";
import { CRAFTED_CASE_IDS, VENDOR_CASE_IDS, caseContext, loadCase } from "../src/context/fixtures";
import type { Atom } from "../src/view/model";
import { screens } from "./screen";

const SOURCES = ["xdr", "fixture:contracts", "fixture:tokens", "descriptor", "builtin-sac", "i18n"];

/** Text nodes that are not inside an element carrying data-source. */
function unsourced(html: string): string[] {
  const stack: boolean[] = [];
  const found: string[] = [];
  for (const [, close, tag, attributes, selfClose, text] of html.matchAll(/<(\/?)([a-z0-9]+)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (text !== undefined) {
      if (text.trim() && !stack.includes(true)) found.push(text);
    } else if (close) stack.pop();
    else if (!selfClose && !["br", "input", "img"].includes(tag)) stack.push(attributes.includes("data-source="));
  }
  return found;
}

function atoms(value: unknown): Atom[] {
  if (!value || typeof value !== "object") return [];
  if ("text" in value && "source" in value) return [value as Atom];
  return Object.values(value).flatMap(atoms);
}

describe("provenance", () => {
  it("the checker notices unsourced text", () => {
    expect(unsourced('<div><span data-source="xdr">a</span>100 USDC</div>')).toEqual(["100 USDC"]);
  });

  it.each([...VENDOR_CASE_IDS, ...CRAFTED_CASE_IDS])("%s", (id) => {
    const { context } = caseContext(loadCase(id));
    for (const locale of ["es", "pt-BR", "en"] as const) {
      for (const { html, view, decoded } of screens(id, locale)) {
        expect(unsourced(html)).toEqual([]);
        const xdrJson = JSON.stringify(decoded.json);
        for (const atom of atoms(view)) {
          expect(SOURCES).toContain(atom.source);
          // Addresses and issuers must exist where they say they come from.
          if (atom.as !== "address" && atom.as !== "issuer") continue;
          if (atom.source === "xdr") {
            // The source account of a v0 envelope or an underlying muxed account are re-encoded.
            expect(xdrJson).toContain(atom.text);
          } else {
            expect(atom.source).toBe("fixture:contracts");
            const records = [...context.contracts.values()];
            expect(records.some((r) => r.kind === "stellar_asset" && r.asset.endsWith(`:${atom.text}`))).toBe(true);
          }
        }
      }
    }
  });
});
