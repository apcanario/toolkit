# narrative

Evidence ledger extractor (`ledger.py`) and deterministic fact gate (`factgate.py`) for project narratives and portfolio case studies. Python 3.11+ standard library only.

## Files

- `ledger.py` — extracts verbatim claim candidates from repo records into `portfolio/ledger.jsonl` and records the commit mark `last_read` in `portfolio/case.toml`.
- `factgate.py` — checks text, Markdown, or TOML files against `portfolio/ledger.jsonl` and `portfolio/facts-allow.txt`.
- `extract.py` — shared extractors for URLs, dates, quoted strings, numbers with units, proper names, and verbatim sentences.
- `test_narrative.py` — fixture tests covering ledger extraction, mark updates, fact checks, rounding failures, allowlists, and dropped-number warnings.

## Usage

### Build or append the evidence ledger

```bash
python3 narrative/ledger.py build --repo <path> --since <commit|none> --out portfolio/ledger.jsonl
```

- Reads `docs/CHANGELOG.md`, `docs/BACKLOG.md`, `portfolio/notes.md`, `docs/decisions/*.md`, and `git log` after `--since` (use `--since none` for full history; omit `--since` to read `last_read` from `portfolio/case.toml`).
- Relative `--out` paths resolve against `--repo`. Optional `--files <path>...` scans extra files or globs.
- Each JSONL row holds: `id` (stable 16-char hash), `text` (verbatim span, never rewritten), `source`, `locator` (`L<line>` or short commit SHA), `commit`, `kind` (`number`, `date`, `name`, `quote`, `decision`, `event`), and `label` (`Executed`, `Observed`, `Reported`, `Proposed`).
- Appends idempotently: a row whose `id` already exists is never written twice.

### Record the commit mark

```bash
python3 narrative/ledger.py mark --repo <path>
```

Writes or updates `last_read = "<HEAD>"` at the top of `portfolio/case.toml`, preserving existing comments and tables.

### Run the fact gate

```bash
python3 narrative/factgate.py check --ledger portfolio/ledger.jsonl --text portfolio/case.md portfolio/case.toml
```

- Extracts every number (with its measured unit), date, proper name, quoted string, and URL from the checked files.
- Each item must appear in the ledger or in `portfolio/facts-allow.txt` (auto-discovered beside `--ledger`, or passed via `--allow <file>`).
- Prints `PASS` (exit 0) when all items verify, or one `<file>:<line>: <kind> not found: <item>` line per failure (exit 1).
- Pass `--previous <file>...` (or edit a git-tracked file) to emit a `WARNING` (non-failing) for any ledger-backed number that appeared in the older text and was dropped from the new text.
