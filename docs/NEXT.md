# Next

Skeleton complete (`v0.1.0`, 2026-12-21, step A4). Gate built with `GATE_TIER` rule (`v0.3.0`, 2026-12-21, step B1): `gate/`. Workflow templates built (2026-12-21, step B2): `workflows/` (`paths-ignore.md`, `full-nightly.yml`, `quarantine.md`). Narrative ledger and fact gate built (`v0.4.0`, 2026-12-21, step E1): `narrative/` (`ledger.py`, `factgate.py`, `extract.py`). Verify rule pack built (`v0.5.0`, 2026-12-21, step C1): `verify/`, 17 rules, each proved by a planted fault. Media kit stills built (`v0.6.0`, 2026-12-21, step F1): `media/` (`shots.py`, `card.py`, `sheet.py`, `icons.py`, `hashes.py`), 19 tests, two fixture runs give equal hashes.

Tokens built (`v0.7.0`, 2026-12-22, step G1): `tokens/` (`extract.py`, `contrast.py`, `build.mjs`), Style Dictionary 5 chosen.

Lean report built (`v0.8.0`, 2026-12-22, step H1): `lean/report.py`. First real run: esc, 13 findings, 4 of 2,307 lines, 1 duplicate block, 0 unused dependencies (after `npm ci`).

Board built (`v0.9.0`, 2026-12-22, step P5): `board/`. The `ram` pilot is open: convert `docs/BACKLOG.md` into `backlog/` files with no row lost (compare the full text of each row), then `board.py view`, `next`, `check`.

Motion built (`v0.10.0`, 2026-12-22, step F3): `media/motion.py`. First real run: esc, Relax, 6 s, 780x1688, MP4 744,356 bytes, WebM 190,713 bytes; two runs give equal hashes for all 180 frames. The clip is on branch `restructure/F3-clip` (for step F4), not on `main`.

Component kit built (`v0.15.0`, 2026-12-22, step G6): `ui/`. Ten components, 93 token names, token files for rdr, ram, esc and an example, a gallery, a check. No app uses it yet.

Showcase built (`v0.19.0`, 2026-12-22, step G3): `tokens/showcase.py`, one page for a token file; `extract.py` names the sets by what they hold.

## Open from G3
- The portfolio pull request waits until more systems have a token file; it pins the toolkit merge commit.
- `learning` and `groovebox`: extract again with `--force` to get true set names; the built CSS does not change.
- No repo declares `@pairs`, so no showcase passes or fails a pair. None names type sizes.
- `ui/gallery/build.py` and `showcase.py` are not joined.

Directions built (`v0.18.0`, 2026-12-22, step P9): `design/`. Three looks to four pictures, the lock of the winner, and the drift checks. No product uses it yet.

New design systems built (`v0.20.0`, 2026-12-22, step G7): `design/new-system.py`, a short direction file to a token file, gallery and three screens. No product uses it yet.

## Open from G7
- Missing in the kit's names: `--k-row-radius`, a pressed and a hover colour, a success state; in `design/contract.json`: a case for title and display.
- A direction changes the look, not the layout: screens keep the order of the content.

## Open from P9
- P2 (project template) copies `design/design-baselines.yml` to `.github/workflows/` and the `[smoke]` lines of `design/README.md` to `.agent/gate.toml`.
- Nobody has checked `design/capacitor-checklist.md` on a device, and the lines with **[?]** need an official document. capacitorjs.com was not open to the build session.
- `design-baselines.yml` has not run in a repo yet. Its artifact cannot be downloaded in a cloud session that blocks `*.blob.core.windows.net`.
- A sticky panel over text is a `rhythm` finding of `verify/`. A direction cannot hold a picture or a drawing yet.

## Open from G6
- Pedro looks at the gallery (`ui/gallery/`, pictures in `ui/gallery/shots/`) and says which look is right.
- Names that the three looks ask for and the contract does not have: pressed ground (rdr), line between tabs and border of a tab (ram, rdr), text size per component (rdr, ram), border and shadow of the segmented ground (esc). Add a name only when an app adopts the component that needs it.
- esc: white text on its teal ground is under 4.5:1 in many places. This is the look of the app today, not a fault of the kit.

Contrast repaired (`v0.11.0`, 2026-12-22, step C3 repair): `verify/` computes the HTML text that axe leaves undecided. On the portfolio site 0 findings; what is left not measured is SVG text only (3,544 cases on 12 pages). To unblock C3, pin the portfolio to the merge commit of this step. Repos that copied `workflows/full-nightly.yml` need `include-hidden-files: true` on their ledger uploads.

Guard built (`v0.14.0`, 2026-12-22, step P6): `guard/`. Tried on a local copy of `ram`: `verify.sh` 41 to 48 s with tests, 0.1 s docs only; on `rdr` 1.7 s.

Fact gate gaps closed (`v0.17.0`, 2026-12-22, step E1 gaps): `narrative/`. What it still does not see is in `narrative/README.md`. The portfolio takes it with new copies of `extract.py` and `factgate.py` and new pins.

