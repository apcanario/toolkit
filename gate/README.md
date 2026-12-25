# gate

Lean test gate: from the files changed since a base ref, run only what they can break. Standard library, Python 3.11+.

1. Copy `gate/gate.py` into your repo's tools, or call it from a toolkit checkout pinned to a tag.
2. Write `.agent/gate.toml` (example: `adopt/rstr.gate.toml`). Keys: `gate.docs` (changed files that need nothing),
   `gate.force` (full unit suite and every part: package.json, vite/vitest config, test helpers), `gate.source`
   (files given to `vitest related`), `gate.shared` (hashed into every part), `unit.typecheck|related|full|slow`,
   `unit.map` (a file a test reads by path -> that test), `smoke.build|command|parts_env|parts|default|default_for|map`
   (changed-file glob -> parts), `smoke.full_only` (parts that only the full run has; not every part, unless there is a `unit.full`), `seed.small` (env of the small seed tier), `quarantine.parts|tests`.
   **A changed file in none of these lists** (kind `unlisted`) runs `unit.full` and the parts in `smoke.default`; with no
   default, every part. The gate prints a note that names the file. List it: in `gate.docs` when it needs no test.
   A file listed only in `gate.shared` starts no step: it changes each fingerprint, the plan is `nothing` and the gate prints a note that names it.
   `unit.map` needs `unit.related`, the command that gets the test files: without it the config is refused.
   Folders in `paths.data` of `.agent/profile.toml` are docs; the plan counts their files and names none.
   **A command is one program.** `gate.py` starts it with no shell, so `a && b` would run `a` alone, with the rest as
   its arguments, and pass. The config is refused when `unit.typecheck|related|full` or `smoke.build|command` holds
   `&&`, `||`, `|`, `;`, `<` or `>` outside quotes; the message names the key. Two programs: one script of the repo
   (`npm test`), or `sh -c 'a && b'`.
3. Add `.gate/` to `.gitignore`. The smoke script reads the part from `smoke.parts_env`.
   **The tier rule, the same in every repo:** the gate runs every step with `GATE_TIER=small` (row gate) or
   `GATE_TIER=full` (full run). A test or smoke check that loops over seeds or cases uses its small count when
   `GATE_TIER` is `small`, else its full count. A check that asserts a share over many seeds runs only at `full`.
   A repo with no such loop changes nothing. A slow test file not yet converted goes in `unit.slow`: the row gate
   leaves it out, the full run keeps it.
4. Row gate, each agent, each row: `python3 gate.py plan --base <commit before the row>` to see the plan, then
   `python3 gate.py run --base <same>`. Docs-only: nothing runs. Exit 1 on any failure.
5. Full run (GitHub Actions, nightly, never in a chat): `gate.py run --full`, or `--full --part <name>` per matrix cell.
6. Ledger: `.gate/ledger.json` keeps per step its fingerprint (hash of its files, command and env), result and seconds.
   A step green on its fingerprint is skipped, so a run killed by a restart resumes. `--fresh` ignores it.
7. Quarantine: a flaky part or test file goes in `quarantine` only with a dated line and two failing runs. The row
   gate leaves it out and names it; the full run still runs it. Test files (`unit.slow`, `quarantine.tests`) are left
   out with `--exclude` (vitest). `python3 -m unittest` has no such option, so `gate.py` runs it and leaves them out.
   `node --test` and pytest are refused when one of the two lists is not empty.
8. Tests: `python3 -m unittest` in `gate/`.

