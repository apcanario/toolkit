# The front check

Is a look complete, correct, and not a copy of another one? No person checks 15 looks, 22 parts and 2 modes by eye. How to make a look: `docs/pages/make-a-look.md`.

```
node ui/front-check.mjs <folder> --all                 # a look from outside, anywhere on the disk: all rules, and <name>-check.html with a picture of each fault
python3 ui/front-check-live.py <folder>                # <name>-live.html: all parts live, to press
node ui/front-check.mjs ui/fronts/<name>...            # exit 0: no fault, 1: faults, 2: it could not run
node ui/front-check.mjs ui/fronts/rdr --part tabs,row  # while you draw: two parts, some seconds; the tiles of the form too: --part text-field
node ui/front-check.mjs ui/fronts/* --json
node ui/front-check.mjs ui/fronts/rstr --seed 51       # a look that throws by chance: another throw than the usual 0C4F-2A19
cd ui && npx playwright test front-check               # the check itself: a planted fault for each rule
```

Needs Node 22, Python 3.11, and the Chromium of Playwright, or `VERIFY_CHROMIUM=<path>`.

A line is: look, part, mode, state, rule, element, reason. Your look is also compared with the looks beside it in the same folder.

**What runs when.**

| | a look of this repo | a folder from outside | any folder with `--all` |
|---|---|---|---|
| the 12 parts of the board and the 12 beside it, the files, `alike` with the looks beside it | yes | yes | yes |
| `right to left`, `long words`, `licence`, `token`, `dropped` | yes | no: `design/` calls it so | yes |
| the instruments | no: `tests/lib-*.spec.ts` hold them | no | yes |
| the looks of this repo beside it, `tint` | they are beside it | no | yes |
| WebKit, the page of pictures | no | no | yes |

**It reads a page that stands still.** After a new size of the window each reading waits two frames when a script of the page hears of the window, so media queries, panels and boxes have their place (`STANDS` in `front-check.mjs`). And the page does not hear of a new size that is none: Chromium says one now and then while it takes a picture. A new rule needs no wait of its own for either.

On GitHub the job `front` checks three of the four looks that the base draws; the other looks are checked in three shares (`APART` and `--apart --share` in `front-check.mjs`): esc in the job `design` (`verify/tests/looks.spec.ts`), and the rest in `units (gate ...)` (`gate/test_looks.py`) and `units (design)` (`design/test_looks_design.py`). The faults planted in the parts of a desktop app (`tests/front-check/desk.ts`) run in two halves, each second line of the list: one in the job `ui`, one in `tests/planted.spec.ts`, whose six parts run in three `units` jobs and in the job `design` (`ui/test_planted.py`, `gate/test_planted_gate.py`, `template/test_planted_template.py`, `verify/tests/looks.spec.ts`). What the check asks of one component stands in `ui/each/<name>.json`, and more of it in `<name>.check.mjs` and `<name>.page.js` beside it (`ui/lib/README.md`, "A new component"); the older ones have a line in the lists of `front-check.mjs` and `front-check-page.js`. A pull request looks at the parts that it reaches (`touched.mjs`), and main at all of them.

`--part` takes the name of an instrument too. `--page <file>` writes the page without `--all`.

