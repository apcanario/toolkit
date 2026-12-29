# TK-45: the thread in view, and the second round of the browser

The test: `ui/tests/swap.spec.ts`, "with the thread in view a change of look at CPU 6x stays under 200 ms too". It was red on each runner of GitHub that is 1.36 to 1.38 times slower (247, 208 and 258 ms after the correction), and at 135 to 183 on a normal one.

The commands, after `python3 ui/gallery/board_build.py --one-file` (for the cause in the commit before this step, 47e7b081, for here the repair is in): `cause.mjs` (one thing of the tile different, the variants in turns on one page) and `same.mjs` (two builds of the tile, pixel by pixel).

## The cause

| | Possible cause | One would see | Seen |
|---|---|---|---|
| A | The years are worked out in a second round of the frame | a second round of styles and layout, with the years in it; without it the change is quicker | **yes**: 200 to 266 elements in the second round. With no second round 138 ms and not 157 |
| B | The small points that go round a disc, 84 of the 120 elements in view | without them the change is much quicker | no: 175 and 173 |
| C | The number of years, 38 rows | with fewer rows it is quicker, and quicker again with fewer | not shown: 22 rows took 133 ms and 6 rows 144, against 148 in the same run |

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
2. The board leaves the years out of view out in the frame of a change (`AT_ONCE` in `board_instruments.js`), and gives them back in the task after it. Not while the focus is in the list, and not before the rows are told.
3. That sheet goes away one task later. It went just before `board.js` reads the colour of the page, and the read worked out the tiles again: 78 elements and 4 to 5 ms at CPU 1x, now 42 and 1.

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

The test, corrected by its own judge, five runs in a row, all green, none with a second measure:

- **Normal speed:** the middle of the five runs is 99 to 131 ms for each look. So 140 holds for the middle of five runs and not for each single run: in five runs here the worst look had 155, 138, 158, 155 and 136, and in five of the reviewer 130, 163, 134, 165 and 164, each time another look. The commit before had 173 at worst in two runs of the reviewer.
- **1.32 to 1.61 times slower:** 102 to 193 ms. The commit before was red in the same minutes: 182 to 265 in its second measure.
- **A planted slow look** (`SWAP_PLANT=1500000`) is found: rlx 358 and 399 at normal speed, 563 and 516 at 1.36 and 1.23. No other look is red.

The other parts in view, old and new in turns, the middle of the 15 looks in ms:

| | old | new |
|---|---|---|
| instrument | 121, 117, 109, 124 | 142, 120, 119, 105 |
| sphere | 125, 113 | 134, 135 |
| radar | 106 | 104 |
| facets | 115, 106 | 123, 116 |
| sphere-swap | 128, 141 | 136, 129 |
| picked-card | 75 | 64 |
| filter-rail | 107 | 94 |

The times go up and down by more than they differ, so the work was counted too: for these parts it is the same but for 2 % (what moves by itself), in as many rounds or one less.

No drawing changed: 240 pairs of pictures of the tile, all looks, light and dark, 390 and 1440 px, at the top and further down. With the years out of view left out not one dot is different. That was asked when the look had settled. In the frame of the change itself a new look can make the box some pixels higher, and then a year whose edge comes into view is there one frame later: 2 to 4 px, in 23 of 212 changes at 390 px. A row begins with 8 px of nothing, so there is nothing to see in them. Between the two builds 6 pairs differ, by 7 of 255 at the most; the old build against itself differs in the same way, by up to 12: it is the grain of a gradient.

## Not done

- The fixed work of the judge is as it was, and so are the limit, the cap and the normal value: way 1 was enough.
- The diary of the board keeps its 40 years: that fewer make it quicker was not shown.
- When the focus is on a year that is out of view, a change of look scrolls the list to it. It did so before too; it is in `docs/NEXT.md`.
