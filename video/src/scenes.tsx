import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import sample from "../../vendor/khadevs-cases/real/aquarius-swap-chained.json";
import { Atmosphere, C, Logo, MONO, PlaneWipe, ramp, Reveal, SANS } from "./brand";
import capture from "./generated/capture.json";
import { COPY, type Lang } from "./copy";

/** Two layouts, 1920×1080 and 1080×1350. Nothing is cropped: each scene arranges itself. */
const useTall = () => {
  const { width, height } = useVideoConfig();
  return height > width;
};

const headline = (size: number) => ({ fontFamily: SANS, fontWeight: 400, fontSize: size, lineHeight: 1.08, letterSpacing: "-0.035em", color: C.mist });
const label = { fontFamily: MONO, fontWeight: 500, fontSize: 24, letterSpacing: "0.14em", color: C.sage } as const;

/** Scenes 1 and 2: the raw XDR fills the screen; then it goes out of focus. */
export function Xdr({ lang }: { lang: Lang }) {
  const frame = useCurrentFrame();
  const tall = useTall();
  const { width } = useVideoConfig();
  const blur = ramp(frame, 150, 205) * 14;
  const typed = Math.floor(ramp(frame, 0, 70, (t) => t) * 5200);
  const text = sample.envelope_xdr.repeat(Math.ceil(5200 / sample.envelope_xdr.length)).slice(0, Math.max(60, typed));
  const second = frame >= 150;
  return (
    <AbsoluteFill style={{ background: C.obsidian }}>
      <div
        style={{
          position: "absolute", inset: tall ? 56 : 72, overflow: "hidden", wordBreak: "break-all", fontFamily: MONO, fontSize: tall ? 30 : 31,
          lineHeight: 1.55, color: C.steel, filter: `blur(${blur}px)`, transform: `translateY(${-frame * 0.18}px) scale(${1 + frame * 0.00012})`,
        }}
      >
        {text}
      </div>
      <AbsoluteFill style={{ justifyContent: "flex-end", padding: tall ? 56 : 96 }}>
        <Reveal at={second ? 158 : 36} style={{ ...headline(tall ? 84 : 108), background: C.obsidian, padding: "36px 48px", borderRadius: 24, alignSelf: "flex-start", maxWidth: width - 112 }}>
          {second ? COPY[lang].question : COPY[lang].signing}
        </Reveal>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/** Scene 3 */
export function LogoScene() {
  const { width } = useVideoConfig();
  const tall = useTall();
  const frame = useCurrentFrame();
  return (
    <Atmosphere kind="focus">
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `scale(${1 + frame * 0.0004})` }}>
        <Logo width={width * (tall ? 0.66 : 0.42)} at={8} />
      </AbsoluteFill>
    </Atmosphere>
  );
}

/** Scene 4: frames recorded from the real viewer (scripts/capture.mjs), inside a frame. */
export function Viewer({ lang }: { lang: Lang }) {
  const frame = useCurrentFrame();
  const tall = useTall();
  const copy = COPY[lang];
  const { total, rawAt, pasteAt, width, height } = capture[lang];
  const index = Math.min(total - 1, frame);
  const raw = frame >= rawAt;
  const screenHeight = tall ? 1050 : 900;
  const screenWidth = (screenHeight * width) / height;
  const enter = ramp(frame, 0, 26);
  const pasting = [pasteAt, rawAt + pasteAt].some((at) => frame >= at - 8 && frame < at + 16);

  const caption = (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: tall ? "center" : "flex-start", textAlign: tall ? "center" : "left" }}>
      <span style={label}>{copy.real.toUpperCase()}</span>
      <Reveal key={raw ? "raw" : "described"} at={raw ? rawAt + 4 : pasteAt + 4} style={{ ...headline(tall ? 46 : 68), maxWidth: tall ? 960 : 700 }}>
        {raw ? copy.raw : copy.described}
      </Reveal>
    </div>
  );

  return (
    <Atmosphere kind="through">
      <AbsoluteFill style={{ flexDirection: tall ? "column" : "row", alignItems: "center", justifyContent: "center", gap: tall ? 36 : 180 }}>
        {caption}
        <div
          style={{
            position: "relative", padding: 12, borderRadius: 40, background: C.mineral, border: `1px solid ${C.petrol}`,
            boxShadow: "0 40px 90px rgba(0,0,0,.45)", clipPath: `inset(0 ${(1 - enter) * 100}% 0 0 round 40px)`,
          }}
        >
          <div style={{ width: screenWidth, height: screenHeight, borderRadius: 28, overflow: "hidden", background: C.mist }}>
            <Img src={staticFile(`capture/${lang}/${String(index).padStart(4, "0")}.jpg`)} style={{ width: "100%", height: "100%" }} />
          </div>
          {pasting && (
            <div style={{ position: "absolute", left: "50%", bottom: 48, translate: "-50% 0", background: C.obsidian, color: C.mist, border: `1px solid ${C.steel}`, borderRadius: 999, padding: "16px 30px", fontFamily: MONO, fontSize: 26, whiteSpace: "nowrap" }}>
              {copy.paste} · Ctrl V
            </div>
          )}
        </div>
      </AbsoluteFill>
    </Atmosphere>
  );
}

