# AR-22: the shared components get the one markup

AR-21 gave 63 components one markup and a drawing in the base. Each of the other 74 was still drawn by hand in each theme, with a markup of its own. AR-22 moves them, in four parts. Then a client changes one line for any component. The plan of the base: `docs/plans/ar-21/README.md`; the rules: `ui/lib/README.md`, "The base".

## Which component is in which part

The 74 on the day of the plan had eight in them that AR-21.4 moved: `field`, `select`, `search`, `checkbox`, `radio` and the three tiles of fields. So 66 files with a drawing by hand were left. Counted again on 400b744e, with the markup of the four themes.

| Part | How many | Components |
|---|---|---|
| **1, done in AR-22.1:** the same in the four themes but for the outer box | 20 | `contents`, `continue`, `copy`, `drawer`, `edit-list`, `fit`, `grouped-list`, `hidden-controls`, `link`, `long-press`, `questions`, `reader`, `slider-ticks`, `table`, `theme`, `tick-row`, `wide`; `bands`, `breath-ring`, `halo` |
| **2, done in AR-22.2:** standard components with ornaments or other classes, and `tabs` | 13 | `alert`, `button`, `choice`, `danger`, `disclosure`, `form-buttons`, `gallery`, `row`, `sheet`, `switch`, `tabs`, `tiles`, `toast` |
| **3, done in AR-22.3:** instruments with other classes or ornaments | 21 | `cited-answer`, `dial`, `facets`, `fader`, `film`, `filter-rail`, `find-all`, `glossary`, `ladder`, `language`, `line-in-place`, `number-drag`, `picked-card`, `picture-dictionary`, `queued-switch`, `role-rows`, `step-grid`, `task-cards`, `thread`, `trail-reader`, `work-steps` |
| **4, done in AR-22.4:** the elements in another order | 3 | `card`, `pager`, `slider` |
| **4 too, done in AR-22.4:** what draws with a script | 9 | `bloom`, `handpan`, `harmony-pad`, `radar`, `scenes`, `sphere`, `sphere-swap`, `strip`, `touch-pad` |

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

## Part 1: before and after, pixel against pixel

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

## Part 2: before and after

`same-2.json` has all of it: 13 components, 1272 pairs of pictures (`SLICE=2`), counted as for part 1: how many of a hundred pixels differ by more than 8 steps of 255, at rest, 358 px. In esc both sides stand on one flat ground. No pair is equal: these are the components that each theme had drawn as a picture of its own, so the numbers are high.

| | rcl, light | esc | portfolio | grv | rcl, dense | esc | portfolio | grv |
|---|---|---|---|---|---|---|---|---|
| `alert` | 12.8 | 36.1 | 26.1 | 34.8 | 11.3 | 35.1 | 18.6 | 32.9 |
| `button` | 30.8 | 48.8 | 59.4 | 57.2 | 30.3 | 57.4 | 63.2 | 63.1 |
| `choice` | 23.7 | 67.5 | 31 | 70.7 | 17.2 | 66.8 | 30.1 | 71.3 |
| `danger` | 14.4 | 46.8 | 17.8 | 33.5 | 12 | 42.4 | 18 | 27.6 |
| `disclosure` | 8.6 | 68 | 16.7 | 47.8 | 8.6 | 81.9 | 16.7 | 61.6 |
| `form-buttons` | 11.8 | 34.5 | 31 | 41.5 | 1 | 47.9 | 32.1 | 38.5 |
| `gallery` | 1.8 | 2.2 | 18.5 | 1 | 6.6 | 12.1 | 19.9 | 9.9 |
| `row` | 4.5 | 60.2 | 19 | 18.9 | 4.3 | 60.2 | 19.5 | 18.9 |
| `sheet` | 5.3 | 87.8 | 17.8 | 66.1 | 5.1 | 86.7 | 17.3 | 66.3 |
| `switch` | 6.5 | 10.5 | 9.2 | 33.1 | 4 | 12.9 | 8.7 | 46.4 |
| `tabs` | 10.4 | 51.8 | 20.6 | 40.4 | 10 | 49.2 | 18.5 | 42.1 |
| `tiles` | 11 | 6.3 | 24.3 | 6.5 | 10.2 | 21 | 22.8 | 14.1 |
| `toast` | 22.2 | 36.8 | 7.4 | 82 | 15 | 36.7 | 7.1 | 82 |

