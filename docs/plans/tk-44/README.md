# TK-44: why a change of look was near its limit

The test: `ui/tests/swap.spec.ts`, "with the picked-card in view", limit 200 ms at CPU 6x. On `main` (3771be8b) the four looks that the base draws (esc, grv, portfolio, rcl) stood at 133 to 176 ms on a normal runner and the others at 60 to 90. On a runner 1.3 times slower single changes took 1,759 to 2,028 ms.

The commands: `frame.mjs` (what one frame does, by kind of work, from a trace) and `same.mjs` (two builds of the board, pixel by pixel). Both want `python3 ui/gallery/board_build.py --one-file` first.

## Why single changes took 2 s

Three possible causes, and what each would show:

| | Cause | One would see | Seen |
|---|---|---|---|
| A | The pause of 300 ms ends inside the change | `overtake()` runs in the slow frame | **yes**: "overtake 94" between the tap and the frame, in each change of 2 s and in no other |
| B | Tiles far away count as near | many tiles dressed at once | no: 3 |
| C | What waits is laid out though it is hidden | 3 tiles dressed, 3,000 elements worked out, and no `overtake()` | no |

A change of look dresses the tiles in view; the others, 94 to 101 of them, wait until no other change came for 300 ms. The 300 ms began with the **tap**. When the frame was late, the time was over before anything was on the screen, and all that waited was drawn in the same frame: 2,800 to 3,400 elements and not 480. The change after it was late too, so it went on by itself.

On the red runs the machine was 1.29 and 1.33 times slower than normal (jobs 162342888196 and 162318343495). A change of the base took 265 to 440 ms there, not corrected, and with the 60 ms between two changes of the test that is over 300. The other looks took about 100, and never came near.

The repair: the pause begins with the frame that shows the change (`rested()` in `board.js`, for the tiles and for the instruments).

## What the four looks did in the frame that the others did not

From traces of one change, grv to portfolio, CPU 6x, on one machine:

| | Before | Another look (scifi to tube) |
|---|---|---|
| how often the browser asked an element about a rule | 748,476 for 429 elements | 123,216 for 457 |
| time to find out what a change of the sheets touches (`scheduleInvalidationsForRuleSets`) | 45 to 60 ms | 2.5 ms |
| styles and layout that a script forced in the frame | about 16 rounds | 3 |

1. **The rules of a hundred parts, asked of three.** The base has one sheet of 2,200 rules for all its parts. Chromium keeps rules by the *name* of an attribute, so an element with a `data-el` is asked about each rule with a `data-el`. The build now marks the piece of each part (`PIECE` in `board_build.py`), and in the frame of a change the board wears the pieces of what is in view (`inFrame()`); the whole sheet comes in the task after it, as the end of the cut did already. Which parts a piece serves is worked out from its selectors (`serves()`) and is no list by hand.
2. **Each element of the root asked if a rule touches it.** Between two looks of the base Chromium went through all 3,356 elements of the root, also those in the tiles that wait. With a cascade layer that comes or goes it works out the root at once. Found by halves over what the hand-drawn looks have. The cut, a sheet that each change adds and takes away, has an empty `@layer` now: 11.7 to 5.2 ms at CPU 1x for one change of the sheets.
3. **The toolbar measured itself three times, five rounds each.** `act-on-many` tells its toolbar, the library tells it too, and its new size does. `fit()` in `toolbar.js` now does nothing the second time in one task when nothing changed, and takes one measure and counts.
4. **A tile behind the bar at the foot of the phone was dressed.** `act-on-many` stood at 770 px and the bar begins at 683. The instruments knew this rule already; now one function says it for both (`inSight()`).

`picked-card` itself has nothing to do with it: the tiles beside it are `tour`, `two-panes` and `act-on-many`, which the base alone draws. In the other looks these tiles say that they wait for their drawing.

## The numbers

The test itself, corrected by its own judge, on one machine:

| | esc | grv | portfolio | rcl | the others |
|---|---|---|---|---|---|
| main, normal runner on GitHub (the row) | | 133 to 176 for the four | | | 60 to 90 |
| **this step, on GitHub, 1.00x (job 162418241663)** | 75 | 71 | 67 | 65 | 50 to 66 |
| **this step, on GitHub, 1.28x (job 162390834499)** | 103 | 83 | 81 | 88 | 59 to 77 |
| here, the machine 1.06x | 120 | 97 | 91 | 89 | 71 to 92 |
| here, the machine 1.19x | 94 | 89 | 88 | 104 | 68 to 85 |
| here, 1.22x | 114 | 109 | 106 | 102 | 75 to 95 |
| here, CPU 8x and not 6, 1.42x | 118 | 112 | 105 | 107 | 83 to 109 |

- `main` did not come to the end of this test here in 100 s; now it takes 22 s. `frame.mjs` on `main`: 311 ms for grv, 2,568 to 2,761 for the three others.
- A planted slow look (`SWAP_PLANT=1500000`) is found: rlx 419 and then 432 ms, and no other.
- No drawing changed: esc, portfolio, rcl and grv, light and dark, at 390 and 1440 px, 187 pairs of screens, and 880 rows of tools (four toolbars, 90 to 700 px wide). What differs, differs between two loads of `main` too: a ball that draws itself by chance.

## Not done

- **`thread` in view, on a slow machine.** On `main` 159 to 259 ms at 1.30x to 1.36x (job 162353801110). With this step 129 to 173 at 1.30x on GitHub, one run; here at 1.73x to 1.75x 192 to 252 in a second measure, and red. It is the same in all looks, so it is another cause: a tile of 414 elements, whose years have `content-visibility: auto`. The browser lays it out, sees which years are in view, and works out those 249 elements in a second round. Nothing is done two times.
- The fixed work of the judge has no such second round, which can be why `thread` grows more than it on a slow machine. Not measured, and the judge is not changed.
- When the pause is over the board dresses all that waits in one go, 2 s at CPU 6x. A tap in that time waits for it. In pieces it would not; it is in `docs/NEXT.md`.
- The four looks still take more than the others: they draw the parts that the others leave out.
