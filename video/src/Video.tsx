import { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile } from "remotion";
import { PlaneWipe } from "./brand";
import type { Lang } from "./copy";
import { Closing, Devs, LogoScene, Viewer, Xdr } from "./scenes";
import { SCENES } from "./timeline";

export type LaunchProps = { lang: Lang; /** a file under public/, e.g. "audio/music.mp3" */ audio: string | null };

const FONTS = ['400 40px "Space Grotesk"', '500 40px "Space Grotesk"', '400 40px "IBM Plex Mono"', '500 40px "IBM Plex Mono"'];

export function Launch({ lang, audio }: LaunchProps) {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    void Promise.all(FONTS.map((f) => document.fonts.load(f, "AaÁá¿·"))).then(() => continueRender(handle));
  }, [handle]);

  const xdr = SCENES.xdr.frames + SCENES.question.frames;
  return (
    <AbsoluteFill style={{ background: "#0B1416" }}>
      <Sequence durationInFrames={xdr}><Xdr lang={lang} /></Sequence>
      <Sequence from={SCENES.logo.from} durationInFrames={SCENES.logo.frames}><LogoScene /></Sequence>
      <Sequence from={SCENES.viewer.from} durationInFrames={SCENES.viewer.frames}><Viewer lang={lang} /></Sequence>
      <Sequence from={SCENES.devs.from} durationInFrames={SCENES.devs.frames}><Devs lang={lang} /></Sequence>
      <Sequence from={SCENES.closing.from} durationInFrames={SCENES.closing.frames}><Closing lang={lang} /></Sequence>
      {[SCENES.logo, SCENES.viewer, SCENES.devs, SCENES.closing].map((s) => (
        <PlaneWipe key={s.from} cut={s.from} />
      ))}
      {/* The audio track is empty on purpose: see AUDIO.md. */}
      {audio ? <Audio src={staticFile(audio)} /> : null}
    </AbsoluteFill>
  );
}
