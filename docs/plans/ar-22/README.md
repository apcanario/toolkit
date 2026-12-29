# AR-22: the shared components get the one markup

AR-21 gave 63 components one markup and a drawing in the base. Each of the other 74 was still drawn by hand in each theme, with a markup of its own. AR-22 moves them, in four parts. Then a client changes one line for any component. The plan of the base: `docs/plans/ar-21/README.md`; the rules: `ui/lib/README.md`, "The base".

## Which component is in which part

The 74 on the day of the plan had eight in them that AR-21.4 moved: `field`, `select`, `search`, `checkbox`, `radio` and the three tiles of fields. So 66 files with a drawing by hand were left. Counted again on 400b744e, with the markup of the four themes.

| Part | How many | Components |
|---|---|---|
| **1, done in AR-22.1:** the same in the four themes but for the outer box | 20 | `contents`, `continue`, `copy`, `drawer`, `edit-list`, `fit`, `grouped-list`, `hidden-controls`, `link`, `long-press`, `questions`, `reader`, `slider-ticks`, `table`, `theme`, `tick-row`, `wide`; `bands`, `breath-ring`, `halo` |
| **2, done in AR-22.2:** standard components with ornaments or other classes, and `tabs` | 13 | `alert`, `button`, `choice`, `danger`, `disclosure`, `form-buttons`, `gallery`, `row`, `sheet`, `switch`, `tabs`, `tiles`, `toast` |
| **3:** instruments with other classes or ornaments | 21 | `cited-answer`, `dial`, `facets`, `fader`, `film`, `filter-rail`, `find-all`, `glossary`, `ladder`, `language`, `line-in-place`, `number-drag`, `picked-card`, `picture-dictionary`, `queued-switch`, `role-rows`, `step-grid`, `task-cards`, `thread`, `trail-reader`, `work-steps` |
| **4:** the elements in another order | 3 | `card`, `pager`, `slider` |
| **4 too:** what draws with a script | 9 | `bloom`, `handpan`, `harmony-pad`, `radar`, `scenes`, `sphere`, `sphere-swap`, `strip`, `touch-pad` |

- **`scenes` and `strip` were in the 22 of part 1 and in the 8 instruments of the last part.** Their markup is the same in the four themes, and a script draws them, so a base of CSS alone gives them nothing. The row says not to touch the instruments. They wait for part 4, and part 1 has 20.
- **Easy ones in part 3:** 17 of the 21 have the same markup in the four; only the class of their outer box differs (`cited-answer`, `facets`, `film`, `filter-rail`, `find-all`, `glossary`, `ladder`, `language`, `line-in-place`, `picture-dictionary`, `queued-switch`, `role-rows`, `step-grid`, `task-cards`, `thread`, `trail-reader`, `work-steps`). Their drawing is in few files: `reading.css`, `book.css`, `tasks.css`.
- **`tabs` came from part 4 to part 2.** With `button` and `sheet` it made a change of theme cost most, as AR-24 measured. Its order is one for all: the row, and then what it opens.
- **For AR-22.3 nothing of part 2 is left.** Part 3 is only instruments. In the four themes `slider`, `pager` and `card` are the last standard components that are drawn by hand.

## The way for a shared component

The steps are those of AR-22.1. What AR-22.2 adds stands under the list.

