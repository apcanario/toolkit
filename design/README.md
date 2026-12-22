# design

From a brief to three drawn looks, from one letter to the look of the product, and then machine checks that hold it. Built in steps P9, G7 and S11.

There is no shared look and no shared component kit. The library (`ui/lib/`) knows what a sheet, a choice or a slider **does**. How it **looks** is drawn by hand, for each product again, in one folder: the front folder. A direction is such a folder, whole. So a new product is: the same library, and a new drawing on it.

`<toolkit>` is a clone of this repo, with `npm ci` done in it, or `node_modules/toolkit`. Python 3.11+, Node 22, and the Chromium of Playwright. Where `node ui/front-check.mjs` says "Executable doesn't exist", name the browser that is there: `export VERIFY_CHROMIUM=/opt/pw-browsers/chromium` (the Python tools find that one alone).

## 1. A design session, step by step

You work in one folder of the product, `design/directions/`. An example that passes is `fixtures/tern/`, a ferry timetable.

**Step 1. Read.** The brief of the product (who, where, what they do most). `ui/lib/README.md`, "Add a front end": how a look is written. `ui/front-check.md`: what a look must pass. Then look at the pictures `docs/plans/s9/390.jpg`, `docs/plans/s8/phone.jpg` and `docs/plans/s7/desktop-1440.jpg`, and open `fixtures/tern/A` and one look of `ui/fronts/` in the editor.

**Step 2. Find three minds.** Write for each: what thing of the product's world is this look made of, and what does that thing do when you press it, choose it, switch it off? A departures board has flaps that turn. A ticket has a hole where the purser punched it. An instrument has a needle that stands on a mark. If you can say the idea of B by naming the colours and the font of A again with other values, it is not a second mind: throw it away. Check it with this table, and fill in every cell with a thing, not with an adjective:

| | A | B | C |
|---|---|---|---|
| The thing it is made of | | | |
| Pressed | | | |
| Chosen | | | |
| Off (disabled) | | | |
| The slider is | | | |
| The sheet comes as | | | |
| What fills an empty tile | | | |

**Step 3. Write `design/directions/directions.toml`.**
```toml
product = "Tern"
about = "Tells people on three islands when the next ferry leaves, and sells the ticket."

[A]                      # and [B], [C]
name = "Split-flap"
idea = "The departures board of the harbour: words on flaps that fall, turn and lock."   # one sentence, the thing and what it does
roles = ["enamel: the flap that is chosen, nothing else"]      # what a colour is for
rules = ["One flap turns for one tap."]                        # always
never = ["A round corner."]                                    # never
```

**Step 4. Name the values.** Each look has `A/design/tokens.json` (light and dark) and `A/roles.json`. Part 2 makes both from a short file. Or write them by hand, as `fixtures/tern/A/design/tokens.json`. Add names of your own in the drawing: each colour in `components.css` is a token.

**Step 5. Bring the fonts.** Free faces come as npm packages: `npm pack @fontsource/<face>` in an empty folder, `tar xf`, then take `files/<face>-latin-400-normal.woff2` and `LICENSE`. Put the file in `A/fonts/` and the licence beside it as `OFL-<Face>.txt`. One or two faces, at most three files. In `components.css` the family has the letter before it: `font-family: "A/Barlow"`. A face that no other direction has. In the token file such a name needs its quotes: `"$extensions": {"com.apcanario.toolkit": {"css": "\"A/Barlow\", sans-serif"}}` beside its `$value` (part 2 writes that).

**Step 6. Draw one part whole, then the next.** Begin with `button`: `A/components.css`, `A/markup/button.html`, `A/app.toml`:
```toml
name = "Split-flap"
line = "The departures board of the harbour."
```
- Take the elements from `<toolkit>/ui/lib/parts/button.html`: each `data-el` there is one time in your markup, in the same order and number, with your classes on it and no words. All else in the markup is drawing.
- A tile is a drawing that fills its place, from 158 by 174 px to 595 by 280 px, not a control on a ground. Make its outermost element a container (`container-type: size`) and write the sizes in it in `cqw` and `cqh`. A `cqw` or an `@container` rule on the container itself does not see that container: put it on a child.
- `components.css` begins with a comment of three lines: what the look is made of, what a press does, what chosen is.
- A drawing in the CSS (`url("data:image/svg+xml,…")`): write its address as `http:%2F%2Fwww.w3.org/2000/svg`, or the check takes it for a request. A mask is easier: its colour does not count, and the element under it has the token.
- While you draw: `node <toolkit>/ui/front-check.mjs design/directions/A --part button` (some seconds). Repair until it says 0 faults. Then the next part: choice, switch, slider, tabs, sheet, disclosure, pager, field, card, row, toast.

**Step 7. Look at it.** `python3 <toolkit>/design/directions.py design/directions --only A` runs every check on one look and draws it: open `design/directions/out/A.png` (a phone, light and dark, with the sheet and the note open) and `A-wide.png`. Look at each tile: is it full, is nothing cut, would a person know the thing it is made of with no words? No machine asks that. Repair, and look again.

