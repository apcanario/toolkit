#!/usr/bin/env python3
"""Deterministic fact gate for project narratives and portfolio case studies.

    factgate.py check --ledger <file> --text <file>... [--allow <file>] [--previous <file>...]

Extracts every number (with its unit), date, proper name, quoted string and URL
from the text files and verifies each against the evidence ledger or an allowlist
file (default: facts-allow.txt beside the ledger, or portfolio/facts-allow.txt).

Output:
  - PASS (exit 0) when every extracted item is backed by the ledger or allowlist.
  - One line per item not found with file and line (exit 1) otherwise.
  - Also prints a WARNING (not a failure) for any number backed by the ledger
    that appeared in a previous version of the text and was dropped.

Python 3 standard library only.
"""
from __future__ import annotations

import argparse
import datetime
import json
import os
import re
import subprocess
import sys
import tomllib
import unicodedata
from collections import defaultdict, deque
from dataclasses import dataclass
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import extract  # noqa: E402

TOML_META_KEYS = {
    "id", "accent", "status", "key", "private", "local", "last_read",
    "lead_figure", "people", "source",
}

# One TOML value or key as written: multi-line strings first, then strings, then anything bare.
TOML_STRING_RE = re.compile(
    r'"""(?:\\.|[^\\])*?"{3,5}|\'\'\'.*?\'{3,5}|"(?:\\.|[^"\\\n])*"|\'[^\'\n]*\'', re.DOTALL
)
TOML_BARE_KEY_RE = re.compile(r"[A-Za-z0-9_-]+")
TOML_BARE_VALUE_RE = re.compile(r"[^,\]}#\n]+")
TOML_GAP_RE = re.compile(r"(?:\s|#[^\n]*)*")
MD_BLOCK_START_RE = re.compile(r"^(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|\|)")
MD_IMAGE_RE = re.compile(r'^!\[([^\]]*)\]\([^)\s]+(?:\s+"([^"]*)")?\)\s*$')


@dataclass(frozen=True)
class LedgerIndex:
    urls: set[str]
    full_dates: set[str]      # YYYY-MM-DD
    ym_dates: set[str]        # YYYY-MM
    md_dates: set[str]        # --MM-DD
    numbers: set[tuple[str, str]]  # (norm_value, canonical_unit)
    number_values: set[str]   # norm_value regardless of unit
    corpus_lower: str         # all ledger row texts concatenated, lowercased
    corpus_norm_quote: str    # normalized for quote substring matching
    yearless_dates: frozenset[str] = frozenset()  # --MM-DD written without a year in a row


@dataclass(frozen=True)
class Allowlist:
    exact: set[str]           # lowercased raw entries
    names: set[str]           # lowercased names
    urls: set[str]
    dates: set[str]
    numbers: set[tuple[str, str]]
    number_values: set[str]
    quotes: set[str]


def load_ledger(path: Path) -> LedgerIndex:
    urls: set[str] = set()
    full_dates: set[str] = set()
    ym_dates: set[str] = set()
    md_dates: set[str] = set()
    numbers: set[tuple[str, str]] = set()
    number_values: set[str] = set()
    yearless: set[str] = set()
    texts: list[str] = []
    quote_rows: list[str] = []

    with path.open("r", encoding="utf-8") as fh:
        for lineno, raw_line in enumerate(fh, start=1):
            line = raw_line.strip()
            if not line:
                continue
            try:
                row = json.loads(line)
            except json.JSONDecodeError as exc:
                raise ValueError(f"{path}:{lineno}: invalid JSON: {exc}") from exc
            # json.loads has read the \\uXXXX escapes; NFC makes "e" with an accent one character.
            text = unicodedata.normalize("NFC", str(row.get("text", "")))
            if not text:
                continue
            # The quote rows of ledger.py repeat a part of the row before them: kept apart, so that a
            # quote over two lines of the record is still one run of words.
            (quote_rows if row.get("kind") == "quote" else texts).append(text)
            ext = extract.extract_all(text)
            for item in ext["url"]:
                urls.add(item.norm)
            for item in ext["date"]:
                if item.norm.startswith("--"):
                    md_dates.add(item.norm)
                    yearless.add(item.norm)
                elif len(item.norm) == 7:
                    ym_dates.add(item.norm)
                else:
                    full_dates.add(item.norm)
                    ym_dates.add(item.norm[:7])
                    md_dates.add("--" + item.norm[5:])
            keys = extract.number_keys(text, ext["number"])
            numbers |= keys
            number_values |= {norm for norm, _unit in keys}

    joined = "\n".join(texts + quote_rows)
    corpus_lower = extract.normalize_marks(joined).lower()
    corpus_norm_quote = extract.normalize_quote(
        "\n".join(extract.BLOCKQUOTE_RE.sub("", t) for t in texts + quote_rows)
    )
    return LedgerIndex(
        urls=urls,
        full_dates=full_dates,
        ym_dates=ym_dates,
        md_dates=md_dates,
        numbers=numbers,
        number_values=number_values,
        corpus_lower=corpus_lower,
        corpus_norm_quote=corpus_norm_quote,
        yearless_dates=frozenset(yearless),
    )


