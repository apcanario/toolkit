# TK-57: the two jobs of `design` doubled, and what each component adds

The budgets: `front` 12 minutes, `units (design)` and each part of `board` 15. `design` has none; it had doubled.

## It was one merge, and no growth

The seconds of the jobs in the last runs of main (logs of GitHub). **Fixed work** is the check of the three invented looks A, B and C in `units (design)`: no merge of this table changed a file of it, so it says how fast the machine was. 116 s is 1.00.

| merge | fixed work | machine | `units (design)` | of it 13 looks | the rest | `design` | of it `verify/` | `front` | `board 2/4` |
|---|---|---|---|---|---|---|---|---|---|
| TR-6 `a0520151` | 116 | 1.00 | 395 | - | 395 | 159 | 53 | 669 | 872 |
| TK-52 `6ef7e2b4` | 119 | 1.02 | 397 | - | 397 | 189 | 62 | 587 | 987 |
| AR-22.1 `c85b3923` | 118 | 1.02 | 374 | - | 374 | 154 | 52 | 914 | 979 |
| AR-23.9 `72716d19` | 116 | 1.00 | 387 | - | 387 | 163 | 53 | 601 | 866 |
| AR-24 `5bf43c30` | 148 | 1.27 | 451 | - | 451 | 192 | 62 | 615 | 1105 |
| **TK-53 `0725cab3`** | 139 | 1.20 | **952** | **514** | 438 | **384** | **262** | 768 | 779 |
| TK-49 `7a190698` | 136 | 1.17 | 938 | 506 | 432 | 465 | 337 | 908 | 808 |
| AM-9 `39b248fc` | 104 | 0.90 | 704 | 388 | 316 | 395 | 292 | 630 | 749 |
| TK-54 `314652be` | 93 | 0.80 | 696 | 364 | 332 | 363 | 274 | 610 | 684 |
| TK-55 `d01edb73` | 116 | 1.00 | 782 | 411 | 371 | 370 | 257 | 776 | 925 |
| AR-24.1 `f57221d6` | 135 | 1.16 | 941 | 505 | 436 | 494 | 365 | 852 | 901 |

- **TK-53 (#210) added all of it:** the front check of 13 looks to `units (design)`, and 322 planted faults to `design`. They had room, and it was used up in one go.
- **The merges after it added nothing that can be seen.** The 13 looks, divided by the speed of the machine, take 428, 432, 431, 455, 411 and 435 s. What looks like growth, 11.6 to 15.7 minutes, is the machine: they differ by 1.45 times.
- **But both would grow from now on.** Before TK-53 nothing in them asked how many components there are. The 13 looks and the planted faults ask that.

The speed of `front` and `board` is not known: each job has a machine of its own.

## The three possible causes

| | Cause | One would see | Seen |
|---|---|---|---|
| A | Each merge adds some tests | the time, divided by the machine, rises from merge to merge | no |
| B | The machines got slower | the fixed work takes longer | in part: 0.80 to 1.27, up and down |
| C | One merge moved work in | a step at one merge, and flat before and after | **yes, TK-53** |

## Why the front check takes its time

`front`, the 13 looks and the planted faults are all the same check. Three thoughts about it were tried here, with three looks and ten parts, and the same faults each time:

- **One thread of Node is full, and the processors wait.** False. The first count said that a third of the machine was used; it had left out the processes that the browser starts. With them it is 3.7 of 4 processors. A thread for each processor gained nothing.
- **It waits for the next frame of a screen.** True for one tab: without the limit of 60 frames a second it took 27 s and not 50. With eight or twelve tabs others work in that time, and it took as long as before or longer.
- **It does work that nobody needs.** Yes: twelve browsers for twelve tabs, and a stack that is read for each call to the browser. One browser for each processor and no such stack: 25.2 s before, 21.3 after it, and 70 s of a processor became 61.

## What changed

| Change | Why |
|---|---|
| The check opens one browser for each processor, and its tabs share them | 15 % less time here, with the same faults |
| The 13 looks go from `units (design)` to the job `units (gate ...)` (`gate/test_looks.py`) | it ended after 5 minutes, and what is in it does not grow with the components |
| `esc` is checked in one go there. `front` had a third of it | `front` has 786 visits to a part in the place of 876, and nobody cuts a look in pieces now |
| The 322 planted faults go from `design` to `units (ui drift release)` (`ui/tests/planted.spec.ts`, `ui/test_planted.py`) | TK-54 took that job from 17 to 6 minutes |
| The four parts of `board` are cut again, by five runs of main (`ui/tests/times.json`) | they took 13.2 to 15.1 minutes in one run |

**No line of `.github` changed, and no limit.**

## Two components more

`python3 docs/plans/tk-57/two_components.py` puts two components more into a copy of the repo: the QR code under two other names, with its contract, markup, script, drawing, and five planted faults each.

TWO

What a component costs now stands in jobs that have room for it: five planted faults or so, and two visits of 1,220 in `units (gate ...)`, for a new component is drawn by the base alone, and of those looks only `esc` is there. `front` gets six visits more, for its three looks. That job, `ui` and `board` do still grow.

## No test is lost

Lists of `playwright test --list`, on main and on this branch:

| | main | this branch |
|---|---|---|
| `verify/` | 350 | 28 |
| `ui/planted.config.ts` | - | 322 |
| both, by name | 350 | 350, the same |
| `ui/` (all that `ui` and `board` take from) | 4,414 | 4,414, the same |
| looks with a full check | 16 | the same 16: 3 in `front`, 13 in `units (gate ...)` |

`ui/touched.test.mjs` holds that the planted faults and the looks have a job, each one time.

## On GitHub

GITHUB
