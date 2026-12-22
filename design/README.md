# design

Three visual directions, one letter as the answer, and then machine checks that hold the look. Built in step P9.

## 1. Draw three directions
`python3 <toolkit>/design/directions.py <folder>` (Python 3.11+, Node 22, `npm ci`). Example: `fixtures/tern/`, an invented ferry timetable.

| In the folder | What it holds |
|---|---|
| `directions.toml` | `product`, `about`, three `screens`; `[A]`, `[B]`, `[C]` with `name`, `idea`, `fonts` (family, weight, woff2 file), `roles`, `rules`, `never`. C is the usual: `control = true` |
| `screens/<name>.html` | real content in kit markup: `<!-- title: … -->`, then `<!-- block: name -->` parts. `data-as="k-row"` is a look that a direction may change |
| `<A\|B\|C>/tokens.json` | the look (below) |
| `<A\|B\|C>/<name>.html` | optional: the order and the wrappers of the blocks. `{{boats}}`, or `{{boats k-card d-tile}}` to dress `data-as` in another way. Each block once, no words of its own. No file: the order of the content |
| `<A\|B\|C>/layout.css` | optional: a few rules on `d-` classes. Tokens, `fr`, `%` and screen shares only |

It writes `out/`: `A.png`, `B.png`, `C.png` (three screens, light, then dark), `overview.png`, `live.html` (one file with the live screens; publish it as an artifact page) and `report.json`. The rule pack of `verify/` runs on all 18 pages at 390 px. **A direction that fails is not shown**: the overview and the text say so, exit 1. What was not measured is counted in the pictures and listed in the text.

**The token file** (step G7 writes it): the format of `tokens/README.md`, with sets `light`, `dark`, `kit` and exactly the four `targets` of `fixtures/tern/A/tokens.json`.
- `light.primitive`: named colours and fonts. `light.semantic`: the 14 `--ks-` names of `ui/contract.json`, the 24 `--d-` names of `contract.json` (four type roles, three spaces, the gutter), and any name of its own.
- `dark`: only what changes; `ks-` names that point at a changed primitive need no entry. `kit.component`: the `--k-` names that differ; never an alias to a primitive.
- `pairs`: at least fg and muted on bg and on surface, and on-accent on accent. They are measured in both themes.

## 2. Lock the winner
`python3 <toolkit>/design/lock.py <folder>/out B --repo <product>` writes under `design/`: `tokens.json`, `tokens.css`, `layout.css`, `fonts.css` with `fonts/`, `DESIGN.md` (reasons and rules, no value; format google-labs-code/design.md, alpha), `approved/` (three live pages, six pictures) and the two `screens.*.mjs` files. Fill in each TODO.

## 3. Checks in the product
`devDependencies`: `toolkit` (tag), `@playwright/test` 1.66.1, `style-dictionary` 5.8.1, `stylelint` 18.2.0, `stylelint-declaration-strict-value` 1.13.0.

| `python3 node_modules/toolkit/design/check.py …` | Fails on |
|---|---|
| `lint` | a bad token file or contrast; a stale `tokens.css`; a changed kit copy; a value in CSS that is not a token (colour, type, space, radius, shadow); a colour in a string of JS or TS |
| `screens` | a screen that is not its picture in `design/approved/` |

`.agent/gate.toml` (a repo that has smoke parts already calls `check.py` from its own smoke command):
```toml
[smoke]
command = "python3 node_modules/toolkit/design/check.py"
parts_env = "DESIGN_PART"
parts = ["lint", "screens"]
[smoke.map]
"src/**" = ["lint", "screens"]
"design/**" = ["lint", "screens"]
```
Put `package-lock.json` in `gate.force`. `.agent/profile.toml`: `[design]` with `source = ["src"]` and `kit = "src/kit"` (the folder of the kit's copy). A repo with no `gate.toml`: `[commands] check = "python3 node_modules/toolkit/design/check.py lint && python3 node_modules/toolkit/design/check.py screens"`.

A CSS exception: `/* stylelint-disable-next-line <rule> -- <reason> */`. A colour in code: `design/literals-allow.json`, `[{"file", "value", "reason"}]`; an entry with no reason or no match fails.

**Pictures come from GitHub Actions only.** Elsewhere `screens` skips and says NOT COMPARED, and `-u` is refused. Copy `design-baselines.yml` to `.github/workflows/`. For the first pictures and for each wanted change: push, start the workflow (or set the label `new-baselines`), take the artifact `approved`, look at it, commit it to `design/approved/`. The pull request then shows old and new. **A pull request that changes `design/approved/` waits for Pedro's yes**: no check can prove that a person looked, and an agent can start the workflow itself or set `GITHUB_ACTIONS` by hand. A cloud session can only take the artifact when its network allows GitHub's artifact host (`*.blob.core.windows.net`); this one did not, so a person or the laptop does it. When a screen of the app exists, change its path in `screens.spec.mjs`.

**The runner**: `design-baselines.yml` and the job that compares must have the same `runs-on`. Both are pinned to `ubuntu-26.04` (what `ubuntu-latest` was on 22 December 2026), with the guard's `gate.yml`; move both or none. The fonts of the system belong to the runner, so a look with `system-ui` (C here) changes when the pin moves to a new image; a look with its own fonts is steadier. All screens red and no change in `src/` = the runner changed: make new pictures.

**Tolerance**: `threshold` 0.01, `maxDiffPixels` 0. Measured on 2026-12-22: two CI runs of commit 44ea11d, one on an Intel and one on an AMD runner, gave the same bytes for all 18 pictures. The small threshold is for a runner that rounds in another way. It passes about 2 steps of 255 in grey and catches a colour that is 6 steps off in red or green, or 8 in blue (tested for green, the others worked out); Playwright's own 0.2 passes 50. No pixel is free, because one moved letter is few pixels.

## Limits
- No picture, drawing or script in a direction yet. A direction's `layout.css` has `d-` selectors only and sets no `content`, `opacity`, `filter` or `text-transform`. The tool does not say that A and B are the same look. A sticky panel over text is a `rhythm` finding. One width, Chromium only.
- `lint` reads `.css` and `.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.cjs` (and `.mts`, `.cts`); not `.html` with its `<style>`, `.svelte`, `.vue` or `.json`.
- In CSS these pass: a multiplier in `calc()`, a width, height, grid column, `transform` or time as a literal, a colour in a data-URL drawing, and a file that is switched off with a disable comment and a reason. A name that no CSS file defines fails, unless it has a fallback.
- In code only a **colour** in a string is found: no size and no font (`el.style.padding = '13px'`, `ctx.font = 'bold 13px Arial'`), no colour as a number (`0xff0000`), in pieces (`` `#${a}0000` ``), or as a word in a loose value (`'solid 1px red'`). A JS string such as `'#add'` or `'orange'` that is no colour needs an entry in the allow list.
- `screens` is green for ever while `screens.spec.mjs` still names the approved pages: no check says that a path was never changed.
- **For the project template (P2)**: decide on `design/approved/` in CODEOWNERS with a review by the owner, and on a reminder for the paths above.
- `capacitor-checklist.md`: what to check when the app runs in a Capacitor webview.
