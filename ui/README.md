# ui

One shared set of components with structure and behaviour and no look. A component reads tokens only; a design system is a token file. Built in step G6.

## Adopt one component

1. Copy `kit.css`, `kit.js` and `tokens/base.css` of one toolkit tag into the app, for example into `kit/`.
2. Write the app's token file: the 14 `--ks-` values, then only those of the 93 `--k-` names that differ. Start from `tokens/plain.css`. For rdr, ram and esc copy `tokens/<app>.css` as it is.
   ```html
   <link rel="stylesheet" href="kit/kit.css"><link rel="stylesheet" href="kit/base.css"><link rel="stylesheet" href="kit/tokens.css">
   <script type="module" src="kit/kit.js"></script>
   ```
3. **Move the app's reset into the layer.** `*{margin:0;padding:0}` or `button{border:0}` outside a layer beats the kit and removes its padding and border:
   ```css
   @layer kit.reset { * { margin: 0; padding: 0 } button { border: 0 } }
   ```
   A bare rule such as `button { color: … }` beats the kit too: limit it to the app's own classes. Or move that rule into `@layer kit.reset` too: it still styles the old elements and loses to the kit on a `k-` element.
   The kit never paints the page. The app does: `body { background: var(--ks-bg); color: var(--ks-fg); font-family: var(--ks-font-text) }`.
4. Write the markup; take it from `gallery/parts/`. `{p}` and `{accent}` in a part are filled by `build.py`; the filled markup is in `tests/fixtures/`. The kit adds roles, keys and state.
   ```html
   <div class="k-choice" aria-label="Pace">
     <button class="k-chip" type="button" value="slow" aria-checked="true">Slow</button>
     <button class="k-chip" type="button" value="fast">Fast</button>
   </div>
   ```
5. Listen for the change, not for the click:
   ```js
   pace.addEventListener('k-change', e => setPace(e.detail.value)); // preventDefault() leaves the state to the app
   ```
6. In the app's checks: `node <toolkit>/ui/check.mjs --copy kit` (the copy is unchanged) and `--tokens kit/tokens.css` (no missing name, no extra name, no value of the wrong kind).

The app's own CSS outside the layers always wins, with no `!important`. An app that has its own `@layer` decides by the order of declaration: a layer named before the kit's layers loses to them, a layer named after them wins. Say it in one line at the top, for example `@layer kit.reset, kit.tokens, kit.components, app;`. Nothing in the kit draws on a canvas or handles a touch on it.

To make a whole token file from a short direction: `design/new-system.py` (design/README.md, 1a).

## The ten components

| Component | Markup | The kit adds | `k-change` detail |
|---|---|---|---|
| Button | `.k-button`, `.k-primary` | class only | |
| Card | `.k-card` on a div, link or button | class only; `aria-pressed="true"` is the selected look | |
| Sheet | `dialog.k-sheet`; `data-k-open="<id>"` on the opener, `data-k-close` inside | name from its heading, focus kept inside, scrim tap; an app refuses a close in `cancel` | |
| Choice | `.k-choice` > `.k-chip`; `.k-seg` for segmented; `data-k-many` for many | radio group or pressed buttons, arrow keys | `value`, `on`, `item` |
| Tab bar | `.k-tabs` > `.k-tab` with `aria-controls` | tab roles, arrow keys, shows the panel. Buttons only: a bar of links between pages gets tab roles and loses its tab stops; keep such a bar as the app's own nav. One tab is always selected and the other panels are hidden; an app that shows two panels at once leaves `aria-controls` off and shows its panels itself | `value`, `on`, `item` |
| List row | `.k-row` on an li, link or button | class only | |
| Disclosure | `details.k-more` > `summary`, `.k-more-body` | class only | |
| Pager | `.k-pager` with `data-k-at`, `data-k-count`; buttons `.k-button` with `data-k-step`; `output` | end states | `at` |
| Slider | `.k-slider` > `label`, `input type="range"`, `output` | fill, words for a screen reader | use `input` |
| Text field | `.k-field` on an input or textarea | class only | |

