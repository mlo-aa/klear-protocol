// Writes the number shown on the landing, from a real run of the suite (`vitest list` does not
// expand the tests generated in loops). Exits with an error, leaving no file, if it cannot.
// `--if-missing` is for dev, test and typecheck; the build always counts again.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const out = path("../src/generated/test-count.json");

if (process.argv.includes("--if-missing") && existsSync(out)) process.exit(0);

const write = (count) => writeFileSync(out, `${JSON.stringify({ tests: count })}\n`);
mkdirSync(path("../src/generated"), { recursive: true });
write(0); // some tests render the landing, so the file has to exist while they run

const dir = mkdtempSync(join(tmpdir(), "klear-count-"));
const report = join(dir, "report.json");
try {
  const run = spawnSync(
    process.execPath,
    [path("../node_modules/vitest/vitest.mjs"), "run", "--reporter=default", "--reporter=json", `--outputFile.json=${report}`],
    { cwd: path(".."), stdio: "inherit" },
  );
  if (run.status !== 0) throw new Error("the test run failed");
  const { success, numPassedTests } = JSON.parse(readFileSync(report, "utf8"));
  if (!success || !Number.isInteger(numPassedTests) || numPassedTests < 1) throw new Error("the report has no passing tests");
  write(numPassedTests);
  console.log(`test count: ${numPassedTests}`);
} catch (error) {
  rmSync(out, { force: true });
  console.error(`could not count the tests: ${error.message}`);
  process.exitCode = 1;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