| Rule | It fails when | How it is measured |
|---|---|---|
| `state` | a state of the contract looks as at rest; a hidden thing shows; an open sheet has no backdrop | under 12 pixels of the control change |
| `contrast` | words under 4.5:1, or 3:1 from 24 px (18.7 px bold); a drawing in a button with no words, the mark of a switch or a summary, a slider, or the edge of a field under 3:1 | pixels: the ink of the words against what is behind them, at the worst tenth of the line, so a gradient, a picture and an opacity count |
| `focus` | no mark, or less than 64 pixels of it at 3:1; **the frame cuts through a word**: a line of 8 pixels or more stands in the letters, of the control itself or beside it | pixels, also on the chosen one. For the cut: the page with no words, with the focus and without it. A ground behind the whole word is no cut. The day, month or year of a date that has the focus gets a ground of the browser: it is not judged. Also not judged: a word that the edge of a scrolled box cuts, and the space beside a word |
| `press` | a press moves another target, changes its size by more than 1 px, hides it or shows it. Its own button may move | the boxes of all other controls of the tile, before and while it is held, also on the chosen one |
| `picture` | more than three pictures of a look say nothing; a picture is in a control; a drawing looks like a control and is none | below, "Pictures" |
| `order` | High stands left of Low, back is right of next, a button stands over the main one, a slider rises to the left | the middles of the controls at five widths (a sheet and a note at two), against the line `order` of the contract; for a slider two taps |
| `hit size` | a control under 44 by 44 px; inside `data-size="dense"` under 24 by 24 px | its box, or a larger place to tap that a pseudo element or a label gives |
| `undrawn` | a line of `lib/undrawn.json` names what the look draws, or what no contract has | the markup, the CSS, the states |
| `mode` | light and dark are the same picture | pixels of the tile, and of the open sheet or note |
| `motion` | with reduced motion something moves: all but opacity, colours and shadows | the transitions and animations that the browser starts in each state |
| `fit` | words are cut or lie on each other, a control leaves its tile, a long sheet does not scroll, a note covers `--foot`, the field moves when its error shows | boxes at screens of 320, 360, 390, 1000 and 1920 px, in the tiles of the board |
| `mark size` | the mark of a checkbox or a radio is not 24 to 28 px | its box |
| `missing` | a file, a part, or an element of a part is not there, `components.css` is empty, or nobody sees the words of the part | the markup against `lib/parts/<part>.html`; the last one not for a folder from outside without `--all` |
| `markup words` | the markup has words of its own | |
| `root selector`, `import`, `k- name`, `network` | `:root`, `html`, `body`; `@import` or a file outside the folder; a name of the old kit; a request | the files, and each request of the page |
| `state write` | `front.js` writes ARIA, `value`, `hidden`, `open`, the focus | its text, and what changes when it starts |
| `alike` | more than 80 % of the styles of a part are those of another look | box, border, radius, shadow, font, spacing, display of each element of the contract. Colour does not count, nor what the browser gives to both |
| `tint` | 60 % or more of the parts have the drawing of one look of this repo | as `alike`, but the face and what follows from it (width, height, line, spacing) do not count. `tint_of = "<look>"` in `app.toml` says that it is meant |
| `right to left` | with `dir="rtl"` a word or a control stays at its side, words are cut that were not, "page before" points the wrong way, or a slider fills from the other end than the finger | boxes, and pixels of the arrow and of the fill. A picture beside the words may stay |
| `long words` | words that are 40 % longer are cut or lie on each other | as `fit`, at 360 and 1000 px |
| `licence` | a face has no licence beside it; a reserved name has no note where the file is from (a file in `fonts/` with the name and a line `From <address>`); a font file that nothing uses | the files |
| `dropped` | the browser does not know a selector, so it leaves the whole rule out | each selector of `components.css` |
| `json` | `design/tokens.json`, `roles.json` or `app.toml` cannot be read | |
| `token` | `hex` and the three numbers of a colour differ: only the numbers count; a colour is written as something else than `#rrggbb`; `roles.json` names a token that is not there | the files |
| `contract`, `library style` | the check does not know a state of `lib/parts/*.json`; `lib.css` has a look | |

**The instruments.** The model is the part with the layout of the library and with no look, so the rules hold for a look that nobody knows.

| Rule | It fails when |
|---|---|
| `place` | something is more than 2 % of the tile (or 8 px) from its place in the bare part, or of another size, also from right to left; or a target moves under a finger |
| `hit size` | something lies over a target and takes the finger |
| `quiet` | one hit changes more than 1 % of the tile far from its field, or a hand more than 20 % (touch pad 12 %, harmony pad 50 %) |
| `state` | one does not see the finger, the value, or "off"; two states differ in colour alone: on, off, now, waiting, the first of a beat |
| `contrast` | as for a part: at rest, on, now, waiting, and under a finger |
| `focus`, `mode`, `fit`, `missing`, `markup words`, `root selector`, `state write` | as for a part |
| `motion` | it does not come to rest 4 s after the hand; with less motion something goes from place to place |
| `library name` | the look gives a value to a custom property that the library writes for this instrument (`--size`, `--at`) |
| `colour` | a colour in the CSS that is no token (`#…`, `rgb()`, `hsl()`), but for black and white |

