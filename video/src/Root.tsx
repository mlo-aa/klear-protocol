import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "../../design/klear-tokens.css";
import "../../design/texture/klear-atmosphere.css";
import { Composition } from "remotion";
import { FPS, TOTAL } from "./timeline";
import { Launch } from "./Video";

const FORMATS = [{ name: "16x9", width: 1920, height: 1080 }, { name: "4x5", width: 1080, height: 1350 }];

export function Root() {
  return (
    <>
      {(["en", "es"] as const).flatMap((lang) =>
        FORMATS.map((f) => (
          <Composition
            key={`${lang}-${f.name}`}
            id={`launch-${lang}-${f.name}`}
            component={Launch}
            durationInFrames={TOTAL}
            fps={FPS}
            width={f.width}
            height={f.height}
            defaultProps={{ lang, audio: null }}
          />
        )),
      )}
    </>
  );
}
