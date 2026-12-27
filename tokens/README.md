# tokens

One way to manage design values in every repo. The values stay in each repo (`design/tokens.json`); each brand stays different.

## Commands

| Command | What it does |
|---|---|
| `python3 tokens/extract.py design/theme.css --out design` | Writes a first `tokens.json` and `tokens-report.md`. Refuses to overwrite without `--force`. |
| `python3 tokens/extract.py --check design/tokens.json` | Validates the file (rules below). Exit 1 on an error. Run it before a build. |
| `python3 tokens/contrast.py design/tokens.json` | WCAG 2 ratio of each declared pair in light and dark. Exit 1 under 4.5. |
| `python3 tokens/showcase.py design/tokens.json --name Demo --out showcase.html` | One page for people: colours with contrast, fonts, spacing, radius, both themes. No script. |
| `node node_modules/toolkit/tokens/build.mjs design/tokens.json tokens.css` | CSS custom properties. Node 22, no dependency. |
| `node tools/tokens.mjs [design/tokens.json] [tokens.css]` | `check.mjs` copied into a repo. Exit 1 when the CSS is not what the token file gives, or when `$value` and its spelling differ. `--write` builds the CSS. |
| `node capture.mjs <dist> <out> <states.mjs>`, `--diff <a> <b>` | Proof that a change of styles changes nothing on screen (below). |

The Python tools need 3.11+ and nothing else.

## Adopt step 2: commit the built CSS

1. `python3 <toolkit>/guard/install.py <repo>` copies `tokens/check.mjs` to `tools/tokens.mjs` in a repo with `design/tokens.json` and a CSS that is built from it (write the scripts of step 2 first, or an empty `tokens.css`), and writes it into `.agent/guard.lock`: `verify.sh` fails on an edited copy, `install.py --check` and `drift/` on an old one. Do not copy it by hand.
2. `package.json`: `"tokens": "node tools/tokens.mjs --write"`; end `"test"` with `&& node tools/tokens.mjs`.
3. `npm run tokens` writes `tokens.css` beside the page, not under `design/` (deploy filters skip `design/**`).
4. Take the custom properties out of the old CSS and load `tokens.css` before it.
5. Add `tokens.css` to the service worker list (new cache name), the Android web folder list and every package list.
6. JS that reads a custom property: on an empty string keep the last value and draw nothing, with no error per frame.
7. A change of `tokens.json` alone starts no deploy: commit it with `tokens.css`. The check forces this.
8. Prove it: capture before and after, `--diff` says EQUAL; a `--mut` capture says DIFFERENT.

## The check

`check.mjs` holds the printer that `build.mjs` calls, so the two cannot disagree; a repo that runs its copy with `--write` has one version of both. It reads every set, also one that no target prints. It compares colours at 8 bits, dimensions and durations by number and unit, font lists name by name, and `$value.hex` with `$value.components`. A spelling it cannot read (a colour word, `hsl()`) fails. CRLF line ends in the CSS pass. It does not check tiers, names or contrast: `extract.py --check` and `contrast.py` do.

## The capture

The states file of an app (run `capture.mjs` from a folder with Playwright):

```js
export const ready = (page) => page.waitForSelector("#app");
export const states = {
  start: async () => {},
  playing: async (page, run) => { await page.click("#play"); await run(3600); },
  dark: async (page) => { await page.emulateMedia({ colorScheme: "dark" }); },
};
```

Each state is taken at 375×812 and 1280×800 (`export const widths` changes that): computed styles with pseudo-elements, canvas pixels, a full-page PNG. Time stands still until `run(ms)`; `Math.random` is seeded. `--mut ':root{--bg:#000001 !important}'` is the control: it must give DIFFERENT. The output folder must be empty. `VERIFY_CHROMIUM` names another browser.

**A state that fails** is named (`FAILED 375-playing: …`), the others are taken, and the exit code is 1. The same command again takes only what is not there, also after a run that was stopped. Until all is taken, `unfinished.json` stands in the folder: `--diff` then says DIFFERENT, and a run from another build, states file, `--mut` or browser is refused. A build that changes while the capture runs is an error at the end. A promise that a state leaves behind, such as a `waitForEvent` that nobody awaits, fails that state. After a repair of the states file, empty the folder. It does not see a change in a file that the states file imports, and a state that never ends is not stopped.

**It does not see:**
- inside an SVG that is a file (`img`, background, `object`): only the picture has it; text in an inline SVG is compared as styles, not measured;
- animations that run: a finite one is taken at its end, an endless one is cancelled; CSS time is not moved by `run`;
- states that the file does not list, hover and focus included;
- shadow DOM and frames; a WebGL canvas that does not keep its drawing buffer;
- what the service worker does (it is blocked), print, and audio itself.

## The subset of Design Tokens 2025.10 that we use

| `$type` | `$value` |
|---|---|
| `color` | `{"colorSpace": "srgb", "components": [r, g, b], "alpha": a, "hex": "#rrggbb"}` |
| `dimension` | `{"value": 16, "unit": "px"}` (`px` or `rem`) |
| `fontFamily` | list of names |
| `fontWeight` | number, 1 to 1000 |
| `duration` | `{"value": 8, "unit": "s"}` (`s` or `ms`) |
| `shadow` | `{"offsetX", "offsetY", "blur", "spread", "color", "inset"}` |
| `number` | plain number (opacity, line height) |
| `string` | **not in the format.** CSS text the format cannot say: `calc()`, `clamp()`, `min()`, `max()`, `em`, keywords. |

