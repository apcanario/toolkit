# LIB-KEYS: five quiet faults of the library

No look, no text and no contract changed. No release, no tag. The train takes the two blocks at the foot into `CHANGELOG.md` and `docs/NEXT.md`.

| Fault | What a person had | The repair | The test, and its planted faults |
|---|---|---|---|
| `edit-list.js` | A key went down on the field and up in another window, in a frame, or outside the shadow root. The next click of a screen reader or of code did nothing | The window hears the way up, and its loss of the focus ends the press. A key that is still held after that removes nothing | `lib-beside.spec.ts`, "way up never"; `lib-em/faults.mjs` 23 to 25 |
| `slider.js`, `dial.js` | After the browser's way back the value was the old one, the words and the thumb those of the markup. The touch pad had it too | `mount()` in `core.js` brings the parts in line at `pageshow`: the browser puts the values in after `load` and says no input | "away and back" in `lib-beside`, `lib-dial`, `lib-pads`; `lib-em` 26, `i5` 43, `i3` 39 |
| `touch-pad.js` | A pad that was taken out under a finger said "up" only at the next move | While a finger is down each frame looks if its pad is still in the page. At rest nothing runs | `lib-pads.spec.ts`, "leaves the page under a finger"; `i3` 40, 41, 44 |
| `meter.js` | A pulse between two notes was never told, and silence was written at once | A note has the highest level since the last one, with the words of that level | `lib-dial.spec.ts`, "a pulse between two notes"; `i5` 44 to 47 |
| `finder.js`, `place.js` | `scroller()` was there two times, and the two did not agree: in a page that keeps `html` still and scrolls its body, a jump in the glossary and an arrow in the picture dictionary moved nothing | One definition, in `place.js` | "keeps html still" in `lib-glossary`, `lib-pictures`; `i10` 76, 77 |

Each test was red before its repair. Tests for keys that nothing pressed: Space on the pager (`lib-keys/faults.mjs`), Tab and Enter on the queued switch (`i6` 38, 39), PageDown and Space on the touch pad (`i3` 42, 43).

**The weight.** The page of a standard part: 89.12 kB, before it 88.96, limit 89.5. `core.js` stands there two times more, for the two live examples, so each byte of it counts three times. What came out: the reset of a form was written five times (slider, dial, touch pad, checkbox, search) and is one line in `core.js` now.

**The pictures.** `equal.mjs` compares six pages of the touched parts with those from before the step, in all looks, light and dark: 76 pictures, equal. The form paints one corner in two ways by chance (216 dots), before and now. The page of `lib-em` is left out: it moves by itself, so it differs from itself. No CSS, no drawing and no markup of a look is in the diff.

**What to know**
- `finder.js` imports `place.js` now, and `ui/test_take.py` asked that it import only `core.js` and `frames.js`. It stands in the list of files that are made of others there, with the test that all of them come along.
- Silence is told by the meter up to a second after it began; before it was written at once.
- An app that takes `slider`, `checkbox`, `search`, `dial` or `touch-pad` again must take `core.js` with it, as `take.py` does: the reset of a form is there now.
- Two guides still tell the app to call `sync(part)` in `pageshow` (`slider.guide.json`, `dial.guide.json`). It does no harm, and is no longer needed. The one of the meter says that a screen reader gets the words of one moment: it gets the loudest of the last second now. The texts are not changed here.
- A fresh reviewer read the diff. Repaired after it: frames after `stop()`, an old level of a meter that was taken out, Cmd with Enter on a Mac, the import with no window, a test that was red by chance.
- Not seen: Safari, Firefox, a Mac, a real phone, a screen reader.

## LIB-PAIR: the first px of two fingers

Found by ram. On a place with `touch-action: pan-y` and no zoom two fingers that went to the side took the next tap, when their very first px was not to the side. Chromium asks the page for that px only: let through, it asks no more.
- **Repair, `noThrow()` (in `ui/lib/strokes.js` since TRAIN-9):** each finger of the two is held until its way is clear: 5 px more up or down than to the side. When both are clear the browser has them; while one of them trembles or rests in its first px, both are held.
- **Measured, 20 taps each (`first-px.mjs`):** before, 20 of 20 for a first px to the right or the left, 0 of 20 for the six others. Now 20 of 20 for all eight.
- **As before:** 13 ways of one or two fingers, with and without `pinch-zoom`: the same zoom, the same scroll, but for some px of chance (`note-tap/ways.mjs`). 2,000 rounds of random touches beside the file from before NOTE-TAP: more is held only for two fingers with no zoom, and one finger is the same (`note-tap/equal.mjs`; it does not count how much more).
- **Left so:** a stroke of two fingers that goes up or down takes the next tap, as one with no library does. So does one that goes 5 px or more up or down first and to the side after that (a reviewer measured 0 of 4). To hold them would take a scroll with two fingers away from a browser that has one there.
- **Not seen:** Safari on a phone. The first px of a slow stroke up, under 5 px, are held now; whether Safari still scrolls with two fingers after that is not known.
- Test: `lib-steps.spec.ts`, "the first px goes in any direction"; planted faults `i6` 40, 41.

## DOCS-FAULTS: what the documentation row found

