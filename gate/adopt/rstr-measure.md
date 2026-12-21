# rstr: the gate measured (step B1, 2026-12-21)

Scratch clone of `apcanario/rstr` (depth 50), cloud container with 4 cores and Chromium 158. For each commit: a branch at
its parent, `rstr.patch` applied and committed, the commit cherry-picked on top, then `gate.py run --base <patch commit>`
from an empty ledger. Small seed tier: `RSTR_SMOKE_N=20 RSTR_LOGO_N=20`.

| Commit | Kind | Changed | Gate ran | Gate seconds | Result |
|---|---|---|---|---|---|
| `3ba95e6` | docs-only | `docs/PROCESS.md` | nothing | 0 | pass |
| `8dabe87` | UI style (`src/app/app.css` + app files) | 8 files | typecheck 1; unit 1151 (6 files, 84 tests); build 1; part `app` 310 | 1464 | fail (`app`) |
| `c910ea5` | engine (`src/engine/logo.ts`) + `tools/smoke.py` | 2 files | typecheck 1; unit 3085 (35 files, 711 tests); build 1; part `e1` 325; part `logo` 98 | 3509 | fail (`e1`) |

No rstr commit in the last 50 touches one style file alone; `8dabe87` is the smallest real commit that changes `app.css`.

## What the extra runs showed
- **Ledger resume:** the engine commit run again with its ledger: typecheck, unit and `logo` skipped, only `e1` rerun: 295 s.
- **`e1` failure is the seed tier, not the commit.** At 20 seeds, `e1` fails 22 layer-share ceilings on the parent commit too
  (same 22 lines). At the default 200 seeds on the parent it passes in 1731 s (Vaporwave 1:1: 87 of 900 layers, 9.7%,
  against 31 of 82, 37.8%, at 20 seeds). The ceilings are shares calibrated at 200 seeds; the first 20 seeds draw a heavier mix.
- **`app` failure:** the same click timeout (`[data-more="t5"]`) in two runs on `8dabe87` (310 s, 733 s); on its parent
  `app` passes once in 1206 s. rstr's PROCESS.md records `app` as flaky. Not proven a regression of `8dabe87`.
- **Unit tests at the engine commit:** that commit has 35 test files; `vitest related src/engine/logo.ts ...` selected
  all 35. The gate ran the full unit suite there, so it missed nothing on the unit side. Not run: `e1` at 200 seeds on the
  engine commit itself.

## Against the 10-minute target
- Docs-only: met (0 s).
- Style: missed, about 39 min if `app` passes (unit 1151 s + `app` 1206 s). The unit part costs half: `vitest related`
  selects six test files (84 tests), and rstr's tests loop over many seeds each.
- Engine: missed, about 56 min (unit 3085 s). The cost is `vitest related`: an engine file is imported by every test.
- To reach 10 minutes rstr needs a seed count for its unit tests as well as its smoke, and a per-part seed floor where a
  check holds a share (e1 layer ceilings need 200 seeds). Both are changes to rstr's checks: a decision for step B4.

## Decision after the measurement (Pedro, 2026-12-21)
One universal rule: `GATE_TIER` (see `gate/README.md`, step 3). The gate sets it from v0.3.0. Step B4 converts rstr:
its unit tests and smoke read `GATE_TIER`, share checks such as `e1`'s layer ceilings run only at `full`, and
`rstr.patch` (written before the decision, with `RSTR_SMOKE_N`) is replaced. B4 must show the engine commit under 10 minutes.
