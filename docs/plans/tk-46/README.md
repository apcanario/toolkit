# TK-46: why the nightly run in WebKit was red

Runs 52270163868 (04b5cb0) and 52493370764 (7f13617) on `main`. Green before: 52125855790, on 27 December. The run stops a part at six red tests, so most of the reds were never told, and 1,678 of the 3,691 tests had not run in WebKit since they were written.

The command that shows them: `webkitgtk/setup.sh`, and then the test by its file and line. L: a fault of the library in Safari's engine. T: a fault of the test in WebKit.

| Test | | Cause | Repair |
|---|---|---|---|
| `lib-stars:55`, `lib-range-slider:71`, `lib-chart:80` | L | From right to left WebKit does not turn the arrows of a native range and of native radios: ArrowLeft goes to the right | `turned()` in `core.js` does it for both, with the events of the browser |
| `lib-table-in-levels:109` | L | WebKit scrolls to what has the focus in a timer after `focus()` and after `focusin`. `reveal()` ran before it and was undone | `reveal()` brings the cell into view itself, and then has it clear of the head and the names |
| `lib-side-panel:44` | L | The same timer, also with `preventScroll`, after the dialog was opened anew: the place went to 0 | `holdTop()` in `core.js` puts it back |
| `lib-huge-table:105` | L | A button in a head that sticks is in view, and WebKit scrolls to it all the same: 2 px in one version, half a window in another | `holdTop()` in `work-table.js`, for a focus by key |
| `lib-cut-words:50` | L | WebKit gives a link in what is cut the place of the last line that one sees. So it does not scroll, and the part waited for a scroll. It depends on where the words break, so on the letters | the part asks where the link stands with nothing cut |
| `lib-list-to-select:47` | L | A row that is hidden keeps the focus until the next picture; the part asked if the focus was nowhere | it asks if the old row has it too |
| `lib-move-by-hand:81` | L | WebKit says no `focusout` when the element with the focus is taken out. With `data-controlled` the part had nothing else | `strokes()` looks for it |
| `lib-text-editor:51` | L | WebKit copies a space beside a tag as a no-break space in `Apple-converted-space` | it is a plain space when it comes in |
| `lib-text-editor:94` | L | WebKit says no `beforeinput` for a Backspace with nothing before it in the whole text | `keydown` takes the first line out of its heading or list |
| `lib-number-field:44` | L | `stepDown()` in an empty field with `min="1"` does nothing in WebKit, as the standard says, and gives 1 in Chromium | the part begins at the least |
| `lib-chart:85`, `:94` | L | The part draws inside the answer of its ResizeObserver, and WebKit says so as an error | in the next frame |
| `lib-cells-to-edit:47`, `lib-own-columns:78` | L | `max-height: 100%` straight in a `<dialog>`, whose height the browser sets to `fit-content`, is 0: no row was seen | the part measures: when its box is 0 high it gets the height of the window as its limit (`data-flat`) |
| `lib-pick-rows:142` (two), `lib-many-tabs:44`, `:55`, `lib-large-number:61` | T | `sans-serif` and the letters of a button are wider there, so other things have room | `desk-page.ts` names the letters |
| `lib-huge-table:110` | T | Playwright scrolls to a button before its click, in WebKit also to one in a head that sticks | a click at its place |
| `lib-floating-button:53` | T | The place was asked before WebKit had scrolled | after the next picture |
| `lib-text-editor:37` | T | `new InputEvent()` has no `dataTransfer` in WebKit | the test gives it one |
| `lib-date-range:137` | T | The field has no sign of a calendar in WebKit, so there is nothing to take away | not narrower, there |
| `lib-docs:156`, drawer | T | IntersectionObserver says that a fixed box in a tile with `contain` is not in view. It is: `elementFromPoint` finds it | asked with `elementFromPoint`, in each browser |
| `lib-front-seeds:12` (14), `board-text` (17), `board-rstr` (7), `swap-layout:47` | T | A stand-in is a font of the machine, `local()`. It was not there, and WebKit refuses all of `Promise.all` | such a one may be away: `fontsHere()` in `drawn.ts` |
| `lib-small-question:106` | T | After a click WebKit goes from another place with Tab | the focus is put there |
| `lib-pagination:77`, six in `lib-base` | T | WebKit has no forced colours | left out, with the reason |
| `lib-text-editor:133`, `:166`, `lib-used-space:44`, `:50` | T | A keyboard of a phone, a finger and the accessibility tree come from Chromium's own door | left out, with the reason, as in the files beside them |
| `board-instruments:645` | L | The board was busy for 10 s, its timer "too late" came in that stall, and it showed another look than the one in its address, though that one was there | a timer that is late itself waits once more (`within()` in `board.js`) |
| `board-instruments:659` | L | `button-group` watches all that it stands in. When the page gets lower WebKit tells of `<html>` and `<body>` a round after what is in them, and says so as an error | it hears the window, and a new `class` or `style` of these two |
| `board-form:212` | T | The fade was asked for by a second question. With 1 s for a frame it was over by then | asked in the frames after the press |
| `board-form:162`, `:185`, `board-instruments:133` | | The board took too long: see below | |

