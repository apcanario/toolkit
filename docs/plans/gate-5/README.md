# The check of a pull request takes 5 minutes at most (step GATE-5)

Pedro, 25 December 2026: "Set the 5 minute limit after the library update". Above the limit is **a fault to repair**. It never stops a run and never leaves out a test.

Measured in the night of 25 December, median of the check `gate`: fnt 2 min, ram 3, rdr 4, groovebox 7 to 8, wado-ryu 7 to 9 (one part, `cases`, 355 to 455 s), rstr 9 to 10. The toolkit 16, its `main` 24. The machines of GitHub were up to 1.9 times slower than before.

## A. What the gate measures
1. **The time that counts:** the plan, plus the longest machine with its set-up, plus the job `gate`. The wait for a free machine is not in it: no app can repair a queue. It is still printed (`seconds`).
2. **The yardstick:** each machine that runs tests does a fixed piece of work (JSON, sorting, text; one process for each core; no package) before and after them, 3 to 5 seconds together. `slow` is the quicker of the two times / the time on a normal machine, from 1 to 2: a server that the tests left running must not hide a fault. A quick machine makes no fault; a broken yardstick cannot excuse more than half.
   - Corrected are the tests and the build only: a set-up is mostly download. Each machine first, then the longest is chosen. The plan, and the job `gate` after a split, are not corrected (about 35 s).
   - "Normal" is one number, `NORMAL` in `guard.py`, from the runners of this pull request (`guard/README.md`, "Times"). A new image needs a new number.
3. **What it says** (notice `gate-seconds`, now with `work`, `corrected`, `longest`):

| | The check says | Colour |
|---|---|---|
| to 4 min, corrected | the numbers | green |
| over 4 min, corrected | warning: near the limit, the slowest step | green |
| over 5 min, corrected | error note: **fault to repair**, the slowest step, the command for the backlog item, the guide | green |
| over 20 min of work, not corrected | as before | red, as before |

The old warning at 10 minutes, which counted the queue too, is gone.

**Recommendation: above 5 opens a backlog item and is not red.**
- Red would hold the three apps that are above 5 today, and the pull request that repairs them too.
- Red falls on whoever comes next, and the quickest way back to green is to take a test out.
- One run is one sample. The drift page reads five pull requests and decides.

The next session writes the item (CI cannot push to `main`), and `drift/` names the repo until it is repaired. Lost: red from the first day. To look at again when all apps are under 5.

4. **The split has to help the limit.** Until now a repo goes over more machines only when that takes more than 300 s off. 500 s of tests in two halves save 250 s, so they stayed on one machine and could never get under 5. New: a split also when one machine cannot meet the limit (more than 230 s of tests: 300 less 70 for set-up and verdict) and it takes more than 100 s off. Cost: on a full day at GitHub a person can wait longer for machines. A private repo keeps one machine unless it says `split.on = true`.

### The yardstick, measured
On 25 December 2026, runs 51705482265 and the next one of `gate-selftest.yml`, `ubuntu-26.04`, 4 cores, Python 3.14.4. Beside it a fixed work in JavaScript (JSON, sorting, text in Node, on each core), for the tests of the apps are JavaScript. That work is not in the repo any more: commit 6792d5c9.

| Processor | Yardstick, s | JavaScript, s | JavaScript / yardstick |
|---|---|---|---|
| Intel Xeon 6973P-C | 0.368 | 2.18 | 5.9 |
| not known | 0.445 | | |
| AMD EPYC 9V74 | 0.552 | 3.30 | 6.0 |
| AMD EPYC 7763 | 0.571 | 3.51 | 6.1 |
| AMD EPYC 7763 | 0.603 | | |
| Intel Xeon 8573C | 0.607 | 3.37 | 5.6 |
| Intel Xeon 8573C | 0.621 | 3.35 | 5.4 |
| Intel Xeon 8370C | 0.683 | 4.57 | 6.7 |

- The middle, 0.59, is `NORMAL`. The slowest machine is 1.16 times slower than that, and 1.9 times slower than the quickest: "a slow night" is first of all another kind of machine.
- The yardstick follows JavaScript within 12%. So a corrected time can be wrong by as much: a check at 4 min 30 s on one machine can read 5 min on another. That is one more reason for "second longest of five" and against red.
- Four machines of the run after that, with the number in: 0.571, 0.579, 0.581 (AMD EPYC 7763) and 0.385 (Intel Xeon 6975P-C).
- Not measured: a real browser beside it, a machine with two cores.

## B. The drift page
- For each repo the last run of each of the last five pull requests that ran a test, first attempts only. The **second longest** counts: small changes run few tests and must not hide a long check, and one slow run is no fault. The middle and the longest stand beside it, and the step to repair.
- Over 5 is a difference, with the repair line `board.py add "Speed up the gate: <step>"`. With a guard from before this version the number is raw, and the line says "not corrected".
- The toolkit is on the page with its own limit: `check = { flow = "ci.yml", job = "check", limit = 10 }` in the config. Its time is the longest job plus `check`, not corrected.
- The config and the page lie in another repo. The conductor makes the page new after the roll-out: `drift.py --config <file> --write`.