An instrument that a look does not draw is a note and no fault.

**WebKit.** One run by day. A fault that Chromium has too is told one time; the others begin with "in WebKit". Not looked at there: hover and pressed, less motion, and the exact contrast of words (only words that nobody can read). What it found first, in WebKitGTK 2.52: a rule like `.box:has(.error:not([hidden])) .hint` does not follow the change there, so the hint and the error lie on each other. `.box:has(> .error:not([hidden])) .hint` and `.hint:has(+ .error:not([hidden]))` do. With no WebKit on the machine the check says so and goes on. `docs/plans/ds-4/webkitgtk.mjs` runs it in the WebKit of Ubuntu.

**The parts beside the board** (`ui/lib/README.md`): tick-row, edit-list, tiles, gallery and so on, the forms `slider-ticks` and `halo`, and the instruments bands and breath-ring. A look from outside can leave one out, and then it is not looked at. Their tiles are 288 to 595 px wide. The list and the heights: `BESIDE` in `front-check.mjs`. scenes is a canvas and is not here. The sheet of the gallery is that of the look, and `sheet` judges it; the squares in it are measured in `tests/lib-shop.spec.ts`.

**The reading parts** (drawer, reader, contents, continue, wide, copy, theme, questions) are beside the board too, and are drawn in `reader.css`. The drawer and the open list of a reader are looked at closed and open, as a sheet is, and the drawer also where it stands in the page. What the rules ask of them more, all under `state`: a wide frame has a mark at the side with more, and none at the other; the theme button shows one of its two signs; the drawer has a scrim. It does not see: that the page behind the open drawer stays, and that a bar covers the text under it.

**The parts of a form** (select, checkbox, radio, link, danger, search, alert, table) stand in a tile over the whole width of a phone, and are drawn in `components.css` or in `plain.css` beside it. What the rules above ask of them more:
- `state`: on, off and some of them are three pictures in grey. The four signs of an alert have four forms. The act of a danger has another edge, corner or shadow than the way back. A link in a text has a line under it, one that leaves the site has a sign, and there is a rule for `:visited`: a browser does not say if it is drawn, so the check looks at `[data-visited]`.
- `fit`: the act of a danger stands 12 px or more after the way back. In a table the head and the first column stay when the box scrolls, no row shows through them, and numbers stand at the right.
- `hit size`: the words of a checkbox count as its place, and a link in a text has the height of its line.
- It does not see the open list of a select: that is the browser's.

**What opens beside its button** (menu, popover, tooltip) is drawn by the base (`lib/draw/`), and is looked at closed and open. The menu has the states off, on (a tick) and "level below open". The place is the library's: `tests/lib-hang.spec.ts` holds it, in the middle, at each edge, in a box that scrolls and over a dialog.

**The toolbar and the long form** are drawn by the base (`lib/draw/`) too. The toolbar is looked at in tiles of 288 to 595 px, so with a menu for the rest and without; its places are read after the library has put away what does not fit. The form is looked at as it opens, and a second time after an empty one is sent, in a higher tile: the list of errors, a line that is repaired, the errors at the fields, dense, from right to left and with longer words.

**The tag, and search and pick** are drawn by the base (`lib/draw/`) too. The field is looked at closed and open: an answer that is marked, picked, off; then the two lines under the list, while it waits and with none found. What lies in an open popover is cut by nothing that stands round it in the markup.

**Pick many, and the bar at the top** are drawn there too. The bar is looked at three times: folded in the tile of a phone, with the box of its pages open, and in 760 px, where all of it must stand in the row. The link to the content is looked at while it has the focus: at all other times the library hides it.

**Progress and waiting** are drawn by the base (`lib/draw/`) too. Each is looked at at work and at both ends: its words are there, a good end of `waiting` is not seen, and with no colour the bar at work, the one with no known end and the one that failed are three different pictures.

**State** is drawn there too. Each of its six kinds has a sign that one sees (3:1), and no two signs have one form when the colour is out of the picture. In the narrowest column no word breaks into letters.

