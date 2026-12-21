#!/usr/bin/env python3
"""Unit tests for narrative/ledger.py and narrative/factgate.py (stdlib only)."""
from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
import tomllib
import unittest
from pathlib import Path

NARRATIVE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(NARRATIVE_DIR))

import factgate  # noqa: E402
import ledger  # noqa: E402


def _git(repo: Path, *args: str) -> str:
    env = os.environ.copy()
    env.setdefault("GIT_AUTHOR_NAME", "Pedro")
    env.setdefault("GIT_AUTHOR_EMAIL", "pedro@example.invalid")
    env.setdefault("GIT_COMMITTER_NAME", "Pedro")
    env.setdefault("GIT_COMMITTER_EMAIL", "pedro@example.invalid")
    res = subprocess.run(
        ["git", "-C", str(repo), *args],
        capture_output=True,
        text=True,
        env=env,
        check=True,
    )
    return res.stdout.strip()


def _init_fixture_repo(root: Path) -> str:
    """Create a fixture git repo with changelog, backlog, notes, decisions, and case.toml."""
    _git(root, "init", "-b", "main")
    (root / "docs" / "decisions").mkdir(parents=True)
    (root / "portfolio").mkdir(parents=True)

    (root / "docs" / "CHANGELOG.md").write_text(
        "# Changelog\n\n"
        "## 2026-12-06 · Initial release\n\n"
        "- **Done.** Built the Loom parser in 53 min with WidgetKit at https://example.org/loom/.\n"
        "- **Decided.** Kept local storage instead of cloud sync; cost stays $0.14 per month.\n"
        "- **Checks.** `python3 -m unittest`: 891 pass, 0 errors.\n"
        "- **Not done.** Mobile layout check waits for next sprint.\n",
        encoding="utf-8",
    )

    (root / "docs" / "BACKLOG.md").write_text(
        "# Backlog\n\n"
        "## Queue\n\n"
        "- Add offline export for 12 templates.\n\n"
        "## Done\n\n"
        "### R1 · Parser core · 6 Dec 2026\n"
        "Built the parser with 891 rows tested.\n",
        encoding="utf-8",
    )

    (root / "portfolio" / "notes.md").write_text(
        "# Notes\n\n"
        '- 2026-12-06: Pedro: "Keep the screen quiet and show one day at a time."\n'
        "- 2026-12-06: WidgetKit measured contrast at 5.6:1 on NovaUI tiles.\n",
        encoding="utf-8",
    )

    (root / "docs" / "decisions" / "001-storage.md").write_text(
        "# Storage choice\n\n"
        "Decided to store records in IndexedDB instead of a remote server.\n",
        encoding="utf-8",
    )

    (root / "portfolio" / "case.toml").write_text(
        "# Project case metadata\n"
        'id = "loom"\n'
        'name = "Loom"\n'
        "started = 2026-12-06\n\n"
        "[links]\n"
        'live = "https://example.org/loom/"\n',
        encoding="utf-8",
    )

    _git(root, "add", ".")
    _git(root, "commit", "-m", "Initial Loom build with 891 tests")
    return _git(root, "rev-parse", "HEAD")


