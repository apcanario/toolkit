# AR-21: the plan of the base

**The aim.** One app, ten clients. Each client has a folder with its theme, and nothing else changes: no HTML, no code. This is the plan alone; nothing in `ui/` changed.

**Tried first** (`proof/`, `proof.jpg`): button, work-table with its menu, and dial, with one markup, in rcl, esc, portfolio and grv. `node docs/plans/ar-21/proof/make.mjs` -> 201 checks, 0 red: light and dark at 390, 1024 and 1440 px, by mouse and by key. The markup is that of `ui/lib/parts/` and `ui/lib/instruments/`, with two attributes more.

| | rcl | esc | portfolio | grv |
|---|---|---|---|---|
| names that the theme sets | 16 | 21 | 15 | 21 |
| rules that it draws over the default | 8 | 3 | 2 | 2 |

## 1. How far one markup reaches

It is there already. `ui/lib/parts/<name>.html` has names (`data-part`, `data-el`) and no class. `take.py` then dresses it with the classes and ornaments of a theme, and that second step is what ends. Counted on main (ff713466) and on `run/AR-18.33`:

| Components | Count | What one markup needs |
|---|---|---|
| In rcl alone | 63: 57 on main, 6 more in the slices (and the dense size) | The names are enough in 54. In 9 one name has two drawings: button-group, count, dialog, pick-rows, side-nav, toolbar, tooltip, top-bar, upload. Most can be told by their place; the rest get an attribute |
| Shared, the same in the four themes but for the outer box | 22 of 74 | Nothing |
| Shared, other classes or other ornaments | 47 of 74 | Classes go. An ornament goes to CSS, or it goes away |
| Shared, the elements in another order | 5: card, field, pager, slider, tabs | One order in the page; the theme moves things with the grid of the base |

The four themes have the same tree of names in all 74. One tag differs, in harmony-pad.

**What it cannot reach**

- **More than two ornaments on one element.** *Replaced by AR-30 (30 December 2026): each component has a place for art, `[data-art]`, that a theme asks for with `--a-art` and fills with CSS or its `draw.js`. What stood here: only `::before` and `::after`, so the globe, the land and the notes became one picture, and what moved one by one stopped.*
- **Pictures that say something** (day, week and year in `tabs`). They are content, so they belong to the app and not to a theme.
- **Instruments on a canvas or with a drawing script:** bloom, handpan, harmony-pad, radar, scenes, sphere, strip, touch-pad. The base draws a plain one; a theme may bring `draw.js`. It gets the state and never changes it. *Since AR-30 a `draw.js` is not for the instruments alone: it draws in the place for art of any component.*
- **The order for a screen reader.** It is one for all. A theme that shows the tabs under the panel still has them first in the page.
- **rstr.** It prints by chance with a script of its own. It stays as it is.

This library had one structure with 93 names before (G6), and G9 took it back because all looks became one look. Two things differ now: a theme may draw over the default in CSS, and the front check measures `alike`.

## 2. What is in the base, and what a theme gives

| Layer | File | Who writes it |
|---|---|---|
| Behaviour | `ui/lib/<name>.js` | base, as today |
| Markup | `ui/lib/parts/<name>.html` | base, one time |
| Layout, also narrow and right to left | `ui/lib/<name>.css` | base, one time |
| Default drawing and each state | `ui/lib/draw/<name>.css` | base, made of names only |
| Names and what they are when a theme is silent | `ui/lib/draw/names.css` | base |
| Theme | `theme.css` (values, faces, a few rules), `fonts/`, `logo.svg`, perhaps `draw.js` | the client |

- **Dense** is a set of names too: `[data-size="dense"]` changes the height of a hit, the step and the size of the letters, one time for all.
- **The app changes one line:** `<link rel="stylesheet" data-theme href="themes/esc/theme.css">`. The base finds `draw.js` beside that file when the theme says that it has one. Not tried yet.
- **The names,** 35 in the trial and about 45 at the end, begin with `--a-`: ground, over, control, ink, quiet, line, edge, soft, accent, picked, focus and what stands on them; four faces, three sizes, three weights; hairline, line of a control, two corners, step, hit; two depths, time; and the signs (tick, cross, arrow, sort, more). Still to come: bad, good, warn, the scrim.

