# AR-29: the character of rcl, esc, portfolio and grv comes back

AR-22 gave the four looks one markup and took their ornaments away. Beside each other they were plainer, and more like each other. Here each gets three things back, in its `theme.css` alone: the size of its titles, its main key, and one ornament. No markup, no class and no script.

| Look | Title | Main key | The one ornament |
|---|---|---|---|
| rcl | thin and large: a card 34 px, a value 60 px | an ink slab; what is on has the red point and no full ground | the globe of points with its ring and one red body: beside a card, at the end of a sheet, under a handpan and a pad, small beside the number of a pager |
| esc | large, narrow serif; small names in italic | the green pill, in a sheet over the full line | the round dial of raised porcelain: round a number, under a handpan and a radar. A ball of glass with water, and waves behind a slider |
| portfolio | heavy capitals, up to 96 px in a sheet | the wide orange plate: words at one end, an arrow at the other, up to 64 px high | the land in contour lines, with an orange cross: beside a card and a slider, under a pad, a handpan and a ball. Rings like it round a radar |
| grv | heavy | orange with four lamps where one plays, violet in a form and in a sheet | the dark window with a sequencer: in a card, over a slider, round the number of a pager; a radar, a bloom, a strip and a pad stand in one. A ball of steel with ticks |

The large components have the ornament. The small ones speak by an edge, a sign and a letter: plus and minus in rcl and portfolio, the thread of the steps in rcl, the lamps on the fields of a handpan in grv.

## How

- **A picture is a mask,** so its ink is that of the theme, by day and by night. Only the notes in the window of grv are a picture with its two colours, which are the same in both modes.
- **CSS alone, also under a canvas.** The ball of a sphere and the disc of a radar lie under the canvas of the base. `--sphere-grip` (2.2 times the radius) and `--sphere-in` (how much of a ball is there, on the way between two) come from `sphere.js`.
- **A main key is large where it stands alone on the page or in a sheet.** In a component, or after another key, it is as high as those beside it.
- **Three names more in the base, for each theme:** `--a-art-1`, `--a-art-2` and `--a-art-room`. The base draws nothing with them. `ui/test_base.py` wants each name of a theme to be there, so a picture of a theme had no place for its name.

## What did not come back

- **What the canvases draw** in `radar`, `bloom` and `strip`: the trails of points of rcl, the uneven rings of portfolio, a colour for each voice in grv. That needs a `draw.js`, and the board has no place for one yet (`docs/NEXT.md`). In rcl and portfolio these three are still near each other.
- **What the pictures before said of the content:** the day, the week and the year in `tabs`, the levels over a `choice`, the place in a `pager`. They are data, and the one markup has none.
- **The small tile of the board** (158 px) has no globe, no land and no window in a pager: there is no room beside the words. A card narrower than about 290 px has no globe and no land either, for a cut piece of one says nothing.

## The proof

- **With the names covered:** a fresh agent got four pictures before and four now, in another order. It matched 4 of 4, each with 98 of 100, and named the form that it knew each by. Colour was to be seen, so it is no proof of form alone.
- **Speed:** a change of look at CPU 6x with the ball in view: rcl 99, esc 106, portfolio 101, grv 101 ms, corrected, on GitHub; 200 are allowed. Measured with all four, not after each look.

The pictures, each before AR-22, after it and now: `<look>-<light|dark>-390.jpg`, `-1440.jpg`, `-390-small.jpg` (keys and rows), and the open sheet and note now: `open-light.jpg`, `open-dark.jpg` (before: `../ar-22/2-open-before.jpg`). `pictures.mjs` makes them.
