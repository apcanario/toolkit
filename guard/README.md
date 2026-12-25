# guard

The same rules in every repo, in three layers. GitHub is the only layer that an unattended agent cannot skip.

| Layer | What it does |
|---|---|
| GitHub | `gate.yml`, job `gate`: `verify.sh` on each pull request; long tests go over more machines first (below). `guard.yml`, job `guard`: a change to `.github/`, `.claude/`, `.agent/`, `scripts/guard/` or the gitleaks files needs the label `guard-change`; a new commit or an edit of the pull request removes it. `ruleset.sh`: both are required on `main`; no force push, no deletion |
| Repo | `scripts/guard/verify.sh`: docs, guard files, files that the toolkit gave (below), board, secrets (gitleaks), changed workflows (actionlint, zizmor), tests. `docs-check.sh`: source changed, so the changelog must change too, and the hand-off file when the repo has no `backlog/` |
| Session | Start: "you are here" in 12 lines at most, then `docs/NEXT.md` for the agent. Stop: `verify.sh`, 3 tries, then it lets go and says so. Before a compaction: branch, commits, open files and item are kept. Deny rules: force push, edits to the rules, reads of `.env` and key files |

## Adopt it
An old repo takes all of this, and the template, the board and the gate file, with one command: `python3 <toolkit>/template/adopt.py <repo>` (`template/README.md`). The steps below are what it does for the guard.