const code = (lang: Lang) => `import { describe } from "klear-protocol";
import { KlearView } from "klear-protocol/react";

const result = await describe(xdr, {
  network: "mainnet",
  lang: "${lang}",
});

<KlearView
  xdr={xdr}
  network="mainnet"
  lang="${lang}"
/>`;

const TOKEN = /("[^"]*")|\b(import|from|const|await)\b|(KlearView|describe)/g;
function highlighted(text: string) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    out.push(text.slice(last, m.index));
    out.push(<span key={m.index} style={{ color: m[1] ? "#a9d6b8" : m[2] ? "#9fc4e8" : C.mist, fontWeight: m[3] ? 500 : 400 }}>{m[0]}</span>);
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return out;
}

/** Scene 5: the snippet writes itself. */
export function Devs({ lang }: { lang: Lang }) {
  const frame = useCurrentFrame();
  const tall = useTall();
  const full = code(lang);
  const shown = full.slice(0, Math.floor(ramp(frame, 8, 140, (t) => t) * full.length));
  const copy = COPY[lang];
  return (
    <Atmosphere kind="focus">
      <AbsoluteFill style={{ flexDirection: tall ? "column" : "row-reverse", alignItems: "center", justifyContent: "center", gap: tall ? 56 : 90 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20, width: tall ? 920 : 640 }}>
          <span style={label}>{copy.devs}</span>
          <Reveal at={96} style={headline(tall ? 72 : 80)}>{copy.drop}</Reveal>
        </div>
        <pre style={{ margin: 0, width: tall ? 920 : 960, height: tall ? 760 : 720, boxSizing: "border-box", padding: "52px 56px", borderRadius: 32, background: C.obsidian, border: `1px solid ${C.petrol}`, fontFamily: MONO, fontSize: tall ? 27 : 28, lineHeight: 1.6, color: C.glacier, whiteSpace: "pre-wrap" }}>
          {highlighted(shown)}
          <span style={{ display: "inline-block", width: 14, height: "1.1em", verticalAlign: "text-bottom", background: Math.floor(frame / 15) % 2 && shown === full ? "transparent" : C.sage }} />
        </pre>
      </AbsoluteFill>
    </Atmosphere>
  );
}

/** Scene 6 */
export function Closing({ lang }: { lang: Lang }) {
  const tall = useTall();
  const { width } = useVideoConfig();
  const copy = COPY[lang];
  return (
    <Atmosphere kind="through">
      <AbsoluteFill style={{ justifyContent: "center", alignItems: tall ? "center" : "flex-start", textAlign: tall ? "center" : "left", padding: tall ? 64 : 140, gap: 64 }}>
        <div>
          <Reveal at={10} style={headline(tall ? 80 : 128)}>{copy.line1}</Reveal>
          <Reveal at={28} style={{ ...headline(tall ? 80 : 128), color: C.sage }}>{copy.line2}</Reveal>
        </div>
        <Logo width={width * (tall ? 0.4 : 0.2)} at={48} />
        <Reveal at={84} style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: tall ? "center" : "flex-start" }}>
          <span style={{ fontFamily: MONO, fontSize: tall ? 36 : 40, color: C.mist }}>klear-protocol.vercel.app</span>
          <span style={{ ...label, color: C.mist, textTransform: "uppercase" }}>{copy.openSource}</span>
        </Reveal>
      </AbsoluteFill>
    </Atmosphere>
  );
}

export { PlaneWipe };
