# AR-21: what the base holds, and what it does not

29 December 2026, after the last part (AR-21.8). To press: [app.html](app.html), one app and 14 themes. The pictures: `phone-8.jpg`, `middle-8.jpg`, `desktop-8.jpg`, `themes-8.jpg`.

**The answer.** The same app runs for ten clients with ten themes, and no line of it changes. That is true for an app made of the components of the base. It is not yet true for one that also uses tabs, a table alone, a slider, a sheet or an instrument: those wait for AR-22.

**Tried:** `ui/example/`, a list of invoices with 20 components and 16 rows. `ui/tests/lib-example.spec.ts` does the same work in each theme: search, filter, sort, tick, page, open, delete and take back, and a form that is wrong and then right. By day and by night, at 390, 1024 and 1440 px; the list also in the dense size at the three. It looks for words under 4.5 to 1, targets that are too small, a page that goes out at the side, and a loud button that does not answer a hand. `take.py --look <theme>` changes files in `lib/look/` and the lock alone, compared byte by byte.

## What the base holds

- **90 components:** their markup, their layout, a default drawing and each state, light and dark, large and dense, right to left, forced colours.
- **163 names.** A theme gives those that it wants. The ten themes from values alone give 25 to 44, in 0.8 to 1.8 kB, with no rule for any component. `ui/test_base.py` lets no rule in.

## What a theme still draws by hand

| Theme | Names | Rules of its own | kB |
|---|---|---|---|
| rcl | 47 | 70 | 14.7 |
| esc | 63 | 45 | 11.8 |
| portfolio | 51 | 37 | 9.3 |
| grv | 58 | 105 | 31.5 |
| the ten | 25 to 44 | 0 | 0.8 to 1.8 |

- **Character costs rules.** The light on the glass of esc, the dark window of grv, the orange of portfolio on what is on: no name says these.
- **The components shared with the old board** have a drawing by hand in each look, and another markup in each: AR-22. In the ten, `field`, `select`, `search`, `checkbox` and `radio` are such ones too when an app takes them alone. In a form, and in the bar over a table, they come from the base.
- **`rstr`** stays out. It prints by chance.

## Why not Carbon or Material?

- **For:** a theme here changes the typeface, the lines, the corners, the sizes, the ground of a control and the form of a sign, not only colours. A theme can go on and draw over any element with CSS, and still leaves the page as it is. No framework, no build step: plain files that an app owns.
- **Against:** those two were tested by many people with screen readers and on real devices, and have years of use. This has not. If ten clients want ten colours of one look, they are the safer choice.
- **The honest number:** values alone give another colour, face and size, and not another idea. The front check compares two looks without their colours, and calls more than 80 % one look. Four components in the ten themes, 180 comparisons: the middle is 38 % to 66 %, and nine are at or over the limit, the highest `top-bar` of minimal and scifi with 88 %. So the ten are ten themes of one kit. A client who must look like nobody else needs rules of its own, as the four have.

## What this part found, and repaired

- **A loud button that is nearly black, or has the colour of what is pressed, did not answer a hand or a press.** In the four themes nobody saw it, for each draws that itself. Seven faults in six of the ten themes, by the front check in a copy. Now a line comes under its words, thicker as it is pressed (`--a-band`), in `button` and in the save key of `edit-in-place`. The test asks for it at both. The four have it at 0, so nothing in them changed.
- **The search in the bar over a table had letters of 17 px in each theme.** It has a name now, `--a-size-search`.

## What is not proved

- **The ten are not on the board, and the front check does not hold them.** It takes 13.5 minutes for four looks, of 30. A run in a copy, with `dialog`, `pagination`, `record-facts` and `top-bar`, found these, still open:
  - `record-facts`: a title beside its button does not wrap. In rlx it goes 33 px out at each width; in minimal and eightbit at 320 px.
  - `top-bar`: the name of the page is cut at 320 px in academy, rdr and wado. In eightbit it has no room at all in a tile of the board.
- **The other 61 components in the ten themes** were not looked at one by one. They have the names, and nobody saw them.
- **Eight drawings of the base write a size of letters themselves,** as 19 px in `top-bar`. A face that needs large letters, as that of rlx, is small there.
- **Words over a gradient** are not measured by the test of the app (esc, and a few in the other three). The front check measures them on the board.
- **A client who begins with nothing.** The ten had tokens already. How long a stranger needs for a theme was not measured.
- **No real Safari, Firefox or phone, and no screen reader.** WebKit runs the test in the nightly run.