**Names that a theme lacks today**

| Theme | Lacks | In the trial |
|---|---|---|
| rcl | the ink on its red; a colour for a fault, on purpose: a fault has a line of 3 px | a value |
| esc | an opaque ground for what stays in view while a table scrolls; a quiet ink (it uses opacity); a height of a hit | a mix of its own colours |
| portfolio | a weak line, a fault, a tint under the mouse | its ink; the default |
| grv | an edge of a control; a fault (its red means record) | the key itself |

**How a theme draws over the default**

1. It gives a name another value. This is enough most of the time.
2. It gives a name another value inside one component: in grv a table is a dark window, with one rule.
3. It writes CSS on the names of the elements: `[data-part="dial"] > [data-el="surface"]::after { ... }`.

A rule of the base has the weight `:root:root :where(...)`, and one of a theme one `:root` more: `button:focus-visible` of a page weighs more than a single one, as the build of AR-21.2 found. So the theme wins, and each writes plain selectors; `take.py` adds the weight. A state changes a name (`--fill`), so a theme that draws another rest keeps hover and press. `@layer` lost: with it a page that has `* { padding: 0 }` or `button { background }` stripped the buttons (`make.mjs --layers`: red in both themes that were tried).

**The check of the layout.** *Replaced by AR-30.* It was red when a theme set `display`, `position`, a grid, a flex, a size, a margin, a padding or an overflow on an element of a component. Now `ui/theme_check.py` is red for what can break and says why: reach, the order of reading, words that are cut; the front check measures the contrast. Sizes, places and arrangements are free. `/* layout: <reason> */` on the rule still lets it pass, and the check prints the count. `::before`, `::after` and `[data-art]` are drawing and are free.

## 3. How the old themes and the users of 0.4.0 move

- **A page made with 0.4.0 stays as it is.** `take.py` puts old markup in a `[data-cell]`, and no rule of the base reaches into one. Tried with button, dial, slider and tabs: the same pixels with and without the base beside them, in the four themes. Without that guard all four were red.
- **They move one component at a time:** delete the cell, put the one markup in its place. Old and new stand on one page.
- **What breaks, when they move:** a class of a theme in their own CSS finds nothing; the ornaments inside the old markup go; a main button needs `data-kind="main"`, and a button with a sign needs `data-sign`. Old markup taken out of its cell and left as it is works, but shows its ornaments raw and black (tried). So the changelog says: copy it new.
- **`take.py`:** a theme with a `theme.css` gives the new form. The form of 0.4.0 is at its tag (`--tag ui-v0.4.0`), and `VERSIONS.md` already calls new markup a break. An update of an old copy says so before it writes.
- **The other 11 themes** keep their old drawing of the shared components. For the 63 they get the base with their values. No hand draws there.

## 4. The order of the work

Lines are a guess from `desk.css` (680 lines on main). Each pull request goes to main, is green by itself, and has pictures before and after.

| Pull request | What | Changed lines, about |
|---|---|---|
| AR-21.2 | names, weight, guard, `take.py`, the check of the layout, four `theme.css`; button; state, tag, count, large-number, record-facts, nothing-here, person, cut-words | 1,100 |
| AR-21.3 | 12 that open over the page: menu, popover, tooltip, help-button, split-button, button-group, right-click, small-question, dialog, side-panel, several-notes, toolbar | 900 |
| AR-21.4 | 13 of forms: form, combobox, multiselect, tag-field, number-field, field-extras, switch-field, range-slider, date-range, time-field, upload, edit-in-place, form-steps; with them field, select, checkbox, radio, search | 1,200 |
| AR-21.5 | 10 of tables: work-table, pick-rows, act-on-many, table-bar, open-rows, own-columns, cells-to-edit, huge-table, pagination, history | 900 |
| AR-21.6 | 13 of the frame: top-bar, side-nav, breadcrumbs, many-tabs, page-head, product-menu, commands, tree, list-to-select, move-by-hand, two-panes, pick-in-levels, tour | 1,000 |
| AR-21.7 | 7 that say how it goes: progress, waiting, grey-forms, message-to-close, app-message, error-page, used-space | 600 |
| AR-21.8 | the example app of 20 components, only of those that have moved; ten themes from values alone, the same tests in all 14, "Change the theme" in the public README, the report and the page of pictures | 800 |
| AR-22, right after AR-21 and before more slices | the 74 shared components, the easy 22 first, then the ornaments, then the instruments | 3 or 4 pull requests |

