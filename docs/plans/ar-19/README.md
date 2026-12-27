# AR-19: five small faults

| | Fault | Cause | Repair | Shown by |
|---|---|---|---|---|
| 1 | eightbit: the words of the danger button lie on its inner frame | `padding: 0 10px` in `ui/concepts/eightbit/plain.css`; the border and the frame take 8 px of each side, and two lines of 16 px fill the rest of 48 px | `padding: 10px` | `1-danger.jpg`, `ui/tests/board-eightbit.spec.ts` |
| 2 | rcl leads to the case of another app | `case = "brain"` in `ui/fronts/rcl/app.toml` | `case = "rcl"` | `ui/test_rcl.py` |
| 3 | The token sheet stands beside the margin of the page | the sheet has a margin of its own, `clamp(16px, 3.2vw, 40px)` | `--sx-margin`, given by the page; without it the margin of before | `3-margin.jpg`, `tokens/showcase.test.mjs` |
| 4 | `ar-18/phone.jpg` cuts a column and some buttons | the script cut fixed boxes out of the page | the clip is measured, and the script stops when something is cut | `4-phone.jpg`, `../ar-18/phone.jpg` |
| 5 | The demo page: the search field starts 46 px after the edge | the demo page, not the library: `max-width: 320px` with an automatic margin before it, also on a line of its own | no `max-width` up to 600 px | `5-search.jpg`, `ui/tests/lib-hang.spec.ts` |

**Who reads `case`:** no code in this repo. `board_build.read()` gives the whole `app.toml` to a site that calls it, as `.looks["rcl"].app`; the portfolio makes its link from it. `design/lock.py` copies the file and changes the name alone. `ui/product/looks.json` changes the `line` of the same file and not this value.

The pictures: `node docs/plans/ar-19/pictures.mjs <folder with the files of before>`.
