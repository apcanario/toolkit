# Reel trial (step F4): one 10-second reel of esc, two engines

Lives on the branch `restructure/F4-clips` only. Never merge: it holds videos and the engines' own dependencies.

`shotlist.md` is the reel; `timeline.json` and `look.css` are read by both engines. The clips are in `out/`.

## Render again

Needs Node 22.19+, the esc checkout named in `shotlist.md`, a Chrome headless shell, and `ffmpeg` for HyperFrames.

```sh
sh prepare.sh <esc checkout>
export REEL_BROWSER=<path to chrome-headless-shell> HYPERFRAMES_BROWSER_PATH=<the same path>
(cd hyperframes && npm ci && npm run render)
(cd remotion && npm ci && npm run render)
```

Telemetry: the HyperFrames script sets it off. Remotion sends none while no `licenseKey` is set.
