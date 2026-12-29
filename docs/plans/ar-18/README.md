# AR-18: the parts of a desktop app

The plan and the order: `docs/plans/ar-17/`. This folder has what each slice decided. AR-18.24: huge table and a list to select, in rcl alone; its part is further down. AR-18.29: several notes, and grey forms, in rcl alone; its part is further down. AR-18.30: error page, and used space, in rcl alone; its part is further down. AR-18.31: button group, and time, in rcl alone; its part is further down. AR-18.33: commands, and a tour,AR-18.32: pick in levels, and product menu, in rcl alone; its part is further down. AR-18.27: person, and cut words, in rcl alone; its part is further down. AR-18.28: message to close, and app message, in rcl alone; its part is further down. Slice 1 (AR-18.1): dense size, "not drawn yet", hanging box, tooltip, menu, in rcl alone. Slice 2 (AR-18.2): toolbar and long form, in rcl alone; its part is further down. Slice 3 (AR-18.3): tag, and search and pick, in rcl alone. Slice 4 (AR-18.4): pick many, and the bar at the top, in rcl alone. Slice 5 (AR-18.5): the menu at the side and breadcrumbs, in rcl alone; its part is further down. AR-18.9: nothing here and a table for work, in rcl alone; its part is further down. AR-18.10: rows to tick and one line to act on many, in rcl alone; its part is further down. AR-18.15: number and switch in a form, in rcl alone; its part is further down. AR-18.18: from, to, and a slider with two ends, in rcl alone; its part is further down. AR-18.25: large number, and history, in rcl alone; its part is further down. AR-18.23: own columns, and cells to edit, in rcl alone; its part is further down. AR-18.22: a small question, and rows that open, in rcl alone; its part is further down. AR-18.21: tree, and two panes, in rcl alone; its part is further down. AR-18.19: edit in place, and upload, in rcl alone; its part is further down. AR-18.16: choice in a form, and tags in a field, in rcl alone; its part is at the end. AR-18.8: progress and waiting, in rcl alone. AR-18.11: a bar over a table and the facts of a record, in rcl alone; its part is further down. AR-18.12: state, in rcl alone; its part is further down. AR-18.14: right click and a field with extras, in rcl alone; its part is further down.

To press: `desk.html`, one file. An invented list of invoices, for a finger and dense, light and dark. The address picks: `desk.html?size=dense&mode=dark&dir=rtl`.

| | |
|---|---|
| The main things on one picture for a phone, light and dark, each whole: the page with its first four rows, and each box on the row of buttons alone, in the size for a finger. `pictures.mjs` stops when something is cut | `phone.jpg` |
| Dense beside a page for a finger | `sizes-390.jpg`, `sizes-1280-light.jpg`, `sizes-1280-dark.jpg` |
| The box, the tooltip, the menu with its second level | `box-*.jpg`, `tooltip-*.jpg`, `menu-*.jpg`, `menu-rtl.jpg` |

## What was read, on 2026-12-27

| Page of the W3C | What it decided |
|---|---|
| [Menu and menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/) | The roles, the arrows that go round, a letter, Escape one level at a time, Tab out of all levels. An item that is off takes the focus. A line is no stop. The level below stands in the menu, right after its item |
| [Menu button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) | Enter, Space and the arrow down go to the first item, the arrow up to the last |
| [Tooltip](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) | The role, the way from the control to the words, no focus in it. The page says of itself that it is work in progress |
| [WCAG 2.2, 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) | 24 by 24 px is the least of a target |
| [WCAG 2.2, 1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html) | Words on hover can be taken away with a key, stay under the mouse, and stay until the mouse or the focus goes |

## Decided

- **The place comes from a script and not from CSS anchors.** Two ways, one for new browsers and one for the others, would be two things to test. One way for all.
- **Native first.** The browser opens the box, lays it over the page and over a dialog, and closes it with a click outside. The library adds the place, one Escape for one box, the focus back after a click on nothing, and a close when the focus leaves the box.
- **The browser has the state of open and closed,** also with `data-controlled`.
- **A menu tells the app after it is closed** and the button has the focus. So a dialog that the app opens then gives the focus back to the button.
- **The dense size is one word, `data-size="dense"`,** and a look draws it. The library does not turn it on by itself: a laptop can have a mouse and a finger.
- **rcl draws 28 px** for a dense row; the check asks 24. No letter is under 14 px, which is the rule of that look (12.5 px until AR-20).

## Left out, with its reason

- An item that is one of some (a radio in a menu), a key written beside an item, a beak on the box: no case asks for them yet.

## For Pedro: "Not planned" in `ui/product/BACKLOG.md`

It was not changed. Today:

> - A date picker: the native `<input type="date">` is the better one.
> - A table for thousands of rows, a menu with levels, a tree. Other kits have good ones.
> - Sound. A part says what a person played, and your page makes the sound.

Proposed for "Not planned":

> - Sound. A part says what a person played, and your page makes the sound.
> - A menu with more than one level below: a third level is lost under the hand.

And under "Parts":

> - For a desktop app: a date picker, a table for thousands of rows, a tree. A menu with one level below is there. New parts come in one look first, `rcl`, and then in the others.

## Checks

```
cd ui && npx playwright test lib-hang                 # what the parts do
cd ui && npx playwright test front-check -g desk      # planted faults of a look: dense, the boxes, the list
node docs/plans/ar-18/faults.mjs                      # 45 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.2: toolbar and long form

To press: `tools-form.html`, one file (`build-2.py`). An invented invoice, for a finger and dense, light and dark. The address picks: `tools-form.html?size=dense&mode=dark&dir=rtl`.

| | |
|---|---|
| The main things of both parts on one picture for a phone, light and dark, each whole. `pictures-2.mjs` stops when something is cut | `phone-2.jpg` |
| The toolbar: all fits, and not all fits with the menu open | `toolbar-390.jpg`, `toolbar-1280.jpg` |
| The long form: empty, and sent wrong with the list of errors | `form-390.jpg`, `form-1280.jpg` |

## What was read, on 2026-12-27

| Page of the W3C | What it decided |
|---|---|
| [Toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) and [its example](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/examples/toolbar/) | One stop of the Tab key; left and right go from tool to tool, and round; Home and End. So Carbon is right for the web, and the Tab through each tool of Material 3 is not taken. Back in the row it is the tool of the last time, else the first that is not off. The role, a name, three tools or more. Up and down stay free: they open a menu in the row. No field in it |
| [Keyboard interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/), "Focusability of disabled controls" | A tool with `aria-disabled` takes the focus, as an item of the menu does; one with `disabled` does not. The app chooses |
| [Forms, notifications](https://www.w3.org/WAI/tutorials/forms/notifications/) | A list at the top, before the fields, with a heading of its own; each line names its field, says how to repair it, and is a link to it |
| [G139](https://www.w3.org/WAI/WCAG22/Techniques/general/G139) | A script stops the form and puts the focus on what says that there are errors |
| [Alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) | An alert must not move the focus. The tutorial gives the list the role alert, for a page where the focus stays. Here the focus goes to it, so it is a group with a name and no alert: it is heard one time |
| [Forms, grouping](https://www.w3.org/WAI/tutorials/forms/grouping/), [instructions](https://www.w3.org/WAI/tutorials/forms/instructions/), [H90](https://www.w3.org/WAI/WCAG22/Techniques/html/H90) | `fieldset` and `legend`. Words in the label say what must be filled in or need not; a sign needs its meaning before the first use; help is tied to the field with `aria-describedby` |
| [WCAG 2.2, 2.4.3](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) | The order of the focus keeps the meaning: in two columns the Tab key goes from left to right and then down, as one reads |

## Decided

- **Each tool stands two times in the markup, in the row and in the menu, with one value.** The library shows one of the two. Lost: to move the node, for an app that draws its page itself loses it then, and a picture has no words in a menu.
- **An item of the menu clicks its tool.** The app listens to the tools and to nothing else.
- **The last tools go first.** A tool with no item in the menu never goes.
- **The width comes from the page** (`contain: inline-size`), so a row never pushes the page out, and it sees that there is no room.
- **Focus on the box of the errors, and not on the first wrong field.** React Spectrum does the second. In a long form the first shows how much is wrong. With no line for a wrong field the focus goes to that field.
- **Two columns with no container query.** With one a form in a box that is as wide as its content had 0 px. A grid that counts its own columns does the same and has a width.
- **A wrong form sends no `submit` to the app,** as in a browser with no script. For this `core.js` hears `submit` on the way down; no other part listens to it.
- **The list keeps its length while a person types.** A line whose field is right now is struck out.
- **No parts of its own at a field:** `field` and `select` stay as they are, and `form` ties them together.

## Left out, with its reason

- An upright toolbar, a set of radios or a field in it: no case asks for them.
- An error beside a set of radios or boxes: those two parts have none, and no old state changes in this slice.
- A form in steps.

## Checks

```
cd ui && npx playwright test lib-toolbar lib-long-form    # what the parts do
cd ui && npx playwright test front-check -g desk          # planted faults of a look
node docs/plans/ar-18/faults-2.mjs                        # 46 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.3: tag, and search and pick

To press: `tag-pick.html`, one file (`build-3.py`). An invented invoice: 500 customers in the page, and goods from a server that needs 1.2 s. The address picks: `tag-pick.html?size=dense&mode=dark&dir=rtl&wait=3000`.

| | |
|---|---|
| The main things of both parts on one picture for a phone, light and dark, each whole. `pictures-3.mjs` stops when something is cut, or does not show what its title says | `phone-3.jpg` |
| Tags; 500 answers; opened again with one picked; a slow app; none found; words that are no answer; sent | `pick-390.jpg` for a finger, `pick-dense.jpg` |

## What was read, on 2026-12-27

| Page of the W3C | What it decided |
|---|---|
| [Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) and [its example with a list](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-list/) | The focus stays in the field, and `aria-activedescendant` says which answer is marked. Down and up open the list and go round; Alt with them opens and closes it. Enter takes the marked one, Escape closes, left, right, Home and End are of the words. The button is no stop of the Tab key |
| [Listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) | The roles; `aria-selected` for what is picked. Being picked and being marked are two things |

What the table of AR-17 has from Material 3 (the key Delete) and Atlassian (the focus after a tag is gone) was taken from there and not read again.

## Decided

- **Nothing is marked by itself.** A person who types and leaves has picked nothing, but for one answer whose whole words were typed. Lost: the first answer is taken, which sends what nobody read.
- **Words that are no answer stay and are an error.** Lost: to take them away, for then a person does not see what was wrong.
- **The value is in an input of its own with `hidden`,** and not of the type hidden: a reset brings its first value back.
- **Escape closes and does not empty.** The W3C leaves it free, and in a dialog a second Escape is for the dialog.
- **Tab takes the marked one,** as a native select keeps where the arrows went.
- **The app writes the answers.** The library makes no node, so 500 answers stand in the markup, or the app writes those that it found.
- **While new answers are on their way the old ones that still fit stay.** When they are there, the app is right, also when its words do not have the letters.
- **An answer that comes after the person has left the field counts,** and until then no error is told.
- **The box is a popover of the kind manual:** the browser would close the other kind on a click in the field itself.
- **A tag is taken out by the library,** as a row of `edit-list`. What the tag stood for is the app's.
- **A tag with words only is no button,** and is not drawn as one: only the cross is.

## Left out, with its reason

- Pick many, and tags in the field: they are other lines of the plan ("Pick many", "Tags in a field").
- A tag that is picked: `choice` does it. "+3" for the rest and cut words: no case asks for them yet.
- Groups, a second line, and words of one's own that become a new answer: no case asks for them yet.

## Checks

```
cd ui && npx playwright test lib-tag lib-combobox         # what the parts do
cd ui && npx playwright test front-check -g desk          # planted faults of a look
node docs/plans/ar-18/faults-3.mjs                        # 53 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.4: pick many, and the bar at the top

To press: `many-bar.html`, one file (`build-4.py`). An invented invoice program: a bar with five pages, a search and an account, and a report of some of 500 customers and of goods from a server that needs 1.2 s. The address picks: `many-bar.html?size=dense&mode=dark&dir=rtl&wait=3000`.

| | |
|---|---|
| The main things of both parts on one picture for a phone, light and dark. `pictures-4.mjs` stops when something is cut, or does not show what its title says | `phone-4.jpg` |
| The bar at 1440, 1024 and 390 px, and its two boxes | `top-bar.jpg` |
| Pick many: 500 answers, closed, a slow app, none found, left with nothing, sent | `many-390.jpg` |
| Both, dense | `many-bar-dense.jpg` |

## What was read, on 2026-12-27

| Page of the W3C | What it decided |
|---|---|
| [Listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) | `aria-multiselectable`; the arrows move and pick nothing; first the first one that is picked. Buttons for all and for none are "significantly" better than a key |
| [Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) | The focus stays in the field, as in slice 3 |
| [Landmarks](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/) | A native `header` in the body is the banner; one for a page |
| [G1](https://www.w3.org/WAI/WCAG22/Techniques/general/G1) | The first thing that takes the focus is a link to the content, and it moves the focus. It may be seen with the focus alone |
| [WCAG 2.2, 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) | A bar that stays may not cover what has the focus: `scroll-padding-top` |

## Decided

- **Pick many is a part of its own, `multiselect`.** What it does as `combobox` stands one time, in `pick-list.js`. Lost: one part with a switch, whose contract would say "or" in each line.
- **Enter picks, and Space is a letter.** The table of AR-17 has both, for a button that opens a list. Here a person types in a field, and names have spaces.
- **The values stand in a hidden textarea, one on each line,** and at the `formdata` of the browser each becomes an entry of its own, as with a native select. Lost: a hidden input for each value, for the library makes no node; and one text with commas, which a value can have.
- **Words with which something was picked go when the person leaves; words that picked nothing stay and are an error,** as in slice 3.
- **The whole words of one answer pick it and never take it away.**
- **`required` becomes `aria-required`.** The browser would look at the words in the field, and they are no value.
- **The number is loud, and the names stand under the field.** Lost: tags in the field, which are another line of the plan.
- **What is folded in the bar is the same element,** in the row or as a popover. Lost: the pages a second time in a drawer, as other systems do: each link would be there two times, and the mark of the current page too.
- **The search folds before the pages.** The sign of a search is known; the names of the pages are not.
- **Folded, the button says the current page.** Else nobody on a phone sees where they are.
- **It is measured, and no width stands in the CSS.** Three short pages stay in a row where five long ones fold.

## Left out, with its reason

- A greatest number to pick: the app refuses in `partchange`. "Only the picked ones" as a view of the list, and the picked ones first: no case asks for them yet.
- A page in the bar that opens more pages; the way to another product; a key for the search: no case asks for them.
- The main menu at the side: AR-18.5, under this.

## Checks

```
cd ui && npx playwright test lib-multiselect lib-top-bar  # what the parts do
cd ui && npx playwright test front-check -g desk          # planted faults of a look
node docs/plans/ar-18/faults-4.mjs                        # 74 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.5: the menu at the side, and breadcrumbs

To press: `side-crumbs.html`, one file (`build-5.py`). An invented invoice program: in full from 1200 px, a rail from 700 px, over the page under that; what a person chose is kept. The address picks: `side-crumbs.html?size=dense&mode=dark&dir=rtl&rail=1`.

| | |
|---|---|
| The menu at 1440, 1024 and 390 px on one picture for a phone, light and dark. `pictures-5.mjs` stops when something is cut, or does not show what its title says | `phone-5.jpg` |
| In full, the rail with a group open, the words of a row, a phone | `side-menu.jpg` |
| Breadcrumbs, whole and folded | `crumbs.jpg` |
| Both, dense | `side-dense.jpg` |

## What was read, on 2026-12-27

| Page of the W3C | What it decided |
|---|---|
| [Disclosure navigation menu](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/) | A nav with a name, nested lists, buttons with `aria-expanded`, `aria-current="page"`. No role menu. Escape closes a box and the focus goes to its button; a focus that leaves closes it. The arrows are optional, and are left out: Tab reaches all |
| [Breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/) | A nav with a name, `aria-current="page"` at the last step. No keys of its own |

## Decided

- **`side-nav` is a part of its own.** Line 8 of the plan of AR-17 has it as `drawer` with a third state. Lost, for three reasons: a site that has a drawer and no rail would load the code of the boxes and of the tooltip; the contract of the drawer has a scrim, an opener of its own and a close button that a native popover does not need, so nearly each line would say "or"; and a look that does not draw the rail could not say so in a tile of the board. The drawer did not change.
- **One element in three places,** as in the bar at the top: each link stands in the page one time.
- **The words of a row are its tooltip in the rail.** Lost: a tooltip beside each link, for then each word would stand in the page two times.
- **A group in the rail opens beside it.** Lost: a press that unfolds the whole menu, for a person who chose the rail would lose it with each group.
- **A closed group with the current page in it has `aria-current="true"` at its head.** So a screen reader hears it too, and not the eye alone.
- **The app keeps the rail and says at which width it begins.** The library stores nothing.
- **The steps fold in one go, and stand in one list in both places.** Lost: a menu with the same links a second time.
- **The first step and the last two stay** (Carbon). With still no room the last one is cut first, for the heading says it whole.

## Left out, with its reason

- A width that a person drags, a group in a group, a number at a row: no case asks for them yet.

## Checks