1. Write `ui/lib/draw/<name>.css`. The name is that of the file with the markup, so a form has its own: `slider-ticks` is a form of `slider`, `halo` one of `breath-ring`. An instrument has its file there too; its markup stays in `ui/lib/instruments/`.
2. **Its layout stands in that file too,** and not in `ui/lib/<name>.css`: that one reaches old markup in a `[data-cell]`, and there the page of somebody would move. What stands in `ui/lib/<name>.css` already stays there.
3. Add the name to `SHARED` in `ui/take.py` and in `ui/gallery/board_base.py` (one block, a test holds the two equal).
4. Delete its markup in the four, and take its rules out of their sheets: `docs/plans/ar-21/dead.py`.
5. A place in `ui/gallery/board_places.css`, and what only one theme has in its `theme.css`.
6. Add it to `SHARED` in `ui/tests/lib-example.spec.ts`: the app holds it in 14 themes, by day and by night, at 390, 1024 and 1440 px, large and dense, under a hand and a press, with words 40 percent longer.
7. The state `dense` in the contract, the name in `HANDLED` of `ui/front-check.mjs`, and then the front check in the four: `node front-check.mjs fronts/<look> --part <name>`. It looks at each component. For these 20 it found 63 faults that the test of the app did not see: targets under 24 px in the dense size, a press that did not show in the loud link of the reader, a drawer that left its tile. A component that measures itself and has a dense size now goes in `FITS` of `ui/front-check-page.js`: the check waits a frame for it (`wide`, else red on a busy machine).
8. The pixels before and after: `dump.py`, `same.mjs` and `pictures.mjs` here. Add the name in `dump.py` and in `page.mjs`.

**What AR-22.2 adds**

- **An ornament goes or becomes CSS.** The globe, the land, the notes and the pictures of a day, a week and a year are gone. A sign, a letter, a lamp, a lit ring or a hatched half is `::before` or `::after` of the theme.
- **The small tile of the board** is 158 px wide on a phone. What is large in a theme is smaller there by a name, set in `board_places.css`: `--a-size-list`, `--a-size-panel`. A rule of a theme on the part itself would win over that, so the theme gives those sizes at `:root`.
- **A container query does not reach the container itself.** So the air at the edge of a tile is `min(12px, 4%)`.
- **What opens over the page** needs a test of its own: the app of the example opens the sheet, the sheet of the gallery and the note, at 390, 1024 and 1440 px, dense, and with longer words.
- **A sign in `::before` has no box to ask for.** The front check works it out from the style (`kinds` in `front-check-page.js`), and two planted faults prove it.
- **A page of a plan that wears an old class** gets the old rules in the file beside it: `docs/plans/ar-18/desk-by-hand.css`.

**What `take.py` does now.** In the four, and in the ten themes from values alone, it gives the one markup. The ten get their old drawing beside it, for a page made before that has it in a `[data-cell]`. "Make your kit" does not know themes of values alone yet, so it asks for the drawing by hand (`by_hand`).

**A trap that is gone.** `weighed()` cut a list of selectors with a pattern that knew three brackets in each other. With four it lost the head of the selector and said nothing: a rule for `:active` was there at rest. It counts the brackets now (`apiece()`).

## Before and after, pixel against pixel

`same.json` has all of it: 20 components, 2208 pairs of pictures (each state, light, dark and dense, in a window of 390 px with a tile of 358 px, and in one of 1440 px with a tile of 595 px, as on the board). 34 pairs are equal to the last pixel. Below: how many of a hundred pixels differ by more than 8 steps of 255, at rest, 358 px. In esc both sides stand on one flat ground, for its tile has another one now (below).

