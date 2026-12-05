// The demo imports "klear-protocol" by name, so it runs against the built library.
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  plugins: [react()],
  // Pre-bundling would move the code away from its wasm file.
  optimizeDeps: { exclude: ["klear-protocol", "@stellar/stellar-xdr-json"], include: ["@stellar/stellar-sdk"] },
  server: { host: "127.0.0.1", port: 5174 },
});
