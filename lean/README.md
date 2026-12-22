# lean

Shows the code a repo could lose: unused, duplicated or not needed. It reports only; it never changes code.

```bash
python3 lean/report.py <repo>                 # writes <repo>/docs/lean-report.md
python3 lean/report.py <repo> --exclude 'fixtures/*' --out lean.md
```

Needs Python 3.11+, git, Node 22.19+ (`npx`), and `pipx` (`uvx` is used when `pipx` is absent). First run downloads tools.
Stack is detected. JS/TS: knip, jscpd, size-limit (only if a bundle is built). Python: ruff (F401, F811, F841), vulture, deptry.
Versions are pinned at the top of `report.py`; the measured repo gains no dependency. Run `npm ci` in it first.

- Not counted: the files that `guard/install.py` copied from the toolkit (the names in `.agent/guard.lock`: the guard, `gate.py`, `board.py`, `tools/tokens.mjs`). They are changed in the toolkit.
- A tool that cannot run stops the report: exit 2, a message, no file.
- "Likely false positives" are not counted. For a file knip cannot see, add an `entry` to its config, not an ignore.
- "Unused" is a claim to check, not a proof: a deletion is proved by the gate.
- Scores are fixed per kind of finding; priority = (impact + risk) x (6 - effort), risk = harm of keeping the code.
- `[budget]` in the report is a proposal for `.agent/profile.toml`; the tool does not write it.
- Tests: `python3 -m unittest` in `lean/` (they use the real tools, so they need the network once).
