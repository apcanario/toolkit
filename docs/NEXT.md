# Next

Skeleton complete (`v0.1.0`, 2026-12-21, step A4). Gate built with `GATE_TIER` rule (`v0.3.0`, 2026-12-21, step B1): `gate/`. Workflow templates built (2026-12-21, step B2): `workflows/` (`paths-ignore.md`, `full-nightly.yml`, `quarantine.md`). Narrative ledger and fact gate built (`v0.4.0`, 2026-12-21, step E1): `narrative/` (`ledger.py`, `factgate.py`, `extract.py`).

## Unblocked toolkit steps (tracked in vault `system/restructure/RUNSHEET.md`)
- `C1` — Shared Playwright + axe-core rule pack in `verify/` (C-cloud, Opus).
- `F1` — Media kit (stills) in `media/` (C-cloud, Sonnet).
- `G1` — Token schema, extractor and builder trial in `tokens/` (G-cloud, Neon).
- `H1` — Lean report tool and budgets in `lean/` (G-cloud, Neon).

## Open from B1 (for B3/B4; decided 2026-12-21: the `GATE_TIER` rule, `gate/README.md` step 3)
- rstr: `vitest related` on one engine file selects every test file (51 min); the row gate cannot meet 10 minutes there without a seed count for the unit tests too. See `gate/adopt/rstr-measure.md`.
- rstr: the 20-seed tier fails smoke part `e1` on its layer-share ceilings (calibrated at 200 seeds; at 200 it passes). See `gate/adopt/rstr-measure.md`.
