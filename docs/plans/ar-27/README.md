# AR-27: menus, spacing and long texts in 14 themes

Pedro, 29 December, on the 14 themes: "Be mindful of the menus and spacing between items to avoid overflowing texts, use of hamburgers in mobile, etc."

## What was there
Measured on the example app (`ui/example/`) by the check of this row, before any change: 316 kinds of fault.
- At 390 px the bar had the button "Menu" and the places beside it, or a second menu "Office: Sales".
- 0 px between the places of the bar, the rows of a menu, the pages of a table and the two keys of a dialog; 1 px between the ticks of two rows; 2 px between tools.
- The column "For what" was cut with three dots at each width, in all 14.

## Decisions
| Decision | What lost, and why |
|---|---|
| On a phone one button of three lines. The menu holds the pages, and the places of the bar in a group "Office" that folds | Moving the element from the bar into the menu: the library never moves a node, and an app made with a framework would lose it |
| So a place stands two times in the markup, in the bar (`data-menu="<id>"`) and in the menu (`data-over`), and one of the two is there at a time | One time, in the menu alone: on a computer the bar would be empty |
| One name for the space, `--a-press-gap`: 8 px, 4 px dense. The bar, the side menu, menus, tools, pages, the ticks and buttons of rows, the foot of `dialog`, `side-panel` and `small-question` read it | An exception for rows of one list that are 44 px high: the row asks for 8 px between any two things to press |
| A column of long words takes the free room and wraps. With the button `whole` it is cut until one presses it, as before | Three dots and a tooltip: a finger has no tooltip |
| On a phone the column is as wide as the room between the names and the buttons, so a line is read at once. With words 40 percent longer the names take more room, and a person moves the table to the side | A wider column with fewer lines: half of each line would be under the buttons |
| A bar of 332 px or less has no space between its things; a window of 340 px or less has none beside the tools for many, and 2 px between tools | 8 px there: the name of the page would be cut. The row begins at 390 px |

## The check
`ui/tests/fit.ts`, asked by `ui/tests/lib-room-for-words.spec.ts`: 14 themes, 390, 1024 and 1440 px, as it is and with words 40 percent longer; the page, the menu, the menu of a row, the panel, the dialog, a row that is ticked. It finds a text that is cut, one over its box, one over its neighbour (the letters, and not the room that a font keeps round them) and two things to press with less than 8 px between them. Four faults are planted.

The check does not look at the dense size, at the 74 components one by one, or at `rstr`, which the base does not draw.

## A test that was red on GitHub alone
"A state that the theme draws is seen with forced colours" named `month: td, aria-selected` in grv and `menu: item, aria-checked` in rcl. The pictures of GitHub show the cause: the letters of one of the two pictures are smoothed in colour (for an LCD screen), and those of the other in grey. The place and the sharpness are the same.
- **The day:** the attribute on `td` draws nothing. The edges of the colour in its number counted as 44 px that change, so the check wanted to see them with forced colours too.
- **The tick:** it is drawn, about 58 px. The letters beside it changed their kind of pixel at the same time, and took it down to 13 px; the limit is 20.
- **Made again here:** a font setting with LCD letters and the whole Chromium give the same fault in rcl, at the same place (12 px). With `--disable-lcd-text` it is gone. The day in grv was not red here: its cause is read from the pictures of GitHub.
- **A second fault, from that flag:** a menu that scrolls got a layer of its own, and with four themes at once its picture was empty at times (`menu-bar` in grv, 0 px): 4 of 17 pictures, and 0 of 9 without the flag. `--disable-prefer-compositing-to-lcd-text` leaves the menu in the page: 0 of 18.
- **Repaired in the measure:** `launch` in `ui/forced.mjs` starts Chromium with grey letters, for the test and for the command. No limit is another one, and nothing is left out. `ui/tests/board-eightbit.spec.ts` sets the first flag since before.

## Pictures
Before at the left, after at the right: `phone-1.jpg`, `phone-2.jpg`, `1024.jpg`, `1440.jpg`. The open menu: `menu.jpg`.
