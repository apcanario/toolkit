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

- Extracts every number (with its measured unit), date, proper name, quoted string, and URL from the checked files. The next section has the forms.
- Each item must appear in the ledger or in `portfolio/facts-allow.txt` (auto-discovered beside `--ledger`, or passed via `--allow <file>`).
- Prints `PASS` (exit 0) when all items verify, or one `<file>:<line>: <kind> not found: <item>` line per failure (exit 1). A file that cannot be read, such as a TOML file that is not valid, is an error (exit 2).
- Pass `--previous <file>...` (or edit a git-tracked file) to emit a `WARNING` (non-failing) for any ledger-backed number that appeared in the older text and was dropped from the new text.

## The forms it reads

The ledger and the text go through the same extractors, so a fact may have one form in the record and another in the text.

- **Numbers.** `41173`, `41,173`, `41k`, `2.5M`, `3bn`, `41 thousand`, `$41k`, `53%`, `53 min`, `4173x`, `x4173`, `10 x 20 px`, `5.6:1`, `v1.2.3`, `41st`, and each number of `1/4173` and `3-5 days`. A scale is multiplied out: `41k` is `41,000`, not `41,173`. A rounded number fails.
- **Numbers in words.** From eleven up, with `hundred`, `thousand`, `million`, `billion` and `dozen`. `two` to `ten` only with a unit (`ten weeks`).
- **Multipliers.** `53x` needs `53x`, `53 times` or `53-fold` in the ledger. `53 minutes` does not back it.
- **Quotes.** Double, single, curly and low marks, guillemets, over the lines of one paragraph too. Four words or more in italics. Each line of a blockquote, without the attribution. Emphasis and code marks are ignored in the comparison. An apostrophe is not a quote.
- **Names.** Words with a capital in the prose, and in inline code that holds words (`Zephyr`), not a path or a command.
- **Dates.** `2026-05-03`, `3 May 2026`, `May 2026`, `3 May`, `May 3`, `3rd of May`. A day with no year needs that day in one of the years that the file names, or, if it names none, that the other checked files name.
- **TOML.** Every value, read with `tomllib`. The keys in `TOML_META_KEYS` are skipped. Comments and key names are not read.

A caller of `item_in_ledger` passes the years of the text as `years`. Without them, a day with no year passes on that day of any year.

## The gate does not see

These pass with no finding. `test_stated_gaps` has one of each. A person must read for them.

- **A name in lower case** (`zephyr labs`). Nothing tells it from an ordinary word.
- **A name in inline code** that is part of a command or a path, or that is all capitals (`npm run Zephyr`, `ZEPHYR`).
- **Speech with no marks** (`He said it never ran`), **one word in single quotes**, and **italics of one to three words**: these are mostly emphasis and labels.
- **`one` to `ten` in words with no unit** (`two of the ten testers`), and `one` with a unit.
- **A size with no number** (`thousands of users`, `twice`, `half`), and **an ordinal in words** (`the twentieth run`).
- **A number joined to letters** (`v47`, `P3`), or after `:`, `.` or `-` (`port:4173`).
- **A weekday**, and **a date with slashes** (`03/05/2026` is read as three numbers).
- **`3 May` when no checked file names a year**, if the ledger has 3 May of any year.
- **A true fact in the wrong place.** The gate asks if the item is in the record, not if the sentence is true: `53 users` passes when the record has `53 tests`.
