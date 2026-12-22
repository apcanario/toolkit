# ui/lib, ui/fronts and the switchboard

One library that knows what a part does, one folder per app that knows how it looks, one page that shows both. The plan: `docs/plans/2026-12-22-ui-library.md`. Twelve parts (steps S1, S3, S4), eight looks: esc, ram, academy, portfolio, rdr, rlx, rstr and wado.

```
python3 ui/gallery/front_tokens.py                        # the tokens of each look, from its app
python3 ui/gallery/board_build.py --one-file              # ui/gallery/out/switchboard.html, no request
cd ui && npx playwright test swap lib                     # UI_WEBKIT=1: in WebKit too
cd ui && npx playwright test swap.spec -g "CPU 6x" --workers 1   # the time of a swap: alone, or the other tests are in the number
```

| Part | The library does | State is in |
|---|---|---|
| button | turns `aria-pressed`, when the app wrote it | `aria-pressed` |
| choice | one of many (radios, one tab stop, arrows choose) or many (`data-many`) | `aria-checked`, `aria-pressed` |
| switch | role, a tap turns it | `aria-checked` |
| slider | `--at` for the fill, the words | the native range |
| tabs | roles, arrows, shows the panel | `aria-selected`, `hidden` |
| sheet | opens, names, holds the focus and gives it back | native `dialog` |
| disclosure | `partchange` before it opens | native `details` |
| pager | counts, words, an end that keeps the focus | `data-at` |
| field | ties label, hint and error; shows the error when the person leaves the field | the browser's validity |
| toast | live region, one at a time, a time that stops on focus | native popover |
| card, row | no code: a contract file only | |

**Use a part.** `import './slider.js'; import { mount } from './core.js'; mount(document);` and write the markup with `data-part` and `data-el`: `parts/<part>.html` is the bare markup, `parts/<part>.json` the contract. `mount()` gives back `stop()`; a second mount of one root throws.

**Listen.** `el.addEventListener('partchange', e => …)` comes before the change; `preventDefault()` keeps the state as it is. The `detail` of each part is in its contract.

**An app that draws the state itself** (Preact, React) puts `data-controlled` on the part. The library then writes nothing in it, no role and no `tabindex` either: it sends `partchange` and moves the focus. `controlled` in the contract says what the app writes.

**The tokens of a front end come from its app.** `design/app.tokens.json` is the app's file byte for byte; `design/gallery.json` says from which commit, and holds what the gallery adds (each with its reason) and the mode that the app does not have; `design/tokens.json` is made from the two, and `design/tokens.css` is the same printed as custom properties, for a site that has no Node. `python3 ui/gallery/front_tokens.py` writes both; the board does not build when one of the four files does not agree. `python3 ui/gallery/front_tokens.py --app esc <clone of esc>` names each token that is different in the app now, and `--take` takes the new file.

**Add a front end.** Make `ui/fronts/<app>/`: `components.css`, `markup/<part>.html`, `design/tokens.json` (as above, or written by hand for a look with no app), `roles.json`, `app.toml`, `fonts/` with the licences. The board finds the folder.
- Put the tokens on `:host`, and the other mode on `:host([data-mode="…"])`. Put the text base (font, colour) on the app's own ground class, not on `:host`: the frame resets each cell.
- In the markup, an element with `data-el` is a place: the live element takes its classes and moves there. An element with no `data-el` is decoration and has no words. A `dialog` and the region of a toast (`data-el="toast"`) are children of the cell itself.
- A note of a toast gets `display` on `:popover-open` only, and stays clear of `--foot`: what the page keeps free at its foot.
- The board has tiles from 158 by 174 px to 595 by 280 px. A look fills its tile; a control keeps its size. Make the ground of the tile a size container: words take their size from it (`cqw`, `cqh`), and a wide or a high tile can show more. What an app does not have is drawn from its own rules and named in `app.toml`.
- The mode: an app with both modes has `"other": {"$set": "<its set>"}` in `gallery.json`, so its second mode is not copied by hand. An app with no token file has its CSS as `source.file`, and each literal of it in `add`.
- A class on a place is all that reaches a live element: a `style` or another attribute does not. A drawing that goes out of a control needs a box of its own that cuts it.
- Classes: not `.cap`, which is the caption of the page in the board tests. A size in `cqw` or `cqh` on the container itself is measured on what is outside it: put it on a child.
- The tile answers an open note with `[data-el="toast"]:has(:popover-open) ~ .tile`. A test asks each look for it.
- `@font-face` and `@property` go to the document: a font family has the name of the front end (`esc/Inter`), and two front ends cannot register one property.
- Motion that shows a state is a transition, not an animation: a swap stamps new markup, and an animation would run again.
