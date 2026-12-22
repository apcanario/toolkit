"""The template: fast checks of its files, then one real product (copy, verify, update, adopt).

The second part needs copier==9.19.1, git, npm and Chromium; it is skipped where copier is not installed.
"""
import importlib.util
import json
import os
import pathlib
import re
import shutil
import subprocess
import tempfile
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = ROOT / "template" / "files"
VERSION = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]
PARTS = ("copier.yml", "package.json", "template", "guard", "gate", "board", "workflows", "design")


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class Files(unittest.TestCase):
    def test_the_pinned_toolkit_is_this_version(self):
        self.assertIn(f'"github:apcanario/toolkit#v{VERSION}"', (ROOT / "copier.yml").read_text(encoding="utf-8"))

    def test_each_action_is_pinned_by_commit(self):
        for line in re.findall(r"uses:\s*(\S+)", (FILES / ".github/workflows/pages.yml").read_text(encoding="utf-8")):
            self.assertRegex(line, r"@[0-9a-f]{40}$")

    def test_the_nightly_run_takes_the_toolkit_that_the_product_pins(self):
        tasks = load("tasks", ROOT / "template" / "tasks.py")
        with tempfile.TemporaryDirectory() as tmp:
            repo = pathlib.Path(tmp)
            (repo / ".github/workflows").mkdir(parents=True)
            (repo / "package.json").write_text('{"devDependencies": {"toolkit": "github:o/toolkit#v9.9.9"}}')
            tasks.flows(repo)
            self.assertIn("TOOLKIT_REF: v9.9.9", (repo / ".github/workflows/full-nightly.yml").read_text(encoding="utf-8"))

    def test_the_first_items_give_a_board_that_passes(self):
        import datetime
        board = load("board", ROOT / "board" / "board.py")
        with tempfile.TemporaryDirectory() as tmp:
            (pathlib.Path(tmp) / "backlog").mkdir()
            for f in (FILES / "backlog").iterdir():
                name = re.sub(r"\{%.*?%\}", "", f.name)
                shutil.copy(f, pathlib.Path(tmp) / "backlog" / name)
            items = board.load(tmp)
            now = datetime.datetime.now(datetime.timezone.utc)
            self.assertEqual(board.check(tmp, items, now), [])
            self.assertEqual(board.next_item(items, now)["id"], "01-idea")


