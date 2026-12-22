# Next

Skeleton complete (`v0.1.0`, 2026-12-21, step A4). Gate built with `GATE_TIER` rule (`v0.3.0`, 2026-12-21, step B1): `gate/`. Workflow templates built (2026-12-21, step B2): `workflows/` (`paths-ignore.md`, `full-nightly.yml`, `quarantine.md`). Narrative ledger and fact gate built (`v0.4.0`, 2026-12-21, step E1): `narrative/` (`ledger.py`, `factgate.py`, `extract.py`). Verify rule pack built (`v0.5.0`, 2026-12-21, step C1): `verify/`, 17 rules, each proved by a planted fault. Media kit stills built (`v0.6.0`, 2026-12-21, step F1): `media/` (`shots.py`, `card.py`, `sheet.py`, `icons.py`, `hashes.py`), 19 tests, two fixture runs give equal hashes.

Tokens built (`v0.7.0`, 2026-12-22, step G1): `tokens/` (`extract.py`, `contrast.py`, `build.mjs`), Style Dictionary 5 chosen.

Lean report built (`v0.8.0`, 2026-12-22, step H1): `lean/report.py`. First real run: esc, 13 findings, 4 of 2,307 lines, 1 duplicate block, 0 unused dependencies (after `npm ci`).

Board built (`v0.9.0`, 2026-12-22, step P5): `board/`. The `ram` pilot is open: convert `docs/BACKLOG.md` into `backlog/` files with no row lost (compare the full text of each row), then `board.py view`, `next`, `check`.

## Open from H1 (for adoption in a repo)
- Run `npm ci` before measuring: without `node_modules`, knip reports command-only devDependencies.
- The budget in the report is a proposal; a person copies it to `.agent/profile.toml`.
- `full_minutes` needs a `.gate/ledger.json` from a full run; the ledger does not record the tier.

## Open from G1 (for adoption in a repo)
- The portfolio's dark pairs `--hi-fg/--hi-bg` and `--stamp-fg/--stamp-bg` have a transparent ground: add `"under": "ground"` to both after extraction.
- All tokens are `primitive`: a person accepts or refuses the semantic names in `tokens-report.md`.
- The builder prints the custom properties only. `color-scheme` and all rules stay in the repo's CSS.

## Unblocked toolkit steps (tracked in vault `system/restructure/RUNSHEET.md`)
- `C2` — Old and new verify side by side in portfolio; agreement table (C-laptop, Sonnet). Portfolio config: `verify/README.md`, "The portfolio's old thresholds".
- `C4` — Inventory of learning's 4,459-line verify (G-cloud, Neon).
- `F2` — Pilot the stills in ram; hash check of the icons (C-cloud, Sonnet; needs D1 too).
- `F3` — Motion: `seek(t)` contract and frame capture in `media/` (C-cloud, Opus).

## Open from B1 (for B3/B4; decided 2026-12-21: the `GATE_TIER` rule, `gate/README.md` step 3)
- rstr: `vitest related` on one engine file selects every test file (51 min); the row gate cannot meet 10 minutes there without a seed count for the unit tests too. See `gate/adopt/rstr-measure.md`.
- rstr: the 20-seed tier fails smoke part `e1` on its layer-share ceilings (calibrated at 200 seeds; at 200 it passes). See `gate/adopt/rstr-measure.md`.

## Open from C1 (for C2)
- contrast: axe `color-contrast` takes 3:1 for large text (24 px, or 18.66 px bold); the old tool took 4.5:1 for all text. A large text between 3:1 and 4.5:1 is an expected "old yes, new no" row.
- rhythm: the pack's default is 6 px (the brief); the portfolio's old tool used 16 px. C2 must set `thresholds.rhythm: 16`.
- targets, console, print are new rules: the old tool has no column for them.
- motion runs once per theme at every width with one screenshot pair at the last width; the old tool took a screenshot pair at every width.

## Open from F1 (for F2)
- Chromium: pip's Playwright 1.66.1 wants Chromium revision 1260; this cloud ships 1243. `common.browser()` falls back to `/opt/pw-browsers/chromium`. CI installs the matching build with `npx playwright install`.
- `icons.py` real run (the `@capacitor/assets` call) was not run through the wrapper: it needs an `android/` project. Checked by hand that `@capacitor/assets@4.0.0` runs on a 1,024 px source in a project with that folder. F2 proves it on ram.
- Read-only look at the old per-repo scripts (`ram/tools/play-shots.js`, `groovebox/tools/shots.py`, ...) was not done: those repos are not attached. F2 and F6 must check each screen list against them.
