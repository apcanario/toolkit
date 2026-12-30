# TK-64: the unit jobs do less work, and the rest is divided by its seconds

## Why it took so long

| seen | cause |
|---|---|
| `gate/test_looks.py`: "58 tests, 507 s, 9 s each" | It is **one** test: the front check of 13 looks. 58 was the count of all of `gate/`. It already had one browser for each processor. Of its time on this machine (527 s), `esc` takes 48 % and each of the 12 others 4 %. |
| `units (template)`: 11 to 14 min | Each class of `test_template.py` copies the whole toolkit into a scratch repo, and each `npm install` of a product takes it from there. `docs/plans` was 280 of its 320 MB. |
| the sum | All four jobs were near the limit or over it. No cut of the four could bring each under 10 minutes. |

Three causes were thought of for the time of the looks, before a change:

| | cause | one would see | seen |
|---|---|---|---|
| A | a browser or a page for each look | free processors, many starts | no: one run, one browser for each processor |
| B | the processors wait for something | a part of the processor time unused | no: 97 % busy, so more side by side gains nothing |
| C | the work itself | the time follows the parts and states that a look draws | yes: `esc`, drawn by the base, has all of them |

So the looks have no work to take out without a weaker proof. They are divided.

## What changed

| change | why |
|---|---|
| `test_template.py` and `test_adopt.py` leave `docs/plans` out of the scratch toolkit | the 80 tests of `template/`: 823 to 426 s on one machine. No product reads it |
| `ui/front-check.mjs`: `--apart --share gate\|design\|verify` (`APART.shares`) | three jobs have the 13 looks. Each two looks are still compared |
| the planted faults are run in 6 parts (`--shard`) | no job has room for all 334 |
| `esc`, part 4 of the faults and `forced.test.mjs` run in the job `design` (`verify/tests/looks.spec.ts`) | that job took 3 minutes and is no `units` job. No line of `.github` |

| what | where | seconds on the machine of the session |
|---|---|---|
| looks of the base without `theme.css` (8 + 4) | `units (gate ...)`, `units (design)` | about 200, 80 |
| `esc` | `design` | 260 |
| planted parts 1, 2, 5 | `units (ui drift release)` | 37, 31, 53 |
| planted part 3 | `units (gate ...)` | 139 |
| planted part 4 | `design` | 125 |
| planted part 6 | `units (template)` | 52 |
| forced colours, 16 tests | `design` | 148 |

A part has as many tests as another, and not as many seconds. Who divides again measures each part: `cd ui && npx playwright test -c planted.config.ts --shard=3/6`.

## What lost

- **The four classes of `test_template.py` at the same time.** 426 to 281 s, and one test red: the local `verify.sh` of a product gives up after 60 s and leaves the page to CI. A test with a limit must not stand beside three others.
- **A limit that is higher.** Not allowed.
- **Flags of Chromium that draw less.** The pictures are the proof.

## What is not so good

- The job `design` took 3 minutes and takes about 13. It has no limit of its own, and `check` waits for `board`, which takes 11 to 18.
- `verify/` is the folder of the rule pack. Three of its wrappers test `ui/`. A line in `ci.yml` would give them a job of their own.
- The machines of GitHub differ by 1.6 times. A slow one can put a job over 10 minutes.
