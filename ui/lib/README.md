# ui/lib, ui/fronts and the switchboard

One library that knows what a part does, one folder per app that knows how it looks, one page that shows both. The plan: `docs/plans/2026-12-22-ui-library.md`. Built in step S1: button, sheet, slider; esc and ram.

```
python3 ui/gallery/board_build.py --one-file              # ui/gallery/out/switchboard.html, no request
cd ui && npx playwright test swap lib                     # UI_WEBKIT=1: in WebKit too
```

**Use a part.** `import './slider.js'; import { mount } from './core.js'; mount(document);` and write the markup with `data-part` and `data-el`: `parts/<part>.html` is the bare markup, `parts/<part>.json` the contract. `mount()` gives back `stop()`; a second mount of one root throws.

**Add a front end.** Make `ui/fronts/<app>/`: `components.css`, `markup/<part>.html`, `design/tokens.json`, `roles.json`, `app.toml`, `fonts/` with the licences. The board finds the folder.
- Put the tokens on `:host`, and the other mode on `:host([data-mode="…"])`. Put the text base (font, colour) on the app's own ground class, not on `:host`: the frame resets each cell.
- In the markup, an element with `data-el` is a place: the live element takes its classes and moves there. An element with no `data-el` is decoration and has no words. A `dialog` is a child of the cell itself.
- `@font-face` and `@property` go to the document: a font family has the name of the front end (`esc/Inter`), and two front ends cannot register one property.
- Motion that shows a state is a transition, not an animation: a swap stamps new markup, and an animation would run again.