The pictures: `2-<theme>-light.jpg`, `2-<theme>-dark-dense.jpg`, and the open sheet and the open note at 390 and 1100 px: `2-open-before.jpg`, `2-open-after.jpg`.

**Differences in all four, each on purpose**

- **A component is as high as what is in it.** Before, it filled its tile. So on the board there is free ground under it.
- **`button`:** the main one is as high as the others. The one that plays is a square or a circle of 44 px. In `form-buttons` the quiet one has a thin line, and was an underlined word; the one that is off is the loud one, weaker.
- **`tabs`:** the row stands over what it opens. The three pictures of a day, a week and a year are gone, for they are content. What has no room goes on in a second row.
- **`choice`:** one of many has a full cell with a mark in it. Many of many have a small box before the word. The three sizes, levels, summits and patterns over it are gone.
- **`sheet` and `toast`:** the tile has the opener alone. The picture of a sheet, and the one that changed when a thing was saved, are gone. The note is a strip at the foot of a phone, and a box in a wide window: at the left in rcl and portfolio, at the right in esc and grv, where a sheet stands in the middle and has its loud button at the left.
- **`disclosure`:** the sign is the chevron of the base, and turns by half. The picture beside the words is gone.
- **`alert`:** the sign is 20 px and was 24. **`danger`:** the button is 48 px high as before, and 32 dense.
- **`row`:** the point stands before the one that is now, and no row has a colour of its own any more.
- **`tiles`, `gallery`:** 1 to 4 px in the air round the pictures.
- **Dense is dense,** also in `alert` and `row`, which had no such size.

**In one theme**

| Theme | What |
|---|---|
| rcl | The button that is on is full, and had a red point. The moon that goes round while it plays is a second ring. The sheet has no globe, is as high as its text on a phone, and stands at the right in a wide window as before. The words of a note are in the letters of a text and not in mono |
| esc | The ground of the tile is the three pools of light of the base. A row is lit when it is now, and has its point. The name of the sheet is in the letters of a title. The note is at the right and was in the middle, and on a phone it goes from edge to edge |
| portfolio | The words of a button are "Start" in 16 px, and were "START" in 70 px with an arrow. Rows and names are a third smaller, and the time still stands first. The sheet has one column and not three on a wide window; it still comes down from the top edge. A button in a component is that of the theme |
| grv | Words are as the app wrote them, and only those on keys are in small letters. The loud key is orange and was violet in a form and in the sheet. The tabs have no signs. The windows show no notes, and a switch is smaller. The key that is off in `form-buttons` is a weak orange. The note is at the right and was in the middle |

## Part 3: before and after

`same-3.json` has all of it: 21 components, 1728 pairs of pictures (`SLICE=3`; at rest, under a hand, pressed and with the focus), counted as for part 1: how many of a hundred pixels differ by more than 8 steps of 255, at rest, 358 px. In esc both sides stand on one flat ground. 0 pairs are equal to the last pixel.