**Step 8. Draw B and C the same way**, each from an empty `components.css`. Do not copy a rule from A: that is how three palettes begin.

**Step 9. Show the three.** `python3 <toolkit>/design/directions.py design/directions` (about a minute). Exit 0: three looks passed. Give the person `overview.png` and `live.html` (one file with every part live; it can be published as an artifact page) and ask for one letter.

**Step 10. Lock the letter** (part 3), and commit. Then delete `design/directions/out/`; the two other looks may stay in the repo or go.

### What `directions.py` checks
A direction that fails is not shown: the overview and the live page say so, and the exit code is 1.

| Check | Fails when |
|---|---|
| files | `components.css`, `markup/`, `design/tokens.json`, `roles.json` or `app.toml` is not there; a font has no file, no licence, or no letter before its name |
| tokens | no light or no dark set; no ground, text, accent or line in `roles.json`; the text on the ground under 4.5:1 in one mode; the targets are not the two of `fixtures/tern/A` |
| colours | a colour in `components.css` or in an attribute of the markup that is not a token; a `var()` that nothing defines |
| front check | all rules of `ui/front-check.md`: a part with no markup, a state that is not drawn, contrast, focus, 44 px, both modes, motion, words that are cut, a name of the old component kit |
| alike | more than 80 % of the styles of a part are those of another direction, or of a look in `ui/fronts/`. Then both directions are out |
| words | a word in a button, tab, choice, switch, summary or field is nearer than 6 px to an edge of that control, at any width from 320 to 1440 px, also in the open sheet and note. The edge is the box of the control, painted or not |

`contract.json` has the numbers. An exception for a colour: `/* stylelint-disable-next-line color-no-hex -- <reason> */`. A state that is the same on purpose: `[same_on_purpose]` in `app.toml` (`ui/front-check.md`).

## 2. The values from a short file
`python3 <toolkit>/design/new-system.py <look>.toml --into design/directions --letter A` writes `A/design/tokens.json` and `A/roles.json`, and nothing else. It draws no component. Four examples: `fixtures/directions/`.
```toml
name = "Marginalia"
idea = "A page of a journal: warm paper, a book serif, thin rules, no boxes."
fonts = [ { family = "Newsreader", weight = 400, file = "fonts/newsreader-400.woff2" } ]   # path from this file

[colours]          # ground, text, accent; may add surface, muted, line, second, signal (a ground), good, bad
ground = "#f6efe2"
text = "#2b211a"
accent = "#8c2f1b"

[type]             # sizes: display = base × ratio⁴, title = base × ratio²
base = 19          # 14 to 24
ratio = 1.33       # 1.05 to 1.9
display = { family = "Newsreader", track = "-0.02em" }   # also weight, leading
title = { family = "Newsreader" }
body = { family = "Newsreader" }
label = { family = "Newsreader" }                        # also case = "uppercase"

[shape]
density = "regular"    # compact | regular | airy: space-s, space-m, space-l
radius = 4             # px
line = "hairline"      # none | hairline | bold: the width of --border
shadow = "none"        # none | soft | hard
```
- **The other mode** is worked out in OKLCH from the ground that you name. `[dark]` (or `[light]`, when your ground is dark) names what you want other.
- **Contrast** is 4.5 for text and 3 for lines and accents. A worked-out colour that fails moves its lightness by the smallest step, and the output says so. A **named** colour that fails stops the run with the pair, the ratio and the nearest colour that passes; `accept = ["light.accent"]` takes that colour.
- The names in the file: `--ground`, `--surface`, `--text`, `--muted`, `--line`, `--accent` with `--on-accent`, `--accent-hover`, `--accent-pressed`, `--good`, `--bad`; for each of display, title, body, label `--face-…`, `--text-…`, `--weight-…`. They are a start. A name for a thing of your look (`--enamel`, `--stock`, `--brass`) says more: change them in the file, and in `roles.json`.
- It does not write over a token file that is there; `--force` does.

## 3. Lock the winner
`python3 <toolkit>/design/lock.py design/directions/out B --repo .` writes:

| | |
|---|---|
| `front/` | the whole look as it was drawn, with the name of the product before its fonts, plus two files that are made of it: `design/tokens.css` and `app.css` |
| `design/DESIGN.md` | reasons and rules, no value (format google-labs-code/design.md, alpha). Fill in each TODO |
| `design/approved/` | every part at 390, 768 and 1440 px, light and dark |
| `design/screens.config.mjs`, `screens.spec.mjs` | the comparison with these pictures |

It refuses a look that failed, a run with `--only`, and a repo that has a look (`--force` replaces it and keeps the files of a person).

**The look in the app.** Copy `ui/lib/core.js`, `lib.css` and one file for each part you use into a folder of its own (`src/lib/`). Then:
```html
<link rel="stylesheet" href="lib/lib.css"><link rel="stylesheet" href="front/app.css">
<script>document.documentElement.dataset.mode = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';</script>
<script type="module">import './lib/button.js'; import { mount } from './lib/core.js'; mount(document);</script>
```
`app.css` is `design/tokens.css` and `components.css` with `:root` in the place of `:host`. The markup of a part is `front/markup/<part>.html`, with the element of the library (`ui/lib/parts/<part>.html`) in each place that has a `data-el`, its classes on it, and the words of the app in it. The ground class of the look (the outermost element of each markup file) sets the font and the colour of the words.

