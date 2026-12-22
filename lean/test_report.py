import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest import mock

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import report  # noqa: E402


def fixture(tmp, name):
    repo = os.path.join(tmp, name)
    shutil.copytree(os.path.join(HERE, "fixtures", name), repo)
    subprocess.run(["git", "init", "-q", repo], check=True)
    return repo


def snapshot(repo):
    got = {}
    for folder, _, names in os.walk(repo):
        if ".git" in folder.split(os.sep):
            continue
        for n in names:
            with open(os.path.join(folder, n), "rb") as fh:
                got[os.path.relpath(os.path.join(folder, n), repo)] = fh.read()
    return got


class Fixtures(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.repos, cls.before, cls.text = {}, {}, {}
        for name in ("ts", "py"):
            repo = cls.repos[name] = fixture(cls.tmp.name, name)
            cls.before[name] = snapshot(repo)
            assert report.main([repo]) == 0
            with open(os.path.join(repo, "docs", "lean-report.md")) as fh:
                cls.text[name] = fh.read()

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def row(self, name, what):
        rows = [r for r in self.text[name].splitlines() if r.startswith("| ") and what in r]
        self.assertEqual(len(rows), 1, f"{what}: {rows}\n{self.text[name]}")
        return rows[0]

    def test_unused_file(self):
        self.assertIn("src/orphan.js", self.row("ts", "unused file"))

    def test_unused_export(self):
        self.assertIn("src/used.js:5 | 3 |", self.row("ts", "`neverImported`"))

    def test_duplicate_block(self):
        row = self.row("ts", "duplicate block")
        self.assertIn("src/alpha.js", row)
        self.assertIn("src/beta.js", row)
        self.assertIn("- Duplicate blocks: 1\n", self.text["ts"])

    def test_unused_dependency(self):
        self.row("ts", "`left-pad`")
        self.row("py", "`requests`")

    def test_file_loaded_by_html_is_an_entry_not_a_finding(self):
        self.assertNotIn("unused file | web/page.js", self.text["ts"])
        self.assertIn('{"entry": ["web/page.js"]}', self.text["ts"])

    def test_python_unused_import_and_function(self):
        self.assertIn("app/main.py:1 |", self.row("py", "unused import"))
        self.assertIn("app/main.py:9 | 3 |", self.row("py", "unused function 'never_called'"))

    def test_budget_and_totals(self):
        self.assertRegex(self.text["ts"], r"code_lines = \d+")
        self.assertIn("not available (no .gate/ledger.json)", self.text["ts"])

    def test_only_the_report_is_written(self):
        for name, repo in self.repos.items():
            after = snapshot(repo)
            del after[os.path.join("docs", "lean-report.md")]
            self.assertEqual(after, self.before[name])


class Failures(unittest.TestCase):
    def test_a_tool_that_cannot_run_is_an_error_and_writes_no_report(self):
        with tempfile.TemporaryDirectory() as tmp:
            repo = fixture(tmp, "py")
            real = shutil.which
            with mock.patch("shutil.which", lambda n, *a, **k: None if n in ("pipx", "uvx") else real(n, *a, **k)):
                with mock.patch("sys.stderr") as err:
                    self.assertEqual(report.main([repo]), 2)
            self.assertIn("neither pipx nor uvx", "".join(c.args[0] for c in err.write.call_args_list))
            self.assertFalse(os.path.exists(os.path.join(repo, "docs", "lean-report.md")))

    def test_failing_exit_code_is_an_error(self):
        with self.assertRaises(report.ToolError):
            report.run([sys.executable, "-c", "raise SystemExit(7)"], HERE)


class Rules(unittest.TestCase):
    def test_named_file_and_dependency_are_likely_false_positives(self):
        with tempfile.TemporaryDirectory() as tmp:
            for path, text in {"run.sh": "node tools/job.js\n", "tools/job.js": "", "a.gradle": "'@x/android'"}.items():
                os.makedirs(os.path.dirname(os.path.join(tmp, path)) or tmp, exist_ok=True)
                with open(os.path.join(tmp, path), "w") as fh:
                    fh.write(text)
            files = report.list_files(tmp)
            self.assertIn("run.sh", report.false_positive(tmp, files, {"what": "unused file", "file": "tools/job.js"}))
            self.assertIn("a.gradle", report.false_positive(tmp, files, {"what": "d", "dependency": "@x/android"}))

    def test_override_and_uninstalled_dev_dependency_are_likely_false_positives(self):
        with tempfile.TemporaryDirectory() as tmp:
            with open(os.path.join(tmp, "s.py"), "w") as fh:
                fh.write("class Q(Base):\n    def log_message(self):\n        pass\n")
            method = {"what": "unused method 'log_message'", "file": "s.py", "span": [("s.py", 2)]}
            self.assertIn("base class", report.false_positive(tmp, ["s.py"], method))
            self.assertIn("node_modules", report.false_positive(tmp, [], {"what": "d", "blind": True}))

    def test_full_run_time_and_budget(self):
        with tempfile.TemporaryDirectory() as tmp:
            os.makedirs(os.path.join(tmp, ".gate"))
            with open(os.path.join(tmp, ".gate", "ledger.json"), "w") as fh:
                fh.write('{"unit": {"seconds": 90}, "typecheck": {"seconds": 30}}')
            self.assertEqual(report.ledger_minutes(tmp)[0], 2.0)
        self.assertEqual(report.up5(2.0, 1), 2.1)
        self.assertEqual(report.up5(100), 105)


class Copies(unittest.TestCase):
    def test_the_files_of_the_guard_lock_are_not_counted(self):
        with tempfile.TemporaryDirectory() as tmp:
            repo = fixture(tmp, "ts")
            os.makedirs(os.path.join(repo, ".agent"))
            os.makedirs(os.path.join(repo, "tools"))
            for name in (".agent/gate.py", ".agent/board.py", "tools/tokens.mjs", "tools/own.mjs"):
                with open(os.path.join(repo, name), "w") as fh:
                    fh.write("x = 1\n")
            self.assertIn("tools/tokens.mjs", report.list_files(repo))           # no lock: nothing says it is a copy
            with open(os.path.join(repo, ".agent", "guard.lock"), "w") as fh:
                fh.write('{"toolkit": "0", "files": {".agent/gate.py": "a", ".agent/board.py": "b", "tools/tokens.mjs": "c"}}')
            files = report.list_files(repo)
            for name in (".agent/gate.py", ".agent/board.py", "tools/tokens.mjs"):
                self.assertNotIn(name, files)
            self.assertIn("tools/own.mjs", files)
            self.assertIn("src/used.js", files)


if __name__ == "__main__":
    unittest.main()
