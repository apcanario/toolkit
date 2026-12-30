# AR-30: a theme can be wild with the one markup

The one markup never was the reason that the themes became tame. Three rules of `docs/plans/ar-21/README.md` were: two ornaments for each component, a drawing of its own for the instruments alone, and a check that was red for each size. This row replaces them.

| The rule of AR-21 | Since AR-30 |
|---|---|
| An ornament is `::before` or `::after` | Each component has one place for art more, `[data-art]`. A theme asks for it with `--a-art` |
| `draw.js` is for the instruments | It draws in that place, in any component |
| The check of the layout is red for a size, a place, a space or an arrangement | `ui/theme_check.py` is red for reach, the order of reading and words that are cut, and says so in words. The front check measures reach, contrast and cut words on the page, with the limits that it had |

How a person uses it: `ui/docs/pages/make-a-look.md`, "A wild theme, with no markup". The rules for us: `ui/lib/README.md`, "The base".

## The proof

A fresh agent got the public documentation, and nothing else of this repo. It made the theme `signal`, the scale of a receiver: a sheet with a dial that turns behind its title and a needle that stands still, letters up to 144 px, a ring of marks round a key, and a main button over the full width. `signal/` has its four files; `wild.py` puts them on the starter.

- **No markup changed:** `index.html`, `app.css` and `app.js` of `ui/example/` are the same bytes with it.
- **The checks:** `theme_check.py` and `front-check.mjs` find 0 faults.
- **Pictures** at 390, 1024 and 1440 px, by day and by night: `sheet.jpg`, `dialog.jpg`, `page.jpg`, `app.jpg`.

What it found, and what became of it:

| Found | Now |
|---|---|
| The new rules stood in `lib.css`, and the front check allows no drawing there | They stand in `ui/lib/art.css`, in a layer of the base. The check is as it was |
| `--a-art: sheet` covered the window of the large picture too | That window gets no art |
| `grid-area` on the art did nothing | It works |
| The page did not say: all rules weigh the same, a name of your own needs `--a-`, `cqi` and not `vw`, where a high button is too much, which `::before` is free | It says so |
| A theme of the starter with nothing but names has 7 faults | In the backlog, and the page names the five components |

## Ways that lost

- **The code for art in `core.js`.** Each app and each page of the documentation paid for it, and two pages came over their limits. It is `ui/lib/art.js` now, which comes when a theme asks. Beside it stood a rule in the sheet of each theme of the board, and then in no list of its pieces: `based()` in `ui/gallery/board_build.py` has it again, and `less_art()` takes it out for a page whose fixed sheet has it.
- **An element for art in the markup.** Each page that is there would have to copy it, and most themes leave it empty.
- **The place in a shadow root.** A button and a dialog can have none.
- **The place as a neighbour of the component.** Then it does not move with the component and is not cut at its edge.
- **The art outside the layer,** with the weight of the base. It would take `position: absolute` from a tooltip, and from an app the width that it gives to a button.

## Nothing else moved

`same.mjs` takes a picture of all components that the base draws, and of five that open, in the 14 themes, at 390 and 1440 px, large by day and dense by night, before and after, with no tolerance. With the third word it does so for a page with the markup of 0.6.0. The numbers are in the changelog.

## Not seen

Safari, Firefox, a real phone, a screen reader. The front check of the wild theme ran in Chromium.
