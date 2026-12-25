#!/usr/bin/env python3
"""Unit tests for narrative/ledger.py and narrative/factgate.py (stdlib only)."""
from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
import time
import tomllib
import unittest
from pathlib import Path

NARRATIVE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(NARRATIVE_DIR))

import extract  # noqa: E402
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
        # a day that is gone: the ledger is made today, so today is no invented date
        bad = self._write_text(
            "invented.md",
            "Shipped on 2001-02-03.\n"
            'He said "This quote never happened."\n'
            "See https://example.org/unknown/.\n",
        )
        failures, _ = factgate.check_texts(self.ledger_path, [bad], self.allow_path)
        self.assertEqual(len(failures), 3)
        self.assertIn(":1: date not found: 2001-02-03", failures[0])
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


class FormTests(unittest.TestCase):
    """One planted test for each way to write a fact: invented fails, in the ledger passes."""

    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.root = Path(self._tmp.name)

    def check(self, text: str, *rows: str, name: str = "case.md", allow: str = "") -> list[str]:
        """The findings of `text` against a ledger with these row texts, without the path."""
        ledger_path = self.root / "ledger.jsonl"
        ledger_path.write_text(
            "".join(json.dumps({"text": r}, ensure_ascii=False) + "\n" for r in ("The loom is on, 1 of 3.", *rows)),
            encoding="utf-8",
        )
        allow_path = self.root / "allow.txt"
        allow_path.write_text(allow, encoding="utf-8")
        text_path = self.root / name
        text_path.write_text(text, encoding="utf-8")
        failures, _ = factgate.check_texts(ledger_path, [text_path], allow_path)
        return [f.removeprefix(f"{text_path}:") for f in failures]

    def assert_form(self, text: str, finding: str, *rows: str, name: str = "case.md") -> None:
        self.assertEqual(self.check(text, name=name), [finding])
        for row in rows:
            self.assertEqual(self.check(text, row, name=name), [], f"backed by {row!r}")

    # Numbers

    def test_scale_suffix_and_scale_word(self) -> None:
        self.assert_form("It has 41k users.", "1: number not found: 41k",
                         "It has 41k users.", "It has 41,000 users.", "It has 41 thousand users.")
        self.assert_form("It has 2.5M rows.", "1: number not found: 2.5M", "It has 2,500,000 rows.")
        self.assert_form("It has 41 million rows.", "1: number not found: 41 million", "It has 41M rows.")
        self.assert_form("It made $41k.", "1: number not found: $41k", "It made $41,000.")

    def test_a_scale_is_not_dropped_and_not_rounded(self) -> None:
        self.assertEqual(self.check("It has 41 million users.", "It has 41 users."),
                         ["1: number not found: 41 million"])
        self.assertEqual(self.check("It has 41k users.", "It has 41,173 users."), ["1: number not found: 41k"])
        self.assertEqual(self.check("It is 41 m high.", "It has 41M users."), ["1: number not found: 41 m"])

    def test_multiplier_after_and_before(self) -> None:
        for form in ("4173x", "4173×", "x4173", "×4173"):
            self.assert_form(f"It is {form} faster.", f"1: number not found: {form}",
                             "It is 4173x faster.", "It is x4173 faster.", "It is 4173 times faster.")
        self.assertEqual(self.check("It is 53x faster.", "It took 53 minutes."), ["1: number not found: 53x"])
        self.assertEqual(self.check("It runs on x86 and x64."), [])

    def test_every_number_of_a_fraction_or_range(self) -> None:
        self.assert_form("Only 1/4173 failed.", "1: number not found: 4173", "1 of 4173 failed.")
        self.assert_form("It took 3-4173 days.", "1: number not found: 4173 days", "3 to 4173 days")

    def test_ordinal(self) -> None:
        self.assert_form("The 4173rd run.", "1: number not found: 4173rd", "The 4173rd run.")

    def test_number_in_words(self) -> None:
        for words, digits in (
            ("forty-one thousand", "41,000"), ("Forty-one", "41"), ("twelve", "12"), ("a dozen", "12"),
            ("two thousand", "2000"), ("two hundred and six", "206"), ("half a million", "500,000"),
            ("one million two hundred thousand and five", "1,200,005"), ("forty-one percent", "41%"),
            ("ten weeks", "10 weeks"), ("thirty-minute", "30 min"),
        ):
            self.assert_form(f"{words} runs", f"1: number not found: {words}", f"It was {digits}.", f"it was {words}")
        self.assertEqual(self.check("It was 41 runs.", "forty-one runs"), [])

    def test_small_number_words_are_prose(self) -> None:
        text = "One of the two looks won, and ten people saw it. The first one took a second and a half."
        self.assertEqual(self.check(text), [])

    # Quotes

    def test_quote_marks(self) -> None:
        for quote in ("'It never ran'", "‘It never ran’", "«It never ran»", "« It never ran »",
                      "„It never ran“", "*it never ran at*", "_it never ran at_"):
            self.assert_form(f"A tester said {quote} on day one.", f"1: quote not found: {quote}",
                             "it never ran at all", f"The note: {quote}")

    def test_an_apostrophe_is_not_a_quote(self) -> None:
        text = ("It's the testers' room, don't say 'no'. The '90s and rock 'n' roll, the boys' and the girls'.\n"
                "\n'Tis what the users' notes say; that isn't the makers' word.\n")
        self.assertEqual([f for f in self.check(text) if "quote" in f], [])
        self.assertEqual(self.check("He said 'I don't like it' twice."), ["1: quote not found: 'I don't like it'"])

    def test_quote_over_two_lines(self) -> None:
        for a, b in ('""', "“”", "''", "«»"):
            text = f"A line before.\nA tester said {a}it never\nran at all{b} on day one.\n"
            finding = f"2: quote not found: {a}it never ran at all{b}"
            self.assert_form(text, finding, "it never ran at all")
            self.assertEqual(self.check(text, f"She said {a}it never", f"ran at all{b}"), [])
        # A new paragraph or list item ends the search.
        self.assertEqual(self.check('A 5" screen\n\nand a 5" case', "5"), [])
        self.assertEqual(self.check('- A 5" screen\n- and a 5" case', "5"), [])

    def test_blockquote_without_marks(self) -> None:
        text = "A tester wrote:\n\n> it never ran\n> on my phone\n> — Pedro\n"
        self.assertEqual(self.check(text, "Pedro"),
                         ["3: quote not found: it never ran", "4: quote not found: on my phone"])
        self.assertEqual(self.check(text, "Pedro", "well, it never ran on my phone"), [])
        self.assertEqual(self.check(text, "Pedro", "> it never ran", "> on my phone"), [])
        self.assertEqual([f for f in self.check("> [!NOTE]\n") if "quote" in f], [])
        # With marks, the marks are the quote.
        self.assertEqual(self.check('> "it never ran" — Pedro', "Pedro"), ['1: quote not found: "it never ran"'])

    def test_quote_with_a_code_word(self) -> None:
        self.assert_form('He wrote "run `loom` twice".', '1: quote not found: "run `loom` twice"', "run loom twice")

    # Names

    def test_name_in_inline_code(self) -> None:
        self.assert_form("It uses `Zephyr` now.", "1: name not found: Zephyr", "We use zephyr.")
        self.assert_form("It uses `ZephyrDB` now.", "1: name not found: ZephyrDB", "ZephyrDB is in.")
        self.assertEqual(self.check("It prints `PASS`, calls `extractAll`, `Zephyr.open()` and `npm run Zephyr`."), [])

    # Dates

    def test_day_without_year_takes_the_year_of_the_text(self) -> None:
        old = "2019-05-03"
        self.assertEqual(self.check("In May 2026 it began. It ran on 3 May.", old, "2026-05-09"),
                         ["1: date not found: 3 May"])
        self.assertEqual(self.check("In 2026 it ran on 3 May.", old, "2026"), ["1: date not found: 3 May"])
        self.assertEqual(self.check("In 2026 it ran on 3 May.", old, "2026", "2026-05-03"), [])
        self.assertEqual(self.check("In 2026 it ran on 3 May.", "2026", "It ran on 3 May."), [])

    def test_day_without_year_takes_the_year_of_the_other_file(self) -> None:
        self.check("", "2019-05-03", "2026-05-09")
        md, toml = self.root / "case.md", self.root / "case.toml"
        md.write_text("It ran on 3 May.", encoding="utf-8")
        toml.write_text("started = 2026-05-09\n", encoding="utf-8")
        failures, _ = factgate.check_texts(self.root / "ledger.jsonl", [md, toml])
        self.assertEqual(failures, [f"{md}:1: date not found: 3 May"])

    def test_other_forms_of_a_day(self) -> None:
        for form in ("May 3", "May 3rd", "3rd of May"):
            self.assert_form(f"It ran on {form}.", f"1: date not found: {form}", "2026-05-03", "on 3 May")
        self.assert_form("At 2026-05-03T10:00:00Z it ran.", "1: date not found: 2026-05-03", "2026-05-03")

    # case.toml

    TOML = (
        'id = "loom-4173"\n'                                      # 1, meta key
        "# 4173 in a comment\n"
        'role = {me = "It took 4101 runs", "a.b" = {c = "4102"}}\n'  # 3
        "stats = [\n"
        '  {value = "4103", source = "4173"}, # 4173\n'           # 5
        "  {value = 4104},\n"
        "]\n"
        "text = \'\'\'\n"
        "It took 4105 runs.\n"                                    # 9
        "\'\'\'\n"
        '"what" = "4106"\n'                                       # 11
        "'also' = '4107'\n"
        'long = """\n'
        'He said "it never\n'                                     # 14
        'ran" for 41\\u0030\\u0038 days, \\\n'                   # 15
        '   at 4109."""\n'                                        # 16
        "at = 2031-01-02T04:10:00Z\n"                             # 17
        'tags = ["4111", ["4112"]]\n'
        "on = true\n"
        'people = ["4173"]\n'
        "[a.'b c']\n"
        'd.e = "4113"\n'                                          # 22
        "[[a.f]]\n"
        'source = "4173"\n'
        'g = "4114"\n'                                            # 25
    )

    def test_every_form_of_toml_is_read_with_its_line(self) -> None:
        want = [
            "3: number not found: 4101", "3: number not found: 4102", "5: number not found: 4103",
            "6: number not found: 4104", "9: number not found: 4105", "11: number not found: 4106",
            "12: number not found: 4107", '14: quote not found: "it never ran"', "15: number not found: 4108 days",
            "16: number not found: 4109", "17: date not found: 2031-01-02", "17: number not found: 04:10",
            "18: number not found: 4111", "18: number not found: 4112", "22: number not found: 4113",
            "25: number not found: 4114",
        ]
        self.assertEqual(self.check(self.TOML, name="case.toml"), want)
        rows = [w.split(": ", 2)[2] for w in want]
        self.assertEqual(self.check(self.TOML, *rows, name="case.toml"), [])

    def test_the_line_finder_finds_every_value_of_tomllib(self) -> None:
        def leaves(value: object, keys: tuple = ()) -> list:
            if isinstance(value, dict):
                return [x for k, v in value.items() for x in leaves(v, keys + (k,))]
            if isinstance(value, list):
                return [x for v in value for x in leaves(v, keys)]
            return [(keys, repr(value))]

        hard = (
            'a = ""\nb = """"x" y"""\nc = \'\'\'it\'s\'\'\'\nd = [ # c ]\n 1, 2.5e3, 0x10, inf, [], {}, ]\n'
            'e = 2026-05-03 10:00:00 # t\nf = {g.h = 1, i = "}]#", j = [1,2]}\n[ k . "l.m" ]\nn=10:00:00\n[[o]]\n[[o]]\np=1'
        )
        for raw in (self.TOML, hard, "", "# only a comment"):
            found = [(k, repr(v)) for k, v, _lines in factgate._locate_toml(raw)]
            self.assertEqual(sorted(found), sorted(leaves(tomllib.loads(raw))))

    def test_the_skip_set_is_read_at_run_time(self) -> None:
        # portfolio adds its own keys to TOML_META_KEYS after the import.
        factgate.TOML_META_KEYS.add("reviewed")
        self.addCleanup(factgate.TOML_META_KEYS.discard, "reviewed")
        self.assertEqual(self.check("reviewed = 2031-01-02\n", name="case.toml"), [])

    def test_invalid_toml_is_an_error_not_a_pass(self) -> None:
        with self.assertRaisesRegex(ValueError, "case.toml: invalid TOML"):
            self.check('a = "4173\n', name="case.toml")
        res = subprocess.run(
            [sys.executable, str(NARRATIVE_DIR / "factgate.py"), "check", "--ledger",
             str(self.root / "ledger.jsonl"), "--text", str(self.root / "case.toml")],
            capture_output=True, text=True, check=False,
        )
        self.assertEqual((res.returncode, res.stdout), (2, ""))
        self.assertIn("invalid TOML", res.stderr)

    # The ledger

    def test_json_escapes_of_a_row(self) -> None:
        rows = (r'{"text": "Zo\u00eb \u0141uk said \u201cit\u2019s o\u006b \ud83d\ude00 now\u201d after 41\u00a0min"}' + "\n"
                r'{"text": "O\u2019Hare and Rene\u0301 at \u0068ttps:\/\/example.org/x on 2026\u002d05-03"}' + "\n")
        ledger_path, text_path = self.root / "ledger.jsonl", self.root / "case.md"
        ledger_path.write_text(rows, encoding="ascii")
        text = ("We met Zoë Łuk, who said \"it's ok 😀 now\" after 41 min.\n"
                "We met O'Hare and René, and Rene\u0301, at https://example.org/x on 3 May 2026.\n")
        text_path.write_text(text, encoding="utf-8")
        self.assertEqual(factgate.check_texts(ledger_path, [text_path])[0], [])
        text_path.write_text(text.replace("Łuk", "Luk"), encoding="utf-8")
        self.assertEqual(factgate.check_texts(ledger_path, [text_path])[0], [f"{text_path}:1: name not found: Zoë Luk"])

    def test_a_ledger_of_the_old_code_is_read_and_not_written_twice(self) -> None:
        repo = self.root / "repo"
        (repo / "docs").mkdir(parents=True)
        _git(repo, "init", "-b", "main")
        line = "- Built with forty-one thousand rows.\n"
        (repo / "docs" / "CHANGELOG.md").write_text("# Changelog\n\n" + line, encoding="utf-8")
        _git(repo, "add", ".")
        _git(repo, "commit", "-m", "Build")
        out = repo / "ledger.jsonl"
        ledger.build_ledger(repo, "none", str(out))
        rows = [json.loads(r) for r in out.read_text(encoding="utf-8").splitlines()]
        row = next(r for r in rows if "forty-one" in r["text"])
        self.assertEqual(row["kind"], "number")
        # The old code saw no number there and wrote the row as an event, with another id.
        row["kind"] = "event"
        row["id"] = ledger.make_row_id(row["source"], "event", row["label"], row["text"], row["commit"])
        out.write_text("".join(json.dumps(r) + "\n" for r in rows), encoding="utf-8")
        self.assertEqual(ledger.build_ledger(repo, "none", str(out))["added"], 0)
        text = self.root / "t.md"
        text.write_text("It has 41k rows.\n", encoding="utf-8")
        self.assertEqual(factgate.check_texts(out, [text])[0], [])

    def test_the_allowlist_takes_the_new_forms(self) -> None:
        self.assertEqual(self.check("41k rows, 53x faster, 'it never ran', forty-one runs", allow=(
            "41,000\n53 times\nit never ran\n41\n")), [])

    def test_a_long_line_is_read_fast(self) -> None:
        start = time.monotonic()
        for unit in ("one hundred and ", "'a ", '"a\n', "*a ", "1/", "> ", "Mar ", "a thousand "):
            self.check(unit * 3000)
        self.assertLess(time.monotonic() - start, 30)

    # What the gate does not see. README, "The gate does not see", says each of these.

    def test_stated_gaps(self) -> None:
        for text in (
            "It was built by zephyr labs.",            # a name in lower case
            "It runs `npm run Zephyr` and `ZEPHYR`.",  # a name in code that is a command, or in capitals
            "He said *it never ran*.",                 # italics of fewer than four words
            "He said 'never'.",                        # one word in single quotes
            "He said it never ran.",                   # speech with no marks
            "Two of the ten testers left.",            # one to ten in words with no unit
            "It has thousands of users at twice the speed.",    # a size with no number
            "The twentieth run, version v47.",       # an ordinal in words, a number glued to letters
            "It ran on Tuesday.",                      # a weekday
        ):
            self.assertEqual(self.check(text), [], text)
        # A day with no year anywhere in the checked files passes on the day of any year.
        self.assertEqual(self.check("It ran on 3 May.", "2019-05-03"), [])
        # A true number beside the wrong thing.
        self.assertEqual(self.check("It has 53 users.", "It has 53 tests."), [])


if __name__ == "__main__":
    unittest.main()
