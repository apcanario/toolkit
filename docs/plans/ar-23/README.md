# AR-23: doors and compare

Step AR-23.1, 2026-12-29. Two components of the base, drawn in rcl, esc, portfolio and grv. To press: `doors-compare.html`, one file: `?look=esc&mode=dark&size=dense&dir=rtl` picks. The pictures: `phone-1.jpg`, `desktop-1.jpg`, `themes-1.jpg`, made by `pictures-1.mjs`.

## What was asked

| Line | What a person does | States |
|---|---|---|
| **Doors** | Panels side by side. One is open, the others stay in view as strips, and a press slides them. The row stays in view, so one knows what is before and after | open, closed with its name in view, side by side, under each other |
| **Compare** | Two states of one thing and a line to slide between them, with the names of both and zoom | line anywhere, all of one, near, moved |

## What was decided

- **Doors are an accordion, and no tabs.** Both patterns are of WAI-ARIA. In tabs the names stand in one list and the panels after it. Here each panel stands beside its own name, so a name is a button in a heading (`accordion`), and the open one says with `aria-disabled` that it cannot be closed. From memory: `www.w3.org` was not asked in this step.
- **What is in a door is as wide as the open door from the beginning.** Then no word breaks anew while it slides, and all doors are as high as the highest one: nothing under them moves.
- **The number of doors decides, and not the width of the window.** The open one needs 220 px (`data-least`). With 44 px for a strip, 2 and 3 doors stand beside each other in 358 px, and 5 lie under each other.
- **The name of the open door lies, those of the strips stand.** Lost: a name that always stands on its side, which costs the open door 44 px and is slow to read.
- **The line is a native range.** The keys, the value and a screen reader are the browser's. The finger, the mouse and a press write that range.
- **One finger is the line's to the side, and the page's up and down.** Also when the picture is nearer: then two fingers or four buttons move it. Lost: one finger that moves a near picture, for in the middle of a page it would hold the scroll.
- **The names are buttons.** A press shows all of that state, the next one brings the line back. So nobody has to drag to an end. They stand over the picture, or the line would run through them.
- **Zoom is one file,** `ui/lib/zoom.js`, taken out of `large-picture`: the sizes, the edge, the point that stays, the wheel, one finger and two. `large-picture` keeps the turn, the wipe, the two taps and the map.
- **Two pictures of different size:** the first gives the shape. The second lies in the middle of the same box, as large as it can be there, and is not stretched. With another form it has empty room at two sides, and one sees that.

# File preview, upload and progress

Step AR-23.2, 2026-12-29. One new component of the base, drawn in rcl, esc, portfolio and grv, and two that grew. To press: `file-upload.html`, one file, with the same words in its address. The pictures: `phone-2.jpg`, `desktop-2.jpg`, `themes-2.jpg`, made by `pictures-2.mjs`.

## What was asked

| Line | What a person does | States |
|---|---|---|
| **File preview** | One file as a tile, with its picture or first page, name and size | with a picture, on its way, with none, broken |
| **Upload** | One file fills the whole place; paste a file; save each one, or all through a function of the app; its progress may stand outside its row | empty, filled, a file over it, saving, failed |
| **Progress** | It gives its share to the look as a number, as `slider` does | known, not known, done |

## What was decided

- **Broken is what cannot be shown, and the word says no more.** A browser cannot draw each kind of picture, and the file can be well. An app that knows that the file itself is broken says so with `data-broken`.
- **No picture and broken differ in their form:** a whole sheet, and one that is torn in two. Lost: one grey box for both.
- **The name comes first in the markup, and the picture stands over it.** So one hears of which file "Cannot be shown" speaks.
- **A picture stands whole in a place of one shape.** Lost: a picture that is cut to the shape of its tile, for a first page without its head is any page.
- **One file fills the place when its row stands in the area.** No new word: the markup says it. The input still lies under it, so a press picks another file and a drop takes its place. The place is as high empty as full.
- **A file that is refused never fills the place:** it would look as if it were taken.
- **All of it is asked for.** `data-paste`, `data-progress`, the two buttons and the preview are new attributes and elements. A page that has none of them has the same picture as before, pixel by pixel.
- **A paste belongs to the one who writes:** in a text field it stays a paste, and what is behind an open dialog takes nothing.
- **Saving is one function that gives a promise.** `saves(part, one, all)`: with `one` alone "Save all" goes one after the other, and one that fails does not stop the others. With `all` they go in one call, as for a zip.
- **The share is `--at` on the component,** the name that `slider` has. With no known end it is `initial`, so a drawing says its own value for that, and one of a slider round it does not come down.

