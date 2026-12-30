# TK-59: what a change of look costs, and why it stood at its limit

The test: `ui/tests/swap.spec.ts`, "with the chart in view", limit 200 ms at CPU 6x. The four looks that the base draws (esc, grv, portfolio, rcl) stood at 183 to 206 ms, the eleven others at 50 to 70.

The commands, after `python3 ui/gallery/board_build.py --one-file`: `busy.mjs` (builds against each other, the time in which the main thread works; it is steadier than the clock), `builds.mjs` (the same by the clock, with the brake), `rules.mjs` (how often the browser asked an element about a rule, by sheet), `rest.mjs` (is all at rest as before) and `grow.py` (a copy of the board with more components). Another Chromium than the one of Playwright: `VERIFY_CHROMIUM=<path>`.

## Has it grown? Hardly

The 118 to 132 ms of TK-49 are from **a fast machine**: its fixed work took 36.5 ms, and 52 is normal. The judge makes a slow machine equal, and does not say when one is fast. The later runs with 183 to 206 ms had 50 to 53.

| | TK-49 (7a190698) | main (176ae504) |
|---|---|---|
| time of the four looks, divided by the fixed work, on GitHub | 3.40 (job 162780463919) | 3.23 in the middle of 20 runs until midnight, 3.39 in the 18 after it |
| the main thread in one change, no brake, builds in turns here | 35.9 ms | 36.8 |
| how often an element was asked about a rule, esc to grv | 270,627 | 273,705 |
| rules in the frame: the library | 855 | 866 |
| rules in the frame: what the look says over the base, grv and esc | 248 and 157 | 318 and 212 |
| names of the base (`--a-…`) on each cell | 253 | 297 |

On GitHub, by the speed of the machine (38 runs of 29 and 30 December, the highest of the four looks, in the middle): 137 ms where the fixed work took under 42 ms, 160 from 42 to 49, 175 from 49 to 56. The base added 2 to 5 %. The change was too dear all the time.

## The cause

| | Possible cause | One would see | Seen |
|---|---|---|---|
| A | In the frame the root wears rules of parts that nobody sees | most questions of the browser go to sheets that hit nothing | **yes.** TK-44 cut the drawings (`ui/lib/draw/`) into pieces and left three sheets whole: `ui/lib/lib.css` with the CSS of all parts, 866 rules and half of the time of all questions; the `theme.css` of the look, 212 to 318; and for the instruments the library again and their own 624: with `thread` in view 64,000 of 98,000 questions, for 497 hits |
| B | The names of the base are worked out on each cell, also on the hundred that wait | less time when only the cells in view have them | yes, but small: 29.6 to 28.6 ms |
| C | Tiles are dressed that nobody sees | the frame gets quick when the neighbours of the chart are away | **yes, the largest:** 28.1 to 17.4 ms. "In sight" went 10 % of the screen further. With the chart in the middle, `cells-to-edit` ended 11 px over the screen and `comments` began behind the bar at the foot, which is not transparent. Both were dressed and worked out. And with them in the frame each new word of the chart was dear: one more measure of a word took 18 ms at CPU 6x, and takes 0.8 |

Tried, with no gain: no `*::before` in the cut; the pieces of a sheet as one sheet; `:has(> [data-place])` as a mark, by itself (it stayed, for it is how B is done).

## The repair

1. `without()` and `pieced()` in `ui/gallery/board_build.py` find for each rule the parts without which it matches nothing, from its selector, and mark each run of such rules. No rule moves, and nothing is a list by hand. A rule that names no part is for all.
2. `needed()` in `ui/gallery/board.js` gives a root the pieces of the parts that are in it and seen, for the frame of a change of look. The whole sheets come in the task after it, as before. The instruments do the same (`cut()` in `board_instruments.js`).
3. In that frame `[data-board-seen]` on a cell stands for `:has(> [data-place])`, with the same weight. A cell that waits does not have it, and so no names.
4. A tile that is near and not seen waits for the pause, as the far ones do. When it comes into view before that, it is dressed at once.
5. A group of tiles that nobody is near (10 % of the screen) is left out as a whole till the pause (`board_groups.js`, which the pages of the documentation do not take). The hundred tiles themselves, and what the browser asks of each box, were 15 to 19 % of a change with `thread` in view. The group keeps its height (`contain-intrinsic-height: auto`), so nothing moves. All are back for a key, for the way back from the view of one part, and with the pause; the one whose name has the focus stays.