The list was seen at `82ddcaf7`, in Chromium. Each repair is a commit of its own, with a test that was red before it (`lib-docs`, `lib-learn`, `board`, `board-instruments`, `test_docs.py`, `docs.test.mjs`).

| Point | What was done |
|---|---|
| 1. An example writes `theme`, `last`, `text` | `try.js` puts `example: ` before each name; the code that a person copies is the same |
| 2. Ten parts with no live part | Each has its tile in all looks. `SHEETS` in `ui/docs/build.py` names them, with the height of the tile. The parts of a form and the other parts beside the board are not in it yet |
| 3. Install does not name the ten | The lists come from the data (`{{names}}`) |
| 4. "Copy a whole page" where no button is | The words are there only with the button. Found on the way: the button did nothing on `row`, and would have done nothing on `questions` |
| 5. An example moves the page | The page is back before the next frame is drawn: 218, 274 and 408 px before |
| 6. minimal, sheet and toast half empty | A look: only the picture, `minimal-sheet.jpg` |
| 7. The drawer says "Make the window narrow" | It says what is so at each width |
| 8. The search and the names of other kits | 24 parts have them, for the search alone (`ALSO`). 12 of 20 common names led nowhere before |
| 9. Radar and bloom on the board | `board_instruments.js` says `data-swipe="page"` for the board and the documentation |
| 10. An open panel fades in at the load | It was so in nine looks. Until the page stands nothing goes to its place (`BEGIN` in `board_build.py`) |
| Older: comments in the shipped scripts | Out, but for those behind code. A parser reads each script before and after |

**Found on the way:** `contents` had the line of the window for a pane too, so in a pane that is not at the top of the window the mark never moved.

**After a fresh review:** the page round an example stays only for a link to a place, so an example can still bring its panel into view; the live gallery stops its link too; the last place of the live contents can be reached; the focus goes along in the live `continue`; a page that calls `grid()` with a script of its own moves as before; `bare()` goes no further than the end of its comment. With late frames (`ui/late.config.ts`) `esc` still moved at the load: the host of the grid was not in the stop.

**Not done, and why:** the focus frame of the search in "find all" (minimal, rcl) is a look; 11 of 29 tiles hold the finger (a change of the layout, Pedro decides); the open list of the filter rail over the next tile (a native popover: a tap beside it closes it); "danger" and the picked card answer nothing on the board (left so on purpose in DOCS-FIX); the board in one script (a row of its own).

**The weight of a page before a person scrolls:** a standard part 83.2 kB, before 89.2, limit 89.5. The pages of the ten are heavier, for they have the styles of a second file of the look: reader 102 kB, gallery 96. The test of the limit measures `tabs`.

## For CHANGELOG.md

## Step LIB-KEYS: five quiet faults of the library (no version)
- **List to edit:** a held key whose way up never comes (another window, a frame, Cmd on a Mac) no longer stops the next click.
- **The way back of the browser:** the words, the thumb and the value of a slider, a dial and a touch pad agree. `core.js` does it for each part at `pageshow`, and the reset of a form too, which five parts did themselves. Take `core.js` with them.
- **Touch pad:** "up" comes when the pad leaves the page under a finger, with no further move.
- **Meter:** a screen reader finds the highest level since the last note, with its words, and not the silence after it.
- **Glossary and picture dictionary** work in a page that keeps `html` still and scrolls its body. `finder.js` takes `scroller()` from `place.js`.
- **`contents`:** a pane that scrolls has a line of its own, under its head.
- **Documentation:** the ten parts of the shop and of the reading are live in each look; Install names each part; the search knows `toc`, `lightbox`, `burger`, `accordion` and more; an example stores under names of its own and does not move the page round it; "Copy a whole page" works on the pages of parts with no script.
- **Documentation:** its scripts go out without their comments: the page of a standard part weighs 83.2 kB, before 89.2.
- **Board:** a swipe that begins on the radar or the bloom scrolls the page, and no panel plays its entrance at the load. The portfolio takes the board and the documentation again.
- Tests for keys that nothing pressed: the pager, the queued switch, the touch pad.
- **Two fingers on a place with `touch-action: pan-y`:** a stroke to the side takes no tap away when its first px, up to 4, go up, down or slanting. An app takes `core.js` again (ram found it).

## For docs/NEXT.md

**Five quiet faults of the library (step LIB-KEYS):** `docs/plans/lib-keys/README.md`. No release, no tag.
- An app that has `edit-list`, `slider`, `checkbox`, `search`, `dial`, `touch-pad`, `meter`, `contents`, `glossary` or `picture-dictionary` takes them again, with `core.js`.
- Pedro decides the words: the guides of slider, dial and meter say things that the library does itself now.
- The page of a standard part: 83.2 kB of 89.5.
- Pedro looks at `docs/plans/lib-keys/minimal-sheet.jpg`: is half of the tile of sheet and toast too empty in minimal?
- The parts of a form and the other parts beside the board have no live part yet: a line in `SHEETS` (`ui/docs/build.py`) for each, when its styles are in one file of the look.
- The portfolio takes the board and the documentation again.
- A phone with Safari: do two fingers that go up slowly on a place of an app with `touch-action: pan-y` still scroll the page? (`noThrow(part, what, true)`, LIB-PAIR)
- Not seen: Safari, Firefox, a Mac, a real phone, a screen reader. Read the run of `webkit-nightly.yml`.
