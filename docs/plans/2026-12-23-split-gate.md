# The check `gate` on several machines (step S17)

Pedro, 23 December: "figure out why groovebox and rstr are taking long, because we're already near the established targets and the projects will only get bigger". The cause: `gate` ran every step after the other on one machine, so its time was the sum. Now it is about the longest step.

## How it works
1. `gate plan` (6 s): `gate.py split` makes the plan of this change and shares its steps out. The rule is one number: split when it takes more than 120 s off the tests.
2. `gate part 1..10`, at the same time: checkout, packages, its own build, its steps. Each writes a receipt as a job output.
3. `gate`, the required check: the guard's own checks as before; then the tests, when there was no split, or the verdict. It makes the plan again and is green only when GitHub says `success` for every job, the plans are equal, each step is on one machine, each test file is in one shard, and each receipt says "passed" for this commit.

The file is the same in all repos. A repo changes only `.agent/gate.toml` (`gate/README.md`, "More than one machine").

## Choices
| Chosen | Lost | Why |
|---|---|---|
| A table of seconds in `gate.toml` | Times of the last runs, read from GitHub | Two jobs must make the same plan from one commit; and no right to read Actions is needed. Cost: somebody copies new numbers when they are far off. Old numbers cost time, never a step |
| Receipts as job outputs | Artifacts | No second action, no storage, no name that another machine can take |
| A build on each machine | One build, handed on | Measured on 4 cores: rstr 0.6 s, groovebox 0.8 s. A hand-over needs an upload, a download and one more job to wait for |
| Shards run the whole unit suite | `vitest related` in shards | Only of the whole suite can we prove that each file ran once. Cost: up to three machines for a small change of rstr |
| The guard's own checks after the tests, in `gate` | At the same time, in a job of their own | The order was to leave them where they are. Cost: about 25 s |

## What a fresh agent found, repaired
It got two wrong greens: shards of `unit.full` in place of a `unit.related` that did something else, and an install script that wrote a file which starts one more step. And wrong reds: a queue at GitHub counted for the 20 minutes; part names with a space. Each has a test now. Left, because only the ruleset can close it: during "re-run all jobs" the old green of the same commit stands (`guard/README.md`).

## Expected time (arithmetic, not measured)
Fixed: plan 6 + packages and checkout on a machine 40 + the job `gate` 25 + the starts of three machines after each other 3 × 8 = **about 95 s**. The 40 is from groovebox's own measure (45 with the tools); the 6 is measured in the toolkit.

| Change | Before | Longest machine | Expected |
|---|---|---|---|
| groovebox, all six steps | 1,100 | `pages` 291 (4 machines: pages; play; unit + lab; sound + low) | 291 + 95 = **about 390 s, 6.5 min** |
| groovebox, one screen (unit + pages) | about 550 | `pages` 291 (2 machines) | about 390 s |
| groovebox, the kick (unit + low) | about 340 | no split: it would take 81 s off | 281 + 45 + 14 = about 340 s |
| rstr, unit and ten parts | 990 | `export` 136, or shard 2 with 141 (9 machines) | 141 + 95 = **about 240 s, 4 min** |

Shards of rstr, measured per file on 4 cores (961 tests in 40 files, GATE_TIER=small): the longest file is 94 s, and vitest shares files out by a hash and not by time. The three shards need 70, 94 and 53 of the 207 s that one machine needs at best, so 94 / 207 × 311 = 141 s. A fourth shard gives nothing: that one file stays.
Machine minutes go up by 40 s for each machine: groovebox 18 to about 21, rstr 16 to about 24. They are free in a public repo.

Next limit: groovebox `pages` (its lanes `desk` and `dock` are 225 and 293 s). Two steps of it would give about 5 minutes.

## Roll out
1. Merge, then the conductor makes the release `v0.28.0`.
2. groovebox and rstr first: `guard/install.py <repo>` and `git apply docs/plans/s17/<repo>-gate.toml.patch`, in one pull request, with the label `guard-change`. Read `gate-seconds` and the line `measured, for [split.seconds]`; put the numbers in the table.
3. The other 12: the paste of `guard/README.md`. No setting is needed. A public repo with four or more steps and no numbers splits (60 s for each step); give it numbers or `on = false`. A private repo stays on one machine, and pays one more minute for each run: the plan is a job of its own and GitHub rounds up.

## Go back
- One repo: `[split]` `on = false` in `.agent/gate.toml`. The tests run in `gate` again.
- All: revert this step in the toolkit, and the same paste. The new keys of `gate.toml` do not disturb the old `gate.py`.
