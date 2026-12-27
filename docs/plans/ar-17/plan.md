# The slices for the next row: build the "must" parts

The parts, their states, keys and sources: [`README.md`](README.md). The list for Pedro: [`short-list.md`](short-list.md). Nothing here is built.

## One look first, or all 15 at once

**I think one look first is the better way: `rcl`, with the starter beside it.** The 14 other looks come after Pedro has seen the parts.

- 24 parts in 2 looks are 48 drawings before Pedro sees anything, or 24 parts in 16 (15 and the starter) are 384. Each one is for light and for dark. A part that grows counts as one drawing too.
- First drawings have faults: 75 for two parts in LIB-SHOP, 89 for eight parts in LIB-LEARN, some of these faults of the check itself (`portfolio/notes.md`). A contract that changes late costs one repair in each look that has it.
- The front check of all looks took 13 minutes on 4 cores before these parts (`docs/NEXT.md`, LIB-LEARN), and the check of the repo stands at 10 to 11 minutes, with 10 as its target.

**Why `rcl`:** thin lines, small type, few colours, light and dark. It has room for a table with many columns; most looks here are made for a phone or an instrument. **Why the starter too:** a new look begins from it, a desktop app would, and the tests ask that it has each part.

The other way: all 15 at once. It keeps the rule of today, that each look has each part, with no exception. It is right when the contracts are sure. These are not: no app of ours has the parts yet.

**The price of one look first:** the library must be able to say "not drawn yet". Today a test asks each look for the parts of its group (one example: `ui/test_learn.py:26`), and the board changes the look of all tiles at once. Slice 0 makes that word, in one place, and a test that the list only gets shorter.

## The rules for each slice

- One pull request for each slice, in this order. Each one works alone in `main`, with no version.
- **At most one new toolkit version in a sprint:** the slices collect in `main`. The tag comes after the last slice that is ready, and with Pedro's word.
- **armory waits.** In 0.3.0 each standard part has a drawing in each of the 15 looks. A new part goes into a version of armory when all 15 have it, or armory says at the part which looks have it. Pedro decides that at the first tag.
- **A part that grows** (`sheet` in slice 5, `drawer` in 8, `tabs` in 9, `table` in 10) is drawn in all 15 looks and is out. Its new states are optional: an app that does not write them sees what it sees today, in each look. The word "not drawn yet" is kept for each state, and the contract names it. No old state changes.
- Each part brings what `ui/guide.md` asks: contract, bare markup, behaviour, guide, examples, tests with planted faults, its line in `ui/product/CHANGELOG.md` under "Unreleased", and its block in `portfolio/notes.md`.
- Native first: `dialog`, `popover`, `progress`, `table`, `input`. The library adds only what the browser does not do.
- **The keys come from the W3C pattern, and not from this row.** Its pages were refused here. What `README.md` marks "(from memory)" is read there before a line of code. That needs `www.w3.org` in the network settings of the session.
- No person has tested any part of the library with a real screen reader. A combobox and a menu are where that hurts most: ask for that test after slice 7.

## The slices

Size is of the whole slice for two drawings (rcl and the starter): S, M, L as in `README.md`.