The first condition is true for all components only after AR-22. The six components of the slices move after their merge: `time-field` in .4 and so on.

## 5. The risks

1. **The largest: rcl does not stay the same.** 1,693 of the 3,343 declarations in its `desk.css` set layout by my count (the row says 1,320 of 3,177; my list has paddings and margins too). They become the base, and rcl keeps a thin rest. **The cheapest test:** before a component moves, its picture in each state, in light, dark and dense, at 390 and 1440 px; after it, the same, pixel against pixel. This is a rule for each component and each state, with no tolerance: each difference is named in the pull request. The trial did not do this, and its rcl dial is a new, simpler drawing.
2. **All themes look like one kit.** The front check calls two looks one when more than 80 % of the styles of a component are equal. In the trial, with its way to count, the highest pair is esc and grv: 70 % for the button, 69 % for the table. That is under the limit and not far from it. The cheapest test: that number for each component before its pull request. The answer to a red one is a short drawing, not another limit.
3. **Ten colours that nobody looked at.** A client gives an ink that cannot be read. The cheapest test: the contrast of the pairs of names, when the theme is made.

**What looks wrong in the trial already:** in portfolio a long title of a table is cut at 390 px (the base must hold the title in the width of the box, `position: sticky`); the dial of portfolio is two black rings, and should get its lines of the land; the light table of esc is flat beside its buttons (`--a-over` takes no gradient, because words scroll under it).

## For a slice

*For a new component that is built beside this row.* The rules in full: `ui/lib/README.md`, "The base", when AR-21.2 is merged.

- **Markup,** one for all: `ui/lib/parts/<name>.html`, with `data-part` and `data-el` and no class. No element that only carries a drawing. One name with two drawings gets an attribute (`data-kind="main"`), never a class.
- **Layout,** where things stand: `ui/lib/<name>.css`, in `:where()`, as today.
- **Default drawing,** with each state: `ui/lib/draw/<name>.css`, in plain selectors. Only names `--a-...` (`ui/lib/draw/names.css`), no colour, no letters in px. A space is a number times `--a-unit`, and the dense size is a number less: `calc((16 - 6 * var(--a-dense)) * var(--a-unit))` is 16 and 10.
- **What only rcl has:** `ui/fronts/rcl/theme.css`. No file in `ui/fronts/rcl/markup/`.
- **Before AR-21.2 is merged** nothing reads `draw/`: build the slice as before, and it moves later.

```css
/* ui/lib/count.css: layout */
:where([data-part="count"]) { display: inline-grid; place-items: center; flex: none; white-space: nowrap; }
/* ui/lib/draw/count.css: the default drawing */
[data-part="count"] { min-width: var(--high); height: var(--high); padding: 0 5px; background: var(--a-full); color: var(--a-on-full); font: 400 var(--a-size-small)/var(--high) var(--a-font-data); --high: calc(20px - 2px * var(--a-dense)); }
[data-part="count"][data-quiet] { background: none; color: inherit; border: var(--a-hair) solid currentColor; }
[data-part="count"]:not(:has(> [data-el="number"])) { border-radius: 50%; background: var(--a-mark); }
@media (forced-colors: active) { [data-part="count"] { forced-color-adjust: none; background: CanvasText; color: Canvas; } }
/* ui/fronts/portfolio/theme.css: what no name can say */
[data-part="count"]:not([data-quiet]) { background: var(--orange); color: var(--on-orange); font-weight: 700; }
```
