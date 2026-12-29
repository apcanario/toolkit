# AR-24.5: forced colours and text at 200 %

In the high contrast of Windows (forced colours) the system paints all grounds, lines and words in few colours. What a theme says by a ground, a shadow or a gradient alone is gone.

## What was looked at

Each component of the library, with its forms and its data, on one page as `take.py` gives it to an app, in rcl, esc, portfolio and grv. `node ui/forced.mjs [theme ...]` measures it, `ui/forced.test.mjs` holds it.

- **On, chosen, open, off, focus, wrong, and the control at rest.** Each state is put on all controls that take it, first in the colours of the theme and then with forced colours. A state that changes the first picture must change the second, by its ink and not by a word that moves. About 2,170 states in each theme.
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
| `<look>/forced.css`, new, in the four | Only the signs that one theme draws with a class of its own. Each goes when the base draws that component |
| `ui/lib/draw/` | the handle of `move-by-hand`, the empty field of `tag-field` |
| Heights that could not grow | `count`, `month`, `date-range`, `many-tabs`, `sphere`, `sphere-swap`, `thread`, `film`: a least height in the place of a height. `date-range` puts the last day under the first one when both do not fit. `wide`, `nothing-here` and the names of `step-grid` take the width or the lines that they need |

`!important` stands in `ui/lib/forced.css`, for the drawing by hand of a theme has more weight than the base, and here the person has the last word.

## The box of 230 px

The components of the base have none. The 45 that the themes still draw by hand stand in one (`[data-cell]` in `take.py`; the instruments in one of 380 px). It was tried to let it grow: the tiles in it have a fixed size of their own, so only `gallery` and `tiles` grew, and those looked different at 100 %. So it stays, and goes with AR-22.2, .3 and .4, component by component.

**Cut at 200 % until then,** in one theme or more: `button` (portfolio), `card`, `danger`, `dial`, `disclosure`, `fader`, `harmony-pad`, `pager`, `queued-switch`, `row`, `slider`, `tabs`, `tiles`, `toast`, `trail-reader` (esc). `node ui/forced.mjs` lists them as "by hand". The test lets them pass while the theme draws them by hand, and not one day longer: a component of the base with a word that is cut is red.

## The same as before

With no forced colours and text at 100 %, `main` beside this: SAMENUMBERS

## What the check costs

It runs in the job `units (ui drift release)` and not on the board. COSTS

It opens one page for each theme, with all components. One component more is about one part in 160 of it: about 0.3 s of one processor for each theme.

## Not seen

- A real Windows with its high contrast, and a real Firefox or Edge. Chromium played it, with its light set of colours.
- WebKit has no forced colours.
- Words at 200 % at other widths than 390 px.

The pictures: `rcl.jpg`, `esc.jpg`, `portfolio.jpg`, `grv.jpg` (forced colours, before and after, at 390, 1024 and 1440 px), `rcl-200.jpg` (text at 200 %).
