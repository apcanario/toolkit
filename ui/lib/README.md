# ui/lib, ui/fronts, ui/concepts and the switchboard

One library that knows what a part does, one folder per app that knows how it looks, one page that shows both. The plan: `docs/plans/2026-12-22-ui-library.md`. Twenty parts, and one look for each folder in `ui/fronts/` (a real app) and in `ui/concepts/` (a playground system: no app has it); `ui/gallery/board.json` has the order of the looks, of the concepts and of the parts.

```
python3 ui/gallery/front_tokens.py                        # the tokens of each look, from its app
python3 ui/gallery/board_build.py --one-file --files      # ui/gallery/out/switchboard.html, no request; and out/site/, a look loads on touch
cd ui && npx playwright test swap board lib               # UI_WEBKIT=1: in WebKit too
cd ui && npx playwright test swap.spec -g "CPU 6x" --workers 1   # the time of a swap: alone, or the other tests are in the number
node ui/times.mjs                                         # where the time of the jobs goes: the newest run of main beside the one 12 before it
TOUCHED_BASE=origin/main node ui/touched.mjs              # what a pull request with your changes looks at, what it leaves out, and why
```

**A new component** brings files of its own and changes no list. They all have its name, `<name>`:

| File | What it is |
|---|---|
| `ui/lib/<name>.js`, `<name>.css`, `parts/<name>.json`, `.html`, `.guide.json`, `.<an example>.html` | what it does, its layout, its contract, its markup, its guide |
| `ui/lib/draw/<name>.css` | how the base draws it. Each rule begins with `[data-part="<name>"]`, or it could reach another component |
| `ui/each/<name>.json` | what the board, the check, the site and the tests ask of each component. Before it was a line in ten shared lists |
| `ui/each/<name>.check.mjs`, `<name>.page.js` | only when the check asks more of it than of all: `export default async ({ tab, say, snap, … }) => {}` in Node, and `export default ({ cell, settled, … }) => ({ name: () => {} })` in the browser, for `tab.do('name')` |
| `ui/tests/lib-<name>.spec.ts` | its tests |

`ui/each/<name>.json`, for example `{ "word": "Night light", "height": 200, "states": "rest hover focus pressed|asleep", "takes": { "button": ["PRESS"] }, "undrawn": ["ram", "wado"] }`. A key that nobody reads is an error. The first five are needed (`takes` when it has a control):

| Key | What it says |
|---|---|
| `word` | its name on the board |
| `height` | px of its tile in the check, 342 px wide |
| `states` | each state of its contract: those that the check puts on a control, and after the first `\|` those that it only knows |
| `takes` | for each control the states that it can be in; `PRESS` is hover, focus and pressed |
| `undrawn` | the looks that do not draw it yet. `ui/test_undrawn.py` has their line in `BEGAN` too, for this list only gets shorter |
| `is` | `room`, `modal`, `layer`, `pick`, `fits`, `hangs`: the lists of `ui/front-check.mjs` and `front-check-page.js` with these names say what each means; `late`: it draws only when a person comes near; `opens`: the selector of what opens |
| `made_of`, `unseen` | the layouts of others that it stands on; selectors of what is for the ear only, each with `[data-part="<name>"]` |
| `tile`, `one`, `place` | px of its tile on the board, and in the view of one part in all looks, when that is not the usual one; declarations for its place in the tile |
| `by_script`, `away` | selectors: what its script draws, so a page with no script lacks it; controls that have no box until they are used; each with `[data-part="<name>"]` |
| `search`, `access` | the words that other kits have for it; `{ "file": its test, "wcag": the test with axe, "keys": { key of the contract: name of a test } }` |
| `planted` | the faults that the check must find in it, as those in `DESK` of `ui/tests/front-check.spec.ts` |

A new shared helper beside it (as `scale.js`) is free too, as long as only new or changed components take it. Then the pull request runs its tests, the check of it in each look, its page, and one pass of the shared tests over a board with this tile and a few others. A line in one of the old lists still works; it starts all, and the log says so. To see it: `TOUCHED_BASE=origin/main node ui/touched.mjs`.

**Keep your tests cheap.** The tests of a component stand in `ui/tests/lib-<its name>.spec.ts`, and nowhere else: then a pull request that does not reach the component leaves them out (`ui/touched.mjs`), and main runs them. A file that tests some components together and has the name of none stands in `TOGETHER` of `ui/touched.mjs`. A loop over all components inside of another file asks `runs(name)`, or it makes each pull request longer with each component. **A test that opens the board** takes `WHOLE` or `FEW` of `ui/tests/looks.ts`: `WHOLE` only when it looks at each tile, for a tile costs time each time that a page with it is opened. The files that start everything are those that all share: the tokens and the style sheet of a look, `core.js` and the other helpers, the lists, the check, the helpers of the tests, a rule that can reach another component, and each new file with no name of a component. So a repair of one component stays in its own files where it can. Before a new test, look if a fault that you plant is found already: then the test is there. After a slice with many tests: `node ui/times.mjs --write`, which cuts the four parts of `board` again so that they end together.