def load_allowlist(path: Path | None) -> Allowlist:
    exact: set[str] = set()
    names: set[str] = set()
    urls: set[str] = set()
    dates: set[str] = set()
    numbers: set[tuple[str, str]] = set()
    number_values: set[str] = set()
    quotes: set[str] = set()

    if path is None or not path.exists():
        return Allowlist(exact, names, urls, dates, numbers, number_values, quotes)

    for raw_line in unicodedata.normalize("NFC", path.read_text(encoding="utf-8")).splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        low = line.lower()
        exact.add(low)
        names.add(extract.normalize_marks(low))
        quotes.add(extract.normalize_quote(line))
        ext = extract.extract_all(line)
        for item in ext["url"]:
            urls.add(item.norm)
        for item in ext["date"]:
            dates.add(item.norm)
        keys = extract.number_keys(line, ext["number"])
        numbers |= keys
        number_values |= {norm for norm, _unit in keys}

    return Allowlist(exact, names, urls, dates, numbers, number_values, quotes)


def resolve_allowlist_path(ledger_path: Path, explicit: str | None) -> Path | None:
    if explicit is not None:
        p = Path(explicit)
        if not p.exists():
            raise FileNotFoundError(f"Allowlist file not found: {p}")
        return p
    beside = ledger_path.parent / "facts-allow.txt"
    if beside.exists():
        return beside
    cwd_default = Path("portfolio") / "facts-allow.txt"
    if cwd_default.exists():
        return cwd_default
    return None


def _toml_value_lines(literal: str, value: object, lineno: int) -> list[tuple[int, str]]:
    """The checkable text of one TOML value, a line of a multi-line string on its own line number."""
    if isinstance(value, bool):
        return []
    if isinstance(value, datetime.datetime):
        return [(lineno, value.strftime("%Y-%m-%d %H:%M"))]
    if isinstance(value, datetime.time):
        return [(lineno, value.strftime("%H:%M"))]
    if not isinstance(value, str):
        return [(lineno, str(value))]
    mark = literal[:3]
    if mark not in ('"""', "'''"):
        return [(lineno, value.replace("\n", " "))]
    out = []
    for offset, part in enumerate(literal[3:-3].split("\n")):
        if mark == '"""':
            if (len(part) - len(part.rstrip("\\"))) % 2:
                part = part[:-1]  # a backslash at the line end joins two lines
            part = tomllib.loads(f'v = """{part}"""')["v"]
        out.append((lineno + offset, part.replace("\n", " ")))
    return out


