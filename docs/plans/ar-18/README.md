# AR-18: the parts of a desktop app

The plan and the order: `docs/plans/ar-17/`. This folder has what each slice decided. Slice 1 (AR-18.1): dense size, "not drawn yet", hanging box, tooltip, menu, in rcl alone.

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
- **rcl draws 28 px** for a dense row; the check asks 24. No letter is under 12.5 px, which is the rule of that look.

## Left out, with its reason

- An item that is one of some (a radio in a menu), a key written beside an item, a beak on the box: no case asks for them yet.
- The toolbar: another slice.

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