| Part | The library does | State is in |
|---|---|---|
| button | turns `aria-pressed`, when the app wrote it | `aria-pressed` |
| choice | one of many (radios, one tab stop, arrows choose) or many (`data-many`); with a textarea in it the value goes out with a form | `aria-checked`, `aria-pressed`, a textarea with a value on each line |
| switch | role, a tap turns it | `aria-checked` |
| slider | `--at` for the fill, the words, also of an `<output for="id">` elsewhere | the native range |
| tabs | roles, arrows, shows the panel | `aria-selected`, `hidden` |
| sheet | opens, names, holds the focus and gives it back | native `dialog` |
| disclosure | `partchange` before it opens; a close can wait for a fold (`e.detail.until`); a second form has a button at any place | native `details`; with a button `aria-expanded`, `data-open`, `inert` |
| pager | counts, words, an end that keeps the focus | `data-at` |
| field | ties label, hint and error; shows the error when the person leaves the field | the browser's validity |
| toast | live region, one at a time, a time that stops on focus | native popover |
| select | the label, the hint and the error, as the field | the browser's validity |
| checkbox | the one that leads the others (`data-all`): some of them | native `checked`, `indeterminate` |
| search | the button that empties it; the number that is found is said | the native value, `hidden` |
| table | sorts by a head; the box scrolls and has a name (`table.css`: its layout) | `aria-sort` |
| popover | the place of the box, its name, one Escape for one box, the focus back | native popover, `aria-expanded` |
| tooltip | when the words come and go; the place | native popover |
| menu | roles, arrows, a letter, a tick, one level below; the place | native popover, `aria-checked` |
| toolbar | one stop of the Tab key, the arrows; what does not fit goes into the menu and comes back (`toolbar.css`: its layout) | `data-away`, `aria-pressed` |
| form | stops a wrong form, shows the list of errors and brings the focus to it; a line leads to its field (`form.css`: one column or two) | the browser's validity, `hidden` |
| tag | a cross takes it away; the focus goes to the next one; the cross has the name of its tag | the tags that are there |
| combobox | the list gets shorter while one types, the keys, the mark, one answer is picked and its value goes out; asks an app that is slow (`combobox.css`: its layout) | an input with the value, `aria-selected`, `data-now`, `aria-busy` |
| multiselect | as combobox, but the list stays open, each answer has a tick, the field says how many, and the form gets one entry for each value (`multiselect.css`: its layout) | a textarea with a value on each line, `aria-selected`, `data-now`, `aria-busy` |
| tag-field | round the input of a `multiselect`: a tag for each answer that is picked; Backspace takes the last one away, the arrows walk over them, all are one tab stop (`tag-field.css`: its layout) | `hidden` on the tags; the values are of the multiselect |
| top-bar | folds what has no room into its button, says there which page is the current one, brings the focus to the content (`top-bar.css`: its layout) | `popover` on what is folded, `data-away`, `aria-current` |
| side-nav | the main menu at the side: folds to a rail of pictures, where a group is a box beside it and the words of a row are its tooltip; lies over the page where the window is narrow; a closed group says that it holds the current page (`side-nav.css`: its layout) | `data-rail`, `popover`, `aria-expanded`, `aria-current` |
| breadcrumbs | one line; folds the steps in the middle into their button when there is no room (`breadcrumbs.css`: its layout) | `popover` on what is folded, `data-away`, `data-cut` |
| many-tabs | round `tabs`: what has no room is in the menu at the end of the row; the chosen tab, and the one with the focus, always stand in the row (`many-tabs.css`: its layout) | `data-away` on a tab that is not seen, `hidden` on its item |
| pagination | the numbers with a first and a last one, seven places or five, a field for a page that is far, the rows on a page; a list with no known end (`pagination.css`: its layout) | `data-at`, `data-count`, `aria-current`, `aria-disabled` |
| dialog | on the code of `sheet`: where the focus goes first, a click beside it that loses nothing, a body that scrolls between head and foot, and the app can say no (`dialog.css`: its layout, five sizes) | native `dialog`, `role="alertdialog"` for a question |
| side-panel | on the code of `sheet`: beside the page, which stays in use, or over it where there is no room; several openers share one panel (`side-panel.css`: its layout) | native `dialog`, `aria-expanded` on its openers |
| progress | says the start and the end and no step; a full bar when it is done; the words of the app are the value (`progress.css`: its layout) | native `progress`, `data-is`, `hidden` |
| waiting | shows its sign and its words after a second, always says the end; what loads is busy (`waiting.css`: the end is heard and not seen) | `data-is`, `hidden`, `aria-busy` |
| nothing-here | no code: words in the place of a thing that is not there, and one step | - |
| work-table | round `table`: on its way, there, nothing here, failed; one menu for all rows, and the arrows go from row to row; a second column that stays; long words cut or whole (`work-table.css`: its layout) | `hidden`, `data-bare`, `data-two`, `data-whole`, `tabindex` on the buttons of the rows |
| pick-rows | round `work-table`: ticks for one, some, the page and the whole list; what is ticked is a list of values and stays with a sort and another page (`pick-rows.css`: its layout) | native `checked` and `indeterminate`, the hidden field `value`, `tabindex` on the ticks |
| act-on-many | one line: how many are ticked, said aloud, and the tools for all of them (`act-on-many.css`: its layout) | `hidden`, `data-bare`, `data-count` (by `pick-rows`) |
| table-bar | the search, the tools, how many there are and the filters that are on, in one bar: one word to the app when all filters go, and the focus of what went; a place for the actions of the ticked rows, which moves nothing (`table-bar.css`: its layout) | `hidden` on the button for all filters and on the place |
| record-facts | no code: the facts of one record in as many columns as have room (`record-facts.css`: its layout) | - |
| state | no code: a word that says how a thing stands, and its kind | - |
| help-button | a sign that opens a few words on a click; they stay, and go when the focus goes on | native `popover`, `aria-expanded`, `aria-controls` |
| split-button | the arrow is off while the main button is busy; the menu hangs on both buttons (`split-button.css`: its layout) | `aria-disabled` and `data-waits` on the arrow |
| right-click | the menu of a thing at the mouse, at a finger that holds, or by key: it presses the button of the thing and hangs its menu at the point; says which thing (`right-click.css`: a hold marks no words) | none: that of the menu |
| field-extras | in a `field`: a unit that leads to the input, a password that is shown and hidden again before it is sent (`field-extras.css`: its layout) | `aria-pressed`, native `type` |
| number-field | in a `field`: minus, plus and the page keys round a native number input; min, max and step are the browser's, a button at its end is off, a wheel scrolls the page (`number-field.css`: its layout) | native `value`, `aria-disabled` on the buttons |
| switch-field | a native checkbox with the role switch, with a hint and an error as in `field`; its value goes with the form by itself | native `checked` |
| date-range | in two `field`s: the last day is not before the first; one calendar where two presses pick both, with the words and the first day of the week of the app (`date-range.css`: its layout; `calendar.js`: the days of a month and their keys, the same as in `month`) | native `value` of two date inputs, `data-is` on the days |
| range-slider | two thumbs on one track that do not cross; a finger takes the nearer one; the words of each (`range-slider.css`: its layout) | native `value` of two ranges, `--low`, `--high`, `data-held` |
| edit-in-place | round a `field`: a value as words, and a field after a press; Enter and leaving save, Escape gives the old value back; a write that takes time or fails (`edit-in-place.css`: its layout) | native `value`, `hidden`, `data-is` |
| upload | round a `field` with a native file input: files are picked or dropped, checked, kept together and sent by the app, with a `progress` in a row for each (`upload.css`: its layout) | native `files` of the input, `data-is` of each `progress`, `data-refused`, `data-over` |
| page-head | the name of a page as its h1, its `state`, one line under it and its actions; where they have no room, all but the first go behind one button (`page-head.css`: its layout) | `popover` on the fold, `data-away` on its button |
| form-steps | round a `form`: its groups one after the other, with a line that says which steps are done; each step is checked when one goes on, and the app hears one submit (`form-steps.css`: its layout) | `aria-current="step"`, `data-is` on the steps, `hidden` on the pages |
| tree | a list in a list: branches that open, one thing chosen; one stop of the Tab key, the arrows, Home, End and the first letters (`tree.css`: its layout) | `aria-expanded`, `aria-selected`, `data-holds` on a closed branch that holds the chosen one |
| small-question | a small box beside the button that was pressed: "Delete invoice 1042?"; one box for all things of a kind, the focus on the button that changes nothing, a write that takes time (`hang.css`: its layout) | `:popover-open`, `aria-expanded` on its buttons, `data-is` |
| open-rows | round `work-table`: an arrow before the name opens what is below the row; one stop for all arrows, one button for all rows (`open-rows.css`: its layout) | `aria-expanded` on the arrows, `hidden` on what is below |
| own-columns | round `work-table`: a person makes a column wider, moves it, or takes it away, in one box with a line for each, or with a bar at the end of a head (`own-columns.css`: its layout) | `hidden`, `data-wide` and the order of the heads |
| cells-to-edit | round `work-table`: one types in the cells as in a sheet; the arrows go from cell to cell, one field for each column, a write that takes time or fails (`cells-to-edit.css`: its layout) | `aria-readonly`, `aria-busy` and `aria-invalid` on the cells, `data-is` |
| huge-table | round `work-table` or `pick-rows`: thousands of rows, of which those that one sees are in the page. It asks the app for them, keeps the room of the others, and goes through all of them by key (`huge-table.css`: its layout) | `data-total`, `data-at` on the rows, `aria-rowcount`, `aria-rowindex` |
| list-to-select | one row of a list is chosen, by press or by key; the arrows choose nothing (`list-to-select.css`: its layout) | `aria-selected` on the rows |
| move-by-hand | a list that a person puts in order: a handle to drag, two buttons that do the same, the arrows by key; each move is said, and the app hears the new order one time (`move-by-hand.css`: its layout) | the order of the rows, `data-held`, `aria-pressed` on the handles |
| count | how many are new, on a thing: a short number that one sees, the whole one that one hears, nothing at 0 (`count.css`: its layout) | `hidden`, its two texts |
| person | a small picture of a person or a firm, and the letters of the name when there is none (`person.css`: its layout) | the letters, `data-is` |
| cut-words | a text that is cut after some lines, and a button that shows all of it, there only when something is cut (`cut-words.css`: its layout) | `data-open`, `aria-expanded`, `hidden` on the button and its words |
| several-notes | notes over the page, the newest on top, each with its own way back; one with a way back has no time, and more than three fold under a button (`several-notes.css`: its layout) | native popover, `hidden` and `data-folded` on the notes, `data-open` |
| grey-forms | grey shapes in the place of what comes, only where nothing stands yet; they go when the content is there (`grey-forms.css`: its layout) | `data-is`, `hidden`, `aria-busy` |
| message-to-close | a message in the page: heard when it comes, closed by a cross or by a try that works; the focus goes on to the next thing (`message-to-close.css`: its layout; `message.js`: what it shares with `app-message`) | `hidden` on the message, `aria-busy` on its button |
| app-message | one strip over the whole app: the worst one first and one at a time; it hears the network by itself, and says how high it stands (`app-message.css`: its layout) | `data-is` on the messages, `hidden`, `--app-message` on the page |
| button-group | two or three buttons for one thing: all in one line or all under each other, and while one is busy the others wait (`button-group.css`: its layout) | `aria-disabled` and `data-waits` on the others, `data-under` |
| time-field | in a `field`: a native time input, and a box with the times that the app offers; one press takes a time, and what the input would refuse is off (`time-field.css`: its layout) | native `value`, `aria-selected`, `aria-disabled` and the words of a time that has none |
| commands | a key opens it from anywhere: one field finds each command and each page, Enter runs the marked one, and the focus is back before it runs (`commands.css`: its layout; it stands on `sheet.js` and `pick-list.js`) | `data-now` and `aria-selected` on the marked one, `hidden` on what does not fit, `aria-busy` on the list |
| tour | small boxes that show a new person round, each beside its thing, with a hole in the veil (`tour.css`: its layout; it stands on `sheet.js`, and its place is of `hang.js`) | `hidden` on the steps and buttons, `data-lit`, `--tour-x` and the three others |
| error-page | what stands in the place of a page that cannot be shown: the title can take the focus, and a button tries again and says when it was in vain (`error-page.css`: its layout; `message.js` does the try) | `aria-busy` on the button, `hidden` on its words |
| used-space | how much of a place is full, with the native `meter`: it shows the line that is true now, nearly full, full or over, and a screen reader hears it when it comes (`used-space.css`: its layout) | `data-is`, `hidden` on the lines, `aria-valuetext` on the bar |
| pick-in-levels | in a `field`: a button, and a box with the levels side by side, or one at a time where there is no room; an end is taken, and its value goes with the form (`pick-in-levels.css`: its layout) | native `value`, `aria-expanded`, `aria-selected`, `data-holds`, `hidden` on the levels, `data-one` on the box |
| table-in-levels | rows that hold other rows, with the same columns: they open and close, the arrows go through rows and cells, and rows that come later say how far they are (`table-in-levels.css`: its layout) | `aria-expanded`, `aria-level`, `hidden` on the rows, `aria-busy`, `data-failed` |
| filter-rules | a filter from rules: "and" in a group, "or" between groups, and all of it as one sentence that is read aloud; a new rule is a copy of the app's own template (`filter-rules.css`: its layout) | native `value`, the words of the sentence, `hidden` |
| comments | what people said about a thing, one level of answers, and a field: say, answer, change, take away. The words stay in the field until the app has them, and the focus is on what is new (`comments.css`: its layout) | `data-is` on a form and on a comment, `data-gone`, `data-new`, `hidden` |
| large-picture | a small picture opens over the page, on the part `sheet`: nearer, turned, moved and the next one, by key, by mouse and by finger, and a small map of the piece that one sees (`large-picture.css`: its layout) | `data-is`, `--picture-zoom`, `--picture-turn`, `data-moves` and `data-side` on the stage, `aria-disabled` on its buttons |
| machine-mark | a mark on words or a value that a machine made: a press opens from what it made them, and how wrong they can be (`machine-mark.css`: its layout; the place of the box: `hang.js`) | `aria-expanded` |
| old-notes | what the app has told, to read again: a button with the number of the new ones, and a list; what was in view is new no more, and what a toast or several-notes says can be kept (`old-notes.css`: its layout) | `aria-expanded`, `data-new`, `data-count`, `hidden` |
| month | the days of one month in the page, to pick one from: the value is that of a native date input that nobody sees, or of the `date` round it. The words, the first day of the week and the days that are not free are of the app (`month.css`: its layout; `calendar.js`: the days and their keys, the same as in date-range) | native `value`, `data-is`, `aria-selected`, `aria-current` and `aria-disabled` on the days |
| date | in a `field`: one day, typed into a native date input, or picked from a `month` in a box beside it. A day that is not free is held back when it is typed too (`date.css`: its layout; the place of the box: `hang.js`) | native `value`, the state of the month, `aria-expanded` |
| any-colour | in a `field`: the code of a colour, typed as a code or a name, and a button with that colour. It opens a box with an area, the hue and the ready colours, all by finger, mouse and key; the form gets `#rrggbb` (`any-colour.css`: its layout) | native `value`, `--now`, `--hue`, `--strength`, `--light`, `data-none`, `aria-valuenow`, `aria-checked` |
| at-name | in a `field`: a text in which a sign (`@`, `#`) opens a list of names under the field, shorter with each letter; the one that is picked stands in the text as words, and the values of those who are named go with the form. All in the markup, or found by the app (`at-name.css`: its layout) | the text, `data-now`, `aria-activedescendant`, `aria-busy`, native `:popover-open` |
| text-editor | in a `field`: a text with headings, lists, bold, italic and links, with the tools in a `toolbar` over it. A paste, a drop and a saved text are read as data and drawn anew, so no foreign code gets into the page (`rich-text.js`: the text as data, and clean nodes for a page that shows it; `text-editor.css`: its layout) | the value of a native textarea that nobody sees, `aria-pressed` on the tools, `data-empty`, native `:popover-open` |
| picture-row | pictures or cards beside each other in a list that the browser scrolls, only whole ones in view; two buttons, the arrows, Home and End, and the words that say which are in view. It never moves by itself (`picture-row.css`: its layout) | `aria-disabled` on a button at its end, `hidden` on the foot when all fit; `--row-from`, `--row-part` |
| chart | the numbers of its own table as lines, bars or points: the scale, the axes and their words, what stands at one row over the plot, and the way from row to row by mouse, finger and key. A gap stays a gap, a bar begins at 0, points are never joined, and a scale that does not start at 0 says so (`chart.css`: its layout; `scale.js`: from numbers to places, for other charts too) | native `value` and `aria-valuetext` of a range over the plot, `data-is`, `hidden` |
| doors | panels side by side, one open, the others as strips with their names; with no room they lie under each other (`doors.css`: its layout, and the slide is of the look) | `aria-expanded`, `inert`, `data-under`, `--doors-many` |
| compare | two states of one thing on each other and a line between them: a native range, that a finger, the mouse and a press on the picture write too; nearer with `zoom.js`, as `large-picture`. One finger never takes the scroll of the page (`compare.css`: its layout) | native `value`, `--compare-at`, `aria-pressed` on the names, `data-moves` on the stage, `hidden` on the four ways |
| plan | the work of its own list as bars on a line of time: the days over them, the line of today, what is read under them; a bar goes to other days by a drag, by key and by buttons, and its new days stand in the list (`plan.css`: its layout) | `data-from`, `data-to` on the item, `aria-pressed`, `aria-disabled`, `hidden` |
| qr-code | the address of a link, or a text, as a code that the camera of a phone reads, with the same link beside it. Made in the page, with no request. It says when it is on its way, too old, read, or the text is too long (`qr-code.css`: its layout) | `data-is`, of the app, and "waits" after a press on the button; `--qr-count` |
| foot-bar | the three to five main places of an app at the foot of a phone, native links; the sign beside the words where there is room. It says how high it is as `--foot`, and the page keeps its last row and the focus clear of it (`foot-bar.css`: its layout) | `aria-current`, of the app; `--foot` |
| stars | one to five stars to give, as native radios, with the words of the one that is chosen and a way back; or a score that others gave, full to a part of a star (`stars.css`: its layout) | native `checked`, the words, `hidden` on the way back, `--whole`, `--piece` |
| floating-button | the main action of a page, in reach at the foot of the window: a button, or a button with a `menu`. With `data-shrinks` its words go while one reads down, and come back on the way up (`floating-button.css`: its layout, and that the focus is not under it) | `data-small`; the menu writes its own |
| two-lists | what is there and what is chosen: tick some and move them over, back, and up or down, with a search in each list; the values go with a form (`two-lists.css`: its layout) | `aria-selected`, `tabindex`, `hidden`, `data-new`, `aria-disabled` on its buttons, native `value` |
| product-menu | a button that opens the links to the other products; a link closes it, and the seldom ones come after a press (`product-menu.css`: its layout) | `aria-expanded`, `hidden` on the rest |
| two-panes | two panes and a bar between them that goes by finger, mouse and key, and closes the first one; with no room they stand under each other (`two-panes.css`: its layout) | `aria-valuenow` on the bar, `--at`, `data-folded`, `data-under` |
| large-number | no code: a number with its name and how it changed; the numbers of a line stand at one height (`large-number.css`: its layout) | - |
| history | the button for more: busy until the app has them, a word when they do not come, and the focus on the first one that came (`history.css`: its layout) | `aria-busy` on the button, `data-is`, `hidden` |
| radio, link, danger, alert | no code: native elements and a contract file | |
| card, row | no code: a contract file only | |