def _locate_toml(raw: str) -> list[tuple[tuple[str, ...], object, list[tuple[int, str]]]]:
    """(key path, value, its lines) for every scalar of a TOML text that tomllib accepts, in file order.

    tomllib gives values without lines. This walk only finds where each one is written.
    """
    found: list[tuple[tuple[str, ...], object, list[tuple[int, str]]]] = []

    def gap(i: int) -> int:
        return TOML_GAP_RE.match(raw, i).end()

    def key(i: int) -> tuple[tuple[str, ...], int]:
        parts: list[str] = []
        while True:
            i = gap(i)
            m = TOML_STRING_RE.match(raw, i) or TOML_BARE_KEY_RE.match(raw, i)
            text = m.group(0)
            parts.append(tomllib.loads(f"v = {text}")["v"] if text[0] in "\"'" else text)
            i = gap(m.end())
            if raw[i] != ".":
                return tuple(parts), i
            i += 1

    def value(i: int, path: tuple[str, ...]) -> int:
        i = gap(i)
        if raw[i] == "[":
            i = gap(i + 1)
            while raw[i] != "]":
                i = gap(value(i, path))
                i = gap(i + 1) if raw[i] == "," else i
            return i + 1
        if raw[i] == "{":
            i = gap(i + 1)
            while raw[i] != "}":
                name, i = key(i)
                i = gap(value(i + 1, path + name))
                i = gap(i + 1) if raw[i] == "," else i
            return i + 1
        m = TOML_STRING_RE.match(raw, i) or TOML_BARE_VALUE_RE.match(raw, i)
        literal = m.group(0).rstrip()
        parsed = tomllib.loads(f"v = {literal}")["v"]
        found.append((path, parsed, _toml_value_lines(literal, parsed, raw.count("\n", 0, i) + 1)))
        return m.end()

    table: tuple[str, ...] = ()
    i = gap(0)
    while i < len(raw):
        if raw[i] == "[":
            double = raw.startswith("[[", i)
            table, i = key(i + 1 + double)
            i = gap(i + 1 + double)
        else:
            name, i = key(i)
            i = gap(value(i + 1, table + name))
    return found


def _toml_blocks(path: Path, raw: str) -> list[list[tuple[int, str]]]:
    """One block of lines for each value of a TOML file whose own key is not in TOML_META_KEYS."""
    raw = raw.removeprefix("\ufeff").replace("\r\n", "\n")
    try:
        data = tomllib.loads(raw)
    except tomllib.TOMLDecodeError as exc:
        raise ValueError(f"{path}: invalid TOML: {exc}") from exc

    where: dict[tuple, deque] = defaultdict(deque)
    for keys, value, lines in _locate_toml(raw):
        where[keys, repr(value)].append(lines)

    blocks: list[list[tuple[int, str]]] = []

    def walk(value: object, keys: tuple[str, ...]) -> None:
        if isinstance(value, dict):
            for k, v in value.items():
                walk(v, keys + (k,))
        elif isinstance(value, list):
            for v in value:
                walk(v, keys)
        else:
            # A value that the file has and the walk did not find is still checked, on line 1.
            places = where[keys, repr(value)]
            lines = places.popleft() if places else _toml_value_lines("", value, 1)
            if keys[-1] not in TOML_META_KEYS:
                blocks.append([(n, t.strip()) for n, t in lines if t.strip()])

    walk(data, ())
    return sorted((b for b in blocks if b), key=lambda b: b[0][0])


def _markdown_blocks(raw: str) -> list[list[tuple[int, str]]]:
    """The checkable lines of a Markdown or plain text, one block for each paragraph, list item or table row."""
    blocks: list[list[tuple[int, str]]] = [[]]
    in_diagram_fence = False
    for lineno, line in enumerate(raw.splitlines(), start=1):
        stripped = line.strip()
        if not stripped or stripped.startswith("```"):
            blocks.append([])
            if stripped.startswith("```diagram"):
                in_diagram_fence = True
            elif stripped:
                in_diagram_fence = False
            continue
        if in_diagram_fence:
            continue

        m_img = MD_IMAGE_RE.match(stripped)
        if m_img:
            parts = [p for p in (m_img.group(1), m_img.group(2)) if p and p.strip()]
            blocks += [[(lineno, " | ".join(parts))] if parts else [], []]
            continue

        if MD_BLOCK_START_RE.match(stripped):
            blocks.append([])
        blocks[-1].append((lineno, stripped))
    return [b for b in blocks if b]


def iter_checkable_blocks(path: Path, content: str | None = None) -> list[list[tuple[int, str]]]:
    """Lists of (1-indexed lineno, text to check): lines that belong together, for markdown, text or TOML."""
    raw = content if content is not None else path.read_text(encoding="utf-8")
    raw = unicodedata.normalize("NFC", raw)
    return _toml_blocks(path, raw) if path.suffix.lower() == ".toml" else _markdown_blocks(raw)


def iter_checkable_lines(path: Path, content: str | None = None) -> list[tuple[int, str]]:
    """Yield (1-indexed lineno, text_to_check) for markdown, plain text, or TOML."""
    return [line for block in iter_checkable_blocks(path, content) for line in block]