**Change the look later:** change the files in `front/`, then `python3 <toolkit>/design/check.py build` (it writes the two made files), then new pictures (below).

## 4. Checks in the product
`devDependencies`: `toolkit` (tag), `@playwright/test` 1.66.1, `stylelint` 18.2.0, `stylelint-declaration-strict-value` 1.13.0.

| `python3 node_modules/toolkit/design/check.py …` | Fails on |
|---|---|
| `lint` (seconds) | a fault in the files of `front/` (the first three checks of the table in part 1); a stale `tokens.css` or `app.css`; a changed copy of the library; a value in CSS of the app that is not a token (colour, type, space, radius, shadow); a colour in a string of JS or TS |
| `front` (under a minute) | the front check and the words of `front/`, in a browser |
| `screens` | a part, or a screen of the app, that is not its picture in `design/approved/` |

`.agent/gate.toml` (a repo that has smoke parts already calls `check.py` from its own smoke command):
```toml
[smoke]
command = "python3 node_modules/toolkit/design/check.py"
parts_env = "DESIGN_PART"
parts = ["lint", "front", "screens"]
[smoke.map]
"src/**" = ["lint", "screens"]
"front/**" = ["lint", "front", "screens"]
"design/**" = ["lint", "screens"]
```
Put `package-lock.json` in `gate.force`. `.agent/profile.toml`: `[design]` with `source = ["src"]` and `lib = "src/lib"` (the copy of the library); `front = "front"` when the look is in another place. A repo with no `gate.toml`: `[commands] check = "python3 node_modules/toolkit/design/check.py lint && python3 node_modules/toolkit/design/check.py front && python3 node_modules/toolkit/design/check.py screens"`.

A CSS exception: `/* stylelint-disable-next-line <rule> -- <reason> */`. A colour in code: `design/literals-allow.json`, `[{"file", "value", "reason"}]`; an entry with no reason or no match fails.

**Pictures come from GitHub Actions only.** Elsewhere `screens` skips and says NOT COMPARED, and `--make` is refused. Copy `design-baselines.yml` to `.github/workflows/`. For the first pictures and for each wanted change: push, start the workflow (or set the label `new-baselines`), take the artifact `approved`, look at it, commit it to `design/approved/`. The pull request then shows old and new. **A pull request that changes `design/approved/` waits for Pedro's yes**: no check can prove that a person looked, and an agent can start the workflow itself or set `GITHUB_ACTIONS` by hand. A cloud session can only take the artifact when its network allows GitHub's artifact host (`*.blob.core.windows.net`). When a screen of the app exists, name it in `screens.spec.mjs`; the file says how.

**The runner**: `design-baselines.yml` and the job that compares must have the same `runs-on`. Both are pinned to `ubuntu-26.04` (what `ubuntu-latest` was on 22 December 2026), with the guard's `gate.yml`; move both or none. The fonts of the system belong to the runner, so a look with `system-ui` changes when the pin moves to a new image; a look with its own fonts is steadier. All pictures red and no change in `front/` = the runner changed: make new pictures.

**Tolerance**: `threshold` 0.01, `maxDiffPixels` 0. Measured on 2026-12-22 on the pictures of step P9: two CI runs of one commit, one on an Intel and one on an AMD runner, gave the same bytes. The small threshold is for a runner that rounds in another way. It passes about 2 steps of 255 in grey and catches a colour that is 6 steps off in red or green, or 8 in blue; Playwright's own 0.2 passes 50. No pixel is free, because one moved letter is few pixels.

## Limits
- No machine says if a look is good, or if two looks have one idea: `alike` compares styles. Step 2 and step 7 are for that.
- The words of the parts are the library's, the same in each look. A direction shows no screen of the product: the first slice draws it.
- `front.js` (code that draws) is checked by the front check; the page of parts does not run it yet.
- The page and the checks run in Chromium. WebKit is not looked at here.
- The words check measures the box of the control. A control that a `clip-path` or a turned shape cuts smaller has its own edge: look at it.
- `lint` reads `.css` and `.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.cjs` (and `.mts`, `.cts`); not `.html` with its `<style>`, `.svelte`, `.vue` or `.json`. In `front/components.css` only colours and names are held: a drawing is made of its own sizes.
- In CSS of the app these pass: a multiplier in `calc()`, a width, height, grid column, `transform` or time as a literal, a colour in a data-URL drawing, and a file that is switched off with a disable comment and a reason. A name that no CSS file defines fails, unless it has a fallback.
- In code only a **colour** in a string is found: no size and no font (`el.style.padding = '13px'`), no colour as a number (`0xff0000`), in pieces (`` `#${a}0000` ``), or as a word in a loose value (`'solid 1px red'`). A JS string such as `'#add'` that is no colour needs an entry in the allow list.
- `capacitor-checklist.md`: what to check when the app runs in a Capacitor webview.
