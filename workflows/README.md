# workflows

Reusable GitHub Actions workflow templates and rules for Pedro's repos. Copy into a repo when adopting the lean gate (`gate/`).

- `paths-ignore.md` — deploy filter block (`paths-ignore`) for Pages, APK and AAB workflows, plus the rule for Markdown-content sites (`wado-ryu`, `bielsko26`, `learning`).
- `full-nightly.yml` — copy to `.github/workflows/full-nightly.yml`. Scheduled + `workflow_dispatch` full run (`gate.py run --full` with `GATE_TIER=full`) in a `fail-fast: false` matrix of smoke parts, merges and uploads `.gate/ledger.json`, and opens or updates one GitHub issue named `"Full run failed"` when a step fails, or when the run took longer than `budget.full_minutes` of `.agent/profile.toml` (the issue names the slowest step and the `board.py add` command for the next session). The actions are pinned by commit, no checkout keeps the token, and only the job `report` can write issues.
- `quarantine.md` — rule for flaky checks: requires a dated line and two failing runs; skipped in the row gate, always run in the nightly.
