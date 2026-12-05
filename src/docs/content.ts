// The docs page is docs/INTEGRATION.md: one "## <language>" part, one "### " per section.
import source from "../../docs/INTEGRATION.md?raw";
import type { SiteLang } from "../i18n/site";
import { type Block, parse } from "./markdown";

/** Anchors by position, the same in both languages so that switching keeps the section. */
export const SECTION_IDS = ["intro", "how", "install", "engine", "react", "states", "types", "example", "limits", "license"];

const HEADINGS: Record<SiteLang, string> = { es: "Español", en: "English" };

export interface Section {
  id: string;
  title: string;
  blocks: Block[];
}

export function sections(lang: SiteLang): Section[] {
  const out: Section[] = [];
  let inside = false;
  for (const block of parse(source)) {
    if (block.kind === "heading" && block.level === 2) inside = block.text === HEADINGS[lang];
    else if (!inside) continue;
    else if (block.kind === "heading" && block.level === 3) out.push({ id: SECTION_IDS[out.length], title: block.text, blocks: [] });
    else out.at(-1)?.blocks.push(block);
  }
  return out;
}
