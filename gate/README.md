# gate

Lean test gate: from the files changed since a base ref, run only what they can break. Standard library, Python 3.11+.

1. Copy `gate/gate.py` into your repo's tools, or call it from a toolkit checkout pinned to a tag.
2. Write `.agent/gate.toml` (example: `adopt/rstr.gate.toml`). Keys: `gate.docs` (changed files that need nothing),
   `gate.force` (full unit suite and every part: package.json, vite/vitest config, test helpers), `gate.source`
   (files given to `vitest related`), `gate.shared` (hashed into every part), `unit.typecheck|related|full`,
   `unit.map` (a file a test reads by path -> that test), `smoke.build|command|parts_env|parts|default|default_for|map`
   (changed-file glob -> parts), `seed.small` (env of the small seed tier), `quarantine.parts|tests`.
3. Add `.gate/` to `.gitignore`. The smoke script must read the part from `smoke.parts_env` and the seed count from an
   env variable; if it only takes a constant, patch it (example: `adopt/rstr.patch`).
4. Row gate, each agent, each row: `python3 gate.py plan --base <commit before the row>` to see the plan, then
   `python3 gate.py run --base <same>`. Docs-only: nothing runs. Exit 1 on any failure.
5. Full run (GitHub Actions, nightly, never in a chat): `gate.py run --full`, or `--full --part <name>` per matrix cell.
6. Ledger: `.gate/ledger.json` keeps per step its fingerprint (hash of its files, command and env), result and seconds.
   A step green on its fingerprint is skipped, so a run killed by a restart resumes. `--fresh` ignores it.
7. Quarantine: a flaky part or test file goes in `quarantine` only with a dated line and two failing runs. The row
   gate leaves it out and names it; the full run still runs it.
8. Tests: `python3 -m unittest` in `gate/`.

Measured on rstr in step B1 (2026-12-21): see `adopt/rstr-measure.md`.
