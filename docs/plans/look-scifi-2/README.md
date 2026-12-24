# LOOK-SCIFI-2: how rings is made, checked, and what stays open

The look `scifi` is rings, in `ui/concepts/scifi/`. This file holds what the next person needs and cannot see in the code.

## Decided by Pedro
- Of three moving directions (`page.html`): 1, rings, in the place of the old `scifi` (the id stays), and 2, tube, as a look of its own with the id `tube`. 3 is dropped.
- Of three balances of red and blue (`colours.html`): B. Blue is all that rests and each value. Red is all that is on, held or playing. A warning is yellow, with a sign and its word.
- Of three strengths of glow (`glow.png`): 2. Only red that is on, only at night, no blur filter.
- He approved the picture of all parts (`all.jpg`).

## The grammar
| | Drawing |
|---|---|
| at rest | two thin arcs that stand apart |
| on, chosen, held | one heavy closed ring in red, with a white core |
| a value | bars of blue; the only heavy line at rest |
| pointer | white by night, near black by day |
| a held word (button) | two arcs, and a second thin pair outside; the main one has bars at its ends |
| an input | four corners and a line under it |
| waiting | the edge is what it is now; a white dashed ring in it says that the other comes |
| wrong | yellow stripes, a sign, the words |
| danger | an edge cut in teeth, in the warning colour, with the warning sign in front of the words |
| a checkbox | four corners; on: a closed heavy red square with a tick; some of them: red above and under, open at the two sides |
| the one line that is on (a found line, an open card, a row of a filter) | a heavy red edge at its start |
| a sign that stands for a group | blue, also when it is on: it is the colour of its points on the sphere |

- Red never touches blue: a dark gap or white is between them, or the eye flickers.
- **Danger cannot be mixed up with "on".** On is red, closed and smooth; danger is yellow (dark ochre by day) and has teeth. Nothing else in the look has teeth. The way back beside it has two arcs, as each other button. A finger on it fills it with yellow, not with red.
- What went wrong in an alert is yellow too, with stripes: red is never a fault here.
- No state is only a colour. By day the dark glass (`lens`) gives the weight that the light gives by night.
- All rings of a part lie in one plane: `--plane`, a flat 2D matrix. The handpan and the dial are not tilted, for their places belong to the library.
- **The rules `picture` and `order` (FIX-CD) hold with no known line.** The outer arcs of a held word are the edge of the button, and the bars of the main one are the ground of its two halves (class `charge`): no element in a button. The three pictures that say nothing are the ring of the card, the plates of the sheet and its crest: a fourth one is a fault. The wide ring round the play button is red while it plays, so it says something. The glass of the button that calls the toast is the button itself, and its bars stay out of the middle.
- WebKit: `:has(.x:state)` does not follow the change there, `:has(> .x:state)` does. A date stands at the top of its field if the input is no flex box.
- What draws outside its box fails a test of the board (`scrollWidth`). So the outer arcs of a button are its edge, and a wide ground stands in `.cut`.

## To change something
1. A colour, a ring, a tick, the markup: `python3 docs/plans/look-scifi-2/rings.py` (`A` or `C` for the other balances). It writes `design/`, `roles.json`, `markup/` of the board and Form, and seven files of `instruments/`. **Do not edit those by hand.** By hand: `components.css`, `extra.css`, `plain.css`, all other files in `instruments/`, the markup of the seven parts beside the board and of the eight plain parts.
2. `python3 ui/gallery/board_build.py --one-file --files`, then `build.py` in `docs/plans/` of i2, i3, i4, i5, i6, i7, i8, i9, i10, i11, fix-f, ds-4, ds-5a, lib-r and lib-em. Two builds in a row, or a page can hold the old markup.
3. `node ui/front-check.mjs ui/concepts/scifi`, and `--all --part <instrument>` for the instruments.
4. `node docs/plans/look-scifi-2/all.mjs` makes `all.jpg`; `new-parts.mjs` makes `new-parts.jpg`, the parts that came with TRAIN-4.
- `ui/gallery/records.json` takes the times of the last speed test on the machine. A slow container writes wrong ones: keep those of `main`.

## The speed of a change of look
- The tests "CPU 6x" cannot judge on the container of 24 December: it was 1.6 to 2 times slower than normal, and all five failed on plain `main` (26b329a) too. The runner on GitHub decides.
- In turns with the old drawing, 42 changes each, the handpan in view, before the slowdown of 6: rings 29.5 ms, old 30.8 ms.
- What cost time and went: masks on each button, a canvas under the touch pad, light round blue things.

## Open
- The danger button is a proposal that Pedro has not seen yet: the first tile of `new-parts.jpg`.
- At `c75cf798` two pages cannot be built, for `tube` is missing: i11 wants `ui/concepts/tube/instruments/reading.css`, and fix-f wants the class of its main button in `MAIN` of its `build.py`. When both are there, build those two pages, ds-4 and ds-5a; they still show the old drawing of `scifi`. The tests of i8, i10 and i11 stop at `tube` too, so they were run in a copy of the repo with no `tube`, `rstr` and `fantasy`.
- The scale of the choice and the arcs of the tabs are drawn for three items, the ring of the pager for five pages.
- With `--all` the front check names a mark of the radar 2 px outside its tile at 320 px, and the title of the thread. `minimal` has the same lines: they come from the library or the check.
- The art director wanted the numbers of the scales and "On" and "Off" back. A look has no words of its own, so that is a question for the library.
- Tube starts from `src/core.js` and `src/tube.js`.
- Checked at `8427b6e9`: the front check has 0 faults and no known line; the browser tests have no red line of `scifi` (in a copy without `tube`: 490 passed, 17 skipped, 8 red, each of them `rstr`). The full run was on `39780e1c`: 1553 passed, 63 red. Nine of the 63 were the button that calls the toast, 2 px too high; it is repaired in `8427b6e9`, and those nine are green there. The other 54 name `tube`, `rstr`, the starter and `fantasy` fonts of the test, or a runner that is too slow. WebKitGTK 2.52: 0 faults in the parts of the board but the table from right to left, which `minimal` has too. The slider was not looked at there after FIX-CD: `docs/plans/ds-4/webkitgtk.mjs` has no `mouse.click`, which the rule `order` needs. Before that it had no fault.
- Three small changes to the approved drawing, for the rules of FIX-CD: the wide ring round the play button is red while it plays; the bars of the button that calls the toast stand nearer to its edge and are thinner; on a wide screen the play button is 68 px, not 104.
- Not seen: a real phone, Safari itself, a screen reader, a real finger.