An alias is `"{tier.name}"` and resolves against the base set with the current set laid over it.

## The file

`sets` holds one token tree per set of overrides: the base set (all names, the values of `:root`), the other theme, and one for each other block of the CSS (media query, print, component selector). Each set is a tree of tiers. The container is ours; it is not a 2025.10 resolver document.

```json
{
  "$extensions": {"com.apcanario.toolkit": {
    "targets": [{"set": "light", "at": [], "selector": ":root"}],
    "pairs": [{"fg": "ink", "bg": "ground"}]
  }},
  "sets": {
    "light": {"primitive": {}, "semantic": {}, "component": {}},
    "dark":  {"primitive": {}}
  }
}
```

- **Tiers:** `primitive`, `semantic`, `component`. A component never points at a primitive. The CSS name is the leaf name (`primitive.ink` gives `--ink`), so a leaf name is unique across tiers.
- **Themes:** the other theme uses the same names as the base; it adds none.
- **Which set is the base:** the name says what the set holds. A dark-first CSS gives the base set `dark` and the override `light`; the file then has `"base": "dark"` (no key means `light`). The evidence, in this order: `color-scheme` on `:root`; a `prefers-color-scheme` or `data-theme` block of the page (what `:not()` names does not count); the luminance of the ground against the text. With none, the base set is `base`, and the report says why.
- **Files made before 0.19.0:** a dark-first one has a set `light` that holds the dark values. `--check` still passes (exit 0) and prints a `warning:` line on stderr. `extract.py --force` renames the sets (hand edits are lost; the built CSS is the same). Re-read a file only with the builder and `contrast.py` of 0.19.0 or later: older ones take `light` for the base.
- **Targets:** where each set prints, in cascade order. One set can print in two places (dark by media query and by `data-theme`).
- **Pairs:** text on ground, with optional `under` (the ground below a background that is not opaque) and `min` (default 4.5). The extractor copies them from `@pairs --fg/--bg` comment lines. It guesses none.
- **Spelling:** `$extensions.com.apcanario.toolkit.css` on a token keeps the source CSS text, and the builder prints it. Without it the builder writes `$value` its own way. When you edit `$value`, edit or delete the spelling in every set of that name; `--check` fails on a mismatch.

The extractor guesses no tier: all is `primitive`. The report proposes semantic names; a person accepts them.

## Audit limits

The report lists literal colours, `px`, `rem`, `s`, `ms`, font stacks, font weights and shadows that equal no token. It does not read `em`, `mm`, `pt`, `%`, named colours, or `@font-face` and `@page` blocks. Non-custom declarations such as `color-scheme` are not tokens: keep them in the repo's own CSS.

## The showcase page

`showcase.py` paints the page with the file's own ground, text and font. It guesses no pair: a ratio under a colour is that colour against the ground, and only a declared pair passes or fails. When the file does not say which colour is the ground, the page says so; `--ground` and `--text` choose one and the page says that too. `--fonts DIR` puts files named `Family Name@400.woff2` into the page; a font with no file is marked "not loaded". Type sizes, spacing and radius are found by token name (`text-…`, `fs-…`, `heading`; `pad`, `gap`, `sp-…`, `space-…`; `r`, `radius-…`); what the file does not name is not shown. Another program calls `render()` and `base_style()` and puts the parts in its own frame (the portfolio's `/systems/`). That page gives the sheet its own margin, left and right, with `--sx-margin` on any element around it (`--sx-margin: 32px`, or a `clamp()`); with no such property the margin is `clamp(16px, 3.2vw, 40px)`. The component gallery in `ui/` shows components; this page shows tokens.

## The builder trial (2026-12-22)

Input: the portfolio's `design/theme.css` (105 custom-property declarations in 31 blocks). Reproduce with `tokens/trial/run.sh <theme.css> <work folder>`.

| | Terrazzo 2.11.0 | Style Dictionary 5.8.1 |
|---|---|---|
| Equal by value, no spelling hook | yes | yes |
| Strict (order and spaces only), no spelling hook | 37 differences | 37 differences |
| Strict, with the spelling hook | equal | equal |
| Same cascade order of blocks | yes | yes |
| Lines of config (not blank, not comment) | 36 (`trial/terrazzo.config.mjs`) | 32 (`build.mjs`) |
| Node: declared | none | `>=22` |
| Node: tried | 22, 20 equal; 18 fails | 22, 20, 18 equal |

The 37 differences are spelling only: hex case, quotes in font lists, the leading zero of `.5`.

Terrazzo also: refuses a name that only an override defines (needs a placeholder in the base); merges an override into the base token, `$extensions` included; drops a token with no type or an unknown type without an error.

**Choice then: Style Dictionary 5.** Same equality, less config, no workaround.

**Since 0.23.0** `build.mjs` prints with `check.mjs` and has no dependency: the check in a repo must run with Node alone and agree with the build. The output is the same; `check.test.mjs` compares it with the old builder (`fixtures/oracle/`). The one difference: a set with no token now prints nothing (it printed `undefined`).
