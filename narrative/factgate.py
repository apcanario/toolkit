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
import json
import os
import re
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import extract  # noqa: E402

TOML_META_KEYS = {
    "id", "accent", "status", "key", "private", "local", "last_read",
    "lead_figure", "people", "source",
}

TOML_KV_STR_RE = re.compile(r'^\s*([A-Za-z0-9_.-]+)\s*=\s*"((?:\\.|[^"\\])*)"\s*(?:#.*)?$')
TOML_KV_LIT_RE = re.compile(r"^\s*([A-Za-z0-9_.-]+)\s*=\s*'([^']*)'\s*(?:#.*)?$")
TOML_KV_BARE_RE = re.compile(r"^\s*([A-Za-z0-9_.-]+)\s*=\s*([^#\"'\[\]{}\s]+)\s*(?:#.*)?$")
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
    texts: list[str] = []

    with path.open("r", encoding="utf-8") as fh:
        for lineno, raw_line in enumerate(fh, start=1):
            line = raw_line.strip()
            if not line:
                continue
            try:
                row = json.loads(line)
            except json.JSONDecodeError as exc:
                raise ValueError(f"{path}:{lineno}: invalid JSON: {exc}") from exc
            text = str(row.get("text", ""))
            if not text:
                continue
            texts.append(text)
            ext = extract.extract_all(text)
            for item in ext["url"]:
                urls.add(item.norm)
            for item in ext["date"]:
                if item.norm.startswith("--"):
                    md_dates.add(item.norm)
                elif len(item.norm) == 7:
                    ym_dates.add(item.norm)
                else:
                    full_dates.add(item.norm)
                    ym_dates.add(item.norm[:7])
                    md_dates.add("--" + item.norm[5:])
            for item in ext["number"]:
                numbers.add((item.norm, item.unit))
                number_values.add(item.norm)

    joined = "\n".join(texts)
    corpus_lower = joined.lower()
    corpus_norm_quote = extract.normalize_quote(joined)
    return LedgerIndex(
        urls=urls,
        full_dates=full_dates,
        ym_dates=ym_dates,
        md_dates=md_dates,
        numbers=numbers,
        number_values=number_values,
        corpus_lower=corpus_lower,
        corpus_norm_quote=corpus_norm_quote,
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

    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        low = line.lower()
        exact.add(low)
        names.add(low)
        quotes.add(extract.normalize_quote(line))
        ext = extract.extract_all(line)
        for item in ext["url"]:
            urls.add(item.norm)
        for item in ext["date"]:
            dates.add(item.norm)
        for item in ext["number"]:
            numbers.add((item.norm, item.unit))
            number_values.add(item.norm)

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


def _unescape_toml_string(s: str) -> str:
    return (
        s.replace(r'\"', '"')
        .replace(r"\n", " ")
        .replace(r"\t", " ")
        .replace(r"\\", "\\")
    )


def iter_checkable_lines(path: Path, content: str | None = None) -> list[tuple[int, str]]:
    """Yield (1-indexed lineno, text_to_check) for markdown, plain text, or TOML."""
    raw = content if content is not None else path.read_text(encoding="utf-8")
    is_toml = path.suffix.lower() == ".toml"
    out: list[tuple[int, str]] = []
    in_diagram_fence = False
    in_toml_multiline = False
    toml_multiline_skip = False

    for lineno, line in enumerate(raw.splitlines(), start=1):
        stripped = line.strip()
        if not stripped:
            continue

        if is_toml:
            if in_toml_multiline:
                if '"""' in stripped:
                    before = stripped.split('"""', 1)[0]
                    if before.strip() and not toml_multiline_skip:
                        out.append((lineno, _unescape_toml_string(before)))
                    in_toml_multiline = False
                    toml_multiline_skip = False
                elif not toml_multiline_skip:
                    out.append((lineno, _unescape_toml_string(stripped)))
                continue

            if stripped.startswith("#") or stripped.startswith("["):
                continue

            m_ml = re.match(r'^\s*([A-Za-z0-9_.-]+)\s*=\s*"""(.*)$', line)
            if m_ml:
                key, rest = m_ml.group(1), m_ml.group(2)
                skip = key in TOML_META_KEYS
                if '"""' in rest:
                    body = rest.split('"""', 1)[0]
                    if body.strip() and not skip:
                        out.append((lineno, _unescape_toml_string(body)))
                else:
                    in_toml_multiline = True
                    toml_multiline_skip = skip
                    if rest.strip() and not skip:
                        out.append((lineno, _unescape_toml_string(rest)))
                continue

            m_str = TOML_KV_STR_RE.match(line)
            if m_str:
                key, val = m_str.group(1), m_str.group(2)
                if key not in TOML_META_KEYS and val.strip():
                    out.append((lineno, _unescape_toml_string(val)))
                continue

            m_lit = TOML_KV_LIT_RE.match(line)
            if m_lit:
                key, val = m_lit.group(1), m_lit.group(2)
                if key not in TOML_META_KEYS and val.strip():
                    out.append((lineno, val))
                continue

            m_bare = TOML_KV_BARE_RE.match(line)
            if m_bare:
                key, val = m_bare.group(1), m_bare.group(2)
                if key not in TOML_META_KEYS and val.lower() not in ("true", "false"):
                    out.append((lineno, val))
                continue
            continue

        # Markdown / plain text
        if stripped.startswith("```"):
            if stripped.startswith("```diagram"):
                in_diagram_fence = True
            elif in_diagram_fence:
                in_diagram_fence = False
            continue
        if in_diagram_fence:
            continue

        m_img = MD_IMAGE_RE.match(stripped)
        if m_img:
            parts = [p for p in (m_img.group(1), m_img.group(2)) if p and p.strip()]
            if parts:
                out.append((lineno, " | ".join(parts)))
            continue

        out.append((lineno, stripped))

    return out


def item_in_ledger(item: extract.ExtractedItem, ledger: LedgerIndex, allow: Allowlist) -> bool:
    if item.kind == "url":
        if item.norm in ledger.urls or item.norm in allow.urls:
            return True
        return item.norm in ledger.corpus_lower

    if item.kind == "date":
        if item.norm in allow.dates or item.raw.lower() in allow.exact:
            return True
        if item.norm.startswith("--"):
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
        if extract.word_boundary_contains(ledger.corpus_lower, item.norm):
            return True
        # Also allow a multi-word name if every word is individually in allow.names.
        parts = item.norm.split()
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

    for tpath in text_paths:
        lines = iter_checkable_lines(tpath)
        for lineno, text in lines:
            ext = extract.extract_all(text)
            for item in ext["number"]:
                new_numbers.setdefault((item.norm, item.unit), item.raw)
                new_number_values.add(item.norm)

            for kind in ("url", "date", "quote", "number", "name"):
                for item in ext[kind]:
                    if not item_in_ledger(item, ledger, allow):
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
                prev_lines = iter_checkable_lines(tpath, content=old_content)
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

        failures, warnings = check_texts(ledger_path, text_paths, allow_path, prev_paths)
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