**Which part, and when not.** `<part>.guide.json` beside the contract: what the part is for, when to take another one, what the app must bring, and an example that works when it is copied. `node ui/guide-check.mjs` checks it. How to write one: `ui/guide.md`. Each part has one, and a new part comes with one. Two that look alike: `docs/plans/ds-2/which.md`.

**The parts beside the switchboard.** They came from esc, ram and shomen-sports, and each look draws all of them; the twelve tiles of the board have a fixed layout, so these have pages of their own: `docs/plans/lib-em/ten.html` and `docs/plans/lib-shop/shop.html`.

| Part | The library does | State is in |
|---|---|---|
| slider, with `data-ticks="10"` | sends `partchange` with `tick`, `from`, `value` for each step that is crossed; says that a finger is on it. Without `data-ticks` nothing changes | `data-held` |
| tick-row | a tap turns it at once; a write that is refused turns it back | `aria-pressed` |
| edit-list | renames, moves, removes, adds; the focus stays with the hand; a refused write goes back; `undo()` | the rows |
| grouped-list | the first `data-show` rows of each group, and the button for the rest | `data-open`, `hidden` |
| long-press | a hold, or the key for a menu; the click at its end reaches nobody | none |
| tiles | a few things in a row, and the whole of one opens in the one place under all of them; Escape and a close button, the focus goes back to its tile; a place that folds keeps its panel until the fold has ended | `aria-expanded`, `hidden`, `data-open` |
| gallery | a small picture brings its file, its words and its link into the large place. The small ones are the part choice, the whole set is the part sheet | `aria-checked`, `data-changing` |
| fit | words get smaller until they are in their box; `fitAll()` after a change of words or width | `font-size` |
| hidden-controls | the controls go away and come back at a touch | `data-armed`, `data-hidden` |
| instruments: bands, breath-ring (and `data-form="halo"`), scenes | a strip of notes for a finger that slides; a ring that follows the clock of the app; one canvas with the slow pictures of the app | `data-hit`, `data-down`; `--at`, `data-phase` |

- The drawing of a look: `<look>/extra.css` with `markup/<part>.html`, and `instruments/{bands,breath-ring,halo,scenes}.*`. An app that takes one copies its rules; `take.py` brings the behaviour alone. A look can leave these parts out. The front check looks at all but scenes, with a tile as wide as a phone.
- **Tiles and gallery** came from a shop (shomen-sports). To play: `docs/plans/lib-shop/shop.html`. An app that writes `aria-expanded` of a tile itself calls `sync(el)`: `core.js` does not look at that attribute. The pictures are the app's, and a look draws them as equal squares (`object-fit: cover`), the large one whole. An item of the choice that is not shown has `hidden`, or an arrow key chooses it unseen. The words of a picture count in three places: the small one, the large one, the sheet.
- In the listener of a write, `e.detail.until` is the promise of it: when it fails or gives false, the library goes back.
- `scenes.js` of a look: `colours`, the names of its tokens, and `scene(g, frame, ink)`. It draws `frame.level`, 0 to 1, and keeps nothing from one frame to the next.
- In a strip of bands a hit of a hand and a note of the app are two forms (a full line and a broken one), not two strengths of one.
- The handpan with `data-room="none"`: as large as its box, for an app with a stage of its own.

**The reading parts.** They came from learning, a site with courses, and each look draws all of them in one file, `<look>/reader.css`, with `markup/<part>.html`. To play: `docs/plans/lib-learn/reading.html`.

