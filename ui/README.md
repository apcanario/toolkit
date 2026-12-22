# ui

One shared set of components with structure and behaviour and no look. A component reads tokens only; a design system is a token file. Built in step G6.

## Adopt one component

1. Copy `kit.css`, `kit.js` and `tokens/base.css` of one toolkit tag into the app, for example into `kit/`.
2. Write the app's token file: the 14 `--ks-` values, then only those of the 90 `--k-` names that differ. Start from `tokens/plain.css`.
   ```html
   <link rel="stylesheet" href="kit/kit.css"><link rel="stylesheet" href="kit/base.css"><link rel="stylesheet" href="kit/tokens.css">
   <script type="module" src="kit/kit.js"></script>
   ```
3. **Move the app's reset into the layer.** `*{margin:0;padding:0}` or `button{border:0}` outside a layer beats the kit and removes its padding and border:
   ```css
   @layer kit.reset { * { margin: 0; padding: 0 } button { border: 0 } }
   ```
   A bare rule such as `button { color: … }` beats the kit too: limit it to the app's own classes.
4. Write the markup; take it from `gallery/parts/`. The kit adds roles, keys and state.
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
6. In the app's checks: `node <toolkit>/ui/check.mjs --copy kit` (the copy is unchanged) and `--tokens kit/tokens.css` (no missing and no extra name).

The app's own CSS outside the layers always wins, with no `!important`. Nothing in the kit draws on a canvas or handles a touch on it.

## The ten components

| Component | Markup | The kit adds | `k-change` detail |
|---|---|---|---|
| Button | `.k-button`, `.k-primary` | class only | |
| Card | `.k-card` on a div, link or button | class only; `aria-pressed="true"` is the selected look | |
| Sheet | `dialog.k-sheet`; `data-k-open="<id>"` on the opener, `data-k-close` inside | name from its heading, focus kept inside, scrim tap | |
| Choice | `.k-choice` > `.k-chip`; `.k-seg` for segmented; `data-k-many` for many | radio group or pressed buttons, arrow keys | `value`, `on`, `item` |
| Tab bar | `.k-tabs` > `.k-tab` with `aria-controls` | tab roles, arrow keys, shows the panel | `value`, `on`, `item` |
| List row | `.k-row` on an li, link or button | class only | |
| Disclosure | `details.k-more` > `summary`, `.k-more-body` | class only | |
| Pager | `.k-pager` with `data-k-at`, `data-k-count`; buttons `.k-button` with `data-k-step`; `output` | end states | `at` |
| Slider | `.k-slider` > `label`, `input type="range"`, `output` | fill, words for a screen reader | use `input` |
| Text field | `.k-field` on an input or textarea | class only | |

- `data-k-text="{at} of {count}"` or `"{value} %"` lets the kit write the output. The output must hold some text from the start: the kit changes its characters and makes no node. Without it the app writes the words.
- The value of a range set in code sends no event: call `sync(element)` from `kit.js`.
- One element with its own colour: class `k-accent` and `style="--k-accent: …"`. All names are worked out again from it there.

## Tokens

`contract.json` is the list: 90 `--k-` names in ten groups, 14 semantic `--ks-` names, and `--k-accent`. `tokens/base.css` fills the 90 from the 14. Every block of a token file that sets a `--k-` name also names `.k-accent`; the check says so when it does not.

`tokens/rdr.css`, `ram.css` and `esc.css` hold real looks. Each value names its source line, or says `derived`. Their `@gap` lines say what tokens cannot reach; the gallery shows them at the foot of each page.

## Check, gallery, tests

| Command | What it does |
|---|---|
| `node ui/check.mjs` | Names missing or extra; a colour, font, size, radius, shadow or time literal in `kit.css` or `kit.js`; a node made by the script. One literal is allowed: the 16 px floor of the text field |
| `python3 ui/gallery/build.py` | Writes `gallery/*.html` and `tests/fixtures/`; `--check` fails when they are not current. Needs Python 3.11 |
| `cd ui && npx playwright test` | Keys, roles, names, states, reduced motion |
| `cd ui && npx playwright test -c gallery.config.ts` | The rule pack of `verify/` on every gallery page |
| `node ui/gallery/shots.mjs` | Pictures in `gallery/shots/` |

To see the gallery: `python3 -m http.server -d ui`, then open `/gallery/`.

Limits: the kit acts on `click`, which a browser makes for the first finger only; an app that needs a tap from a second finger at the same time keeps its own handler. Tests run in Chromium only. Without `@starting-style` and `overlay` (Chromium before 117) a sheet opens with no motion; before 122 it has no scrim.