| | rcl, light | esc | portfolio | grv | rcl, dense | esc | portfolio | grv |
|---|---|---|---|---|---|---|---|---|
| `contents` | 7.9 | 12 | 17.8 | 11.7 | 13 | 13.9 | 19.1 | 14.8 |
| `continue` | 8.1 | 34 | 12.4 | 8.8 | 24.5 | 32.3 | 20.3 | 15 |
| `copy` | 7.2 | 23.1 | 7.1 | 5.7 | 9.1 | 32.5 | 9.9 | 22.7 |
| `drawer` | 1.8 | 25.2 | 10.9 | 21.5 | 4.8 | 42.9 | 24.8 | 50.5 |
| `edit-list` | 1 | 16.5 | 10.3 | 13.2 | 11.6 | 62.8 | 17.1 | 27.1 |
| `fit` | 9.2 | 8 | 8.7 | 7.8 | 15.1 | 51.7 | 15.3 | 29 |
| `grouped-list` | 0.3 | 22.7 | 4.8 | 23.4 | 5.5 | 33 | 20.1 | 39.8 |
| `hidden-controls` | 5.6 | 12.9 | 16.6 | 12.6 | 7.3 | 10.4 | 17.9 | 11.3 |
| `link` | 8.8 | 0 | 10.5 | 8.2 | 7.2 | 9.2 | 10.1 | 9 |
| `long-press` | 2.8 | 0 | 6.2 | 0 | 4.5 | 39.6 | 13.4 | 27.7 |
| `questions` | 0.8 | 7.5 | 8.3 | 10.4 | 7.2 | 6.9 | 8.7 | 15.3 |
| `reader` | 3.9 | 21 | 8.3 | 14.2 | 17.2 | 25.1 | 20.9 | 32.2 |
| `slider-ticks` | 4.6 | 6.7 | 6.1 | 2.2 | 9.4 | 7.1 | 7.6 | 4.3 |
| `table` | 0 | 68.4 | 13.1 | 10.4 | 4.5 | 74 | 17.3 | 12.5 |
| `theme` | 0.4 | 9.1 | 1.4 | 0.4 | 1.4 | 6.6 | 2.1 | 4.3 |
| `tick-row` | 0 | 1.3 | 4.7 | 0.3 | 7.4 | 60.3 | 14.1 | 31.9 |
| `wide` | 0 | 26 | 12.6 | 14.3 | 8 | 25.6 | 11.3 | 14.3 |
| `bands` | 1.9 | 0.3 | 3.8 | 0.3 | 2.6 | 0.9 | 4.5 | 0.5 |
| `breath-ring` | 0.1 | 0.9 | 8.9 | 12 | 1.1 | 1.1 | 9.1 | 12.3 |
| `halo` | 0.8 | 2.1 | 1.9 | 26.2 | 0.8 | 2.1 | 1.9 | 26.2 |

Most of a number is words that stand one or two pixels away: a line of 16 px that moves by 1 px counts all its letters. The pictures: `<theme>-light.jpg` and `<theme>-dark-dense.jpg`.

**Differences in all four, each on purpose**

- **Dense is dense.** Before, only `link`, `table` and `slider-ticks` had it, and in some themes. Now all 20: rows of 32 px, letters of 14 px. So the dense columns are high.
- **A button in a component is the button of its theme,** as in the 63: 44 px high and not 48, the letters of the control. In portfolio it is "Close" in 16 px and not "CLOSE" in narrow 21 px; "Next" in `hidden-controls` is not full any more.
- **The sign that opens** (`drawer`, `questions`, `reader`) is the chevron of the base, thinner. The sun and the moon have one stroke in all themes.
- **What is off is weaker** by `--a-off`; in grv it stays a hole in the plate.
- **A hand** gives a row, a key and a line the soft ground of the theme. A press gives it the full one, and in portfolio the orange, in esc the pressed glass, in grv the orange line, as before.
- **`halo`** is as large as its outer line, so nothing goes out of its box. The inner line is not dotted any more.
- **`slider-ticks`:** the name over it has the letters of the name of a field.

**In one theme**

| Theme | What |
|---|---|
| rcl | `contents`, `copy`, `link`, `continue`: 1 to 3 px in height. `wide`, `table`, `tick-row`: nothing at rest |
| esc | The ground of the tile is the three pools of light of the base, as for the 63. All cells of a `table` are opaque, as in a work table. "Add" is the loud button. "+2 older" is as wide as the list. The bar of the progress is 9 px and not 4. The buttons for up, down and away have the corner of a row |
| portfolio | The orange square of the place where one is stands before the words and not after them. A line between two `questions`. A block of the `drawer` begins with its line and does not go to the edge. Small words in mono are in the quiet ink and not heavy |
| grv | Words are as the app wrote them, and only those on keys are in small letters. The point of the place where one is stands before the words. The cross in `edit-list` has the ink and not the red, for red is record there. The window of `halo` is round. The keys of a list are 48 px and not 44 |

## Not seen

A real phone, Safari, Firefox, a screen reader. WebKit runs the tests in the nightly run. The ten themes from values alone are not on the board; the test of the app holds them.