| Part | The library does | State is in |
|---|---|---|
| drawer | opens and closes; stands in the page from a given width (`data-side`); folds its groups; Escape, a tap beside it, the focus back | `data-open`, `aria-hidden`, `aria-expanded` |
| reader | one step or the whole; the number, the title, the progress; the focus on the heading of the new step; `reveal()` finds the step of a place | `data-at`, `data-whole`, `data-end` |
| contents | marks the link of the place that is read, by the app or by the scroll | `data-at`, `aria-current` |
| continue | `resume(part, place or null)`: the link back, or the way to begin | `hidden` |
| wide | on which side there is more, the words under it only then, a stop for the keyboard | `data-more` |
| copy | copies, says so to the eye and to the ear; selects the text when the browser refuses | `data-state` |
| theme | turns the light of the page; begins at what the system asks for | `data-theme`, or what `data-attribute` names |
| questions | no code: a contract file, made of the part disclosure | native `details` |

- The layout is of the library, one for all looks: `drawer.css`, `reader.css`, `wide.css`, `copy.css`. `take.py reader` brings contents and button too.
- The library stores nothing: the app keeps the step, the last page and the light, and writes them before `mount()`. How, in a few lines: the first example of each guide.
- **With a look of this library** the theme button says `data-attribute="data-mode"`: that is what its looks read.
- The reader hides steps as soon as it has `data-count`, and the library writes that: with no script all of the text is there.
- **Attributes for an app that needs them:** `data-behind="<id>"` on a drawer makes the page behind it `inert` while it is open over it; `data-top` on a reader begins the first step at the top of the page; `data-line="40%"` on the contents marks a place when it is near the middle.
- A drawer is no sheet: from its width on the same element is a list in the page, and a native `dialog` cannot be both. Its groups are no disclosures: one closes for another, and the app opens one with no event. A wide frame is no table: a table keeps its head and its names in view.
- A look says a mode with `:host([data-mode="light"])` and never with `:host(:not(…))`: in a page of an app each box round the look would fit that.

**Where a part stands.** `"group"` in its contract: one of `groups.json`, by what a person does with it. The folder says something else: `instruments/` is what is drawn in a sheet of its own. No file moves when a group changes. `"tile": "form"` is for the front check alone.

**What may come in.** A standard part: two apps need it, or one app and a WAI-ARIA pattern. An instrument (`instruments/`, a part that no form has: the first is `handpan`): one app is enough, and it worked in that app first. Its contract and the list: `docs/plans/2026-12-23-components.md`.

**The parts of a form** are native elements, and the library has code only for what the browser does not do. `lib/` of an app gets `select.js`, `checkbox.js`, `search.js` and `table.js` with `table.css`; for a radio, a link, a danger or an alert there is no code, so only the contract and the guide come, and with `--look` the drawing and its markup.
- **What a browser owns stays its own:** the open list of a select, the arrows in a set of radios, what was visited. A select is always read only for the browser (`:read-only`), so a rule for read-only fields hits it too: each look puts it right.
- **What is in a select or in a table is the app's:** options, rows, heads. In the markup of a look both are one empty place, and the board leaves their insides alone. A look draws a table by its elements (`th`, `td`, `thead button`).
- **A danger says it with its form, its words and its place, not with red:** in ten looks the red has another job. It has a form that no other control of the look has, the verb and the thing in its words, and stands last and apart. The first lines of `plain.css` say how, for each look: `docs/plans/fix-f/danger.md`.
- To play: `docs/plans/fix-f/form.html`, one form in each look.

**The instruments.** `ui/lib/instruments/` is the behaviour, `<look>/instruments/<part>.{html,css,js}` the drawing: all looks have the handpan, the touch pad, the harmony pad, the dial, the number, the fader with its meter, the step grid, the queued switch, the data sphere with its arcs, the timeline thread, the swap of two spheres, the picked card, the filter rail, the radar, the bloom, the strip, the task cards, the role rows, the full filter, the ladder, the trail reader, find-all, the cited answer, the line in place and the work steps, and the four parts of a book. On the switchboard they are a group of their own after the parts (`"instruments"` in `ui/gallery/board.json`), with one switch for the sound of the page, off at the start. To play all of them: `docs/plans/i2/handpans.html` and `docs/plans/i4/pads.html` (the `build.py` beside each writes it). `frames.js` has the one loop in which a drawing runs, `loop()` for a part that draws only when it is told to, and says if a person wants less motion.
- **The places and the gestures belong to the part, and a look never changes them.** The layout is a file of the part, `ui/lib/instruments/handpan.css`, one for all looks: the round pan of esc. A field never moves, grows or shrinks, not at rest and not in a hit. A look decides the material, the colour, the line, the type, the light, what is drawn in a field and round the pan, and how a hit shows. A hit is quiet: at its field, thin, and gone soon.
- The parts of the drawing are children of the part, side by side with the fields. `data-pan` gives one the box of the pan and puts it under the fields, where it holds a finger so that a slide can begin between two of them; `data-pan="over"` puts it over them and it takes no touch. `--pan` is the width of the pan and `--size` that of a field: type and marks can be a share of them.
- A name that changes its ink on the light of a hit changes back while the light goes, in an animation of the same length, and not with `data-hit`: that stays for 1.4 s.
- The markup of a look has the place of a field two times: the one with `data-centre`, first, and the one for each other field. An element with a `data-el` that the part does not have (a canvas) is the look's own.
- A class of `components.css` works in it too, so look that a new class is not there already: `.foot`, `.spot` and `.floor` were.
- A field is 48 px or more, in a tile of 288 by 340 px and larger. It is measured with a finger: the middle and 23 px to each side are of the same field.
- `now` of `frame()` can be a little earlier than the time of the note: no age under 0. A canvas has no size while its tile is out of the page: draw nothing. A canvas that reads no colours yet gives back `false`, and is asked again.
- Read all sizes, then write: a drawing that reads a size, writes, and reads the next one makes the browser work out the page each time. Three instruments are in view in one change of look.
- A drawing that costs much is worked out one time for each size, and a frame only adds up (the land of portfolio).

**The pads** (`instruments/touch-pad.js`): one part, two uses. A touch pad is two native ranges, a surface and as many `finger` elements as it takes fingers; with `lane` elements it is a harmony pad (`instruments/harmony-pad.html`), and each look draws that in a file of its own. The app says what a release does (`data-release="stay"`, `"home"`, `"none"`), listens to `partchange` (`phase`, `finger`, `x`, `y`, `lane`, `crossed`), and may write other lanes at each chord: a finger that is held keeps its height and is told its new lane. `place(part, x, y)` shows a value of the app itself. The layout is of the library (`instruments/touch-pad.css`) and the same in each look: a look has no box of its own for the surface, a lane or a name. The whole contract: `instruments/touch-pad.json`; to play: `docs/plans/i4/pads.html`. A pad with a value that stays shows it where it is (`--x`, `--y` on the part); a finger is an element with its own `--x` and `--y`, seen when it has `data-down`: draw it round a thumb, 58 px or more, and as a line and not as a plane.

**The dial, the number and the fader** (`instruments/dial.js`): one part in three layouts, `data-form`: none, `"number"`, `"fader"`. A native input in it has the value, the limits and the steps; its attribute `value` is the standard value. Listen to `partchange` (`value`, `at`, `by`, `fine`), or to the native `change` for the end of it; a value of the app: `input.value = 40; sync(part)`. The words come from `data-text`, or the app writes the output. `data-hue="1"` to `"6"` picks a colour of a look that has one for each voice. A look draws all three in one file, `<look>/instruments/dial.css`, with no script: on `--at`, `--angle`, `--to`, `--mid`, and in the boxes `data-turn`, `data-thumb`, `data-scale`, `data-mark` (`dial.css` of the library has their places). A custom property of a look with one of these names, or a rule that gives the surface a radius of 16 px or more, is a fault that a test finds.
**The meter** (`instruments/meter.js`): `level(part, 0.7, '-6 dB')` as often as you like; it draws one time in a frame, with no layout, and holds the peak for a second. It stands beside a fader, or alone. `take.py dial meter` brings both. To play: `docs/plans/i5/dials.html`.
**The step grid** (`instruments/step-grid.js`): rows of native buttons, `aria-pressed` is the state. A tap turns a step when the finger comes down, and the stroke gives the same to each step that it comes to, in any row; arrows, Space, and Shift with an arrow do it with keys. The app listens to `partchange` (`on`, `row`, `step`, `value`, `by`) and gives the clock: `now(part, 3)`. `data-beat` is how many steps are a beat, and `data-text="{row}, step {step}"` what a screen reader hears. A week plan is the same grid: `data-beat="5" data-names="over" data-text="{row} on {step}"` and `data-name="Monday"` on a step. A row that has no room for 44 px a step breaks into two lines, or four. A look draws on the step itself with `::before` and `::after`; `--step-wide` and `--step-high` are its size.
**The queued switch** (`instruments/queued-switch.js`): one or more switches that wait for the same bar. A tap sends `partchange` with `phase: 'wait'`, a second one `'back'`; the app calls `bar(part)` at its bar line, and all that wait turn (`'turn'`). Only then is the sound another one. `data-words="Off|On|Next bar"` are its words; a look draws in the box `data-lamp`. On, off and waiting must differ with no colour: a test takes the words away and compares the four pictures in grey.
- Both: `take.py step-grid queued-switch`. To play: `docs/plans/i6/steps.html`.
- **A stroke that ends while it moves takes the next tap away.** The browser calls it a throw, also with `touch-action: none`, and the next tap on any button of the page only stops the throw: `pointerup` comes and no `click`, up to a second later and more. So each part that a finger draws on calls `noThrow(part, what)` of `strokes.js` in `strokes(part)` of its `define()`, which runs with `data-controlled` too (`sync` does not). An app calls it for a canvas of its own, or for one more place in a part: a second call adds that place. Where an app puts `touch-action: none` round a part, the whole part counts. An app that draws a part anew while a finger is on it needs nothing more. Where the page still scrolls up and down (`touch-action: pan-y`, the large view of the picture dictionary), `noThrow(part, what, true)` takes the way to the side only, of two fingers too when the place does not allow `pinch-zoom`: there the browser gives them nothing, and still takes the next tap. With `pan-y pinch-zoom` two fingers stay with the browser, and it zooms.
- **A part in a page that scrolls has one of two forms.** It only needs taps: `data-swipe="page"` (radar, bloom) with `touch-action: manipulation`, and it listens to `click`. The browser has each swipe and says what is a tap, no `noThrow()` is needed, and two fingers make the page larger. A finger that goes 60 px across and then 200 px up scrolls 160 px; with `pan-y` it is 0. It must hold the way across: `pan-y` with `noThrow(part, what, true)`. No third form.
- The native range has it too, and there the library can do nothing.

