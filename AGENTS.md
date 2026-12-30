# AGENTS.md — apcanario/toolkit

## Privacy rule (hard limit)

This repository is **PUBLIC**.
- Never add private data, credentials, tokens, or personal details.
- Never copy any file or excerpt from `apcanario/personal-assistant-vault`.
- No person's name other than Pedro's may appear in code, docs, tests, fixtures or commit messages.

## Pipeline router

Follow `system/pipeline/router.md` in `apcanario/personal-assistant-vault` when the vault is attached. Work on a branch, run the checks below before pushing, and end every session by updating `docs/NEXT.md`.

All text for Pedro follows the Minto Pyramid Principle: the main point first, then at most three points that do not overlap, then the proof under each.

## Layout

- `gate/` — lean test gate (step B1)
- `verify/` — Playwright + axe-core rule pack (step C1)
- `narrative/` — evidence ledger and fact gate (step E1)
- `media/` — stills (step F1) and motion capture (step F3)
- `tokens/` — Design Tokens 2025.10 schema, extractor and builder (step G1)
- `ui/` — component kit: components, token contract, token files, gallery (step G6)
- `ui/product/` — the library as a folder for strangers: its name, version, changelog, backlog and public texts, and the command that builds the folder (step DS-5)
- `ui/make/` — the page "Make your kit": a person changes the look of the parts and takes a zip that works (step LOOK-GEN)
- `engines/` — small modules with no look that apps take by copy: the rules, the check, the engines (step EN)
- `design/` — three drawn directions of a look, the lock of one, and the drift checks (steps P9, S11); `design/md/`: each look as a DESIGN.md, made by `make.py`
- `lean/` — lean code report and budgets (step H1)
- `workflows/` — reusable GitHub Actions templates (step B2)
- `board/` — one file per backlog item, `WAITING.md` and `next.md` sweep (step P5)
- `guard/` — required checks, session hooks, ruleset and installer for every repo (step P6)
- `drift/` — how far each repo is from the standard, and its gate and full-run times (step P7)
- `template/` — the `copier` template of a new product: a page, an app, a site or an engine; `copier.yml` is at the root (step P2). `adopt.py`: an old repo takes the pipeline (step P12)

## The record

`portfolio/notes.md` is the record of the library, for a later case study. A row that changes `ui/` adds its block there in the same pull request: what changed, the decision and what lost, the numbers with their file or commit, what went wrong, the best picture. Facts only. A new part brings its guide too: `ui/guide.md`.

## Checks and CI

CI (`.github/workflows/ci.yml`) runs on every pull request and on `main`:
1. Packaging checks: `npm pack --dry-run` and `pip install --no-deps .`.
2. Per-folder unit tests across all folders with Python or Node tests (passes when a folder has no tests yet).

## Releases

Consuming repos pin a git tag (`#v0.5.0` for npm, `@v0.5.0` for pip). Bump `package.json`, `pyproject.toml`, `CHANGELOG.md` and the README install example together when cutting a new tag.
