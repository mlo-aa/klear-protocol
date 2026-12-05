// `stills`: key frames of every scene into out/frames. `video`: the four MP4s into out/.
// Renders with an installed browser (KLEAR_BROWSER_PATH) instead of downloading one.
import { existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";

const path = (p) => fileURLToPath(new URL(p, import.meta.url));
const browserExecutable =
  process.env.KLEAR_BROWSER_PATH ??
  ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(existsSync);
// Windows cannot start ffmpeg from a path over 260 characters: point this at a copy of
// node_modules/@remotion/compositor-* in a shorter folder.
const binariesDirectory = process.env.KLEAR_REMOTION_BINARIES ?? null;
const mode = process.argv[2];
const only = process.argv[3];
const KEY = { "1-xdr": 120, "2-question": 245, "3-logo": 395, "4a-described": 585, "4b-raw": 750, "5-devs": 960, "6-closing": 1150 };
const FILES = {
  "launch-en-16x9": "klear-launch-16x9.mp4", "launch-en-4x5": "klear-launch-4x5.mp4",
  "launch-es-16x9": "klear-launch-es-16x9.mp4", "launch-es-4x5": "klear-launch-es-4x5.mp4",
};

// The design files import SVG as text.
const webpackOverride = (config) => ({
  ...config,
  module: {
    ...config.module,
    rules: [
      { resourceQuery: /raw/, type: "asset/source" },
      ...config.module.rules.map((rule) => (rule?.test?.toString().includes("svg") ? { ...rule, resourceQuery: { not: [/raw/] } } : rule)),
    ],
  },
});

mkdirSync(path("../out/frames/"), { recursive: true });
const serveUrl = await bundle({ entryPoint: path("../src/index.ts"), publicDir: path("../public"), webpackOverride });
for (const [id, file] of Object.entries(FILES)) {
  if (only && !id.includes(only)) continue;
  const composition = await selectComposition({ serveUrl, id, browserExecutable });
  if (mode === "stills") {
    for (const [name, frame] of Object.entries(KEY)) {
      await renderStill({ serveUrl, composition, frame, browserExecutable, imageFormat: "jpeg", jpegQuality: 88, output: path(`../out/frames/${id.slice(7)}-${name}.jpg`) });
    }
    console.log("stills", id);
  } else {
    // An empty (silent) audio track is kept so that music can be added later.
    await renderMedia({ serveUrl, composition, codec: "h264", crf: 19, enforceAudioTrack: true, browserExecutable, binariesDirectory, outputLocation: path(`../out/${file}`) });
    console.log("video", file);
  }
}
