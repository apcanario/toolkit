# Changelog

What is new for a person who uses the library, the newest version first. The form is [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), with one group more: **Breaks**, which says what you must do. [VERSIONS.md](VERSIONS.md) says what the numbers mean.

## [Unreleased]

### Breaks

- **`academy`, `fantasy` and `tube` draw all components from their values alone.** The markup that they drew by hand has lost its drawing: copy the markup of these components into your page again, as for `rcl`, `esc`, `portfolio` and `grv` in 0.7.0. A page that stays at the version it has does not change.

### Changed

- **The look of `academy`, `fantasy` and `tube`:** the ornaments drawn by hand are gone. Each keeps its typefaces, its ground, its large main key and one loud colour.
- The pages here show the three live, with all components.

## [0.7.0] - 2026-12-30

### Breaks

- **Get the new `take.py` first:** `curl -fsSO https://raw.githubusercontent.com/apcanario/armory/ui-v0.7.0/ui/take.py`. The one of 0.6.0 stops at this version and changes nothing. With a clone or a download, take the new folder.
- **45 components need their markup in your page again, one time,** in each theme but `rstr`. `python3 take.py --tag ui-v0.7.0 --into lib` updates the files and names each markup that is another one. The three groups are below. In `rstr` it names four files, and your page stays as it is.
- **A cell with `data-long` in `work-table` is whole from the start** when the table has no button `whole`: its column takes the free room and the words wrap. With the button nothing changes. Rows can be higher.
- **There are 8 px between two things to press,** and 4 px with `data-size="dense"`, in `top-bar`, `side-nav`, `menu`, `toolbar`, `text-editor`, `page-head`, `pagination`, `dialog`, `side-panel`, `small-question` and the tables. They can be higher, and `pagination` can take one line more on a phone. For another space write `:root, [data-mode], [data-size] { --a-press-gap: 4px }`.
- **`button`, `sheet`, `tabs`, `alert`, `choice`, `danger`, `disclosure`, `gallery`, `row`, `switch`, `tiles` and `toast` have one markup in 14 themes,** all but `rstr`. It has no classes and no box round it. After an update copy them into your page again; `take.py` names the files. Then another theme is another `look.css`, and your page stays as it is. Until you copy them:
  - In `academy`, `ram`, `rdr`, `rlx`, `wado`, `minimal`, `scifi`, `eightbit`, `fantasy` and `tube` your old markup stays as it is.
  - In `rcl`, `esc`, `portfolio` and `grv` it has lost its drawing. A page that stays at the version it has does not change.
- **21 instruments have one markup in 14 themes,** all but `rstr`: `cited-answer`, `dial`, `facets`, `fader`, `film`, `filter-rail`, `find-all`, `glossary`, `ladder`, `language`, `line-in-place`, `number-drag`, `picked-card`, `picture-dictionary`, `queued-switch`, `role-rows`, `step-grid`, `task-cards`, `thread`, `trail-reader` and `work-steps`. For them it is as for the twelve above: copy them into your page again after an update, and `take.py` names the files. Until then your old markup stays as it is in the ten themes, and has lost its drawing in `rcl`, `esc`, `portfolio` and `grv`. A page that stays at the version it has does not change.
  - Their scripts, their data and their events are the same as before.
  - A dial shows its value with two names of its own, `--at` and `--angle`, and needs no element for its hand or its ring any more.
- **Twelve more have one markup in 14 themes,** all but `rstr`: `slider`, `pager` and `card`, and the instruments `bloom`, `handpan`, `harmony-pad`, `radar`, `scenes`, `sphere`, `sphere-swap`, `strip` and `touch-pad`. For them it is as for the twelve above: copy them into your page again. With them each component that all themes share has one markup.
  - An instrument draws itself now, in the colours of your theme, and again when the theme, the mode or a name changes. Take out `import { look } from './lib/look/radar.js'` and `wear(part, look)`. `wear()` stays for a drawing of your own.
  - In `rcl`, `esc`, `portfolio` and `grv` these scripts draw nothing any more. If you had them, `take.py` leaves a file that says so, and your script goes on.
- **In `rcl`, `esc`, `portfolio` and `grv` the names of the theme's own colours and sizes are gone from `[data-cell]`,** as `--teal` in `grv`. The same value is there as `--theme-teal`. A colour of the new markup is changed with a name that begins with `--a-`.
- **All themes but `rstr` draw these 45 outside a `data-cell` too.** If you wrote CSS of your own for one of them there, the theme draws over it. Say it with the names that begin with `--a-`, or write `!important` in your rule.
- **Three things to know when you copy the first twelve:**
  - A button says what it is: `data-kind="main"`, `"danger"` or `"quiet"`, and `data-sign="play"` or `"cross"` in the place of words. Before, that was a class.
  - They are as high as what is in them, and no longer 230 px. Take out a height that you gave to `[data-cell="tabs"]` or another of them.
  - The row of `tabs` stands over what it opens, in each theme. The pictures of a day, a week and a year are gone: a picture there is yours.
- **TypeScript with `allowJs`:** the components have types now, so `tsc` can mark a line that it let through before, as a function with one value too few. Take `allowJs` out if you had it for the library alone.

### Added