| | rcl, light | esc | portfolio | grv | rcl, dense | esc | portfolio | grv |
|---|---|---|---|---|---|---|---|---|
| `cited-answer` | 12.3 | 12.2 | 13.4 | 12.7 | 11 | 12 | 12.4 | 12.4 |
| `dial` | 5.4 | 34.9 | 15.4 | 1.8 | 5.4 | 34.9 | 15.4 | 1.8 |
| `facets` | 11.9 | 29.3 | 20.3 | 24.3 | 14.4 | 34.4 | 20.5 | 27.8 |
| `fader` | 1.6 | 5.7 | 6.3 | 0.5 | 1.6 | 5.7 | 6.3 | 0.5 |
| `film` | 9.7 | 12.8 | 14.6 | 11.2 | 13.7 | 13.9 | 16.5 | 13.1 |
| `filter-rail` | 0.9 | 11 | 1.5 | 2.4 | 0.9 | 10.3 | 1.7 | 2.3 |
| `find-all` | 9 | 46.8 | 10.3 | 28 | 9.3 | 45.5 | 11.8 | 48.4 |
| `glossary` | 14.5 | 24.7 | 17.5 | 70.1 | 15.1 | 25.3 | 18.5 | 70.5 |
| `ladder` | 11.8 | 13.6 | 17.3 | 13.2 | 12.7 | 16.2 | 18.4 | 16.2 |
| `language` | 22 | 29.3 | 26.1 | 21.5 | 23.8 | 28.4 | 26.6 | 20.6 |
| `line-in-place` | 9 | 34.7 | 13.6 | 7.5 | 13.1 | 39.1 | 16 | 21.6 |
| `number-drag` | 2.3 | 3.3 | 1.7 | 1.2 | 2.3 | 3.3 | 1.7 | 1.2 |
| `picked-card` | 5.5 | 57.4 | 13.1 | 15 | 9.5 | 55.5 | 16 | 26 |
| `picture-dictionary` | 40.3 | 49.1 | 53.8 | 52.7 | 49.7 | 56.6 | 58.9 | 58.7 |
| `queued-switch` | 3.1 | 24.1 | 12.3 | 19.9 | 3.6 | 24.2 | 13.1 | 20 |
| `role-rows` | 3.3 | 12.4 | 15.1 | 11.7 | 12.5 | 11.7 | 14.6 | 11.6 |
| `step-grid` | 13.9 | 61.1 | 17.3 | 24.6 | 13.9 | 61.1 | 17.8 | 24.6 |
| `task-cards` | 11.7 | 27.1 | 18.2 | 24.8 | 14.8 | 29.1 | 21.1 | 25.4 |
| `thread` | 8.7 | 16.7 | 9.4 | 14.2 | 5.9 | 14.7 | 12 | 10.4 |
| `trail-reader` | 5.4 | 75.9 | 16.1 | 15.3 | 14.2 | 75.9 | 18.4 | 13.4 |
| `work-steps` | 13.9 | 16.3 | 17.7 | 15.8 | 14.3 | 21 | 16.5 | 19.4 |

The pictures: `3-<theme>-light.jpg` and `3-<theme>-dark-dense.jpg` on a phone, and `3-<theme>-<light or dark>-<1024 or 1440>.jpg`, where a tile is 480 and 595 px wide. What went away or became simpler: `ornaments.md`; the old drawings stand in `by-hand/` until AR-30 has a place for them.

**What stayed as it was, on purpose:** the size of the title letters and the main key of each theme. `titles.mjs` measures the letters, the ground and the size of each key before and after, and names what is another one.

**Differences in all four, each on purpose**

- **The sign that opens** (`task-cards`, `facets`, `ladder`, `role-rows`, `find-all`, `work-steps`) is the chevron. In rcl and portfolio it was a plus.
- **What one picked in a strip or a row of keys** (`glossary`, `picture-dictionary`, `language`) is the picked cell of the theme with a mark in it, as `choice` in part 2.
- **Small words** (a date, a count, a kind, a tag) are in the letters of the data and in the quiet ink. Tags are words with a point between them.
- **A hand** gives a row and a key the soft ground, and what is quiet on it gets darker, so it can be read. A press gives the full tone.
- **`dial`:** the ring is one picture cut by a mask, larger than before in portfolio. What the value has passed is full, the rest weak.
- **`number-drag`:** strokes and a line in the loud colour are the scale.
- **`step-grid`:** the number is in the middle of a step, and the step that sounds now has a ring.
- **`queued-switch`:** what waits has a dashed line over it and under it, and a dashed ring with a point where the knob will be.
- **`role-rows`:** the line under a name is in the ink of a text, and was quiet in portfolio.
- **Dense is dense,** also in these 21, which had no such size.

**In one theme**

