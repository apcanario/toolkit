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

**Run here**
- Chromium, `swap board lib` without "CPU 6x": 1,472 passed, 21 skipped, 1 red: `lib-docs`, "a swipe that begins on the live part", radar. The test read the style before the sheet of the part had come. It waits for it now and asks for the same value. After that, and after the merge of `main`, the specs of the changed parts and `kit.spec`: 420 passed, 18 skipped.
- Front check: 16 looks, 34 parts and tiles, 2 modes: 0 faults, 75 known. Its own tests: 204 passed.
- After the repair of `lib-front-seeds`: that spec alone 14 of 14, the longest 24 s; `design` 53 and 6 tests, and the three directions. Beside the tests of `design` on one machine one of the 14 went over its limit of 90 s.
- Units of `ui`, `design`, `drift`, `release`, `template`, `engines`, `tokens`, `lean`, `board`, `narrative`; `ui/check.mjs`, the gallery, `template/carry.py --check`: green.
- Real touch in WebKitGTK (`touch-webkit.mjs`): 24 of 25. The red one asks for 4 names on a sphere with no look and finds 2, since names with no ground keep off the lines.

**Not verified**
- The WebKit of Playwright: this machine does not have it, and the check of a pull request does not run it now. Start `webkit-nightly.yml` by hand on this branch.
- "CPU 6x" was not run here. A real phone, Safari itself, a screen reader.
- The repair of `lib-front-seeds` in WebKit: it ran here in Chromium only.

What stays open: "A swipe scrolls the page" in `docs/NEXT.md`.
