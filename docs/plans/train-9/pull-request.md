The ninth train, on `main` with TRAIN-8 (`3e1c3c2e`). Merge it with a merge commit (no squash, no rebase).

| What | Where |
|---|---|
| The four changes that learning wrote down: `data-top`, the focus after a finger, a browser with no `checkVisibility()`, a clipboard that never answers | `ui/lib/reader.js`, `core.js`, `copy.js` |
| The four that the shop wrote down: `core.js` in three files, one Escape for the drawer alone, `data-line` for the contents, a disclosure with a button at any place | `ui/lib/strokes.js`, `entry.js`, `drawer.js`, `tiles.js`, `contents.js`, `disclosure.js` |
| `data-behind`: the page behind an open drawer is `inert`, when the app names it | `ui/lib/drawer.js` |
| LIB-KEYS (`f6be3827`): two fingers whose first px goes up or down; ten more parts live in the documentation | `docs/plans/lib-keys/README.md` |

**No protected file is changed.** No release, no tag, no look.

**An app must change one line** when it imports `noThrow` or `entry` from `core.js` itself: they are in `strokes.js` and `entry.js` now, and `take.py strokes` brings the first one. An app that only takes parts changes nothing: `take.py` brings what a part imports, also into a folder that was taken before. Which apps call `noThrow()` themselves was not looked at.

**Not as the apps wrote it**
- `isSeen()` without `checkVisibility()` also asks if the element stands in a closed `details`: the line of learning called a hidden button seen there.
- The time of a clipboard that was answered is stopped, or it would end the wait of the next tap.
- `data-behind` gives back only what the drawers took: what the app made inert stays, and of two open drawers the last one gives the page back.
- In a pane `data-line` is a part of the pane, not of the window.
- `sheet.js` had an `isSeen()` of its own, and takes the one of `core.js`.

**Two tests that were red by chance are repaired**, `board-tiles.spec.ts` ("on a copy") and `board-rstr.spec.ts` ("the same seed"): the page is painted whole before each picture, and the pictures must still be the same to the last pixel. The numbers: `docs/NEXT.md`, `docs/plans/train-9/grain.mjs`.

**Proof**
- A fresh reviewer read the whole diff and found five faults; each got a red test and a repair. No second reviewer saw the repairs.
- Each new test was red before its repair. Planted faults: 23 new ones in `docs/plans/lib-learn/faults.mjs`.
- `noThrow()` is the same text in its new file; `docs/plans/note-tap/equal.mjs`: no difference that is not meant.
- Tried with `take.py` on copies of the two apps: learning, `npm run parts`, 50 of 50; the shop, `parts-test.py` 39 and `motion-test.py` 70 checks, all green, and its page has 156.9 kB of gzip, before 158.6. `core.js`: 8.3 kB, before 13.4.

**Not verified**
- The WebKit of Playwright: read the run of `webkit-nightly.yml` on the last commit.
- A real phone, Safari before 17.4 itself (acted in the test), a screen reader; `npm run front` of learning.
- The form of the disclosure with a button in the page of the shop. No look here draws it.
