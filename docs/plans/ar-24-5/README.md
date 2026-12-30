# AR-24.5: forced colours and text at 200 %

In the high contrast of Windows (forced colours) the system paints all grounds, lines and words in few colours. What a theme says by a ground, a shadow or a gradient alone is gone.

## What was looked at

Each component of the library, with its forms and its data, on one page as `take.py` gives it to an app, in rcl, esc, portfolio and grv. `node ui/forced.mjs [theme ...]` measures it, `ui/forced.test.mjs` holds it.

- **On, chosen, open, off, focus, wrong, and the control at rest.** Each state is put on all controls that take it, first in the colours of the theme and then with forced colours. A state that changes the first picture must change the second, by its ink and not by a word that moves. The system has a light and a dark set of colours, and most of Windows' own are dark: in the light one each state is put on a control that is off, in the dark one on a control that is chosen. For the focus only a line counts that stands off from its ground. About 3,700 questions in each theme.
- **Words at 200 %,** at 390 px. All sizes of letters are doubled, and the lines told in px with them. Said is what is cut, what goes out of its box and what stands on other words, and did not at 100 %.

## What was found

The report of 28 December was right about the button and saw a small part.

| | rcl | esc | portfolio | grv |
|---|---|---|---|---|
| kinds of control with a state that was not seen, before | 51 | 47 | 57 | 60 |
| after | 0 | 0 | 0 | 0 |

These numbers are of the first measure. The last one asks for more (what is open, and controls that are gone at rest).

- **On and chosen** were gone in nearly all that a theme draws by hand: `button`, `choice`, `switch`, `tabs`, `row`, `step-grid`, `queued-switch`, `filter-rail`, `thread`, `radar`. In the base they were gone in the button (so in `compare` and `page-strip` too).
- **Wrong** was gone in each field but for its words.
- **Off** was gone where a sign is drawn and not written: the arrows of `pagination`, `open-rows`, `edit-list`.
- **Gone at rest:** the track of the slider in rcl, the arrows and play in portfolio, play in esc and grv, the plus on `tiles`, the points of the handle of `move-by-hand`, the crosses of `trail-reader`, the edge of each button in grv. In esc the page of `trail-reader` had no ground, and one read the list through it.

## What changed

| Where | What |
|---|---|
| `ui/lib/forced.css`, new | One rule for each state, by names and never by a class, so it holds for each theme and also after AR-22. `take.py` puts it last in `look.css`. The board does not take it: it keeps the colours of the themes on purpose |
| `<look>/forced.css`, in rcl and portfolio (esc and grv need none since AR-22.2) | Only the signs that one theme draws with a class of its own. Each goes when the base draws that component |
| `ui/lib/draw/` | the handle of `move-by-hand`, the empty field of `tag-field`, today in `month` and `date-range`, the focus of `range-slider` |
| Heights that could not grow | `count`, `month`, `date-range`, `many-tabs`, `sphere`, `sphere-swap`, `thread`, `film`: a least height in the place of a height. `date-range` puts the last day under the first one when both do not fit. `wide`, `nothing-here` and the names of `step-grid` take the width or the lines that they need |

`!important` stands in `ui/lib/forced.css`, for the drawing by hand of a theme has more weight than the base, and here the person has the last word.

## The box of 230 px

The components of the base have none. The 33 that the themes still draw by hand after AR-22.2 stand in one (`[data-cell]` in `take.py`; the instruments in one of 380 px). It was tried to let it grow: the tiles in it have a fixed size of their own, so only `gallery` and `tiles` grew, and those looked different at 100 %. So it stays, and goes with AR-22.3 and .4, component by component.

**Cut at 200 % until then,** in one theme or more: `card`, `dial`, `fader`, `harmony-pad`, `pager`, `queued-switch`, `slider`, `trail-reader` (esc): 8, and 15 before AR-22.2. The list, by theme and element, is `ui/forced-cut.json`. A line counts only while the theme draws that component by hand, so a new cut is red, and so is one in the base.

## The same as before

With no forced colours and text at 100 %, `main` beside this: each form in the four themes, 390 px (light, and dark and dense) and 1040 px (light): 1,920 pairs of pictures. All are the same to the last dot but for four, in the pictures of 1040 px: `film` in portfolio, `page-strip`, `number-drag` and `number-field` in esc. None of them came again when it was run a second time, and `main` beside itself does the same now and then. The seven whose layout changed were run apart with `main` beside `main` as the measure: 0 dots. Narrower than 236 px of its own, `date-range` has two lines now, where the years were cut before.

## What the review found

A control that was chosen and had the focus showed no focus: its line got the colour of the page. In the dark colours of the system the focus of four controls and the mark of today were in the dark ink of the theme, on black. The check was green, for it asked each state over a control that is off, and in the light colours alone. It asks both now, with a planted fault for each.

The second look found the same on what a component itself paints in the colour of what is chosen: an option of `time-field`, a held row of `move-by-hand`. The check counted the line of a neighbour there. A line inside a control is asked inside alone now. That showed more: "More" in `act-on-many` could not be read while its menu was open, and the line of the focus stood on another line in `comments` and `picked-card`.

## After AR-22.2

Thirteen components (`button`, `sheet`, `tabs`, `alert`, `choice`, `danger`, `disclosure`, `form-buttons`, `gallery`, `row`, `switch`, `tiles`, `toast`) got a new drawing in the base. The check was run over them again: no state is lost, and no word is cut at 200 %. Seen by eye and repaired:

- **The choices of grv had no edge.** The rule for it asked for `[data-cell]`, which the new markup has not. The check says nothing there, for the words are seen.
- **The point of what is ticked** in a choice had the colour of its own ground. It is full now, in the colour of the words.
- **The row that one is at** in portfolio had lost its frame to a rule of this row. A test of AR-22.2 found it on GitHub. A row keeps its own line now.
- **A planted fault was not found any more:** the buttons stand 4 px apart now on the page of the check, and the line of the focus of one counted for the next. They have room there now, and all ten faults are found.

The pictures with forced colours are new; that of the text at 200 % shows none of the thirteen.

## What the check costs

It runs in the job `units (ui drift release)` and not on the board. Here it takes about 90 s of the clock on four processors: 73 s for the four themes side by side, 17 s for the ten planted faults. On GitHub, in run 52640315645's job `units (ui drift release)`, 100 s: 84 s and 16 s (then eight faults); the step took 268 s in all, and the job 6 minutes.

It opens one page for each theme, with all components. One component more is about one part in 160 of it: about 0.4 s for each theme, and the four go side by side.

## Not seen

- A real Windows with its high contrast, and a real Firefox or Edge. Chromium played it, with its light and its dark set of colours.
- WebKit has no forced colours.
- Words at 200 % at other widths than 390 px.
- The `look.css` that the template gives to a new product: its own builder does not take `ui/lib/forced.css` yet.

The pictures: `rcl.jpg`, `esc.jpg`, `portfolio.jpg`, `grv.jpg` (forced colours, before and after, at 390, 1024 and 1440 px), `rcl-200.jpg` (text at 200 %).
