# Release text for `ui-v0.7.0`, 30 December 2026

Each sentence but the known limits stands in `ui/product/CHANGELOG.md`, word for word. The text begins under the line. The same text in the address of the form: `release-0.7.0-form.txt`.

---

### Breaks

- **Get the new `take.py` first:** `curl -fsSO https://raw.githubusercontent.com/apcanario/armory/ui-v0.7.0/ui/take.py`. The one of 0.6.0 stops at this version and changes nothing. With a clone or a download, take the new folder.
- **45 components need their markup in your page again, one time,** in each theme but `rstr`. `python3 take.py --tag ui-v0.7.0 --into lib` updates the files and names each markup that is another one.
- They are as high as what is in them, and no longer 230 px. Take out a height that you gave to `[data-cell="tabs"]` or another of them.
- In `academy`, `ram`, `rdr`, `rlx`, `wado`, `minimal`, `scifi`, `eightbit`, `fantasy` and `tube` your old markup stays as it is. In `rcl`, `esc`, `portfolio` and `grv` it has lost its drawing.
- A button says what it is: `data-kind="main"`, `"danger"` or `"quiet"`, and `data-sign="play"` or `"cross"` in the place of words. Before, that was a class.
- An instrument draws itself now, in the colours of your theme. Take out `import { look } from './lib/look/radar.js'` and `wear(part, look)`.
- **In `rcl`, `esc`, `portfolio` and `grv` the names of the theme's own colours and sizes are gone from `[data-cell]`,** as `--teal` in `grv`. The same value is there as `--theme-teal`.
- **All themes but `rstr` draw these 45 outside a `data-cell` too.** If you wrote CSS of your own for one of them there, the theme draws over it. Say it with the names that begin with `--a-`, or write `!important` in your rule.
- **There are 8 px between two things to press,** and 4 px with `data-size="dense"`, in `top-bar`, `side-nav`, `menu`, `toolbar`, `text-editor`, `page-head`, `pagination`, `dialog`, `side-panel`, `small-question` and the tables. For another space write `:root, [data-mode], [data-size] { --a-press-gap: 4px }`.
- **A cell with `data-long` in `work-table` is whole from the start** when the table has no button `whole`.
- **TypeScript with `allowJs`:** the components have types now, so `tsc` can mark a line that it let through before, as a function with one value too few. Take `allowJs` out if you had it for the library alone.

### Added

- **Components for React 18 and 19:** all 165, with their types.
- **Types for TypeScript.**
- **"Your own" in "Make your kit":** set your colours, corners, spaces and typeface, and take every component in them.
- **`stack`, `grid` and `prose`:** the layout and the text of a page, with no CSS of your own.
- **`message-list`:** the messages of a talk.
- **`message-field`:** the field for a message.
- **`code-block`:** a piece of code with colours, that a person reads and copies.
- **`one-time-code`:** the field for a code from a message or an app.
- **`skip-link`:** the first link of a page, that leads past the navigation to the content.
- **`menu-bar`:** a row of names with a menu behind each.
- **One menu on a phone:** `data-menu="<id of a side-nav>"` on a fold of `top-bar` takes its places out of the bar while that menu lies over the page.
- **A setting in a `row` shows its value,** a `breath-ring` can hold a level, a `handpan` can light the whole field that is hit (`data-hit-as="plate"`), and the items of a `choice` can have a picture.
- **All themes but `rstr` draw the nine new components:** `stack`, `grid`, `prose`, `message-list`, `message-field`, `code-block`, `one-time-code`, `skip-link` and `menu-bar`.
- **High contrast.** With the forced colours of Windows each state is seen.
- **A wild theme with the markup as it is.**
- **A component from words alone:** `make()` of `dialog`, `combobox` and `breadcrumbs`.
- **The documentation has an address of its own:** https://armory-kit.com/.

### Changed

- **`rcl`, `esc`, `portfolio` and `grv` have large titles, a main button of their own and one ornament each.**
- **`questions` has a plus and no arrow** in `rcl` and `portfolio`.

### Fixed

- **Large text.** With text at 200 % no word is cut in `rcl`, `esc`, `portfolio` and `grv` in `count`, `month`, `date-range`, `many-tabs`, `wide`, `nothing-here`, `film`, `sphere`, `sphere-swap` and the names of `step-grid`.
- **In Safari a table with columns that stay** went to the side when something in such a column got the focus.
- **`handles`:** a box that was hidden, written and shown again before a picture came lay outside its work.
- **The link past the navigation in `top-bar`** leaves a link to another page to the browser, and finds an id with a `%` in it.

### Known limits

- No person has tested a part with a screen reader.
- Not tested: Firefox, a real phone, Safari itself, high contrast on a real Windows.

[CHANGELOG.md](https://github.com/apcanario/armory/blob/ui-v0.7.0/CHANGELOG.md)
