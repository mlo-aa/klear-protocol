// Library build ("klear-protocol"). The web app has its own config: vite.config.ts.
import { copyFileSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { defineConfig, type Plugin } from "vite";

const require = createRequire(import.meta.url);
const WASM = "klear_xdr.wasm";

/** Ships the wasm and the stylesheet next to the code. */
function assets(): Plugin {
  return {
    name: "klear-lib-assets",
    buildStart() {
      this.emitFile({
        type: "asset",
        fileName: WASM,
        source: readFileSync(require.resolve("@stellar/stellar-xdr-json/stellar_xdr_json_bg.wasm")),
      });
    },
    // Written after bundling: Vite would otherwise inline the file as a data: URL in library mode.
    // This exact form is what consumers' bundlers recognise and copy.
    renderChunk(code) {
      const marker = /(["'`])__KLEAR_WASM_URL__\1/g;
      return marker.test(code) ? code.replace(marker, `new URL("./${WASM}", import.meta.url).href`) : null;
    },
    writeBundle(_options, bundle) {
      const chunks = Object.values(bundle).flatMap((f) => (f.type === "chunk" ? [f.code] : []));
      if (!chunks.some((c) => c.includes(`new URL("./${WASM}"`))) this.error("the wasm URL was not written into the build");
      copyFileSync("src/lib/styles.css", "dist-lib/styles.css");
    },
  };
}

export default defineConfig({
  plugins: [assets()],
  publicDir: false,
  build: {
    outDir: "dist-lib",
    minify: false,
    lib: { entry: { index: "src/lib/index.ts", react: "src/lib/react.tsx" }, formats: ["es"] },
    rolldownOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/, /^@stellar\//],
      output: { entryFileNames: "[name].js", chunkFileNames: "[name]-[hash].js" },
    },
  },
});
