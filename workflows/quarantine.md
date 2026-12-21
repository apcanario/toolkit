# Quarantine rule

A flaky check must not block a row, and a real regression must not be hidden. Quarantine is the controlled middle ground.

## When a check may be quarantined

A smoke part or unit test file may go on the quarantine list **only** when both conditions hold:

1. **A dated line** (`YYYY-MM-DD`) naming the check and what failed.
2. **Two failing runs** linked or identified (one rerun to confirm the check is flaky, not a one-off crash and not a regression introduced by the current change).

Never quarantine a check after a single failure. Never quarantine a deterministic failure caused by your change.

## What quarantine does

`toolkit/gate/gate.py` reads `[quarantine]` from `.agent/gate.toml`:

- **Row gate (`gate.py run --base <ref>`):** skips every part in `quarantine.parts` (and names it in `plan.quarantined`) and passes `--exclude` for every test file in `quarantine.tests`. A quarantined check never blocks a row.
- **Nightly full run (`gate.py run --full`):** ignores `[quarantine]` and runs every part and every unit test at `GATE_TIER=full`. Failures appear in `.gate/ledger.json` and on the `"Full run failed"` GitHub issue.

## How to record a quarantined check

Update two places in the same commit:

1. `.agent/gate.toml` under `[quarantine]`, with an inline dated comment naming the two failing runs:

```toml
[quarantine]
# 2026-12-21: part "app" timed out on [data-more="t5"] — runs #101, #102 (flaky, passes on parent)
parts = ["app"]
# 2026-12-21: tests/flaky.test.ts — runs #104, #105
tests = []
```

2. The repo's changelog or process record (`docs/CHANGELOG.md` or `docs/PROCESS.md`): one dated line with the check name, the two failing run links or IDs, and the suspected cause.

## How a check leaves quarantine

1. Fix the root cause of the flake (or remove the check if it tests nothing useful).
2. Prove it passes in the nightly full run (or in two consecutive `gate.py run --full --part <name> --fresh` runs).
3. Remove the entry from `[quarantine]` in `.agent/gate.toml` and record the removal with a dated line in the changelog.
4. If a check stays quarantined for more than 14 days, add a backlog row to fix or delete it.
