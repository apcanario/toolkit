# The check of a pull request takes 5 minutes at most (step GATE-5)

Pedro, 25 December 2026: "Set the 5 minute limit after the library update". Above the limit is **a fault to repair**. It never stops a run and never leaves out a test.

Measured in the night of 25 December, median of the check `gate`: fnt 2 min, ram 3, rdr 4, groovebox 7 to 8, wado-ryu 7 to 9 (one part, `cases`, 355 to 455 s), rstr 9 to 10. The toolkit 16, its `main` 24. The machines of GitHub were up to 1.9 times slower than on the day before.

## A. What the gate measures
1. **The time that counts:** the plan, plus the longest machine with its set-up, plus the job `gate`. The wait for a free machine is not in it: no app can repair a queue. It is still printed (`seconds`).
2. **The yardstick:** each machine that runs tests does a fixed piece of work (JSON, sorting, text; standard library; one process for each core) before and after its steps, about 4 seconds together. `slow` = its time / the time on a normal machine, never under 1 and never over 2. Corrected time = the time of each machine / its own `slow`. Under 1: a quick machine makes no fault. Over 2: a broken yardstick excuses nothing more.
3. **What it says** (notice `gate-seconds`, now with `work`, `slow`, `corrected`, `longest`):

| Corrected | The check says | Its colour |
|---|---|---|
| to 4 min | the numbers only | green |
| over 4 min | warning: near the limit, and the slowest step | green |
| over 5 min | error note: **fault to repair**, the slowest step, the command for the backlog item, the guide `apps.md` | green |
| over 20 min of work, not corrected | as today | red, as today |

**Recommendation: above 5 opens a backlog item and is not red.**
- Red would hold the three apps that are above 5 today, and the pull request that repairs them too.
- Red falls on whoever comes next, not on who made it slow, and the quickest way back to green is to take a test out.
- One run is one sample. The drift page takes the middle of five, so it decides, not the single run.

The item is written by the next session (CI cannot push to `main`). It cannot be forgotten: `drift/` names the repo at each "what is next" until the middle of five runs is under 5. Lost: red from the first day; red when no item is open. To look at again when all apps are under 5.

4. **The split has to help the limit.** Today a repo goes over more machines only when that takes more than 300 s off. A repo with 500 s of tests in two equal parts saves 250 s, stays on one machine and could never get under 5. New: a split also when one machine cannot meet the limit (more than 230 s of tests: 300 less 70 for set-up and verdict) and it takes more than 100 s off. Cost: on a full day at GitHub a person can wait longer for the machines.

## B. The drift page
- For each repo the middle of the last five checks that ran tests, corrected, slowest first, with its longest step: `FAULT`, `near`, or the time alone. A guard from before this version writes no correction: the page says "not corrected".
- Over 5 is a difference, with the repair line `board.py add "Speed up the gate: <step>"`.
- The toolkit is on the page too: the config names its workflow, its last job and its own limit.
- The page lies in another repo. The conductor makes it new after the roll-out: `drift.py --config <file> --write`.

## C. The roll-out: one, v0.31.0, one repo after the other
Order: fnt (small, one job), rdr, ram, then groovebox, wado-ryu, rstr, then the others. In each: `copier update`, then `guard/install.py`, then its `[split.seconds]`, one pull request with the label `guard-change`.

| Repo | `.agent/` | `.github/workflows/` | `scripts/guard/` |
|---|---|---|---|
| each one | `gate.py`, `board.py`, `guard.lock` | `gate.yml` | `guard.py` |
| fnt, ram, rdr | the same | `gate.yml` becomes the file with **one job**, when `[split.seconds]` has no long tests | the same |
| groovebox, rstr | the same, and new numbers in `gate.toml` | `gate.yml` stays the file with three jobs, with the groups of v0.30.0 | the same |
| wado-ryu | the same, and its **first** numbers in `gate.toml`, if it has none | three jobs, only when the numbers are there **before** `install.py` runs | the same |
| each other repo with the guard | as `each one` | one job, unless its numbers say more | the same |

- `guard.yml`, `dependabot.yml`, `docs-check.sh`, `run.sh`, `tools.sh`, `verify.sh` and `.claude/settings.json` do not change since v0.28.1. An older guard changes more: `install.py --check` lists it.
- **I cannot read the apps from here.** The table comes from the difference of the toolkit and the numbers of the conductor. In each repo `install.py --check` is the proof before the write.

## D. The toolkit itself: 10 minutes, today 16
It is no app: 1,400 tests in two browsers. Longest jobs of run 51701636665: board chromium 921 and 873 s, units 870 s, ui 698 s, webkit 651 s.

| Step | From | To, on the same slow night |
|---|---|---|
| Chromium on five machines, not two | 921 s | about 510 s |
| `design` and `template` each on a machine of their own | 870 s | about 410 s |
| The front check of all looks on a machine of its own | 698 s | about 450 s |
| What stays: WebKit, six machines | | 651 s, 430 to 520 s on a normal day |

19 jobs in place of 12, and GitHub gives 20 at a time for all repos, so an app can wait while the toolkit is tested. All of it is in `.github/workflows/ci.yml`: **the exact lines are in `ci.patch`, and nothing of it is done before Pedro's yes.** Next candidate, not now: the browser tests only when `ui/`, `verify/`, `tokens/` or `design/` changed, and all of them on `main`.

## What needs Pedro
1. Over 5 minutes: green with a fault and a backlog item (recommended), or red?
2. The lines of `ci.patch` in the toolkit.
3. For the roll-out: a yes to the changes of the table in C, for each repo, and the label `guard-change`.