| No | Slice | Parts | Size | After | What it brings, what is decided in it | Done when |
|---|---|---|---|---|---|---|
| 0 | The ground | [Density (a rule, not a part)](README.md#density) | M | - | Two sizes for a control: 44 px for a finger, a dense one for a mouse. The rule `hit size` learns the second one and keeps the first. The word "not drawn yet" for a look, in one place | A dense page and a page for a finger are both green; a planted small target for a finger is red. A look that lacks a part is named, not silent |
| 1 | Words on things | [Tag and chip](README.md#tag), [State in one word](README.md#status), [The facts of one record](README.md#description-list) | S | 0 | Nearly no code. They show if the dense size is right, on something small | Each state is told with no colour |
| 2 | Waiting and empty | [Progress bar](README.md#progress-bar), [Wait with no known end](README.md#spinner), [Nothing here, and what to do](README.md#empty-state) | S | 0 | Native `progress` for the bar. When a wait is said aloud, and when it is not | A screen reader hears the start and the end, and not each step; less motion stands still |
| 3 | The box that hangs | [Popover: a box that hangs on its button](README.md#popover), [Tooltip](README.md#tooltip) | M | 0 | One piece of code finds the place: under, over, beside, never outside the window. All later slices use it | At each edge of the window, in a box that scrolls, over an open dialog. The tooltip opens on focus too, stays under the mouse, and goes with Escape |
| 4 | Actions | [Menu of actions](README.md#menu), [Toolbar](README.md#toolbar) | L | 3 | Menu: arrows, first letter, Escape, focus back, off, a tick, a line between groups. One level below, no more. The same code opens on right click later | All by key alone. What does not fit in a toolbar goes into the menu |
| 5 | Over and beside | [Dialog in the middle](README.md#dialog), [Panel at the right that leaves the page in use](README.md#side-panel) | M | 0 | Both stand on `sheet`: a place and a size in the contract, not a second dialog. The panel leaves the page in use | Two over each other: Escape closes the one on top, and the focus goes back twice |
| 6 | Forms | [Form: groups, columns, list of errors](README.md#form-layout) | M | 0 | Groups, one or two columns, which fields must be filled in, a list of errors at the top with links to the fields | Send a wrong form by key: the focus is on the list, and a link goes to its field |
| 7 | Pick from many | [Combobox: type and pick one](README.md#combobox), [Pick many from a list](README.md#multiselect) | L | 3, 1 | The hardest part for a screen reader. The app may bring the answers late. Many: the same list with ticks, and a count in the field | 500 answers, a slow app, none found, a value that goes out with a form. A person with a screen reader tries it |
| 8 | The frame of the app | [Bar at the top of the app](README.md#app-header), [Main menu at the side](README.md#side-nav), [Breadcrumbs](README.md#breadcrumbs) | M | 4 | `side-nav` is `drawer` with a third state, the rail of pictures. A link "to the content" comes first in the page | At 1440, 1024 and 390 px; the state is kept; the current page is marked |
| 9 | Many pages, many tabs | [Pages of a list](README.md#pagination), [Tabs that do not fit](README.md#tabs) | M | 4 | `pagination` is a part beside `pager`. In `tabs`, those that do not fit go into the menu | 1 page, 7, 400, and "nobody knows how many". Ten tabs at 700 px, the chosen one always in view |
| 10 | The table | [Data table for work: dense, actions in a row](README.md#data-table) | M | 4, 2 | `table` grows, there is no second one. Head, first column and numbers are right today; new are dense rows, more fixed columns, long words cut, a menu in each row, loading, empty, fault | 20 columns and 500 rows: measure it, with a limit in the contract. By key, by finger, from right to left |
| 11 | Select and act | [Rows that one selects](README.md#table-selection), [Actions for the selected rows](README.md#bulk-actions) | M | 10 | Ticks, all of this page, all of the 4,000, a stroke with Shift. The bar with the actions comes and moves nothing under the mouse | What is said aloud: how many are selected. A change of page or of sort keeps them, or says that it does not |
| 12 | The bar, and one whole page | [Bar over the table: search, filters that are on](README.md#table-toolbar) | M | 5 to 9, 11 | Search, filters that are on as tags, "take all away". Then one example page with invented data: header, menu, table, panel, form. An example, not a project | The page is used by key alone, light and dark, in `rcl` and in the starter. Pedro looks at it |

Slices 1 and 2 need nothing from each other and can go at the same time. So can 5 and 6. All others wait for the one that is named.

**After slice 12:** Pedro looks at the example page in `rcl`. Then the 14 other looks, in three rows of work: the four quiet ones first (portfolio, academy, rdr, minimal), then the five with a material (esc, ram, wado, grv, rstr), then the five with a world (rlx, fantasy, scifi, eightbit, tube).

## What must be decided, and by whom

| Question | My proposal | Who |
|---|---|---|
| The library says in public "not planned" for a date picker, a table for thousands of rows, a menu with levels, and a tree (`ui/product/BACKLOG.md`) | A desktop app needs at least two of them. The text changes with slice 4, for the menu comes then | Pedro |
| The rule of entry: "a standard part needs two apps, or one app and a WAI-ARIA pattern" (`docs/plans/2026-12-23-components.md`, part 3). These parts have no app | One exception with its reason: a part of this plan may enter with a source in two public systems. It stays `trial` until an app runs on it | Pedro |
| The guides ask for a source of each case, and a page of another system is not one of the forms (`ui/guide.md`, "What `seen` can be") | "A line of a plan here" is one of the forms: the guide names the line of the part in `README.md` | the builder |
| Which parts go out (`short-list.md`, last lines) | nine | Pedro |
| Does the core want charts? They are XL | Work of its own, after these slices | Pedro |

## Work already planned that touches this

| Work | Here |
|---|---|
| Tooltip and chips | Slices 3 (tooltip) and 1 (tag). Do them one time only: here, or there and out of these slices |
| Search with a list, far pager, sheet on sheet | Slices 7, 9 and 5 |
| Values of choice and switch in a form, slider with two thumbs, flat meter, plurals | Not in these slices; the first three are "should" in the table. Plurals: each new part that says a number (pages, rows selected) takes its words from the app from the first day |
| Tab rows with four or five tabs | Slice 9 does the tabs that do not fit. That each look draws five is work on the looks |
| Right to left, letters beyond Latin | Of all parts, so not in these slices. Each new part is tested from right to left from its first day |