- **Components for React 18 and 19:** all 165, with their types. `take.py --react` brings them, in `lib/react/`. How: `docs/frameworks.md`, "React".
- **One menu on a phone:** `data-menu="<id of a side-nav>"` on a fold of `top-bar` takes its places out of the bar while that menu lies over the page, and `data-over` on a group of `side-nav` shows them there. `data-sign="menu"` draws a tool of the bar as three lines.
- **"Your own" in "Make your kit":** set your colours, corners, spaces and typeface, and take every component in them. The theme is one file, `look/theme.css`, with its typeface in `look/fonts/`: put another one in its place, and your page stays as it is.
- **A setting in a `row` shows its value,** a `breath-ring` can hold a level, a `handpan` can light the whole field that is hit (`data-hit-as="plate"`), and the items of a `choice` can have a picture.
- **The documentation has an address of its own:** https://armory-kit.com/. An AI reads https://armory-kit.com/llms.txt.
- **`stack`, `grid` and `prose`:** the layout and the text of a page, with no CSS of your own. `stack` puts things under each other or side by side with the same space between two; `grid` makes as many equal columns as have room; `prose` draws plain headings, paragraphs, lists, a quote, code, small text and links. A native `<hr>` in `stack` or `prose` divides. No script.
- **`message-list`:** the messages of a talk: who wrote each, when, and how it stands (on its way, not sent with a way to send it again, or still growing). It stays at its end for a person who is at its end, and else a key says that there are new ones. A screen reader hears each new message one time.
- **`message-field`:** the field for a message. It grows with its words, a key sends and another one makes a new line, and nothing is sent while a person composes letters. It tells your page and sends nothing itself.
- **`code-block`:** a piece of code with colours, that a person reads and copies, with line numbers if you want them. HTML, CSS, JavaScript and TypeScript, JSON and shell. The text is yours and stays as you wrote it. The button to copy is `copy` round it.
- **`one-time-code`:** the field for a code from a message or an app. One real field, with a cell for each character. It takes a paste of the whole code, also out of a sentence, and the phone can put it in. A wrong digit is typed over. `refuse(part, words)` shows what the server said.
- **`skip-link`:** the first link of a page, that leads past the navigation to the content. `top-bar` has one of its own as before; this one is for a page with a side menu or a head of its own.
- **`menu-bar`:** a row of names with a menu behind each, as at the top of a program, with as many levels as you write. It uses `menu`. It is not for the pages of a site, and not for a phone beside another menu: its guide says what to take there.
- **All themes but `rstr` draw the nine new components:** `stack`, `grid`, `prose`, `message-list`, `message-field`, `code-block`, `one-time-code`, `skip-link` and `menu-bar`.
- **High contrast.** With the forced colours of Windows each state is seen: on, chosen, open, off, focus and wrong, in each component. It comes with `look.css`; you add nothing. Tried in Chromium, with `rcl`, `esc`, `portfolio` and `grv`.
- **Types for TypeScript.** `take.py` brings them beside each component, as `lib/tabs.d.ts`. An app builds in strict mode with no `allowJs`, and a wrong name of a component, an event or a value is an error. How: `docs/frameworks.md`, "Vite and TypeScript".
- **A wild theme with the markup as it is.** Nothing changes in a page whose theme uses none of this. How, with one example: `docs/make-a-look.md`, "A wild theme, with no markup".
  - A theme can ask for a place for art in any component, `--a-art: sheet, button[data-kind="main"]`, and fill it with CSS or with a file `draw.js`. It may move. A screen reader skips it and no press ends on it. Your page writes nothing for it.
  - New names for the main button (width, height, shape, letters, a sign in it), for the size of more titles, and for where title and keys stand in a sheet, a dialog and the head of a page.
  - `python3 ui/theme_check.py my-look` says in words what a theme can still break: reach, the order of reading, words that are cut. Sizes, places and spaces are free now.
  - `take.py --look ./my-look`: a theme in a folder of your own goes into your app as one of the library does.
- **A component from words alone:** `make()` of `dialog`, `combobox` and `breadcrumbs` writes the markup, and you put it into the page. The words go in as text, never as HTML. Markup by hand works as before. How: `docs/first-component.md`, "With no markup at all".

### Changed

- **`rcl`, `esc`, `portfolio` and `grv` have large titles, a main button of their own and one ornament each.** Your markup stays. In `portfolio` and `grv` a main button is large where it stands alone; in `esc`, `portfolio` and `grv` it is as wide as a sheet. In `portfolio` its words are in capitals, and in `grv` it is violet in a form.
- **`questions` has a plus and no arrow** in `rcl` and `portfolio`.

### Fixed

- **In Safari a table with columns that stay** went to the side when something in such a column got the focus.
- **`handles`:** a box that was hidden, written and shown again before a picture came lay outside its work.
- **The link past the navigation in `top-bar`** leaves a link to another page to the browser, and finds an id with a `%` in it.
- **Large text.** With text at 200 % no word is cut in `rcl`, `esc`, `portfolio` and `grv` in `count`, `month`, `date-range`, `many-tabs`, `wide`, `nothing-here`, `film`, `sphere`, `sphere-swap` and the names of `step-grid`. In `date-range` the last day goes under the first one when both do not fit.

## [0.6.0] - 2026-12-29

### Breaks

- **Get the new `take.py` first:** `curl -fsSO https://raw.githubusercontent.com/apcanario/armory/ui-v0.6.0/ui/take.py`. The one of 0.5.0 stops at this version and changes nothing. With a clone or a download, take the new folder.
- **Many components need their markup in your page again, one time:** 88 in `rcl`, 25 in each other theme, none in `rstr`. `python3 take.py --tag ui-v0.6.0 --into lib` updates the files and names each markup that is another one. Your script stays as it is, unless it asks for a class of the theme.
- **`rcl`: the markup of 20 components has no classes any more:** `state`, `tag`, `count`, `large-number`, `record-facts`, `nothing-here`, `person`, `cut-words`, `menu`, `popover`, `tooltip`, `split-button`, `button-group`, `help-button`, `right-click`, `small-question`, `dialog`, `side-panel`, `several-notes` and `toolbar`. After an update copy them into your page again; `take.py` names the files. They look as before, but for `side-panel`, under Fixed, and without the box round them: its ground, its height and its place in the middle are yours to give. A few `person` beside each other need a box of yours that sets them apart. Five more things for these 20:
  - They stand in no `<div data-cell>`. One inside the box of another component, as a person in a cell of a table, needs `data-place` on itself or on a box round it.
  - A colour is changed with a name that begins with `--a-`: `:root, [data-mode], [data-size] { --a-accent: teal }`. `[data-cell] { --red: teal }` does not reach them.
  - A button says what it is: `data-kind="main"` for the one that goes on, `data-kind="danger"` for the one that costs something, `data-kind="quiet"` for less than the rest. Before, that was a class.
  - Those with a button in them bring the drawing of a button, for each `data-part="button"` outside a `data-cell`. `help-button` and `dialog` bring the one of a field too. A rule of your own for such a button wins with names, `.mine { --a-control: gold; --a-corner-control: 8px }`, and not with `background`.
  - A class of the theme, as `.d-tag`, is not there any more, if your CSS used one.
