# template

A new product, complete from the first commit. A `copier` template (`copier.yml` at the root of the toolkit, files in `template/files/`). Needs Python 3.11+, git, Node 22, npm. Built in step P2.

## New product
```
uvx --from copier==9.19.1 copier copy --trust --vcs-ref main gh:apcanario/toolkit <folder>
```
It asks: name, title (default the name), one line, targets (web, Android), app id (Android only), "old repo?" (no). `--defaults -d name=x` asks nothing. `--vcs-ref main` takes the newest commit of `main`; the product pins that commit. Never run it without `--vcs-ref`: the old tags have no template. `--trust` lets the template run `tasks.py`: it installs the guard and the gate (`guard/install.py`), copies the picture workflow (slice 01 adds the nightly run), writes `docs/BACKLOG.md`, runs `npm install` and, for Android, `npx cap add android`.

You get: a first page on the component kit (installable, opens offline, passes the rule pack in both themes), `.agent/`, `AGENTS.md` with the router text, `backlog/` (idea as done, then plan, design, slice 1), `docs/`, `design/`, `marketing/product.md`, `portfolio/`, `media.toml`, the guard and the workflows. Pages publishes only when Pages is switched on. Android: `android/`, `fastlane/metadata/android/` and one backlog item for the key and the listing. Release: `release/README.md`. `npm run shot` draws the first page at 390 px, light and dark.

## Change of the standard
In the product, on a branch, with a clean tree:
```
uvx --from copier==9.19.1 copier update --trust --defaults --vcs-ref main
```
A conflict stays in the file as `<<<<<<<` marks: resolve it. The guard is not changed by an update (its deny rules): `tasks.py` says when it is behind and gives the command. `drift/` names each repo that is behind.

An update that stops: `git restore . && git clean -fd`, then run it again. Files that you deleted in `docs/`, `marketing/` or `portfolio/` come back.

## Who owns a file after the first day
| Owner | Files | What an update does |
|---|---|---|
| Template | `CLAUDE.md`, `.github/workflows/pages.yml`, `full-nightly.yml`, `design-baselines.yml`, `tools/build.mjs`, `tools/icons.mjs`, `tools/shot.mjs`, `tools/sw.js`, `playwright.config.mjs`, `design/README.md`, `.copier-answers.yml`, `scripts/release/`, `release.yml` (`release/README.md`) | Brings the change. Do not edit them in a product |
| Both | `AGENTS.md`, `.agent/profile.toml`, `.agent/gate.toml`, `package.json`, `.gitignore` | Three-way merge: your lines stay |
| Guard | `scripts/guard/`, `gate.yml`, `guard.yml`, `.agent/gate.py`, `.agent/board.py`, `tools/tokens.mjs`, `.agent/guard.lock`, `.claude/settings.json` | Nothing. `guard/install.py`, with Pedro's yes |
| Product | `README.md`, `backlog/`, `www/`, `tests/`, `docs/`, `design/look.toml`, `marketing/`, `portfolio/`, `media.toml`, `capacitor.config.json`, `fastlane/`, `android/` | Never written over. A file you delete in `backlog/`, `www/` or `tests/` stays deleted |

One line that an update adds to a product file: "Project template updated to vX", last under `[Unreleased]` in `docs/CHANGELOG.md` (the gate asks for it). An update that brings only the new commit in `.copier-answers.yml` writes none.

## An old repo takes the pipeline (step P12)
On a branch, in a clone of the toolkit next to the repo:
```
python3 <toolkit>/template/adopt.py <repo>
```
One command, each step that a script can do; it writes only in `<repo>`, commits and pushes nothing, keeps the line ends and the last newline of each file, and a second run changes nothing more. For a repo with private data write `paths.data` in its profile first (`guard/README.md`): no name from there is then listed. `--no-guard` leaves the guard files alone, for a session with the deny rules. It needs `copier==9.19.1` (`pip install`, or `uvx`), git and, for the token check, Node.