**The data sphere** (`instruments/sphere.js`): `fill(part, { points, links, groups, words })`, then `partchange` with `phase` `choose`, `back` or `group`; `select(part, id)`, `focus(part, id)`, `groups(part, ids)` are for the app and send no event. It wants a box with a height. A point is in the same place each time, for the place is worked out from its id. A tap reaches 22 px round a point. The wheel needs the focus. It turns by itself until a tap on a free place stops it (`data-turn="off"`: never), and draws nothing out of view. The names of the groups are buttons in the part. A look has a script, `frame(part, ball, still, now)`: `ball` has the points sorted from the back, and `skin`, `write`, `dust`, `dots`, `line`, `bow`, `sign`; `ball.ink('--name')` is a colour of its CSS, `--r1` to `--r6` are those of the groups. Draw many small things with `write` or `dust`, not as paths. Draw no chosen point that is behind an opaque ball. **The names** keep clear of each other and of the marks, as large as `r * 1.6 + 2`: a look that draws a mark larger than that has it under a name. Give a name a ground: one without it keeps off the lines too, and beside a chosen point about 4 names find a place, where 9 do with a ground.
**The timeline thread** (`instruments/thread.js`): `fill(part, { items, groups, order, words })` with dates as `2019`, `2019-05`, `2019-05-12` or `~2019`; `partchange` with `phase` `open`, `choose` or `order`; `open(part, 2019)`, `select(part, id)`, `order(part, 'start')`. `data-gaps` shows years with nothing. In a box with a height it scrolls in it; with none the page scrolls. The days of a year are in the page only while it is open. A look draws it in CSS alone, on `[data-line]`, `[data-stem]`, `[data-disc]`, `[data-moon] > i`, `[data-item]`; `[aria-expanded="true"] [data-disc]` must be another drawing, in grey too.
- Both write their own rows, for they are data, and their words come from the app (`WORDS` in each file is the English set). `take.py sphere thread`. To play: `docs/plans/i7/world.html`.
**The task cards** (`instruments/task-cards.js`): `fill(part, { tasks, groups, levels, words })`; closed, a card says its name, how long, how hard and its tags; open, its steps, who does what, warnings and links. `partchange` has `phase: 'open'`, `id`, `on`, `by`, and a stop of it keeps the card as it is. `open(part, id)`, `close(part, id)`, `opened(part)`, `show(part, ids)` are for the app and send no event. `data-address="job"`: the address `#job-oil` opens the card `oil`. `data-scroll` when the part stands in a box with a height; with none the page scrolls. What is in a card comes into the page when it opens the first time, so a search of the browser does not find it before.
**The role rows** (`instruments/role-rows.js`): `fill(part, { roles, scale, words })`. The scale has 2 to 7 steps, each a word and a line for the key; a screen reader hears "3 of 5, hard". They stand alone, or in a card.
**The full filter** (`instruments/facets.js`): `fill(part, { groups, items })` and it counts, or `count(part, { left, all, counts })` when the app counts (a server). One event, `phase: 'change'`, with the full `state` and the `ids` that are left. `write(state)` gives the text for an address, `read(groups, text)` takes it back. From 680 px of its own width it stands beside the list, under that it is a sheet. The list goes into `[data-el="results"]`.
**The ladder** (`instruments/ladder.js`): `fill(part, { stages, at })`, `stand(part, id)`. All stages are in view, one opens at a time, and two buttons in it go to the one before and after. It says done, now, next and later by form and by word.
- **The place under a finger** is `instruments/place.js`, for each part that folds: `hold(part, el, change)` does the change and leaves `el` where it was. `address()` and `printed()` are there too.
- One look draws the four in one file, `<look>/instruments/tasks.css` (`"drawn_in": "tasks"` in the contract), for an app has them side by side. `data-seed` on a card is a number from 0 to 7 that stays with its id: a look can vary a drawing with it.
- `take.py task-cards role-rows facets ladder` brings them, and the parts that they are made of. To play: `docs/plans/i9/handbook.html`.
**Arcs, states and sizes** are of the sphere too. `data-arcs` on the part: each link with a word is an arc over the ball, quiet until its point is chosen or a mouse or an arrow key is at it; then it grows and shows its word. A named point can have a `state` (`"ring"`, `"dashed"`, `"hole"`), and `words: { states: { ring: 'planned' } }` says it in the list. `fill(part, { …, scale: 'log' })`: `size` is an amount. A look draws `ball.quiet(g, front)` with `ball.hush`, and a point with `ball.form(g, i, x, y, r, kind)`; the word is `[data-word]` in the names. A look of whole dots says `whole: true` and draws less when `ball.small` is over 0.5.
**The swap** (`instruments/sphere-swap.js`): two spheres in one element and a button over the small one. The app fills each sphere as if it were alone; `partchange` with `phase: 'swap'` and `to`; `to(part, 'kitchen')`. Each sphere has `data-value` and an `aria-label`: the button says it. The board and the page build its drawing from that of the sphere: `<div data-el="sphere"></div>` in `sphere-swap.html` of a look is the place of `sphere.html`.
**The picked card** (`instruments/picked-card.js`): `show(part, { id, kind, role, name, line, near, actions })`, `close(part)`; `partchange` with `phase` `go`, `act` or `back`. It takes the focus and gives it back, and the page does not move. When a ball or a list beside it says the choice too, write `aria-live="off"` on its words: a person hears a thing one time. The markup has six buttons for the near things and three for the actions; the library hides those that it does not need.
**The filter rail** (`instruments/filter-rail.js`): `fill(part, { sections, set })`; `partchange` with `phase: 'set'` and the whole `set` of all sections, whatever was tapped. `set(part, some)`, `chosen(part)`, `close(part)`. The first section has the marks. The app filters and stores.
- All of them: `take.py sphere sphere-swap picked-card filter-rail`. How an app ties them in 30 lines: `docs/plans/i8/page.js`. To play: `docs/plans/i8/world2.html`.
**The trail reader** (`instruments/trail-reader.js`): `fill(part, { draw(id, page) })`, then `open(part, id, { opener })`. A link `<a href="#leaven" data-el="link">` in a page opens the next one, Back goes to the place where a page was left. `back(part)` is for the back of a phone: false when there is no page to go back to. The part stands in a `data-el="stage"` with a height, beside the list or the map that stays (`data-el="beside"`). `partchange` is `{ id, from, by }`; a close has `id: null`.
**Find-all** (`instruments/find-all.js`): `fill(part, { find(words, filters, limit), examples, filters })`; `find` gives groups with their totals and the first rows, or a promise. `fits(words)` is a test for a text that knows quotes and accents. `partchange` has `phase` `look`, `open` or `close`; after a thing is closed call `back(part)`. `ready(part, 0.4)` while the data loads.
**The cited answer** (`instruments/cited-answer.js`): write `[2]` or `[2, 5]` in the text and call `fill(part, { text, sources, show(id, page) })`. A number that is not in `sources` stays text. A `<mark>` in a source comes into view. It makes no HTML of a text.
**The line in place** (`instruments/line-in-place.js`): `fill(part, { id, lines(id, before, after) })`. The found line stays where it is when more comes over it.
**The work steps** (`instruments/work-steps.js`): `step(part, words)`, `failed(part, why)`, `done(part)`; `stopped(part)` and `start(part)` when a person can stop it. The answer stands in it (`data-el="answer"`): it says that it waits, and a screen reader hears it at the end.
- One drawing for the five, `<look>/instruments/reading.css` (`"drawn_in": "reading"`). `take.py trail-reader find-all cited-answer line-in-place work-steps` brings them. To play: `docs/plans/i11/library.html`.
- What a part writes from data uses `instruments/make.js`: elements, words in a sentence, the focus over a new drawing, one kind of event for what folds.
- **A rule on `[data-turn]` names the mark** (`i[data-turn]`): the board writes `data-turn="off"` on each part that it copies, and the mark's size went to a whole reader.
- **The guide** says when to use a part and when not: `<part>.guide.json` beside the contract. A new part comes with one.