- **`rcl`: the same for the 13 of forms:** `form`, `combobox`, `multiselect`, `tag-field`, `number-field`, `field-extras`, `switch-field`, `range-slider`, `date-range`, `time-field`, `upload`, `edit-in-place` and `form-steps`. Copy them into your page again. The one that sends or goes on says `data-kind="main"`.
- **`rcl`: the same for the ten of tables:** `work-table`, `pick-rows`, `act-on-many`, `table-bar`, `open-rows`, `own-columns`, `cells-to-edit`, `huge-table`, `pagination` and `history`. Copy them into your page again.
  - The tools of `act-on-many` and `pick-rows` have `data-part="button"`.
  - The main action in the tools of a `table-bar` says `data-kind="main"`, and is full.
  - In a box with a height of its own a table scrolls by itself, and the line under it stays. You need no rule for it.
- **`rcl`: the same for the 13 of the frame:** `top-bar`, `side-nav`, `breadcrumbs`, `many-tabs`, `page-head`, `product-menu`, `commands`, `tree`, `list-to-select`, `move-by-hand`, `two-panes`, `pick-in-levels` and `tour`. Copy them into your page again. Three things are new in the markup:
  - The first action of a `page-head`, and the last buttons of a `tour`, say `data-kind="main"`.
  - The button "More" of a `page-head` has `data-part="button"`.
  - A button in a `top-bar` that is a lens and no word says `data-sign="lens"`. With words it needs nothing.
- **`rcl`: the same for the seven that say how it goes:** `progress`, `waiting`, `grey-forms`, `message-to-close`, `app-message`, `error-page` and `used-space`. Copy them into your page again. In an `error-page` the button says `data-kind="main"`, and the link beside it has `data-part="button"`.
- **`field`, `select`, `checkbox`, `radio` and `search` have new markup in `rcl`, `esc`, `portfolio` and `grv`,** with no class and no box round the input. Copy them again. What you see too:
  - `field` is the field of a form, and not one large number. For a large one: `.mine { --a-size-field: 38px; --a-hit: 56px }`.
  - In `rcl` a `select` and a `search` are as high as a field beside them, 44 px and not 48.
- **20 more components have one markup in 14 themes,** all but `rstr`: `contents`, `continue`, `copy`, `drawer`, `edit-list`, `fit`, `grouped-list`, `hidden-controls`, `link`, `long-press`, `questions`, `reader`, the slider with ticks, `table`, `theme`, `tick-row`, `wide`, `bands`, `breath-ring` and its small form. It has no classes and no box round it. After an update copy them into your page again; `take.py` names the files.
  - Until you copy it: in `academy`, `ram`, `rdr`, `rlx`, `wado`, `minimal`, `scifi`, `eightbit`, `fantasy` and `tube` your old markup stays as it is; in `rcl`, `esc`, `portfolio` and `grv` it has lost its drawing.
  - A colour of the new markup is changed with a name that begins with `--a-`, and not on `[data-cell]`.
  - A `breath-ring` fills a box of yours that says `container-type: size`, and has a height. The small form is as large as its outer line now, and not as its ring.
- **The same for `field`, `select`, `checkbox`, `radio` and `search` in those ten themes.** Your old markup stays as it is there too.
- **All themes but `rcl` and `rstr` draw the 63 components now** that only `rcl` drew before. If you wrote CSS of your own for one of them, or for a `data-part="button"`, a field or a box to tick outside a `data-cell`, the theme draws over it. Say it with the names that begin with `--a-`, or write `!important` in your rule.
- Nothing else breaks since 0.5.0.

### Added

