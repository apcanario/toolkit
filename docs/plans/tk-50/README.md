# TK-50: the board gives no styles to what nobody sees in WebKit, and what is left of the red night

## The board

`content-visibility` leaves out the layout and the picture of a tile that is out of view. In Chromium it leaves out the styles too, and in WebKit it does not. So each change of a sheet asked 1,900 rules of 3,500 elements, for the tiles in view and for the hundred that nobody sees, and a change of look has several such rounds.

In WebKit those tiles **sleep** now while the sheets change (`board.js`):

- The cell keeps its box and its place. What is in it has none (`[data-board-sleeps] > *` in `frame.css`), so there is nothing to give styles to. No tile gets another size, and the page keeps its height.
- When the board rests they wake, four at a time and for 60 ms of a frame, so a hand is answered in between. One that comes near wakes at once.
- At rest none sleeps. That is why it is not done for good: a search in the page, Tab and a screen reader must reach each tile, and they pass over what has no box.
- While they wake, a key that goes on (Tab) or that opens the search or the print of the browser wakes all of them first.
- Not a tile with the focus, or with something open.
- When the page comes in they sleep from the first line of the script to its last, for each part that begins asked for the styles of all. They are all there before the page says that it has loaded.
- Chromium and Firefox do none of this: the browser is asked by `navigator.vendor`.

Measured with `lib-measure.spec.ts` in this folder, in WebKitGTK on one machine with nothing beside it, 390 px. `main` is a0520151. Three rounds, the least and the most, in ms:

| | main | now |
|---|---|---|
| a change of look: the first frame | 506 to 972 | 162 to 372 |
| the longest time in which a hand waits | 2,955 to 5,311 | 201 to 372 |
| all tiles have the new look | 4,634 to 8,010 | 2,593 to 4,318 |
| a change of mode in rcl: the first frame | 959 to 1,811 | 129 to 159 |
| a change of mode in rcl: all | 959 to 1,811 | 1,530 to 2,331 |
| a change of mode in esc, whose colours fade for 0.7 s: the longest frame | 1,251 to 1,909 | 287 to 300 |
| one pass of styles right after a change | 943 to 2,063 | 111 to 172 |
| one pass at rest | 996 to 1,791 | 1,020 to 1,896 |
| the page is loaded and at rest, rcl and esc | 11,223 and 12,670 | 9,006 and 7,882 |

A change of mode in rcl is not over sooner, for the tiles come back one after the other. The answer to the hand comes seven times as fast.

On GitHub the tests of `board-instruments` took 1,697 s by the times of TK-46, and 696 s in run 52596395449. (The other files of the board have other tests since TK-43.)

Chromium, both pages in turn, CPU 4x, 16 pages of each and 64 changes of look: the lower quarter is 167 and 169 ms on `main`, 167 and 169 ms now; the load 887 and 895, and 867 and 949 ms.

**The same picture.** `lib-same.spec.ts` and `same.py`: in rcl and esc, at 390 and 1280 px, after the load, a change of mode and a change of look and back, each tile was brought into view on `main` and here. The place, the size, the colours, the size of the letters, the attributes and the scroll of its elements, 3,429 to 3,553, were held against each other. They are the same but for 5 to 14 buttons that nobody sees (`hidden`): an item of a menu that has once been put away for want of room keeps its `role`.

## What was tried and lost

| | Why not |
|---|---|
| `display: none` on the cell itself | the cell loses its place, and "no cell moves while the looks change" was red |
| all of them back in one frame | the hand waits 1.4 s for it |
| one tile in a frame | 2.7 s for all, with 2.2 s for four in 60 ms |
| to wake while esc fades | each frame of the fade asks all that is awake: 818 ms a frame |
| asleep until the first pause after the load | tests and scripts that read a tile right after the load found nothing in it, and so would an app |

## Faults of the board in Safari, found on the way

- **A change of look threw a list back to its first line.** Safari has no `moveBefore`, and a node that is put in another place loses how far it was scrolled. The board remembers it from the scroll event, for to ask would work out the styles of each tile (`rolled` and `roll` in `board.js`). A tile that is out of view scrolls nowhere before it is laid out, so there one size of the list is read first. The review found that: the first repair worked for tiles in view alone. `swap.spec.ts` scrolls six tables, leaves them, and asks for their places after a change of mode and of look.
- **The focus in a year of the thread that is out of view was lost with a change of look.** The list left the year out in that frame, and what is left out cannot get the focus back (`cut()` in `board_instruments.js`).

## The other red tests

After TK-46 the night was still red for more than time. Handles, stage, signature, page strip, compare and doors came after its last run, or behind the limit of six. L: a fault of the library or of a page in Safari. T: a fault of the test in WebKit.

