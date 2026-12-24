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

- Red never touches blue: a dark gap or white is between them, or the eye flickers.
- No state is only a colour. By day the dark glass (`lens`) gives the weight that the light gives by night.
- All rings of a part lie in one plane: `--plane`, a flat 2D matrix. The handpan and the dial are not tilted, for their places belong to the library.
- What draws outside its box fails a test of the board (`scrollWidth`). So the outer arcs of a button are its edge, and a wide ground stands in `.cut`.

## To change something
1. A colour, a ring, a tick, the markup: `python3 docs/plans/look-scifi-2/rings.py` (`A` or `C` for the other balances). It writes `design/`, `roles.json`, `markup/` of the board and Form, and seven files of `instruments/`. **Do not edit those by hand.** By hand: `components.css`, `extra.css`, all other files in `instruments/`, and the markup of the seven parts beside the board.
2. `python3 ui/gallery/board_build.py --one-file --files`, then `build.py` in `docs/plans/` of i2, i3, i4, i5, i6, i7, i9, lib-r and lib-em. Two builds in a row, or a page can hold the old markup.
3. `node ui/front-check.mjs ui/concepts/scifi`, and `--all --part <instrument>` for the instruments.
4. `node docs/plans/look-scifi-2/all.mjs` makes `all.jpg`.
- `ui/gallery/records.json` takes the times of the last speed test on the machine. A slow container writes wrong ones: keep those of `main`.

## The speed of a change of look
- The tests "CPU 6x" cannot judge on the container of 24 December: it was 1.6 to 2 times slower than normal, and all five failed on plain `main` (26b329a) too. The runner on GitHub decides.
- In turns with the old drawing, 42 changes each, the handpan in view, before the slowdown of 6: rings 29.5 ms, old 30.8 ms.
- What cost time and went: masks on each button, a canvas under the touch pad, light round blue things.

## Open
- A danger button (FIX-F): red alone says "on" here. The proposal: the warning colour with its sign, and an edge cut in teeth, not two arcs.
- The scale of the choice and the arcs of the tabs are drawn for three items, the ring of the pager for five pages.
- With `--all` the front check names a mark of the radar 2 px outside its tile at 320 px, and the title of the thread. `minimal` has the same lines: they come from the library or the check.
- The art director wanted the numbers of the scales and "On" and "Off" back. A look has no words of its own, so that is a question for the library.
- Tube starts from `src/core.js` and `src/tube.js`.
- Not seen: a real phone, Safari itself, a screen reader, a real finger. The parts of the board were drawn once in WebKit 2.52, before Form and the parts of TRAIN-3.
