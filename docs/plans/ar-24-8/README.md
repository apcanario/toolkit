# AR-24.8: the eleven other themes get the one markup and the base

AR-21 and AR-22 moved rcl, esc, portfolio and grv. This row is for the eleven others.

## What was left, measured

`table.py` asks the board, theme by component (142: standard ones, the tiles of a form, those of a desktop app, instruments). `table.md` has each cell; it is made again after each move.

| Theme | Drawn by the base | By hand | Missing |
|---|---|---|---|
| esc, grv, portfolio, rcl | 142 | 0 | 0 |
| each of the eleven, before | 0 | 53 | 89 |
| academy, fantasy, tube, now | 142 | 0 | 0 |
| ram, wado, rdr, rlx, minimal, scifi, eightbit, rstr, still | 0 | 53 | 89 |

An app that takes one of the ten with a `values.css` had all components from the base before this row (`take.py`). What was by hand or missing is the board, the front check, the documentation and "Make your kit". `rstr` has no `values.css`: an app gets no component of the base in it.

## The parts

| Part | Themes | Size |
|---|---|---|
| **1, this one** | academy, fantasy, tube | done |
| 2 | scifi, eightbit, minimal | M. They have values. The tests that name them: `git grep -nw scifi ui/tests` |
| 3 | wado, rdr, rlx | M. They have values and more tests of their own |
| 4 | ram | M. The tests use it as the theme that draws by hand (`ui/test_board.py`, `ui/test_undrawn.py`), so another one must take that place, or those questions go |
| 5 | rstr | L. It has no `values.css`, and its `front.js` throws posters into the markup by hand. Then `by_hand` of `take.py` and the name `values.css` can go |

## How a theme moves

1. `python3 ui/gallery/board_build.py --one-file`, and keep `ui/gallery/out/switchboard.html` as the picture before.
2. `python3 docs/plans/ar-24-8/move.py <theme>`. `values.css` becomes `theme.css`, the name that all readers know. The markup and the sheets go; the instruments and the old `components.css` stay in `docs/plans/ar-22/by-hand/<theme>/`: `sheet()` of `docs/plans/i1/build.py` gives that sheet to the pages of older plans, and `ui/drawn.py` reads there what each was made after.
3. Its name in `NAMES_ALONE` (`ui/test_base.py`), in the line AR-24.8 of `WENT` (`ui/test_undrawn.py`), and the numbers in `ui/test_learn.py`, `ui/tests/board-form.spec.ts` (`LOOKS.length - 7`) and `ui/tests/board-instruments.spec.ts` (`7 * 29` and `7`). The words "seven themes" in `ui/lib/*/*.guide.json`, `ui/front-check.md` and `ui/front-check.mjs`. The lines of the theme in `ui/front-known.json`, those of instruments too. Tests that ask for its old drawing: `ui/tests/board-tiles.spec.ts`, `ui/tests/lib-install.spec.ts`, `ui/test_make.py`. Its words in `app.toml`, `components.css`, `ui/docs/pages/install.md` and `ui/product/CHANGELOG.md`; then `python3 design/md/make.py`.
4. Its voice, as names and nothing else: the main key (`--a-main-...`), the titles (`--a-size-page`, `--a-size-head`), the label (`--a-case-label`), the thumb and the way of a slider, what is on (`--a-full`). `ui/test_base.py` lets no rule in.
5. `node ui/front-check.mjs ui/<home>/<theme> --known ui/front-known.json`: no fault. What helped here, in this order:
   - words that do not fit: `--a-size` of 14.5 to 17, `--a-size-head` of 27, `--a-size-page` of 34 to 36, `--a-main-high` of 50 to 52;
   - too near to another theme: a size of the letters that no other theme has, then a corner, then rows as frames (`--a-row-edge`). `--a-unit` with a part of a pixel puts signs of 2 px between two pixels, and they get weak: leave it at 1 where you can;
   - contrast: `--a-weak`, `--a-faint-over`, `--a-field-edge`.
   - `components.css`: `move.py` keeps the rule for `button`. If it has `white-space: nowrap`, take that out: words of every button stay in one line and are cut.
   - the browser: `VERIFY_CHROMIUM=/opt/pw-browsers/chromium_headless_shell`, as on GitHub. Give at least four themes in one command, or "too alike" is not asked against the others. `ui/forced.mjs` and `lib-base.spec.ts` read a commit: commit first.
   A theme with a `theme.css` goes from the shares into the job `front` of GitHub, which has 30 minutes. It took 24 minutes with six themes. Before the next three go in: `left()` in `ui/front-check.mjs` can send some to the shares.
6. The pages of older plans that show it: the tests name the `build.py`.
7. `pictures.mjs`, before beside after.

## What each keeps, and what went

| Theme | It is known by | Went |
|---|---|---|
| academy | warm paper, the red key with its arrow, names in small machine capitals, square signs | the six tones for six subjects, the reliefs (owl, lyre, sun), the figures |
| fantasy | the old book face, the wide ink key, amber for a key that is on, ink for a switch, brass where a hand slides | the relief of the plates, the cut with its light, the arches and the moon |
| tube | thin wire letters, amber glass, the key full of light, what is chosen lit behind its wire | the land in lines, the lines into the depth, the round corners of the glass |

What went was a drawing by hand, and a theme from values has none. A theme that wants one again writes art as rcl does (AR-29).

**One loud colour.** In academy what is on is ink and not red, so the red key stands alone. Before the values were tuned, "Start" and "Repeat" had the same red.