| Test | | Cause | Repair |
|---|---|---|---|
| `lib-handles`, hidden and shown | L, in each browser | hidden, written and shown again before a picture came: no observer of a size hears of it, and the box lay outside the work | `put()` looks once more in the next frame |
| `lib-work-table`, two columns stay | L | WebKit scrolls to the side for a cell that stays, and before it says `focusin` | the part notes the place at a scroll and at a key, and puts it back for a cell that stays, in Safari alone. A place that an app sets in the same moment as the focus cannot be told from it there |
| `lib-docs`, axe on `parts/handpan` | L | a row of the menu lay 23.5 px over the name of its group, for WebKit scrolls by whole px. axe asks for 24 | 6 px of the row go under the name, and not 4: 2 px to spare on both sides |
| by finger, in `handles`, `stage`, `signature`, `compare`, `doors`, `page-strip` | T | the finger of these tests came from Chromium's own door | `ui/tests/finger.ts`: in WebKit the page gets the events of a finger, and the test scrolls by the rules of the browser (`touch-action`, `preventDefault`). None is left out |
| `lib-number-field`, with a finger | T | Playwright's tap in WebKit has no pointer events of a finger | `tap()` of `lib-bare.ts` |
| `lib-number-field`, a wheel | T | the test asked after the frame, and the next wheel can come before that | asked by an observer of a size, which is heard just before the picture |
| `lib-handles`, Escape | T | after a key WebKit shows the mark of the focus, whatever gave it | asked before the key too |
| `lib-handles`, by 15 degrees; `lib-signature`, drawn | T | WebKit gives the hand in whole px | 96 and not 97 degrees; the stroke goes from and to a whole px |
| `lib-handles`, 44 px | T | where two handles meet WebKit gives up to 2 px of one to the other | 20 px round the middle there, and 20.5 in Chromium |
| `lib-commands`, the place | T | the end of a list is a whole px in WebKit: 1.4 px of the last row are cut | 95 % of it, and 97 in Chromium |
| `swap-layout`, room for the words | T | in portfolio the five lines of `page-head` are whole px each, 3 px more than their room | 3 px there, and 1 in Chromium |
| `lib-cells-to-edit`, a wrong value | T | the words that hang over the next cell lie on its middle there | pressed at its upper edge |
| `lib-huge-table`, a screen reader | T | WebKit scrolls to what has the focus a moment later, and took the scroll of the test back | the test waits for that |
| `lib-example`, a form that is wrong | T | the button grows from under the hand in Chromium, and not in WebKit | the hand goes away first |
| `lib-base`, tables in grv | T | the hand stayed on the arrow of the row that it opened, now and then. The arrow is a sign and has 4.29 to 1 then, and the test takes it for words | the hand goes away first |
| `lib-foot-bar`, the last row | T | WebKit scrolls a moment after the focus came, as in `lib-floating-button` (TK-46) | asked after the next picture |
| `lib-waiting`, after a second | T | the clock of the machine went on beside the one of the test, and 900 ms were a second | the clock of the test stands |
| `lib-docs`, a sheet that comes late | T | asked while the frame had no body yet | that is a no, and asked again |
| `lib-picked-card`, a choice gives the focus | T | the place of the page was read before WebKit had scrolled to the focus | read after the next picture, in `lib-find` too |
| `swap`, reduced motion | T | fifteen looks in one test, 90 s | a test for each look |

## What is left

No whole run was green. Run 52619420820 had five green parts and one red test (`lib-picked-card`, repaired). Run 52622638034, with that repair, had these. Each of them was green in the run before, with the same code of the board:

| | Cause |
|---|---|
| `swap`, CPU 6x: `sphere`, `radar`, `sphere-swap` over 200 ms (at most 216) | the runner. Its fixed work took 54 ms, and 30 to 45 in the runs that passed; in WebKit the judge has no correction for that. The board before and after the last repairs takes the same time on one machine |
| part 3 of 6 was stopped at 20 minutes, 869 of 983 tests in, none red | the runner, and too much for six parts |
| `swap-layout:59`, part 2 of 10: 90 s ran out | it takes 57 to 78 s on other runners; not proved |
| `board-rstr:31` and `board-tiles:84`: two pictures were not the same | not known. Seen one time in seven runs |

Not done here: a `NORMAL` for WebKit changes a judge, and a seventh part changes `.github`.

## The parts of the night

Each part has 20 minutes. On 29 December the same tests took a part 17 minutes in one run and more than 20 in the next: `board-instruments` 696 and 1,058 s. So the tests run with three workers there and not two (`playwright.config.ts`), and the parts are cut by the times of runs 52596395449 and 52603216308 (`ui/tests/times-webkit.json`).

## The limits of the tests

A question of `expect` waits 10 s in WebKit, and TK-46 gave it 15. It cannot go back to the 5 of Chromium: with three workers a cold board needs more until its look is on (run 52607465133). One question, about ten frames that stand still (`board-instruments:343`), keeps the 15 s in WebKit. The tests of the instruments have 90 s again, and had 240. `lib-front-seeds` takes 200 pictures of a high page, 30 to 80 s and once more than 90, and has 180 in WebKit. The limit of a test stays 90 s: tests that go through all looks take 30 to 78 s on GitHub (`lib-steps:344`, `lib-reading:118`, `lib-handbook:110`, `lib-sphere:542`, `board:133`, `lib-book:115`).