| Theme | What |
|---|---|
| rcl | The globe of the dial stands still. The steps are discs with no thread between them. A strip has a full cell with a red mark, and had a line with a red point. The ring round the thumb of the fader is gone |
| esc | Pearls and discs are flat, with no light on them: the row asks for no shine. The chosen key of a strip is sunk, and was full of green. A line that was found has a green bar on a light plate. The reader has the ground of a sheet |
| portfolio | "Filter", "More of the log" and "Oldest first" are in the letters of a button and not in small capitals. The chosen key of a strip is ink, and was orange. The steps are cells with room between them, and were one table. The way of the ladder is one line |
| grv | Words are as the app wrote them, and only those on keys are in small letters. A card has a point in the colour of its group, and had a bar at its edge. The search is a key and was a window. A warning is a line and was a yellow plate. In a card that one picked the bar at the top is gone |

**How the instruments stand in the base**

- **The board** gets their drawing with each instrument (`played_by_base()` in `ui/gallery/board_build.py`), and the names and the rules of the theme come with the plain set of the look.
- **The front check** looked at an instrument only when the look had a file for it. It takes the one markup of the base now, with the same limits (`readInstruments()` in `ui/front-check-instruments.mjs`), and found on its first run that a switch that waits looked the same as one that does not.
- **A property in `ui/lib/instruments/<name>.css` wins over one in `draw/`,** for it is no part of `weighed()` and can name more. So a height that a theme may change is read there from a name: `height: var(--rung, 10px)` in the ladder.
- **The pages of the plans `i5` to `i11`** keep the drawings by hand of the four, from `by-hand/`: byte for byte as before.

### What the checks on GitHub found in part 3

- **The rules of a page came in.** `button, input { ... }` and `p { color: ... }` reached 24 kinds of element of the 21, for a drawing that does not name a property leaves it to the page. Each of 12 files names them now, at the value that they had (`ui/tests/lib-base.spec.ts`).
- **A change of look took too long with the diary in view.** Each instrument wore the whole plain set of its theme, 2,560 rules, and about five of them were of the diary. The board gives it the names, the rules of the theme and the drawings of its own parts. In ms, corrected, `ui/tests/swap.spec.ts` at CPU 6x, one machine:

| | before part 3 | with the whole set | now |
|---|---|---|---|
| esc | 147 | 179 | 174 |
| grv | 180 | 184 | 164 |
| portfolio | 136 | 174 | 156 |
| rcl | 129 | 201 | 146 |

  The styles are the same with the whole set and with its part: 36,144 boxes in four themes, by day and by night, and 8 differ, all of them rows of the diary that are in view or just out of it.
- **Four tests knew a dressed instrument by the class of a theme,** and the one markup has none. They ask for its place too.
- **The measure of words on their ground** took the knob of a switch, beside the words, for the ground under them. It asks now if the box lies under a word.
- **"No cell moves while the looks change in one page, 1440 px"** was red by its limit of 30 s. Alone it takes 17.5 and 18.1 s with part 3, and 15.9 and 18.4 before it (173aa548). Four of it beside each other take 25 s, and 25 to 27 before it. So the machine was full, and it is not this row.

### High contrast and text at 200 % (AR-24.5) on the 21

`ui/forced.test.mjs` came to main while this row waited for its checks, and it asks the one markup now, in the four themes.

- **One find in the drawing:** the number of a source stood out of its mark in `cited-answer` with text at 200 %. The mark grows with it.
- **Four finds that were known are gone,** for the base draws those parts now: the label of `dial` and `fader` on the value in esc, the list under `trail-reader` in esc, and the label of `queued-switch` in portfolio (`ui/forced-cut.json`). `ui/fronts/rcl/forced.css` is gone too: it had rules for the old step grid alone.
- **Two repairs of the check:** a section that grew by a part of a pixel moved the letters under it, and that counted for a state that is drawn. The same with a day of `month` that stood at half a pixel: red on GitHub alone, with a newer browser, so the cause is a reading of the numbers and was not made to happen here. And words of a list that scrolls under a solid sheet are not words on words.
- **One planted fault has another place:** no control in grv hangs on the line round a `button` at rest any more. The fault takes the rule for what is on and cannot be changed. There are ten, as before.

## Part 4: before and after

The last twelve: `bloom`, `handpan`, `harmony-pad`, `radar`, `scenes`, `sphere`, `sphere-swap`, `strip`, `touch-pad`, and with them `slider`, `pager` and `card`. So the 74 have moved, and `test_each_component_has_moved` in `ui/test_base.py` holds that: each markup of the library has a drawing in the base, and the four themes have no folder `markup/` and no folder `instruments/`.