- **One markup in 14 themes,** for 115 components: the 63 of `rcl` and the 25 after them under "Breaks", and the 27 new ones below. Change the theme, and that part of your page stays as it is. In `esc`, `portfolio` and `grv` the 63 are new. So they are in `academy`, `ram`, `rdr`, `rlx`, `wado`, `minimal`, `scifi`, `eightbit`, `fantasy` and `tube`, which draw them from their values alone: colours, typefaces, sizes, lines and corners. The pages here do not show these ten live yet; `take.py --look <theme>` brings them. Only `rstr` is without them.
- **`ui/example/`,** an app of 20 components. Another theme is one command, and no line of the app changes.
- **`plan`,** pieces of work as bars on a line of time. The list of the work is in the component and is the only place of the days. A person moves a bar and changes its length by key, by button, by mouse or by finger, and the app hears it one time. All themes but `rstr` have it.
- **`chart`,** numbers of a table as lines. The table is in the component and is the only place of the numbers. Lines differ in stroke, point and thickness, so nobody needs the colours. A gap in the numbers is a gap in the line, and a scale that does not start at 0 says so. One goes from row to row by mouse, finger or key. All themes but `rstr` have it.
- **`file-preview`,** one file as a tile: its picture or its first page, its name and its size. With no picture it shows a sheet with the end of the name, and when a picture cannot be shown the sheet is torn and a word says it. `show(part, file)` puts a file in it. All themes but `rstr` have it. A picture is there at once; `--preview-come` in your theme lets it fade or grow in.
- **`upload` can do four things more, each when your markup asks for it.** One file fills the whole place, with its picture. A file can be pasted: `data-paste`. "Save" at each file and "Save all" run one function of yours, `saves(part, one, all)`. The progress of a file can stand anywhere in the page. A page that asks for none of them stays as it is.
- **`progress` gives its share as a number,** `--at`, 0 to 1, as `slider` does. So a ring or a line at the edge of a card is one line of CSS.
- **`stage`,** a place for one piece of work that is larger than its room: a page, a slide, a picture, a poster. A person moves it and comes nearer by finger, by mouse, by wheel, by key, or with buttons. It is laid whole into its place, and "Width" brings a page to the size at which one reads. One finger scrolls your page again where the work ends, and when all of it is in view. The app hears how large it is when it rests, so it can draw a canvas sharper. All themes but `rstr` have it.
- **`handles`,** a box on a stage that a person places, sizes and turns: a picture or a text on a page, or the frame of a crop. Its place, size and turn are five numbers, in px of your work and in degrees, the same at each zoom: read them, write them, or let people type them. A handle has 44 px for a finger however far away the work is. All goes by key and with single presses too. All themes but `rstr` have it.
- **`undo`,** the steps of a whole tool, back and forward, with two buttons and with Ctrl Z, Ctrl Shift Z and Ctrl Y (on a Mac the command key). Your app calls `did(part, { words, back, forward })` after each thing that a person did; the component holds the order, 100 steps or as many as `data-most` says. In a field the keys take back the typing, as they always did. What went back is said aloud and stands beside the buttons. A step can take time, and one that fails stays where it was. All themes but `rstr` have it.
- **`page-strip`,** the pages of a document, small, in a grid. A person ticks some and moves, turns or deletes them together: by mouse, by finger at a grip, with buttons, with a place to type, or by key. A finger on a page still scrolls. Each step is said, and can be taken back. Your app hears the new order and the turns before they are there, and can say no. All themes but `rstr` have it.
- **`signature`,** a name by hand: drawn with a finger, a pen or the mouse, or typed. `picture(part)` gives your app a PNG of it, cut to its ink. The component stores nothing and sends nothing. All themes but `rstr` have it.
- **`chart` with `data-kind="bars"`,** the same numbers as bars: beside each other, on each other with `data-pile`, or lying with `data-lying`, where a long name is whole. A bar begins at 0, always. A missing number is an empty place, and 0 a line on the ground. Each kind of bar has a filling of its own, so nobody needs the colours.
- **`chart` with `data-kind="points"`,** two numbers of each thing: where it stands along the foot, from a column with `data-kind="along"`, and how high. No line joins them. A row with no place is counted in words, and two rows at one point make a larger one. Each column has a form of its own, so nobody needs the colours.
- **`doors`,** a few panels side by side: one is open, and the others stay in view as strips with their names. A press slides them. Where there is no room, as with five of them on a phone, they lie under each other by themselves. With less motion a door is open at once. All themes but `rstr` have it. How they slide is one value of your theme, `--doors-slide`.
- **`compare`,** two states of one thing on each other, and a line that a person slides between them: by finger, by mouse, by key, or with a press on the picture or on a name. One comes nearer too. Two pictures of different size lie on each other, and one finger still scrolls your page. All themes but `rstr` have it. How a step of the zoom goes there is one value of your theme, `--compare-glide`.
- **`text-editor`,** a field for a longer text with headings, lists, bold, italic and links, with its tools in a bar. What people paste is read as words and form and drawn anew: no script, no style and no picture of another page gets into yours. The value is clean HTML in a native textarea, so it goes with your form. Clean it on your server too. All themes but `rstr` have it.
- **`qr-code`,** a link or a short text as a code that the camera of a phone reads, with the same link beside it. It is made in the page, so no service sees the text. It can say that the code is on its way, too old, or read, and it asks your app for a new one. All themes but `rstr` have it.
- **`picture-row`,** pictures or cards beside each other, only whole ones in view. A person goes on by finger, by wheel, with two buttons or with the arrows, and a few words say which ones are in view. It never moves by itself, and with no script it scrolls as any list. All themes but `rstr` have it.
- **`at-name`,** a field in which a person names somebody while they write. `@` opens a list of people, and a sign of your choice a list of things; the name stands in the text, and your form gets the values of those who are named. An app that sends with Enter does not hear the Enter that takes a name. All themes but `rstr` have it.
- **`foot-bar`,** the three to five main places of an app at the foot of a phone, as native links. It tells the page how high it is, so the last row and what has the focus are not under it, also with larger letters. All themes but `rstr` have it.
- **`month`,** the days of one month in the page, to pick one from. The arrows go through the days, the months and the years. A day that is not free is struck out, and nobody can pick it. The names of the months and days and the first day of the week come from your app, and the day goes out with a form. All themes but `rstr` have it.
- **`date`,** one day that a person types, or picks from a month beside the field. A day that is not free, or out of your first and last day, stops the form. All themes but `rstr` have it.
- **`any-colour`,** a field for any colour. A person types a code or a name, or picks by hand in a box with an area, the hue and your own colours; all of it goes by key. Your form gets `#rrggbb`, and what is no colour is held back. All themes but `rstr` have it.
- **`stars`,** one to five stars to give, as native radio buttons with a way to take them back, or a score that others gave, full to a part of a star. All themes but `rstr` have it.
- **`floating-button`,** the main action of a page, always in reach at the foot of the window. It is one button, or a button with a small menu. Its words can go while a person reads down, and come back on the way up; the keyboard reaches it before the page, and what has the focus is not under it. All themes but `rstr` have it.
- **`two-lists`,** what is there on one side and what a person chose on the other. They tick some and move them over, take them back, and put them in order: by finger, by mouse and by key. Each list has a search, and what is chosen goes out with a form. All themes but `rstr` have it.
- **`comments`,** what people said about a thing, with answers under it. A person can say something, answer, change their own words or take them away. What was typed stays in the field until your app has it, so nothing is lost when a write fails. All themes but `rstr` have it.
- **`large-picture`,** a small picture that opens over the whole page. One comes nearer, moves over it, turns it and goes to the next one: by key, by mouse and by finger. All themes but `rstr` have it.
- **`machine-mark`,** a mark on words or a value that a machine made. A press opens from what it was made, and how wrong it can be. All themes but `rstr` have it.
- **`old-notes`,** what your app has told, to read again: a button with the number of the new ones, and a list. It can keep what a toast says. What a person has seen is new no more, and your app hears which ones. All themes but `rstr` have it.
- **`table-in-levels`,** rows that hold other rows, with the same columns for all: a sum opens to what it is made of. It goes by finger, by mouse and by key, into the cells too. Your app can bring the rows when one is opened; the row says that they are on their way, or that they did not come. All themes but `rstr` have it.
- **`filter-rules`,** a filter from rules with "and" and "or". The whole of it stands there as one sentence, and a screen reader hears it after each change. Your app gets the rules as data, and can put saved ones back. All themes but `rstr` have it.

