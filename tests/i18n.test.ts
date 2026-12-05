import { describe, expect, it } from "vitest";
import { CRAFTED_CASE_IDS, VENDOR_CASE_IDS, defaultContext, loadCase } from "../src/context/fixtures";
import { SAC_DESCRIPTORS } from "../src/engine/sac";
import { formatDecimal } from "../src/i18n/format";
import { DESCRIPTOR_TRANSLATIONS, MESSAGES, findTranslation, messagesComplete, translationValid } from "../src/i18n/translate";
import { cards, screens } from "./screen";

const OTHER = ["es", "pt-BR"] as const;
const ALL_CASES = [...VENDOR_CASE_IDS, ...CRAFTED_CASE_IDS];

describe("message files", () => {
  it.each(OTHER)("%s has every key of en with the same placeholders", (locale) => {
    expect(messagesComplete(MESSAGES[locale])).toBe(true);
    expect(Object.keys(MESSAGES[locale]).sort()).toEqual(Object.keys(MESSAGES.en).sort());
  });

  it("the English SAC strings are the ones of draft §5.3", () => {
    for (const [fn, d] of Object.entries(SAC_DESCRIPTORS)) {
      expect(MESSAGES.en[`sac.${fn}.intent` as keyof typeof MESSAGES.en]).toBe(d.intent);
      for (const f of d.fields) expect(MESSAGES.en[`sac.${fn}.${f.path[0]}`]).toBe(f.label);
    }
  });
});

describe("descriptor translations (PROPOSAL)", () => {
  const { documents } = defaultContext("mainnet").context;

  it.each(OTHER)("%s covers every default descriptor", (locale) => {
    for (const doc of documents) expect(findTranslation(doc, locale), doc.file).toBeDefined();
  });

  it("is rejected as a whole on a hash, key or placeholder difference", () => {
    const doc = documents.find((d) => d.file.includes("blend"))!;
    const good = findTranslation(doc, "es")!;
    const broken = (change: (t: any) => void) => {
      const copy = structuredClone(good);
      change(copy);
      return translationValid(doc, copy);
    };
    expect(broken(() => {})).toBe(true);
    expect(broken((t) => (t.descriptorSha256 = "0".repeat(64)))).toBe(false);
    expect(broken((t) => delete t.functions.submit.fields.from)).toBe(false);
    expect(broken((t) => delete t.functions.submit.fields["requests.0.request_type"].phrases["4"])).toBe(false);
    expect(broken((t) => (t.functions.submit.intent += " {amount}"))).toBe(false);
  });
});

describe("translations change words, not content", () => {
  it.each(ALL_CASES)("%s shows the same fields in every language", (id) => {
    const shape = (locale: "es" | "pt-BR" | "en") =>
      screens(id, locale).flatMap((s) =>
        cards(s.view).map((c) => ({
          state: c.state,
          lines: c.lines.length,
          raw: c.raw.map((r) => r.value),
          // addresses and other XDR values are identical; only formatting of numbers may differ
          addresses: c.lines.flatMap((l) => l.value.filter((a) => a.as === "address" || a.as === "issuer").map((a) => a.text)),
        })),
      );
    expect(shape("es")).toEqual(shape("en"));
    expect(shape("pt-BR")).toEqual(shape("en"));
  });
});

describe("all or nothing", () => {
  it("a missing message key turns the screen to English, with a notice", () => {
    const es = { ...MESSAGES.es } as Record<string, string>;
    delete es["sac.transfer.to"];
    const [{ view }] = screens("sac-usdc-transfer", "es", { messages: { ...MESSAGES, es } });
    const [card] = cards(view);
    expect(card.lang).toBe("en");
    expect(card.untranslated).toBeDefined();
    expect(card.intent!.text).toBe("Send tokens");
    expect(card.lines.map((l) => l.label.text)).toContain("Recipient");
    expect(card.badge.text).toBe("With description");
  });

  it("an untranslated descriptor keeps its whole card in English", () => {
    const [{ view }] = screens("aquarius-swap-chained", "es", {
      translations: DESCRIPTOR_TRANSLATIONS.filter((t) => !t.functions.swap_chained),
    });
    const [swap] = cards(view);
    expect(swap.lang).toBe("en");
    expect(swap.untranslated!.text).toMatch(/Sin traducción/);
    expect([swap.badge.text, swap.intent!.text, swap.lines[0].label.text]).toEqual(["With description", "Swap tokens", "You pay"]);
    // the SAC transfer below it is still in Spanish
    expect(cards(view).find((c) => c.intent?.text === "Enviar tokens")).toBeDefined();
  });
});

