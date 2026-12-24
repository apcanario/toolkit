# The look tube: what one must know to go on

The picture: `all.jpg` (night left, day right). The hand-off: `docs/NEXT.md`. The record: `portfolio/notes.md`, LOOK-TUBE.

## Files

| File | What it is |
|---|---|
| `draw.py` | tokens, markup, the peak of the step grid, the dial and the fader. Never write those by hand |
| `letters.py` | the typeface "Beam", two weights. Needs `fonttools brotli shapely` |
| `make.sh` | after each change: draw, tokens, board, and the pages of all instruments |
| `shots.mjs` | the pictures. In a container with its own Chromium: `VERIFY_CHROMIUM=<path>` |
| `ten.mjs`, `ten.jpg` | the ten parts beside the switchboard, night and day |
| `new.mjs`, `new-parts.jpg` | the parts of the fourth train: the plain set of a form, the book, reading, the second world with the arcs, night and day |
| by hand | `ui/concepts/tube/components.css`, `plain.css`, `extra.css`, `instruments/*.css` and `*.js` |

After new CSS: `node ui/docs/browsers.mjs --check`. When it is red, build the table with the data of MDN (its head says how), version 8.1.14.

## What was decided

- Pedro chose direction 2 of `docs/plans/look-scifi-2/page.html`: "a small worn screen with one beam. All is wire in space: what counts is near, the rest is far."
- The first day was a green plate with blue ink (commit `4b5372a`). Pedro: "Dark and light look drastically different. Should be shade of yellow, burnt sienna, ochre, etc in both". So: one family of colour, the same forms and the same fills in both.
- He approved the look, night and day, on 2026-12-24 at 19:32 UTC. Change no colour without asking him.
- One difference between the modes is on purpose: near lines are 2.7 px by day and 2 px by night (`--thick`), for a dark line on a light ground looks thinner.

## The parts of the fourth train

- **Danger** is a shaft: two frames, one in the other, and a line from corner to corner. No other control has two frames. It is not red, for the signal colour means wrong or held.
- **Radio** is a tube that one looks into, a checkbox is a square with a tick. The square with a light in it (`extra.css`) would read as "some of them" here.
- **The sign of the order in a table** is three posts: equal, longer, shorter.
- **A picture of the dictionary** lies on a lamp plate that is pale by night too (`--sheet`: `--plate` by day, `--hot` by night). A test asks for 200 of 255 or more in each channel by night.
- **The globe with `data-arcs`:** wire and arcs of one weight were a tangle, so the wire goes back to .42 there. The globe without arcs did not change. Behind the ball an arc must have less than 75 % of the strength in front (`lib-world2`).
- **The filter list:** what is on has a full sign, a bar and bright words, and no filled row: with all on it was a brown wall.
- No colour is new. The blue in the film tile is the still of the library.
- **The rule "picture" (FIX-CD):** no picture in a control. The button of the sheet is the band with its words now, no longer the whole tile, and the shaft stands free over it: a tap on the shaft does nothing. The button of the toast is the plate, no longer the whole tile. At rest both tiles are the approved ones to the pixel (360, 390 and 1440 px, night and day). Two pictures of the look say nothing: the swell of the card and the shaft; three are allowed.
- At `db4d7cbd` the check counts the head and the rows of the table as two pictures more. `0f730bfb` of the train repairs that, and with it the look has 0 faults.
- Not shown to a reviewer.

## What the reviewers said (models, pictures only)

| Round | Night | Day | What was repaired after it |
|---|---|---|---|
| 1 | 7.5 no, 7 no | 5.5, 6 no | lines that ran into a neighbour, the pager, the diary, far things that were the brightest |
| 2 | 7 no, 7.5 yes after repairs | 5.5, 6 no | hatching behind words, the lit card behind the front one, the dial, the switch |
| 3 | 7 no, 7.5 yes | 5.5, 6 no | the pad, the ladder of the fader, the numbers of the steps |
| 4 | 7.5 no, 7.5 yes | 6 no, 6.5 yes, narrowly | the light behind letters, dots on the pan, then the green day went |
| 5, the ochre day | 8 yes, 8 yes | 7 yes, narrowly; 6 no | it read as old paper: the brown edge went, the light is brighter than the ground |
| 6, the ochre day | 8 yes, 8 yes | 6.5 yes, narrowly; 6 no | the hard light outline is soft, near lines are thicker, the play sign is whole |

- "Are these the same machine?" All four of rounds 5 and 6: yes.
- Nobody saw the state after round 6, nor the form, the four parts of a handbook and the ten parts beside the switchboard.
- Three people with the view of a phone liked the night more: what is on glows. They did not understand the radar, the bloom and the harmony pad. All three saw the green day.

## Traps

- A class of one part reaches another part: `.done`, `.line`, `.sea` and `.leaf` did. Look first.
- The touch pad must stay quiet under four fingers (limit 0.12, now 0.115 by day): each thicker line in `touch-pad.js` counts. Its words need a ground of their own, a test asks for it.
- "Now" on a silent step must be seen with no colour: that is why its line is 6 px.
- At 360 px a tab must be 44 px wide and "Wind" must have 6 px at its sides.
- No `url()` in the CSS of an instrument, so the peak is a `clip-path`.
- `text-decoration: underline 2px` is dropped whole by Safari before 26.2: write the long form.
- The names of `colours` in `scenes.js` stand in double quotes: a test reads them as JSON.
- `ui/test_take_tag.py` reads the look from the commit: commit first.

- WebKit (`docs/plans/ds-4/webkitgtk.mjs`) does not paint a child again for `:has(:disabled)` on its parent: give the value by inheritance (`--dim` of the slider). A date field with the focus does not show `:focus-visible` there: `:focus-within` does.
- The focus mark of a name in the strip of a book is inside it: the strip cuts what is outside.
- A look cannot have a token `side`: the radar writes `--side`. Nothing used it and it is gone.

## Left as it is

- In WebKitGTK four things stay red, and they are red in `minimal` too: the hint of the field, the table from right to left, the mark of the radar at 320 px, the title of the thread.
- The front check does not know the shared sheets `book.css`, `reading.css` and `tasks.css`: with `--part glossary` it says for a look that `glossary.css` is not there.

- The library sets it: the names on the sphere run into marks; the points of the diary stand at uneven places.
- Very long words overflow the three small choice buttons.
- The test "a throw, sphere" is red here by chance, on `main` at `26b329a` too (2 of 4 runs).
- Time of a change of look, CPU 6x, in turns beside `main` at `81103dd`, one browser, not corrected for a slow container (the middle, in ms). The old looks are not slower with a 15th one:

  | In view | 14 looks on `main` | the same 14 here | `tube` |
  |---|---|---|---|
  | the 12 parts | 192 | 189 | 221 |
  | handpan | 225 | 248 | 344 |
  | radar | 168 | 153 | 132 |
  | sphere | 324 | 346 | 561 |
  | thread | 278 | 264 | 227 |
  | facets | 147 | 152 | 118 |

  Five samples for each look jump a lot. With 8 to 14 samples and four other looks beside it `tube` is among them: handpan by night 316 (others 279 to 341), by day 221 (179 to 221); sphere by night 267 (268 to 339), by day 314 (290 to 368). The limit of 200 ms is for a runner that is corrected: the CI says it.
- Not seen: a real phone, Safari itself (only WebKitGTK), Firefox, a screen reader.