## The loose type check (an app of plain modules)
TypeScript reads the JavaScript of the app and finds a wrong name, a wrong argument and a wrong use of the browser. No build, no `.ts` file, no JSDoc needed. It is off until an app takes it:
1. `npm install -D -E typescript@7.1.2`
2. Copy `adopt/tsconfig.check.json` to the root of the app. In `include`, name the folders of its own code; `lib/` and `engines/` stay in it. The app has such a file already: keep its `include` and take the rest.
3. In `.agent/gate.toml`, under `[unit]`:
```toml
typecheck = "npx --no-install tsc -p tsconfig.check.json"
```
It runs when a file of `gate.force` or `gate.source`, or one in no list, changes, and in the full run. Put `tsconfig.check.json`, `engines/**` and `lib/**` in `gate.force`. Take it when it is green: first repair what it finds (esc has 25 errors).
- **Why version 7:** it reads the four plain apps. Errors on 2026-12-24 with 7.1.2 and, in brackets, 6.0.3: esc 25 (25), rdr 11 (11), ram 63 (61), 4rk4d3 52 (56). 0.1 seconds for each app, and 0.7 to 1.0 with 6.
- It does not see a script that is inside an HTML file: put that code in a file first.
- The library had two errors that an app could not repair in its copy; they are gone since step EN. Take `lib/` again first.
- An error that you cannot repair: `// @ts-expect-error <reason>` on the line before it. An element from the page: `/** @type {HTMLElement} */ (e.target)`. A list of mixed items: `/** @type {[string, number][]} */` before its `const`.

## Files from the toolkit in an app
`adopt/taken.mjs` finds a file of `ui/lib/` or `engines/` that was edited in the app. Copy it to the tests and put `node tests/taken.mjs lib engines` in `npm test`, in the place of a test of its own that reads `lib/lock.json` (keep what else that test looks at). No clone, no network.

## More than one machine (only the check `gate` on GitHub)
**A small repo has one job and nothing to read here.** `guard/install.py` writes the `gate.yml` with three jobs only when `[split.seconds]` says that some change of the repo is worth a split; it looks again at each install, and `--check` says when the file is the wrong one.
`gate.py split` shares the steps of a plan out; `gate.yml` starts a machine for each share. `gate.py run` on a person's machine never splits.
```toml
[split]
on = true                 # not there: on for a public repo, off for a private one
[split.seconds]           # last known seconds of a step on GitHub. A step that is not here is no reason for a split
unit = 311
export = 136
[unit]                    # only when the unit tests are long, and unit.full is the test runner itself
shards = 3
shard = "--shard={n}/{of}"                 # goes at the end of unit.full
list = "npx vitest list --filesOnly"       # prints each test file on its own line; with `shard` those of one shard
```
- **The rule** is `pays()` in `gate.py`. A split must take more than 300 measured seconds off the tests (all steps one after the other, less the longest machine). Or, for the limit of 5 minutes (`guard/README.md`, "Times"): there are more than 230 seconds of tests, which one machine cannot do in time (300 less 70 for the set-up and the verdict), and the split takes more than 100 off.
- **Why 300.** With a split a person waits for a machine three times, one after the other: the plan, the slowest of the parts, the verdict. Measured in fnt on 24 December 2026: waits of 10, 262 and 37 seconds, and 28 seconds of work in the plan and the verdict: 337 seconds. One job has one of these waits (10) and the 25 seconds of the verdict too, so the split costs about 300. On a free day the waits are short and a split costs about 60 seconds: then the rule gives away 4 minutes at most, and only to a repo with more than 5 minutes of tests.
- **What a machine costs:** 33 to 40 seconds before its first test (checkout, packages, browser). fnt had 12 seconds of tests on four machines: 157 seconds of work.
- **Only measured seconds count.** Before, a step with no number counted as 60, so four steps of 12 seconds together were a split. A repo with long tests and no numbers stays on one machine: its check prints the numbers (`measured, for [split.seconds]`), and says so when a split would pay (`gate-split`).
- At most 10 machines for the steps, so 12 for a pull request with the plan and the verdict. The longest step first, each to the machine with the least to do, on the fewest machines that end as early as 10 would.
- With shards the unit step is `unit.full`, also where one machine would run `unit.related`: it holds the related tests, and only of the whole suite can the gate prove that each file ran in one shard. The proof is made in each run, from `unit.list`.
- So with shards `unit.related` and `unit.full` must be the same runner, and each test that `unit.map` names must be in the list; else the config or the shard is red.
- A step must not need a file that an earlier step wrote: it can be on another machine. The build is made on each. Else `split.on = false`.
- A part with a space in its name, or called `unit` or `typecheck`: no split.
- The job `gate` prints the new numbers (`measured, for [split.seconds]`), corrected for a slow machine. Old numbers make the shares uneven, never a step less.

Measured on rstr in step B1 (2026-12-21): see `adopt/rstr-measure.md`.