- `data-k-text="{at} of {count}"` or `"{value} %"` lets the kit write the output. The output must hold some text from the start: the kit changes its characters and makes no node. The output holds plain text only. Without it the app writes the words.
- `{count}` needs `data-k-count`. A pager without it has no last page, and leaves a text that asks for `{count}` to the app.
- The value of a range set in code sends no event: call `sync(group)` from `kit.js`, with the component and not a part of it. The kit sees a new `min` or `max` and a form reset by itself.
- The kit shows and hides a tab panel with the `hidden` attribute, and an app may hide any component with it. An app rule that sets `display` on that element beats `hidden`. Put this line in the app's CSS, outside the layers: `[hidden] { display: none !important }`.
- An app may draw again inside its `k-change` listener: what it drew is then the state. The kit gives the focus back to the item with the same value when the group element stays, or when the new group or pager has the same `id` as the old one. Give each group that the app draws again an `id`. A redraw after the listener (a timer, a frame) is not seen: the app sets the focus.
- `stopPropagation()` on a click or a key before it reaches the document stops the kit there. A `k-` class added later to an element that is already in the page is not seen: call `sync(group)`. Load `kit.js` once: two copies act twice.
- One element with its own colour: class `k-accent` and `style="--k-accent: …"`. All names are worked out again from it there.

## Tokens

`contract.json` is the list: 93 `--k-` names in ten groups, each with its kind, 14 semantic `--ks-` names, and `--k-accent`. `tokens/base.css` fills the 93 from the 14. Every block of a token file that sets a `--k-` name also names `.k-accent`; the check says so when it does not.

A kind says what a value may be. A ground may be a gradient; a colour may not, because the kit draws lines and borders with it. So `--ks-bg` and `--ks-surface` take gradients, and `--ks-accent`, `--ks-line`, `--ks-fg`, `--ks-muted`, `--ks-on-accent` and `--ks-danger` take plain colours. A size needs its unit (`0px`, not `0`).

`tokens/rdr.css`, `ram.css` and `esc.css` hold real looks. Each value names its source line, or says `derived`. Their `@gap` lines say what tokens cannot reach; the gallery shows them at the foot of each page.

## Check, gallery, tests

| Command | What it does |
|---|---|
| `node ui/check.mjs` | Names missing or extra; a value of the wrong kind; a colour, font, size, radius, shadow or time literal in `kit.css` or `kit.js`; a node made by the script. One literal is allowed: the 16 px floor of the text field |
| `python3 ui/gallery/build.py` | Writes `gallery/*.html` and `tests/fixtures/`; `--check` fails when they are not current. Needs Python 3.11 |
| `cd ui && npx playwright test` | Keys, roles, names, states, reduced motion |
| `cd ui && npx playwright test -c gallery.config.ts` | The rule pack of `verify/` on every gallery page |
| `node ui/gallery/shots.mjs` | Pictures in `gallery/shots/` |

To see the gallery: `python3 -m http.server -d ui`, then open `/gallery/`.

Limits of the check: it reads text and is not a parser. In `kit.css` it lets structure through: the numbers 0, 1, 2 and 100 %, so `calc(var(--k-hit) * 2)` passes. In `kit.js` it does not see a name that is put together (`el['app' + 'end']`), a style reached through a renamed variable, a class name, or a font that is not on its short list. A review still reads the kit. In a token file it checks the kind, not the sense: `rgb(banana)` and a font name with a typing error pass.

Limits of the kit: it acts on `click`, which a browser makes for the first finger only; an app that needs a tap from a second finger at the same time keeps its own handler. Tests run in Chromium only. Right to left: the arrow keys and the slider follow the direction of the page. Without `@starting-style` and `overlay` (Chromium before 117) a sheet opens with no motion; before 122 it has no scrim.