**Right click and a field with extras** are drawn there too. The button in each thing is in sight and has its size, and the one whose menu is open looks another way. A unit has the contrast of a text and does not lie on the value, and the button of a password that is seen looks another way.

**From, to, and a slider with two ends** are drawn there too. The calendar is opened, and a day is looked at as the first one, the last one, both, one in between, today, and off. The place of a day of another month is hidden by the library, so nobody asks to see it. Of the slider each thumb is looked at with the focus, held, off and at its end, and a finger at the right end must give more than one at the left.

**A tree** is measured at its lines and at the arrow of each branch, and what is in a closed branch is not asked for. **The bar between two panes** is a target too; dense, it is asked for its width and not for its height.

**The head of a page, and the form in steps** are measured two times, as the bar at the top is: in the tile, where the actions and the steps are folded, and where they have room.

**Edit in place, and upload** are drawn there too. Of two values one is closed and one is open, and each stays so while it is looked at. Of the upload the place is looked at with the focus, with a file over it, wrong and off, and three files stand under it: there, on its way and failed. The name of a file in the line of its row is for the ear, so nobody asks to see it.

**Tags in a field** are drawn there too: the field with two tags, with none, wrong and off, and each cross. The number and the line of what is gone are for the ear, so nobody asks to see them.

**Number and switch in a form** are drawn there too. The minus and the plus are pressed, and the one that has nowhere to go looks another way; a number that is wrong, off or read only does too. The switch is looked at on, off, wrong and disabled, and on differs from off with the colour out of the picture.

**Large number and history** are drawn there too. The five ways of a trend and the three marks of an event are looked at as the signs of a state are: one sees each of them, and no two have one form with no colour. An event that takes the focus shows it, and the words for events that did not come are there.

**A person, and words that are cut** are drawn there too. The face of nobody is told from that of somebody with no colour, and the letters are read also in the large size. A text is looked at cut (it has as many lines as were asked for, and one sees its button) and open, where each word must be whole.

**Several notes, and grey forms** are drawn there too. The opener of the notes is pressed four times, so three stand there and one is folded; then all of them are open, over the foot of the page and in the screen. The newest is told from the one under it with no colour, though both say the same. Of the grey forms each block and each line is seen on its ground, a good end shows none of them, and a bad end has its words.

**A message to close, and a strip over the app** are drawn there too. Each of the four kinds has a sign, one sees it, and no two have one form with no colour. The strip shows one message at a time, so it is looked at in each kind. After a try that did not work its other words are seen and fit, and with nothing to say nothing is there.

**A button group, and a time** are drawn there too. One button of the group is made busy, and one must see that each of the others waits. The time is looked at chosen, taken, wrong, empty and off, closed and with its box open.

**A table in levels, and filter rules** are drawn there too, by the base in each theme with a `theme.css`. In the table one row is looked at open, on its way and not come, and its first cell under a hand and pressed. The rules are looked at with three, with none, and with a test that asks for no value. They are higher than a phone, so the window of the check is as high as they are: what is under its edge is in no picture.

**Comments, and a large picture** are drawn there too, by the base. The comments are looked at with none, with a field for an answer and for a change, on their way and failed, and with one that goes, that did not go, that is gone and that is new. The large picture is opened, and looked at a step nearer: there the four buttons can be pressed, and the piece in the map needs 3:1. Then turned, on its way and not come.

**A machine mark, and old notes** are drawn there too, by the base in each theme with a `theme.css`. Both are looked at closed and open. A new note must be told from one that was seen with no colour, and with no notes the words that say so must be there.

**Picture row** is drawn there too, by the base in each theme with a `theme.css`. It is looked at at its beginning, and with a button at its end. The piece of its line that is in view must have 3:1. Its words that are heard and not seen are left out.

**QR code** is drawn there too, by the base in each theme with a `theme.css`. It is looked at with its code, while it waits, when it is too old, when a phone has read it, and with a text that is too long. In each mode the squares must be dark on light with 7:1.

**File preview, and what is new in upload** are drawn there too. Of the four files two have a picture, one has none and one is broken; then all of them are on their way, with none and broken, and no two of these look alike with no colour. The upload is looked at two times more: with a button that saves in a row and one for all, and with one file that fills the place, where the air at its three free sides is measured, and a file over it.

