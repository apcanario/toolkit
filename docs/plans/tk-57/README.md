# TK-57: the two jobs of `design` doubled, and what each component adds

The budgets: `front` 12 minutes, `units (design)` and each part of `board` 15. `design` has none; it had doubled.

## It was one merge, and no growth

The seconds of the jobs in the last runs of main (logs of GitHub). **Fixed work** is one step in `units (design)`, "the words of each control": it measures the words of three invented looks (`design/words.mjs`). No merge of this table changed `design/words.mjs`, `design/directions.py`, `design/parts.mjs` or the three looks, and the step does not run the front check. So it says how fast the machine was. 151 s is 1.00.

| merge | fixed work | machine | `units (design)` | of it 13 looks | the same on a normal machine | `design` | of it `verify/` | `front` | `board 2/4` |
|---|---|---|---|---|---|---|---|---|---|
| TR-6 `a0520151` | 155 | 1.03 | 395 | - | - | 159 | 53 | 669 | 872 |
| TK-52 `6ef7e2b4` | 151 | 1.00 | 397 | - | - | 189 | 62 | 587 | 987 |
| AR-22.1 `c85b3923` | 154 | 1.02 | 374 | - | - | 154 | 52 | 914 | 979 |
| AR-23.9 `72716d19` | 148 | 0.98 | 387 | - | - | 163 | 53 | 601 | 866 |
| AR-24 `5bf43c30` | 195 | 1.29 | 451 | - | - | 192 | 62 | 615 | 1105 |
| **TK-53 `0725cab3`** | 188 | 1.25 | 952 | 514 | 413 | 384 | 262 | 768 | 779 |
| TK-49 `7a190698` | 190 | 1.26 | 938 | 506 | 402 | 465 | 337 | 908 | 808 |
| AM-9 `39b248fc` | 123 | 0.81 | 704 | 388 | 476 | 395 | 292 | 630 | 749 |
| TK-54 `314652be` | 132 | 0.87 | 696 | 364 | 416 | 363 | 274 | 610 | 684 |
| TK-55 `d01edb73` | 151 | 1.00 | 782 | 411 | 411 | 370 | 257 | 776 | 925 |
| AR-24.1 `f57221d6` | 193 | 1.28 | 941 | 505 | 395 | 494 | 365 | 852 | 901 |

