// Records the real viewer, frame by frame, from a running dev server of the site
// (`npm run dev` at the repository root). Uses an installed browser: nothing is downloaded.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const BASE = process.env.KLEAR_URL ?? "http://127.0.0.1:5173";
const SIZE = { width: 390, height: 716 };
const path = (p) => fileURLToPath(new URL(p, import.meta.url));
const xdr = (name) => JSON.parse(readFileSync(path(`../../vendor/khadevs-cases/real/${name}.json`), "utf8")).envelope_xdr;
// Two real mainnet transactions: one fully described, one with no description.
const PARTS = [
  { xdr: xdr("aquarius-swap-chained"), badge: ".badge-described", frames: 225, drift: 0 },
  { xdr: xdr("mint-batch"), badge: ".badge-raw", frames: 135, drift: 1.4 },
];
const PASTE_AT = 24;

const browser = await chromium.launch({ channel: process.env.KLEAR_BROWSER ?? "msedge" });
const manifest = {};
for (const lang of ["en", "es"]) {
  const dir = path(`../public/capture/${lang}/`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const page = await browser.newPage({ viewport: SIZE, deviceScaleFactor: 2.5, reducedMotion: "reduce" });
  let n = 0;
  let last;
  const file = (i) => `${dir}${String(i).padStart(4, "0")}.jpg`;
  const shoot = async () => {
    last = file(n++);
    await page.screenshot({ path: last, type: "jpeg", quality: 92 });
  };
  const hold = (count) => {
    for (let i = 0; i < count; i++) copyFileSync(last, file(n++));
  };

  for (const part of PARTS) {
    const end = n + part.frames;
    await page.goto(`${BASE}/${lang}/app`);
    await page.locator("textarea").waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.locator("textarea").focus();
    await shoot();
    hold(PASTE_AT - 1);
    await page.locator("textarea").fill(part.xdr);
    await page.locator(part.badge).first().waitFor();
    await shoot();
    hold(23);
    // Scroll until the card that carries the badge is at the top of the screen.
    const target = await page.locator(part.badge).first().evaluate((badge) => badge.closest("article").getBoundingClientRect().top + scrollY - 20);
    const steps = 42;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      await page.evaluate((y) => scrollTo(0, y), target * (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2));
      await shoot();
    }
    // Then read on, slowly, to the end of the part.
    const rest = end - n;
    const still = Math.min(rest, 40);
    hold(still);
    for (let i = 1; i <= rest - still; i++) {
      await page.evaluate((y) => scrollTo(0, y), target + i * part.drift);
      await shoot();
    }
  }
  manifest[lang] = { total: n, rawAt: PARTS[0].frames, pasteAt: PASTE_AT, ...SIZE };
  console.log(lang, n, "frames");
  await page.close();
}
await browser.close();
mkdirSync(path("../src/generated/"), { recursive: true });
writeFileSync(path("../src/generated/capture.json"), JSON.stringify(manifest, null, 2) + "\n");