# Stage

Step AR-23.3, 2026-12-29. One new component of the base, drawn in rcl, esc, portfolio and grv. To press: `stage.html`, one file, with the same words in its address. The pictures: `phone-3.jpg`, `desktop-3.jpg`, `themes-3.jpg`, made by `pictures-3.mjs`. How it moves on a slow machine: `frames-3.mjs`.

## What was asked

| Line | What a person does | States |
|---|---|---|
| **Stage** | The place where the work lies: one moves it, and zooms it with two fingers, by button and by key. It is for pages of a PDF, slides, pictures and a poster | all of it in view, near, held, at an edge |

## What was decided

- **One finger moves the work while there is more of it on that side, and else it is the page's.** So there are three ways out: the edge of the work, the button "Whole", and the page beside the place, which is 70 % of the window high and no more. Lost: one finger that is always the page's, as in `compare`. There the picture stands in a text; here the work is what one came for. Lost too: a place that takes each finger.
- **The wheel does the same,** and a turn that began on the page stays the page's. With Ctrl it comes nearer.
- **All of the work is as large as the place,** and that is 100 %. Its size in the file says nothing to a person who looks at it.
- **"Width" is a button of its own,** for a page that one reads. It begins at the top, and stays as wide as the place when a phone is turned.
- **The four ways are always there,** and off when there is nowhere to go. In `compare` they come and go. Under a stage the page would jump each time.
- **Two lines in the frame say which piece one sees.** Lost: the small map of `large-picture`, which lies on the work.
- **How it moves is of the theme:** kind, time and curve are one name, `--stage-glide`. With none it goes there with the time and the curve of the theme. No shadow, fade or bounce is fixed in the library.
- **Zoom is `ui/lib/zoom.js`,** as in `large-picture` and `compare`. The two taps moved there from `large-picture`, so they stand one time too.
- **The app draws the work.** It hears `{zoom, x, y, scale}` when the work rests, and can draw a canvas sharper then. The library opens no PDF. The words of the size come at rest too, 180 ms after the last step of two fingers or of the wheel.
- **What lies on the work cannot be pressed or marked.** A finger on a link would be a press and the begin of a pull at once.

## How a large page moves

A page of 12,000 words, 200 % near, at CPU 6x in Chromium here: `node docs/plans/ar-23/frames-3.mjs`. Three runs with nothing beside them, 2026-12-29.

| Way | Pulled: longest frame, frames over 50 ms | Nearer and further with the wheel |
|---|---|---|
| As `stage.js` writes it | 17 to 50 ms, 0 of about 143 | 50 to 67 ms, 1 of 368 |
| By the names of `zoom.js` on the work | 950 to 2,117 ms, 15 of 52 | 300 to 483 ms, 30 of 43 |
| With no sheet of its own | 133 to 150 ms, 44 of 187 | 167 to 200 ms, 7 of 282 |

- **Written on two elements, by no name.** `large-picture` and `compare` write four names (`--picture-x`) on an img, which has nothing in it. On a page each word hears of them, for each step of a finger.
- **A sheet of its own for the graphics chip,** and the size in it: a pull paints nothing anew. While a hand comes nearer the sheet is made larger as it is, and it is painted sharp when the hand rests.
- **No `:has()` and no rule for all that is in the place.** Each made the browser ask all words again when a hand came down. A test counts the elements. The hand of the mouse that closes went down to each word too: 83 to 100 ms at the begin and at the end of a pull, until it stopped at the work.

# Box with handles

Step AR-23.4, 2026-12-29. One new component of the base, drawn in rcl, esc, portfolio and grv. To press: `handles.html`, one file, with the same words in its address; `&long=1` makes each word 40 percent longer. The pictures: `phone-4.jpg`, `desktop-4.jpg`, `themes-4.jpg`, made by `pictures-4.mjs`.

## What was asked

| Line | What a person does | States |
|---|---|---|
| **Box with handles** | A thing on the stage that one places, moves, sizes and turns. A crop frame is the same component in another use | at rest, on, held, with the focus, a crop frame |

## What was decided