**Doors, and compare** are drawn there too, by the base in each theme with a `theme.css`. Of the doors each strip is a target, and what is in a closed one is not asked for. Compare is looked at at rest, with the line held and off, with all of one state, and nearer, where four more buttons stand; the line must be seen on both pictures.

**Page strip** is drawn there too. A page that is ticked and one in the hand differ from the others with no colour, and the line that says where they go must have 3:1. **Signature** is looked at with both ways: the paper to draw on, and then the field with typed words.

**Stage** is drawn there too. It is looked at two steps nearer: there each of its buttons can be pressed. The two lines that say which piece one sees must have 3:1 against the room they stand in, and what lies on the stage is not asked for: it is of the app.

**Handles** is drawn there too, a box on a stage. Its line, a handle and the disc that turns it are looked at on a work that is all dark and on one that is all light, each beside the same place with none: 3:1 on both. What lies on the stage is cut by it on purpose, and is not asked for. The buttons of the stage and of the numbers are looked at in each state in their own tiles; here it is their size, their room and their words. That a handle has 44 px at each size of the work is asked in `lib-handles.spec.ts`.

**Undo** is drawn there too, with two steps left and one that went back: so both buttons can be pressed, and the line says what went.

**Plan** is drawn by the base in each theme with a `theme.css`. Four pieces of work get the same days, one done, one late, one that waits and one that is a point in time: each bar must have 3:1, and be told from the three others with no colour. Then it is looked at with one in the hand, where its buttons are measured too, with its list open, and with no work at all.

**Chart** is drawn there too, by the base in each theme with a `theme.css`. It gets four lines: each must have 3:1, and be told from the three others with no colour. The same is asked of its four bars and its four points. Points get a scale along the foot too, and its words are read. A foot that is not 0 must look like another one than 0. Then it is looked at with its table open, with new numbers on their way, after a try that failed, and with no number at all.

**At name, and a foot bar** are drawn there too, by the base in each theme with a `theme.css`. At name is looked at closed and open, with a name marked, while the names are on their way, and with none found. In the foot bar the open place must be told from the others with no colour.

**Month, and date** are drawn there too, by the base in each theme with a `theme.css`. In both the picked day, today and a day that is not free must each be told from the others. A date is looked at closed and open. In a place of 358 px a day has 44 px; in a narrower one it has a seventh of the room, and only its height is held to 44.

**A text editor** is drawn there too, by the base in each theme with a `theme.css`. It is looked at closed and with the box for a link open, with a wrong address, and after a paste whose picture was left out.

**Any colour, and stars** are drawn there too, by the base in each theme with a `theme.css`. Any colour is looked at closed and open, with no colour beside white, and with a code that is none. In the stars a full one must be told from an empty one with no colour, both where one gives them and in a score. A star that is full because a later one is chosen is not looked at alone.

**A floating button, and two lists** are drawn there too, by the base. The button is looked at closed, with its menu, and small: then it is a square with its sign, and never less than a finger needs. The two lists are looked at with ticks, with nothing in one of them, with a search that finds nothing, and with one that went over just now, which must be told with no colour.

**A list of commands, and a tour** are drawn there too. The list is opened: a command is looked at marked and not marked, and must be told with no colour; then with answers on their way, with none and with some found. The tour is looked at from its second step on: the thing that it speaks of must look as before, and the line round it needs 3:1.

**An error page, and a used space** are drawn there too. The page is looked at in each of its three kinds: each has a sign, and no two have one form with no colour. After a try that did not work its other words are seen. A used space is looked at large and small, always at the same number: good, nearly full, full, over the limit and not known each look different with no colour, and what is used has 3:1 against what is left. The name and the line of a small one are heard and not seen, as the contract says, so the check does not look for them on the picture.

**A pick in levels, and a product menu** are drawn there too. The levels are looked at side by side and as one alone, with an open branch, the chosen end, a branch that holds it, one that is on its way and one that did not come. The products are looked at with the one of now, and with all of them.

