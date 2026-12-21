# Changelog

## 2026-12-21 — v0.3.0 (Step B1, tier rule)
- `gate.py` runs every step with `GATE_TIER=small` in the row gate and `GATE_TIER=full` in the full run (unit tests too, not only smoke parts). Decision of Pedro, 2026-12-21: one rule for every repo; a loop over seeds or cases uses its small count at `small`; a share check runs only at `full`.
- New key `unit.slow`: test files not yet on `GATE_TIER`; left out of the row gate, kept in the full run.
- `gate/README.md` states the rule; `gate/adopt/rstr-measure.md` records the decision; 21 tests.

## 2026-12-21 — v0.2.0 (Step B1)
- `gate/gate.py` (standard library, Python 3.11+): `plan --base <ref>` prints the plan as JSON (changed files, typecheck, unit command, smoke parts, seed tier, or `nothing` for docs-only); `run --base <ref>` executes it and writes `.gate/ledger.json` (per step: fingerprint, result, seconds; a step green on its fingerprint is skipped); `run --full [--part <name>]` for the nightly run.
- Config per repo in `.agent/gate.toml`: docs globs, force globs, source and shared globs, `unit.map` for tests that read files by path, smoke part map with a default part, small seed tier, quarantine.
- `gate/test_gate.py`: 20 tests on fixture git repos (docs-only, one source file, a force file, quarantine, by-path map, uncommitted files, full run, ledger skip and rerun).
- `gate/adopt/rstr.gate.toml`, `gate/adopt/rstr.patch` (adds `RSTR_SMOKE_N` to rstr's smoke, the config and `.gate/` in `.gitignore`; not applied to rstr), `gate/adopt/rstr-measure.md` (the measured runs).
- `.gitignore` for `__pycache__/` and `.gate/`. Version 0.2.0: `v0.1.0` was already the A4 skeleton tag.

## 2026-12-21 — v0.1.0 (Step A4)
- Created initial public skeleton: `gate/`, `verify/`, `narrative/`, `media/`, `tokens/`, `lean/`, `workflows/` (5-line README each).
- Added `README.md`, `AGENTS.md`, `CLAUDE.md`, `LICENSE` (MIT), `docs/NEXT.md`.
- Added minimal `package.json` and `pyproject.toml` so pinned-tag installs resolve for both Node and Python.
- Added `.github/workflows/ci.yml` to validate packaging and run unit tests per folder.