## C. The roll-out: one, v0.31.0, one repo after the other
Order: fnt, rdr, ram, then groovebox, wado-ryu, rstr, then the others. In each, one pull request with the label `guard-change`:
1. `copier update` (only a repo with the template). 2. `[split.seconds]` in `.agent/gate.toml`, from the last line `measured, for [split.seconds]` of its check. 3. `guard/install.py`: it reads the numbers of point 2 and chooses `gate.yml` by them. 4. `guard/install.py --check`, `verify.sh`.

| Repo | `.agent/` | `.github/workflows/` | `scripts/guard/` |
|---|---|---|---|
| each one | `gate.py`, `board.py`, `guard.lock` | `gate.yml` | `guard.py` |
| fnt, ram, rdr | no more | `gate.yml` becomes the file with **one job**, when no change of the repo pays for a split | no more |
| groovebox, rstr | new numbers in `gate.toml` | `gate.yml` stays the file with three jobs | no more |
| wado-ryu | its numbers in `gate.toml`; without them it gets one job | three jobs | no more |
| each other repo with the guard | no more | one job, unless its numbers say more | no more |

- **What `copier update` writes beside it:** always `.copier-answers.yml` and a changelog line. By the age of the repo: merges in `.agent/gate.toml`, `.agent/profile.toml`, `AGENTS.md`, `package.json`, `.gitignore`, the workflows of the template and `tools/`. The pull request shows them.
- Since v0.28.1 these do not change: `guard.yml`, `dependabot.yml`, `docs-check.sh`, `run.sh`, `tools.sh`, `verify.sh`, `.claude/settings.json`. An older guard changes more; `install.py --check` lists it.
- **No app was read for this table.** It is the difference of the toolkit and the times above. `install.py --check` in each repo is the proof, before the write.
- **The roll-out measures, it does not repair.** wado-ryu `cases` is one part of 355 to 455 s and groovebox `pages` had 291 s on 23 December: with 70 s around them no split of today's parts gets under 5. Each has to be cut in two: `apps.md`.

## D. The toolkit itself: 10 minutes, today 16
It is no app: 1,437 tests of the library alone, in two browsers. Two patches, one after the other. **Neither is applied: each waits for a yes to its lines.** Seconds of run 51701636665, a slow night; a browser job has 35 s of set-up, a unit job 75, and shards are uneven by a third.

**1. `webkit-night.patch`: WebKit at night, not on each change.** The six WebKit jobs leave `ci.yml` (pull request and `main`); `webkit-nightly.yml` runs them at 02:17 UTC on `main`, and by hand. No test is changed or taken out. No new permission. **A red night is only seen in the list of runs**, or in the mail that GitHub may send to the one who wrote the schedule. An issue for each red night would need `issues: write`: a question of its own, not in the patch.
- A change has 7 jobs in place of 13 and 53 machine minutes less. **The wait stays about 16 minutes**, for Chromium is the longest job; it is shorter only when machines are missing.
- The price: a fault that only Safari has is seen the next morning, on `main`. On 24 December the first run in WebKit had about 26 red tests, three of them real.

**2. `ci.patch`, on top of it: the longest jobs are cut.**

| Job | Today | After | How |
|---|---|---|---|
| board, Chromium | 921 and 873 s | about 540 s | 1,517 s of tests over 4 machines, not 2: 380, uneven 500, set-up 35 |
| units, `ui design drift release template` | 870 s | about 410 s | `design` alone (335 + 75), `template` alone (330 + 75), the rest 200 |
| ui | 698 s | about 450 s | the front check of all looks (416 + 30) in the new job `front`; `ui` keeps the planted faults and gets the 173 s of "CPU 6x" |

After both: about 9 minutes on a slow night, with 12 jobs in place of 13. Expected, not measured.

**No test is lost** (`playwright test --list`, in a fresh clone with both patches): Chromium 1,435 before and after, none two times. WebKit 1,435 before, 1,437 at night.

**Found, and there before this step: two tests run in no job, in no browser.** "300 cards and 8 groups on a phone, CPU 6x" (`lib-facets.spec.ts`) and "500 terms on a phone, CPU 6x" (`lib-glossary.spec.ts`): the shards leave out each name with "CPU 6x", and the run after them reads only `swap.spec.ts`. The night has them for WebKit. In Chromium both were red here (216 ms for the second one, limit 200, on a machine of this session, with no correction for a slow one). So `ci.patch` does not start them: first a row in `ui/` looks at the two, then `swap.spec` in the last command becomes `swap board lib`.

## What needs Pedro
1. Over 5 minutes: green with a fault and a backlog item (recommended), or red?
2. The lines of `webkit-night.patch` and of `ci.patch`, for `.github/workflows/` of the toolkit. He said yes to WebKit at night as an idea, by way of the conductor; he has not seen the lines.
3. May a red night open an issue (`issues: write` for one job)?
4. For the roll-out: a yes for each repo to its row of the table in C, and the label `guard-change`.
