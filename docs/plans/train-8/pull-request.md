The eighth train, on `main` with TRAIN-7 (`82ddcaf7`). Merge it with a merge commit (no squash, no rebase).

| What | Where |
|---|---|
| About 160 waits in 35 test files end with a drawn picture, not with a time alone | `ui/tests/`, `ui/tests/drawn.ts`, `ui/late.config.ts` |
| LIB-KEYS (`f94eda26`): five quiet faults of parts | `docs/plans/lib-keys/README.md` |
| TOOLS-1 (`f4c5d1fc`): four faults of engines and tools | `docs/plans/tools-1/README.md` |

**No protected file is changed.** No release, no tag, no look, no picture. Neither branch had a conflict.

**The waits.** Three Safari runs of TRAIN-7 found one test each that asked before the browser had drawn. `drawnAfter()` waits as long as before, and then for two frames. `ui/late.config.ts` makes whole frames late on purpose: 24 tests were red with it. No test asks for less. Red with late frames still, and right: those that ask for a speed or a time (the ball that turns, runs on and stands, the swap of 1.8 s, how often the meter is written).

**To read: three lines of the guides have other words.** Since LIB-KEYS the library does itself what they told the app to do. Facts only, for Pedro to change:
- `slider.guide.json`, "Your app gives": on the way back the library brings the words and the thumb in line with the old values. An app that keeps the value too reads it from the input in `pageshow`, or writes `autocomplete="off"`.
- `dial.guide.json`, "Your app gives": the same, for the drawing and the words.
- `meter.guide.json`, "Your app gives": the words of each number, as it is then. A screen reader gets those of the loudest number of the last second.

**What stayed out: BOARD-GRAIN** (`board-tiles.spec.ts`, "while the board draws the other looks on a copy"), red by chance on `main`. In the hour for it the cause became clear and no repair did. Two effects: after loading, three tiles of esc have a part with another grain, until the first box over the page makes Chromium paint them whole; and the copy changes 10,720 pixels under it for as long as it is there. The numbers and what was tried: `docs/NEXT.md`. The test is as it was, with no tolerance.

**An app must take:** `edit-list`, `slider`, `checkbox`, `search`, `dial`, `touch-pad`, `meter`, `glossary`, `picture-dictionary` where it has them, always with `core.js`; `wake-lock`; `scripts/release/release.py`.

**Run**
- On GitHub at `a8dd4fae`: all checks green. After it only this text, `docs/NEXT.md` and one planted fault are different.
- Here, Chromium 159: `swap board lib` without "CPU 6x": 1,623 passed, 30 skipped, 2 red, both red on `main` too: `board-rstr`, "the same seed" (this machine: 4 pixels by 1 of 255), and BOARD-GRAIN itself.
- Planted faults of the tests whose logic changed: scenes, breath ring, `loop()`, pads, meter, world, the two balls: 20 of 20 found. One of the pads had lost its place in the code when rstr was drawn anew, and has a new one in rcl. Three more of that list have none, since then: `docs/NEXT.md`.

**Not verified**
- The WebKit of Playwright: read the run of `webkit-nightly.yml` on the last commit. The new tests of LIB-KEYS have never run there.
- A real phone, Safari itself, a screen reader, a Mac.