- **TK-53 (#210) added all of it:** the front check of 13 looks to `units (design)`, and 322 planted faults to `design`. They had room, and it was used up in one go.
- **The five merges after it added nothing that can be seen.** On a normal machine the 13 looks take 413 s in TK-53, and 402, 476, 416, 411 and 395 s after it. What looks like growth, 11.6 to 15.7 minutes, is the machine: they differ by 1.6 times.
- **But both would grow from now on.** Before TK-53 nothing in them asked how many components there are. The 13 looks and the planted faults ask that.

The speed of `front` and `board` is not known: each job has a machine of its own.

## The three possible causes

| | Cause | One would see | Seen |
|---|---|---|---|
| A | Each merge adds some tests | the time, divided by the machine, rises from merge to merge | no |
| B | The machines got slower | the fixed work takes longer | in part: 0.81 to 1.29, up and down |
| C | One merge moved work in | a step at one merge, and flat before and after | **yes, TK-53** |

## Why the front check takes its time

`front`, the 13 looks and the planted faults are all the same check. Three thoughts about it were tried here, with three looks and ten parts, and the same faults each time:

- **One thread of Node is full, and the processors wait.** False. The first count said that a third of the machine was used; it had left out the processes that the browser starts. With them it is 3.7 of 4 processors. A thread for each processor gained nothing.
- **It waits for the next frame of a screen.** True for one tab: without the limit of 60 frames a second it took 27 s and not 50. With eight or twelve tabs others work in that time, and it took as long as before or longer.
- **It does work that nobody needs.** Yes: twelve browsers for twelve tabs, and a stack that is read for each call to the browser. One browser for each processor and no such stack: two looks and ten parts took 25.2 s before and 21.3 after it. Three looks and 22 parts, main and this branch in turns, took 73 and 71 s before, and 64 and 65 after it: **10 %**.

## What changed

| Change | Why |
|---|---|
| The check opens one browser for each processor, and its tabs share them | about 10 % less time here, with the same faults |
| The 13 looks go from `units (design)` to the job `units (gate ...)` (`gate/test_looks.py`) | it ended after 5 minutes, and what is in it does not grow with the components |
| `esc` is checked in one go there. `front` had a third of it | `front` has 786 full visits to a part in the place of 876, and nobody cuts a look in pieces now |
| The 322 planted faults go from `design` to `units (ui drift release)` (`ui/tests/planted.spec.ts`, `ui/test_planted.py`) | TK-54 took that job from 17 to 6 minutes |
| The four parts of `board` are cut again, by five runs of main (`ui/tests/times.json`) | they took 13.2 to 15.1 minutes in one run |

**No line of `.github` changed, and no limit.**

## Two components more

`python3 docs/plans/tk-57/two_components.py` puts two components more into a copy of the repo: the QR code under two other names, with its contract, markup, script, drawing, and five planted faults each.

| step, on one machine, one after the other | as it is | two components more |
|---|---|---|
| `design`: the tests of `verify/` | 28 tests, 39 s | 28 tests, 40 s |
| `design`: the three looks of tern | 63 s | 64 s |
| `units (design)`: the tests of Python | 246 s | 249 s |
| both jobs, all steps | 350 s | 355 s |
| on main before this row, in `design`: tests | 350 | 360 |
| `units (ui drift release)`: planted faults | 322 | 332 |
| `units (gate ...)`: visits to a part | 1,220 | 1,224 |

What a component costs now stands in jobs that have room for it: five planted faults or so, and two visits of 1,220 in `units (gate ...)`, for a new component is drawn by the base alone, and of those looks only `esc` is there. `front` gets six full visits more, for its three looks, and one short one that only compares. That job, `ui` and `board` do still grow.

## No test is lost

Lists of `playwright test --list`, on main and on this branch:

| | main | this branch |
|---|---|---|
| `verify/` | 350 | 28 |
| `ui/planted.config.ts` | - | 322 |
| both, by name | 350 | 350, the same |
| `ui/` (all that `ui` and `board` take from) | 4,413 | 4,414: the same and one new |
| looks with a full check | 16 | the same 16: 3 in `front`, 13 in `units (gate ...)` |

With AR-28 (#220) taken in, which brought three real components: 359 in `verify/` on main, and 28 + 331 here; 4,489 in `ui/` on main, and 4,490 here.

The new one: a browser that does not start ends the check with 2. Shared browsers made it hang at first, and the review found it.

`ui/touched.test.mjs` holds that the planted faults and the looks have a job, each one time.

## On GitHub

Minutes of the whole job. The machine is that of `units (design)`, by the fixed work; the other jobs had machines of their own.

| job | budget | main `cf2eff15` | main `c697ceed`, with AR-28 | this branch `8c5ee964` | this branch `2725092a`, with AR-28 |
|---|---|---|---|---|---|
| the machine of `units (design)` | | 0.86 | 0.97 | 0.84 | 1.33 |
| `units (design)` | 15 | 11.5 | 12.9 | **5.1** | **7.8** |
| `design` | none | 8.7 | 6.5 | **2.3** | **2.6** |
| `front` | 12 | 10.6 | 12.2 | **10.2** | **11.7** |
| `board 2/4` | 15 | 13.1 | 12.4 | **12.6** | **13.7** |
| `units (gate ...)` | none | 5.3 | 5.0 | 10.8 | 14.5 |
| `units (ui drift release)` | none | 6.6 | 4.9 | 8.5 | 8.7 |

- **The four jobs are under their budget in each run,** also in the one where `units (design)` had a machine a third slower than normal.
- **`front` has the least room.** Its machine is not known. What stands on one machine is the 10 % for the same visits, and the third of `esc` that it no longer opens. On the slowest machines of the table above (15 minutes) this makes about 12 and a half, so on such a one it can still go over. The next look to leave it is `portfolio`, and `units (gate ...)` has no room for it.
- **`units (gate ...)` is the job to watch now:** 14.5 minutes on a slow machine.
- **A third run** (`df07ef06`, with AR-22.2): `units (design)` 5.7, `design` 4.5, `front` 10.7, `board 2/4` 13.1, `units (gate ...)` 14.7, `units (ui drift release)` 10.2.
- **`board 1/4` took 12.2, 15.9 and 18.1.** In the two long ones all its files took 1.2 times their usual seconds, so it was the machine and not the cut. The four parts have about 100 minutes of tests together: on such a machine no cut in four stays under 15. Six parts would, and that is a change of `.github`: the lines are in the pull request (#223), for Pedro.
