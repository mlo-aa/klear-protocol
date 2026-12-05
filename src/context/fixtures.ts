// The cases, on top of the frozen state of default.ts. No network access.
import { buildContext, type LoadedContext } from "./build";
import { VENDOR, defaultContext, DEFAULT_DESCRIPTORS, loadSpec, stateFiles } from "./default";

export { DEFAULT_DESCRIPTORS, defaultContext, type LoadedContext };

const vendorFiles: Record<string, string> = {
  ...stateFiles,
  ...(import.meta.glob("../../vendor/khadevs-cases/{cases,real}/**/*.json", { query: "?raw", import: "default", eager: true }) as Record<string, string>),
};
const craftedFiles = import.meta.glob("../../fixtures/crafted/**/*.json", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const CRAFTED = "../../fixtures/crafted/";

export function vendorText(path: string): string {
  const text = vendorFiles[VENDOR + path];
  if (text === undefined) throw new Error(`missing vendor file ${path}`);
  return text;
}
const vendorJson = (path: string) => JSON.parse(vendorText(path));
const craftedJson = (path: string) => (craftedFiles[CRAFTED + path] ? JSON.parse(craftedFiles[CRAFTED + path]) : undefined);

const idsIn = (prefix: string, files: Record<string, string>) =>
  Object.keys(files)
    .filter((p) => p.startsWith(prefix))
    .map((p) => p.slice(prefix.length, -".json".length))
    .sort();

export const VENDOR_CASE_IDS = idsIn(`${VENDOR}cases/`, vendorFiles);
export const CRAFTED_CASE_IDS = idsIn(`${CRAFTED}cases/`, craftedFiles);

export function loadCase(id: string): any {
  return CRAFTED_CASE_IDS.includes(id) ? craftedJson(`cases/${id}.json`) : vendorJson(`cases/${id}.json`);
}

/** The context a case file defines: real/ state, overridden by the case. */
export function caseContext(c: any): LoadedContext {
  return buildContext(
    "mainnet",
    [vendorJson("real/contracts.json"), c.contracts],
    [vendorJson("real/tokens.json"), c.tokens],
    ((c.descriptors ?? []) as string[]).map((file) => ({ file, text: () => vendorText(file) })),
    loadSpec,
  );
}
