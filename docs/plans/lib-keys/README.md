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
- `edit-list.js` and `touch-pad.js` were read by a fresh reviewer, with all of the diff. Repaired after it: frames after `stop()`, an old level of a meter that was taken out, Cmd with Enter on a Mac, the import with no window, a test that was red by chance.
- Not seen: Safari, Firefox, a Mac, a real phone, a screen reader.

## For CHANGELOG.md

## Step LIB-KEYS: five quiet faults of the library (no version)
- **List to edit:** a held key whose way up never comes (another window, a frame, Cmd on a Mac) no longer stops the next click.
- **The way back of the browser:** the words, the thumb and the value of a slider, a dial and a touch pad agree. `core.js` does it for each part at `pageshow`, and the reset of a form too, which five parts did themselves. Take `core.js` with them.
- **Touch pad:** "up" comes when the pad leaves the page under a finger, with no further move.
- **Meter:** a screen reader finds the highest level since the last note, with its words, and not the silence after it.
- **Glossary and picture dictionary** work in a page that keeps `html` still and scrolls its body. `finder.js` takes `scroller()` from `place.js`.
- Tests for keys that nothing pressed: the pager, the queued switch, the touch pad.

## For docs/NEXT.md

**Five quiet faults of the library (step LIB-KEYS):** `docs/plans/lib-keys/README.md`. No release, no tag.
- An app that has `edit-list`, `slider`, `checkbox`, `search`, `dial`, `touch-pad`, `meter`, `glossary` or `picture-dictionary` takes them again, with `core.js`.
- Pedro decides the words: the guides of slider, dial and meter say things that the library does itself now.
- The page of a standard part: 89.12 kB of 89.5.
- Not seen: Safari, Firefox, a Mac, a real phone, a screen reader. Read the run of `webkit-nightly.yml`.
