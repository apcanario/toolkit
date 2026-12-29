# Release text for `ui-v0.6.0`, 29 December 2026

Each sentence but the known limits stands in `ui/product/CHANGELOG.md`, word for word. The text begins under the line.

---

### Breaks

- **Get the new `take.py` first:** `curl -fsSO https://raw.githubusercontent.com/apcanario/armory/ui-v0.6.0/ui/take.py`. The one of 0.5.0 stops at this version and changes nothing. With a clone or a download, take the new folder.
- **Many components need their markup in your page again, one time:** 88 in `rcl`, 25 in each other theme, none in `rstr`. `python3 take.py --tag ui-v0.6.0 --into lib` updates the files and names each markup that is another one. Your script stays as it is, unless it asks for a class of the theme.
- Until you copy it: in `academy`, `ram`, `rdr`, `rlx`, `wado`, `minimal`, `scifi`, `eightbit`, `fantasy` and `tube` your old markup stays as it is; in `rcl`, `esc`, `portfolio` and `grv` it has lost its drawing.
- A colour of the new markup is changed with a name that begins with `--a-`, and not on `[data-cell]`.
- **All themes but `rcl` and `rstr` draw the 63 components now** that only `rcl` drew before. If you wrote CSS of your own for one of them, or for a `data-part="button"`, a field or a box to tick outside a `data-cell`, the theme draws over it. Say it with the names that begin with `--a-`, or take the components with `--look none` and keep your CSS.
- Nothing else breaks since 0.5.0.

### Added

- **One markup in 14 themes,** for 115 components: the 63 of `rcl` and the 25 after them under "Breaks", and the 27 new ones below. Change the theme, and that part of your page stays as it is. Only `rstr` is without them.
- **`ui/example/`,** an app of 20 components. Another theme is one command, and no line of the app changes.
- **`chart`,** numbers of a table as lines.
- **`plan`,** pieces of work as bars on a line of time.
- **`table-in-levels`,** rows that hold other rows, with the same columns for all: a sum opens to what it is made of.
- **`filter-rules`,** a filter from rules with "and" and "or".
- **`text-editor`,** a field for a longer text with headings, lists, bold, italic and links, with its tools in a bar.
- **`comments`,** what people said about a thing, with answers under it.
- **`at-name`,** a field in which a person names somebody while they write.
- **`month`,** the days of one month in the page, to pick one from.
- **`date`,** one day that a person types, or picks from a month beside the field.
- **`any-colour`,** a field for any colour.
- **`stars`,** one to five stars to give, as native radio buttons with a way to take them back, or a score that others gave, full to a part of a star.
- **`two-lists`,** what is there on one side and what a person chose on the other.
- **`large-picture`,** a small picture that opens over the whole page.
- **`picture-row`,** pictures or cards beside each other, only whole ones in view.
- **`file-preview`,** one file as a tile: its picture or its first page, its name and its size.
- **`stage`,** a place for one piece of work that is larger than its room: a page, a slide, a picture, a poster.
- **`handles`,** a box on a stage that a person places, sizes and turns: a picture or a text on a page, or the frame of a crop.
- **`page-strip`,** the pages of a document, small, in a grid.
- **`signature`,** a name by hand: drawn with a finger, a pen or the mouse, or typed.
- **`undo`,** the steps of a whole tool, back and forward, with two buttons and with Ctrl Z, Ctrl Shift Z and Ctrl Y (on a Mac the command key).
- **`compare`,** two states of one thing on each other, and a line that a person slides between them: by finger, by mouse, by key, or with a press on the picture or on a name.
- **`doors`,** a few panels side by side: one is open, and the others stay in view as strips with their names.
- **`qr-code`,** a link or a short text as a code that the camera of a phone reads, with the same link beside it.
- **`machine-mark`,** a mark on words or a value that a machine made.
- **`old-notes`,** what your app has told, to read again: a button with the number of the new ones, and a list.
- **`floating-button`,** the main action of a page, always in reach at the foot of the window.
- **`foot-bar`,** the three to five main places of an app at the foot of a phone, as native links.
- **`upload` can do four things more, each when your markup asks for it.**

### Fixed

- **From right to left in Safari** an arrow key went the wrong way in `slider`, `range-slider` and `radio`.
- **A table straight in a `<dialog>` in Safari** had no height, so no row was seen: `work-table`, `pick-rows`, `open-rows`, `own-columns`, `cells-to-edit` and `huge-table`.
- **What comes right after a reset of a form stays.**

### Known limits

- No person has tested a part with a screen reader.
- Not tested: Firefox, a real phone, Safari itself.

[CHANGELOG.md](https://github.com/apcanario/armory/blob/ui-v0.6.0/CHANGELOG.md)