| Step | What it does |
|---|---|
| Template | `copier copy` with `adopt=true` and the **targets that the repo shows**: web, and Android when it has `android/`, `<folder>/android/app/` (then also `[release] android` in the profile) or a `capacitor.config.*` (the app id is read from that file). By hand the command was `... -d adopt=true -d name=<repo> -d "targets=[web, android]" gh:apcanario/toolkit .`: without `targets` an Android repo is recorded as web |
| Guard | `guard/install.py`: one run. With `design/tokens.json` also `tools/tokens.mjs`, locked |
| Board | `docs/BACKLOG.md` to one file for each row in `backlog/`: a row is a top-level list item or a table row. `done` and `dropped` come from the heading (Done, Closed; Dropped, Rejected, Withdrawn) or a ticked box; each other row is `inbox`. Text that is no row goes to `backlog/README.md`. It compares each old line with the new view and prints `lines lost: 0`, or the lines |
| Gate | `.agent/gate.toml` when there is none: `unit.full` from `commands.check` (as `sh -c '...'` when it is a chain), else `npm test`, else `npm run check`; each file in `docs` or `force`; a file that no standard list covers is named. With `type = "text"` a folder that no program names goes to `docs`. Markdown outside `docs/` is content only when a workflow deploys. With a `gate.toml`: the missing standard globs, and the files in no list |
| Profile, scripts | `commands.gate`, `paths.backlog`; the scripts `gate` and `tokens:check` (only when the committed CSS is what the token file gives); `.gate/` in `.gitignore`; `CLAUDE.md` and a changelog when missing; one changelog entry |
| Deploy filter | The lines for the guard, the template and the board in each workflow that deploys. `docs/**`, `design/**`, `portfolio/**`, `**/*.md` only in a workflow with no filter yet, and only when no script, no `package.json` and no deploy workflow of the repo names that folder or reads Markdown. A filter that a person wrote is not changed for these four: the list says so |
| Changed workflows | A deploy workflow that got a filter line is from then on read whole by actionlint and zizmor in the check `gate` (`drift.py --fix` has the same effect). `adopt.py` pins each `uses:` for which the toolkit has a pin of the same major version (`actions/checkout@v4` becomes the commit of v4.4.0), and names each other one with file and line, and each file with no top-level `permissions:`. Those are by hand: `git ls-remote --tags https://github.com/<owner>/<name>` gives the commit. Each checkout there gets `persist-credentials: false`; in a workflow that uses git later it is only listed |
| Listing | An Android repo with text in `store/` is told to move it to `fastlane/metadata/android/<locale>/` (`title.txt`, `short_description.txt`, `full_description.txt`): the Play length checks read only that folder |
| Checks | `verify.sh`, `install.py --check`, and the comparisons of `drift.py` that need no vault |

It ends with **DECIDE BY HAND**: what is `ready` on the board, what waits for Pedro, the named files of `gate.toml`, a filter line that it did not dare to add, the nightly run or its reason, the router text (the vault has it: `drift.py --fix`), the rest of the changelog entry. Tried on scratch copies of ten repos: `docs/NEXT.md`.

The copy also writes the release files (`release/README.md`) for a repo with a version or `android/`; else `[on_purpose]` `release` says why not.

`adopt=true` writes no app file and no `AGENTS.md`, `CLAUDE.md`, `.agent/profile.toml`, `package.json`, `.gitignore`, `capacitor.config.json`, deploy workflow, board or changelog. An update of an old repo writes its changelog line too: under `[Unreleased]`, else as a dated entry before the first one.

## Release
No tag is needed. A product is behind when `copier.yml` or `template/` changed after its commit (`drift/`).

## Tests
`python3 -m unittest` in `template/` (`test_template.py` and `test_adopt.py`; the parts with a real product need `copier==9.19.1`; CI installs it).