@unittest.skipUnless(importlib.util.find_spec("copier"), "copier is not installed (pip install copier==9.19.1)")
class Product(unittest.TestCase):
    """One scratch product, made once. The tests run in the order of their names."""

    @classmethod
    def setUpClass(cls):
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        cls.top = pathlib.Path(tmp.name)
        cls.env = {**os.environ, "GIT_AUTHOR_NAME": "Test", "GIT_AUTHOR_EMAIL": "test@example.invalid",
                   "GIT_COMMITTER_NAME": "Test", "GIT_COMMITTER_EMAIL": "test@example.invalid"}
        cls.template = cls.top / "toolkit"
        for part in PARTS:
            src = ROOT / part
            if src.is_dir():
                shutil.copytree(src, cls.template / part, ignore=shutil.ignore_patterns("__pycache__", "out", "node_modules"))
            else:
                cls.template.mkdir(exist_ok=True)
                shutil.copy(src, cls.template / part)
        cls.sh(cls.template, "git", "init", "-q", "-b", "main")
        cls.tag(f"v{VERSION}")
        cls.sh(ROOT, "npm", "pack", "--pack-destination", str(cls.top))
        cls.pin = f"toolkit_dep=file:{next(cls.top.glob('*.tgz'))}"
        cls.repo = cls.top / "scratch"
        cls.copy(cls.repo, "-d", "name=scratch", "-d", "description=A scratch product.")
        cls.sh(cls.repo, "git", "commit", "-q", "--allow-empty", "-m", "init")
        cls.commit("first")

    @classmethod
    def sh(cls, cwd, *args, ok=True):
        got = subprocess.run([shutil.which(args[0]) or args[0], *args[1:]], cwd=cwd, env=cls.env,
                             capture_output=True, text=True, encoding="utf-8")
        if ok and got.returncode:
            raise AssertionError(f"{' '.join(args)}\n{got.stdout[-3000:]}{got.stderr[-3000:]}")
        return got.stdout

    @classmethod
    def tag(cls, tag):
        cls.sh(cls.template, "git", "add", "-A")
        cls.sh(cls.template, "git", "commit", "-q", "-m", tag)
        cls.sh(cls.template, "git", "tag", tag)

    @classmethod
    def commit(cls, message):
        cls.sh(cls.repo, "git", "add", "-A")
        cls.sh(cls.repo, "git", "commit", "-q", "-m", message)

    @classmethod
    def copy(cls, to, *args):
        cls.sh(cls.top, "python3", "-m", "copier", "copy", "--trust", "--defaults", "--quiet",
               "-d", cls.pin, *args, str(cls.template), str(to))

    def read(self, name):
        return (self.repo / name).read_text(encoding="utf-8")

    def change(self, root, name, old, new):
        path = root / name
        text = path.read_text(encoding="utf-8")
        self.assertIn(old, text)
        path.write_text(text.replace(old, new, 1), encoding="utf-8")

    def test_1_the_first_commit_passes_the_gate_and_the_tests(self):
        tree = self.sh(self.repo, "git", "rev-list", "--max-parents=0", "HEAD").strip()
        out = self.sh(self.repo, "sh", "scripts/guard/verify.sh", "--base", tree)
        self.assertIn("verify: OK", out)
        self.assertIn("2 passed", self.sh(self.repo, "npm", "run", "page"))
        self.assertIn("01-idea", self.sh(self.repo, "python3", ".agent/board.py", "next"))

    def test_2_an_update_brings_the_change_and_keeps_the_product_text(self):
        self.change(self.repo, "AGENTS.md", "## Product rules", "## Product rules\n- OUR RULE.")
        self.change(self.repo, "www/index.html", "This is the first page.", "OUR TEXT.")
        (self.repo / "backlog" / "04-slice-1.md").unlink()
        self.sh(self.repo, "python3", ".agent/board.py", "view")
        self.commit("product text")
        files = self.template / "template" / "files"
        self.change(files, "AGENTS.md.jinja", 'No "done" without', 'PLANTED: no "done" without')
        self.change(files, "www/index.html.jinja", "This is the first page.", "PLANTED PAGE.")
        self.tag("v99.0.0")
        self.sh(self.repo, "python3", "-m", "copier", "update", "--trust", "--defaults", "--quiet", "-d", self.pin)
        self.assertIn("PLANTED: no", self.read("AGENTS.md"))
        self.assertIn("- OUR RULE.", self.read("AGENTS.md"))
        self.assertIn("OUR TEXT.", self.read("www/index.html"))
        self.assertNotIn("PLANTED PAGE", self.read("www/index.html"))
        self.assertFalse((self.repo / "backlog" / "04-slice-1.md").exists())
        self.assertIn("Project template updated to v99.0.0", self.read("docs/CHANGELOG.md"))
        self.assertIn("verify: OK", self.sh(self.repo, "sh", "scripts/guard/verify.sh", "--base", "HEAD"))

    def test_3_adoption_adds_files_and_changes_none_of_the_app(self):
        old = self.top / "old"
        own = {"index.html": "<p>app</p>\n", "package.json": '{"name": "old"}\n', "tools/build.mjs": "// own\n",
               "AGENTS.md": "# own\n", ".github/workflows/pages.yml": "name: own\n", "docs/CHANGELOG.md": "# own\n",
               "portfolio/notes.md": "own\n"}
        for name, body in own.items():
            (old / name).parent.mkdir(parents=True, exist_ok=True)
            (old / name).write_text(body, encoding="utf-8")
        self.copy(old, "-d", "name=old", "-d", "adopt=true")
        for name, body in own.items():
            self.assertEqual((old / name).read_text(encoding="utf-8"), body, name)
        for name in ("www", "tests", "backlog", "playwright.config.mjs", ".agent/profile.toml"):
            self.assertFalse((old / name).exists(), name)
        for name in (".copier-answers.yml", "scripts/guard/verify.sh", "marketing/product.md", "design/README.md"):
            self.assertTrue((old / name).is_file(), name)


if __name__ == "__main__":
    unittest.main()