**The dense size.** A look with a rule for `[data-size="dense"]` is opened a second time in it, in each part whose contract has the state `dense`: a control is lower than for a finger (`state`), a target has 24 by 24 px (`hit size`: the least of WCAG 2.2, 2.5.8), words fit and have their contrast, and the mark of the focus is there and in no word. The rule for a finger stays as it was: 44 by 44 px.

**Not drawn yet.** `lib/undrawn.json`, and `undrawn` in `each/<name>.json`, says, for each look of this repo, which part, which state of a part, or which state of all parts (`*.dense`) it does not draw yet. The run names them in a note. What a look of this repo lacks and the list does not have is a fault, also for a part beside the board; what it draws and the list still has is one too. `test_undrawn.py` holds that the list only gets shorter. A look from outside is on no list, and can leave these out.

**Same on purpose.** A state that a look does not draw has a line in `app.toml`. The key is part and state, or part and `mode`. A focus mark cannot be left out. A line that nothing needs is a fault.

```toml
[same_on_purpose]
"field.read only" = "the app has no field that is read only"
"card.mode" = "the hues of the slots are the same in both modes"
```

**Pictures.** Each drawing of a look is taken away one time, and what is gone from the screen is the drawing. A drawing is an `<i>` or an `<svg>` that holds nothing of the library, or a file in a background. What is larger than 52 px one way and higher than 8 px is a picture; what is smaller is a mark. What stands 6 px apart or less is one picture. What a person hardly sees (under 1.25:1, and nearly the same colour) is the ground. It is measured in the tile of a phone in both modes, in the tile of a screen of 1920 px in the first mode, and in the open sheet and the open note.

- **It says something** when a value or a state changes 3 % of it, or 400 pixels: each tab, item and switch, the ends of a slider, a step of a pager, an open row, a wrong value, the note of a toast. The hover, the focus and the press do not count. **Three pictures of a look can say nothing.** Those in an open sheet and in a note count too.
- **In a control** stand a word and a mark. A switch, a tab and a summary can be a picture when it shows their state. In the items of a choice a picture can say low, mid and high: that place is one of the three. A solid drawing as large as its control is the control itself, and one that goes all round it and leaves its middle free is its frame.
- **It looks like a control** when it stands free and is a box of 24 to 96 px with a soft shadow or with an edge all round (a thin ring with nothing in it is no box); a disc or a ring of 40 to 96 px beside a slider; or three equal discs of more than 24 px (one disc in each row of a list is the mark of its row).
- **It does not see**, and a person looks at it: a picture that a look paints with gradients or with `::before` and `::after` (that is the place of a ground: paper, a grid, the empty flaps of a board); a flat patch of colour with no edge that looks like a key; if what a picture says is true, or if words beside it only push it to another place; a mark that is smaller than 24 px; the pictures of the instruments.

**Rulings.**
- What is off (disabled, a pager at its end) has no contrast rule, as in WCAG. What is busy is not off: its words stay at 4.5:1.
- The edge of a button with words has no rule, as in WCAG 1.4.11: the words say what it is. A field, a switch, a slider and a button with no words have one.
- A state is judged as on a phone: `:active` with no hover beside it.

**The group "Form"** of the switchboard (a normal field in each state, and the second, quiet, busy and disabled button) is judged as four tiles more: `text-field`, `typed-fields`, `fixed-fields`, `form-buttons`. It is no part and has no contract; its bare markup is `ui/gallery/board_form.html`. A look that has one of the four has all; a look that is not on the board can be without them.

**Known faults.** `ui/front-known.json` holds the faults that were there on the day that a rule came, so CI stops new ones. A line that is repaired fails until it is out of the list. The pictures of rstr, fantasy and scifi wait for the new drawing of these looks (rows G, H and I of `docs/plans/ds-0/review.html`). A run says nothing about a line whose part it did not look at. `right to left` and `long words` have one line for each part. A look from outside begins with no list.

**It does not see:** Firefox; a pressed control that looks like the chosen one, and a wrong value that looks like "on"; a colour by its name (`crimson`); a focus line that a shadow covers; words that left their plate; a rule with a wrong value; if a look is good; if an icon that means a direction turns, but for the pager; if opening is smooth; if "chosen" differs in more than its colour; a card or a row that holds a control; what `front.js` writes later through words that it builds.