## Open from P6
- The pilot is in `ram` (its pull request 7). `gate` works: 89 s for code, 5 s for docs. `guard` needs the policy that `guard/ruleset.sh --apply ram` makes: Pedro's laptop, `guard/README.md` step 6.
- Then a second pull request in `ram`: the new `full-nightly.yml` and `dependabot.yml`, `install.py` again.
- Only GitHub can prove: the policy, `guard` red without the label and green with it, a blocked merge, Windows Git Bash.
- This repo does not run the guard on itself. Dependabot for `guard/files/.github/workflows` and `workflows/` needs an entry in this repo's `.github/dependabot.yml`.
- A file that is only in `gate.shared` still plans "nothing" (`gate/gate.py`).

## Open from F3
- esc's hook is an open pull request (branch `restructure/F3`): the app ships it, so Pedro merges it. Until then, record esc from that branch.
- A 6 s clip at 780x1688 takes about 2 minutes on 4 cores.

Board fixes from the review (`v0.13.0`, step P5): `board/`. `ram` keeps a copy of `board.py` in `.agent/`; copy the new one after the merge.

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

## Open from B1 (for B3/B4; decided 2026-12-21: the `GATE_TIER` rule, `gate/README.md` step 3)
- rstr: `vitest related` on one engine file selects every test file (51 min); the row gate cannot meet 10 minutes there without a seed count for the unit tests too. See `gate/adopt/rstr-measure.md`.
- rstr: the 20-seed tier fails smoke part `e1` on its layer-share ceilings (calibrated at 200 seeds; at 200 it passes). See `gate/adopt/rstr-measure.md`.

## Open from C1 (for C2)
- contrast: the rule (axe, and the pack's own computation) takes 3:1 for large text (24 px, or 18.66 px bold); the old tool took 4.5:1 for all text. A large text between 3:1 and 4.5:1 is an expected "old yes, new no" row.
- rhythm: the pack's default is 6 px (the brief); the portfolio's old tool used 16 px. C2 must set `thresholds.rhythm: 16`.
- targets, console, print are new rules: the old tool has no column for them.
- motion runs once per theme at every width with one screenshot pair at the last width; the old tool took a screenshot pair at every width.

## Open from F1 (for F2)
- Chromium: pip's Playwright 1.66.1 wants Chromium revision 1260; this cloud ships 1243. `common.browser()` falls back to `/opt/pw-browsers/chromium`. CI installs the matching build with `npx playwright install`.
- Read-only look at the old per-repo scripts (`ram/tools/play-shots.js`, `groovebox/tools/shots.py`, ...) was not done: those repos are not attached. F2 and F6 must check each screen list against them.

Drift page built (`v0.21.0`, 2026-12-22, step P7): `drift/drift.py`; the job `gate` has time limits.

## Open from P7
- After the merge, each repo with the guard is behind: `guard/install.py`, label `guard-change`. Their `full-nightly.yml` copies need the new template for the budget check.
- The time limits are not yet seen on GitHub Actions in a repo with the guard.

Token CSS check built (`v0.23.0`, 2026-12-22, step G4): `tokens/check.mjs` (build and check in one file), `tokens/capture.mjs`. Recipe: `tokens/README.md`, "Adopt step 2".

## Open from G4
- `rdr` has its own `tests/tokens.test.mjs` and proof script; replace them with a copy of `check.mjs` and a states file.
- `design/README.md` still lists `style-dictionary` in a product's `devDependencies`; nothing needs it. `design/check.py lint` compares `design/tokens.css`; an app that ships the CSS has it outside `design/`.

Gaps of the pilot closed, and `template/adopt.py` (`v0.24.0`, 2026-12-22, step P12): one command for an old repo. `CHANGELOG.md` lists the eleven repairs.

## Open from P12
`adopt.py` on scratch copies (not pushed), 22 Dec 2026. "By hand" counts the lines of DECIDE BY HAND without the two that every repo has (router text; commit and ruleset).

ADOPT_TABLE

- The recipe for the roll-out: `template/README.md`, "An old repo takes the pipeline". In short: branch, `adopt.py`, work the list DECIDE BY HAND, `npm ci` and `sh scripts/guard/verify.sh`, commit, pull request.
- Each repo that has the guard (ram, rdr) is behind after v0.24.0: `guard/install.py` again. rdr then has `tools/tokens.mjs` in its lock.
- `adopt.py` reads a row as a top-level list item or a table row. It does not know which table is an index of other rows (rstr, groovebox: the bundle table), and it makes each open row `inbox`.
- A repo whose check needs a server (shomen-sports) or Python Playwright (4rk4d3) gets a `gate.toml` that fails until the check can run on a clean machine.
- `drift.py` now names a guard repo with no nightly run. The vault's profile format does not know `[on_purpose]` yet.
- The vault's router text is not in this repo: `adopt.py` cannot repair `AGENTS.md`. `drift.py --fix` does, with the vault.