- **It is round a stage, and does not make one.** The part holds a `stage`, the boxes in its place, and the numbers. So the zoom, two fingers and the four ways are there already.
- **The box lies over the work and not in it.** In it the handles would grow with the zoom. The stage tells where the work is, in each frame of a glide too, so a theme can set any glide.
- **The numbers are px of the work and degrees,** as wide as the work says it is. Lost: a share from 0 to 1, which a person cannot read, and px of the screen, which change with the zoom. An app that has points or millimetres does one sum.
- **The four numbers are those of the box with no turn,** and the turn goes round its middle. So a turn changes one number. Lost: the corner as one sees it, which changes two more.
- **A drag gives whole numbers.** Who needs half a px types it.
- **The other side stays where it is** when a side or a corner is pulled, also when the box is turned.
- **It stays in the work.** With `data-free` its middle does, for a picture that goes over the edge of a page.
- **Five fields are the way with no drag.** Each has a minus and a plus, so one press moves by 10 px and turns by 5 degrees. Lost: a button at each handle, 16 of them over the work.
- **The handles are for a hand alone,** and are not said aloud. A box is one stop of the Tab key. Lost: nine stops for each box.
- **Round a small box the handles stand further out,** so that no two lie on each other and one can still take the box between them. Lost: handles that go away, for then a small box cannot be made larger by finger.
- **A side can be taken at each of its points,** so there is something to take when a corner is out of view.
- **The stage leaves half a handle free round the work.** Else a handle at the edge of a page is cut in half, and has 22 px. A stage with no box gives nothing away.
- **A finger on a box that has no way to go is the page's.** A crop frame begins as large as the picture, and would else hold the page.
- **Two lines beside each other, one in the ink and one in the ground of the theme.** One of them is seen on each work, dark or light.
- **Nothing in it moves by itself,** so it has no name for a movement. It goes along with the stage, whose `--stage-glide` a theme can set.
- **Two boxes that lie on each other keep the order of the markup,** and the handles of the one that is on lie over both. Lost: a box that is lifted while it is on, for then one sees another order than the app saves.
- **The app cuts the picture.** The library says where.

# Undo

Step AR-23.6, 2026-12-29. One new component of the base, drawn in rcl, esc, portfolio and grv. To press: `undo.html`, one file, with the same words in its address, and `long=1` for longer words. The pictures: `phone-6.jpg`, `desktop-6.jpg`, `themes-6.jpg`, made by `pictures-6.mjs`.

## What was asked

| Line | What a person does | States |
|---|---|---|
| **Undo** | Steps back and forward for a whole tool, by two buttons and the keys. The app gives the steps, and the component holds their order | a step is there, none is left, on its way, failed |

## What was decided

- **The app gives two functions and a few words for each step.** `did(part, { words, back, forward })`. Lost: a picture of the whole work after each step, which the library would have to understand and to keep.
- **In a field the keys are the browser's, also when no typing is left there.** Lost: the step of the tool when the field has none, for then the fifth press of one key would do another thing than the fourth.
- **Outside a field the browser does not hear the key, also when no step is left.** Chrome takes back the typing in a field that lost the focus. Nobody would see it.
- **A tick, a slider, a list and a field that is only read are no place to type:** there the keys are the step of the tool.
- **A button is always the step of the tool.** A field tells of itself when one leaves it, and that comes before the press. So "Undo" takes back the name that was just typed.
- **The sentence is seen and heard.** A key does something far from the buttons, so everybody has to be told what. Two rows are free for it from the beginning, and nothing under it moves. A sentence of more than two rows is whole, and takes a row more.
- **The same sentence two times goes for 150 ms and comes back,** or a screen reader says it one time for two steps.
- **A button with no step has a broken line and is not `disabled`:** so it keeps the focus of who pressed it last.
- **One step at a time.** While one waits for a server the other presses do nothing. What the app does meanwhile lies over it, and what went back then does not come again.
- **The limit is 100, or `data-most`.** The oldest go, and what they did stays done.
- **Two tools in one page:** `data-of` names the tool, and the keys are of the one that has the focus. Behind an open dialog, and where nobody can see it, the component hears no key.
- **The last step of `edit-list`, `several-notes` and `text-editor` is as it was.** Not one line of their code changed.
- **The arrow has corners,** and its mirror is the way forward. From right to left the two change.
- From memory, for `www.w3.org` was not asked in this step: that a message is said without the focus (WCAG 2.2, 4.1.3).

# Page strip and signature

Step AR-23.5, 2026-12-29. Two new components of the base, drawn in rcl, esc, portfolio and grv. To press: `pages-sign.html`, one file, with the same words in its address, and `pages=200` and `long=1` (each word 40 % longer). The pictures: `phone-5.jpg`, `desktop-5.jpg`, `themes-5.jpg`, made by `pictures-5.mjs`. The time with 200 pages: `frames-5.mjs`.

