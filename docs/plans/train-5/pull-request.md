The fifth train: the repairs of step LIB-SWIPE, alone, on TRAIN-4 and GATE-5 (`main` at `5acf2535` is in it). Merge it with a merge commit (no squash, no rebase).

| What | Where |
|---|---|
| Radar and bloom: `data-swipe="page"`, a swipe scrolls the page and a tap acts when the finger goes up. Without it nothing changes | `ui/lib/instruments/{radar,bloom}.*` |
| Thread: at its first and last year the swipe goes on to the page | `thread.css` |
| `noThrow()` reaches five cases more, also a part that the app draws | `ui/lib/core.js` |
| Hidden controls: the touch that brings them back presses nothing, nothing goes away under a finger | `ui/lib/hidden-controls.js` |
| Sphere: a name covers no mark and no other name, and does not jump; with no ground of its own it keeps off the ring and the links | `sphere.js` |
| `lib-front-seeds`, red in WebKit on `main`: the first picture has each word in it, and a moved tile is told from a changed pixel. `design/words.mjs`: a look is measured again in a new browser when Chromium gives no answer | `ui/tests/lib-front-seeds.spec.ts`, `design/{words,parts}.mjs` |

**No protected file is changed here.** What `.github/` has comes from `main`. No release, no tag.

**An app must take:** `radar.*` and `bloom.*` (new sums in `ui/test_radar.py`), `core.js`, `hidden-controls.js`. Pages that scroll add `data-swipe="page"`.

**The looks do not change.** 16 looks, light and dark, at 390 and 1200 px, `main` at `18bdd584` beside this branch, the names of the sphere hidden: only two lines under "Records" differ (sizes of the library, times of a swap). At 1200 px a few edge pixels differ from run to run, up to 161 in a tile; `main` against itself shows the same kind. The names, before and after: `docs/plans/lib-swipe/names.jpg`.

**What the first run in WebKit found, repaired here** (run 51714190762)
- A tap on radar and bloom in a page that scrolls was lost: WebKit gives a click only where an element itself listens for one. The surface listens now.
- The stage of the sphere listens too, for a tap beside the round.
- On a slow machine the ball seemed faster than it was, and its names stayed away. Its speed comes from the clock now, and the tests wait for the names.
- `touch-webkit.mjs` gives the names a ground, as the looks do.

After them, in Chromium: the specs of radar, sphere, documentation and instruments: 336 passed, 17 skipped.

**Run here**
- Chromium, `swap board lib` without "CPU 6x": 1,472 passed, 21 skipped, 1 red: `lib-docs`, "a swipe that begins on the live part", radar. The test read the style before the sheet of the part had come. It waits for it now and asks for the same value. After that, and after the merge of `main`, the specs of the changed parts and `kit.spec`: 420 passed, 18 skipped.
- Front check: 16 looks, 34 parts and tiles, 2 modes: 0 faults, 75 known. Its own tests: 204 passed.
- After the repair of `lib-front-seeds`: that spec alone 14 of 14, the longest 24 s; `design` 53 and 6 tests, and the three directions. Beside the tests of `design` on one machine one of the 14 went over its limit of 90 s.
- Units of `ui`, `design`, `drift`, `release`, `template`, `engines`, `tokens`, `lean`, `board`, `narrative`; `ui/check.mjs`, the gallery, `template/carry.py --check`: green.
- Real touch in WebKitGTK (`touch-webkit.mjs`): all cases good. Radar and bloom without the option: the same log as `main` (`equal.mjs`, 1,403 lines).

**Not verified**
- The WebKit of Playwright after these repairs: this machine does not have it, and the check of a pull request does not run it now. Read the run of `webkit-nightly.yml` on the last commit.
- "CPU 6x" was not run here. A real phone, Safari itself, a screen reader.

What stays open: "A swipe scrolls the page" in `docs/NEXT.md`.
