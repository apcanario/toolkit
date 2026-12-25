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

**The pictures.** `equal.mjs` compares the pages of the touched parts with those from before the step, in all looks, light and dark.