1. Outside the repo: `git clone https://github.com/apcanario/toolkit`. On a branch of the repo: `python3 <toolkit>/guard/install.py <repo>` (Python 3.11+; `--list` and `--check` write nothing). It deletes `.claude/hooks/print-next.sh` and overwrites a workflow named `gate.yml` or `guard.yml`. Commit all that it wrote, also `.agent/guard.lock`. **One run is enough**: `.agent/board.py` is copied also before `backlog/` exists, and is used from the day it does. Run it again only to update, or when the CSS is new: a repo that builds its CSS from `design/tokens.json` (it has a `tokens.css`, or a program that calls `tools/tokens.mjs`) also gets `tools/tokens.mjs` (the toolkit's `tokens/check.mjs`), locked like the rest, so that `--check` and `drift/` see a changed copy. A theme that is written by hand does not get it (one that is called `tokens.css`: `[on_purpose]` `tokens = "<reason>"` in the profile), and an unchanged copy that nothing uses is removed.
2. Tests: with `.agent/gate.toml` (`gate/README.md`) the row gate runs. `.agent/gate.py` is its one copy: set `"gate": "python3 .agent/gate.py run --base origin/main"` in `package.json` and delete `tools/gate.py`. A changed file that `gate.toml` does not list runs the tests: add `scripts/guard/**` to `gate.docs`, so that an update of the guard does not. No `gate.toml`: `commands.check` of `.agent/profile.toml` runs when source changed.
3. `.agent/profile.toml`: `paths.changelog` (default `docs/CHANGELOG.md`) and `paths.next` (`docs/NEXT.md`) are read. Optional: `paths.source = ["src/", "index.html"]` (else each file that is not Markdown and not under `docs/`, `backlog/`, `portfolio/` or a folder of the rules is source), `name`, `phase`.
   - `paths.npm = ["kit/"]`: more folders with a `package-lock.json`. The check `gate` runs `npm ci` there too. A Playwright in one of them, or in `requirements.txt`, gets Chromium.
   - `paths.data = ["chats/", "search/"]`: folders with private data. They are docs for the gate, and no tool prints, lists or logs a file name or a line of them: gitleaks says only how many findings are there, `gate.py plan` and the compaction note only count, a commit in them has no subject in the note. What a check of the repo itself prints is not covered.
4. Run `sh scripts/guard/verify.sh`. Another job `gate` or `guard` fails: add `name: <other>` under the job key (in ram: `aab.yml`). A workflow that you change must have its actions pinned by commit; older workflows are not read until then.
5. Open the pull request. It needs no label: `guard.yml` is not on `main` yet. Each later change to these files needs it. Merge.
6. After the merge, on the laptop, once: `sh guard/ruleset.sh --apply <repo>` (without `--apply` it prints each call). Public repos only; it needs the owner's own `gh` login. The order:
   - A policy `allow-guard`, for `guard.yml` only. Since 2 December 2026 GitHub blocks `pull_request_target` in public repos without one: each run of `guard` then ends in `startup_failure`, with **no check** on the pull request. A required `guard` would block each merge.
   - A test pull request, closed again after 2 minutes at most. `guard` must be green and `gate` must start; else the script stops, sets no ruleset, and removes the policy that it made.
   - The ruleset, the label, secret scanning.
   A pull request that was open before needs one push, else `gate` never reports on it. The ruleset stops every direct push to `main`, also from a workflow: a workflow that commits to `main` must use a pull request.

## Who updates the guard in a repo
A repo with the deny rules refuses an agent session that edits the guard files. So Pedro updates all of them with one paste in Git Bash or Linux, from any folder (git, `gh` with his login, Python 3.11+). It makes or updates a folder of its own, `~/toolkit-guard`, and touches no other clone:
```
d=~/toolkit-guard; { [ -d "$d/.git" ] || git clone -q -c core.autocrlf=false https://github.com/apcanario/toolkit "$d"; } && git -C "$d" fetch -q origin main && git -C "$d" checkout -q --detach FETCH_HEAD && sh "$d/guard/update-all.sh" <repo> <repo> ...
```
That makes a pull request in each repo that is behind; he merges each. After the merges the same paste with `--rules` before the first repo.

One line for each repo: `DONE` with the link, `ALREADY`, `SKIPPED`, `REFUSED` or `FAILED` with the reason; it goes on after a failure, and a second run takes up what is left. In a repo with `paths.data` a failure has no reason: a test there can print a private name. No `python3` (Windows): the run gets one from `python` or `py`, in its temporary folder. `--dry-run` as the first word prints each write and makes none. An agent does not run it and does not work around a refusal; Pedro can also say yes to `install.py` in one session. `drift/` names the repos that are behind.

What it writes, and nothing else. No force push, no merge, no token printed:
| Where | What |
|---|---|
| Toolkit on GitHub | The tag `vX.Y.Z` on `main`, when it is missing. It stops when the folder is not `main` as on GitHub, and when the tag is at another commit: then the toolkit needs a new version. `--rules` only notes the second, because it writes no guard file |
| Laptop | A temporary folder with one shallow clone for each repo, removed at the end |
| Each repo | The branch `guard/vX.Y.Z` with one commit (`install.py`, and one changelog line in the repo's format when `docs-check.sh` asks for it), only after `verify.sh` passes as far as it runs there; one pull request; the label `guard-change`, made when missing, set on it. A branch of an earlier run with no open pull request is made again on `main` when it differs, with the old commit as a second parent, so the push is a plain one |
| Each repo, `--rules` | What `ruleset.sh --apply` writes (step 6 above). Refused when `main` of the repo does not have this version of the guard: merge its pull request first. A private repo is skipped. One with a workflow of its own that pushes gets all but the ruleset (`ruleset.sh --no-ruleset`), because the ruleset would stop a push to `main`: `guard` runs there and blocks nothing. A push that is hidden in a script is not seen. A summary at the end says for each repo if `guard` was proved to start |

## What did not run
The last line of `verify.sh` names it: `verify: OK, not run here: gitleaks, zizmor`. On GitHub each check runs, or the job fails.
- Tools: `sh scripts/guard/tools.sh` puts the pinned gitleaks, actionlint and zizmor in `.git/guard/bin`, where `verify.sh` looks. Without Docker, Go builds gitleaks from its pinned version. zizmor: Linux x86_64 only.
- Packages: a new session has a clone and no packages. The session start says `packages missing: run ...`. When the tests then fail and their output names a missing package or program, `verify.sh` says the same and lets go, because the failure proves nothing. Each other failure is a failure.
- zizmor asks GitHub only in Actions. In a session it runs with `--offline`: the token of a session gets a 401.

## One machine
Most repos have a `gate.yml` with one job, `gate` (`guard/gate-one.yml` here): one wait for a machine, one install. `install.py` chooses the file by the measured seconds in `.agent/gate.toml` (`gate/README.md`); no `gate.toml` or no numbers: one job. A new push stops it and starts at once. After a change of the job `gate` in one of the two files, change the other: a test compares their steps.

## The tests on more than one machine
For a repo whose tests are long enough, `gate.yml` has three jobs. The required check is `gate`, as before.
| Job | What it does |
|---|---|
| `gate plan` | Asks `gate.py split` which steps this change needs, and if they are long enough for more than one machine (`gate/README.md`, with the settings of a repo) |
| `gate part <n>` | One machine for each share of the steps, 10 at most, at the same time. Each installs the packages and makes its own build. Not there when one machine is enough |
| `gate` | Docs, guard files, board, secrets, workflows, as before. Then the tests, when one machine is enough; else the verdict |

The verdict is green only when all of this is true (`split_verdict` in `guard.py`):
- GitHub says `success` for the plan and for the machines together. Failed, cancelled, skipped, timed out: red.
- The job makes the plan again from the same commit, and it is the same text as the one that started the machines.
- Each step of the plan is on one machine, and each unit test file is in one shard.
- Each machine wrote (a job output, no artifact) that it tested this commit and that each of its steps passed. This can only make the check red: GitHub's own word is asked too.
`gate` has `if: always()`: GitHub counts a skipped required check as passed. Its last step is red when the verify step did not end green, for any reason.
- Each machine makes the plan again after the install, too: a package script that writes a file which starts one more step makes it red.
- GitHub makes the job `gate` only when the machines are done. "Re-run all jobs" on a commit that was green shows the old green until then, so that commit can be merged on its first result. A new push starts with no green.
- A new push stops the plan and the machines of the old one: each has a group of its own. `gate` has none, and there is no group for the whole run: a stopped run still has to run `gate`, so it would hold the next run until that got a machine. The old `gate` may still use a machine for some seconds; nobody waits for it. When the new push needs no machines (only docs), the old ones run to their end.
- "Re-run failed jobs" works: the machines that passed keep their result.
- A test on any machine gets no token and none of the files that speak to the runner. On GitHub no ledger is read.
- `.github/workflows/gate-selftest.yml` of the toolkit is this file, run in a made-up repo at each change of `guard/` or `gate/`. After a change of `gate.yml`: `python3 guard/selftest.py write`.

## Files that `take.py` brought
The step `files` looks for each `lock.json` of `ui/take.py` (or of a look, `template/tasks.py`) and compares each file that it names, by the lock beside it: no clone, no network, about 0.01 seconds. A line for each fault, with the file, the lock and the repair.
- Red: a file that was edited, one that is missing, a lock that is broken or names no file, a lock that names a path outside its folder (that path is not read).
- Not a fault: a repo with no such lock, a `lock.json` of another tool, Windows line ends. In a folder of `paths.data` it says only how many.
- The repair: put the file back from git. A change goes in the toolkit; then take the file again.
- Not seen: a file in the folder that the lock does not name, a lock that somebody deleted, and an edit of the file and its lock together. `gate/adopt/taken.mjs` in the tests of the app finds the first two; `ui/take.py` again shows the third.

## Times
- `verify.sh` has 60 seconds on a machine. Tests that need more are stopped, with a note; CI runs them in full.
- `gate` writes a notice `gate-seconds`: `gh api repos/<repo>/check-runs/<id>/annotations`. `seconds` is what a person waits, from the start of the plan to the end of `gate`, with the wait for machines between them; `machine_seconds` is all machines together. `work` is the plan, the longest machine with its set-up and the job `gate`, with no wait; `corrected` is the same on a normal machine; `longest` is the slowest step. In a second attempt the plan is not counted.
- **The limit is 5 minutes, for `corrected`. Above it is a fault to repair.** It stops nothing, leaves out no test and stays green: red would hold the repair too, and whoever comes next. Over 4 minutes: a warning, near the limit. Over 5: the error note `gate-time` with the slowest step and the `board.py add` command. CI cannot push to `main`, so the next session writes the item, and `drift/` names the repo until it is repaired. How, with the same tests: `docs/plans/gate-5/apps.md`. Over 20 minutes of `work`, not corrected, the job fails, as before.
- **The yardstick:** GitHub's machines differ by up to 1.9 times. So a machine that runs tests does a fixed piece of work (`YARD` in `guard.py`: JSON, sorting, text, on each core) before and after them, 3 to 5 seconds together, and the log says `guard: yardstick ...`. The quicker of the two counts: a server that the tests left running is no slow machine. That time / `NORMAL` is how much slower the machine is, from 1 to 2. Only the seconds of tests and build are divided by it: a set-up is mostly download. It never fails a check; with no answer nothing is corrected.
- `NORMAL` is the time of `YARD` on an ordinary `ubuntu-26.04` machine: the middle of eight on 25 December 2026, 0.37 to 0.68 s, on five kinds of processor (`docs/plans/gate-5/README.md`, "The yardstick, measured"). A new image, another Python or a change of `YARD` needs a new number: read the lines `guard: yardstick` of some runs of `gate-selftest.yml` and take the middle.
- `gate` and `design/design-baselines.yml` run on `ubuntu-26.04`. Move both together.

## What the check `guard` proves, and what it does not
- It proves that a change to the rules is visible: red until someone sets the label on that commit.
- It does not prove that Pedro set the label: an agent has his GitHub identity. An agent can also push a workflow that writes a green check on any commit. The rules stop drift and accidents, not an attacker.
- An agent can delete a test, and a script in `package.json` is not guarded: an agent can change what `npm test` runs. So name the program itself where one program is the check (`node --test tests/`, `npx vitest run`). `gate.py` starts one program and no shell, and refuses `a && b`: a check of two or more programs is `npm test` (the template does this) or `sh -c '<a> && <b>'`. With `npm test`, `package.json` is in `gate.force`, so its change runs every check and shows in the diff. No alias of an alias: `npm test` must not call `npm run <other>` that hides the list.
- **Open point, not built:** a GitHub environment `guard-change` with Pedro as required reviewer (one tap on the phone, for each run) is the next candidate.
  It depends on whether a cloud session can approve a deployment: nobody has tested that.

## Limits
- `guard` also starts on `edited`, so a changed base branch is read again. An edit of the title or the text also drops the label: set it again. No job-level `if`: a skipped required check counts as passed.
- Hooks and deny rules load only in a session with this one repo. A deny rule does not stop a script that writes a file. The force push rule also stops `--force-with-lease` on the agent's own branch.
- `.copier-answers.yml` is not source: `copier update` writes it, and the docs check does not ask for a changelog line for it.
- `verify.sh` compares the files with `.agent/guard.lock`, and one pull request can change both. The proof against the toolkit is `install.py --check`: the input of `drift.py` (step P7).
- `install.py` writes `.gitleaks.toml` when the repo has none: every default rule, and one exception, a sha256 in `.agent/guard.lock` under the rule `generic-api-key` (the file name `tools/tokens.mjs` holds the word "token", so gitleaks took its hash for a key and `verify.sh` failed right after an install). A value there that is not a sha256 is still found, and so is a key in each other file. `--check` does not ask for the file, so a guard that was installed before stays whole; it gets the file with the next `install.py`. A repo with its own `.gitleaks.toml` is told the block to add.
- `gitleaks:allow` in a line has no effect; a false alarm goes in `.gitleaksignore`, which is guarded. gitleaks reads commits, not open files.
- Dependabot (monthly, actions only, no major versions) moves the pins; the file checks ignore that. Its pull request needs the label; its token is read-only, so the label stays after a rebase. `install.py` writes `dependabot.yml` only when the repo has none. Major versions and the tools in `tools.sh` move by hand, in the toolkit.
- Tests: `python3 -m unittest` in `guard/`; a tool that is not installed is skipped here, never in CI.