**The radar, the bloom and the strip** (`instruments/radar.js`, `bloom.js`, `strip.js`, from rdr): **they draw only when they are told to.** `feed(part, ask)`: where the data comes from. `wear(part, look)`: what draws it. `draw(part, now)`: now. An app that has a clock has a frame already, and draws all of them in it. A page with no clock takes `loop(part, draw)` of `frames.js`: `const { go } = loop(part, now => { draw(part, now); return playing; });` and `go()` after each change; it sleeps out of view and at rest. A radar: a finger takes the nearest mark round the rim; a bloom: a tap picks a stage, and a line within 14 px; a strip: nobody touches it, and the page gives its height (28 px) a ground. Each contract has the form of the data. To play: `docs/plans/lib-r/parts.html`. How a look draws them:
- `frame(part, view, still, now)`: draw from `view` alone, on a canvas under the surface. `now` is the time of the app, so a sweep stands when the music stands. What stands still (a scale, a relief) is drawn one time for each size and each set of inks.
- The ground of a radar has **no padding**: the marks are placed in shares of the box inside it, and 12 px of padding moved them 3 % in five looks. A media query of the look can bring it back: a test measures it.
- A mark is a box of 24 px that takes no touch: draw it with `::before`, or on the canvas in a look of whole dots. The target is the piece of the rim, 77 px wide or more on a phone.
- The tail behind a dot is one line with a round gradient. Many short pieces with an opacity show their joints.
- The strip is 28 px high, so its ground is a box of the look round the part. `data-other` on the item of a note: another kind, as the bass.
**The parts of a book** (from the handbook of karate; to use them on a phone: `docs/plans/i10/book.html`). They show data and make no sound: `fill(part, data)` with plain data, and the same call again, also in another language, keeps what a person did. Words come in as text, never as HTML. A look draws all four in one file, `<look>/instruments/book.css`, with no script.
- **Glossary** (`instruments/glossary.js`): terms with a reading and a meaning, in the groups of the app or from A to Z. A tap in the strip goes there and hides nothing; the search hides, marks and counts. It finds "Mae geri" with "maegeri" and "mae-geri", and "Ōtsuka" with "otsuka".
- **Picture dictionary** (`instruments/picture-dictionary.js`): small pictures in groups, a search also in what one sees (`looks`), and a large view with back and next, by a finger, by keys, or by the two buttons. A plate is light in both modes: give pictures with dark ink.
- Both are made of `finder.js`, and `take.py` brings it with them. In a page that scrolls, `--finder-top` is the height of a bar that stays over them.
- **Film** (`instruments/film.js`): a still of the page itself, and the film comes with the tap in the same place. A still of another host is refused, for it would load before the tap.
- **Language switch** (`instruments/language.js`): `data-t="key"` on an element and `data-t-attr="placeholder:key"` for its attributes, or the app draws the page itself in the listener. The line that one reads stays, and `lang` is right, also on a word that is missing in the new language. `e.detail.until = import('./words.pt.js').then(m => m.default)` waits for a file. The app remembers the choice; `best()` finds the first one.
- **A layout of the library names its own properties after the part** (`--step-line`, `--item-high`): `--line`, `--head`, `--side` and `--high` are tokens of some looks, and a value on the part would take them away in that look.

**A box beside its button** (`hang.js`, from AR-18.1; to play: `docs/plans/ar-18/desk.html`). `hang(box, at)` holds an open popover at a button, or at anything with `getBoundingClientRect()`: a point of the mouse is `{ getBoundingClientRect: () => new DOMRect(x, y, 0, 0) }`, and `openMenu(menu, point)` is the way for a menu on the right button, which is not built. Under, over or beside, never outside the window; it goes along with a scroll in any box, and closes when the button is out of view. The open boxes stand in one list, and Escape closes the last one alone. A later part that opens a box takes `listens(name)` for its events and has nothing of its own to place.
- **A toolbar and its menu** hold each tool two times, with one value: a tool in the row, and an item in the menu. One of the two is shown. No node is moved, so an app that draws its page itself keeps what it drew. The items click their tools: the app listens to the tools.
- **A long form** has its lines of errors in the markup, hidden. `look(form)` shows them in code, after a server said no.
- **Search and pick** (`combobox`) has its value in an input of its own with `hidden`, which goes out with the form, and its words in another one with no name. With `data-asks` the app finds the answers: it gets the text and a `signal`, writes the options, and takes `aria-busy` away.
- **Pick many** (`multiselect`) has its values in a textarea with `hidden`, one on each line. The library puts one entry for each into the form, so `getAll(name)` gives them all. What it shares with `combobox` is in `pick-list.js`, which is no part.
- **Tags in a field** (`tag-field`) stand round the input of a `multiselect`. The markup has a tag for each answer, and the library shows those that are picked: no node is made. An app whose answers come later adds the tag before the answer is picked.
- **A choice in a form** (`choice`) has the same textarea as `multiselect`, and the same entries come out of it. With no textarea it sends nothing, as before.
- **The bar at the top** (`top-bar`) has each link one time: `<nav data-el="fold" id="pages">` stands in the row, or it is a box that `<button data-el="open" popovertarget="pages">` opens. The library writes `popover` on it and takes it away.
- **The menu at the side** (`side-nav`) stands in a column that the app gives it. `data-side="(min-width: 700px)"` says where it has room; under it `<button data-el="opener" popovertarget="menu" data-away>` opens it, as in a `top-bar`. The app keeps the rail: `partchange` with `{rail}`, and `data-rail` before `mount()`.
- **Tabs that do not fit** (`many-tabs`) are the part `tabs` in a frame, with a menu beside it that has each tab a second time. A tab that is away is not seen and is still there: an arrow goes to it, and a screen reader counts it. Listen at the tabs.
- **The pages of a list** (`pagination`) have seven empty buttons, and the library writes the numbers. With no `data-count` nobody knows how many there are; the app writes it when the last page is found. `partchange` has `{at}`, and `{at, size}` when a person takes other rows on a page.
- **A box over the page, in three ways:** `sheet` comes from where the look puts it, `dialog` stands in the middle, `side-panel` stands beside the page. All three are the native dialog, and `modal()` in `sheet.js` has what they do in one way: two over each other, one Escape for the one on top, the focus back. `dialog` and `side-panel` send `partchange` with `{open, item}` each time, and `preventDefault()` keeps it as it is.
- **The panel beside the page** (`side-panel`) stands in one row with the page: `<div data-el="frame"><main data-el="page">…</main><dialog data-part="side-panel" data-side="(min-width: 900px)">`. Write what is in it in `partchange`, for the row in `item`.
- **A wait** (`progress`, `waiting`; what they share is in `said.js`) is one word that the app writes, `data-is`: `work`, then `done` or `failed`. The library shows the line of that word in a live region, so a screen reader hears the start and the end. A count goes into `value`, which is not in that region.
- **Two sizes.** `data-size="dense"` on the page or on a box. A look draws it; the state `dense` in a contract says that the part has it.
- **What a look does not draw yet** stands in `undrawn.json`, or for a component with a file of its own in `ui/each/<name>.json`, and nowhere else. `ui/test_undrawn.py` says how a new slice adds its parts.

**Use a part.** `import './slider.js'; import { mount } from './core.js'; mount(document);` and write the markup with `data-part` and `data-el`: `parts/<part>.html` is the bare markup, `parts/<part>.json` the contract. `mount()` gives back `stop()`; a second mount of one root throws.

**What few parts share is beside `core.js`:** `strokes.js` has `noThrow()`, for a part that a finger draws on; `entry.js` is for field and select; `hang.js` finds the place of a box beside its button (`popover`, `tooltip`, `menu`); `zoom.js` brings a picture nearer and moves it, by wheel, mouse and two fingers (`large-picture`, `compare`). They are no parts and have no contract. `take.py` brings each with the parts that import it, and `take.py strokes` brings it for a canvas of an app.

**Listen.** `el.addEventListener('partchange', e => …)` comes before the change; `preventDefault()` keeps the state as it is. The `detail` of each part is in its contract.

**An app that draws the state itself** (Preact, React) puts `data-controlled` on the part. The library then writes nothing in it, no role and no `tabindex` either: it sends `partchange` and moves the focus. (What it still writes: `aria-haspopup` on the opener of a `sheet`, `data-held` on a slider with ticks while a finger is on it, the size of the letters in `fit`, and what an instrument draws from the data of its `fill()`.) `controlled` in the contract says what the app writes.

**What the library hears.** It looks again at the parts round a change, and at all that is in markup that is new. A word that the app writes in a sheet costs a look at the sheet, not at each part in it.

**The tokens of a front end come from its app.** `design/app.tokens.json` is the app's file byte for byte; `design/gallery.json` says from which commit, and holds what the gallery adds (each with its reason) and the mode that the app does not have; `design/tokens.json` is made from the two, and `design/tokens.css` is the same printed as custom properties, for a site that has no Node. `python3 ui/gallery/front_tokens.py` writes both; the board does not build when one of the four files does not agree. `python3 ui/gallery/front_tokens.py --app esc <clone of esc>` names each token that is different in the app now, and `--take` takes the new file.

Two more forms of `design/gallery.json`:
- An app that has both modes: `"other": {"$set": "<its set>"}` takes the app's own second mode; a name beside `$set` is the gallery's. Nobody copies the mode by hand.
- An app with no token file: `source.file` is its CSS. `app.tokens.json` is then what `tokens/extract.py` makes of it, and each value that the CSS writes as a literal is in `add`, its reason beginning with the file that holds it.

**The base: one markup for each part, and a look that is one file.** Since AR-21.2. A part that has a file in `draw/` is drawn in each look that has a `theme.css`: rcl, esc, portfolio and grv today. Ten more have a `values.css`: names alone, which `take.py` gives to an app; the board and the front check do not know them yet. The plan: `docs/plans/ar-21/README.md`.