```
cd ui && npx playwright test lib-side-nav lib-breadcrumbs  # what the parts do
cd ui && npx playwright test front-check -g desk           # planted faults of a look
node docs/plans/ar-18/faults-5.mjs                         # 61 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.6: many tabs, and the pages of a list

To press: `tabs-pages.html`, one file (`build-6.py`). An invented customer with ten tabs, and four lists: 1 page, 7, 400, and one whose end nobody knows. The address picks: `tabs-pages.html?size=dense&mode=dark&dir=rtl&list=open&at=7&tab=history`.

| | |
|---|---|
| Both parts at 1440 and 390 px on one picture for a phone, light and dark. `pictures-6.mjs` stops when something is cut, or does not show what its title says | `phone-6.jpg` |
| Ten tabs at 700 px, with the first and with the last one chosen; 1024 and 390 px | `tabs-6.jpg` |
| 1 page, 7, 400, and nobody knows how many | `pages-6.jpg`, on a phone `pages-6-390.jpg` |
| Both, dense, at 1440, 1024 and 390 px | `dense-6.jpg` |
| The same page with the parts `tabs` and `pager`, which were there before | `before-after-6.jpg` |

## What was read, on 2026-12-27

| Page of the W3C | What it decided |
|---|---|
| [Tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) | One stop, the arrows go round, Home and End. A panel may show with the focus when it is there at once. A tab list holds tabs: so the button of the menu stands beside it and not in it |
| [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), `aria-current` | `page` is for the current one of a set of links to pages. The numbers here are buttons, as in the systems of AR-17 |

The page of the W3C design system on pagination could not be opened. What the table of AR-17 has from Carbon, Atlassian and Ant Design was taken from there and not read again.

## Decided

- **`many-tabs` is a frame round `tabs`,** which did not change. The plan of AR-17 has it as a state of `tabs`. Lost, for two reasons: each app with three tabs would load the menu and the code of the boxes; and the 14 other looks draw `tabs`, so "not drawn yet" would stand at a state and not at a part.
- **A tab with no room is not seen, and is still there.** Lost: `display: none`, as in `toolbar`. Then an arrow could not go to it, and a screen reader would count seven of ten.
- **The chosen tab comes into the row, and the order stays.** Lost: a row that scrolls to the side, for nobody sees how many are left and which; and the chosen tab at the first place, for then the others jump.
- **After a choice in the menu the focus is at the tab.** Lost: at the button, for the next step of a person is the panel.
- **The two steps stand side by side before the numbers.** Lost: one at each end, as most systems have it. There the step "on" moves when the numbers do, and a person presses it again and again.
- **Seven places, or five where seven have no room.** So the row has one length from page to page, up to the digits that have room in a place. With no known end it grows to seven. A gap never stands for one page alone.
- **The numbers are no way to page 212, a field is.** It is there only when pages are left out. Lost: a menu at the three dots (Carbon), for with 400 pages it has 395 lines.
- **A wrong number is told by the browser,** in the language of the person. Lost: to take the last page for 900 with no word.
- **With no known end there is no last number and no field,** and a gap says that it goes on. When the last page is found the app writes `data-count`.
- **With one page the steps and the numbers go.** How many rows there are, and how many a page has, stay: with fewer rows on a page there may be two.

## Left out, with its reason

- Tabs that one closes, adds or moves; tabs one under the other; a picture in a tab: no case asks for them yet.
- Pages that are links with an address: an app that needs it writes links, or writes the address in `partchange`.

## Checks

```
cd ui && npx playwright test lib-many-tabs lib-pagination  # what the parts do
cd ui && npx playwright test front-check -g desk           # planted faults of a look
node docs/plans/ar-18/faults-6.mjs                         # 56 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.9: nothing here, and a table for work

To press: `work-table.html`, one file (`build-9.py`). 500 invented invoices in 20 columns; the switch shows the four states. The address picks: `work-table.html?size=dense&mode=dark&dir=rtl&is=work&whole=1&rows=1000`.

| | |
|---|---|
| The table, the wait, nothing here and the menu of a row at 390 px, and the table at 1440 px, light and dark. `pictures-9.mjs` stops when something is cut, or does not show what its title says | `phone-9.jpg` |
| The table at 1440, 1024 and 390 px | `table-9.jpg`, dense `dense-9.jpg` |
| The four states at 390 and 1024 px; a wait and a bad end with rows that are there | `states-9.jpg` |
| The same rows in the part `table`, which was there before | `before-after-9.jpg` |

## What was read, on 2026-12-27