describe("cards that must not be described (acceptance criterion 2)", () => {
  const mustBeRaw = [
    "sac-impersonation",
    "aquarius-duplicate-key",
    "aquarius-unknown-key",
    "kale-batch-plant-no-descriptor",
    "kale-plant-legacy-credentials",
    "enum-unlisted-value",
    "enum-key-not-canonical",
    "tuple-struct-by-member-name",
    "tuple-struct-wrong-length",
  ];
  it.each(mustBeRaw)("%s shows the no-description state and a reason", (id) => {
    const raw = screens(id, "es").flatMap((s) => cards(s.view)).filter((c) => c.state === "raw");
    expect(raw.length).toBeGreaterThan(0);
    for (const card of raw) {
      expect(card.badge.text).toBe("Sin descripción — vista técnica");
      expect(card.reason!.text.text).toBeTruthy();
      expect(card.intent?.source).not.toBe("descriptor");
      expect(card.raw.length).toBeGreaterThan(0);
      expect(card.rawOpen).toBe(true);
    }
  });

  it.each(["aquarius-duplicate-key", "aquarius-unknown-key"])("%s mixes described and raw nodes", (id) => {
    const states = screens(id, "es").flatMap((s) => cards(s.view).map((c) => c.state));
    expect(new Set(states)).toEqual(new Set(["raw", "described"]));
  });

  it("a hostile symbol never reaches the screen", () => {
    for (const { html } of screens("hostile-symbol", "es")) expect(html).not.toMatch(/[‪-‮⁦-⁩]/);
  });
});

describe("issuer next to the code (PR #2, acceptance criterion 4)", () => {
  it.each(OTHER)("%s", (locale) => {
    for (const { view } of screens("sac-usdc-transfer", locale)) {
      const [card] = cards(view);
      expect(card.lines.map((l) => `${l.label.text}: ${l.value.map((a) => a.text).join(" ")}`)).toMatchSnapshot();
    }
  });

  it.each(ALL_CASES)("%s: every issued asset code is followed by its issuer", (id) => {
    for (const { view } of screens(id, "es"))
      for (const card of cards(view))
        for (const { value } of card.lines)
          value.forEach((atom, i) => {
            if (atom.as === "code" && atom.source === "fixture:contracts" && atom.text !== "XLM")
              expect(value[i + 2]?.as).toBe("issuer");
          });
  });
});

describe("amount formatting (acceptance criterion 5)", () => {
  const big = 170141183460469231731687303715884105727n; // i128 max
  it.each(OTHER)("%s", (locale) => {
    expect({
      d0: formatDecimal(false, big, 0, locale),
      d7: formatDecimal(false, big, 7, locale),
      d18: formatDecimal(true, big, 18, locale),
      small: formatDecimal(false, 1n, 18, locale),
      thousand: formatDecimal(false, 12505000000n, 7, locale),
    }).toMatchSnapshot();
  });
  it("loses no digit", () => {
    for (const decimals of [0, 7, 18])
      expect(formatDecimal(false, big, decimals, "es").replace(/\D/g, "")).toBe(big.toString().replace(/0+$/, decimals ? "" : "$&"));
  });
  it("uses the decimal comma", () => {
    expect(formatDecimal(false, 15n, 1, "es")).toBe("1,5");
    expect(formatDecimal(false, 15n, 1, "pt-BR")).toBe("1,5");
  });
  it("loads each case", () => expect(ALL_CASES.every((id) => loadCase(id))).toBe(true));
});
