# guard

The same rules in every repo, in three layers. GitHub is the only layer that an unattended agent cannot skip.

| Layer | What it does |
|---|---|
| GitHub | `gate.yml`, job `gate`: `verify.sh` on each pull request. `guard.yml`, job `guard`: a change to `.github/`, `.claude/`, `.agent/`, `scripts/guard/` or the gitleaks files needs the label `guard-change`; a new commit or an edit of the pull request removes it. `ruleset.sh`: both are required on `main`; no force push, no deletion |
| Repo | `scripts/guard/verify.sh`: docs, guard files, board, secrets (gitleaks), changed workflows (actionlint, zizmor), tests. `docs-check.sh`: source changed, so the changelog must change too, and the hand-off file when the repo has no `backlog/` |
| Session | Start: "you are here" in 12 lines at most, then `docs/NEXT.md` for the agent. Stop: `verify.sh`, 3 tries, then it lets go and says so. Before a compaction: branch, commits, open files and item are kept. Deny rules: force push, edits to the rules, reads of `.env` and key files |

## Adopt it
An old repo takes all of this, and the template, the board and the gate file, with one command: `python3 <toolkit>/template/adopt.py <repo>` (`template/README.md`). The steps below are what it does for the guard.

1. Outside the repo: `git clone https://github.com/apcanario/toolkit`. On a branch of the repo: `python3 <toolkit>/guard/install.py <repo>` (Python 3.11+; `--list` and `--check` write nothing). It deletes `.claude/hooks/print-next.sh` and overwrites a workflow named `gate.yml` or `guard.yml`. Commit all that it wrote, also `.agent/guard.lock`. **One run is enough**: `.agent/board.py` is copied also before `backlog/` exists, and is used from the day it does. Run it again only to update, or when `design/tokens.json` is new: a repo with that file also gets `tools/tokens.mjs` (the toolkit's `tokens/check.mjs`), locked like the rest, so that `--check` and `drift/` see a changed copy.
2. Tests: with `.agent/gate.toml` (`gate/README.md`) the row gate runs. `.agent/gate.py` is its one copy: set `"gate": "python3 .agent/gate.py run --base origin/main"` in `package.json` and delete `tools/gate.py`. A changed file that `gate.toml` does not list runs the tests: add `scripts/guard/**` to `gate.docs`, so that an update of the guard does not. No `gate.toml`: `commands.check` of `.agent/profile.toml` runs when source changed.
3. `.agent/profile.toml`: `paths.changelog` (default `docs/CHANGELOG.md`) and `paths.next` (`docs/NEXT.md`) are read. Optional: `paths.source = ["src/", "index.html"]` (else each file that is not Markdown and not under `docs/`, `backlog/`, `portfolio/` or a folder of the rules is source), `name`, `phase`.
4. Run `sh scripts/guard/verify.sh`. Another job `gate` or `guard` fails: add `name: <other>` under the job key (in ram: `aab.yml`). A workflow that you change must have its actions pinned by commit; older workflows are not read until then.
5. Open the pull request. It needs no label: `guard.yml` is not on `main` yet. Each later change to these files needs it. Merge.
6. After the merge, on the laptop, once: `sh guard/ruleset.sh --apply <repo>` (without `--apply` it prints each call). Public repos only; it needs the owner's own `gh` login. The order:
   - A policy `allow-guard`, for `guard.yml` only. Since 2 December 2026 GitHub blocks `pull_request_target` in public repos without one: each run of `guard` then ends in `startup_failure`, with **no check** on the pull request. A required `guard` would block each merge.
   - A test pull request, closed again after 2 minutes at most. `guard` must be green and `gate` must start; else the script stops, sets no ruleset, and removes the policy that it made.
   - The ruleset, the label, secret scanning.
   A pull request that was open before needs one push, else `gate` never reports on it. The ruleset stops every direct push to `main`, also from a workflow: a workflow that commits to `main` must use a pull request.

## Who updates the guard in a repo
A repo with the deny rules refuses an agent session that edits the guard files. So an update is one of two: Pedro says yes to it in that session, or he runs `python3 <toolkit>/guard/install.py <repo>` on the laptop, on a branch. Then commit, pull request, label `guard-change`. An agent does not work around a refusal. `drift/` names the repos that are behind.

## Times
- `verify.sh` has 60 seconds on a machine. Tests that need more are stopped, with a note; CI runs them in full.
- `gate` writes a notice `gate-seconds`: `gh api repos/<repo>/check-runs/<id>/annotations`.
- Over 10 minutes the job passes with a warning `gate-time` that names the slowest step and the `board.py add` command. Over 20 minutes it fails. CI cannot push to `main`, so the next session writes the prune item: it sees the warning on its pull request, and `drift/` lists it at each "what is next".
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
