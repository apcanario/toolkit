# TK-53: the checks hold their times

The aim: `ui` at most 15 minutes, `front` at most 12, each of the four parts of `board` at most 15, on a machine of normal speed.

## What was over after TK-43

The first run of main with TK-43 is that of `a0520151`. The third one came while this row was made, and has AR-22.1 in it.

| job | budget | 52582658227 (`a0520151`) | 52587549658 (`6ef7e2b4`) | 52595103996 (`c85b3923`) |
|---|---|---|---|---|
| `ui` | 15 | 18.4 | 15.9 | 18.7 |
| `front` | 12 | 11.2 | 9.8 | 15.2 |
| `board` 1 / 2 / 3 / 4 | 15 | 18.7 / 14.6 / 16.6 / 14.7 | 14.1 / 16.4 / 14.0 / 14.1 | 18.6 / 16.4 / 12.7 / 16.3 |
| the machine of `ui`: how much slower than normal | | 1.32 to 1.44 | 1.01 to 1.09 | 1.28 to 1.38 |

`ui` and `board` were over on the normal machine too. `front` was over in one run; the same work took 9.5 minutes in the run after it (52596840120, with AR-22.1).

**How fast a machine is:** `ui` says it itself, by the fixed work of the swap tests. `board` and `front` do not say it.

## Why

| | Cause | One would see | Seen |
|---|---|---|---|
| A | The machine of `board` stands idle: two tests at a time on four processors | a third test at a time, and the same tests end sooner | here yes: 37.7 and 26.5 s. **On GitHub hardly:** see below |
| B | The parts are cut badly | one part much longer than the others, on machines of one speed | in part: 16.4 beside 14.0 |
| C | Work is done two times, or on the machine that is full while another one is free | a look that is opened more than one time; jobs that end after 3 and 5 minutes | **yes** |

**The third test at a time was tried in two runs and taken back** (52592982975, 52596840120). Four processors of GitHub are two cores. The tests that wait for a clock ended sooner: part 4 took 738 s, and 931 with two. Those that use the processor got as much slower as there were more of them: 1.6 to 2.3 times. The check of `esc` took 4.3 of its 5 minutes. Two tests ran into their limit in the second run: one that takes 11 to 15 s else took more than 30, and a page of `eightbit` got no more frames (the fault of TK-31, which main has too).

## What changed, and the cause of each cut

| Change | Cause of the time | What sees it now |
|---|---|---|
| The check of 12 looks and of two pieces of `esc` is one run, `node ui/front-check.mjs --apart`. It was 14 tests | each of the 14 opened all looks after it again, only to be compared: up to 78 visits to a look, for 13 looks | the same run: each look one time, `esc` one time more for its pieces, and all 78 pairs. Two looks with the same drawing, planted: found, in both parts that were asked |
| That run goes from `board` to the job `units (design)` (`design/test_looks.py`) | it was about 15 of the 110 minutes of tests in `board`, and that job ended after 5 | the same check |
| All planted faults that ran in `board` go to the job `design` (`verify/tests/front-check.spec.ts`), and with them each second one of the parts of a desktop app from `ui` (`plantDesk` in `ui/tests/front-check/desk.ts`) | 414 of the 478 planted faults of `ui` are of these parts, each new component brings some, and that job ended after 3 minutes | the same faults, each one time. `touched.test.mjs` asks that both halves are called |
| One documentation site for all workers of a run (`ui/tests/docs-site.ts`) | each worker built its own, about 10 s of a processor; in the backlog since TK-51 | the same tests, on the same site |
| The parts of `board` are cut by the times of three runs of main (52582658227, 52587549658, 52595103996) and one of the pull request of AR-22.1 (52588323503), for each file the one in the middle (`ui/times.mjs --write <run> <run> ...`) | one run is one machine for each part, and the machines differ by 1.5 times | |

**Nothing sees less.** The list of all tests of main and of this branch is the same, but for the 14 that are one run now. With the rule "hit size" made blind in `front-check.mjs`, all 37 faults that plant a target that is too small are red, in both halves.

## What was looked at and not cut

The row asks to cut the tests that open the whole board. TK-43 gave the few tiles to each test that does not ask a tile. Of those that are left:

- **"no cell moves while the looks change in one page"** (`board.spec.ts`) measures each control after each change of look, and that is half of its time: 27 of 53 s here. `swap-layout.spec.ts` measures the same controls at the same widths, but on a page that was opened in its look. A control that is wrong only after a change would be seen by nobody. Not cut.
- **"reduced motion: no slide, no spring"** (`swap.spec.ts`) presses each control of each tile in each look: 54 s here, 37 with the few tiles. The front check looks for motion too. It found a planted slide in `many-tabs` and in `open-rows`; for one in `tree` and one in `switch-field` it said nothing. So it does not stand in for the test. Not cut.
- The same test opens the one file with 15 looks for each look. The files of one look would do, with every tile and every press. It is a test of the change of look, on which TK-49 works, so it stands in the backlog.
- **The pictures of the front check** are two thirds of its time. A piece of the window costs the browser three times the work of all of it, so all of it was taken and the piece cut out in Node: a fifth more work, for the larger picture must be packed and read. Taken back.

These tests still grow with each component.

## The runs of this branch

They stand in the pull request (#210), with the speed of the machine beside each.

## Six machines for `board`

Not done: it is a change of `.github/workflows/ci.yml` and needs a yes of Pedro. Each part would have a third less of tests and the same minute of set-up: about 9 minutes in the place of 13. It costs the set-up of two machines more in each run, about 2 minutes. The whole run would hardly be shorter: `units (ui drift release)` took 11 to 25 minutes in the runs of this day, and is often the longest job of all. It has no budget, and no row looked at it.
