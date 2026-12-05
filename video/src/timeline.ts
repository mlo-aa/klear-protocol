// The script, in frames at 30 fps. These are also the audio markers (see AUDIO.md).
export const FPS = 30;
export const SCENES = {
  xdr: { from: 0, frames: 150 },
  question: { from: 150, frames: 150 },
  logo: { from: 300, frames: 120 },
  viewer: { from: 420, frames: 360 },
  devs: { from: 780, frames: 210 },
  closing: { from: 990, frames: 210 },
} as const;
export const TOTAL = 1200;