## What was asked

| Line | What a person does | States |
|---|---|---|
| **Page strip** | Small pages in a grid, to tick, move, turn, delete. It is made for 200 pages, and what is ticked goes together | ticked, in the hand, between two, turned, deleted, no page left |
| **Signature** | They draw it or type it, and clear it. The app gets it as a picture; the part keeps and sends nothing itself | empty, drawn, typed, a stroke on its way, off |

## What was decided

- **Nothing moves until it is put down.** A line between two pages says where they go. Lost: pages that step aside, as the rows of `move-by-hand` do. In a grid each step moves whole rows, and three pages that go together leave three holes.
- **A finger takes a page by its grip, the mouse takes it anywhere.** The rest of a page is for the scroll and for the tick. Lost: a long press, which nobody sees.
- **What goes together comes together,** also when others stood between them: the drag, the arrows and the place that one types do the same.
- **A place to type.** From page 180 to 3 is one number, and not 177 presses.
- **The way back is in the part.** A delete is one press, so its way back must be one too. A deleted page is `hidden` and stays in the markup until the app takes it out.
- **One line says what is ticked and what was done,** to the eye and to the ear. Lost: words for a screen reader alone.
- **A page stands in a square,** so it has the same room when it is turned.
- **Two ways to sign, kept apart.** Lost: a field under the paper, where the first letter takes a drawing away.
- **The strokes are one path in an svg,** on a paper of 600 by 300 units. It has the ink of the theme by day and by night, and is the same on a phone and on a large screen. Lost: a canvas, which has to be drawn again for each change of look and of width.
- **The picture is black on nothing,** also when the page is dark, for it goes on paper.
- **The letters of a typed name are those of the device,** `--a-hand`. A face of the library would be one look for all themes. A theme or an app sets `--signature-face`.
- **A no of the app that comes late takes back its own step,** and what was done since then stays. Lost: the whole state of before, which took accepted steps away too.
- **The field for the place and the two ways to sign are of no form** (`form=""`): a tool must not stop a form, and must not go out with it.

## 200 pages, measured

At CPU 6x in Chromium here, a window of 1200 by 900 px: `node docs/plans/ar-23/frames-5.mjs`, one run with nothing beside it, 2026-12-29. The time from the press until the next frame is painted.

| Act | rcl | esc |
|---|---|---|
| One page from place 3 to 200 | 205 ms | 227 ms |
| Back again | 180 ms | 194 ms |
| All ticked | 123 ms | 162 ms |
| All turned | 240 ms | 250 ms |
| One tick | 92 ms | 98 ms |
| One deleted | 181 ms | 183 ms |
| Dragged for 170 frames, and scrolled by 720 px: the longest frame, and how many over 50 ms | 117 ms, 1 | 117 ms, 1 |

- **Only what moves leaves the page.** One page that goes from one end to the other is one element that is taken out and put in; a test counts it.
- **Where the pages stand is read one time,** when they are taken up: that is the one long frame. Then a step of the hand changes one or two elements.
- The pictures here are small drawings. Real ones cost more; `loading="lazy"` brings them when they are near.

# How doors, compare and file preview move

Step AR-23.9, 2026-12-29. The three parts of AR-23.1 and AR-23.2 were read for movement.

| Part | What moves | Name | With no value |
|---|---|---|---|
| `doors` | the width of a door, or its height under each other; the air in it, and when what is in it goes | `--doors-slide` | twice `--a-fast`, 400 ms at the most, with `--a-ease` |
| `compare` | the pictures, for a step of the zoom or of the four ways | `--compare-glide` | `--a-fast` with `--a-ease` |
| `file-preview` | the picture, when it comes | `--preview-come`, `--preview-from-ink`, `--preview-from-size` | nothing |

- **One name for kind, time and curve,** as `--stage-glide` and `--strip-turn` have it. Lost: three names for each part, for then a theme could not move two things in two ways.
- **The doors and what is in them have one name,** with another second value each. So the base is as it was, and a theme writes one value.
- **A theme has to say where a picture comes from,** or there is nothing to move: a fade begins at an opacity, and growing at a size. The base says "whole" for both.
- **A picture moves only when it comes.** When it goes nobody sees it. In the first try it went slowly out of sight, and one that came soon after had 50 of its 600 ms.
- **A sharp ring is no shadow.** The focus on the grip of `compare` and the press on a tile stay as they are.
