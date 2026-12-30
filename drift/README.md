# drift

How far is each repo from the standard? One page, worst first. Standard library, Python 3.11+, `git`, `gh`.

```
python3 ../toolkit/drift/drift.py --config <file.toml> [--write]    # from the folder of the config's `root`
python3 ../toolkit/drift/drift.py --config <file.toml> --fix ../<repo>
```
- **Compared, on `main`:** the router text in `AGENTS.md`, the rule for text in it (`TEXT_RULE` in `drift.py`: word for word, in the router text or as a line of its own; also asked of a repo with `waits`, where `--fix` adds the rule and no process file), `CLAUDE.md`, the fields of `.agent/profile.toml`, the guard (`guard/install.py --check`, so the toolkit that you run is the standard), the project template (`git diff` of what an update renders or runs, `copier.yml`, `template/files/` and `template/tasks.py`, between `_commit` in `.copier-answers.yml` and this toolkit's HEAD; the toolkit needs its full history; the row gives the `copier update` command), the deploy filter (only workflows that deploy: one question for each line of `workflows/paths-ignore.md`, also the lines for an update of the guard, the template and the board), the token check (`tools/tokens.mjs` in a repo that builds its CSS from `design/tokens.json`, as a guard file), the nightly run (a repo with `gate.yml` and no `full-nightly.yml` is named, and a copy that is not `workflows/full-nightly.yml`, its `TOOLKIT_REF` aside), the skills lock (the tool named by `skills_tool`), the `SessionStart` hook, the release files (equal to toolkit `release/`, pins of actions aside; `[release].enabled = false` or `type = "data"` in the profile is "on purpose"; a repo with neither the template nor a release file is "not yet adopted"). Times: the check of a pull request (below) and the last `full-nightly.yml` run. A repo without the answers file is "not yet adopted" for the template. When the router text of `template/` differs from the standard, the page says it at the top.
- **The check of a pull request** has 5 minutes; above it is a fault to repair, and a line of its own at the top of the page, the slowest first. Read are the last five pull requests that ran a test: the last run of each, first attempts only, no run with only docs, and a red run only when it is over the limit (else it can have stopped early). **The second longest counts:** small changes run few tests and must not hide a long check, and one slow run is no fault. The middle and the longest stand beside it. The time is `corrected` of the notice `gate-seconds` (`guard/README.md`, "Times"); a guard before v0.31.0 has none, so the plan, the longest machine and the job `gate` are added up and the line says "not corrected". The API does not say which job waits for which: in a workflow named by `check`, jobs that run one after the other before the last one count as one beside the other, so the time is too low there. Runs that say no time (stopped, a second attempt, red, no job of that name) are "not checked", with the reason.
- **Read:** a clone with no file contents and no checkout; only the compared files are fetched. A repo with `read = "api"` is never cloned, and only the paths of `only` are asked for. A repo or a time that cannot be read is "not checked", never green.
- **On purpose, said by the repo:** `[on_purpose]` in the repo's `.agent/profile.toml` with `nightly = "<reason>"` or `"deploy:<key>" = "<reason>"` (keys: `docs`, `portfolio`, `design`, `md`, `guard`, `answers`, `dependabot`, `backlog`, `release`, `.agent`, `.agents`, `.claude`). The page prints the reason. A repo cannot call its guard, its template, its router text or the rule for text intended: that stands in the config only.
- **`--fix`** repairs the router text, the rule for text, `CLAUDE.md` and the deploy filter in a checkout. The guard: `guard/install.py`. The rest by hand.
- **Run it** at each "what is next" and once a week. In a cloud session, attach the private repos, and the repos that have runs, before the run.
- **Test a change:** `--dir name=<folder>` reads that folder instead of `main`; `--only name`.

Config (TOML):
```
root = ".."                  # the other paths are from here
owner = "<github owner>"
router = "router.md"         # the standard router text
skills_tool = "sync.py"      # run as: <tool> check <folder>
page = "drift.md"
guard_waits = "<why a repo with no guard is not a difference>"

[[repo]]
name = "a-repo"
guard = true                 # it has the guard: a missing file is a difference
waits = "<what>"             # not yet adopted: process files are not compared
skip = "<why>"               # out of scope: nothing is read
check = { flow = "ci.yml", job = "check", limit = 10 }   # its check is not gate.yml: the workflow, its last job, minutes
[repo.on_purpose]            # "deploy:md", "deploy:design", ... or a whole kind: "router", "text", "time", "nightly"
"deploy:md" = "<reason>"
```
Tests: `python3 -m unittest` in `drift/`.