A person who scrolls fast in the 0.3 s after a change can meet a tile one to three frames late. Before this step it was as many frames, and at 120 px a frame it met two of six groups and not six.

## The numbers

The main thread in one change, no brake, the lower quarter of 72, ms: chart 35.3 to 17.3, thread 29.0 to 23.2 (main cfc5a884 and this step). Questions, esc to grv: 273,871 to 27,467.

Five runs in a row of the test itself here, with the brake at 4, for this machine is slower than a normal one (fixed work 61 to 70 ms; corrected by the judge):

| run | chart: esc, grv, portfolio, rcl | thread | picked-card |
|---|---|---|---|
| 1 | 91, 90, 84, 89 | 115, 124, 112, 105 | 82, 71, 69, 68 |
| 2 | 91, 92, 86, 86 | 134, 145, 122, 109 | 79, 63, 65, 66 |
| 3 | 90, 81, 77, 79 | 126, 120, 118, 105 | 75, 65, 66, 68 |
| 4 | 89, 94, 87, 85 | 145, 116, 119, 108 | 104, 83, 91, 89 |
| 5 | 91, 91, 84, 84 | 126, 119, 120, 108 | 84, 72, 75, 72 |
On GitHub, the four looks: on a machine of normal speed (job 163045819108, fixed work 53 to 58 ms) chart 76 to 83, thread 102 to 114, picked-card 71 to 79; on a faster one, with AR-30 in it (job 163055245865, 42 to 50 ms), chart 59 to 70, thread 75 to 94, picked-card 56 to 72. The run before this step on main (176ae504, 50.9 ms): chart 176 to 191.

## What one more component costs

`grow.py` puts 20 copies of `tree` into the board, each with its files, its import, its tile, its lines in the four looks and two names.

| | questions for one more component | the main thread, no brake |
|---|---|---|
| main | 9,800 | 0.12 ms (33.9 to 36.3 for the 20) |
| this step | 130 | too little to measure (17.6 and 17.4 for the 20) |

A new part has its tile in a group, and the groups that nobody is near are left out; the rules of a new part are not in the frame of the others, unless one of them names no part. So 21 more instruments in the base do not make a change of look slower, but where one sees them.

## The checks

- The limit of 200 ms, the judge and the fixed work are the same. It is not lower, though there is room now: the times of single runs go up and down by a third, and `thread` has up to 145 here. What must not come back is held by the counted tests below.
- **The planted slow chart costs 300 ms more, and not 12 measures more.** One measure takes a twentieth of the time now, so 12 were no slow chart any more: 10 ms. A larger count was a guess at the machine: 160 gave 189 to 209 ms on a normal runner (job 163045819108), and 240 gave 181 to 196 on a faster one (job 163055245865), both red. A time is the same on each: after the largest correction, 1.5, it is still 200 and the change itself. Here it was found in the four looks that draw a chart, and in no other: 383 to 397 ms at a fast setting, and 309 to 334 on a machine 1.9 times slower than normal, in 1.7 minutes.
- New, counted and with no clock: in the frame only the tiles that a person sees are dressed, at ten places of the board, and only they have the names; the frame has less than a third of the rules of the library (it is 3 % in the middle); a group that is left out moves nothing, comes back for a hand and a key, and keeps the focus on its names; each instrument looks in the frame as with all rules, and has all of them after it; the build leaves fewer than 40 rules of the library to all parts.
- The page of `tabs` in the documentation stays under its 90 kB. With the groups in `board.js` it had 90 (job 163055246286); they have a file of their own.
- No picture changes: the board before and after, all 15 looks, light and dark, 390 and 1440 px (`docs/plans/tk-44/same.mjs`): 814 pairs of screens and 3,300 rows of tools. One pair differs now and then, esc by day at 1440 px, by at most 2 of 255 levels in its wide soft grounds; main beside itself does the same, in 2 of 5 runs, and this step in 3 of 5. `rest.mjs` compares with no picture: every computed style and place of 69,388 elements at rest in the four looks at both widths, and none differs.

## Not done

- `thread` is the dearest now: 414 elements of its own, and the tile over it is in view too.
- WebKit was not measured. There the tiles out of view sleep (TK-50), and no group is left out.
- The judge says nothing about a machine that is faster than normal. Whoever compares two runs divides by the fixed work, which stands in the line of each.
