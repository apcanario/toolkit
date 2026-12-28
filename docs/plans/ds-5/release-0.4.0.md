# Release text for `ui-v0.4.0`, 28 December 2026

Each sentence stands in `ui/product/CHANGELOG.md`, word for word. The text begins under the line.

---

### Added

- **An AI builds from one address:** each component has the sentence to copy, with its name.
- **`menu`,** a few actions behind one button: the arrows, a first letter, an item that is off, one with a tick, a line between groups, and one level below. `rcl` draws it; the other looks do not yet.
- **`dialog`,** a box in the middle that stops the page until a person answers or closes it. Its name and its buttons stay in view while a long text scrolls. As a question (`role="alertdialog"`) it begins at the button that changes nothing, and a click beside it does not answer it. Two can stand over each other. `rcl` draws it; the other looks do not yet.
- **`form`,** many fields in groups, in one column or two. A wrong form is not sent: a list at the top says what is missing or wrong, has the focus, and each line leads to its field. `rcl` draws it; the other looks do not yet.
- **`combobox`,** search and pick: letters make a list of some hundred answers shorter, one is picked, and its value goes out with the form. Your app can find the answers itself, also slowly. `rcl` draws it; the other looks do not yet.
- **`date-range`,** a first and a last day: two native date fields, and one calendar where two presses pick both. A last day before the first stops the form. The names of the months and days and the first day of the week come from your app. `rcl` draws it; the other looks do not yet.
- **`work-table`,** `table` for up to 500 rows that a person works with. It says when the rows are on their way, did not come, or are none. One menu serves all rows, a second column can stay at its side, and one button shows long words whole. `rcl` draws it; the other looks do not yet.
- **`toolbar`,** tools in one row, with one stop of the Tab key. What does not fit goes into a menu at its end, and comes back when there is room. `rcl` draws it; the other looks do not yet.
- **`side-nav`,** the main menu at the side of an app: in full, as a rail of pictures, or over the page on a phone. A closed group says that the current page is in it. `rcl` draws it; the other looks do not yet.
- **`upload`,** a place where files are picked or dropped, with a row for each one: how far it is, that it is there, or why not. All of it works by key, and a file that failed can be tried again. Your app sends the files, or the form does. `rcl` draws it; the other looks do not yet.
- **A dense size, for a mouse:** `data-size="dense"` on the page or on a box, and the controls in it are lower. With no such word nothing changes. `rcl` draws it; the other looks show the size for a finger.
- **`lib/undrawn.json`** says which look does not draw which part yet. The board, the documentation and the check of a look name it too, and `take.py --look` says it when you take such a part.

### Changed

- **The site has a home and one menu:** Get started, Components, Themes, Build with AI and Changelog. On a phone the key at the top opens it, on a wide screen it stands at the side, and the bar at the bottom is gone. The pages say "component" and "theme"; the names in the code (`data-part`, `partchange`, `--look`) and the addresses stay, so you have nothing to do.
- **How far a part is:** `status.state` in a guide is now `done`, `update` or `progress`, and no longer `trial` or `stable`. If a program of yours reads it, change the words. `lib/states.json` says what each one means, and which parts are planned. The documentation shows it in the menu, in the list and on each page.
- **The letters of the look `rcl` are larger and stronger:** none under 14 px, and none under 18 px is thin, in the dense size too. If you took this look, take it again and look at your own rules: some parts are a little higher or wider.

### Breaks

- Only if a button with `data-opens` opens a `<dialog>` that has no `data-part`: it does not open any more. Write `data-part="sheet"` on the `<dialog>`.

### Known limits

- No person has tested a part with a screen reader.
- Not tested: Firefox, a real phone, Safari itself.

[CHANGELOG.md](https://github.com/apcanario/armory/blob/ui-v0.4.0/CHANGELOG.md)