### Changed

- **With no theme, or in `rstr`, some components stand in another way:** `progress` has its bar under its words, as wide as there is room, the button of `own-columns` stands at the end of its line, `waiting` is a row, and a table in a box with a height of its own scrolls in it. These rules have no weight, so a class of yours wins.
- **`thread` is quicker when its theme changes:** the browser works out the years in view in one go. Copy `thread.js` and `thread.css` together. A row has a new attribute, `data-view`, which is `in` or `out`.
- `toolbar` measures its row one time and not for each tool, and not again for a second sync in the same moment. What is in the row and what is in the menu is the same.
- **The check for a look of your own is faster:** `ui/front-check.mjs` finds the same faults in about half of the time.

### Fixed

- **`thread`:** the list got a little shorter while a person scrolled, and the scroll bar moved. A year holds its real height before it is drawn.
- **`combobox`, `multiselect` and `tag-field` in `rcl`, dense:** the field stayed large while the others got small. And the list had a second line inside its box.
- **`history` in `rcl`:** a line that begins with a name had it at its end, as in "paid 240.00Mill Bakery". Copy the markup again.
- **`open-rows` in `rcl`:** the words below an open row stood in one line on a page of an app, and were cut on a phone. They take more lines now.
- **`own-columns` in `rcl`:** the word on the button "Columns" went away under the mouse while its box was open.
- **`side-panel` in `rcl`:** the panel stood on the left and the rows were as narrow as their words, for the markup had the panel before the page. Copy the markup again.
- **From right to left in Safari** an arrow key went the wrong way in `slider`, `range-slider` and `radio`. Now it goes to its own side in each browser.
- **A table straight in a `<dialog>` in Safari** had no height, so no row was seen: `work-table`, `pick-rows`, `open-rows`, `own-columns`, `cells-to-edit` and `huge-table`.
- **The place and the focus in Safari:** `side-panel` forgot how far it was scrolled when the window got wider, a table moved when a button in its head got the focus, `cut-words` did not open for a link with the focus, and `list-to-select` and `move-by-hand` lost the focus with its row.
- **`number-field` in Safari:** one less in an empty field begins at the least, as in the other browsers.
- **`button-group` in Safari** says no error in the console at a new size.
- **The example of `tiles` goes to its panel when that is open.** It went there while the panel had no height yet, so on a phone the panel stayed under the edge of the screen. If you copied it, copy its script again.
- **On the site** an example that was ready before its page stayed cut off at its foot.
- **What comes right after a reset of a form stays.** When your script called `reset()` and wrote at once, `combobox` could lose the new words, `upload` had the old file back, and an error that came right after it went away. `multiselect` did not ask your app again, and a step of `form-steps` went back. On a slow machine a person could meet it too.

## [0.5.0] - 2026-12-28

### Added

- **`error-page`,** what a person sees when a page does not open: not found, no right to see it, or a fault. It says what happened and the way on, and a button tries again without a new load. `rcl` draws it; the other looks do not yet.
- **`used-space`,** how much of a place is full: "8 of 10 GB". It says when it is nearly full, full or over the limit, to the eye and to a screen reader. A small one goes into a table. `rcl` draws it; the other looks do not yet.
- **`pick-in-levels`,** one thing that stands under others, such as a street in a town in a country. On a desktop the levels stand side by side; on a phone there is one at a time, with a way back. A level can come from your server when it is opened. `rcl` draws it; the other looks do not yet.
- **`product-menu`,** a button in the head of an app that opens the other products of your firm. The ones that a person seldom needs come after a press. `rcl` draws it; the other looks do not yet.
- **`button-group`,** two or three buttons that answer one question. While one works the others wait, so nobody approves and declines the same thing. With no room in one line all of them stand under each other. `rcl` draws it; the other looks do not yet.
- **`time-field`,** a time that a person types or takes with one press. The box shows the times that your app offers, with the taken ones struck out, and it follows min, max and step of the input. The times are written in 12 or 24 hours, by the language of the browser. `rcl` draws it; the other looks do not yet.
- **`commands`,** a list of all commands and pages behind one key. Ctrl K opens it from anywhere, on a Mac the command key with K, and a button does it for a finger. A few letters find, Enter runs, and the focus is back where it was before the command runs. Your app can add answers of its own server. `rcl` draws it; the other looks do not yet.
- **`tour`,** small boxes that show a new person round. Each stands beside its thing, which stays clear while the rest of the page is under a veil. All of it goes by key, and at the end the focus and the page are where they were. A step about something that this screen does not show is left out. `rcl` draws it; the other looks do not yet.

### Changed

- **The site is one grid:** the menu is a field of its own at the left edge, and each component and each group in it opens and closes with a press, and stays so on the next page. The search is a field at the top of each page: it finds from the first letter, and "/" goes to it. The row "Search" in the menu is gone.

### Fixed

- **`message-to-close` and `app-message`:** when other words come into a message while it tries again, its button is free at once, and does not wait for the old answer.
- **`date-range`:** when a person opens the calendar again at once, the focus is on the day that they picked last. When it closes, the focus stays where the person puts it.
- **The picture of `toast` in `academy`** stays in its box when the box is high.

### Breaks

- Only if your app writes other words into the title or the text of a `message-to-close` or an `app-message` while its button works, such as "Sending 1 of 2": the button is free at once, a second press calls your app again, and the message stays when the first try ends well. Show how far it is outside these two, or let your app take no second press.
- Nothing else breaks since 0.4.0. To update: `python3 take.py --tag ui-v0.5.0 --into lib`.

