# TK-66: what the base lacked for a breath and sound app

Four things that an app needs before its parts can take the base. None is a new component: each is an element, an attribute or a state of one that was there.

## What there was

| Asked for | What main had (5a088ac) | What came |
|---|---|---|
| a row of the settings that shows its value | `row` with a name and `meta`, a small quiet time or count; one that acts | `data-el="value"` in the button of the row, in the ink of the row; a sign after it when the button has `aria-haspopup`; a ground while it is open (`aria-expanded`) |
| a level in the ring | `breath-ring` with `--at`, the breath itself; no amount | `data-el="level"`, a meter that stands still behind the ring; `level` in what `follow()` reads |
| a plate as the hit of a field | the field is a round button, so the plate was the target already. The hit was drawn as a ring in it that gets smaller | `data-hit-as="plate"` on `handpan`: the plate itself is lit to its edge and goes back |
| many of many with a picture | `choice` with `data-many` had words alone; `tiles` has pictures, but it opens a panel | `data-el="picture"` and `data-el="name"` in an item: equal cells, a tick on the picture |

## Decisions

- **The level is not a line across the ring.** It would go through the word in the middle. The ground up to the level is quiet, and the edge of the ring says the level in the loud colour.
- **The level does not breathe.** A half that grows and shrinks is no half that one can read.
- **How the app of the row draws them was not looked at:** this repo cannot read it. The words of the row were the source.
- **The examples show them,** `row.settings.html`, `breath-ring.level.html`, `handpan.plate.html` and `choice.pictures.html`. The tiles of the board keep their markup, so no picture of them changes.
- **The looks that draw by hand on the board** have no drawing for the four there. An app of a theme with a `values.css` gets them from the base.

## Pictures

`node docs/plans/tk-66/pictures.mjs` makes them from the committed files: `before-after.jpg`, `390.jpg` and `1440.jpg`, four themes in light and dark. It is red when something goes out of the page. That words have 4.5:1 and the line of the level 3:1 is held by `ui/tests/lib-row.spec.ts`, `lib-choice.spec.ts`, `lib-breath-ring.spec.ts` and `lib-handpan.spec.ts`, in the 14 themes of the base.
