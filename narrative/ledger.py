#!/usr/bin/env python3
"""Evidence ledger extractor and commit-mark helper for project narratives.

    ledger.py build --repo <path> --since <commit|none> --out portfolio/ledger.jsonl
    ledger.py mark --repo <path>

Reads docs/CHANGELOG.md, docs/BACKLOG.md, portfolio/notes.md, docs/decisions/*.md
and git log after the mark. Emits one JSON line per claim candidate with:
    id, text, source, locator, commit, kind, label

Never rewrites a sentence. Appends idempotently (existing ids are not written twice).
Python 3 standard library only.
"""
from __future__ import annotations

import argparse
import glob
import hashlib
import json
import os
import re
import subprocess
import sys
import tomllib
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import extract  # noqa: E402

KINDS = ("number", "date", "name", "quote", "decision", "event")
LABELS = ("Executed", "Observed", "Reported", "Proposed")

PROPOSED_HEADINGS_RE = re.compile(
    r"\b(queue|next|ideas|for pedro|open|planned|proposed|todo|not done|upcoming)\b",
    re.IGNORECASE,
)
DONE_HEADINGS_RE = re.compile(r"\b(done|completed|shipped|closed)\b", re.IGNORECASE)
PROPOSED_LINE_RE = re.compile(
    r"(?:^\*\*(?:not done|next|open|planned|for pedro|proposed)\b|^open for\b|^next:)",
    re.IGNORECASE,
)

EXECUTED_LINE_RE = re.compile(
    r"(?:^\*\*checks?\.?\*\*|\b(?:npm run|python3?|pytest|unittest|vitest|node --test|"
    r"cargo test|go test|gate\.py|factgate\.py)\b|"
    r"\b\d+\s+pass(?:ed|ing)?\b|\b0\s+errors?\b|\ball\s+passed\b|\bexit\s+0\b|"
    r"\bcheck\s+\d+\b|\bsmoke\s+(?:\d+\s+)?pass|"
    r"tools/check\.py\b.*\b(?:error|warning|pass))",
    re.IGNORECASE,
)

DECISION_LINE_RE = re.compile(
    r"(?:^\*\*(?:decided|rejected|decision|rulings?|veto)\b|"
    r"\b(?:decided|rejected|reversed|veto(?:ed|able)?|switched\s+to|"
    r"dropped\s+(?:the|a|it)|instead\s+of|over\s+the\s+alternative|"
    r"proposed\b.*\brejected|removed\s+it\s+on|kept\s+them|chose\s+to|"
    r"pedro\s+approved|was\s+approved|approved\s+by)\b)",
    re.IGNORECASE,
)

HEADING_RE = re.compile(r"^(#{1,6})\s+(.+?)\s*$")
DIFF_HUNK_RE = re.compile(r"^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@")