## [0.4.0] - 2026-12-28

### Added

- **`menu`,** a few actions behind one button: the arrows, a first letter, an item that is off, one with a tick, a line between groups, and one level below. `rcl` draws it; the other looks do not yet.
- **`popover`,** a small box that hangs on its button while the page stays in use. It finds its place: under, over or beside the button, and never outside the window. `rcl` draws it; the other looks do not yet.
- **`tooltip`,** a few words about a control, for the mouse and for the keyboard. `rcl` draws it; the other looks do not yet.
- **`toolbar`,** tools in one row, with one stop of the Tab key. What does not fit goes into a menu at its end, and comes back when there is room. `rcl` draws it; the other looks do not yet.
- **`form`,** many fields in groups, in one column or two. A wrong form is not sent: a list at the top says what is missing or wrong, has the focus, and each line leads to its field. `rcl` draws it; the other looks do not yet.
- **`combobox`,** search and pick: letters make a list of some hundred answers shorter, one is picked, and its value goes out with the form. Your app can find the answers itself, also slowly. `rcl` draws it; the other looks do not yet.
- **`tag`,** a short word about a thing, with a cross when a person can take it away. The focus goes on to the next one. `rcl` draws it; the other looks do not yet.
- **`multiselect`,** pick many: as `combobox`, but the list stays open and each answer gets a tick. The field says how many, two buttons pick all that is in view or none, and the form has one entry for each value. `rcl` draws it; the other looks do not yet.
- **`top-bar`,** the head of an app: its name, its pages, a search and some tools in one row that stays. What has no room folds into its own button, and the button says which page is the current one. `rcl` draws it; the other looks do not yet.
- **`side-nav`,** the main menu at the side of an app: in full, as a rail of pictures, or over the page on a phone. A closed group says that the current page is in it. `rcl` draws it; the other looks do not yet.
- **`breadcrumbs`,** where a page stands and the way back up, in one line. With no room the steps in the middle fold into one button. `rcl` draws it; the other looks do not yet.
- **`right-click`,** the menu of a thing at the mouse, with the right button, by key, or under a finger that holds. It is the menu that a button in the thing opens, and your app hears which thing it was. `rcl` draws it; the other looks do not yet.
- **`field-extras`,** a field with a unit beside what one types, or a button that shows the password. `rcl` draws it; the other looks do not yet.
- **`number-field`,** a number that a person types, or changes with minus and plus. It stays between its least and its most, and goes with the form like any number input. `rcl` draws it; the other looks do not yet.
- **`switch-field`,** a setting in a form that is on or off, and is saved with the rest. For one that acts at once there is `switch`. `rcl` draws it; the other looks do not yet.
- **`tag-field`,** the things that a person picked as tags in the field itself, each with a cross. All of it works by key. `rcl` draws it; the other looks do not yet.
- **`date-range`,** a first and a last day: two native date fields, and one calendar where two presses pick both. A last day before the first stops the form. The names of the months and days and the first day of the week come from your app. `rcl` draws it; the other looks do not yet.
- **`range-slider`,** a least and a most on one line. The two thumbs do not cross, each has a name, and both values go with the form. `rcl` draws it; the other looks do not yet.
- **`edit-in-place`,** a value that a person reads, and changes with one press. Enter, a button and leaving the field save it, and Escape gives the old value back. What was typed stays until your app has written it. `rcl` draws it; the other looks do not yet.
- **`upload`,** a place where files are picked or dropped, with a row for each one: how far it is, that it is there, or why not. All of it works by key, and a file that failed can be tried again. Your app sends the files, or the form does. `rcl` draws it; the other looks do not yet.
- **`page-head`,** the top of a page: the way back up, its name, how the thing stands, and what one can do with it. On a phone all actions but the first go behind one button. `rcl` draws it; the other looks do not yet.
- **`form-steps`,** a long form in steps. It checks a step before the next one comes, keeps each answer when a person goes back, and shows the step again in which something is wrong. Your app hears one submit with all answers. `rcl` draws it; the other looks do not yet.
- **`small-question`,** a small box beside the button that was pressed: "Delete invoice 1042?". One box serves all things of a list, the focus is on the button that changes nothing, and it says when the work takes time or fails. `rcl` draws it; the other looks do not yet.
- **`open-rows`,** rows of a table that show more below them. An arrow before the name opens the row, one button opens all, and what is below can come late. A sort takes both along, and it works with ticks and with a menu in the row. `rcl` draws it; the other looks do not yet.
- **`own-columns`,** a table whose columns a person makes wider, moves or takes away, by drag, by press or by key. Your app hears how the columns stand and can put them back at the next visit. `rcl` draws it; the other looks do not yet.
- **`cells-to-edit`,** a table in which one types as in a sheet. The arrows go from cell to cell, Enter saves and goes on, Escape gives the old value back. A person types on while your app saves, and what could not be saved stays in its cell. `rcl` draws it; the other looks do not yet.
- **`huge-table`,** a table for thousands of rows, with no pages. Only the rows that one sees are in the page, and your app draws them. The ticks, the focus and the place stay, the arrows go through all of the list, and a screen reader hears how many rows there are. `rcl` draws it; the other looks do not yet.
- **`list-to-select`,** a list beside what it is about: one row is chosen, by press or by key. The arrows go past a row and choose nothing, and a letter leads to a name. `rcl` draws it; the other looks do not yet.
- **`move-by-hand`,** a list that a person puts in order: by dragging a handle, by a press on two buttons, or with the arrows. Each move is said to a screen reader, Escape puts the row back, and your app hears the new order one time. `rcl` draws it; the other looks do not yet.
- **`person`,** a small picture of a person or a firm, with the name beside it. With no picture, or one that does not load, the letters of the name stand there. Some of them can stand in a row, with a button that opens the list of all. `rcl` draws it; the other looks do not yet.
- **`message-to-close`,** a message in the page with a cross, and a button that tries again on the spot. When it goes, the focus goes on to the next thing. `rcl` draws it; the other looks do not yet.
- **`app-message`,** one strip over the whole app: "No network". It comes by itself when the network goes, and says when it is back. One message at a time, the worst one first. `rcl` draws it; the other looks do not yet.
- **`cut-words`,** a long text that stops after some lines, with a button that shows the rest. The button is there only when something is cut. The name of a file can be cut in the middle, so its end stays. `rcl` draws it; the other looks do not yet.
- **`several-notes`,** short notes that something is done, one over the other, each with its own Undo. A new one takes the place of none, and one with an Undo stays until a person uses it or closes it. When there are many the older ones fold under a button. F8 goes to them and back. `rcl` draws it; the other looks do not yet.
- **`grey-forms`,** the shape of what comes, in grey, until the data is there. It has the size of the real thing, so nothing on the page jumps, and it stands only where nothing stood before. `rcl` draws it; the other looks do not yet.
- **`count`,** how many are new on a button or a link: "99+" to see, the whole number to hear, and nothing at 0. It can be a point with no number. `rcl` draws it; the other looks do not yet.
- **`tree`,** a list with levels: folders in folders. A person opens a branch and chooses one thing, by finger, by mouse, with the arrows and with the first letters of its name. Your app can bring what is in a branch when it opens. `rcl` draws it; the other looks do not yet.
- **`two-panes`,** two parts of a page with a bar between them that a person moves, also by key. A press closes the first one and brings it back. On a phone the two stand under each other. `rcl` draws it; the other looks do not yet.
- **`choice` goes out with a form** when it holds a hidden textarea with a name. This works in all looks. A choice without one sends nothing, as before.
- Repaired: in a `work-table` that was scrolled, a press on a head no longer moves the rows up.
- Repaired: a `combobox` in a shadow root no longer throws an error when its form is reset.
- **`work-table`,** `table` for up to 500 rows that a person works with. It says when the rows are on their way, did not come, or are none. One menu serves all rows, a second column can stay at its side, and one button shows long words whole. `rcl` draws it; the other looks do not yet.
- **`table-bar`,** what stands over a table: the search, the tools, how many rows there are, and each filter that is on with a cross. One button takes them all away, and your app hears it one time. It has a place for the actions of ticked rows, so nothing moves when they come. `rcl` draws it; the other looks do not yet.
- **`record-facts`,** all that is known of one customer or one order, in as many columns as have room. What is not there says so in words. `rcl` draws it; the other looks do not yet.
- **`nothing-here`,** words in the place of a thing that is not there, with one step to do. `rcl` draws it; the other looks do not yet.
- **`pick-rows`,** `work-table` with ticks: one row, some with Shift, all on the page, or the whole list. What is ticked stays when the rows are sorted or another page comes. `rcl` draws it; the other looks do not yet.
- **`act-on-many`,** one line that says how many are ticked, also aloud, with what can be done with all of them. It is there with none ticked too, so nothing moves. `rcl` draws it; the other looks do not yet.
- **`large-number`,** one number that matters, large, with its name and how it changed. More is not always better: your page says which way is bad, and the sign shows it with no colour too. `rcl` draws it; the other looks do not yet.
- **`history`,** what happened to one thing, in the order of time: who did what, and when. A button brings the earlier ones, and the focus goes to the first that came. `rcl` draws it; the other looks do not yet.
- **`state`,** how a thing stands in one or two words: open, late, done. Six kinds, each with a sign of its own form, so it is told with no colour. `rcl` draws it; the other looks do not yet.
- **`help-button`,** a small sign beside a name that opens a few words about it on a click, for a finger too. They stay until a person closes them or goes on. `rcl` draws it; the other looks do not yet.
- **`split-button`,** one main action, and an arrow beside it with the other ways to do the same thing. While the main action is busy the arrow is off. `rcl` draws it; the other looks do not yet.
- **`many-tabs`,** `tabs` that are more than the row has room for. The rest is in a menu at the end of the row, and the chosen tab always stands in it. `rcl` draws it; the other looks do not yet.
- **`pagination`,** the pages of a long list: one on, one back, the numbers, a field for a page that is far, and how many rows a page has. It works when nobody knows how many pages there are. `rcl` draws it; the other looks do not yet.
- **`dialog`,** a box in the middle that stops the page until a person answers or closes it. Its name and its buttons stay in view while a long text scrolls. As a question (`role="alertdialog"`) it begins at the button that changes nothing, and a click beside it does not answer it. Two can stand over each other. `rcl` draws it; the other looks do not yet.
- **`side-panel`,** more about one thing beside the page, which stays in use. A list opens it with each of its rows, and where there is no room it lies over the page. `rcl` draws it; the other looks do not yet.
- **`progress`,** how far a longer job is, with the native bar. A screen reader hears the start and the end, and no step between. `rcl` draws it; the other looks do not yet.
- **`waiting`,** a sign and a line of words while your app works and nobody knows how long. It shows after a second, and its end is always said. `rcl` draws it; the other looks do not yet.
- **A dense size, for a mouse:** `data-size="dense"` on the page or on a box, and the controls in it are lower. With no such word nothing changes. `rcl` draws it; the other looks show the size for a finger.
- **`lib/undrawn.json`** says which look does not draw which part yet. The board, the documentation and the check of a look name it too, and `take.py --look` says it when you take such a part.
- **An AI builds from one address:** each component has the sentence to copy, with its name.