def years_in(text: str, dates: list[extract.ExtractedItem]) -> set[str]:
    """The years that a line names, in a date or alone."""
    return {d.norm[:4] for d in dates if not d.norm.startswith("--")} | set(extract.YEAR_RE.findall(text))


def item_in_ledger(
    item: extract.ExtractedItem,
    ledger: LedgerIndex,
    allow: Allowlist,
    years: set[str] | None = None,
) -> bool:
    """True when the ledger or the allowlist backs the item.

    `years` are the years that the text is about: "3 May" then needs 3 May of one of them.
    """
    if item.kind == "url":
        if item.norm in ledger.urls or item.norm in allow.urls:
            return True
        return item.norm in ledger.corpus_lower

    if item.kind == "date":
        if item.norm in allow.dates or item.raw.lower() in allow.exact:
            return True
        if item.norm.startswith("--"):
            if years and item.norm not in ledger.yearless_dates:
                return any(year + item.norm[1:] in ledger.full_dates for year in years)
            return item.norm in ledger.md_dates
        if len(item.norm) == 7:
            return item.norm in ledger.ym_dates
        return item.norm in ledger.full_dates

    if item.kind == "quote":
        if item.norm in allow.quotes or item.raw.lower() in allow.exact:
            return True
        return item.norm in ledger.corpus_norm_quote

    if item.kind == "number":
        if (item.norm, item.unit) in allow.numbers or item.raw.lower() in allow.exact:
            return True
        if item.unit:
            return (item.norm, item.unit) in ledger.numbers
        if item.norm in allow.number_values:
            return True
        return item.norm in ledger.number_values

    if item.kind == "name":
        if item.norm in allow.names or item.raw.lower() in allow.exact:
            return True
        norm = extract.normalize_marks(item.norm)
        if norm in allow.names or extract.word_boundary_contains(ledger.corpus_lower, norm):
            return True
        # Also allow a multi-word name if every word is individually in allow.names.
        parts = norm.split()
        if len(parts) > 1 and all(p in allow.names for p in parts):
            return True
        return False

    return False


def _git_head_content(path: Path) -> str | None:
    """Return committed HEAD content of `path` if it is modified in git, else None."""
    resolved = path.resolve()
    top = subprocess.run(
        ["git", "-C", str(resolved.parent), "rev-parse", "--show-toplevel"],
        capture_output=True,
        text=True,
        check=False,
    )
    if top.returncode != 0:
        return None
    repo_root = Path(top.stdout.strip()).resolve()
    try:
        rel = resolved.relative_to(repo_root).as_posix()
    except ValueError:
        return None

    # Only compare against HEAD if the working file differs from HEAD.
    diff = subprocess.run(
        ["git", "-C", str(repo_root), "diff", "--quiet", "HEAD", "--", rel],
        capture_output=True,
        check=False,
    )
    if diff.returncode == 0:
        return None

    show = subprocess.run(
        ["git", "-C", str(repo_root), "show", f"HEAD:{rel}"],
        capture_output=True,
        text=True,
        check=False,
    )
    return show.stdout if show.returncode == 0 else None


def collect_numbers_from_lines(lines: list[tuple[int, str]]) -> dict[tuple[str, str], str]:
    found: dict[tuple[str, str], str] = {}
    for _lineno, text in lines:
        ext = extract.extract_all(text)
        for item in ext["number"]:
            key = (item.norm, item.unit)
            found.setdefault(key, item.raw)
    return found


