# tokens

One way to manage design values in every repo. The values stay in each repo (`design/tokens.json`); each brand stays different.

## Commands

| Command | What it does |
|---|---|
| `python3 tokens/extract.py design/theme.css --out design` | Writes a first `tokens.json` and `tokens-report.md`. Refuses to overwrite without `--force`. |
| `python3 tokens/extract.py --check design/tokens.json` | Validates the file (rules below). Exit 1 on an error. Run it before a build. |
| `python3 tokens/contrast.py design/tokens.json` | WCAG 2 ratio of each declared pair in light and dark. Exit 1 under 4.5. |
| `node node_modules/toolkit/tokens/build.mjs design/tokens.json design/tokens.css` | CSS custom properties, with Style Dictionary 5. Node 22; add `style-dictionary@5.8.1` to the repo's `devDependencies`. |

The Python tools need 3.11+ and nothing else.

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

An alias is `"{tier.name}"` and resolves against the light set with the current set laid over it.

## The file

`sets` holds one token tree per set of overrides: `light` (all names), `dark`, and one for each other block of the CSS (media query, print, component selector). Each set is a tree of tiers. The container is ours; it is not a 2025.10 resolver document.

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
- **Themes:** `dark` uses the same names as `light`; it adds none.
- **Targets:** where each set prints, in cascade order. One set can print in two places (dark by media query and by `data-theme`).
- **Pairs:** text on ground, with optional `under` (the ground below a background that is not opaque) and `min` (default 4.5). The extractor copies them from `@pairs --fg/--bg` comment lines. It guesses none.
- **Spelling:** `$extensions.com.apcanario.toolkit.css` on a token keeps the source CSS text, and the builder prints it. Without it the builder writes `$value` its own way. When you edit `$value`, edit or delete the spelling in every set of that name; `--check` fails on a mismatch.

The extractor guesses no tier: all is `primitive`. The report proposes semantic names; a person accepts them.

## Audit limits

The report lists literal colours, `px`, `rem`, `s`, `ms`, font stacks, font weights and shadows that equal no token. It does not read `em`, `mm`, `pt`, `%`, named colours, or `@font-face` and `@page` blocks. Non-custom declarations such as `color-scheme` are not tokens: keep them in the repo's own CSS.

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

**Choice: Style Dictionary 5.** Same equality, less config, no workaround.