| What | Where | Rule |
|---|---|---|
| the markup | `parts/<part>.html` | names alone (`data-part`, `data-el`), no class, no element that only carries a drawing. An app copies this one, in each look |
| the layout | `<part>.css` | where things stand, in `:where()`, as before |
| the default drawing and each state | `draw/<part>.css` | made of the names `--a-...`: no colour, no letters in px. Spaces too, for they are numbers times `--a-unit` |
| the names | `draw/names.css` | each with a value for a look that says nothing. `ui/test_base.py`: each name is used |
| a look | `<look>/theme.css` | `:root { --a-ink: var(--fg); ... }`, and rules only for what no name can say. No layout: `/* layout: why */` before a rule that must |
| a look from values alone | `<look>/values.css` | names in `:root` and `[data-mode="…"]`, each made of the tokens of the look, and no rule for a part. `take.py` reads it where there is no `theme.css`. `ui/tests/lib-example.spec.ts` holds the example app (`ui/example/`) in each of the 14 |
| the place on the board | `ui/gallery/board_places.css` | the box round a part there. An app does not get it |

- **Write plain selectors.** `weighed()` in `ui/take.py` gives each rule of the base the weight of `:root:root :where(...)`, and one of a look `:root:root:root :where(...)`. So in one file the later line wins, a look wins over the base, and `* { padding: 0 }` or `button:focus-visible { ... }` of a page wins over neither.
- **A look that wants a part in other colours gives it other names:** `[data-part="button"][data-kind="main"] { --a-accent: ... }`. A property that it writes over stays that way in each state, for its rule is stronger than the states of the base.
- **Dense** is a number: `calc((16 - 6 * var(--a-dense)) * var(--a-unit))` is 16 and 10. No rule for it.
- **One name with two drawings** gets an attribute that says what it is (`data-kind="main"`, `data-sign="play"`), never a class.
- **Old markup beside it.** `take.py` puts a part that a look draws by hand in a `[data-cell]`, and no rule of the base reaches into one, but for what is a `[data-place]` or stands in one. So the board marks a part of the base, and so does an app that puts a new part in an old one.
- **Names of the page.** `take.py` writes the tokens of a look as `--theme-...` for these parts. An app changes the `--a-...` names, on `:root, [data-mode], [data-size]`: a box that picks a mode or a size begins them again. On any other box it is that box alone.
- **`button`** is in the base for what stands in other parts. Its own tile on the board is still drawn by hand in each look, until AR-22. What stands in other parts, as the button, the field, a menu, a toolbar and a work table do, comes first in the CSS, so the part round it has the last word (`INNER` in `take.py`).
- **What asks for something is drawn one time,** in `draw/field.css`: the name, the box that one writes in, the line under it for the hint or the error, and a button in the box. `select`, `search`, `combobox` and `multiselect` have the same rows, so they bring that file (`ASKS` in `take.py`). In `number-field`, `field-extras`, `time-field`, `tag-field` and the edit of `edit-in-place` the part is the box, and the input in it has none.
- **A part that other looks still draw by hand** (`SHARED` in `take.py`: field, select, search, checkbox, radio) has a place for each of its elements on the board, for such a look has boxes of its own round them. `ui/gallery/board_places.css` has the tiles of the group "Form" too.
- **What went wrong** has a ground of its own, `--a-fault`, with `--a-on-fault` for the sign on it: the cell of a message, the block of an error page, a bar that is full. What is free or not there yet is `--a-empty`. `app-message` brings the drawing of `message-to-close`: the two are one strip of cells.
- **A theme that marks a wrong value** has names for it: `--a-field-wrong` and `--a-on-field-wrong`, the ground and the ink. What one has chosen is `--a-chosen`. The names of a form stand in a block of their own in `draw/names.css`.
- **A button says what it is:** `data-kind="main"` goes on, `"danger"` costs something and has the thick line, `"quiet"` is less than the rest.
- **A rule of a look for each button** is stronger than the base, also in a toolbar or at the foot of a dialog. So give it a name where there is one (`--a-leading-control`, `--a-edge-main`), or leave those out: `:not([data-part="toolbar"] > *)`.
- **What is pressed or open stands on the full tone.** So such a rule gives `--a-focus` and `--a-mark` the ink of it too: `--a-focus: var(--a-on-full); --a-mark: var(--a-on-full)`. Else the frame of the focus and the point go away on their own colour, as they did in the frame of an app before its review.
- **To move a part:** write `draw/<part>.css`, delete its markup in rcl, take its rules out of the sheet of rcl (`docs/plans/ar-21/dead.py`), a line in `board_places.css` when it does not stand in the middle, a line in `WENT` of `ui/test_undrawn.py`, its name out of `undrawn.json` for esc, portfolio and grv. Then `docs/plans/ar-21/same.mjs` compares rcl with `main`, pixel by pixel, and `node ui/front-check.mjs ui/fronts/{rcl,esc,portfolio,grv} --part <part>`.

```css
/* draw/count.css, a piece of it */
[data-part="count"] { background: var(--a-full); color: var(--a-on-full); border-radius: min(var(--a-corner), 10px); --high: calc(20px - 2px * var(--a-dense)); height: var(--high); }
[data-part="count"][data-quiet] { background: none; color: inherit; border: var(--a-hair) solid currentColor; }
[data-part="count"]:not(:has(> [data-el="number"])) { border-radius: 50%; background: var(--a-mark); }
/* ui/fronts/portfolio/theme.css: what no name can say */
[data-part="count"]:not([data-quiet]):has(> [data-el="number"]) { background: var(--orange); color: var(--on-orange); font-weight: 700; }
```

**A look of your own, also outside this repo:** `ui/docs/pages/make-a-look.md`. It begins with a copy of `ui/concepts/starter/`, a plain look that is on no switch (`"starters"` in `ui/gallery/board.json`). `ui/front-check.mjs <folder> --all` says if it is complete, `ui/front-check-live.py <folder>` shows it live.

**A look that throws by chance.** A look may have a `front.js`, for what CSS cannot draw. rstr is the first: a seed deals its posters.
- `start(root)` draws and gives back `stop()`. It reads state and never writes it (the front check looks). `draw(piece, seed)` puts a throw into markup that is not in a page yet: the board does that to its templates, so a change of look has nothing to draw. `still(html)` gives the markup with the throw of the fixed seed: `node ui/gallery/front_still.mjs` writes it into `markup/` and `instruments/`, so a page with no script is whole. After a change of `front.js` run it.
- **The seed.** `data-seed="0C4F-2A19"` on the host of the shadow root, on an element round the part (also `<html>`), or on the part itself: the nearest one counts, and a change of it is drawn at once. With none, `start()` throws one: `const stop = start(document); stop.seed`. The same seed, the same pixels.
- **On the board** one seed is for all: in the address (`&seed=0C4F-2A19`), in view while such a look is on (`#seed`), with "New seed" and the way back. A test gives the seed in the address; without it each load is another board.
- **In rstr.** `data-print="<kind>"` on an element with the class `sheet` is a poster in three strips; a word in three voices is `data-print="word"`, and its text comes from the field, the tab or the title of its part, so the plain word is always there too. Each kind has its own numbers, and no two numbers are the same poster. The class `blank` on an ancestor, or the state of the part, shows the sheet before it has ink. What the library writes from data (the task cards, the way of the ladder, the work steps, the picked card) gets its print as CSS properties and not as an svg: the kinds `cards`, `way`, `work` and `picked`. In a `choice` with `data-many` the first three are locks: what is pressed keeps its strip when the seed changes.
- An app takes the three files `front.js`, `random.js` and `letters.js` beside the CSS (the template does it) and calls `start(document)`. 65 kB of it are the letters, 29 kB packed.
- `node ui/front-check.mjs ui/fronts/rstr --seed 51` checks another throw.
- A strip is an `svg` that is as wide as its window, 100 units high: a window higher than half its width needs a wider `svg` (`.shaft` of rstr).

**Add a front end.** Make `ui/fronts/<app>/`, or `ui/concepts/<name>/` for a look that no app has (its `app.toml` has no `live`, `source` or `case`, and `[new]` with two empty lists): `components.css`, `markup/<part>.html`, `design/tokens.json` (as above, or written by hand for a look with no app), `roles.json`, `app.toml`, `fonts/` with the licences. The board finds the folder. Its place in the switches is in `ui/gallery/board.json`; a folder that is not in the list of its group comes last in it. `live`, `source` and `case` can be left out. A look with no token file of an app (rcl) has a script that writes `design/tokens.json` and `tokens.css`: `docs/plans/s15/rcl.py`. Then build again: `records.json` has the sizes of the files, and `ui/test_board.py` fails while it is old.
- Put the tokens on `:host`, and the other mode on `:host([data-mode="…"])`. Put the text base (font, colour) on the app's own ground class, not on `:host`: the frame resets each cell.
- The four tiles of the group "Form" have a markup too: `text-field`, `typed-fields`, `fixed-fields`, `form-buttons`. A date has a sign of the browser: the page says `color-scheme: dark` by night, or it is black on black.
- In the markup, an element with `data-el` is a place: the live element takes its classes and moves there. An element with no `data-el` is decoration and has no words. A `dialog` and the region of a toast (`data-el="toast"`) are children of the cell itself.
- A note of a toast gets `display` on `:popover-open` only, and stays clear of `--foot`: what the page keeps free at its foot.
- The board has tiles from 158 by 174 px to 595 by 280 px. A look fills its tile; a control keeps its size. Make the ground of the tile a size container: words take their size from it (`cqw`, `cqh`), and a wide or a high tile can show more. What an app does not have is drawn from its own rules and named in `app.toml`.
- A class on a place is all that reaches a live element: a `style` or another attribute does not. A drawing that goes out of a control needs a box of its own that cuts it.
- **Pictures** (`ui/front-check.md`, "Pictures"): at most three of a look say nothing about a value or a state, those in the open sheet and in the note too. In a control stand a word and a mark of 24 to 52 px (the check holds the 52). A drawing that nobody can touch does not look like a key, a knob or a field to hit. A ground (paper, a grid) is painted on a box of the look or on its `::before`; a picture does not hide there.
- **Order**: the contract of a part has a line `order`, and the check holds it: low before high, back left of next, the main button first, close last. Where the group stands in the tile is the look's own: tabs can be over the panel or under it.
- Classes: not `.cap`, which is the caption of the page in the board tests. A size in `cqw` or `cqh` on the container itself is measured on what is outside it: put it on a child.
- The tile answers an open note with `[data-el="toast"]:has(:popover-open) ~ .tile`. A test asks each look for it.
- WebKit gives a text field at least the line height of its face: a large number needs a box that cuts it.
- `@font-face` and `@property` go to the document: a font family has the name of the front end (`esc/Inter`), and two front ends cannot register one property, and a registered name changes each look that uses it: begin it with the name of the look (`--minimal-hit`).
- Motion that shows a state is a transition, not an animation: a swap stamps new markup, and an animation would run again.

