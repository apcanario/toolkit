# TK-45: the thread in view, and the second round of the browser

The test: `ui/tests/swap.spec.ts`, "with the thread in view a change of look at CPU 6x stays under 200 ms too". It was red on each runner of GitHub that is 1.36 to 1.38 times slower (247, 208 and 258 ms after the correction), and at 135 to 183 on a normal one.

The commands, after `python3 ui/gallery/board_build.py --one-file` (for the cause in the commit before this step, 47e7b081, for here the repair is in): `cause.mjs` (one thing of the tile different, the variants in turns on one page), `builds.mjs` (builds of the board against each other, in turns) and `same.mjs` (two builds of the tile, pixel by pixel).

## The cause

| | Possible cause | One would see | Seen |
|---|---|---|---|
| A | The years are worked out in a second round of the frame | a second round of styles and layout, with the years in it; without it the change is quicker | **yes**: 200 to 266 elements in the second round. With no second round 138 ms and not 157 |
| B | The small points that go round a disc, 84 of the 120 elements in view | without them the change is much quicker | not while the second round is there (175 and 173). **Yes, once it is gone**: 129 and 101 |
| C | The number of years, 38 rows | with fewer rows it is quicker | no: 38 rows 129 ms, 21 rows 128, 11 rows 125 |

A year had `content-visibility: auto`. The browser lays the page out, asks which rows are near, and works those out in a second round of the same frame. Near is wide in Chromium: about 17 rows for the 4 that one sees. So two things were paid: a round more, and 13 years that nobody sees.

Which of the two costs more, nine rounds on a quiet machine, the middle of the 15 looks at the speed of a normal runner:

| | ms |
|---|---|
| as it was | 157 |
| the years in view fixed as `visible`, the others `auto` | 153 |
| the years out of view left out, those in view `auto` | 143 |
| both | 138 |

So most of it was the years that nobody sees; the round itself is the smaller part. The first measure here, four rounds, said that only both together help. A reviewer measured it again and it was not so.

## The repair

1. `thread.js` writes on each row if it is in view (`data-view`), and `thread.css` makes those `content-visibility: visible`, with the containment that `auto` has. The others are `auto` as before: an app with a hundred years pays for what is near, and find in page and a screen reader reach each year.
2. The board leaves the years out of view out in the frame of a change (`YEARS` in `board_instruments.js`), and gives them back in the task after it. Not while the focus is in the list, and not before the rows are told.
3. The rule stands in a sheet of its own, for the root of the thread alone: on all roots it cost the thread 6 to 10 ms more. The sheets of that frame go away one task later. It went just before `board.js` reads the colour of the page, and the read worked out the tiles again: 78 elements and 4 to 5 ms at CPU 1x, now 42 and 1.

The years that are near and out of view are worked out in the next frame, and no more in that of the change. That work is not gone.

## The numbers

The machine here is 2.3 times slower than a normal runner, so the rate was set by the fixed work of the test: `SWAP_RATE=2.6` is 1.00 to 1.14 of a normal runner, `SWAP_RATE=3.65` is 1.32 to 1.61. At `SWAP_RATE=8.4` this machine is beyond the cap of the judge.

What does not depend on the machine, for one change (elements worked out, in how many rounds):

| to | before | now |
|---|---|---|
| minimal | 594 in 3 | 360 in 2 |
| portfolio | 633 in 3 | 399 in 2 |
| esc | 656 in 3 | 457 in 2 |
| scifi | 742 in 3 | 545 in 2 |

The test, corrected by its own judge, five runs in a row, all green, in the first two lists none with a second measure:

- **Normal speed,** before the rule had a sheet of its own: the middle of the five runs is 99 to 131 ms for each look. So 140 holds for the middle of five runs and not for each single run: in five runs here the worst look had 155, 138, 158, 155 and 136, and in five of the reviewer 130, 163, 134, 165 and 164, each time another look. The commit before had 173 at worst in two runs of the reviewer.
- **1.32 to 1.61 times slower,** the same code: 102 to 193 ms. The commit before was red in the same minutes: 182 to 265 in its second measure.
- **The same again with the last code,** 1.51 to 1.62 times slower: five of five green, 104 to 179 ms, but for one look in one run (grv 214, and under the limit in the second measure of the judge).
- **A planted slow look** (`SWAP_PLANT=1500000`) is found: rlx 404 at 1.13, 409 and 419 at 1.47. No other look is red.

The parts in view, main and this branch in turns (`builds.mjs`), the middle of the 15 looks in ms:

| | old | new |
|---|---|---|
| instrument | 116 | 115 |
| sphere | 150 | 148 |
| radar | 131 | 128 |
| facets | 143 | 135 |
| sphere-swap | 151 | 151 |
| picked-card | 91 | 90 |
| filter-rail | 121 | 109 |
| **thread** | 160 | 126 |

The work was counted too: for the seven others it is the same but for 2 % (what moves by itself), in as many rounds or one less.

No drawing changed: 240 pairs of pictures of the tile, all looks, light and dark, 390 and 1440 px, at the top and further down. With the years out of view left out not one dot is different. That was asked when the look had settled. In the frame of the change itself a new look can make the box some pixels higher, and then a year whose edge comes into view is there one frame later: 2 to 4 px, in 23 of 212 changes at 390 px. A row begins with 8 px of nothing, so there is nothing to see in them. Between the two builds 6 pairs differ, by 7 of 255 at the most; the old build against itself differs in the same way, by up to 12: it is the grain of a gradient.

## 140 in each look

On a normal runner of GitHub (1.00) the last code takes 104 to 124 ms in all 15 looks: job 162532699683, one run. The run before, on a runner of 1.03 and with the rule on all roots, had 127 to 159, and all parts were slower there. Here: 126 in the middle, 144 at worst.

What is left is the small points round the discs: 42 in view, 84 elements, each with a motion of its own. In turns, thread alone:

| | middle look | worst look |
|---|---|---|
| as it is now | 126 | 144 |
| 8 points for a year at the most, and not 16 | 116 | 130 |
| no points | 101 to 103 | 119 to 120 |

Tried with the same drawing, and no quicker: the motion with one set of keyframes for all, the motion stopped for that frame, the motion begun by the script. Fewer points is another drawing, and it is not needed.

## Not done

- The fixed work of the judge is as it was, and so are the limit, the cap and the normal value: way 1 was enough.
- The diary of the board keeps its 40 years: fewer do not make it quicker.
- When the focus is on a year that is out of view, a change of look scrolls the list to it. It did so before too; it is in `docs/NEXT.md`.

## After the merge: a list that got shorter

The new test of the board came and went on GitHub: the list was 16 px lower after the change, or 160. A year that is not drawn holds `contain-intrinsic-size`, and that was 112 px beside 16 px of padding. A year is drawn with 96, or more when it is full. So each year that came near for the first time took 16 px away, for a person who scrolls too. `--thread-high` is the one height for both now. Proved on purpose: each year of the board held and drawn, all looks, also dense, 390 and 1440 px, and a list of 60 years scrolled to its end.
