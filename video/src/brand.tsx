// Optical Clarity: the design's atmosphere and grain, the Reveal logo and its planes.
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import lockup from "../../design/logo/lockup-reveal-klear-dark.svg?raw";

export const C = {
  obsidian: "#0B1416", mineral: "#182629", petrol: "#30464D", steel: "#607A82",
  sage: "#8DA5A3", glacier: "#B8C9C7", mist: "#F0F3F2",
};
export const SANS = '"Space Grotesk", system-ui, sans-serif';
export const MONO = '"IBM Plex Mono", ui-monospace, monospace';

export const ease = Easing.bezier(0.22, 1, 0.36, 1);
/** 0 → 1 between two frames, clamped. */
export const ramp = (frame: number, from: number, to: number, easing = ease) =>
  interpolate(frame, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

/** The design's atmosphere; the blobs drift by frame (CSS animations would not render reliably). */
export function Atmosphere({ kind, children }: { kind: "through" | "focus"; children?: ReactNode }) {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill className={`klear-atmos klear-atmos--${kind}`} style={{ "--u": `${width / 1440}px`, position: "absolute" } as CSSProperties}>
      {[0, 1, 2, 3].map((i) => (
        <i
          key={i}
          className="b"
          style={{ animation: "none", transform: `translate(${Math.sin(frame / 90 + i * 1.7) * 3}%, ${Math.cos(frame / 110 + i * 2.3) * 3}%)` }}
        />
      ))}
      <AbsoluteFill style={{ position: "absolute", zIndex: 2 }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
}

const PATHS = [...lockup.matchAll(/<path d="([^"]+)"[^>]*?fill="([^"]+)"/g)].map(([, d, fill]) => ({ d, fill }));

/** The lockup. The three planes arrive one over another, then the name is revealed. */
export function Logo({ width, at = 0, instant }: { width: number; at?: number; instant?: boolean }) {
  const frame = useCurrentFrame() - at;
  const p = (from: number, to: number) => (instant ? 1 : ramp(frame, from, to));
  const word = p(34, 62);
  return (
    <svg width={width} viewBox="0 0 370 120" fill="none" style={{ overflow: "visible" }}>
      {PATHS.slice(0, 3).map((path, i) => {
        const t = p(i * 9, i * 9 + 30);
        // Solid tones always: a plane is uncovered and slides into place, it never fades.
        return (
          <g key={i} style={{ transform: `translate(${(1 - t) * -46}px, ${(1 - t) * 23}px)`, clipPath: `inset(0 ${(1 - t) * 100}% 0 0)` }}>
            <path d={path.d} fill={path.fill} />
          </g>
        );
      })}
      <g style={{ clipPath: `inset(-20% ${(1 - word) * 100}% -20% 0)` }}>
        {PATHS.slice(3).map((path, i) => (
          <path key={i} d={path.d} fill={path.fill} />
        ))}
      </g>
    </svg>
  );
}

/** Between scenes: three slanted planes, the logo's angle, cross the screen. */
export function PlaneWipe({ cut }: { cut: number }) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  if (frame < cut - 14 || frame > cut + 16) return null;
  const slant = height * 0.5;
  const w = width + slant;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {[C.petrol, C.steel, C.obsidian].map((color, i) => {
        // Each plane covers the whole frame exactly at the cut.
        const x = interpolate(frame - cut, [-14 + i * 2, -2 + i, 2 + i, 12 + i * 2], [-w, 0, 0, width + slant], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic),
        });
        return (
          <div
            key={color}
            style={{
              position: "absolute", top: 0, bottom: 0, left: -slant / 2, width: w, background: color,
              transform: `translateX(${x}px)`, clipPath: `polygon(${slant / 2}px 0, 100% 0, calc(100% - ${slant / 2}px) 100%, 0 100%)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
}

/** A line of text uncovered from the left, like a plane of the logo. */
export function Reveal({ at, children, style }: { at: number; children: ReactNode; style?: CSSProperties }) {
  const t = ramp(useCurrentFrame(), at, at + 24);
  return (
    <div style={{ ...style, clipPath: `inset(-20% ${(1 - t) * 100}% -20% 0)`, transform: `translateY(${(1 - t) * 24}px)` }}>{children}</div>
  );
}