| Page of the W3C | What it decided |
|---|---|
| [Table](https://www.w3.org/WAI/ARIA/apg/patterns/table/) and [its example that sorts](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/) | A native table where possible. The state of the order is on the head, and a button fills it. Each control in a table is a stop of its own: with 500 rows that is not taken |
| [Grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) | One stop for all, and the arrows. But each cell takes the focus, and a screen reader leaves its way of reading. So this is no grid; the buttons alone take the arrows, and Page Down goes ten rows |
| [WCAG 2.2, 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) | What has the focus is not under what stays; `scroll-padding` is the way |

What the table of AR-17 has from Carbon, Atlassian and Ant Design was taken from there and not read again.

## Measured

500 rows of 20 columns, 10,966 elements, in the look rcl, with the picture after it; the middle of 5 runs, in ms, in Chromium on 4 cores (`measure-9.mjs`). The least and the most of three measurements: the computer is a shared one, and is not equally fast each time.

| | As it is | 4 times slower |
|---|---|---|
| The rows come | 221 to 351 | 999 to 1,678 |
| Sort by a number | 180 to 316 | 854 to 1,614 |
| Sort by words | 198 to 288 | 777 to 1,184 |
| Whole words | 103 to 180 | 454 to 501 |
| The menu of a row opens | 22 to 31 | 66 to 139 |
| The arrow to the next row | 21 to 31 | 39 to 40 |
| A row goes | 37 to 92 | 158 to 234 |
| Between two pictures while it scrolls | 17 to 49 | 57 to 82 |

With 1,000 rows each takes about two times as long. The library needs about 20 ms of a sort, and the browser the rest, for the layout of the cells. The old part `table` needs 118 where this one needs 147 (without the picture). **The limit in the contract is 500 rows of 20 columns,** and a test holds the sort under 2 seconds, also on a busy computer.

## Decided

- **`work-table` is a frame round `table`,** which did not change. The plan has it as states of `table`, in all looks. Lost, as with `many-tabs`: each small table would load the menu and the wait, and the row asks for rcl alone.
- **With no rows the table goes, heads and all.** Nobody goes through 20 names of columns to hear that there is nothing. While rows are on their way the heads stay, for they are known.
- **Rows that are there stay while new ones load,** also after a bad end. Nothing is dimmed: the words can be read.
- **One line under the table is always there.** The wait, the bad end and the button for whole words stand in it, so nothing moves.
- **Cut words have one button for all of them.** Lost: a tooltip on each cell, for a cell takes no focus and a finger has no hover. A name and a number are never cut.
- **A second column stays only where the rest has room:** what stays takes at most 60 % of the width. On a phone the names and the buttons stay.
- **One menu for all rows.** The app hears the row and the action in one event.
- **`nothing-here` has no code and no picture.** A bad end is not "nothing here": there may be a lot.

## Left out, with its reason

- Rows that one selects, a bar over the table: slices 11 and 12.
- Grey rows while it loads: another line of the plan.
- Only the rows in view: the contract says 500, and the search of the browser finds all of them.

## Checks

```
cd ui && npx playwright test lib-work-table              # what the parts do
cd ui && npx playwright test front-check -g desk         # planted faults of a look
node docs/plans/ar-18/faults-9.mjs                       # 51 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.7: dialog, and a panel beside the page

To press: `dialog-panel.html`, one file (`build-7.py`). An invented list of customers: a row opens the panel, "Change" a dialog, "Delete" a question over it. The address picks: `dialog-panel.html?size=dense&mode=dark&dir=rtl&open=panel,change,question`.

| | |
|---|---|
| Both parts at 1440 and 390 px on one picture for a phone, light and dark. `pictures-7.mjs` stops when something is cut, or does not show what its title says | `phone-7.jpg` |
| The panel at 1440, 1024 and 390 px | `panel-7.jpg` |
| Two over each other, a few fields, long words | `dialog-7.jpg`, on a phone `dialog-7-390.jpg` |
| Both, dense, at 1440, 1024 and 390 px | `dense-7.jpg` |
| The same page with the part `sheet`, which was there before | `before-after-7.jpg` |

## What was read, on 2026-12-27

| Page of the W3C | What it decided |
|---|---|
| [Dialog (modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | Tab goes round, Escape closes, the focus goes back to the opener or to what follows from the work. The first focus depends on what is in it: for a step that nobody takes back, the button that costs least; with long words, so that their beginning stays in view |
| [Alert dialog](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/) | A question has this role, and its text is read with its name |

The W3C has no pattern for a panel that leaves the page in use, and the table of AR-17 found no page that says what Escape does there.

## Decided

- **Two parts, one code.** `modal()` in `sheet.js` has what the three do in one way. The plan wanted a place and a size as states of `sheet`. Lost, for one reason: 14 looks draw `sheet`, so "not drawn yet" would stand at a state and not at a part.
- **Where the focus goes first.** The systems do not agree. Here: the first field; in a question the way out; with long words the text itself, so the arrows scroll it. Lost: always the cross.
- **A click beside it closes a dialog only when nothing is lost by that.** With a field in it, or as a question, it stays. Lost: always, as `sheet` does.
- **The app can say no to each way out** in `partchange`, for words that were typed and not kept.
- **The panel is the native dialog in both places:** `show()` beside the page, `showModal()` over it. A window that gets narrower moves it, and it keeps the words, the place and the focus. Lost: to close it, for a task would be gone when a tablet is turned.
- **While a dialog is over the panel, it waits with its new place** until that one is closed: opened anew it would lie over the dialog.
- **Escape is for the panel only while the focus is in it.** In the page it belongs to the page.
- **Another row takes the panel over,** and the focus goes back to that row. The same row closes it.
- **The focus goes to the heading of the panel,** which says what it is about. The table of AR-17 has "the first item": here that would be the cross.
- **The page gets narrower and nothing is covered.** The app says from which width there is room, as with the menu at the side.
- **The buttons fill the foot from edge to edge,** each as wide as the next. What costs something has the thick line of `danger`; red stays the sign for what is picked.

## Left out, with its reason

- A width that a person drags: no case asks for it yet.
- Many steps in one dialog: the app writes the next one into it and brings the focus to its heading.
- A state "busy" of the whole box: the button that works says it.
# AR-18.13: help button, and split button

To press: `help-split.html`, one file (`build-13.py`). An invented invoice with help at three fields and two split buttons, for a finger and dense, light and dark. The address picks: `help-split.html?size=dense&mode=dark&dir=rtl`.

| | |
|---|---|
| Both parts open at 390 px, light and dark. `pictures-13.mjs` stops when something is cut, or does not show what its title says | `phone-13.jpg` |
| Both parts open at 1440 px, for a finger and dense | `desk-13.jpg` |
| At 1024 px; busy; dense; from right to left | `sizes-13.jpg` |
| The same page with a hint under each field and a button for each way, at 390, 1024 and 1440 px | `before-after-13.jpg` |

## What was read, on 2026-12-28

| Page | What it decided |
|---|---|
| W3C, [Disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) | The help is one that hangs: a button with `aria-expanded` and `aria-controls`; Enter and Space open and close it. The W3C has no pattern for a toggletip |
| W3C, [Tooltip](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) | A tooltip takes no focus and holds nothing to press. So help with a link is another part |
| W3C, [Menu button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) | The keys of the arrow; `menu` had them already |
| Carbon, [Toggletip](https://www.carbondesignsystem.com/building-blocks/core/components/toggletip/accessibility) | The focus stays at the button. Tab goes into the box when there is something to press, else it closes the box and goes on |
| Carbon, [Menu buttons](https://www.carbondesignsystem.com/building-blocks/core/components/menu-buttons/accessibility) | Two stops of the Tab key; Escape gives the focus back to the arrow |

What the table of AR-17 has from Fluent (the main action is not in the menu again) and Material 3 was taken from there and not read again.

## Decided

- **The help does not move the focus and is not a dialog.** Lost: the focus in the box, which is read at once, but then the second press does not close it. The words are the next thing in the page.
- **It closes when the focus goes on, also with words alone.** `popover` stays then; here it would lie over the next field.
- **In rcl the sign stands at the end of the line of the field,** where a select has its own. Lost: beside the label, for 44 px make that row higher than the one of its neighbour.
- **The menu of a split button hangs on both buttons** and is as wide as both or wider. Lost: on the arrow alone, where it begins in the middle of the control.
- **While the main action is busy the arrow is off.** Two ways to send at the same time send two times.
- **The main button never changes.** Lost: it takes the last way, as some have it: a person then sends what another day asked for.
- **`data-from="end"`** on a box: it ends where its button ends. The app writes it, so no box that is there today moves.

## Left out, with its reason

- A help with a title, a picture or two styles: no case asks for them. For settings there is `popover`.
- A split button as a tool in `toolbar`: that row has its own menu.

## Checks

```
cd ui && npx playwright test lib-dialog lib-side-panel    # what the parts do
cd ui && npx playwright test front-check -g desk          # planted faults of a look
node docs/plans/ar-18/faults-7.mjs                        # 63 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.10: rows to tick, and one line to act on many

To press: `pick-rows.html`, one file (`build-10.py`). 214 invented invoices on pages of 25. The address picks: `pick-rows.html?size=dense&mode=dark&dir=rtl&ticked=page` (or `ticked=all`, or numbers: `ticked=1213,1211`).

| | |
|---|---|
| Two ticked, none, the whole page with the menu open, at 390 px; and at 1440 px; light and dark. `pictures-10.mjs` stops when something is cut, or the line does not say what the title says | `phone-10.jpg` |
| At 1440 and 1024 px | `ticks-10.jpg`, dense `dense-10.jpg` |
| The work table with no ticks, as it was | `before-after-10.jpg` |

## What was read, on 2026-12-27

| Page of the W3C | What it decided |
|---|---|
| [Checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/) | Space ticks; the box in the head is mixed when some are on. A native box says it by itself |
| [Listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) | Shift with Space takes all from the last one to this one; Shift with an arrow; Control and A |
| [Grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) | "Extends selection" for Shift with an arrow: so it only adds, and does not turn a tick off |
| [Toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) | The tools are one stop |
| [WCAG 2.2, 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) | How many are ticked is told without the focus: a status |

What the table of AR-17 has from Carbon, React Spectrum and Ant Design was taken from there and not read again. Escape that takes the ticks away is from React Spectrum.

## Decided

- **What is ticked is a list of values** in a hidden field, and not a state of the rows. So page 3 knows page 1, and it can go out with a form. Its price: a value whose row the app took away stays until the app says `pick(el)`.
- **The line is always there.** Lost: a bar that comes over the head of the table, or pushes the rows down. It costs 46 px.
- **All of the list is a second wish,** after all of this page. The library then says `all` and what is not in it; it does not load 4,000 rows.
- **The words are the app's,** one for each plural (`Intl.PluralRules`). The line says each change one time, also for 500 rows.
- **The ticks are a column of their own,** before the names. Lost: a tick in the cell of the name, which saves 44 px on a phone and puts "checkbox" into the name of each row for a screen reader.
- **All ticks are one stop of the Tab key,** as the buttons of the rows are.
- **The menu of a row stays on** while rows are ticked. Carbon turns it off; its name says which row it is for.
- **`act-on-many` stands in the group "Lists and data",** beside `pick-rows`, for it works with a list alone. Lost: "Actions", where the alphabet makes it the first tile of the board, and 14 looks do not draw it yet.
- **`pick-rows` and not `tick-rows`:** `tick-row` is another part.

## Checks

```
cd ui && npx playwright test lib-pick-rows               # what the parts do
cd ui && npx playwright test front-check -g desk         # planted faults of a look
node docs/plans/ar-18/faults-10.mjs                      # 74 planted faults of the library, each is found
cd ui && npx playwright test lib-help-button lib-split-button   # what the parts do
cd ui && npx playwright test front-check -g desk                # planted faults of a look
node docs/plans/ar-18/faults-13.mjs                             # 28 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.8: progress bar, and waiting

To press: `waiting.html`, one file (`build-8.py`). An invented app: 12 files, a report, an address, a list. "Let it fail" gives a bad end, and the line at the foot says what a screen reader hears. The address picks: `waiting.html?size=dense&mode=dark&dir=rtl&slow=3`.

| | |
|---|---|
| The main things of both parts on one picture for a phone, light and dark, each whole. `pictures-8.mjs` stops when something is cut, or does not show what its title says | `phone-8.jpg` |
| Each state of both parts | `waiting-390.jpg` for a finger, `waiting-dense.jpg` |
| The same page with no drawing, and with it | `before-after-8.jpg` |

## What was read, on 2026-12-27

| Page of the W3C | What it decided |
|---|---|
| [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), progressbar | The native element has this role. With no known amount there is no value. A bar needs a name. What loads has `aria-busy` until it is there |
| The same, status and `aria-busy` | A status is polite and is read whole. A screen reader may keep still about what is in a busy box: so the words stand beside what loads and not in it |
| [WCAG 2.2, 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) | The end of a wait must be told, also when what one sees is only that the words are gone; a line that nobody sees is enough. It warns of an app that talks too much |

What the table of AR-17 has from Atlassian (a second before it shows) and Carbon (the end is told, the small one is polite) was taken from there and not read again.

## Decided

- **The start and the end are said, and no step.** The page of the W3C has an example where the steps are said now and then. Lost, for the row asks for this, and a person who wants to know goes to the bar and hears "3 of 12".
- **The app says that it is done.** Lost: a full bar is the end, for after the last file there can be more to do.
- **One word for the state, `data-is`,** as `work-steps` has it. The library shows the line of that word.
- **The words are seen as they are heard.** Only the good end of a wait is heard alone: the thing itself is there to see.
- **A wait of less than a second shows nothing, and its end is said.** A person who does not see the page has pressed something, and must hear that it worked.
- **A polite line for a bad end too.** What stops a person is an `alert` of the app.
- **No ring that turns.** rcl has squares, and the red goes from one to the next. For less motion it stands still, and is still told from a bar that is a quarter full.

## Left out, with its reason

- A button to try again in the part: it would go when the work begins, and take the focus with it. The app's button stays beside the part.
- Grey forms while data comes: another line of the plan.
- A cover over the whole page: the rest can be used meanwhile.

## Checks

```
cd ui && npx playwright test lib-waiting                  # what the parts do
cd ui && npx playwright test front-check -g desk          # planted faults of a look
node docs/plans/ar-18/faults-8.mjs                        # 26 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.11: a bar over a table, and the facts of a record

To press: `table-facts.html`, one file (`build-11.py`). 240 invented invoices: the search and the filters work, and "Open" in the menu of a row shows its facts. The address picks: `table-facts.html?size=dense&mode=dark&dir=rtl&on=late&q=mill&open=1230&names=side`.

| | |
|---|---|
| The bar, the table and one invoice at 390 px, the filters, nothing is like this, and the page at 1440 px, light and dark. `pictures-11.mjs` stops when something is cut, or does not show what its title says | `phone-11.jpg` |
| 1440 and 1024 px | `desktop-11.jpg`, dense `dense-11.jpg` |
| The same page with the parts that were there before, `search` and `row` | `before-after-11.jpg` |

## What was read, on 2026-12-27

| Page | What it decided |
|---|---|
| [WCAG 2.2, 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) | How many rows are left is a status: heard, with no focus |
| [Toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) | One stop for the tools. A text field takes the arrows for itself, so the search stands beside the toolbar and not in it |
| [Search landmark](https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/examples/search.html) | The search is a form with the role search, as the part `search` has it |
| [H40 of WCAG](https://www.w3.org/WAI/WCAG22/Techniques/html/H40) | `dl`, `dt` and `dd` for a name with its value |
| [Carbon, data table](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/usage) | The bar is as dense as its table; five tools at most, the rest in a menu; the actions for ticked rows come at the top of the table |

The page of HTML itself was not open from here, so a `div` round each `dt` and `dd` was tried and not read: axe finds nothing, and Chromium tells the pairs.

## Decided

- **The bar ties parts together that were there:** `search`, `toolbar`, `tag`. It adds the number of rows, one press for all filters, and the focus.
- **Two lines, and the second is always there:** with no filter it says how many rows there are. So on a desktop the first filter moves nothing.
- **"Take all away" shows from two filters on.** For one its own cross is enough.
- **What goes gives the focus to the number of rows.** Lost: the search, which opens the keyboard of a phone.
- **`instead` is a place and not a part.** The search and the tools keep their room under it, so nothing moves. The part `act-on-many` of AR-18.10 fits in it, and is tested there.
- **The search has no words over it,** as in `top-bar`: the lens, words in the field, and a name for a screen reader.
- **`record-facts` has no code, and asks its own room and not the window:** so it is right in a panel too. Lost: an app that says how many columns.
- **What is not there says so in words.** A dash is not heard.

## Left out, with its reason

- Rows that one ticks and the actions for them: AR-18.10. A "+3" for many filters: no case asks for it yet.
- Facts to change in their place: another line of the plan.

## Checks

```
cd ui && npx playwright test lib-table-bar               # what the parts do
cd ui && npx playwright test front-check -g desk         # planted faults of a look
node docs/plans/ar-18/faults-11.mjs                      # 43 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.12: state

To press: `state.html`, one file (`build-12.py`). Ten invented invoices and one record; "Mark as paid" in the menu of a row changes its state, and the line at the foot is what a screen reader hears. The address picks: `state.html?size=dense&mode=dark&dir=rtl&grey=1&old=1` (grey: with no colour; old: the word alone).

| | |
|---|---|
| Before, after, and after with the colour taken out, at 390 px, and the six kinds, light and dark. `pictures-12.mjs` stops when a state is cut or has no sign | `phone-12.jpg` |
| 1440 px, and dense at 1024 px | `desktop-12.jpg` |
| The word alone and the new part at 1440 px | `before-after-12.jpg` |
| One that was changed, and from right to left | `more-12.jpg` |

## What was read, on 2026-12-28

| Page of the W3C | What it decided |
|---|---|
| [WCAG 2.2, 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) | Another thing that one sees stands beside the colour: here the word, and the form of the sign |
| [WCAG 2.2, 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) | A sign has 3:1, and no thin lines: the ring is 2 px |
| [WCAG 2.2, 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) | A change that comes with no focus is told from a line with a role |

What the table of AR-17 has from Carbon, Atlassian and React Spectrum (two of three signs at least, no focus, never colour alone) was taken from there and not read again.

## Decided

- **A word and a sign, with no ground and no line.** Lost: the filled label of Atlassian. In a table of 500 rows it is 500 coloured boxes, and it looks like a tag.
- **Six kinds: none, `info`, `work`, `success`, `warning`, `fault`.** Four have the names that `alert` has, and the forms of its signs, so a person learns them once.
- **The red is for a fault alone.** The other five have the full ink and differ in form.
- **No role on the part.** The table of AR-17 has one for a state that changes. "Paid" alone does not say what is paid, so the line of the app says "Invoice 1042: paid".
- **The sign is 16 px, also when dense.** The words are 14 px there, and a smaller sign loses its form.
- **No code.** The sign is drawn from the attribute; the app writes no picture.
- **A word is never broken into letters** in a narrow column: the column gets the width of the longest word.

## Left out, with its reason

- A state that one can press to change it: a menu of the row does that.
- A sign with no word: nobody hears it.

## Checks

```
cd ui && npx playwright test lib-state                   # how it is read
cd ui && npx playwright test front-check -g desk         # planted faults of a look
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.14: right click, and a field with extras

To press: `right-field.html`, one file (`build-14.py`). Ten invented invoices, a parcel and its files. A right click on a row or on a file, a hold of a finger, Shift+F10 on its button and the button itself open one menu; the line at the foot says what the app heard. The address picks: `right-field.html?size=dense&mode=dark&dir=rtl&grey=1&old=1` (grey: with no colour; old: before this step).

| | |
|---|---|
| Before and after at 390 px, the fields, and the list of files, light and dark. `pictures-14.mjs` stops when a menu does not begin at the point, or something is cut | `phone-14.jpg` |
| 1440 px, and dense at 1024 px | `desktop-14.jpg` |
| Before and after at 1440 px | `before-after-14.jpg` |
| Each state of the fields, the colour taken out, and from right to left | `more-14.jpg` |

## What was read, on 2026-12-28

| Page of the W3C | What it decided |
|---|---|
| [Menu and menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/) | A menu can be opened by a command "such as Shift + F10", and it is then the same pattern: its keys and roles are those of `menu` |
| [Keyboard interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/) | Shift+F10 opens it on Windows and Linux. For a Mac the table has no key: there the button is the way |
| [Pointer Events 3](https://www.w3.org/TR/pointerevents3/) | `contextmenu` comes from the keyboard too, so the point is not always that of a mouse. The end of a press can be given to another element |
| [WCAG 2.2, 2.5.2](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html) | Opening the menu does nothing yet, and it can be closed again; an item acts at the end of the press |
| [Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) | A button that is on or off keeps its name: "Show the password", on |
| [WCAG 2.2, 3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html) | A button that shows the password helps a person who types with difficulty. Nothing may stop a paste |
| [WCAG 2.2, 3.3.2](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) | A label or a hint says the format that is asked for: so the unit is in one of the two as words |

What the table of AR-17 has from Carbon, Material and React Spectrum (one setting for the right click, the hold and the keys; the name of the button tells the action) was taken from there and not read again.

## Decided

- **The library presses the button of the thing, and hangs its menu at the point.** So it is the same menu in all four ways, with its name, its state and its app. Lost: a menu with a name in an attribute of each thing, which can be another one than that of the button, or one that no button opens.
- **When the app draws the things again, an open menu stays with the button of the same value,** and closes when there is none. Before it went to the first button, so a choice was for the wrong thing.
- **With no button in the thing nothing opens,** and the browser shows its own menu. A way that nobody sees must not be the only one.
- **The browser keeps its menu** on a link, in a field, on words that are marked, and with Shift. Lost: one rule with no exception; a person then cannot open a link in a new window, or paste.
- **The thing whose menu is open keeps its ground,** and its button is on the full tone: at the mouse the menu does not touch the button, and one must see what it is for.
- **The menu begins 4 px under the point,** so the mouse is on no item yet.
- **The unit is not heard, and the label says it.** Lost: the unit as a part of the description; a screen reader reads "kg" as two letters.
- **The focus stays in the field** when the eye is pressed with a mouse or a finger, so the keyboard of a phone stays open.
- **The eye has the red point when the words are seen,** as each thing that is on in this look, and it is struck out when they are not.

## Left out, with its reason

- A counter of letters: it has an error of its own, and must not speak at each letter. It is in the backlog (`docs/NEXT.md`).
- A button that empties the field: `search` has it.
- A unit that one picks: that is a `select` with a label of its own.
- A right click for many rows with a tick: no case asks for it yet.

## Checks

```
cd ui && npx playwright test lib-right-click lib-field-extras   # what the parts do
cd ui && npx playwright test front-check -g desk                # planted faults of a look
node docs/plans/ar-18/faults-14.mjs                             # 39 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.15: number, and switch in a form

To press: `number-switch.html`, one file (`build-15.py`). A form that sends some boxes, with two numbers and three switches. Beside it stands what is in the form now, read with `FormData`. The address picks: `number-switch.html?size=dense&mode=dark&dir=rtl&grey=1&old=1` (grey: with no colour; old: before this step).

| | |
|---|---|
| Before and after at 390 px, and a wrong form, light and dark. `pictures-15.mjs` stops when the form would send something else than what was pressed, or something is cut | `phone-15.jpg` |
| Before and after at 1440 px, dense at 1024 px, and from right to left with the colour taken out | `desktop-15.jpg` |

## What was read, on 2026-12-28

| Page of the W3C | What it decided |
|---|---|
| [Spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/) | The arrows go one step, the page keys a larger one. The input is the only stop of the Tab key. "Be sure that JavaScript does not interfere with browser-provided text editing functions" |
| [Switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/) | Space turns it; Enter is a choice. The name does not change with the state |
| [Switch from a native checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/switch/examples/switch-checkbox/) | `input type="checkbox"` with `role="switch"` uses its own `checked`, and no `aria-checked` |

## Decided

- **Both are the browser's own fields.** The value, the reset, `required`, a fieldset that is off: nothing of that is ours, so nothing of it can differ. The tests hold each beside a plain twin.
- **Two new parts, and no new state of `switch`.** `switch` acts at once and is drawn in all looks; this one waits for Save, and has a hint and an error.
- **The browser counts.** A press asks a copy of the input for its next value, so min, max and step hold, and 0.1 and 0.5 are 0.6.
- **Home and End stay with the caret.** The pattern has both ways, and this is a field in which one types.
- **What a person types is never changed.** 40 stays 40 and gets its error; one press on minus goes to 12.
- **`data-by`: one press can be more than the smallest step.** A price takes cents, and nobody presses a cent.
- **Enter sends the form from the switch,** as from each field beside it. Lost: Enter turns it, as in `switch`; a person would then have one field that is not like the others.
- **With a mouse the focus goes to the number, with a finger it stays:** a keyboard over the page is not what a press on plus asks for.
- **A wheel scrolls the page.** For that one turn the input is read only; to stop the wheel would stop the page too.

## Left out, with its reason

- A button that goes on while it is held: a number that is far is typed.
- A unit in the line: `field-extras` has it for a typed number. It is in the backlog (`docs/NEXT.md`).
- A word that is sent for "off": a checkbox sends none, and the server knows it by that.

## Checks

```
cd ui && npx playwright test lib-number-field lib-switch-field  # what the parts do
cd ui && npx playwright test front-check -g desk                # planted faults of a look
node docs/plans/ar-18/faults-15.mjs                             # 34 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.33: commands, and a tour

To press: `find-round.html`, one file (`build-33.py`). The orders of a bakery: press Ctrl K, type three letters, press Enter; then "Show me round". The address picks: `find-round.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&find=1&type=new&round=2` (what each says stands in `build-33.py`; old: before this step).

| | |
|---|---|
| Before and after at 390 px: the page, the list, three letters, another word, nothing found, the three steps, at 320 px, and with the colour taken out, light and dark. `pictures-33.mjs` stops when a box goes out of the window, when the wrong command is marked, or when a box of the tour lies over its thing | `phone-33.jpg` |
| Before and after at 1440 px, and at 1024 px for a finger and from right to left | `desktop-33.jpg` |

## What was read, on 2026-12-28

| Page | What it decided |
|---|---|
| [Combobox of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) | The roles, the arrows, Enter; the focus stays in the field; Home and End may be of the words |
| [Dialog of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | Tab stays in it, Escape closes it, the focus goes back; when what had it is gone, to something that makes sense |
| [WCAG 2.2, Character Key Shortcuts](https://www.w3.org/TR/WCAG22/) | A key of one letter alone needs a way to turn it off. So the key has Ctrl, and there is none without `data-key` |
| [Atlassian, spotlight](https://atlassian.design/components/spotlight/usage) | Three steps at the most, a count, Back from the second step on, Next and at the end Done, a cross at the upper corner |
| [Ant Design, tour](https://ant.design/components/tour/) | A veil, a step about nothing in the middle, the thing comes into view, under it when there is room |

Not read, for this session could not reach it: the pages of MDN.

## Decided

- **The list closes, the focus goes back, and then the command runs.** Lost: to run it first. A command that opens a dialog would lose the focus to what had it before.
- **One is always marked,** the first that can run. Letters, Enter, done. When answers of a server come later the mark stays where it was: Enter is for what a person saw.
- **A letter counts at the beginning of a word,** and in the middle only when nothing begins with it. Lost: any letters in a row, which finds much that nobody meant.
- **The same key closes it.** Under a dialog that waits for an answer it opens nothing.
- **A command is a button, and a page is a link.** So Ctrl and a press opens a page in a new tab.
- **The page waits while the tour is open.** Lost: a page that stays in use, as in Atlassian's first step. A press on a menu in the middle of a step takes away what the box speaks of, and with keys alone nobody knows where the focus is.
- **The focus is in the first box too.** Atlassian leaves it in the page there; then a person with a keyboard does not hear that something came.
- **A press beside the box ends nothing.** A new person presses the thing that is shown.
- **A step whose thing is not on this screen is left out,** and the count knows it. Lost: a box in the middle that speaks of something nobody sees.

## Left out, with its reason

- Commands that were used last: the app keeps them and writes the group.
- Arrows for the steps of a tour: Enter goes on, and an arrow is of the screen reader.
- A tour over more than one page, and one that opens a menu: no case yet.

## Checks

```
cd ui && npx playwright test lib-commands lib-tour              # what the parts do
cd ui && npx playwright test front-check -g desk                # planted faults of a look
node docs/plans/ar-18/faults-33.mjs                             # 84 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.32: pick in levels, and product menu

To press: `levels-products.html`, one file (`build-32.py`). One visit of a van: the street that it goes to, and the way to the other products. The streets of Lisbon come late. The address picks: `levels-products.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&open=1&none=1&far=1&wrong=1&menu=1&all=1` (what each says stands in `build-32.py`; old: before this step).

| | |
|---|---|
| Before and after at 390 px: the visit, one level, the first level, one on its way, saved with no street, the products, all of them, at 320 px, and with the colour taken out, light and dark. `pictures-32.mjs` stops when a thing goes out of the window, when a letter is smaller than 14 px, or when the wrong number of levels or products stands there | `phone-32.jpg` |
| Before and after at 1440 px, and at 1024 px for a finger, dense, on its way, wrong, and from right to left | `desktop-32.jpg` |

**The case of the levels:** three selects one after the other. A person changes the country, and the town and the street under it are wrong, but they still stand there.

## What was read, on 2026-12-28

| Page | What it decided |
|---|---|
| [Tree view of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/) | The roles, `aria-expanded` on branches alone, `aria-level`, Home, End, the first letters, one stop, and that one comes in at the chosen one |
| [Combobox of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) | The button is a combobox with `aria-haspopup="tree"`; the arrow down opens it, Escape closes it and gives the focus back |
| [Ant Design, cascader](https://ant.design/components/cascader/) | A level opens by a press and not by the mouse over it; the way stands in the field; levels that come later. No word on keys there |
| [Carbon, right panel](https://www.carbondesignsystem.com/building-blocks/core/components/ui-shell-right-panel/accessibility) | A nav with a list, a cross while it is open, and a link or Escape closes it. Where the focus goes then it does not say |
| [Disclosure navigation of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/) | No role menu. Escape gives the focus to the button, and a focus that leaves closes the box. The arrows are optional, and are left out, as in the top bar |

## Decided

- **The focus goes back to the button, each time:** after a choice, after Escape, after a link that the app takes. The pages that were read leave it open for a link.
- **Right opens a branch and goes in at once.** The W3C asks for two presses. The next level is a column of its own, and there is nothing to do between the two.
- **Left closes the level that one leaves.** So the columns always say where one is.
- **The focus itself goes into the box.** The page of the W3C keeps it in the field and points with `aria-activedescendant`; that is for a field in which one types.
- **Room is asked for all levels that there can be,** and not for those that are open. Lost: two columns that turn into one level at the third step.
- **An end alone is taken.** For all of Porto the app writes an option. Lost: a branch that one press opens and another one takes.
- **The value is that of a native input that nobody sees.** So `field` and `form` say that it is missing as for each other field, and a focus for it goes on to the button.
- **The product of now is in the list, and marked.** Lost: to leave it out, for then the places change from product to product.
- **The seldom products come after a press, and are away the next time.** Is the one of now among them, they always show.

## Left out, with its reason

- A level that opens when the mouse goes over it: a hand that shakes opens the wrong one, and a finger has no such thing.
- A search in all levels, and many things at once: in the backlog (`docs/NEXT.md`).
- A picture for each product: the firm has none, and two letters in a square say less than the name.

## Checks

```
cd ui && npx playwright test lib-pick-in-levels lib-product-menu    # what the parts do
cd ui && npx playwright test front-check -g desk                    # planted faults of a look
node docs/plans/ar-18/faults-32.mjs                                 # 63 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.31: button group, and time

To press: `answer-time.html`, one file (`build-31.py`). One order of a bakery that somebody must answer: when it is picked up, and approve, send back or decline. The address picks: `answer-time.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&open=1&busy=1&wrong=1&said=1` (what each says stands in `build-31.py`; old: before this step).

| | |
|---|---|
| Before and after at 390 px: the order, the times open, Decline on its way, a taken time that was typed, approved, at 320 px, in 12 hours, and with the colour taken out, light and dark. `pictures-31.mjs` stops when a thing goes out of the window, or when the wrong buttons wait | `phone-31.jpg` |
| Before and after at 1440 px, and at 1024 px for a finger, dense, wrong, and from right to left | `desktop-31.jpg` |

**The case of the group:** a person presses Decline, nothing seems to happen, and they press Approve. Now yes and no to the same order are both sent.

## What was read, on 2026-12-28

| Page | What it decided |
|---|---|
| [Carbon, button](https://www.carbondesignsystem.com/building-blocks/core/components/button/guidelines) | Two or three buttons, all of one width, that of the longest word. Under each other the main one is on top |
| [React Spectrum, button group](https://react-spectrum.adobe.com/ButtonGroup) | With no room it goes under each other by itself |
| [Listbox of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) | The roles; the focus comes in at the chosen one; Home, End and the first letters. Going there does not have to choose |
| [Atlassian, date and time](https://atlassian.design/components/datetime-picker/usage) | Typing is always there beside the list, the button has a name of its own, and a time that is off needs words when it is typed |
| [React Spectrum, time field](https://react-spectrum.adobe.com/TimeField) | 12 or 24 hours comes from the language of the person |

Not read, for this session could not reach it: the page of MDN about the native time input. What stands here about min later than max, and about step, was tried in Chromium.

## Decided

- **While one button is busy no press comes through,** also not a second one on the busy button. Lost: to leave it to each app, which forgets it.
- **All in one line, or all under each other.** Lost: two and one, which looks as if the third was of another kind.
- **The main one first, at the left and on top.** The library has it so for all buttons.
- **No choice in it.** What stays chosen is `choice`, and it goes out with a form.
- **The native time input stays, and a box stands beside it.** Lost: a text field that guesses what "930" means, for then the wheel of a phone goes, and what a person typed is changed.
- **The app writes the times, and the library their words.** So a taken time can stand there, struck out. Lost: a list that the library makes from a step, which knows of nothing that is taken.
- **Four in a line, and not one long column.** A whole day is seen with no scrolling. The arrows up and down go a line, and left and right one time, as in the calendar. The W3C has no pattern for a listbox in lines.
- **The browser says what is off.** A copy of the input is asked for each time, so min, max, step and a night are judged as they are when a person types.

## Left out, with its reason

- A clock face to turn: typing is quicker, and no page that was read needs it for a desktop.
- A time zone: the hint says it.
- A first and a last time that belong together: no case asks for it yet. In the backlog (`docs/NEXT.md`).
- Buttons with a gap between them: a look can draw it, and rcl does not.

## Checks

```
cd ui && npx playwright test lib-button-group lib-time-field    # what the parts do
cd ui && npx playwright test front-check -g desk                # planted faults of a look
node docs/plans/ar-18/faults-31.mjs                             # 59 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.30: error page, and used space

To press: `no-page-space.html`, one file (`build-30.py`). An app of a bakery that comes to a page that does not open, and its page of the used space; "Add a file" fills the first bar. The address picks: `no-page-space.html?at=space&size=dense&mode=dark&dir=rtl&grey=1&old=1&vain=1` (at: missing, closed, fault or space; the others stand in `build-30.py`; old: before this step).

| | |
|---|---|
| Before and after at 390 px: not found, no right, a fault after a try in vain, the used space, and with the colour taken out, light and dark. `pictures-30.mjs` stops when a thing goes out of the window, or when a space does not stand as its number says | `phone-30.jpg` |
| Before and after at 1440 px, and at 1024 px dense, from right to left, and with the colour taken out | `desktop-30.jpg` |

## What was read, on 2026-12-28

| Page | What it decided |
|---|---|
| [GOV.UK, page not found](https://design-system.service.gov.uk/patterns/page-not-found-pages/) | What was looked for, why it may not be there, and a way on |
| [GOV.UK, a problem with the service](https://design-system.service.gov.uk/patterns/problem-with-the-service-pages/) | No "500", and no red text. Say what became of what a person wrote |
| [Ant Design, result](https://ant.design/components/result/) | Three of its kinds are web errors: 404, 403, 500. A large sign, a title, a line, one or two buttons |
| [Atlassian, empty state](https://atlassian.design/components/empty-state/usage) | It says why and what to do next, with few buttons; a picture that is only for looks has no words |
| [Carbon, empty states](https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states) | No right to see: say how to ask for it |
| [Meter of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/meter/) | A meter and no progress bar, for no job goes to its end here. The value in words where a percent says little. No key |
| [ARIA in HTML](https://www.w3.org/TR/html-aria/) | The native `meter` may have `aria-valuetext`, and no max of its own |
| [React Spectrum, meter](https://react-spectrum.adobe.com/Meter) | "Storage space" is its example; the words of the value can be of the app |

The HTML standard could not be reached from here: that `value` of a meter never gives more than its `max` was seen in Chromium. From memory, as `docs/plans/ar-17/README.md` has it: the focus goes to the title after a change of page.

## Decided

- **The title says it in words, and the number is not there.** Lost: a large 404. It says nothing to a person.
- **Three kinds, by what a person can do:** go on, ask for the right, try again. Lost: seven kinds, as in Ant Design.
- **The try is on the page,** and in vain it says so where one looks. Lost: "load the page again", which loses what the person sees.
- **The app moves the focus and writes the title of the document,** as `page-head` has it. Lost: the library does it, for it cannot know if the page came new from the server.
- **After a good try nothing is said:** the page that comes says it. Lost: the first words back, which were heard once more.
- **The app says from where on it is nearly full** (`high`). Lost: 90 % for all: a place that fills with films needs it sooner.
- **More than full is a state of its own.** The number is read as it is written, for the browser cuts it at the end.
- **In a table nothing speaks by itself.** The state is heard with the bar.
- **The look: one kind of block for both.** Twelve make a wall, and one is missing, shut or fallen. Twenty make a bar. Lost: a drawing of a person or a thing, for it is a joke for one who came for work.

## Left out, with its reason

- A page for "done": no case, and `toast` says it on the spot.
- What takes the room, as pieces in the bar: each would need a colour of its own, and the look has one. A table with a small bar in each row says it.
- A level with its middle: no case of a used space has one.

## Checks

```
cd ui && npx playwright test lib-error-page lib-used-space      # what the parts do
cd ui && npx playwright test front-check -g desk                # planted faults of a look
node docs/plans/ar-18/faults-30.mjs                             # 44 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.29: several notes, and grey forms

To press: `notes-grey.html`, one file (`build-29.py`). The orders of a bakery for tomorrow: they come after a moment, and each one that is taken off can come back. The address picks: `notes-grey.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&stay=1&fail=1&off=3&all=1` (what each says stands in `build-29.py`; old: before this step).

| | |
|---|---|
| Before and after at 390 px: the wait, the orders, three and five taken off, all notes open, a bad end, and with the colour taken out, light and dark. `pictures-29.mjs` stops when the line under the list moves, or when an Undo is not there | `phone-29.jpg` |
| Before and after at 1440 px, and at 1024 px for a finger, dense, and from right to left | `desktop-29.jpg` |

## What was read, on 2026-12-28

| Page | What it decided |
|---|---|
| [WCAG 2.2, 2.2.1](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) | A time that runs out is right only when the same thing can be done another way. The Undo is often the only way, so it has no time |
| [React Spectrum, toast](https://react-spectrum.adobe.com/Toast) | One with an action does not go by itself; the time stops with the pointer or the focus in it |
| [Atlassian, flag](https://atlassian.design/components/flag/usage) | The newest stands on top |
| [Fluent 2, toast](https://fluent2.microsoft.design/components/web/react/core/toast/usage) | Not more than four at once |
| [Alert of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) | A message does not take the focus |
| [Atlassian, skeleton](https://atlassian.design/components/skeleton/usage) | The same size as what comes, and away at once |
| [Fluent 2, skeleton](https://fluent2.microsoft.design/components/web/react/core/skeleton/usage) | `aria-busy`, one live region and not many, and the focus is not disturbed |
| [Carbon, loading](https://www.carbondesignsystem.com/building-blocks/core/patterns/loading) | For the first load, and not for buttons and menus |

The page of Material 3 needs a script to be read, so it decided nothing here.

## Decided

- **A part of its own, and not a `toast` that grew.** `toast` is drawn in each look and stays as it is.
- **An Undo has no time.** Lost: more seconds. Nobody knows how many are enough.
- **The older ones fold, and none goes.** Lost: the fourth one waits until there is room, for then a person hears late what is done.
- **The newest on top, at the lower edge.** What stands there does not move when one comes, so a press on Undo is for the note that one saw.
- **Escape closes nothing.** In a `toast` it closes the note; here an Undo would go with it.
- **F8 goes to the notes.** One key with no letter, so it is in the way of no text. The app can take another, or none.
- **The library copies the last empty note of the markup,** and takes a closed one out of the page. Lost: a fixed number, for then one has to go; and a closed note that is used again, for an answer that comes late then takes the wrong one away.
- **The grey stands only in an empty place.** Lost: grey over rows that one reads.
- **The room at once, the grey after 0.3 s.** So a short wait does not flash, and nothing moves either way.

## Left out, with its reason

- One press that closes all: each Undo would go with it.
- Signs for good and bad in a note: what went wrong belongs in the page (`alert`).
- A shine that runs over the grey: a red piece on the line over it says the same, and it is flat.

## Checks

```
cd ui && npx playwright test lib-several-notes lib-grey-forms   # what the parts do
cd ui && npx playwright test front-check -g desk                # planted faults of a look
node docs/plans/ar-18/faults-29.mjs                             # 68 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.28: message to close, and app message

To press: `messages.html`, one file (`build-28.py`). One order of a bakery that was not saved, and the strip over the whole app. The address picks: `messages.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&say=warning&vain=1` (say: what the strip says; the others stand in `build-28.py`; old: before this step).

| | |
|---|---|
| Before and after at 390 px, after a second try, with the network back, with news, and with the colour taken out, light and dark. `pictures-28.mjs` stops when a thing goes out of the window, or when the strip does not say what the title says | `phone-28.jpg` |
| Before and after at 1440 px, and at 1024 px for a finger, dense, and from right to left | `desktop-28.jpg` |

## What was read, on 2026-12-28

| Page | What it decided |
|---|---|
| [Alert of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) | It does not take the focus, it does not go away by itself, and one that is there from the start is not said |
| [Status messages of the W3C](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) | `role="status"` for how things stand, heard with no focus; `alert` for an error |
| [Atlassian, banner](https://atlassian.design/components/banner/usage) | At the top, it pushes the page down, one at a time, and a person cannot close what is still so |
| [Carbon, notification](https://www.carbondesignsystem.com/building-blocks/core/components/notification/usage) | One button at most, under the words on a phone; the cross at the end; it stays until it is closed or solved |

Not read, for this session could not reach them: the pages of MDN and of the HTML standard about `navigator.onLine`. What stands here about it (that "online" can lead nowhere, and the two events) is from memory.

## Decided

- **The place is the component, and the message is in it.** The place is there from the start, or a screen reader says nothing. Empty, it takes no room and no gap.
- **Two new components, and `alert` stays as it is.** Lost: a cross in `alert`, which would need a drawing in 15 looks and code for each app that has one.
- **Polite, for all kinds.** The app writes `role="alert"` when a fault stops the person.
- **A try in vain gets other words in the same place.** Lost: a second message under the first one.
- **`shut` and not `close`:** a dialog closes on a button with that name.
- **By key the focus goes to the next thing in the page.** With a mouse or a finger nothing jumps, and no keyboard comes up on a phone.
- **A loss of less than a second is not told,** nor is its end.
- **The strip stays at the top,** but not in a window of 420 px or lower: there it would take the page away.

## Left out, with its reason

- A time after which a message goes: `toast` does that.
- A question to the server if it is there: only the app knows its server.
- Escape: in a dialog it would close both.
- A memory of what was closed: the library stores nothing.

## Checks

```
cd ui && npx playwright test lib-message-to-close lib-app-message   # what the parts do
cd ui && npx playwright test front-check -g desk                    # planted faults of a look
node docs/plans/ar-18/faults-28.mjs                                 # 58 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.27: person, and cut words

To press: `people-notes.html`, one file (`build-27.py`). One order of a bakery: who has it, who is on it, a long note, two files. The address picks: `people-notes.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&none=1&open=1` (none: no picture comes; the others stand in `build-27.py`; old: before this step).

| | |
|---|---|
| Before and after at 390 px, with no picture, the list of all, the words open, and with the colour taken out, light and dark. `pictures-27.mjs` stops when a thing goes out of the window, or when a face has not what its title says | `phone-27.jpg` |
| Before and after at 1440 px, and at 1024 px for a finger, dense with no picture, and from right to left | `desktop-27.jpg` |

The picture of Pedro is a drawing made for this page, and shows nobody.

## What was read, on 2026-12-28

| Page | What it decided |
|---|---|
| [Decorative images of the W3C](https://www.w3.org/WAI/tutorials/images/decorative/) | An image that the words beside it describe has an empty alt: the name is always text, and the picture says nothing |
| [Atlassian, avatar](https://atlassian.design/components/avatar/usage) | No tooltip on a face that nobody can press: a keyboard does not get there |
| [Atlassian, avatar group](https://atlassian.design/components/avatar-group/usage) | "+N" for the rest, a press opens the list with the names, and the group has a name of its own |
| [Fluent 2, avatar](https://fluent2.microsoft.design/components/web/react/core/avatar/usage) | A status needs its words too |
| [Disclosure of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) | Enter and Space, `aria-expanded`, `aria-controls` |
| [Carbon, overflow](https://www.carbondesignsystem.com/building-blocks/core/patterns/overflow-content) | Titles, labels and errors are never cut; "Show more" is a button; cut in the middle where the ends differ |

## Decided

- **Letters until the picture is there.** Lost: an empty square, or the sign of the browser for a broken picture.
- **The letters are of the first word and the last one.** One word gives one letter. The app can write others.
- **A new name with the picture of the one before shows letters** until the new picture is there.
- **The words open in their place.** Lost: a tooltip, which a finger does not get, and a box over the page.
- **It is measured and not counted.** The button is there only when something is cut, in this width and this face.
- **The end of the name of a file is a piece of its own,** which the app gives. Lost: the library cuts it, for it makes no node.

## Left out, with its reason

- A point for who is there now: no app knows it yet. In the backlog (`docs/NEXT.md`).
- A round face: in this look what is round is a point.
- A cut at the start: no case asks for it.

## Checks

```
cd ui && npx playwright test lib-person lib-cut-words           # what the parts do
cd ui && npx playwright test front-check -g desk                # planted faults of a look
node docs/plans/ar-18/faults-27.mjs                             # 43 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.26: move by hand, and count

To press: `order-count.html`, one file (`build-26.py`). The work of a day in a workshop, and the counts of its office. Under the list stands what was said and what the app heard. The address picks: `order-count.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&bad=1` (what each says stands in `build-26.py`; old: before this step).

| | |
|---|---|
| Before and after at 390 px, a drag, by key, put down, and with the colour taken out, light and dark. `pictures-26.mjs` stops when something is cut, or when the words were not said | `phone-26.jpg` |
| Before and after at 1440 px, and at 1024 px for a finger, dense, and from right to left | `desktop-26.jpg` |

## What was read, on 2026-12-28

| Page | What it decided |
|---|---|
| [2.5.7 of WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) | "A sortable list of elements may, after tapping or clicking on a list element, provide adjacent controls": so the two buttons come after a press on the handle. The keys alone are not enough |
| [List to rearrange of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/) | Alt with an arrow moves one place; a live region confirms what was done |
| [Atlassian, accessibility of a drag](https://atlassian.design/components/pragmatic-drag-and-drop/accessibility-guidelines) | What is said has "the name of the item being moved, as well as its old and new position", "both during and after"; the focus stays at what began it |
| [Atlassian, design of a drag](https://atlassian.design/components/pragmatic-drag-and-drop/design-guidelines) | "An always visible drag handle", and nothing is turned |
| [4.1.3 of WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) | A count that changes can be a message, said with its words and not as a bare "three" |
| [Ant Design, badge](https://ant.design/components/badge/) and [Carbon, status](https://www.carbondesignsystem.com/building-blocks/core/patterns/status-indicators) | 99 and then a plus; nothing at 0; a point where no number is needed |

Enter, the arrows and Escape on a handle are what AR-17 has "from memory". No page that was read has them for a handle; Alt with an arrow is of the W3C.

## Decided

- **The rows step aside while one moves.** Lost: a line that shows the place. The order in the page is then the order that a screen reader reads.
- **The app hears it one time,** when the row is put down, with the whole order. Lost: an event for each step.
- **The row in the hand never leaves the page:** the others go round it, so the focus and the finger stay.
- **The two buttons stand where the time of the row stood,** and their place is always kept. So nothing moves but the rows.
- **Who goes on with Tab puts the row down.** Lost: it goes back. What one sees stays.
- **Where the app draws the rows** it finds them in its own order again before the event, for a framework goes on from what it knows.
- **The count is a piece of the name of its thing.** So a thing with an `aria-label` hides it, and the bad example shows that.
- **A count says no change aloud by itself.** The app knows if it matters.
- **No red under a number:** white on the red of rcl has less than 4.5:1.

## Left out, with its reason

- From one list to another, and many rows at once: no case asks for it yet. In the backlog (`docs/NEXT.md`).
- Files that are dropped: `upload` has them.

## Checks

```
cd ui && npx playwright test lib-move-by-hand lib-count          # what the parts do
cd ui && npx playwright test front-check -g desk                 # planted faults of a look
node docs/plans/ar-18/faults-26.mjs                              # 59 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.24: huge table, and list to select

To press: `huge-list.html`, one file (`build-24.py`). 10,000 orders of a shop in one table, with ticks and a menu in each row, and messages of which one is open. The address picks: `huge-list.html?size=dense&mode=dark&dir=rtl&grey=1&view=list&old=1&rows=10000&at=4000&slow=600&own=1` (what each says stands in `build-24.py`; old: before this step; old=all: with all rows in the page).

| | |
|---|---|
| Before and after at 390 px for both parts, and rows on their way, light and dark. `pictures-24.mjs` stops when nobody sees what a title says, when there is a hole in the rows, or something is cut | `phone-24.jpg` |
| Before and after at 1440 and 1024 px, the last row by one key, and from right to left with the colour taken out | `desktop-24.jpg` |

## What was read, on 2026-12-28

| Page | What was taken |
|---|---|
| [Grid and table properties of the W3C](https://www.w3.org/WAI/ARIA/apg/practices/grid-and-table-properties/) | `aria-rowcount` is all rows "including header rows", so 10,000 orders are 10,001. `aria-rowindex` on each row, the head too. "Missing or inconsistent values of aria-rowindex could have devastating effects" |
| [Listbox of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) | The arrows, Home and End, the letters. The choice "may" follow the focus: not taken. "Does not support interacting with elements inside of an option": so no button in a row |
| [Ant Design, table](https://ant.design/components/table/) | Its virtual table wants both sizes as numbers |

The keys of the W3C for a list are what AR-17 has "from memory". For a table of which only some rows are there no page has keys.

## Measured

`node docs/plans/ar-18/measure-24.mjs`, 10,000 rows of 8 columns with ticks and buttons, 1440 by 900 px, dense. In ms, from the call to the picture after it. Chromium in a cloud container, and no real slow machine: its processor is slowed down.

| | As it is | 4 times slower | 6 times slower | All rows in the page (`all`), as it is |
|---|---|---|---|---|
| The page is there | 168 | 468 | 709 | 8,376 |
| To the middle | 37 | 170 | 237 | |
| A screen on | 24 | 37 | 46 | |
| The arrow to the next row | 20 | 28 | 31 | 74 |
| End, and Home | 24 | 95 | 144 | |
| A tick | 20 | 43 | 64 | 560 |
| All ticked, and none | 21 | 68 | 108 | |
| A sort by a number | 32 | 185 | 257 | 7,028 |
| The slow pictures of a scroll | 44 | 123 | 203 | 290 |
| Elements in the page | 958 | 958 | 958 | 130,086 |

In 80 steps of 180 px no place was without its row.

## Decided

- **The app draws the rows, the library says which.** So the rows can come from a server, and no part makes a node.
- **The place of a row stands on the row** (`data-at`). An app that is late, or draws more than it was asked for, is right all the same.
- **The row with the focus stays in the page,** and the room up to the next row is its own height. So nothing in the way of a screen reader changes while one scrolls.
- **A key on a row that is out of view brings it back first.** Nobody ticks what they do not see.
- **A key can go to a row whose words are still on their way.** The focus follows when it is there, and not when the person went elsewhere meanwhile.
- **The tick in the head is for the whole list.** "On this page" has no meaning here.
- **All rows are of one height.** Lost: rows that are measured, for then the bar at the side jumps.
- **The head names the longest word of its column.** Lost: widths from the rows that are there, for then the columns move.
- **After a sort one is at the top.** The place of before means nothing in the new order.
- **Which rows one sees is written and not said aloud:** each row has its number already.
- **In the list the arrows choose nothing,** as in `tree`: to go past a message must not open it.

## Left out, with its reason

- A number of rows that nobody knows: the bar at the side needs it. `pagination` can do it.
- Rows that open, and long words whole: both need rows of different heights.
- Groups in the list, and buttons in its rows: the second one is a table for a screen reader.

## For Pedro: "Not planned" in `ui/product/BACKLOG.md`

The line says "A table for thousands of rows, a menu with levels, a tree. Other kits have good ones." The table and the tree are there now, and so is a menu with one level below. My proposal: take the line out.

## Checks

```
cd ui && npx playwright test lib-huge-table lib-list-to-select   # what the parts do
cd ui && npx playwright test front-check -g desk                 # planted faults of a look
node docs/plans/ar-18/faults-24.mjs                              # 74 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.23: own columns, and cells to edit

To press: `cells-columns.html`, one file (`build-23.py`). The breads of a bakery in a table whose cells one edits and whose columns one makes one's own. Under it stands what the app heard. The address picks: `cells-columns.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&box=1&cols=price:120,-shelf&ticks=1&slow=1` (what each says stands in `build-23.py`; old: before this step).

| | |
|---|---|
| Before and after at 390 px, the box of the columns, a wrong price, and one that was not saved, light and dark. `pictures-23.mjs` stops when nobody sees what a title says, or something is cut | `phone-23.jpg` |
| Before and after at 1440 px. At 1024 px: the box, a bar that is held, two prices on their way, and from right to left with the colour taken out | `desktop-23.jpg` |

# AR-18.25: large number, and history

To press: `numbers-history.html`, one file (`build-25.py`). Six numbers of an invented December, and what happened to one invoice; "Show earlier" brings the first days after a second. The address picks: `numbers-history.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&late=1&bad=1` (what each says stands in `build-25.py`; old: before this step).

| | |
|---|---|
| Before and after at 390 px, numbers on their way, the press on "Show earlier" and its bad end, and with the colour taken out, light and dark. `pictures-25.mjs` stops when something is cut or the focus is at the wrong place | `phone-25.jpg` |
| Before and after at 1440 px, and at 1024 px for a finger and dense | `desktop-25.jpg` |

## What was read, on 2026-12-28

| Page | What it decided |
|---|---|
| [Grid of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) | The arrows and their edges, Home, End, with Ctrl too, Page Up and Down. "If the cell contains editable content, places focus in an input field": Enter, F2, and a letter. "Escape: restores grid navigation" |
| [Window splitter of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/) | A bar between two things moves with the arrows. Not taken: a table of 20 columns would have 20 more stops |
| [2.5.7 of WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) | What a drag does "can be achieved by a single pointer without dragging": so the box has a button for each width and place |
| [React Spectrum, TableView](https://react-spectrum.adobe.com/TableView) | A least and a most width; the edit is named "Edit Apples in Fruits", with the value and the column |
| [Ant Design, table](https://ant.design/components/table/) | "ellipsis" for a column that is too narrow; a hidden column; moving columns by drag needs another library |
| [Atlassian, inline edit](https://atlassian.design/components/inline-edit/usage) | "use return to save and esc to cancel"; leaving saves |
| [Carbon, data table](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) | Not "a replacement for a spreadsheet application" |

So what the table of AR-17 has "from memory" is confirmed for the cells. For the columns no page has keys: those of the box are native buttons and ticks.

## Decided

- **One box for all columns, with a line for each.** Lost: a menu in each head, for the head sorts already, and a phone shows two heads at a time.
- **The bar in a head is for a mouse and a finger alone.** The box does the same by key and by one press.
- **The heads are the truth,** and each cell has the name of its column. So a row that comes later finds its place, in the old order or in the new one.
- **A width is one number at the head,** and the browser lays the rows out from it. Lost: `table-layout: fixed`, which wants a width for each column as soon as one has it.
- **One column takes the room that is left:** the last one with no width of its own. If all have one, the last that the person did not just change.
- **A head and a number are never cut.** A cut number is another number.
- **What has the focus does not move:** the others go round it, for an element that moves loses the focus.
- **`cells-to-edit` is a grid, and `work-table` stays a table.** The role comes with the keys that it promises.
- **One field for each column, and not one for each cell.** The library puts it into the cell and takes it back; it makes no node.
- **One press opens a cell.** Lost: a first press that picks and a second that opens, which on a phone nobody would find.
- **Enter goes down, Tab goes to the next cell that one can change and opens it,** so a row is filled in with no other key. Escape and then Tab leave the table.
- **A write is waited for in its cell and not in the field:** the person types on. What failed stays in its cell.
- **Delete opens the cell empty** and takes nothing away before it is saved.
- **What is wrong hangs over the page,** for the box of the table would cut it.

## Left out, with its reason

- To move a column by a drag of its head: the box does it, and on a phone such a drag is a scroll. In the backlog (`docs/NEXT.md`), with copy and paste of many cells, and a way back after a save.
- Heads over more than one column: no table of ours has them.
- A tick in a cell: `pick-rows` has the ticks of the rows, and `switch-field` is for a form.

| [H48 of WCAG](https://www.w3.org/WAI/WCAG22/Techniques/html/H48) | Native lists; for what has an order, `ol` |
| [WCAG 2.2, 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) | Bad is told by the form of the sign and by the words, and not by the red alone |
| [WCAG 2.2, 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) | That more are on their way, or did not come, is heard with no focus |
| [Feed of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/feed/) | It is for a list that loads while one scrolls. Here a person presses a button, so it is a list and no feed |
| [Statistic](https://ant.design/components/statistic/) and [Timeline](https://ant.design/components/timeline/) of Ant Design | A unit before or after the number; the last event can still go on. Neither page says a word on keys or a screen reader |

What the table of AR-17 has "from memory" for the two parts could not be confirmed on a page of the W3C as a pattern: there is none for them. It follows from the native elements, and the tests hold it.

## Decided

- **`large-number` has no code.** The app writes the number, the words and the way. Lost: digits that count up; they are late and say nothing.
- **Bad is a word of the app, `data-bad`, and not of the direction.** Lost: green for up and red for down. Three more late invoices are up.
- **The trend is a sentence with what it is compared to.** Lost: "+3".
- **The name stands over the number,** for it is heard first. The rows of the band are shared, so a long name moves all numbers of its line and not one.
- **In rcl the red is for the bad sign alone,** and that sign is a full triangle where the others are arrows.
- **`history` is a part of its own and no form of `thread`.** That one draws years from data and has keys; this is a list that one reads.
- **The newest first, and the button under all.** So what comes moves nothing that is there.
- **After "Show earlier" the focus is on the first event that came.** Lost: it stays on the button, which has gone down under the new ones, and a person who does not see goes back to look for them.
- **What went wrong is a cross, what goes on is a ring, all others a dot.** Lost: a picture for each kind of event, which one has to learn.

## Left out, with its reason

- Events on both sides of the line: one reads them in a zigzag.
- A clock that runs in a large number: no case asks for it, and it must not be heard each second.
- A load while one scrolls: a person never gets to the end of the page.

## Checks

```
cd ui && npx playwright test lib-own-columns lib-cells-to-edit   # what the parts do
cd ui && npx playwright test front-check -g desk                 # planted faults of a look
node docs/plans/ar-18/faults-23.mjs                              # 112 planted faults of the library, each is found

cd ui && npx playwright test lib-large-number lib-history       # what the parts do
cd ui && npx playwright test front-check -g desk                # planted faults of a look
node docs/plans/ar-18/faults-25.mjs                             # 40 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.22: a small question, and rows that open

To press: `ask-open.html`, one file (`build-22.py`). The orders of a bakery in a table whose rows open, and a question before one of them goes. Under it stands what the app heard. The address picks: `ask-open.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&open=311,313&ask=311&ticks=1&slow=1` (what each says stands in `build-22.py`; old: before this step).

| | |
|---|---|
| Before and after at 390 px, the question, a bad end, a row that is on its way, and one that did not come, light and dark. `pictures-22.mjs` stops when nobody sees what a title says, or something is cut | `phone-22.jpg` |
| Before and after at 1440 px. At 1024 px: dense, with the focus on an arrow; while an order is taken away; with ticks; and from right to left with the colour taken out | `desktop-22.jpg` |

## What was read, on 2026-12-28

| Page | What it decided |
|---|---|
| [Dialog of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) and [alert dialog](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/) | "When a dialog opens, focus moves to an element inside the dialog", and Escape closes it. The alert dialog "is a modal dialog that interrupts the user's workflow": this box does not stop the page, so its role is dialog |
| [Carbon, modal](https://www.carbondesignsystem.com/building-blocks/core/components/modal/accessibility) | "For destructive interactions, the 'cancel' button takes focus" |
| [Ant Design, popconfirm](https://ant.design/components/popconfirm/) | A title that asks, a description, two buttons. Its page names no key in the box |
| [Disclosure of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) | Enter and Space open and close it, and `aria-expanded` stands on the button |
| [Ant Design, table](https://ant.design/components/table/) | "Show an expand-all control for expandable rows on the current page"; a row that cannot open |
| [Atlassian, table tree](https://atlassian.design/components/table-tree/usage) | "Each expandable row must give its chevron an accessible name that identifies the row" |

So what the table of AR-17 has "from memory" for the small question is confirmed: the focus on the button that changes nothing, Escape, and a dialog named by its question. The way back of the focus is that of each box here.

## Decided

- **One question for all things of a kind.** It hangs on the button that was pressed, and `data-name` of that button stands in its words.
- **The page stays in use.** A click beside it, Escape and the Tab key out of it are a no. Lost: a box that holds the focus; that is `dialog`.
- **The app does the work in the listener,** and gives its promise when it takes time, as in `edit-in-place`. The line that says how it goes has its place from the start, so the buttons do not move.
- **What is being written is known by its value,** so nobody does it twice by opening the question again.
- **When the thing is gone the focus goes on:** to the same button of the next thing, of the one before, or to what one can press in the row in its place.
- **An Enter that is held answers nothing:** the key that opened the box would press the button in it.
- **The arrow has a cell of its own before the name,** and stands before the tick, as Carbon has it (the table of AR-17). The two share one cell, so the layout of the ticks is that of the arrow too. Lost: the name as the button, for its words are there to be copied.
- **All arrows are one stop of the Tab key,** as the buttons and the ticks of the same table. The table of AR-17 has a stop for each; with 500 rows that is 500.
- **What is below a row is as wide as the box and not as the table,** so on a phone its words are read with no move to the side.
- **Nothing in the rows has `data-el`,** as in `work-table`: the check and the board take each named element out of the markup one time, and rows are many.
- **More than one can be open.** Lost: one closes when another opens, which moves the rows under the hand.

## Left out, with its reason

- To open the question when the focus comes, as Ant Design can: a person who goes past a button asked for nothing.
- A press on the whole row: its words are there to be read, and a row has a tick and a menu too.
- A scroll to what has opened at the lower edge: in the backlog (`docs/NEXT.md`).

## Checks

```
cd ui && npx playwright test lib-small-question lib-open-rows   # what the parts do
cd ui && npx playwright test front-check -g desk                # planted faults of a look
node docs/plans/ar-18/faults-22.mjs                             # 93 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.21: tree, and two panes

To press: `tree-panes.html`, one file (`build-21.py`). The papers of a baker in a tree, and beside it the one that is chosen, with a bar between the two. Under it stands what the app heard. The address picks: `tree-panes.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&way=down&at=45&shut=1&pick=quay` (what each says stands in `build-21.py`; old: before this step).

| | |
|---|---|
| Before and after at 390 px, the way by letter, a branch that waits, and the paper under the tree, light and dark. `pictures-21.mjs` stops when a key does not lead where it should, or something is cut | `phone-21.jpg` |
| Before and after at 1440 px. At 1024 px: the bar held by the mouse in the dense size, the tree closed, one over the other, and from right to left with the colour taken out | `desktop-21.jpg` |

## What was read, on 2026-12-28

| Page | What it decided |
|---|---|
| [Tree view of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/) | "When focus is on a closed node, opens the node; focus does not move"; "Moves focus to the first child node"; "Moves focus to the next node that is focusable without opening or closing a node". "Type-ahead is recommended for all trees", and letters "in rapid succession" are one word. Enter chooses. The focus comes in at the chosen one |
| [Window splitter of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/) | The arrows move it, Home and End go to the smallest and the largest size, Enter closes the pane and "restores the splitter to its previous position". The bar has the name of the first pane. Its page says that the pattern has no example yet, and that its review is not done |

So the keys that the table of AR-17 has "from memory" are confirmed: the letters, Home and End of the tree, and all keys and the role of the bar.

## Decided

- **The arrows choose nothing.** To go past a paper must not load it beside the tree. Lost: the choice that follows the focus, which the W3C allows for a tree of one.
- **The line is the item for a screen reader, and it owns the list after it.** So the name of a branch is its line alone. Lost: the `li` as the item; its words are then all that is in the branch, and axe calls the name wrong.
- **A press on a line chooses, a press on its arrow opens.** Each is a place of 44 px. Lost: one press for both, with which nobody can look into a folder without choosing it.
- **One that is off is passed by the arrows and heard,** and a branch that is off opens all the same.
- **A closed branch that holds the chosen thing has a ring,** and the Tab key comes in there.
- **The place of the bar is a part of the whole, in hundredths,** as the W3C has it. Lost: px, with which a window that gets smaller needs a script at each step.
- **One press of an arrow is 2 hundredths:** 28 px at 1440, and 25 presses go through half of the page. A key that is held goes on.
- **A press with no move does what Enter does.** So one closes and opens it with one finger and no drag. The sizes between need a drag, a key, or buttons of the app.
- **No room for both least sizes: one under the other, and no bar.** The least sizes say it, and no width of a window. A pane that was closed is there then, for nothing would open it.
- **The bar is as wide as a finger, and that is the margin of both panes,** so nothing of a pane lies under it.

## Left out, with its reason

- Ticks for many things, a drag to another branch, and a button in a line: no case asks for them yet (`docs/NEXT.md`).
- The star that opens all branches of a level, and F6 between the panes: the W3C calls both optional, and F6 is of the browser.
- A double press for the first size, as Ant Design has it: here a press closes.
- Moves that close the second pane: put the one that may go first.

## Checks

```
cd ui && npx playwright test lib-tree lib-two-panes             # what the parts do
cd ui && npx playwright test front-check -g desk                # planted faults of a look
node docs/plans/ar-18/faults-21.mjs                             # 80 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.20: head of a page, and form in steps

To press: `order-steps.html`, one file (`build-20.py`). An invoice with its head, and an order in four steps under it. Beside it stands what the app heard. The address picks: `order-steps.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&step=3` (grey: with no colour; old: before this step; step: the form begins there).

| | |
|---|---|
| Before and after at 390 px, a step that is not right, the other actions, and the list of the steps, light and dark. `pictures-20.mjs` stops when the form goes on with a wrong answer, when the focus is not where it should be, or when something is cut | `phone-20.jpg` |
| Before and after at 1440 px; at 1024 px the last step, dense, and from right to left with the colour taken out and a step to repair | `desktop-20.jpg` |

## What was read, on 2026-12-28

The W3C has no pattern for either of the two. Its tutorial has a page on forms in steps.

| Page | What it decided |
|---|---|
| [W3C, multi-page forms](https://www.w3.org/WAI/tutorials/forms/multi-page/) | An ordered list of the steps; the word for a step that is done stands in it; a way back to the steps that are done, with no answer lost; each step says how far one is |
| [Carbon, progress indicator, guidelines](https://www.carbondesignsystem.com/building-blocks/core/components/progress-indicator/guidelines) | Three steps or more. The states. The answers are checked before one goes on. The arrows go from step to step. A step that is off takes no focus |
| [Atlassian, progress tracker](https://atlassian.design/components/progress-tracker/usage) | A step that one has been in can be opened again. Not more than six |
| [GOV.UK, question pages](https://design-system.service.gov.uk/patterns/question-pages/) | A way back on each step |
| [Atlassian, page header](https://atlassian.design/components/page-header/usage) | One for a page, and none in a dialog. The name takes more lines and is not cut. Code can bring the focus to it |

## Decided

- **One native form for all steps.** So one submit, one `FormData`, one reset, and a page that works with no script. Lost: a form for each step.
- **A step that is to come is not asked, and its fields are not off.** Lost: `disabled` on its fieldset, for then a draft that is kept on the way loses the answers of a later step that one has filled in already.
- **To go ahead over some steps asks all of them,** and the first wrong one comes. To go back asks nothing.
- **Three signs of what a step is are in the markup** (`aria-current`, `data-is`, `disabled`), and the library reads the first two when it starts. So an app can begin at a later step.
- **The focus goes to the name of the new step,** and no live region says it a second time.
- **The arrows move the focus and open nothing,** and each step stays a stop of the Tab key. They are buttons, and nothing tells a screen reader of the arrows.
- **All actions but the first fold in one go,** as the middle of the breadcrumbs does. Lost: one after the other, as in the toolbar, which wants each of them two times in the markup.
- **The actions are no toolbar and no menu.** AR-17 has it so: the head has no keys of its own, and the Tab key goes from button to button.
- **The name is never cut.** With less than 16 times the size of its letters the actions go under it.

## Left out, with its reason

- A head that gets smaller and stays while one scrolls: on a phone it covers what has the focus. In the backlog (`docs/NEXT.md`).
- Search and filters in the head: `table-bar` stands under it.
- The steps down at the side, and steps that come with an answer: no case asks for them yet.

## Checks

```
cd ui && npx playwright test lib-page-head lib-form-steps       # what the parts do
cd ui && npx playwright test front-check -g desk                # planted faults of a look
node docs/plans/ar-18/faults-20.mjs                             # 57 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.19: edit in place, and upload

To press: `edit-files.html`, one file (`build-19.py`). One bill with four values and its files, and a net that is made up: "Gone" lets each value and each file fail. Beside it stands what the app heard. The address picks: `edit-files.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&net=gone&quick=1` (grey: with no colour; old: before this step; net: gone from the start; quick: no waiting, for a picture).

| | |
|---|---|
| Before and after at 390 px, a value that is open, the same after Escape, one that was not saved, and four files picked by key with each its end, light and dark. `pictures-19.mjs` stops when Escape does not give the old value back, a file ends in another way, or something is cut | `phone-19.jpg` |
| Before and after at 1440 px; at 1024 px a file over the place and a wrong amount, and from right to left with the colour taken out | `desktop-19.jpg` |

## What was read, on 2026-12-28

The W3C has no pattern for either of the two.

| Page | What it decided |
|---|---|
| [Atlassian, inline edit](https://atlassian.design/components/inline-edit/usage) | "Use return to save and esc to cancel". The two buttons stand at the end of the field and are always seen. What is in the field is saved when a person leaves it. The words and the field have one size and one letter. Not for a form |
| [Carbon, file uploader, accessibility](https://www.carbondesignsystem.com/building-blocks/core/components/file-uploader/accessibility) | The place is a button for the keyboard: Tab, then Enter or Space. The cross has the name of its file. Errors reach a screen reader |
| [Carbon, file uploader, usage](https://carbondesignsystem.com/components/file-uploader/usage/) | After the window with the files the focus is where it was. The error stands in the row of its file |
| [GOV.UK, file upload](https://design-system.service.gov.uk/components/file-upload/) | The words of the errors say what is so. A person who speaks to the page must be able to name the place: the words in it are a part of its name |

React Spectrum could not be read: its host is not in the network settings of the session.

## Decided

- **To leave the field is to save it, also a long text.** Atlassian says for long texts: stay open. Here a wrong value and a write that fails stay open, and a right one is saved: nothing that was typed gets lost, and one rule holds for all.
- **While it is written the field stays open.** Lost: the new value stands there at once, and goes back when the write fails. `edit-list` does that, for its fields are always open; here the words would close over what a person has to repair.
- **Escape is heard before all else, on the window.** A box that hangs hears it on the document and would close, the field in it would lose the focus, and that would save.
- **When the whole window loses the focus nothing is saved.** A person who looks something up in another window comes back to an open field.
- **The file input lies over the whole place, unseen.** Lost: a button that opens a hidden one. The browser has the keys, the name, `required`, and with no script a drop too.
- **The rows stand empty in the markup, as the days of a calendar do,** for the library makes no node. So the number of rows is the number of files. Lost: the app draws a row for each file, which is thirty lines in each app.
- **In a row stands the part `progress`,** with its lines for the start, the end and the bad end. No step is said.
- **The app gets an item and not a row.** A file can be taken away while it is on its way, and its row gets another file: what comes late for the first one then does nothing.
- **A refused file has a row, and goes when the next files come.** Lost: one line for all of them, which cannot say which one is why.
- **With one file the old one is asked about in the same question as the new one** (`replaces`). An app that says no has it back as it was. Lost: "remove" and then "add", for after a no to the second the first was gone.
- **The input holds only what is kept.** So a form needs no code, and one with a file that failed does not send it.

## Left out, with its reason

- A picture of each file, the files of a folder, and a form that waits for the files: no case asks for them yet (`docs/NEXT.md`).
- A date or a select that is edited in its place: each has its own Escape.

## Checks

```
cd ui && npx playwright test lib-edit-in-place lib-upload       # what the parts do
cd ui && npx playwright test front-check -g desk                # planted faults of a look
node docs/plans/ar-18/faults-19.mjs                             # 103 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.18: from, to, and a slider with two ends

To press: `from-to.html`, one file (`build-18.py`). A form that asks for a report, with a first and a last day and a least and a most price. Beside it stands what is in the form now, read with `FormData`. The address picks: `from-to.html?size=dense&mode=dark&dir=rtl&grey=1&old=1&words=pt&today=2026-12-28` (grey: with no colour; old: before this step; words: the calendar as an app in Portuguese writes it, with Sunday first).

| | |
|---|---|
| Before and after at 390 px, the calendar on the way to the last day, both set by key alone, a thumb that was dragged past the other, and a wrong form, light and dark. `pictures-18.mjs` stops when the form would send something else than what was pressed, or something is cut | `phone-18.jpg` |
| Before and after at 1440 px; at 1024 px in Portuguese, from right to left with the colour taken out, and a wrong form | `desktop-18.jpg` |

## What was read, on 2026-12-28

| Page of the W3C | What it decided |
|---|---|
| [Date picker dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/) | All keys of the days. The focus goes to the day that is picked, or to today. The month and the year are a live region. The whole name of a weekday stands in `abbr` |
| [Date picker combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-datepicker/) | Alt with the arrow down opens it from the field |
| [Grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) | The days are one stop of the Tab key |
| [Slider with more thumbs](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/) | Each thumb is a stop, and the order of the two does not change. "The maximum value of the thumb that sets the lower end of the range is limited by the current value of the thumb that sets the upper end" |

The line of AR-17 says that Home goes to the first day of the month. That is Material; the W3C has the first day of the week, and the plan says that the keys come from there.

## Decided

- **The two days are native date inputs.** The value, min, max, `required` and the order of day and month are the browser's. Lost: two inputs of text, which need the format of each country, and a hidden value beside them.
- **One calendar for both,** at a button at the end of the line. Its two presses are one answer, so the fields change after the second press alone, and Escape has nothing to take back. Lost: the first press writes the first field at once.
- **The two presses may come in any order.** What a person typed is never turned round: that is an error, for the two fields have names.
- **The first day of the week is the first head of the table.** One place says it. Lost: a number beside the heads, which can say something else than they do.
- **The page stays in use while the calendar is open.** The W3C has a dialog that holds the focus. Here Tab goes on out of the box and closes it, as in `popover`.
- **One month, and the height of six weeks always,** so the button for the next month stays under the finger. The days of the months beside it are not there.
- **Two native ranges, and the track hears the finger.** Two inputs on one place give each press to the one on top. So they hear no pointer, and the keys, the form and the screen reader are the browser's.
- **The thumb that moves stops.** Lost: it pushes the other one, which changes a value that nobody touched. Lost: the two change places, and then "from" is in the hand as "to".
- **`aria-valuemax` stays that of the whole line.** The W3C pattern sets it to the other thumb. On a native range HTML asks to write none, and `max` itself would move the thumb. The limits of the guide say it.

## Left out, with its reason

- Days that are not free, ready spans, two months: no case asks for them yet (`docs/NEXT.md`).
- Two number fields at the ends of the slider: `number-field` two times does it.

## Checks

```
cd ui && npx playwright test lib-date-range lib-range-slider    # what the parts do
cd ui && npx playwright test front-check -g desk                # planted faults of a look
node docs/plans/ar-18/faults-18.mjs                             # 59 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.16: choice in a form, and tags in a field

To press: `choice-tags.html`, one file (`build-16.py`). A form for a delivery round, with its stops as tags and two choices. Beside it stands what is in the form now, read with `FormData`. The address picks: `choice-tags.html?size=dense&mode=dark&dir=rtl&grey=1&old=1` (grey: with no colour; old: before this step).

| | |
|---|---|
| Before and after at 390 px, the open list, and a wrong form, light and dark. `pictures-16.mjs` stops when the form would send something else than what was pressed, or something is cut | `phone-16.jpg` |
| Before and after at 1440 px, dense at 1024 px, and from right to left with the colour taken out | `desktop-16.jpg` |

## What was read, on 2026-12-28

| Page | What it decided |
|---|---|
| [Fluent 2, tag picker](https://fluent2.microsoft.design/components/web/react/core/tagpicker/usage) | "When TagPickerInput is focused, pressing Backspace will remove the last tag" |
| [Combobox of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) | the list and its keys, which `multiselect` has already |
| [Radio of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) | an arrow chooses, which `choice` does already; the form gets the value with it |

The arrows over the tags are those that the AR-17 table names of Atlassian. The page of its examples does not say it in its text today, so this was not read a second time.

## Decided

- **The value of a choice stands in a hidden textarea,** one on each line, as in `multiselect`. A reset brings its first text back, and a fieldset that is off takes it out: that is the browser's. Lost: a hidden input, which knows no reset. Lost: radios in the place of the buttons, which is new markup in 15 looks.
- **The value and the state cannot differ.** The one that changed last is right, and a value with no item is taken away.
- **With no textarea a choice sends nothing.** An app of today sees no change.
- **A tag field is a `multiselect` with tags in it.** The list, the ticks, the error and the slow app are the same code.
- **The markup has the tag of each answer, and the library shows and hides them,** for it makes no node. So the tags have the order of the list and not that of the picking, and Backspace takes the last one that one sees.
- **All tags are one stop of the Tab key.** Lost: one stop for each, which is ten presses to pass a field. The hint in the field says how one gets there.
- **Backspace that is held stops at the empty input.** A person who empties a word does not lose tags.
- **Delete in the empty input does nothing.** In a `multiselect` it takes all away; here, one stop further, it takes one tag, and one key with two meanings would empty the field.
- **A press on a cross moves no focus,** so a phone brings no keyboard, and an open list stays open.
- **The number is heard and not seen:** the tags say it to the eye.

## Left out, with its reason

- "+3" for the rest, and new words that are no answer: no case asks for them yet. The first is in the backlog (`docs/NEXT.md`).
- A greatest number of its own: the app refuses the pick, as in `multiselect`.
- `required` for a choice: `radio` has it.

## Checks

```
cd ui && npx playwright test lib-choice-form lib-tag-field      # what the parts do
cd ui && npx playwright test front-check -g desk                # planted faults of a look
node docs/plans/ar-18/faults-16.mjs                             # 44 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_desk.py
```

# AR-18.34: table in levels, and filter rules

To press: `levels-rules.html`, one file (`build-34.py`). The costs and the invoices of a bakery, with a switch for the four themes that the base draws. The address picks: `levels-rules.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&open=flour,vans&rules=none&late=fault` (what each does: the head of `build-34.py`).

| | |
|---|---|
| Before and after at 390 px: closed, open, on its way, not come, the rules, no rule, and from right to left, light and dark. `pictures-34.mjs` stops when other rows or invoices are in view than it should be, and when a letter is under 14 px | `phone-34.jpg` |
| Before and after at 1440 px, dense, and at 1024 px for a finger | `desktop-34.jpg` |
| The same page in esc, portfolio and grv, at 1440 and at 390 px | `themes-34.jpg` |

## What was read, on 2026-12-28

| Page | What it decided |
|---|---|
| [Treegrid of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/) | The role, `aria-expanded` on the row that opens and on no other, the arrows through rows and cells, Home, End, Page Down, Ctrl with Home and End, and Tab to the buttons in the row |
| `docs/plans/ar-17/README.md`, "Rows in levels" | The states: closed, open, nothing in it, on its way at one level. The table must have a name |

No page was read for the rules: the source is the line of the short list, "with and and or".

## Decided

- **The rows have the focus first, and Right goes into the cells.** One hears a row whole, and can still go cell by cell. Lost: cells alone, where a row is four presses.
- **Left on a closed row goes to the row above it,** as in `tree`. In the pattern of the W3C it does nothing there.
- **The rows stand one after the other with `aria-level`,** in one native table, so the columns of all levels are the same ones. Lost: a table in a cell, whose columns do not meet.
- **A promise says how the late rows are,** as in `pick-in-levels`. When they did not come the row is closed again, so the way to try again is the one that a person knows.
- **"and" in a group, "or" between groups.** So each filter has one meaning, and the sentence has a comma before "or". The price: "A or B, and C" is two groups with C in both.
- **A new rule is a copy of a template of the app.** The library makes no field and writes no word. For each thing one can ask about there is a template with its tests and its field.
- **A saved filter is read as a sentence:** `say(el)` gives it, for the name of a view that somebody saves.
- **A rule with no value does not count,** and is not in the sentence. So the list does not get empty while one types.
- **The sentence changes 600 ms after the last letter,** or when one leaves the field. Letter by letter a screen reader would never end.

## Left out, with its reason

- A sort, and ticks in levels: each is work of its own, and in the backlog (`docs/NEXT.md`).
- Moving a row or a rule by hand: no case asks for it.

## Checks

```
cd ui && npx playwright test lib-table-in-levels lib-filter-rules
cd ui && npx playwright test front-check -g "desk"
node docs/plans/ar-18/faults-34.mjs                             # 47 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_base.py; python3 ui/test_desk.py
```

# AR-18.35: comments, and a large picture

To press: `talk-pictures.html`, one file (`build-35.py`). One order of a bakery, its pictures and what was said about it, with a switch for the four themes that the base draws. The address picks: `talk-pictures.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&talk=none&write=fault&file=fault` (what each does: the head of `build-35.py`).

| | |
|---|---|
| Before and after at 390 px: the page, a picture whole, nearer and turned, an answer, a write and a file that did not come, and from right to left, light and dark. `pictures-35.mjs` stops when the words or the size that a picture is about are not there, and when a letter is under 14 px | `phone-35.jpg` |
| Before and after at 1440 px, dense, and at 1024 px for a finger | `desktop-35.jpg` |
| The same page in esc, portfolio and grv, at 1440 and at 390 px | `themes-35.jpg` |

## What decided it

The lines "Comment and answers" and "Large picture" of `docs/plans/ar-17/README.md`, with the pages that they name. No page was read again for this step. The keys are marked "(from memory)" there: Enter, Escape, the arrows and the focus are those of the pattern dialog that `sheet` follows. The keys for the size and the turn are of no pattern: +, -, 0 and R are what viewers of pictures have.

## Decided

- **The words stay in the field until the app has them.** Lost: the comment that stands there at once and is taken back later, for then a fault is far from the words.
- **One level of answers.** An answer to an answer goes to the end of the thread. Lost: a step in for each, which has no room on a phone.
- **After it went out the focus is on the new comment,** so one hears that it is there. A person who went on meanwhile stays where they are.
- **One that has answers leaves a line,** "These words were taken away", or the answers would hang on nothing.
- **Escape takes no word away.** It closes a field with nothing new in it; Cancel throws words away. And a comment does not go while somebody types under it.
- **The buttons under a comment are words with a line,** and not boxes: what was said is what one reads.
- **100 % is all of the picture in its place.** Lost: the size of the file, which nobody knows.
- **The arrows bring the next picture, or go over this one when it is larger than its place.** Page Up and Page Down always bring another one.
- **A small map says which piece one sees.** Lost: bars at the edge, which look as if the page scrolls.
- **The small picture stands in when the large file does not come,** with words over it.
- **It stands on `sheet`,** and each small picture is a link to its file: with no script it opens as a page.

## Checks

```
cd ui && npx playwright test lib-comments lib-large-picture
cd ui && npx playwright test front-check -g "desk"
node docs/plans/ar-18/faults-35.mjs                             # 76 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_base.py; python3 ui/test_desk.py
```

# AR-18.36: machine mark, and old notes

To press: `mark-notes.html`, one file (`build-36.py`). The week of a bakery, with a switch for the four themes that the base draws. The address picks: `mark-notes.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&open=notes&notes=none` (what each does: the head of `build-36.py`).

| | |
|---|---|
| Before and after at 390 px: the mark closed, open and small, the notes, many, none, one that is kept, and from right to left, light and dark. `pictures-36.mjs` stops when a box is not open or goes out of the window, when another number of new notes is in view, and when a letter is under 14 px | `phone-36.jpg` |
| Before and after at 1440 px, dense, and at 1024 px for a finger | `desktop-36.jpg` |
| The same page in esc, portfolio and grv, at 1440 and at 390 px | `themes-36.jpg` |

## What was read, on 2026-12-28

| Page | What it decided |
|---|---|
| [Carbon, AI label](https://www.carbondesignsystem.com/building-blocks/core/components/ai-label/guidelines) | A button that opens the explanation and starts no other action; a small one for a line of text; the box stays until a person goes on. When a person writes over the value the mark goes |
| [Carbon, notifications](https://www.carbondesignsystem.com/building-blocks/core/patterns/notifications) | The old notes are for what the notes over the page said, in the order of time, and a person can choose what they get |
| [Disclosure of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) | Enter and Space, and `aria-expanded` on the button |

## Decided

- **The mark says it in words:** "Written by a machine". Lost: a sign with stars or a short word, which one must know already.
- **A strip along the words,** so one sees where the machine's words end. Lost: a tint, which is a colour alone and is gone in print.
- **The box says how wrong it can be,** and who checked it. That is what a person needs before they send it on.
- **A note is new until it was in view and the box closed.** Lost: all of them seen as it opens, for then nobody finds the new ones; and a press on each, which is work.
- **The day and the hour, and not "2 hours ago",** which is wrong an hour later. The library writes them in the language of the page.
- **Taken back, it goes from the list too:** "Milk is off the list" is not true any more. One that was closed stays.
- **The list says nothing aloud.** The note over the page did it, and two times is noise.

## Left out, with its reason

- Groups by source or by weight, and a search: no case has so many notes. In the backlog (`docs/NEXT.md`).
- A button that empties the list: `data-most` keeps the last 50, and one press that takes all away has no way back.
- "Plan with bars" of the same list: it is not in this row.

## Checks

```
cd ui && npx playwright test lib-machine-mark lib-old-notes
cd ui && npx playwright test front-check -g "machine mark|old note"
node docs/plans/ar-18/faults-36.mjs                             # 44 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_base.py; python3 ui/test_desk.py
```

# AR-18.46: a plan with bars

To press: `plan.html`, one file (`build-46.py`). The work of a pottery: three weeks that one moves about, and a year that one only reads. A switch for the four themes that the base draws. The address picks: `plan.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&held=bowls&at=fire&open=1&grey=1&none=1` (what each does: the head of `build-46.py`).

| | |
|---|---|
| Before and after at 390 px, light and dark: in the hand, by key, with no colour, the list, a year, no work, from right to left, at 320 px, dense, and a plan that gets longer. `pictures-46.mjs` stops when other days stand under the plan, when a day of the scale lies on another or goes out, and when a letter is under 14 px | `phone-46.jpg` |
| Before and after at 1440 px, dense, one in the hand, and at 1024 px for a finger with no colour | `desktop-46.jpg` |
| The same page in esc, portfolio and grv, at 1440 and at 390 px, light and dark | `themes-46.jpg` |

## What was read, on 2026-12-29

| Source | What it decided |
|---|---|
| "Plan with bars over time" in `docs/plans/ar-17/README.md` | The states: today, late, done, a point in time, one that is fixed. No system there has such a plan, and the W3C has no pattern for one |
| [WCAG 2.2, 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) | A way by key is not enough beside a drag: one press must do it too. So there are six buttons, for the days and for the length |
| [A list that one puts in order, of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/) | Each move is said, and the focus stays at what moved |
| [Button of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/button/) | Enter and Space, and `aria-pressed` for the one in the hand |
| [Keys, of the W3C](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/) | One stop for all bars, and the arrows between them. No Alt with an arrow to the side: that is the way back of a browser |
| `move-by-hand` of this library | Enter takes and puts down, Escape goes back. A person who knows one knows the other |

The pages were read after the first code of this row, and not before it, as `plan.md` of AR-17 asks. They changed nothing in it.

## Decided

- **The list is the source.** It stands in the component, the bars are drawn from it, and a move writes in it. Lost: days in the script and a list beside them, which can say different things.
- **A bar must be in the hand before a key moves it.** Lost: arrows that move at once. A person who only looks round with the keys would change the plan.
- **The whole row is the button,** so a day that is 4 px wide on a phone can be pressed too. Lost: the bar alone as the button.
- **The buttons stand under the plan** and stay in view at the foot of the window while a bar is in the hand. Lost: buttons at the bar, which cover its neighbours.
- **The app hears one word, when the bar is put down.** Lost: an event for each day.
- **It always fits its box.** Days, weeks, months or years stand over it, as many as have room. Lost: a plan that scrolls to the side in a page that scrolls down.
- **The plan gets longer when a bar leaves it by key, and does not get shorter while a person works,** or all bars would jump.
- **How it stands has a form and a word.** What waits is empty, done is full, late has strokes.
- **The app says what is late.** The library does not know why a day went by.
- **No line goes through a name.** The lines of the days stand in the rows, where a bar can be, and on a phone they stop under the name. Lost: lines over the whole plan with a ground behind each name, which is a patch on the page of esc.
- **Drawn by the base, so in four themes.** No theme adds a rule. The row said "Look rcl only". The conductor of the run said what it means: no drawing by hand for another look. So a list that holds the base back in three themes went out again.

## Left out, with its reason

- Lines from one piece of work to the next, wider days, hours, and more than one bar in a row: in the backlog (`docs/NEXT.md`). Each is work of its own, and no app has a plan yet.
- "Moved but not saved" as a form of its own: the bar stands on its new days, and goes back with a sentence when the write fails.

## Checks

```
cd ui && npx playwright test lib-plan
cd ui && npx playwright test front-check -g "plan"
node docs/plans/ar-18/faults-46.mjs                             # 79 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_base.py; python3 ui/test_desk.py
```

# AR-18.45: charts, points

To press: `points.html`, one file (`build-45.py`). A bakery again: cold and hot drinks by the degrees of the day, with one day that stands apart, two days at one point and one day whose degrees nobody wrote down; how long a delivery takes by its way; and the weight of a loaf, day by day. A switch for the four themes that the base draws. The address picks: `points.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&at=11&open=1&grey=1` (what each does: the head of `build-45.py`).

| | |
|---|---|
| Before and after at 390 px, light and dark: with no colour, by key, two at one point, a scale that is not from 0, the table open, from right to left, at 320 px and dense | `phone-45.jpg` |
| Before and after at 1440 px, dense, with no colour too, and at 1024 px for a finger | `desktop-45.jpg` |
| The same page in esc, portfolio and grv, at 1440, 1024 and 390 px | `themes-45.jpg` |

No new page was read for it: the sources stand under AR-18.43.

## Decided

- **A third kind, `data-kind="points"`,** on the table, the words over the plot, the hand and the states of the lines.
- **The place along the foot is a column of the table,** with `data-kind="along"` on its head. So a row keeps its name ("Friday 12 June"), and the table shows both numbers of it. Lost: the number in the `th` alone, as AR-18.43 thought. It works too, but then "30 degrees" is the name of the day.
- **The name under the scale is the head of that column.** Nothing new to write, and it cannot say something else than the table.
- **The scale along the foot begins near the first point,** also when that is not 0. A point says where it stands and not how long it is, and the words of the scale say where that is. The scale at the side keeps the rule of the lines, with its sentence and its broken foot.
- **A row with no place is not drawn, and is counted in words** (`lost`): "Not drawn, for nobody wrote down the degrees: 1". Lost: to put it at 0, or to leave it out and say nothing.
- **Two rows at one point make a larger one.** Its area is that of two, three, or four and more; the arrows go to each. Lost: to move one aside, for then it stands at a number that is not in the table.
- **The main one is full and lies below, the others are open forms:** circle, square, triangle, a square on its corner. So what lies under a point is seen, and nobody needs the colour.
- **A mouse finds the nearest point,** and not only the nearest row along the foot: two days with nearly the same degrees can stand far apart.
- **No line through the points,** and no number for how well they go together. Points do not say that one thing makes the other, and the guide asks for a sentence that does not say it.
- **Orange in portfolio and grv,** with an edge of ink, as their bars.

## Left out, with its reason

- The name of a point beside it, for the one that stands apart: in the backlog. The sentence and the words over the plot name it.
- A third number as the size of a point: people compare areas badly, and the size says here how many rows there are.

## Checks

```
cd ui && npx playwright test lib-chart
cd ui && npx playwright test front-check -g "chart"
node docs/plans/ar-18/faults-45.mjs                             # 29 planted faults of the library, each is found
```

# AR-18.44: charts, bars

To press: `bars.html`, one file (`build-44.py`). A bakery again: orders beside each other, with a month that has no number and one that has 0; what was sold, with long names, as bars that lie; all orders in a pile; and money that goes under 0. A switch for the four themes that the base draws. The address picks: `bars.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&at=May&open=1&grey=1&lying=1` (what each does: the head of `build-44.py`).

| | |
|---|---|
| Before and after at 390 px, light and dark: with no colour, long names, a pile, under 0, by key, lying, the table open, from right to left, at 320 px and dense | `phone-44.jpg` |
| Before and after at 1440 px, dense, with no colour too, and at 1024 px with all bars lying | `desktop-44.jpg` |
| The same page in esc, portfolio and grv, at 1440, 1024 and 390 px | `themes-44.jpg` |

What was read stands under AR-18.43; read again on 2026-12-29: [slider of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/slider/), for a hand that goes up and down (`aria-orientation`). Two public guides on bar charts, of the ONS and of the British civil service, were refused by the network here: the rules on zero, gaps and names come from the row.

## Decided

- **A second kind, `data-kind="bars"`,** with the table, the words over the plot, the hand, the keys and the states of the lines. Two words on the part change how they stand: `data-pile` and `data-lying`, and both can be there. Lost: four kinds, with one name each.
- **Bars for things, lines for a time.** A person who compares five shops gets no line that goes from one to the next.
- **A bar begins at 0,** and `data-from` is not read. The line at 0 is the only full one; under 0 a bar goes the other way.
- **No number is an empty place, and 0 is a thick line on the ground.** The place stays free, so the others do not move into it. A pile that lacks a number, or a fifth column that is not drawn, is not the whole: a broken line stands over it. The line of 0 is thicker than a bar of 1 on a scale to 1,000: that 0 is not taken for a gap counts more.
- **Told apart by the filling:** the main one is full, the others have the same edge and in it nothing, slanting lines, points or level lines. The filling is drawn as lines in each bar. Lost: `pattern` of SVG, which needs an `id`, and two charts in one page would share it.
- **The main one is on the ground in a pile,** for only what stands on the ground can be compared by eye.
- **Bars that lie are as high as their rows,** so there is no height to set. A name stands beside its bars, or over them when it is longer than four tenths of the width, on as many lines as it needs, and is never cut. Lost: names that are turned, which nobody reads.
- **In bars that lie, down is the next row.** The slider of the W3C says that down is less. Here the number is that of a row, and a person sees the next one below.
- **What is read has a box round it,** of one thin line, behind the bars. Lost: the line of the other kind, which would go through the bar.
- **Each row has the same room,** also when it has a date: a bar is of a whole month, and not of one moment. So a month with no number needs its row, with an empty cell.
- **Orange in portfolio and grv.** A line in orange has under 3:1 there by day; a ground with an edge of ink has it. In esc an empty bar is glass.

## Left out, with its reason

- The sum over a pile, and the number at the end of each bar: the words over the plot and the table have the numbers. In the backlog.
- Shares of a hundred: the app writes them into its table, and a pile draws them.
- A tile of its own on the board: it is the same component. The site shows it as an example, with its code.

## For AR-18.45 (points)

`KINDS` has two functions now, and `stand()` draws the axes of both; what is of bars alone stands behind `bars`. A kind that wants a scale along the foot can look at `flat()`: it fits the words of a scale into a width.

## Checks

```
cd ui && npx playwright test lib-chart
cd ui && npx playwright test front-check -g "chart"
node docs/plans/ar-18/faults-44.mjs                             # 26 planted faults of the library, each is found
```

# AR-18.43: charts, lines

To press: `chart.html`, one file (`build-43.py`). The numbers of a bakery: orders as three lines with a gap, and the price of flour, whose scale does not start at 0 and whose days are not equally far apart. A switch for the four themes that the base draws. The address picks: `chart.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&at=May&is=work&open=1&grey=1` (what each does: the head of `build-43.py`).

| | |
|---|---|
| Before and after at 390 px, light and dark: with no colour, by key, a finger, the table open, a scale that is not from 0, a try that failed, no numbers, from right to left, at 320 px and dense. `pictures-43.mjs` stops when the row that is read is another, when a word of an axis lies on another or goes out, and when a letter is under 14 px | `phone-43.jpg` |
| Before and after at 1440 px, dense, with no colour too, and at 1024 px for a finger | `desktop-43.jpg` |
| The same page in esc, portfolio and grv, at 1440, 1024 and 390 px | `themes-43.jpg` |

## What was read, on 2026-12-29

| Page | What it decided |
|---|---|
| [Complex images, a tutorial of the W3C](https://www.w3.org/WAI/tutorials/images/complex/) | A short name, and what one sees in words that all people get. So a sentence stands under the name |
| [Slider of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) | The keys and `aria-valuetext`. The W3C has no pattern for a chart, and [its graphics roles](https://www.w3.org/TR/graphics-aria-1.0/) name no key |
| [WCAG 2.2, 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) | Colour and a pattern: each line has its stroke and its point |
| [WCAG 2.2, 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) | Each line has 3:1 against the ground. Lines that cross need none against each other |
| [WCAG 2.2, 1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html) | A box at the mouse must be closed, reached and kept. Here nothing opens over the plot, so there is nothing to close |

## Decided

- **One component, `chart`, with kinds.** `data-kind="lines"` today; bars and points are two more kinds of the same component, with the same table, words and keys. Lost: a component for each, with one contract, one drawing and one table drawn three times.
- **The table is the source.** It stands in the component, and the picture is drawn from its cells. Lost: numbers in the script or in an attribute and a table beside them, which can say different things.
- **What is read stands over the plot,** in the key: the row, and the number of each line. Lost: a box at the mouse. It covers the lines, and on a phone the finger covers it.
- **The hand is a native range over the plot.** One stop, the keys of the browser, and a screen reader hears "May. Shop: 362, Market: 331". Lost: a stop for each point, with 36 presses of Tab.
- **From 0, unless 0 would make the lines flat:** when all numbers lie within a third of the largest, the scale begins later, says so beside the unit, and its foot is a broken line. `data-from="0"` takes 0 again.
- **An empty cell is a gap,** and so is one with a word, as "closed"; a number alone between two gaps has its point. A text such as "1,204" can be read in two ways: it is no number, and the console says so. When no cell can be read there is no picture, and the table stays open: "no numbers" would be false.
- **One loud line, thick, in the colour of the theme.** The others are thin, in the ink, with a stroke and a point of their own. In portfolio by day and in grv the loud line is black and only thick: their orange has under 3:1 on the light ground.
- **Four lines at most.** A fifth would need a stroke that looks like another one.
- **A finger that goes up or down scrolls the page,** and moves the hand only when it goes to the side, or taps.
- **No line is made round.** Between two points nothing was measured.

## Left out, with its reason

- A line that one hides with a press, a line for a goal, a range that is good or bad: in the backlog (`docs/NEXT.md`). With four lines at most all can be seen.
- A second scale at the other side: two scales in one chart can be made to say anything.

## For AR-18.44 (bars), AR-18.45 (points) and AR-18.46 (a plan with bars over time)

**A new kind of chart** is one function in `KINDS` of `ui/lib/chart.js`, one rule or two in `ui/lib/draw/chart.css`, and a second markup for the tests and the guide (`forms`). It gets a `frame`:

| In the frame | |
|---|---|
| `svg` | where the marks go. `mark(name, attributes)` makes one, and `whichOf(i, line)` gives it its `data-line` and `data-main`, so stroke and colour come from the drawing |
| `lines`, `rows` | from the table: `lines[i].name`, `lines[i].main`, `rows[n].cells[i].value` (null is a gap), `.text` as a person reads it |
| `x(n)`, `y(value)` | the place of a row and of a number, from right to left too. `y(0)` is where a bar stands |
| `points`, `top`, `foot` | is there room for a point at each row; the edges of the plot |

Key, words over the plot, hand, mouse, finger, keys, table, states and gap are there with no line of code. What each must add:

- **Bars (.44):** the rows need room at both ends: today the first and the last stand 7 px from the edge (`EDGE`), and a bar needs half of its room. A bar begins at 0 always: give `scaleOf()` `least: 0` for this kind, for a bar from 0.9 lies. Bars are told apart by a pattern, not by a stroke. The line of the hand can be a ground behind the row.
- **Points (.45):** a row has a place along the foot by number already: `<data value="3.5">` in its `th`. The scale of the foot has only the names of the rows: numbers under it are `scaleOf()` and `wordsOf()` a second time. Two rows at one place are two rows, and the arrows reach both.
- **The plan (.46)** is a component of its own, for its rows are tasks and its foot is time. It takes `ui/lib/scale.js`, which knows no chart: `placeOf()` from a day to a place, `everyOf()` for the days that have room, `apart()` for names that lie on each other, `nearest()` for the mouse. `Date.parse()` of a `<time datetime>` is the number. `take.py` brings `scale.js` with each script that imports it.

A new kind is told to `data-kind` in `parts/chart.json`, to the front check (`chartIs` in `front-check-page.js`) and to `related` of the guide. Nothing in `undrawn.json`: the component is there.
# AR-18.41: a text editor

To press: `day-report.html`, one file (`build-41.py`). The report of a day in a bakery, and beside it the same text as the next shift reads it, with a switch for the four themes that the base draws. The address picks: `day-report.html?look=esc&mode=dark&size=dense&paste=1` (all of it: the head of `build-41.py`).

| | |
|---|---|
| On a phone, light and dark, before and after | `phone-41.jpg` |
| At 1024 and 1440 px | `desktop-41.jpg` |
| In esc, portfolio and grv | `themes-41.jpg` |

## Decided

- **What comes in is read as data and drawn anew.** No list of what is bad, for such a list has a hole one day. `read()` takes words and nine tags from nodes that lie in no page; `draw()` makes new ones. Lost: to clean the HTML as a string.
- **The value stands in a native textarea,** and not in the area. So a text that was saved is read before it is in the page, and `required`, a reset and a list of errors work with no code of their own.
- **The browser types the letters, and all else is a change of the data.** The old commands of the browser (`execCommand`) give other nodes in each one. The price: a way back of our own.
- **Nine tags.** No pictures, tables, colours or quotes: each needs a drawing in each theme and a rule of its own.
- **An address is http, https, mailto or tel, and whole.** One such as `/logout` was right on another page, and would lead into the app here.
- **The box for a link hangs on its words** and not on its tool: on a phone it lay over them.
- **A tool by key keeps the focus, by press the text has it.** Escape in the bar goes back to the text.
- **An editor that was finished by others,** as the short list of AR-17 said, was not taken: the library has no package of others in it.

## Checks

```
cd ui && npx playwright test lib-text-editor
cd ui && npx playwright test front-check -g "text editor"
node docs/plans/ar-18/faults-41.mjs                             # 50 planted faults of the library, each is found
```

# AR-18.42: a QR code

To press: `phone-code.html`, one file (`build-42.py`). Four codes in a bakery: the menu, an order whose code gets too old, a network, and a long address, with a switch for the four themes that the base draws. The address picks: `phone-code.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&is=old&stay=1` (what each does: the head of `build-42.py`).

| | |
|---|---|
| Before and after at 390 px: the codes, a longer text, too old, on its way, a new one, read, too long, and dense, light and dark. `pictures-42.mjs` stops when a square is no whole number of pixels, when other words stand in the place of the code, and when a letter is under 14 px | `phone-42.jpg` |
| Before and after at 1440 px, dense, and at 1024 px for a finger | `desktop-42.jpg` |
| The same page in esc, portfolio and grv, at 1440, 1024 and 390 px | `themes-42.jpg` |

## What was taken from where

| Source | What it decided |
|---|---|
| The line "QR code, watermark" of `docs/plans/ar-17/README.md`, which read Ant Design | The states: there, on its way, too old with a button, read. A text name, and the same link as text beside it |
| ISO/IEC 18004, from memory: no page of it was read here | The tables, the repair, the masks. So the result was compared with another encoder, segno, square by square |

## Decided

- **The code says what the link says.** The library reads the address of the link, so the two are never different. A text that is no address stands in `data-text`.
- **Own code, 100 lines, and no package.** The library has no package today. Lost: one that is ready, which an app would have to load.
- **Always dark on light, by night too.** Lost: light squares on the dark ground of the theme, which looks calmer. Some cameras do not read that.
- **White, and not the paper of the theme.** It is the ground with the most contrast. A theme can change it with `--a-code-ground`; the front check asks for 7:1.
- **Each square is a whole number of pixels,** and the rest of the place is free ground. So codes beside each other are equally wide, and no line is blurred. Lost: a code that fills its place to the edge.
- **3 px or more for each square.** A long text makes the place wider, up to 666 bytes. Longer ones get words in place of a code that no phone can read.
- **An old code leaves the page.** Lost: a grey code under the words, which a camera can still read.
- **When it is too old, the link goes too.** It leads to the same place, which holds no longer.
- **The library does not know that a phone has read it.** Only the app can know, and writes `data-is="read"`.

## Left out, with its reason

- A picture in the middle: it covers a part of the code. In the backlog (`docs/NEXT.md`).
- The watermark: another component, and no case has it.

## What reads it

`read-42.py`, on 2026-12-29: 864 pictures of the drawn component, 18 for each cell. How many each decoder read:

| ZXing, jsQR, OpenCV | menu, 24 bytes | one letter | network, 31 | other letters, 52 | long, 280 | longest, 666 |
|---|---|---|---|---|---|---|
| as it is | 18, 18, 18 | 18, 18, 18 | 18, 18, 18 | 18, 18, 18 | 18, 18, 18 | 18, 18, 0 |
| turned by 7 | 18, 18, 16 | 18, 18, 18 | 18, 18, 18 | 18, 18, 18 | 18, 18, 8 | 18, 18, 0 |
| turned by 45 | 18, 18, 18 | 18, 18, 18 | 18, 18, 18 | 18, 18, 18 | 18, 18, 16 | 18, 18, 18 |
| turned by 180 | 18, 18, 18 | 18, 18, 18 | 18, 18, 18 | 18, 18, 18 | 18, 18, 18 | 18, 18, 0 |
| blurred | 18, 18, 18 | 18, 18, 18 | 18, 18, 18 | 18, 18, 18 | 18, 18, 18 | 18, 18, 0 |
| from the side | 18, 18, 18 | 18, 0, 18 | 18, 18, 18 | 18, 18, 18 | 18, 18, 18 | 18, 0, 0 |
| small, 2 dots a square | 18, 18, 14 | 18, 16, 0 | 18, 18, 0 | 16, 15, 0 | 18, 12, 0 | 18, 7, 0 |
| a poor photo | 18, 13, 18 | 18, 8, 18 | 18, 16, 18 | 18, 16, 18 | 18, 16, 6 | 18, 14, 0 |

ZXing or jsQR read each picture, and nobody read a wrong text. The gaps of jsQR and OpenCV are with few squares on one side, and very fine ones on the other.

## Checks

```
node --test ui/scale.test.mjs                                   # the arithmetic: axis, words of a tick, room
cd ui && npx playwright test lib-chart
cd ui && npx playwright test front-check -g "chart"
node docs/plans/ar-18/faults-43.mjs                             # 86 planted faults of the library, each is found
node --test ui/qr-code.test.mjs                                 # 164 codes beside those of segno
cd ui && npx playwright test lib-qr-code
cd ui && npx playwright test front-check -g "QR code"
node docs/plans/ar-18/faults-42.mjs                             # 38 planted faults of the library, each is found
python3 docs/plans/ar-18/read-42.py                             # its packages: the head of the file
python3 ui/test_undrawn.py; python3 ui/test_base.py; python3 ui/test_desk.py
```

# AR-18.40: a picture row

To press: `picture-row.html`, one file (`build-40.py`). A tent in a shop, what goes with it, and pictures of a trip that nobody can press, with a switch for the four themes that the base draws. The address picks: `picture-row.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&on=1&few=1` (what each does: the head of `build-40.py`).

| | |
|---|---|
| Before and after at 390 px: at the beginning, one step on, at the end, by key, one at a time, all of them fit, from right to left, at 320 px and dense, light and dark. `pictures-40.mjs` stops when the words under the row are others, when a picture is cut at its side, and when a letter is under 14 px | `phone-40.jpg` |
| Before and after at 1440 px, dense, and at 1024 px for a finger | `desktop-40.jpg` |
| The same page in esc, portfolio and grv, at 1440, 1024 and 390 px | `themes-40.jpg` |

## What was read, on 2026-12-29

| Page | What it decided |
|---|---|
| [Carousel of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) | A group with a name, native buttons, and a press that does not move the focus, so one can press again. A name does not say "carousel" |
| [Carousels, a tutorial of the W3C](https://www.w3.org/WAI/tutorials/carousels/functionality/) | What is in view now is said in a polite live region after a press |
| [WCAG 2.2, 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) | Nobody must drag: the buttons do all of it |
| [Fluent 2, carousel](https://fluent2.microsoft.design/components/web/react/core/carousel/usage) | One that moves by itself needs a way to stop it. This one does not move |
| [Ant Design, carousel](https://ant.design/components/carousel/) | Arrows and points are settings there. Here the buttons are always there when something is left |
| Material 3, carousel | Its page has no words without its script. What the plan took from it stands in `docs/plans/ar-17/README.md`: the arrows between the items, and a link that shows all |

## Decided

- **Only whole pictures.** The row begins and ends at the edges of the page. Lost: a piece of the next one, which breaks the grid. The line, the words and the buttons say that there is more.
- **A list, and not slides.** All items are always there for a screen reader, the Tab key and a page with no script. So no `aria-roledescription`: "carousel" would promise that the others are hidden.
- **It never moves by itself.** Lost: the turning row of the plan, with a button to stop it. It takes the words away while one reads, and no case needs it.
- **The piece of the line that is in view is thick, and the rest is thin.** Lost: a line of one thickness with the orange of portfolio and grv, which had 2.6:1 and 1.8:1 by day.
- **A line, and not points.** Seven points for seven pictures are small to press, and twenty have no room. The line shows how much there is and where one is.
- **The buttons go on by all that is in view,** the arrows by one. Lost: the buttons by one, with five presses for five pictures.
- **No way round at the end.** The button is off there and keeps the focus.
- **It is said one time, when the row stands still,** and only after a button or a key. A finger or a wheel says nothing, and an arrow on a link says nothing, for the link is heard itself.
- **An arrow goes nowhere when the app keeps the row.** Else the focus would be on something that nobody sees.

## Left out, with its reason

- Small pictures to pick from, with one large: `gallery` does that.
- An event for each scroll of a finger, and a mouse that drags. In the backlog (`docs/NEXT.md`).

## Checks

```
cd ui && npx playwright test lib-picture-row
cd ui && npx playwright test front-check -g "picture row"
node docs/plans/ar-18/faults-40.mjs                             # 54 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_base.py; python3 ui/test_desk.py
```

# AR-18.39: a name with @, and a foot bar

To press: `name-foot.html`, one file (`build-39.py`). The day of a bakery, with a switch for the four themes that the base draws. The address picks: `name-foot.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&text=Ask%20%40mi&at=orders` (what each does: the head of `build-39.py`).

| | |
|---|---|
| On a phone, light and dark, before and after | `phone-39.jpg` |
| At 1024 and 1440 px | `desktop-39.jpg` |
| In esc, portfolio and grv | `themes-39.jpg` |

## What was read, on 2026-12-29

| Page | What it decided |
|---|---|
| [Combobox of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) | The keys, and a list whose first answer is marked at once. The focus stays in the field, and `aria-activedescendant` says which one is marked. No role `combobox`: HTML allows none on a text area, so a line that is heard says that there is a list |
| [Ant Design, Mentions](https://ant.design/components/mentions/) | More than one sign, names that come late, a field for one line or many |
| [Apple, tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) | Places and no acts, words always there, no place off or away, the sign beside the words where it is wide |
| [WCAG 2.2, 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) | A bar that stays must not cover what has the focus; `scroll-padding` is the way |
| Material 3, navigation bar | Its page has no words without its script. What the plan took from it stands in `docs/plans/ar-17/README.md` |

## Decided

- **The list hangs on the field and not on the letter.** It stands still while one writes, and is as wide as the field on a phone. Lost: a list at the letter, which jumps, and which needs a hidden copy of the text to be measured.
- **The first name is marked at once,** so `@mi` and Enter is enough. With no answer Enter is a new line, as ever.
- **The key that takes a name is the list's alone.** A chat that sends with Enter hears it on the field, before the library would; so the library listens on the way down.
- **A name is words.** Who is named is read from the text at each letter, so the way back, a paste and a changed letter need no code of their own. Two people with one name count by the one that was picked last.
- **Words after a space must go on with the name.** Else "#1 priority" would become an order at the next Enter.
- **The name is put in as if it was typed** (`execCommand`), so one Ctrl Z takes it back. Browsers call that way old, and there is no other one that keeps the way back; with none of it the text is set by hand.
- **The foot bar is measured,** for larger letters take a second line. A fixed number in CSS would be wrong there.
- **In a wide window the app takes it away.** The library cannot know which other menu there is.

## Left out, with its reason

- A name with a ground of its own in the text: a native text area has one drawing for all. An editor of rich text is another component.
- "More" in the foot bar: Apple advises against it. In the backlog.

## Checks

```
cd ui && npx playwright test lib-at-name lib-foot-bar
cd ui && npx playwright test front-check -g "at name|foot bar"
node docs/plans/ar-18/faults-39.mjs                             # 69 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_base.py; python3 ui/test_desk.py
```

# AR-18.17: a month, and a date

To press: `one-day.html`, one file (`build-17.py`). A repair shop asks for the day of a visit, and writes down the first day of work of a new colleague, with a switch for the four themes that the base draws. The address picks: `one-day.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&open=1&week=7&lang=pt&typed=2026-12-20` (what each does: the head of `build-17.py`).

| | |
|---|---|
| Before and after at 390 px: the month and the date, the box open, by key, on a day that is not free, under a hand, typed wrong, with a week from Sunday in Portuguese, and from right to left, light and dark. `pictures-17.mjs` stops when a box is not open or goes out of the window, when another day is picked, and when a letter is under 14 px | `phone-17.jpg` |
| Before and after at 1440 px, dense, and at 1024 px for a finger | `desktop-17.jpg` |
| The same page in esc, portfolio and grv, at 1440, 1024 and 390 px | `themes-17.jpg` |

## What was read, on 2026-12-29

| Page | What it decided |
|---|---|
| [Date picker dialog of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/) | The box opens at the day of the field, or at today. Picking closes it. The month is a live region, and the names of the days are whole for a screen reader |
| [Grid of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) | One stop for all days, and the arrows in it |
| [Calendar of Atlassian](https://atlassian.design/components/calendar/usage) | The arrows reach a day that is off too, and the reason stands in the text before it |

`calendar.js`, which `date-range` has since AR-18.15, had the days and the keys already. It got two things: one day in the place of two, and days that are not free.

## Decided

- **The value is that of a native date input,** in `month` one that nobody sees. So the form, the reset, min and max are of the browser. Lost: a value in an attribute, with a second truth beside the form.
- **The part `month` stands in the box of `date` as it stands alone.** One markup, one drawing, one set of keys.
- **`date-range` is not changed.** Its box would get another markup, and AR-21.4 draws the old one now. In the backlog.
- **A day that is not free is struck out, and one out of min and max is only faint.** With both struck out a month at the end of the range is a wall of lines.
- **`data-off` has dates and days of the week in one list,** `"7 2026-12-24"`. Lost: a function of the app, which markup cannot carry.
- **A day that is not free is wrong when it is typed too.** The words are those of the error of the field.
- **The picked day has the loud colour of the theme:** the ink in rcl, the green of esc, the orange of portfolio, the green of a key that is on in grv. Nothing else on the days is loud but the point of today.

## Left out, with its reason

- Numbers of the weeks, a list of years, events on the days: no case has them. In the backlog (`docs/NEXT.md`).
- A button "Today": the box begins there when the field is empty.
- A press on the picked day that takes it back: in a form that must have a day it goes wrong by accident.

## Checks

```
cd ui && npx playwright test lib-month.spec lib-date.spec lib-date-range
cd ui && npx playwright test front-check -g "a month|a date"
node docs/plans/ar-18/faults-17.mjs                             # 41 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_base.py; python3 ui/test_desk.py
```

# AR-18.38: any colour, and stars

To press: `paint-stars.html`, one file (`build-38.py`). The page of a bakery, with a switch for the four themes that the base draws. The address picks: `paint-stars.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&open=1&paint=teal&stars=0` (what each does: the head of `build-38.py`).

| | |
|---|---|
| Before and after at 390 px: the box open and closed, by key, typed right and wrong, no colour, no stars, a hand on them, and from right to left, light and dark. `pictures-38.mjs` stops when a box is not open or goes out of the window, when the field has another colour or another number of stars is given, and when a letter is under 14 px | `phone-38.jpg` |
| Before and after at 1440 px, dense, and at 1024 px for a finger | `desktop-38.jpg` |
| The same page in esc, portfolio and grv, at 1440, 1024 and 390 px | `themes-38.jpg` |

## What was read, on 2026-12-29

| Page | What it decided |
|---|---|
| [Slider of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) | The arrows by one step, Page by more, Home and End. A slider has one value, and the area has two: the second one is said in `aria-valuetext` |
| [Radio group of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/radio/), and its [rating](https://www.w3.org/WAI/ARIA/apg/patterns/radio/examples/radio-rating/) | Stars are radios with a name each; one stop, and an arrow goes on and takes it. The same for the ready colours |
| [React Spectrum, ColorField](https://react-spectrum.adobe.com/ColorField) | A field shows the hex code when nothing else is asked. The page of its area was refused by the network here |
| [Ant Design, Rate](https://ant.design/components/rate/) | It takes the stars back with a second press on the same one, and offers half stars. Both are left out |

## Decided

- **The code stands in the page, and the box is an extra.** Lost: a box that has the code in it, for then one must open it to type.
- **The value is `#rrggbb` in small letters,** as a native input of the type color sends it. "teal" is written as its code when one leaves the field, and not while one types.
- **A press in the box is the colour at once, and Escape keeps it.** Lost: two buttons, "Take" and "Cancel", which are one more step for each try. A reset of the form brings the first one back.
- **The point is a square with a line of the ink and one of the ground,** so it is seen on each colour. Flat, with no ring and no shade.
- **Black and grey keep the hue** that a person picked. A code cannot say it, and the point would jump to red.
- **Native radios for the stars,** so the keys, `required`, the reset and the value are of the browser.
- **A button with words takes them back.** Lost: a second press on the same star, which nobody finds and which goes wrong by accident.
- **The stars that a person gives have the loud colour of the theme, a score has the ink.** On a page with twenty scores twenty loud rows would shout.

## Left out, with its reason

- A colour that is seen through, a gradient, a colour from the screen: no case has them. In the backlog (`docs/NEXT.md`).
- Half stars to give: a place of 22 px is too small for a finger.
- The small pictures of the colours used before: the app knows them, and can put them among the ready ones.

## Checks

```
cd ui && npx playwright test lib-any-colour lib-stars
cd ui && npx playwright test front-check -g "any colour|stars"
node docs/plans/ar-18/faults-38.mjs                             # 52 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_base.py; python3 ui/test_desk.py
```

# AR-18.37: floating button, and two lists

To press: `main-lists.html`, one file (`build-37.py`). The orders of a bakery, and the columns of its invoice list, with a switch for the four themes that the base draws. The address picks: `main-lists.html?look=esc&mode=dark&size=dense&dir=rtl&old=1&only=columns&open=1&down=300&lists=moved` (what each does: the head of `build-37.py`).

| | |
|---|---|
| Before and after at 390 px: the button, small and with its menu, the lists at rest, after a move, with a search that finds nothing, and from right to left, light and dark. `pictures-37.mjs` stops when the menu is not open or goes out of the window, when the button is not in its corner, and when a letter is under 14 px | `phone-37.jpg` |
| Before and after at 1440 px, dense, and at 1024 px for a finger | `desktop-37.jpg` |
| The same page in esc, portfolio and grv, at 1440 and at 390 px | `themes-37.jpg` |

## What was read, on 2026-12-29

| Page | What it decided |
|---|---|
| [Listbox of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) | Many picks with no key held: Space ticks, Shift goes on, Ctrl+A takes all |
| [Its example with two lists](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/) | Enter adds, Delete takes out, Alt with an arrow puts in order, and the focus stays in the list, on the next one that is there |

The page of Material about its button gives no words without its script, so its line in `docs/plans/ar-17/README.md` was taken: the name says what it does, Tab reaches it early, it hides no focus, and on the web it is a button and a menu.

## Decided

- **The button is flat, with a gap in the colour of the page round it.** Lost: the shade that says "I float".
- **It stands first in the markup.** Lost: last, where it would have room of its own at the end of the page, for then one comes to it after two hundred rows.
- **The words go on the way down, and the sign stays.** Lost: a button that hides, for then nobody finds it, and the focus in it is lost.
- **What has the focus is not under it:** the page gets `scroll-padding`, so the browser does it, with no script.
- **With the menu open the plus is a cross,** and the focus goes to the first item, as in each menu here. Material keeps it on the button.
- **Two lists of ticks, and not two native selects:** on a phone a native one shows no list.
- **Plus and minus on the two buttons,** and arrows for the order alone. Lost: arrows to the sides, for on a phone the lists stand under each other, and arrows up and down would mean two things.
- **What went over just now has the point of the theme.** It is the one loud thing in the lists.
- **A tick stays while the search hides it,** and goes over with the others: one looks for "tax", ticks it, looks for "date", ticks it, and adds both.
- **What goes back stands where it was,** and not at the end.
- **While the right list has letters in its search, its order cannot be changed.** One does not see what it would go past.

## Left out, with its reason

- A button for all, and a drag between the lists: in the backlog (`docs/NEXT.md`).
- A double click that moves one: on a phone two quick taps would do it by mistake.
- Three sizes of the button: the size of the page (large, dense) gives two.

## Checks

```
cd ui && npx playwright test lib-floating-button lib-two-lists
cd ui && npx playwright test front-check -g "floating|two lists|ticked item|went over|list is empty|item that is too low"
node docs/plans/ar-18/faults-37.mjs                             # 55 planted faults of the library, each is found
python3 ui/test_undrawn.py; python3 ui/test_base.py; python3 ui/test_desk.py
```