### Changed

- **The site has a home and one menu:** Get started, Components, Themes, Build with AI and Changelog. On a phone the key at the top opens it, on a wide screen it stands at the side, and the bar at the bottom is gone. The pages say "component" and "theme"; the names in the code (`data-part`, `partchange`, `--look`) and the addresses stay, so you have nothing to do.
- **How far a part is:** `status.state` in a guide is now `done`, `update` or `progress`, and no longer `trial` or `stable`. If a program of yours reads it, change the words. `lib/states.json` says what each one means, and which parts are planned. The documentation shows it in the menu, in the list and on each page.
- **The pages of the documentation** begin with the part itself, then say how to install it, why and how to use it, and end with the looks.
- **`sheet`:** when what opened it is gone and another sheet lies under it, the focus goes into that one. `sheet.js` has a few functions more, for the two new parts. Your markup and your code stay as they are.
- **The letters of the look `rcl` are larger and stronger:** none under 14 px, and none under 18 px is thin, in the dense size too. If you took this look, take it again and look at your own rules: some parts are a little higher or wider.
- The check of a look (`front-check.mjs`) opens a look that has rules for `[data-size="dense"]` a second time in that size: there a target has 24 by 24 px or more, as WCAG 2.2 asks. For a finger it is 44 by 44 px, as before.