class LedgerTests(unittest.TestCase):
    def test_build_all_kinds_labels_and_verbatim_spans(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            repo = Path(tmp)
            _init_fixture_repo(repo)

            summary = ledger.build_ledger(repo, "none", "portfolio/ledger.jsonl")
            self.assertGreater(summary["added"], 0)
            self.assertEqual(summary["added"], summary["total"])

            for kind in ledger.KINDS:
                self.assertGreater(summary["kinds"][kind], 0, f"missing kind {kind}")

            for label in ("Executed", "Observed", "Reported", "Proposed"):
                self.assertGreater(summary["labels"][label], 0, f"missing label {label}")

            rows = [
                json.loads(line)
                for line in (repo / "portfolio" / "ledger.jsonl").read_text(encoding="utf-8").splitlines()
                if line.strip()
            ]
            required_keys = {"id", "text", "source", "locator", "commit", "kind", "label"}
            for row in rows:
                self.assertEqual(set(row.keys()), required_keys)
                self.assertEqual(len(row["id"]), 16)
                if row["source"] != "git-log":
                    src_text = (repo / row["source"]).read_text(encoding="utf-8")
                    self.assertIn(row["text"], src_text, f"non-verbatim text from {row['source']}")

    def test_idempotent_append_and_prepend_stability(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            repo = Path(tmp)
            _init_fixture_repo(repo)

            first = ledger.build_ledger(repo, "none", "portfolio/ledger.jsonl")
            second = ledger.build_ledger(repo, "none", "portfolio/ledger.jsonl")
            self.assertEqual(second["added"], 0)
            self.assertEqual(second["total"], first["total"])

            # Prepend a new changelog entry (shifting all old line numbers down).
            cl = repo / "docs" / "CHANGELOG.md"
            old = cl.read_text(encoding="utf-8")
            cl.write_text(
                "# Changelog\n\n"
                "## 2026-12-07 · Patch\n\n"
                "- **Done.** Cut bundle size to 44 px icons.\n\n"
                + old.removeprefix("# Changelog\n\n"),
                encoding="utf-8",
            )
            _git(repo, "add", "docs/CHANGELOG.md")
            _git(repo, "commit", "-m", "Patch icon sizing")

            third = ledger.build_ledger(repo, "none", "portfolio/ledger.jsonl")
            # Only new heading, new sentence, and new git commit (subject + date) should be added.
            self.assertGreater(third["added"], 0)
            self.assertLessEqual(third["added"], 5)

            rows = [
                json.loads(line)
                for line in (repo / "portfolio" / "ledger.jsonl").read_text(encoding="utf-8").splitlines()
                if line.strip()
            ]
            ids = [r["id"] for r in rows]
            self.assertEqual(len(ids), len(set(ids)), "duplicate row IDs written")

    def test_since_commit_and_mark(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            repo = Path(tmp)
            c1 = _init_fixture_repo(repo)

            first = ledger.build_ledger(repo, "none", "portfolio/ledger.jsonl")
            mark_res = ledger.mark_repo(repo)
            self.assertEqual(mark_res["last_read"], c1)

            case_text = (repo / "portfolio" / "case.toml").read_text(encoding="utf-8")
            self.assertIn("# Project case metadata", case_text)
            parsed = tomllib.loads(case_text)
            self.assertEqual(parsed["last_read"], c1)
            self.assertEqual(parsed["links"]["live"], "https://example.org/loom/")

            # No changes since mark -> zero new rows.
            noop = ledger.build_ledger(repo, None, "portfolio/ledger.jsonl")
            self.assertEqual(noop["added"], 0)
            self.assertEqual(noop["since"], c1)

            # Add one new line and commit.
            notes = repo / "portfolio" / "notes.md"
            notes.write_text(
                notes.read_text(encoding="utf-8")
                + "- 2026-12-08: Reduced startup time to 120 ms.\n",
                encoding="utf-8",
            )
            _git(repo, "add", "portfolio/notes.md")
            _git(repo, "commit", "-m", "Measure startup latency")
            c2 = _git(repo, "rev-parse", "HEAD")

            inc = ledger.build_ledger(repo, None, "portfolio/ledger.jsonl")
            self.assertEqual(inc["since"], c1)
            self.assertGreater(inc["added"], 0)
            self.assertEqual(inc["total"], first["total"] + inc["added"])

            # Updating mark replaces last_read in place.
            mark_res2 = ledger.mark_repo(repo)
            self.assertEqual(mark_res2["last_read"], c2)
            case_text2 = (repo / "portfolio" / "case.toml").read_text(encoding="utf-8")
            self.assertEqual(case_text2.count("last_read"), 1)
            self.assertEqual(tomllib.loads(case_text2)["last_read"], c2)


class FactGateTests(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.root = Path(self._tmp.name)
        self.repo = self.root / "repo"
        self.repo.mkdir()
        _init_fixture_repo(self.repo)
        ledger.build_ledger(self.repo, "none", "portfolio/ledger.jsonl")
        self.ledger_path = self.repo / "portfolio" / "ledger.jsonl"
        self.allow_path = self.repo / "portfolio" / "facts-allow.txt"
        self.allow_path.write_text(
            "# Fixed names\n"
            "Loom\n"
            "Pedro\n",
            encoding="utf-8",
        )

    def tearDown(self) -> None:
        self._tmp.cleanup()

    def _write_text(self, name: str, content: str) -> Path:
        p = self.root / name
        p.write_text(content, encoding="utf-8")
        return p

    def test_clean_text_passes(self) -> None:
        t = self._write_text(
            "clean.md",
            "On 6 Dec 2026, Pedro built Loom in 53 minutes using WidgetKit.\n"
            'The test suite ran 891 checks, and the note said "Keep the screen quiet and show one day at a time."\n'
            "Monthly cost is $0.14 and live site is https://example.org/loom/.\n",
        )
        failures, warnings = factgate.check_texts(self.ledger_path, [t], self.allow_path)
        self.assertEqual(failures, [])
        self.assertEqual(warnings, [])

    def test_added_number_fails(self) -> None:
        t = self._write_text(
            "added.md",
            "The suite ran 891 checks across 42 screens.\n",
        )
        failures, _ = factgate.check_texts(self.ledger_path, [t], self.allow_path)
        self.assertEqual(len(failures), 1)
        self.assertIn(":1: number not found: 42", failures[0])

    def test_rounded_number_fails(self) -> None:
        t = self._write_text(
            "rounded.md",
            "The suite ran about 900 checks in one pass.\n",
        )
        failures, _ = factgate.check_texts(self.ledger_path, [t], self.allow_path)
        self.assertEqual(len(failures), 1)
        self.assertIn(":1: number not found: about 900", failures[0])

    def test_number_moved_to_another_sentence_passes(self) -> None:
        t = self._write_text(
            "moved.md",
            "The parser finished cleanly.\n"
            "Every run still checks 891 cases after 53 minutes of setup.\n",
        )
        failures, _ = factgate.check_texts(self.ledger_path, [t], self.allow_path)
        self.assertEqual(failures, [])

    def test_name_in_allowlist_passes_and_unknown_name_fails(self) -> None:
        ok = self._write_text(
            "allow.md",
            "Pedro keeps Loom simple with WidgetKit.\n",
        )
        failures_ok, _ = factgate.check_texts(self.ledger_path, [ok], self.allow_path)
        self.assertEqual(failures_ok, [])

        bad = self._write_text(
            "unknown_name.md",
            "Pedro moved Loom onto ZephyrDB.\n",
        )
        failures_bad, _ = factgate.check_texts(self.ledger_path, [bad], self.allow_path)
        self.assertEqual(len(failures_bad), 1)
        self.assertIn(":1: name not found: ZephyrDB", failures_bad[0])

    def test_unit_mismatch_fails(self) -> None:
        bad = self._write_text(
            "unit.md",
            "Setup took 53 hours instead of minutes.\n",
        )
        failures, _ = factgate.check_texts(self.ledger_path, [bad], self.allow_path)
        self.assertEqual(len(failures), 1)
        self.assertIn(":1: number not found: 53 hours", failures[0])

    def test_invented_date_quote_url_fail(self) -> None:
        bad = self._write_text(
            "invented.md",
            "Shipped on 2026-12-25.\n"
            'He said "This quote never happened."\n'
            "See https://example.org/unknown/.\n",
        )
        failures, _ = factgate.check_texts(self.ledger_path, [bad], self.allow_path)
        self.assertEqual(len(failures), 3)
        self.assertIn(":1: date not found: 2026-12-25", failures[0])
        self.assertIn(':2: quote not found: "This quote never happened."', failures[1])
        self.assertIn(":3: url not found: https://example.org/unknown/", failures[2])

    def test_dropped_ledger_number_warns_without_failing(self) -> None:
        old = self._write_text(
            "old.md",
            "Built in 53 min with 891 checks and 777 scratch notes.\n",
        )
        new = self._write_text(
            "new.md",
            "Built in 53 minutes.\n",
        )
        failures, warnings = factgate.check_texts(
            self.ledger_path, [new], self.allow_path, previous_paths=[old]
        )
        self.assertEqual(failures, [])
        # 891 was in the ledger and dropped -> warning. 777 was never in the ledger -> no warning.
        self.assertEqual(len(warnings), 1)
        self.assertIn("891", warnings[0])

    def test_toml_file_checked_cleanly(self) -> None:
        case_toml = self._write_text(
            "case.toml",
            "# Comment with 9999 ignored\n"
            'id = "loom"\n'
            'name = "Loom"\n'
            "started = 2026-12-06\n"
            'summary = "Built in 53 min with 891 checks on WidgetKit."\n'
            'quote_line = "Pedro wrote \\"Keep the screen quiet and show one day at a time.\\""\n',
        )
        failures, _ = factgate.check_texts(self.ledger_path, [case_toml], self.allow_path)
        self.assertEqual(failures, [])

    def test_cli_entrypoints_and_exit_codes(self) -> None:
        ok_file = self._write_text("cli_ok.md", "Pedro built Loom with 891 checks.\n")
        res_ok = subprocess.run(
            [
                sys.executable,
                str(NARRATIVE_DIR / "factgate.py"),
                "check",
                "--ledger",
                str(self.ledger_path),
                "--text",
                str(ok_file),
            ],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(res_ok.returncode, 0, res_ok.stderr)
        self.assertEqual(res_ok.stdout.strip(), "PASS")

        bad_file = self._write_text("cli_bad.md", "Built with about 900 checks.\n")
        res_bad = subprocess.run(
            [
                sys.executable,
                str(NARRATIVE_DIR / "factgate.py"),
                "check",
                "--ledger",
                str(self.ledger_path),
                "--text",
                str(bad_file),
            ],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(res_bad.returncode, 1)
        self.assertIn("number not found: about 900", res_bad.stdout)

        # Dropped number via CLI warns and still exits 0 with PASS.
        old_file = self._write_text("cli_old.md", "Built in 53 min with 891 checks.\n")
        new_file = self._write_text("cli_new.md", "Built in 53 min.\n")
        res_warn = subprocess.run(
            [
                sys.executable,
                str(NARRATIVE_DIR / "factgate.py"),
                "check",
                "--ledger",
                str(self.ledger_path),
                "--text",
                str(new_file),
                "--previous",
                str(old_file),
            ],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(res_warn.returncode, 0)
        self.assertIn("WARNING:", res_warn.stdout)
        self.assertIn("891", res_warn.stdout)
        self.assertIn("PASS", res_warn.stdout)


if __name__ == "__main__":
    unittest.main()
