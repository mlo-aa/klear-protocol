// tsc keeps the extensionless relative imports of the sources; consumers on "nodenext" need them spelled out.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../dist-lib/types/", import.meta.url));
for (const file of readdirSync(root, { recursive: true })) {
  if (!file.endsWith(".d.ts")) continue;
  const path = join(root, file);
  const spelled = (_, lead, quote, spec) =>
    lead + quote + spec + (existsSync(resolve(dirname(path), `${spec}.d.ts`)) ? ".js" : "/index.js") + quote;
  const text = readFileSync(path, "utf8");
  writeFileSync(path, text.replace(/(from\s+|import\()(["'])(\.\.?\/[^"']+?)(?<!\.js)\2/g, spelled));
}