def run_git(repo: Path, args: list[str], check: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(
        ["git", "-C", str(repo), *args],
        capture_output=True,
        text=True,
        check=check,
    )


def get_head_commit(repo: Path) -> str:
    res = run_git(repo, ["rev-parse", "HEAD"], check=False)
    return res.stdout.strip() if res.returncode == 0 else ""


def read_last_read(case_toml: Path) -> str | None:
    if not case_toml.exists():
        return None
    with case_toml.open("rb") as fh:
        data = tomllib.load(fh)
    val = data.get("last_read")
    if isinstance(val, str) and val.strip():
        return val.strip()
    return None


def make_row_id(source: str, kind: str, label: str, text: str, commit: str = "") -> str:
    # For git-log entries include commit so identical short commit subjects stay distinct.
    # For file entries omit line number so prepending to newest-first changelogs keeps IDs stable.
    if source == "git-log":
        key = f"{source}\0{commit}\0{kind}\0{label}\0{text}"
    else:
        key = f"{source}\0{kind}\0{label}\0{text}"
    return hashlib.sha256(key.encode("utf-8")).hexdigest()[:16]


def load_existing_ids(path: Path) -> set[str]:
    ids: set[str] = set()
    if not path.exists():
        return ids
    with path.open("r", encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if not line:
                continue
            try:
                row = json.loads(line)
            except json.JSONDecodeError:
                continue
            rid = row.get("id")
            if isinstance(rid, str):
                ids.add(rid)
    return ids


def get_changed_lines_since(repo: Path, rel_path: str, since: str) -> set[int] | None:
    """Return 1-indexed line numbers added/modified since `since`, or None if whole file is new."""
    check_old = run_git(repo, ["cat-file", "-e", f"{since}:{rel_path}"], check=False)
    if check_old.returncode != 0:
        return None  # File did not exist at `since`; scan all lines.

    diff = run_git(repo, ["diff", "-U0", since, "--", rel_path], check=False)
    if diff.returncode != 0:
        return None
    if not diff.stdout.strip():
        return set()

    changed: set[int] = set()
    for line in diff.stdout.splitlines():
        m = DIFF_HUNK_RE.match(line)
        if not m:
            continue
        start = int(m.group(1))
        count = int(m.group(2)) if m.group(2) is not None else 1
        for lineno in range(start, start + count):
            changed.add(lineno)
    return changed


def get_line_commits(repo: Path, rel_path: str, fallback: str) -> dict[int, str]:
    """Map 1-indexed line numbers to the git commit that last wrote them."""
    res = run_git(repo, ["blame", "--porcelain", "--", rel_path], check=False)
    if res.returncode != 0:
        return {}
    line_commits: dict[int, str] = {}
    current_sha = fallback
    for raw in res.stdout.splitlines():
        m = re.match(r"^([0-9a-f]{40})\s+\d+\s+(\d+)(?:\s+\d+)?$", raw)
        if m:
            sha, final_line = m.group(1), int(m.group(2))
            current_sha = fallback if sha == "0" * 40 else sha
            line_commits[final_line] = current_sha
    return line_commits


def determine_label(
    source: str,
    section_heading: str,
    text: str,
) -> str:
    src_low = source.lower()
    in_backlog = src_low.endswith("docs/backlog.md") or src_low == "backlog.md"
    in_notes = src_low.endswith("portfolio/notes.md") or src_low == "notes.md"

    # Explicit "next" / "open" / "not done" lines or proposed headings -> Proposed.
    if PROPOSED_LINE_RE.search(text):
        return "Proposed"
    if in_backlog:
        if DONE_HEADINGS_RE.search(section_heading):
            return "Executed" if EXECUTED_LINE_RE.search(text) else "Reported"
        return "Proposed"
    if PROPOSED_HEADINGS_RE.search(section_heading):
        return "Proposed"

    # Recorded script / test / check runs -> Executed.
    if EXECUTED_LINE_RE.search(text):
        return "Executed"

    # Notes from build chats & phone checks -> Observed; changelog & decision docs -> Reported.
    if in_notes:
        return "Observed"
    return "Reported"


def classify_sentence(
    source: str,
    section_heading: str,
    sentence: str,
    extracted: dict[str, list[extract.ExtractedItem]],
    is_heading: bool = False,
) -> str:
    src_low = source.lower()
    in_decisions = "docs/decisions/" in src_low or src_low.startswith("decisions/")

    if is_heading:
        if in_decisions:
            return "decision"
        if extracted["date"]:
            return "date"
        return "event"

    if in_decisions or DECISION_LINE_RE.search(sentence) or re.search(
        r"\b(decided|rejected|decision|decisions)\b", section_heading, re.IGNORECASE
    ):
        return "decision"

    if extracted["number"]:
        return "number"

    if extracted["date"]:
        return "date"

    if extracted["name"] or extracted["url"]:
        return "name"

    return "event"


def extract_from_file(
    repo: Path,
    file_path: Path,
    rel_source: str,
    since: str | None,
    head_commit: str,
) -> list[dict]:
    if not file_path.exists() or not file_path.is_file():
        return []

    changed_lines: set[int] | None = None
    if since is not None:
        changed_lines = get_changed_lines_since(repo, rel_source, since)
        if changed_lines is not None and len(changed_lines) == 0:
            return []

    line_commits = get_line_commits(repo, rel_source, head_commit)
    lines = file_path.read_text(encoding="utf-8").splitlines()

    rows: list[dict] = []
    current_h2 = ""
    in_code_fence = False

    for lineno, raw_line in enumerate(lines, start=1):
        stripped = raw_line.strip()
        if stripped.startswith("```"):
            in_code_fence = not in_code_fence
            continue
        if in_code_fence or not stripped:
            continue

        hm = HEADING_RE.match(stripped)
        if hm:
            level = len(hm.group(1))
            heading_text = hm.group(2).strip()
            if level == 2:
                current_h2 = heading_text
            # Skip generic document titles (# Changelog, ## Queue, ## Done, etc.).
            if changed_lines is not None and lineno not in changed_lines:
                continue
            if level == 1 and "docs/decisions/" not in rel_source.lower():
                continue
            if heading_text.lower() in (
                "queue", "done", "for pedro", "ideas", "notes", "next", "changelog", "backlog",
            ):
                continue

            ext = extract.extract_all(heading_text)
            label = determine_label(rel_source, current_h2, heading_text)
            kind = classify_sentence(rel_source, current_h2, heading_text, ext, is_heading=True)
            commit = line_commits.get(lineno, head_commit)
            rows.append({
                "id": make_row_id(rel_source, kind, label, heading_text, commit),
                "text": heading_text,
                "source": rel_source,
                "locator": f"L{lineno}",
                "commit": commit,
                "kind": kind,
                "label": label,
            })
            continue

        if changed_lines is not None and lineno not in changed_lines:
            continue

        commit = line_commits.get(lineno, head_commit)
        sentences = extract.split_sentences_verbatim(stripped)

        for sent in sentences:
            if len(sent) < 4:
                continue
            ext = extract.extract_all(sent)
            label = determine_label(rel_source, current_h2, sent)
            kind = classify_sentence(rel_source, current_h2, sent, ext, is_heading=False)

            rows.append({
                "id": make_row_id(rel_source, kind, label, sent, commit),
                "text": sent,
                "source": rel_source,
                "locator": f"L{lineno}",
                "commit": commit,
                "kind": kind,
                "label": label,
            })

            # Emit dedicated verbatim quote rows for substantial quoted spans.
            for q in ext["quote"]:
                q_text = q.raw
                if q_text[0] not in extract.QUOTE_OPENERS:
                    continue  # a blockquote line or italics: the sentence row has the same words
                # Require at least 2 words or 12+ characters to avoid tiny label fragments.
                inner = q_text[1:-1].strip()
                if len(inner.split()) < 2 and len(inner) < 12:
                    continue
                if q_text == sent:
                    continue
                rows.append({
                    "id": make_row_id(rel_source, "quote", label, q_text, commit),
                    "text": q_text,
                    "source": rel_source,
                    "locator": f"L{lineno}",
                    "commit": commit,
                    "kind": "quote",
                    "label": label,
                })

    return rows


def extract_from_git_log(repo: Path, since: str | None) -> list[dict]:
    rev_range = "HEAD" if since is None else f"{since}..HEAD"
    sep = "\x1f"
    res = run_git(
        repo,
        ["log", "--reverse", f"--format=%H{sep}%h{sep}%cs{sep}%s", rev_range],
        check=False,
    )
    if res.returncode != 0 or not res.stdout.strip():
        return []

    rows: list[dict] = []
    for line in res.stdout.splitlines():
        parts = line.split(sep)
        if len(parts) != 4:
            continue
        full_sha, short_sha, iso_date, subject = parts
        subject = subject.strip()
        if not subject:
            continue
        rows.append({
            "id": make_row_id("git-log", "event", "Executed", subject, full_sha),
            "text": subject,
            "source": "git-log",
            "locator": short_sha,
            "commit": full_sha,
            "kind": "event",
            "label": "Executed",
        })
        if iso_date:
            rows.append({
                "id": make_row_id("git-log", "date", "Executed", iso_date, full_sha),
                "text": iso_date,
                "source": "git-log",
                "locator": short_sha,
                "commit": full_sha,
                "kind": "date",
                "label": "Executed",
            })
    return rows


def discover_sources(repo: Path, extra_files: list[str] | None = None) -> list[tuple[Path, str]]:
    found: list[tuple[Path, str]] = []
    seen: set[Path] = set()

    def add(path: Path, rel: str) -> None:
        resolved = path.resolve()
        if resolved in seen or not path.exists() or not path.is_file():
            return
        seen.add(resolved)
        found.append((path, rel))

    for rel in ("docs/CHANGELOG.md", "docs/BACKLOG.md", "portfolio/notes.md"):
        add(repo / rel, rel)

    decisions_dir = repo / "docs" / "decisions"
    if decisions_dir.is_dir():
        for p in sorted(decisions_dir.glob("*.md")):
            add(p, p.relative_to(repo).as_posix())

    for spec in extra_files or []:
        p = Path(spec)
        if not p.is_absolute():
            # Expand globs relative to repo.
            matches = sorted(glob.glob(str(repo / spec)))
            if matches:
                for m in matches:
                    mp = Path(m)
                    try:
                        rel = mp.resolve().relative_to(repo.resolve()).as_posix()
                    except ValueError:
                        rel = mp.as_posix()
                    add(mp, rel)
            else:
                add(repo / p, p.as_posix())
        else:
            try:
                rel = p.resolve().relative_to(repo.resolve()).as_posix()
            except ValueError:
                rel = p.as_posix()
            add(p, rel)

    return found


def build_ledger(
    repo: Path,
    since_arg: str | None,
    out_arg: str,
    extra_files: list[str] | None = None,
) -> dict:
    repo = repo.resolve()
    if not repo.is_dir():
        raise FileNotFoundError(f"Repository directory not found: {repo}")
    out_path = Path(out_arg)
    if not out_path.is_absolute():
        out_path = repo / out_path

    if since_arg is None:
        since = read_last_read(repo / "portfolio" / "case.toml")
    elif since_arg.strip().lower() in ("none", ""):
        since = None
    else:
        since = since_arg.strip()

    head_commit = get_head_commit(repo)
    existing_ids = load_existing_ids(out_path)
    old_ids = frozenset(existing_ids)

    candidates: list[dict] = []
    for file_path, rel_source in discover_sources(repo, extra_files):
        candidates.extend(extract_from_file(repo, file_path, rel_source, since, head_commit))
    candidates.extend(extract_from_git_log(repo, since))

    new_rows: list[dict] = []
    for row in candidates:
        rid = row["id"]
        if rid in existing_ids:
            continue
        # The kind is part of the id. A row that an older version wrote with another kind is the same row.
        if any(
            make_row_id(row["source"], kind, row["label"], row["text"], row["commit"]) in old_ids
            for kind in KINDS
        ):
            continue
        existing_ids.add(rid)
        new_rows.append(row)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    if new_rows or not out_path.exists():
        with out_path.open("a", encoding="utf-8") as fh:
            for row in new_rows:
                fh.write(json.dumps(row, ensure_ascii=False) + "\n")

    # Compute totals across the full ledger file.
    kind_counts = {k: 0 for k in KINDS}
    label_counts = {lbl: 0 for lbl in LABELS}
    total = 0
    with out_path.open("r", encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if not line:
                continue
            row = json.loads(line)
            total += 1
            k = row.get("kind")
            if k in kind_counts:
                kind_counts[k] += 1
            lbl = row.get("label")
            if lbl in label_counts:
                label_counts[lbl] += 1

    return {
        "out": str(out_path),
        "since": since or "none",
        "head": head_commit,
        "added": len(new_rows),
        "total": total,
        "kinds": kind_counts,
        "labels": label_counts,
    }


def mark_repo(repo: Path, case_arg: str = "portfolio/case.toml") -> dict:
    repo = repo.resolve()
    if not repo.is_dir():
        raise FileNotFoundError(f"Repository directory not found: {repo}")
    head = get_head_commit(repo)
    if not head:
        raise RuntimeError(f"Could not resolve HEAD commit in {repo}")

    case_path = Path(case_arg)
    if not case_path.is_absolute():
        case_path = repo / case_path

    new_line = f'last_read = "{head}"'

    if not case_path.exists():
        case_path.parent.mkdir(parents=True, exist_ok=True)
        content = new_line + "\n"
    else:
        raw = case_path.read_text(encoding="utf-8")
        lines = raw.splitlines()
        first_table_idx = len(lines)
        for i, ln in enumerate(lines):
            if re.match(r"^\s*\[", ln):
                first_table_idx = i
                break

        replaced = False
        for i in range(first_table_idx):
            if re.match(r"^\s*last_read\s*=", lines[i]):
                lines[i] = new_line
                replaced = True
                break

        if not replaced:
            # Insert after the last non-blank top-level line before the first table.
            insert_idx = first_table_idx
            while insert_idx > 0 and not lines[insert_idx - 1].strip():
                insert_idx -= 1
            lines.insert(insert_idx, new_line)

        content = "\n".join(lines) + ("\n" if raw.endswith("\n") or not raw else "\n")

    # Verify valid TOML before writing.
    parsed = tomllib.loads(content)
    if parsed.get("last_read") != head:
        raise RuntimeError("Failed to verify last_read in updated case.toml")

    case_path.write_text(content, encoding="utf-8")
    return {"case": str(case_path), "last_read": head}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="ledger.py",
        description="Build an evidence ledger from repo records or mark last_read in portfolio/case.toml.",
    )
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_build = sub.add_parser("build", help="Extract claim candidates into a JSONL evidence ledger.")
    p_build.add_argument("--repo", default=".", help="Path to the git repository (default: .)")
    p_build.add_argument(
        "--since",
        default=None,
        help="Commit SHA to read after, or 'none' for full history (default: last_read from portfolio/case.toml, else none)",
    )
    p_build.add_argument(
        "--out",
        default="portfolio/ledger.jsonl",
        help="Output JSONL path; relative paths resolve against --repo (default: portfolio/ledger.jsonl)",
    )
    p_build.add_argument(
        "--files",
        nargs="*",
        default=[],
        help="Optional extra record files or globs (relative to --repo or absolute) to scan",
    )

    p_mark = sub.add_parser("mark", help="Write HEAD commit as last_read in portfolio/case.toml.")
    p_mark.add_argument("--repo", default=".", help="Path to the git repository (default: .)")
    p_mark.add_argument(
        "--case",
        default="portfolio/case.toml",
        help="Path to case.toml; relative paths resolve against --repo (default: portfolio/case.toml)",
    )

    args = parser.parse_args(argv)

    try:
        if args.cmd == "build":
            summary = build_ledger(Path(args.repo), args.since, args.out, args.files)
            print(json.dumps(summary, ensure_ascii=False))
            return 0

        if args.cmd == "mark":
            result = mark_repo(Path(args.repo), args.case)
            print(json.dumps(result, ensure_ascii=False))
            return 0
    except (FileNotFoundError, RuntimeError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2

    return 2


if __name__ == "__main__":
    sys.exit(main())