### Fixed

- **The danger button of `eightbit`** grows with its words. When they took two lines they lay on the inner frame of the button; now 6 px are clear on each side.

### Breaks

- Only if a button with `data-opens` opens a `<dialog>` that has no `data-part`: it does not open any more. Write `data-part="sheet"` on the `<dialog>`.

## [0.3.0] - 2026-12-26

### Added

- **[Make your kit](docs/make-your-kit.html),** a page of the documentation: take one of the {{looks}} looks, change its colours, corners, lines, spaces and typeface, put effects on it, and download it with the parts that you choose. All of it happens in your browser. With no effect a kit has the rules of the look, one for one.

### Changed

- **The parts are in eight groups by what a person does with them,** in the documentation and in each contract: Actions, Inputs and selection, Navigation, Layout and overlays, Lists and data, Feedback and status, Reading and media, Music. No file moved, and no name of a part changed. The field `group` of a contract has a new value; if a program of yours reads `"group": "form"`, read `"tile": "form"` now.
- The board of all parts in all looks (`ui/gallery/`) has the same eight groups.
- `sphere-swap` gives its balls their places one frame after a new size. In the same call, Safari could report an error of the page.
- The page Install says to get `take.py` of the new version first when you update. The one of 0.1.0 does not bring `front.js` of the look `rstr`.

## [0.2.0] - 2026-12-25

### Added

- **Ten more looks to take,** each in light and dark: `academy`, `esc`, `grv`, `portfolio`, `ram`, `rcl`, `rdr`, `rlx`, `rstr`, `wado`. Each one is the look of a real app of the maintainer. There are {{looks}} looks now, and `starter`.
- **A script for the posters of `rstr`:** `lib/look/front.js`. The markup has one drawing already. With the script each value and each state is printed anew: [Change the look](README.md#change-the-look).
- **The `DESIGN.md`** of each of the ten looks.

### Changed

- `wado` is not the same here as in its app: the emblem and the written name of a style of karate are not in it. A ring with a sun over water is in their place, and the signs for high, middle and low.

## [0.1.0] - 2026-12-25

The first version with a number.

### Added

- **36 standard parts.** To do and to choose: `button`, `link`, `choice`, `switch`, `slider`, `tabs`, `pager`, `disclosure`, `long-press`. For a form: `field`, `checkbox`, `radio`, `select`, `search`, `danger`. To say something: `alert`, `toast`, `sheet`. For lists and facts: `row`, `card`, `table`, `grouped-list`, `edit-list`, `tick-row`, `tiles`, `gallery`. For reading: `drawer`, `contents`, `reader`, `continue`, `wide`, `copy`, `theme`, `questions`. And `fit` and `hidden-controls`.
- **30 parts that few kits have.** To play: `handpan`, `touch-pad`, `bands`, `dial`, `meter`, `step-grid`, `queued-switch`, `radar`, `bloom`, `strip`. To look at and to walk through: `sphere`, `sphere-swap`, `picked-card`, `thread`, `scenes`, `breath-ring`. To find and to read: `filter-rail`, `facets`, `find-all`, `glossary`, `picture-dictionary`, `trail-reader`, `cited-answer`, `line-in-place`, `language`, `film`. To do things in order: `task-cards`, `role-rows`, `ladder`, `work-steps`.
- **5 looks to take,** each in light and dark: `minimal`, `eightbit`, `fantasy`, `scifi`, `tube`. `starter` is a plain one, to begin a look of your own.
- **A contract and a guide for each part.** The contract is `<part>.json`: elements, states, events, keys, and what the part never does. The guide is `<part>.guide.json`: when to take it, when to take another one, what your page must bring, and its limits.
- **`take.py`** copies the parts that you name, with a look for them, from this folder, from a clone or from a tag. It writes a lock with a sha256 for each file, and `--check` says which file was changed.
- **9 engines,** modules with no drawing: `clock`, `file-out`, `haptics`, `pitch`, `random`, `sound-start`, `stage`, `storage`, `wake-lock`.
- **The documentation:** a page for each part, live in each look, with a way from a need to a part, and the same as Markdown, JSON and `SKILL.md` for a coding agent.
- **Each look as one `DESIGN.md`,** the open format for agents: its colours, sizes and times, and how to use them.
- **A check for a look of your own,** with a recipe: `ui/front-check.mjs` finds words with too little contrast, a state that looks like another one, a target that is too small, and more, and it makes a page with a picture of each fault.

### Known limits

- No person has tested a part with a screen reader. For most parts a machine tests the names, roles and states: [ACCESS.md](ACCESS.md) says for which.
- Not tested: Firefox, a real phone, Safari itself. The tests run in Chromium, and for the parts and looks also in WebKit, on which Safari is built.
- `choice` and `switch` send nothing with a form. In a form take `radio` or `checkbox`.
- A look is drawn for the number of things in its demo. A fourth tab breaks the row of three.
- There are no types for TypeScript.

### Breaks

- Only if you copied parts from [apcanario/toolkit](https://github.com/apcanario/toolkit) before there was a version: `noThrow` is in `strokes.js` and not in `core.js`. Write `import { noThrow } from './strokes.js'`, and take `strokes`. `entry` is in `entry.js`, which comes with `field` and `select`. Take all your parts again in one call, so that they are of one version.
