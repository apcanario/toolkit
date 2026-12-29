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