In Chromium the same test of the drawer was red one time on a busy runner: the examples over the tile get their height late, so the page gets lower and scrolls with it, and the tile stays. It waits for that height now.

`lib-side-panel:51`, `lib-many-tabs:77`, `lib-text-editor:136` and `board-instruments:673` stand in the log because the run was stopped in them. They are green.

## The board

One test of `board-form:16` took 1.8 s on 27 December and 38 s on the 29th. Three possible causes, and what each would show:

| Cause | One would see | Seen |
|---|---|---|
| `:has()` in the rules of the base, 1,700 times the same one | the same rules with a plain attribute in its place are fast | no: 2.4 s for one pass of styles, and 2.3 before |
| the number of rules with no key | the same rules with a key outside `:where()` are faster | yes: 1.9 s before, 1.2 s after, two times each |
| the measures of the parts | most of the time is in `clientWidth` and the like | in part: 4.6 of 12 s, and each of them is such a pass |

The base stands on the board since 28 December: 1,900 rules, each `[data-cell]:has(> [data-place]) :where(...)`. A browser sorts its rules by the last element that they name, but WebKit does not look into `:where()`. So it asked each of them of each of 3,500 elements. `keyed()` of `board_build.py` writes a piece of that last name outside too, and takes the weight for it from the cell. About 1,750 of 2,100 selectors have one, by look.

The rest is growth, from about 25 parts to 100, and is not repaired here. Tried in `rcl`, one pass each, three times:

| | ms |
|---|---|
| as it is now | 1,372, 1,380, 1,336 |
| a plain attribute in the place of `:has()` | 1,164, 1,128, 1,317 |
| no transitions | 1,374, 1,364, 1,335 |
| all tiles but eight on `display: none` | 123, 124, 123 |

So these are still red here, for time alone: `board-instruments:60`, `:134`, `:674`, `:781`, `:814`, `board-rstr:30`, `board-text:82` in the looks of the base and `:100`, `board:84`, `swap-layout:106`, `:156`, `swap:166`, `:263`, `:291`, `lib-base:293`. The night was not started by hand, for it would not have been green.

## The parts of the night

Playwright cut them by the number of tests. All of the board stood in the first one, which could not end in its 20 minutes. `ui/tests/times-webkit.json` has the times: for the files that ran, those of run 52493370764; for the others those of Chromium, 4 to 4.5 times for the board. `node ui/times.mjs --webkit` writes real ones from a green night.

## WebKitGTK, driven by Playwright

`webkitgtk/setup.sh` makes a copy of the repo in which `@playwright/test` opens a window of WebKitGTK (Ubuntu) under Xvfb. Playwright speaks to it with `webkit.connectOverCDP()`, made for the web view of a phone. `app.py` gives it a size, and keys and a mouse that the browser takes as real.

It cannot do: a file chooser, no network, a page with no script, the way back, a picture at the size of CSS, another language, forced colours, `webkit.launch()` in a test (`board-eightbit`). It says another thing than the run on GitHub in `lib-large-number:23` and in `board-form:16`, where its letters are others.
