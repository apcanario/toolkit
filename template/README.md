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
| Guard | `scripts/guard/`, `gate.yml`, `guard.yml`, `.agent/gate.py`, `.agent/board.py`, `.agent/guard.lock`, `.claude/settings.json` | Nothing. `guard/install.py`, with Pedro's yes |
| Product | `README.md`, `backlog/`, `www/`, `tests/`, `docs/`, `design/look.toml`, `marketing/`, `portfolio/`, `media.toml`, `capacitor.config.json`, `fastlane/`, `android/` | Never written over. A file you delete in `backlog/`, `www/` or `tests/` stays deleted |

One line that an update adds to a product file: "Project template updated to vX" under `[Unreleased]` in `docs/CHANGELOG.md` (the gate asks for it).

## An old repo takes the template (step P12)
On a branch, with a clean tree:
```
uvx --from copier==9.19.1 copier copy --trust --defaults --vcs-ref main -d adopt=true -d name=<repo> gh:apcanario/toolkit .
```
`adopt=true` writes no app file and no `AGENTS.md`, `CLAUDE.md`, `.agent/profile.toml`, `package.json`, `.gitignore`, deploy workflow, board or changelog. It adds `.copier-answers.yml`, `design/README.md`, `docs/decisions/README.md`, `marketing/product.md`, `portfolio/` files that are missing, the guard (`install.py`: it merges `.claude/settings.json` and removes `.claude/hooks/print-next.sh`) and the release files (`release/README.md`). Router text and deploy filter: `drift.py --fix`. Board, gate and PWA check: step P12 by hand. Compare the build before and after.

## Release
No tag is needed. A product is behind when `copier.yml` or `template/` changed after its commit (`drift/`).

## Tests
`python3 -m unittest` in `template/` (the second part needs `copier==9.19.1`; CI installs it).