### Which canvas costs most

Measured first, on main de13384a, at CPU 6x and 390 px: the time of one picture in ms, the middle one and the worst.

| | rcl | esc | portfolio |
|---|---|---|---|
| `sphere` | 1.9, 13 | 3.2, 6.6 | 2.8, 7.9 |
| `sphere-swap` | 4.8, 12.2 | 5.7, 10.6 | 5.3, 20.3 |
| `handpan` | a hit 15.3 | a hit 3.7 | 4.8, 31.9 |
| `touch-pad` | 1.3, 4.4 | none | 0.1, 3.2 |
| `radar` | 2.3 | not seen | 2.1, 2.8 |
| `strip` | 0.1, 3 | 0.9, 3 | 0.1, 5.7 |

The ball costs most, for it is the one that is drawn in each frame at rest. So:

- **The plain ball** is few paths and one picture for all its small points: no skin and no light.
- **The two pads and the handpan have no canvas.** CSS draws them, and a hit is one animation of the browser.
- **The radar, the bloom and the strip** draw when the app says so, and one time more when the look changes.

`ui/tests/swap.spec.ts`, a change of look at CPU 6x with the part in view, in ms, corrected, 200 are allowed: the ball rcl 124, esc 128, portfolio 134, grv 129; the two balls 130, 133, 137, 136; the radar 91, 108, 97, 108.

### How the base draws on a canvas

- **Who draws** stands in the CSS: `--ink: var(--a-ink-by)` in `draw/<part>.css`. `plain` is the base (`draw/<part>-ink.js`), `theme` the `draw.js` of the theme: `export const instruments = { radar: { frame(part, view, still, now, pen) { … } } }`. Markup that a theme drew by hand, in a `[data-cell]`, has no `--ink`, and there `wear()` alone counts, as in 0.4.0.
- **The inks are properties of the canvas itself** (`color`, `fill`, `stroke` and five more), made of the names `--a-...`. So the browser works out each mix of colours, and the script reads them when it draws.
- **A change is heard by a transition of 1 ms.** Another theme, another mode and a name that an app writes start one, also in a shadow root, and its start asks for one picture. Lost: to watch the attributes of the page, for that does not see a new sheet or a new value; and to ask in each frame, for at rest nothing runs.
- **The colour that is loud on a canvas** has names of its own, `--a-ink-loud` and `--a-ink-loud-edge`, for a canvas takes no picture as a colour. The orange of portfolio and grv is too pale alone on the light ground, so it has an edge of ink there.

### The pictures

`same-4.json` has all of it: 11 components, 624 pairs of pictures (`SLICE=4`), counted as for part 1: how many of a hundred pixels differ by more than 8 steps of 255, at rest, 358 px. In esc both sides stand on one flat ground. 0 pairs are equal to the last pixel. `scenes` has no pictures: what it shows is of the app.

| | rcl, light | esc | portfolio | grv | rcl, dense | esc | portfolio | grv |
|---|---|---|---|---|---|---|---|---|
| `bloom` | 98.9 | 84.5 | 97.4 | 100 | 98.9 | 84.5 | 97.4 | 100 |
| `card` | 53 | 90.9 | 57 | 99.5 | 62.2 | 91 | 65.3 | 99.6 |
| `handpan` | 78.9 | 94.4 | 85.6 | 98 | 78.6 | 94.4 | 85.7 | 98 |
| `harmony-pad` | 82.7 | 89.9 | 84.4 | 99.9 | 82.7 | 89.9 | 84.5 | 99.9 |
| `pager` | 99.8 | 17.5 | 93.3 | 99.8 | 99.8 | 15.9 | 94.6 | 99.8 |
| `radar` | 99.2 | 92.3 | 99.2 | 99.9 | 99.2 | 92.3 | 99.2 | 99.9 |
| `slider` | 99.4 | 46.5 | 96.1 | 98.5 | 99.5 | 46.1 | 96.2 | 98.4 |
| `sphere` | 96.5 | 40.6 | 95.1 | 97.9 | 96.5 | 40.5 | 95.3 | 97.9 |
| `sphere-swap` | 95.3 | 54.7 | 94.6 | 95.5 | 95.3 | 54.7 | 94.8 | 95.5 |
| `strip` | 98.4 | 84.6 | 97.6 | 99.7 | 98.4 | 84.6 | 97.6 | 99.7 |
| `touch-pad` | 19.5 | 94.5 | 26.2 | 99.8 | 19.4 | 94.5 | 26 | 99.8 |

