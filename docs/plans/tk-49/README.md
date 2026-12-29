# TK-49: the chart in view

With `chart` in view a change of look to portfolio took 301 ms at CPU 6x and to rcl 286, in one run by hand (step AR-23.1). The limit is 200. The test is `ui/tests/swap.spec.ts`; it asked this of the instruments and not of the chart.

The commands, after `python3 ui/gallery/board_build.py --one-file`: `count.mjs` (what a change costs, for each look), `rounds.mjs` (each round of styles and layout in one change, and which line asked for it), `builds.mjs` (builds of the board against each other, in turns) and `same.mjs` (is the picture the same as before). With another Chromium than the one of Playwright: `VERIFY_CHROMIUM=<path>`.

## Is it so, and where

Yes, in five runs of five, and in portfolio and rcl alone, in the first order of the test. The machine here is 1.33 to 1.46 times slower than a normal runner at CPU 6x, so the runs were made at `SWAP_RATE=4.2`, which is 1.00 to 1.05 of one. The middle of three rounds, ms:

| run | portfolio | rcl | grv | esc | the eleven others, at most |
|---|---|---|---|---|---|
| 1 | 226 | 224 | 126 | 123 | 53 |
| 2 | 224 | 218 | 125 | 126 | 55 |
| 3 | 216 | 215 | 129 | 120 | 57 |
| 4 | 230 | 220 | 125 | 122 | 59 |
| 5 | 239 | 244 | 131 | 134 | 67 |

Each was over the limit in the second measure of the judge too. At the whole CPU 6x (1.33 times slower, corrected) one run had 253 and 240, of the same order as the 301 and 286 of the first find.

Row 5 is the first run of the new test on the old code. Eleven looks do not draw a chart yet, so they have nothing to pay. esc and grv came after such a look in the order of the test: the tile was away, the browser says one frame later that it is in view again, and only then the chart is drawn. portfolio and rcl came after a look that has it, and it is drawn in the frame of the change. So esc and grv were not quick, the test did not see it: straight after another look with a chart the old code takes 245 to 365 ms in all four. The test has them in that order now.

## The cause

| | Possible cause | One would see | Seen |
|---|---|---|---|
| A | The words are measured one by one, with something new in the page between two of them, so the browser works out styles and layout for each | many rounds in one change, each asked for by `size()` | **yes**: 12 rounds of styles and 9 of layout in the change to portfolio; a look that does not draw it anew has 3 and 1. Six are from `size()`, and one asks for the direction of the text, which was known |
| B | The chart is drawn more than once in the frame | `frame()` runs twice | no: once. `draw()` runs a second time for its own marks and stops, as it should. But both times it asked the box of the table if it scrolls. The table is closed, and the browser lays it out for the answer: 57 elements and 108 boxes |
| C | Each round is dear, for what is new touches much | many elements in a round, for one new word or mark | **yes**: 61 to 64 elements for one mark. Each mark went into the page by itself, and each time the browser asks all that is round it about each `:has()` |

A was repaired first, alone: 5 rounds and not 9, and still 212 to 231 ms. With B and C there are 3 rounds.

## The repair, in `ui/lib/chart.js` and `chart.css`

1. All words are put into the page first, then all are measured, and nothing is written in between. How many steps the scale has is a matter of how high the words are, so it is made with what they took the last time (at first 34 px) and measured together with them; when that was wrong it is made again, as before.
2. The picture is drawn outside the page, and comes into it whole.
3. A table that is closed is not asked if it scrolls. It is asked when it opens, by the listener that was there.
4. The plot has `contain: layout size`. Its size stood in the CSS already, and nothing in it moves what is outside, so the browser lays out the plot alone. Not on paper: Chromium makes a page smaller until a picture that is too wide fits, and with this it cut the picture. A second fresh review found that.
5. The key (the names over the plot) stays when only the letters are others. It was made again each time.

Three rounds are left, and they are needed: the new look, the words, and the picture. Tried and taken back, for neither is quicker:

- An empty svg that goes in with the words and gets its marks later. The browser works out 94 elements for the picture with it and without it.
- The old words and marks stay in the page and get their new places. It is 100 and 94 elements then, in the two rounds: a mark whose `d` or `transform` changes has its styles worked out again as a new one has. It also changed 4 of the 210 pictures.

## The numbers

Before main with AR-22.1 (the CSS of the same four looks) was taken in: five runs in a row of the test, all green, at `SWAP_RATE=4.2` (1.00 to 1.17 of a normal runner here). The middle of three rounds, ms; where one was over the limit the judge measured all again on a new page, and the middle of those five is behind it:

| run | esc | grv | portfolio | rcl | the eleven others, at most |
|---|---|---|---|---|---|
| 1 | 171, 139 | 169, 149 | 157, 147 | 227, 155 | 56 |
| 2 | 167 | 175 | 164 | 163 | 69 |
| 3 | 173, 170 | 240, 169 | 333, 159 | 186, 162 | 68 |
| 4 | 177 | 186 | 180 | 182 | 83 |
| 5 | 185 | 188 | 179 | 165 | 68 |

The machine is shared and was not quiet: in run 3 one look had 1050, 182 and 333 ms. `thread`, which this step does not touch, had 119 to 196 here in the same hour, and 104 to 124 on GitHub (TK-45). Before this series, earlier states of the code and of the order of the test were red now and then: one of five, two times. In the last of them grv alone was high, for it came after an esc that still drew its chart late; the test puts two looks before it now that are not timed.

With that main in it, five runs more: four green and one red. In the red one grv had 204 in the second measure, and 189 to 197 in the runs that did not stall; the three others 145 to 192. The highest looks have little room on this machine. Then main with AR-23.9 came in, which does not touch the chart, and the last code ran five times in a row: all green, two at once and three in the second measure of the judge. In the runs with one measure the four looks had 165 to 184, and in the second measures 168 to 191, but for run 1: grv 212 and portfolio 211, which had 190 and 173 in the first. No look was over the limit in both measures of a run, and that is what the judge asks. 

On a normal runner of GitHub (1.00, job 162780463919, one run): esc 123, grv 132, portfolio 124, rcl 118, the eleven others 51 at most. With the planted slow chart: 257 to 276 in the second measure.

Builds in turns on one page each, at the same rate (`builds.mjs`), the middle of seven rounds, ms, the middle of all twelve ways between the four looks: main 258, with points 1 to 3 197, with all five 182.

## The same picture

`same.mjs`, with the script and the CSS of main before this step: 210 pictures as markup, with each place in it (seven charts, five widths, both directions, and again after letters of 34 px and after a plot of 520 px), 70 of them dot by dot too, with the hand in focus, and 16 pairs of the tile dot by dot (four looks, light and dark, 390 and 1440 px). None differs.

## The check

- `with the chart in view a change of look at CPU 6x stays under 200 ms too`, with the same limit and the same judge. Each of the four comes straight after another one of them. It says too if the chart was not in view.
- `a planted slow chart is found`: the same test, with a chart that is measured 12 times more. It must be over the limit in all four looks that draw a chart, and in no other. Both run in the job `ui`, which each pull request has.
- `ui/tests/lib-chart.spec.ts` counts the rounds, with no clock: lines and bars 3 at the most, lying bars and points 4. Before: 8 to 13.
