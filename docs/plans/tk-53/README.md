# TK-53: the checks hold their times

The aim: `ui` at most 15 minutes, `front` at most 12, each of the four parts of `board` at most 15, on a machine of normal speed.

## What was over after TK-43

The first run of main with TK-43 is that of `a0520151`. There were two when this row began, and no third one came while it was made.

| job | budget | 52582658227 (`a0520151`) | 52587549658 (`6ef7e2b4`) |
|---|---|---|---|
| `ui` | 15 | 18.4 | 15.9 |
| `front` | 12 | 11.2 | 9.8 |
| `board` 1 / 2 / 3 / 4 | 15 | 18.7 / 14.6 / 16.6 / 14.7 | 14.1 / 16.4 / 14.0 / 14.1 |
| the machine of `ui`, by the fixed work of the swap tests (1.00 is normal) | | 1.32 to 1.44 | 1.01 to 1.09 |

So `front` is not over, and nothing changed in it. `ui` and `board` were over, on the normal machine too.

**How fast a machine is:** `ui` says it itself. The jobs `board` and `front` do not. For those: the middle of how much longer the same tests took than in run 52587549658, and for `front` its step, whose work is the same.

## Why

| | Cause | One would see | Seen |
|---|---|---|---|
| A | The tests ask too much: the processors are full | 4 of 4 busy, and a third worker makes each test slower | no: 1.6 to 2.4 of 4 busy with two workers |
| B | A test waits for frames, so two workers leave the machine idle | with a third worker the same work ends sooner | **yes**: six tests of the board 37.7 s with 2, 26.5 with 3, 27.4 with 4; 77, 77 and 80 s of processor |
| C | The parts are cut badly | one part much longer than the others | in part: 16.4 beside 14.0 |

The step of the planted faults in `ui` is another matter: it has 4 workers with several tabs each, and its machine is full. There only less work, or another machine, helps.

## What changed, and the cause of each cut

| Change | Cause of the time | What sees it now |
|---|---|---|
| `board` runs three tests at a time and not two (`workers` in `ui/playwright.config.ts`). Not in WebKit, which draws with the processor | Playwright takes half of the processors, and one of these tests keeps about one busy | the same tests, all of them |
| Each second planted fault of the parts of a desktop app goes from `ui` to `board` (`plantDesk` in `ui/tests/front-check/desk.ts`) | 414 of the 478 planted faults of `ui` are of these parts, and each new component brings some | the same faults, each one time. `touched.test.mjs` asks that both halves are called |
| One documentation site for all workers of a run (`ui/tests/docs-site.ts`) | each worker built its own, about 10 s of a processor; it was in the backlog since TK-51 | the same tests, on the same site |
| The parts of `board` are cut by new times (`ui/tests/times.json`), from run 52592982975 | the old times were those of two workers | |

**Nothing sees less.** With the rule "hit size" made blind in `front-check.mjs`, all 37 faults that plant a target that is too small are red, in both halves.

The times of part 1 in that run are divided by 1.45: its machine was that much slower (its tests took 1.7 to 2.1 times as long, those of the other parts 1.0 to 1.4). With the raw times it would get too few tests.

## What was looked at and not cut

The row asks to cut the tests that open the whole board. TK-43 gave the few tiles to each test that does not ask a tile. Of those that are left:

- **"no cell moves while the looks change in one page"** (`board.spec.ts`) measures each control after each change of look, and that is half of its time: 27 of 53 s here. `swap-layout.spec.ts` measures the same controls at the same widths, but on a page that was opened in its look. A control that is wrong only after a change would be seen by nobody. Not cut.
- **"reduced motion: no slide, no spring"** (`swap.spec.ts`) presses each control of each tile in each look: 54 s here, 37 with the few tiles. The front check looks for motion too. It found a planted slide in `many-tabs` and in `open-rows`; for one in `tree` and one in `switch-field` it said nothing. So it does not stand in for the test. Not cut.
- The same test opens the one file with 15 looks for each look. The files of one look would do, with every tile and every press. It is a test of the change of look, on which TK-49 works, so it stands in the backlog.

These tests still grow with each component.

## The runs of this branch

RUNS

## Six machines for `board`

Not done: it is a change of `.github/workflows/ci.yml` and needs a yes of Pedro. The four parts have about 46 minutes of tests together, with three at a time. Six parts would have about 8 minutes each and one more for the set-up: 9 in the place of 13. It costs two machines more in each run, about 2 minutes of set-up. The whole run would not be shorter by as much: `ui` and `units (template)` take 12 to 14.