The pictures: `4-<theme>-light.jpg` and `4-<theme>-dark-dense.jpg` on a phone, `4-<theme>-light-1024.jpg` and `4-<theme>-dark-1440.jpg`. What went away: `ornaments.md`.

**Differences in all four, each on purpose**

- **`sphere`, `sphere-swap`:** the ball is flat, with no light, no land and no ring. A point has the sign of its group and not only its colour. A name stands on a ground. The groups go on in a second row when they have no room; before, the row was cut at the edge.
- **`handpan`:** each field is a disc with an edge. A hit is a disc in the field that gets smaller and goes, a ring when the app played it. The octave is 14 px or larger.
- **`touch-pad`:** a line through each value and a point where they meet. Each number stands beside its name.
- **`harmony-pad`:** one frame with a cell for each note. A note of the chord has a bar at its edge. An arrow stands for the word "next".
- **`radar`:** thin rings, a short tail behind each dot, a mark is a ring and is full when it is on. **`bloom`:** each line has the ink; the one that is picked has the loud colour and is thicker. **`strip`:** a thin line with strokes; the bass is a ring.
- **`slider`:** the name and the value stand over the way, and the value goes under the name when it has no room. The value has the size of a value and not of a title. **`pager`:** a key at each side, the number between them. **`card`:** a box as high as its words, with one edge.
- **Dense is dense,** also in `slider`, `pager` and `card`.

**In one theme**

| Theme | What |
|---|---|
| rcl | No globe behind a card, a pager, a slider, a handpan and a pad. The notes of the strip are red and were black. The small fact of a card stands last and stood first |
| esc | No glass, no water and no wave. A card has the colour of a sheet. The names are upright and were italic |
| portfolio | No land and no cross. The words of a pad and of a harmony pad are as the app wrote them, and were in capitals. The keys of the pager have a thin sign, and had an orange arrow |
| grv | No dark window under a radar, a bloom, a pad, a pager and a strip. The voices have one ink, and had one colour each. Words are as the app wrote them |

### What the checks found

- **The octave on a field under a hand** had 4.4 to 1 in rcl and grv. It has the ink there now.
- **In `eightbit` two groups of a ball were cut at 390 px.** They go on in a second row, in each theme.
- **A name and its value lay on each other** in a slider of 158 px. The value goes under the name.
- **The way of the slider in esc** had 2.0 to 1 at the lowest value. It is stronger now.
- **A step of the chord on the strip** was too much like the other steps with no colour. It is longer and 2 px wide.
- **The old pictures were wrong first:** the script dressed one field of eight and one ball of two, the same trap as in part 3. `spread()` of `dump.py` knows them now.
- **The front check** took a line for a screen reader, in a box of one pixel, for a word that is cut. It leaves out such a box now, and only such a one.

**What the review found,** and it is repaired: with forced colours, and the page in the other mode than the system, the names on the pads could not be read. What changed while a part was not displayed was lost for its canvas. An update took `look/radar.js` away from an app that imports it: `take.py` leaves a file there now that draws nothing. The picture of the base stood on under a drawing of the app. A colour of a group alone was not seen on the ball.

**One planted fault of the check for forced colours has another place:** the arrow of the `pager` in portfolio was all that one saw of that key. The key of the base has an edge too, so it is seen without its arrow. The fault takes the ring of a mark of the `radar` now, which has nothing else. There are ten, as before.

**Known, and there before:** at 320 px a mark of the radar goes 2 px out of its tile on the board. The check says the same of main.

## Not seen

A real phone, Safari, Firefox, a screen reader. WebKit runs the tests in the nightly run. The ten themes from values alone are not on the board; the test of the app holds them.
