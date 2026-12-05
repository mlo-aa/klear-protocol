# Launch video

A separate Remotion project: the site's build, tests and package do not touch it.

```
npm install
npm run dev --prefix ..    # in another terminal: the site, which the capture records
npm run capture            # frames of the real viewer into public/capture
npm run stills             # key frames into out/frames
npm run render             # the four MP4s into out/
```

Uses the browsers already installed (Edge to capture, Chrome to render); set `KLEAR_BROWSER`
or `KLEAR_BROWSER_PATH` to change them. Texts: `i18n/` plus the site's own locale files.
Audio markers: [AUDIO.md](AUDIO.md).

Remotion has its own license: free for individuals and small companies, paid for larger ones.
See https://remotion.dev/license before using this commercially.

On Windows, if the repository sits in a very deep folder, ffmpeg fails to start (ENOENT).
Copy `node_modules/@remotion/compositor-win32-x64-msvc` somewhere short and set
`KLEAR_REMOTION_BINARIES` to that folder.