## Move an app to the library

From the first one, esc (2026-12-23; its sheet: `docs/plans/2026-12-23-library-result.md` in its repo). What it gained: arrow keys, one tab stop for a group, the focus in the sheet, words for a screen reader. What it did not gain: less code. For a finger nothing may change.

**1. The proof first**, before any part, from a commit of `main`. A record of the app as it is: each state on each screen (computed styles, boxes, words, a picture) and each tap, drag and key (what moves and for how long, what is stored, each vibration). Replace the clock, chance and the audio in the page, so that two runs are equal. Then plant faults in the app, and see that each is found. Take `test/front/` of esc: `front.mjs`, `still.js` and the shape of `known.json` as they are, `app.mjs` with small edits.

**2. Take a part only when it repairs something.** Put it in a throwaway copy, run the proof, read the numbers. In esc choice and sheet did, slider a little, disclosure not, so its More stayed as it was.

**3. Take the files with the lock.**
```
python3 <toolkit>/ui/take.py choice sheet slider --into lib     # core.js and lib.css come too; lib/lock.json has the commit and each sha256
python3 <toolkit>/ui/take.py handpan --into lib                 # an instrument: lib/instruments/handpan.js, its layout handpan.css, and instruments.css. The app draws it and makes the sound
python3 <toolkit>/ui/take.py --into lib                         # later: the same parts, at the commit of the clone
python3 <toolkit>/ui/take.py --check lib                        # names a file that was edited by hand
```
The gate of the app has no clone of the toolkit: a test of ten lines that reads the lock does the same there (`test/lib.test.mjs` of esc). The same for each app, and for `engines/` too: `gate/adopt/taken.mjs`. On Windows `lib/* -text` in `.gitattributes`, or git changes the bytes.

**4. One part, one commit, the proof equal.** Each difference that is meant is a line in `known.json` with its reason.

The traps:
- **The blind proof.** Playwright's tree of names has the number of a slider and not `aria-valuetext`; `getComputedStyle` gives the input when it is asked for the thumb; the event `close` comes after the click. Ask for each of them.
- **Frozen time.** It does not see a frame that comes late. Drag and tap fast in real time too, old beside new, the CPU six times slower.
- **`render()` writes all.** Write a word only when it is new, `aria-checked` too (`set()` of `core.js`): the library hears each write.
- **`partchange` goes up.** A listener on a sheet hears each part in it: look at `e.target` first.
- **The tap that is no change.** A tap on the chosen item sends no `partchange`. An app that vibrates there listens for the click.
- **The sheet.** `showModal()` moves the focus and loses the scroll place, and Android's back closes it: `browser` in `parts/sheet.json`. A motion of the way out begins in the tap, not in `close`, or it is frames late.
- **`nav` cannot be a radio group.** A row of choices is a `div`.
- **An id that becomes a class** is weaker: look at chosen and pressed together.
- **Old pages meet new files** while a cache holds them (ten minutes on GitHub Pages). One stamp on the address of each script and style, and a page that is older than its script asks for itself again.

## The page

- **Switches.** Two named groups and one choice: the apps, then the playground systems, after that name (on a phone "Playground"). On a phone three rows hold all of it: ten apps and the mode in two rows of six, then the name and five looks (with four looks the mode stood at the end of their row). From 640 px each group is one row, from 1000 px all is one row. The digits 1 to 9 are the first nine.
- **One part in all looks.** A tap on the name of a part, or `?part=button`: live copies, one mode for all. The name of a look opens the board in it. Escape and the way back close it.
- **Playground systems.** In the view of one part each has the word "playground"; under the grid stands `board_build.PUSHED`. What is drawn for the gallery is in `app.toml` (`new`), for us and the checks: the page does not say it.
- **Under the grid.** The foundations of the look (`board_foundations.py`) and the records. `records.json` is written by the build from the file sizes and from `out/swap.json`, which the test "CPU 6x" writes. The page shows no other number about itself.
- **Groups.** A section for each group of `lib/groups.json`, in that order; the group of a part is a field of its contract, and here nobody writes it again (`board_build.groups()`, `standing()`). In a group: first the tiles that the build dresses, then those that `board_instruments.js` puts in, each from A to Z by the part, with the forms of one part beside each other. All dressed tiles stand in one shadow root, so a change of look is one step for all. A group whose parts sound has the switch of the sound: one sound for the page, and each switch says it.
- **The plain set (`"form"` of `board.json`).** Twelve tiles in the groups of their parts. Four show field and button in their normal size: a text field (with a word, empty, wrong), password, date and text area, read only and disabled, and the second, quiet, busy and disabled button; their bare markup is `ui/gallery/board_form.html`. Eight are the plain set: select, search, danger, checkbox, radio, link, alert and table; their bare markup is that of the part in `ui/lib/parts/`. `board.json` (`"form"`) their order and names, `markup/<tile>.html` of a look the drawing, with the input that the look has in its sheet. It is dressed by the build, so it is there with no script. A tile that a look does not draw stays away in it.
- **The music.** `board_turns.js` is the clock of the radar, the bloom and the strip, and what they show. It goes for 16 s after a hand was there, also when nobody looks, and then nothing moves. A part is drawn in its new size at rest too.
- **Instruments.** `board_instruments.js` puts them in, so with no script they are not there, and the page of one look has none; a group with nothing else is not there then. Dial, fader and number share the place of one large tile, when the page says `--trio: 1` on `.played` (or `#played`) (`page.css`). Each instrument has a shadow root of its own, so a class of one pad does not change the other. A pad takes four fingers here (`HANDS` in `board_build.py`). Out of sight a change of look writes nothing in it; it is dressed one screen before it is seen. A look with no drawing of any of them: the group stays away in it.
- **No script.** The grid is dressed by the build (`board_still.py` does what `dress()` of `board.js` does; a test holds them equal).

## A site with a frame of its own

It takes `ui/lib`, `ui/fronts`, `ui/concepts` (with no such folder there is one group), `ui/gallery/board*`, `page.css`, `frame.css`, `records.json`, and `tokens/{showcase,contrast,extract}.py` beside `ui/`. No Node.

```python
board = board_build.read(ui, check=False)          # .looks[name]: app (app.toml), own, mode, invented, dots, markup, css, faces; .bare; .records
board_build.write_files(board, out, {name: html})  # grid.css, board.js, files.js, parts.js, and for each look look.css, page.css, look.json, foundations.json, fonts/
board_build.groups(board, look, links, "div")      # all parts, by their groups: the dressed tiles, and the places of the instruments (play=False: without them). It takes the place of grid(), form() and instruments(), which stay for a page that has them
board_build.sound()                               # one more switch of the sound, for the head of the view of one part
board_build.grid(board, look, links, "div")        # the dressed grid with its captions; one link has data-look="<name>"
board_build.form(board, look, links)               # the group "Form", dressed; `links` as in grid(). "" when board.json has no "form"
board_build.switches(board, current, href)         # the insides of #bar in two groups, each switch a link that board.js makes a button
board_build.dots(board, dark)                      # the numbers of the bar (on :root) and the colours of the dots; `dark`: the site's selector of the dark mode
board_build.seed(board)                            # the seed of the looks that throw, with a new one and the way back; put it where it has a place of 44 px. board.js shows it while such a look is on. "" when no look throws
board_build.instruments(board)                     # the group of the instruments, or "". With no such element in the page there is none, and nothing else changes
board_build.data(board)                            # for <script type="application/json" id="fronts">
board_build.foundations(look)                      # colour, type, space, shape, motion
```

The page runs `files.js`, its own script, then `board.js`. Its own script may add to the one hook:

```js
switchboard.load(name)              // a promise of { css, markup, under, instruments }; files.js has it
switchboard.shown({ theme, mode })  // in the frame of each swap and change of mode, and at the start
switchboard.failed(name, error)     // true: the page gave its own answer. Else #said says it
```

`under` is the HTML of the element with the id `under`; it comes in after the swap. `#under`, `#said`, `#mode` and `#compare` are what `board.template` shows; without `#compare` there is no view of one part.
