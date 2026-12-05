import react from "@vitejs/plugin-react";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import { routePages } from "./src/site/head.ts";

let out = "dist";
const staticRoutes: Plugin = {
  name: "klear-static-routes",
  apply: "build",
  configResolved: (config) => void (out = join(config.root, config.build.outDir)),
  closeBundle() {
    for (const { file, html } of routePages(readFileSync(join(out, "index.html"), "utf8"))) {
      mkdirSync(dirname(join(out, file)), { recursive: true });
      writeFileSync(join(out, file), html);
    }
  },
};

export default defineConfig({
  plugins: [react(), staticRoutes],
  optimizeDeps: { exclude: ["@stellar/stellar-xdr-json"] },
  server: { host: "127.0.0.1", port: 5173 },
  test: { include: ["tests/**/*.test.{ts,tsx}"], setupFiles: ["tests/setup.ts"] },
});
