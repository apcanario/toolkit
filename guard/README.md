# guard

The same rules in every repo, in three layers. GitHub is the only layer that an unattended agent cannot skip.

| Layer | What it does |
|---|---|
| GitHub | `gate.yml`, job `gate`: `verify.sh` on each pull request. `guard.yml`, job `guard`: a change to `.github/`, `.claude/`, `.agent/`, `scripts/guard/` or the gitleaks files needs the label `guard-change`. `ruleset.sh`: both are required on `main`; no force push, no deletion |
| Repo | `scripts/guard/verify.sh`: docs, guard files, board, secrets (gitleaks), changed workflows (actionlint, zizmor), row gate. `docs-check.sh`: source changed, so the changelog and the hand-off file must change too |
| Session | Start: "you are here" in 12 lines at most, then `docs/NEXT.md` for the agent. Stop: `verify.sh`, 3 tries, then it lets go and says so. Before a compaction: branch, commits, open files and item are kept. Deny rules: force push, edits to the rules, reads of `.env` and key files |

## Adopt it
1. On a branch of the repo: `python3 <toolkit>/guard/install.py <repo>` (Python 3.11+). `--list` prints the files, `--check` says whether they are unchanged. Run it again to update.
2. The repo needs `.agent/gate.toml` for a row gate (`gate/README.md`). `.agent/gate.py` is the one copy of the gate: point the repo's own `gate` command to it and delete another copy.
3. `.agent/profile.toml`: `paths.changelog` and `paths.next` are read. Optional: `paths.source = ["src/", "index.html"]` (else each file that is not Markdown and not under `docs/`, `backlog/`, `portfolio/` or a dot folder of the rules is source), `name`, `phase`.
4. Run `sh scripts/guard/verify.sh`. Another job called `gate` or `guard` fails: give it a `name:`. A workflow that you change must have its actions pinned by commit. Older workflows are not read until a pull request changes them.
5. Open the pull request. `gate` runs in it; `guard` runs only when `guard.yml` is on `main`. Merge.
6. On the laptop: `sh guard/ruleset.sh <repo>` (dry run), then `sh guard/ruleset.sh --apply <repo>`. Public repos only.

## Times
- `verify.sh` has 60 seconds on a machine. A row gate that needs more is stopped, with a note; CI runs it in full.
- `gate` writes a notice `gate-seconds`: `gh api repos/<repo>/check-runs/<id>/annotations`.

## What the check `guard` proves, and what it does not
- It proves that a change to the rules is visible: red until someone sets the label.
- It does not prove that Pedro set the label: an agent has his GitHub identity and can set it. The label also stays for later commits of the same pull request.
- An agent that wants to cheat can push a branch with a workflow that writes a green check on another commit. The rules stop drift and accidents, not an attacker. `gate` also runs the tests of the pull request: an agent can delete a test.
- **Smallest thing that makes it stronger (not built):** a six-digit code from Pedro's authenticator app, in a comment on the pull request. The seed is a secret of a GitHub environment that only `main` can use, and `guard.yml` compares. An agent can then not pass it with a label. A forged check is still possible: only a separate GitHub account for the agents, without the right to push workflows, closes that.

## Limits
- Hooks and deny rules load only in a session with this one repo. A deny rule does not stop a script that writes a file.
- `gitleaks:allow` in a line has no effect. A false alarm goes in `.gitleaksignore`, which is guarded.
- Dependabot (monthly, actions only) moves the pins; the check for unchanged files ignores that. Its pull request needs the label. The tools in `tools.sh` move by hand, in the toolkit.
- Tests: `python3 -m unittest` in `guard/`; a tool that is not installed is skipped here, never in CI.