def check_texts(
    ledger_path: Path,
    text_paths: list[Path],
    allow_path: Path | None = None,
    previous_paths: list[Path] | None = None,
) -> tuple[list[str], list[str]]:
    """Return (failures, warnings) for the checked text files."""
    ledger = load_ledger(ledger_path)
    allow = load_allowlist(allow_path)

    failures: list[str] = []
    new_numbers: dict[tuple[str, str], str] = {}
    new_number_values: set[str] = set()

    files = [(tpath, iter_checkable_blocks(tpath)) for tpath in text_paths]
    extracted = [
        (tpath, block, [extract.extract_all(text) for _lineno, text in block])
        for tpath, blocks in files
        for block in blocks
    ]
    file_years: dict[Path, set[str]] = defaultdict(set)
    for tpath, block, exts in extracted:
        for (_lineno, text), ext in zip(block, exts):
            file_years[tpath] |= years_in(text, ext["date"])
    all_years = set().union(*file_years.values()) if file_years else set()

    for tpath, block, exts in extracted:
        for index, item in extract.extract_wrapped_quotes([text for _lineno, text in block]):
            exts[index]["quote"].append(item)
        for (lineno, _text), ext in zip(block, exts):
            for item in ext["number"]:
                new_numbers.setdefault((item.norm, item.unit), item.raw)
                new_number_values.add(item.norm)

            for kind in ("url", "date", "quote", "number", "name"):
                for item in ext[kind]:
                    if not item_in_ledger(item, ledger, allow, file_years[tpath] or all_years):
                        failures.append(f"{tpath}:{lineno}: {kind} not found: {item.raw}")

    # Collect numbers from previous text(s): explicit --previous or git HEAD if modified.
    prev_numbers: dict[tuple[str, str], str] = {}
    if previous_paths:
        for ppath in previous_paths:
            prev_lines = iter_checkable_lines(ppath)
            for key, raw in collect_numbers_from_lines(prev_lines).items():
                prev_numbers.setdefault(key, raw)
    else:
        for tpath in text_paths:
            old_content = _git_head_content(tpath)
            if old_content is not None:
                try:
                    prev_lines = iter_checkable_lines(tpath, content=old_content)
                except ValueError:
                    continue  # the committed file was not valid TOML: nothing to compare with
                for key, raw in collect_numbers_from_lines(prev_lines).items():
                    prev_numbers.setdefault(key, raw)

    warnings: list[str] = []
    for (norm, unit), raw in sorted(prev_numbers.items()):
        in_ledger = (norm, unit) in ledger.numbers if unit else norm in ledger.number_values
        if not in_ledger:
            continue
        still_present = (norm, unit) in new_numbers if unit else norm in new_number_values
        if not still_present:
            warnings.append(
                f"WARNING: dropped ledger number '{raw}' (present in previous text, missing from new text)"
            )

    return failures, warnings


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="factgate.py",
        description="Verify numbers, dates, proper names, quotes and URLs against an evidence ledger.",
    )
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_check = sub.add_parser("check", help="Check one or more text files against a ledger.")
    p_check.add_argument("--ledger", required=True, help="Path to ledger.jsonl")
    p_check.add_argument(
        "--text",
        required=True,
        action="extend",
        nargs="+",
        help="One or more text, Markdown, or TOML files to check",
    )
    p_check.add_argument(
        "--allow",
        default=None,
        help="Optional allowlist file (default: facts-allow.txt beside --ledger or portfolio/facts-allow.txt)",
    )
    p_check.add_argument(
        "--previous",
        "--prev",
        "--old",
        dest="previous",
        action="extend",
        nargs="+",
        default=[],
        help="Optional previous version(s) of the text files for dropped-number warnings",
    )

    args = parser.parse_args(argv)

    if args.cmd == "check":
        ledger_path = Path(args.ledger)
        if not ledger_path.exists():
            print(f"ERROR: ledger file not found: {ledger_path}", file=sys.stderr)
            return 2
        text_paths = [Path(p) for p in args.text]
        for tp in text_paths:
            if not tp.exists():
                print(f"ERROR: text file not found: {tp}", file=sys.stderr)
                return 2
        prev_paths = [Path(p) for p in args.previous]
        for pp in prev_paths:
            if not pp.exists():
                print(f"ERROR: previous file not found: {pp}", file=sys.stderr)
                return 2
        try:
            allow_path = resolve_allowlist_path(ledger_path, args.allow)
        except FileNotFoundError as exc:
            print(f"ERROR: {exc}", file=sys.stderr)
            return 2

        try:
            failures, warnings = check_texts(ledger_path, text_paths, allow_path, prev_paths)
        except ValueError as exc:
            print(f"ERROR: {exc}", file=sys.stderr)
            return 2
        for w in warnings:
            print(w)
        if failures:
            for f in failures:
                print(f)
            return 1
        print("PASS")
        return 0

    return 2


if __name__ == "__main__":
    sys.exit(main())
