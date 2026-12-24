"""The template: fast checks of its files, then one real page (copy, verify, update, adopt) and one real app.

The second part needs copier==9.19.1, git, npm and Chromium; it is skipped where copier is not installed.
"""
import importlib.util
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = ROOT / "template" / "files"
APP = FILES / "{% if kind == 'app' %}.{% endif %}"      # what only an app gets


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class Files(unittest.TestCase):
    def test_the_product_pins_the_commit_that_copier_renders(self):
        self.assertIn('"github:apcanario/toolkit#{{ _copier_conf.vcs_ref_hash }}"', (ROOT / "copier.yml").read_text(encoding="utf-8"))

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
            self.assertFalse((repo / ".github/workflows/full-nightly.yml").exists())  # not on day one
            tasks.flows(repo, add=tasks.LATER)
            self.assertIn("TOOLKIT_REF: v9.9.9", (repo / ".github/workflows/full-nightly.yml").read_text(encoding="utf-8"))

    def test_an_old_repo_without_a_package_file_gets_the_commit_of_this_toolkit(self):
        tasks = load("tasks", ROOT / "template" / "tasks.py")
        head = subprocess.run(["git", "-C", str(ROOT), "rev-parse", "HEAD"], capture_output=True, text=True, check=True).stdout.strip()
        for package in (None, '{"name": "x"}'):
            with tempfile.TemporaryDirectory() as tmp:
                repo = pathlib.Path(tmp)
                if package:
                    (repo / "package.json").write_text(package)
                old = os.getcwd()
                os.chdir(repo)
                try:
                    self.assertEqual(tasks.main(["nightly"]), 0)
                finally:
                    os.chdir(old)
                self.assertEqual([p.name for p in (repo / ".github/workflows").iterdir()], ["full-nightly.yml"])
                self.assertIn(f"TOOLKIT_REF: {head}\n", (repo / ".github/workflows/full-nightly.yml").read_text(encoding="utf-8"))

    def test_the_changelog_line_has_no_quotes_when_the_commit_is_digits_only(self):
        tasks = load("tasks", ROOT / "template" / "tasks.py")
        with tempfile.TemporaryDirectory() as tmp:
            repo = pathlib.Path(tmp)
            (repo / "docs").mkdir()
            (repo / "docs" / "CHANGELOG.md").write_text("## [Unreleased]\n", encoding="utf-8")
            (repo / ".copier-answers.yml").write_text("_commit: '6957313'\n", encoding="utf-8")
            tasks.note(repo)
            self.assertIn("updated to 6957313.", (repo / "docs" / "CHANGELOG.md").read_text(encoding="utf-8"))

    def test_a_product_file_at_the_root_is_named_from_the_root(self):
        """`README.md` with no slash also matches design/README.md: an update would never bring it."""
        text = (ROOT / "copier.yml").read_text(encoding="utf-8")
        skip = re.findall(r"(?m)^  - (\S+)$", text.split("_skip_if_exists:", 1)[1].split("\n\n", 1)[0])
        self.assertIn("/README.md", skip)
        for pattern in skip:
            self.assertTrue(pattern.startswith("/") or "/" in pattern, pattern)

    def page_gate(self):
        """.agent/gate.toml as a page gets it."""
        text = (FILES / ".agent" / "gate.toml.jinja").read_text(encoding="utf-8")
        text = re.sub(r"(?s)\{% if kind == 'app' %\}(.*?)(?:\{% else %\}(.*?))?\{% endif %\}", lambda m: m[2] or "", text)
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        path = pathlib.Path(tmp.name) / "gate.toml"
        path.write_text(text, encoding="utf-8")
        return str(path)

    def test_the_questions_name_each_engine_and_each_look(self):
        """An engine that is new in engines/ goes in copier.yml and gets its line in src/main.ts."""
        text = (ROOT / "copier.yml").read_text(encoding="utf-8")
        asked = lambda name: re.search(rf"(?m)^{name}:\n(?:  .*\n)*?  choices: \[(.*)\]", text)[1].split(", ")
        engines = sorted(p.name for p in (ROOT / "engines").iterdir() if (p / f"{p.name}.js").is_file())
        self.assertEqual(asked("engines"), engines)
        self.assertEqual(asked("look"), ["none", *sorted(p.parent.name for p in (ROOT / "ui" / "fronts").glob("*/app.toml"))])
        main = (APP / "src" / "main.ts.jinja").read_text(encoding="utf-8")
        for name in engines:
            self.assertRegex(main, rf"from '\.\./engines/{name}[.{{]")

    def test_a_look_becomes_the_css_of_a_page_and_its_words_can_be_read(self):
        sys.path[:0] = [str(ROOT / "tokens"), str(ROOT / "ui")]
        import contrast
        import take
        tasks = load("tasks", ROOT / "template" / "tasks.py")
        for front in sorted((ROOT / "ui" / "fronts").glob("*/app.toml")):
            name = front.parent.name
            with self.subTest(name), tempfile.TemporaryDirectory() as tmp:
                repo = pathlib.Path(tmp)
                tasks.take_look(repo, name)
                self.assertEqual(take.check(repo / "look"), [])
                css = (repo / "look" / "look.css").read_text(encoding="utf-8")
                self.assertNotIn(":host", css)
                for font in re.findall(r"url\((fonts/[^)]+)\)", css):
                    self.assertTrue((repo / "look" / font).is_file(), font)
                self.assertTrue(list((repo / "look").glob("fonts/*.txt")), "the licence of the fonts")
                ground, text = re.search(r"body \{ margin: 0; background: var\(--([\w-]+)\); color: var\(--([\w-]+)\)", css).groups()
                base, mode = re.findall(r"(?s):root(?:\[data-mode=\"\w+\"\])? \{\n(.*?)\n\}", css)[:2]
                for block in (base, mode + "\n" + base):
                    rgb = [[int(re.search(rf"--{n}: #(\w{{6}});", block)[1][i:i + 2], 16) / 255 for i in (0, 2, 4)] for n in (ground, text)]
                    self.assertGreaterEqual(contrast.ratio(*rgb), 4.5, f"{ground} and {text}")
                (repo / "look" / "look.css").write_text("mine", encoding="utf-8")
                with self.assertRaises(SystemExit):      # a file that was edited is not written over
                    tasks.take_look(repo, name)

    def test_the_icons_of_a_page_and_of_an_app_are_the_same(self):
        for icon in (FILES / "www").glob("icon*"):
            self.assertEqual(icon.read_bytes(), (APP / "public" / icon.name).read_bytes(), icon.name)

    def test_a_change_of_the_token_file_alone_runs_the_checks(self):
        gate = load("gate", ROOT / "gate" / "gate.py")
        cfg = gate.load_config(self.page_gate())
        self.assertEqual(gate.make_plan(cfg, ["design/tokens.json"])["kind"], "force")
        for docs in (["design/README.md"], ["design/look.toml"], ["design/DESIGN.md", "backlog/03-design.md"]):
            self.assertEqual(gate.make_plan(cfg, docs)["kind"], "nothing", docs)

    def test_an_old_changelog_gets_a_dated_entry_before_its_first_one(self):
        tasks = load("tasks", ROOT / "template" / "tasks.py")
        with tempfile.TemporaryDirectory() as tmp:
            repo = pathlib.Path(tmp)
            (repo / "docs").mkdir()
            (repo / "docs" / "CHANGELOG.md").write_text("# Changelog\n\nNewest first.\n\n## 2026-12-01 · old\n\nText.\n", encoding="utf-8")
            (repo / ".copier-answers.yml").write_text("_commit: abc1234\n", encoding="utf-8")
            tasks.note(repo)
            tasks.note(repo)
            text = (repo / "docs" / "CHANGELOG.md").read_text(encoding="utf-8")
            self.assertEqual(text.count("- Project template updated to abc1234."), 1)
            self.assertRegex(text, r"Newest first\.\n\n## \d{4}-\d\d-\d\d · project template updated\n\n- Project template updated to abc1234\.\n\n## 2026-12-01 · old")

    def test_the_line_of_an_update_stands_last_in_unreleased(self):
        tasks = load("tasks", ROOT / "template" / "tasks.py")
        line = "- Project template updated to abc1234.\n"
        cases = {"## [Unreleased]\n\n- Ours.\n\n## 1.0.0\n\n- Old.\n": f"## [Unreleased]\n\n- Ours.\n{line}\n## 1.0.0\n\n- Old.\n",
                 "## [Unreleased]\n- Ours.\n": f"## [Unreleased]\n\n- Ours.\n{line}",
                 "## [Unreleased]\n\n| Date |\n|---|\n": f"## [Unreleased]\n\n{line}\n| Date |\n|---|\n",
                 "## [Unreleased]\n\n## 1.0.0\n": f"## [Unreleased]\n\n{line}\n## 1.0.0\n"}
        for before, want in cases.items():
            with tempfile.TemporaryDirectory() as tmp:
                repo = pathlib.Path(tmp)
                (repo / "docs").mkdir()
                (repo / "docs" / "CHANGELOG.md").write_text("# Changelog\n\n" + before, encoding="utf-8")
                (repo / ".copier-answers.yml").write_text("_commit: abc1234\n", encoding="utf-8")
                tasks.note(repo)
                tasks.note(repo)
                self.assertEqual((repo / "docs" / "CHANGELOG.md").read_text(encoding="utf-8"), "# Changelog\n\n" + want)

    def test_an_update_with_nothing_new_writes_no_line(self):
        tasks = load("tasks", ROOT / "template" / "tasks.py")
        with tempfile.TemporaryDirectory() as tmp:
            repo = pathlib.Path(tmp)
            (repo / "docs").mkdir()
            for name in ("docs/CHANGELOG.md", ".copier-answers.yml", "app.js"):
                (repo / name).write_text("## [Unreleased]\n", encoding="utf-8")
            git = lambda *a: subprocess.run(["git", "-C", tmp, "-c", "user.name=t", "-c", "user.email=t@example.invalid", *a], check=True)
            git("init", "-q")
            git("add", "-A")
            git("commit", "-q", "-m", "one")
            (repo / ".copier-answers.yml").write_text("_commit: abc1234\n", encoding="utf-8")
            tasks.after(repo, True)
            self.assertNotIn("template", (repo / "docs/CHANGELOG.md").read_text(encoding="utf-8"))
            (repo / "app.js").write_text("new", encoding="utf-8")
            tasks.after(repo, True)
            self.assertIn("- Project template updated to abc1234.", (repo / "docs/CHANGELOG.md").read_text(encoding="utf-8"))

    def test_the_nightly_run_takes_its_reason_out_of_the_profile(self):
        tasks = load("tasks", ROOT / "template" / "tasks.py")
        text = (FILES / ".agent" / "profile.toml.jinja").read_text(encoding="utf-8")
        self.assertIn('[on_purpose]\nnightly = "slice 01 adds the nightly run"', text)
        with tempfile.TemporaryDirectory() as tmp:
            repo = pathlib.Path(tmp)
            (repo / ".github/workflows").mkdir(parents=True)
            (repo / ".agent").mkdir()
            (repo / ".agent" / "profile.toml").write_text(text, encoding="utf-8")
            (repo / "package.json").write_text('{"devDependencies": {"toolkit": "github:o/toolkit#v9.9.9"}}')
            old = os.getcwd()
            os.chdir(repo)
            try:
                self.assertEqual(tasks.main(["nightly"]), 0)
            finally:
                os.chdir(old)
            new = (repo / ".agent" / "profile.toml").read_text(encoding="utf-8")
            self.assertNotIn("on_purpose", new)
            self.assertIn("[budget]", new)
            self.assertTrue((repo / ".github/workflows/full-nightly.yml").is_file())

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
            self.assertEqual(board.next_item(items, now)["id"], "02-plan")


class Scratch(unittest.TestCase):
    """A scratch product, made once from the whole toolkit as it is here. A class of tests says which one (`answers`)."""
    answers = None

    @classmethod
    def setUpClass(cls):
        if not cls.answers:
            raise unittest.SkipTest("no product of its own")
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        cls.top = pathlib.Path(tmp.name)
        cls.env = {**os.environ, "GIT_AUTHOR_NAME": "Test", "GIT_AUTHOR_EMAIL": "test@example.invalid",
                   "GIT_COMMITTER_NAME": "Test", "GIT_COMMITTER_EMAIL": "test@example.invalid"}
        # The whole toolkit as a scratch git repo: the product pins its commit, and npm takes it from here, not from GitHub.
        cls.template = cls.top / "toolkit"
        shutil.copytree(ROOT, cls.template, ignore=shutil.ignore_patterns(".git", "__pycache__", "out", "node_modules"))
        for i, url in enumerate(("ssh://git@github.com/apcanario/toolkit.git", "https://github.com/apcanario/toolkit.git")):
            cls.env |= {f"GIT_CONFIG_KEY_{i}": f"url.{cls.template.as_uri()}.insteadOf", f"GIT_CONFIG_VALUE_{i}": url}
        cls.env["GIT_CONFIG_COUNT"] = "2"
        cls.sh(cls.template, "git", "init", "-q", "-b", "main")
        cls.commit_template("first")
        cls.repo = cls.top / "scratch"
        cls.copy(cls.repo, *(w for a in cls.answers for w in ("-d", a)))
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
    def commit_template(cls, message):
        cls.sh(cls.template, "git", "add", "-A")
        cls.sh(cls.template, "git", "commit", "-q", "-m", message)

    @classmethod
    def commit(cls, message):
        cls.sh(cls.repo, "git", "add", "-A")
        cls.sh(cls.repo, "git", "commit", "-q", "-m", message)

    @classmethod
    def copy(cls, to, *args):
        cls.sh(cls.top, "python3", "-m", "copier", "copy", "--trust", "--defaults", "--quiet",
               "--vcs-ref", "HEAD", *args, str(cls.template), str(to))

    def read(self, name):
        return (self.repo / name).read_text(encoding="utf-8")

    def change(self, root, name, old, new):
        path = root / name
        text = path.read_text(encoding="utf-8")
        self.assertIn(old, text)
        path.write_text(text.replace(old, new, 1), encoding="utf-8")


@unittest.skipUnless(importlib.util.find_spec("copier"), "copier is not installed (pip install copier==9.19.1)")
class Product(Scratch):
    """One page. The tests run in the order of their names."""
    answers = ("name=scratch", "title=Scratch Product", "description=A scratch product.")

    def test_1_the_first_commit_passes_the_gate_and_the_tests(self):
        tree = self.sh(self.repo, "git", "rev-list", "--max-parents=0", "HEAD").strip()
        out = self.sh(self.repo, "sh", "scripts/guard/verify.sh", "--base", tree)
        self.assertIn("verify: OK", out)
        self.assertIn("2 passed", self.sh(self.repo, "npm", "run", "page"))
        self.assertIn("kind: page", self.read(".copier-answers.yml"))
        for name in ("src", "public", "lib", "index.html", "vite.config.ts", "tsconfig.json", "tools/taken.mjs", ".gitattributes"):
            self.assertFalse((self.repo / name).exists(), name)       # what only an app has
        here = self.sh(self.repo, "sh", "scripts/guard/run.sh", "here")
        for words in ("phase plan", "02-plan", "Paste: Attach the repo"):
            self.assertIn(words, here)
        self.assertIn("<h1>Scratch Product</h1>", self.read("www/index.html"))
        self.assertIn("__VERSION__", self.read("tools/sw.js"))
        self.assertNotIn("__VERSION__", self.read("dist/sw.js"))
        self.assertFalse((self.repo / ".github/workflows/full-nightly.yml").exists())
        self.sh(self.repo, "npm", "run", "shot")
        for theme in ("light", "dark"):
            self.assertTrue((self.repo / f"test-results/first-look-{theme}.png").is_file(), theme)
        self.assertNotIn("assets", self.sh(self.repo, "git", "check-ignore", "-v", "www/assets/logo.svg", ok=False))

    def test_1b_the_release_path_is_in_the_product_and_in_its_gate(self):
        for name, src in load("release", ROOT / "release" / "release.py").FILES.items():
            self.assertEqual(self.read(name), (ROOT / "release" / src).read_text(encoding="utf-8"), name)
        before = {p: p.read_bytes() for p in self.repo.rglob("*") if p.is_file() and "node_modules" not in p.parts}
        out = self.sh(self.repo, "python3", "scripts/release/release.py", "open", "--bump", "minor", "--dry-run")
        self.assertIn("would run: gh api repos/{owner}/{repo}/pulls", out)
        self.assertEqual({p: p.read_bytes() for p in before}, before)
        self.assertIn("pwa: OK", self.sh(self.repo, "npm", "run", "page"))
        title = self.repo / "fastlane" / "metadata" / "android" / "en-US" / "title.txt"
        title.parent.mkdir(parents=True)
        title.write_text("x" * 31, encoding="utf-8")  # planted
        self.assertIn("31 characters, Play takes 30", self.sh(self.repo, "sh", "scripts/guard/verify.sh", "--base", "HEAD", ok=False))
        shutil.rmtree(self.repo / "fastlane")

    def test_2_an_update_brings_the_change_and_keeps_the_product_text(self):
        self.change(self.repo, "AGENTS.md", "## Product rules", "## Product rules\n- OUR RULE.")
        self.change(self.repo, "www/index.html", "This is the first page.", "OUR TEXT.")
        self.change(self.repo, "package.json", '"devDependencies": {', '"dependencies": { "preact": "10.25.0" },\n  "devDependencies": {')
        self.sh(self.repo, "npm", "install", "--no-fund", "--no-audit")
        (self.repo / "backlog" / "04-slice-1.md").unlink()
        self.sh(self.repo, "python3", ".agent/board.py", "view")
        self.commit("product text")
        files = self.template / "template" / "files"
        self.change(files, "AGENTS.md.jinja", 'No "done" without', 'PLANTED: no "done" without')
        self.change(files, "www/index.html.jinja", "This is the first page.", "PLANTED PAGE.")
        self.change(files, "design/README.md", "The design stage works here.", "PLANTED DESIGN.")
        self.commit_template("planted")
        self.sh(self.repo, "python3", "-m", "copier", "update", "--trust", "--defaults", "--quiet", "--vcs-ref", "HEAD")
        head = self.sh(self.template, "git", "rev-parse", "--short", "HEAD").strip()
        self.assertRegex(self.read(".copier-answers.yml"), f"_commit: '?{head}")  # quoted when it is digits only
        self.assertIn("PLANTED: no", self.read("AGENTS.md"))
        self.assertIn("- OUR RULE.", self.read("AGENTS.md"))
        self.assertIn("OUR TEXT.", self.read("www/index.html"))
        self.assertNotIn("PLANTED PAGE", self.read("www/index.html"))
        self.assertIn("PLANTED DESIGN.", self.read("design/README.md"))      # a template file, not the product's README
        self.assertNotIn("PLANTED", self.read("README.md"))
        self.assertFalse((self.repo / "backlog" / "04-slice-1.md").exists())
        self.assertIn(f"Project template updated to {head}", self.read("docs/CHANGELOG.md"))
        self.assertIn("node_modules/preact", self.read("package-lock.json"))
        self.sh(self.repo, "npm", "ci", "--dry-run", "--no-fund", "--no-audit")
        self.assertIn("verify: OK", self.sh(self.repo, "sh", "scripts/guard/verify.sh", "--base", "HEAD"))
        self.commit("updated")
        self.sh(self.repo, "python3", "node_modules/toolkit/template/tasks.py", "nightly")
        nightly = self.read(".github/workflows/full-nightly.yml")
        self.assertRegex(nightly, r"TOOLKIT_REF: [0-9a-f]{40}")
        self.commit("nightly")

    def test_2b_a_conflict_is_named(self):
        self.change(self.repo, "AGENTS.md", "PLANTED: no", "OURS: no")
        self.commit("own router line")
        self.change(self.template / "template" / "files", "AGENTS.md.jinja", "PLANTED: no", "THEIRS: no")
        self.commit_template("again")
        out = self.sh(self.repo, "python3", "-m", "copier", "update", "--trust", "--defaults", "--quiet", "--vcs-ref", "HEAD")
        self.assertIn("CONFLICT. Resolve the marks in: AGENTS.md", out)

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

    def test_4_an_update_of_an_old_repo_passes_its_own_gate(self):
        old = self.top / "old"
        self.sh(old, "git", "add", "-A")
        self.sh(old, "git", "commit", "-q", "-m", "adopted")
        self.change(self.template / "template" / "files", "design/README.md", "This file is from the template.", "PLANTED AGAIN.")
        self.commit_template("for the old repo")
        self.sh(old, "python3", "-m", "copier", "update", "--trust", "--defaults", "--quiet", "--vcs-ref", "HEAD")
        self.assertIn("PLANTED AGAIN.", (old / "design/README.md").read_text(encoding="utf-8"))
        self.assertEqual((old / "docs/CHANGELOG.md").read_text(encoding="utf-8").count("Project template updated to"), 1)
        self.assertIn("docs: OK", self.sh(old, "sh", "scripts/guard/docs-check.sh", "--base", "HEAD"))


@unittest.skipUnless(importlib.util.find_spec("copier"), "copier is not installed (pip install copier==9.19.1)")
class App(Scratch):
    """One app with each engine, a look and Android. The tests run in the order of their names."""
    engines = ("clock", "haptics", "pitch", "random", "sound-start", "stage", "storage", "wake-lock")
    answers = ("kind=app", "name=scratch", "title=Scratch App", f"engines=[{', '.join(engines)}]", "look=rcl", "targets=[web, android]")

    def test_1_the_first_commit_passes_the_gate(self):
        first = self.sh(self.repo, "git", "rev-list", "--max-parents=0", "HEAD").strip()
        self.assertIn("verify: OK", self.sh(self.repo, "sh", "scripts/guard/verify.sh", "--base", first))
        steps = {n: s["result"] for n, s in json.loads(self.read(".gate/ledger.json")).items()}
        self.assertEqual(steps, dict.fromkeys(("typecheck", "unit", "page", "release"), "pass"))
        for name in self.engines:
            self.assertTrue((self.repo / "engines" / f"{name}.js").is_file(), name)
        self.assertFalse((self.repo / "www").exists())
        self.assertTrue((self.repo / "android").is_dir())
        self.assertNotIn("dress:", self.read("index.html"))
        self.assertIn('class="planet"', self.read("index.html"))          # the drawing of rcl
        self.assertNotIn("www/", self.read("backlog/04-slice-1.md") + self.read("tools/icons.mjs") + self.read("AGENTS.md"))
        kept = json.loads(re.search(r"const FILES = (\[.*?\]);", self.read("dist/sw.js"))[1])
        built = {"./" + p.relative_to(self.repo / "dist").as_posix() for p in (self.repo / "dist").rglob("*") if p.is_file()}
        self.assertEqual({*kept, "./sw.js"}, {*built, "./"})

    def test_2_the_first_script_has_no_type_error_with_any_engines(self):
        import itertools
        import jinja2
        text = jinja2.Environment(keep_trailing_newline=True).from_string((APP / "src/main.ts.jinja").read_text(encoding="utf-8"))
        at = self.repo / "src" / "each"
        at.mkdir()
        try:
            sets = [c for n in range(len(self.engines) + 1) for c in itertools.combinations(self.engines, n)]
            for i, some in enumerate(sets):
                body = text.render(name="x", engines=some, targets=["web"] if i % 2 else ["web", "android"])
                (at / f"m{i}.ts").write_text(body.replace("'../", "'../../").replace("'./settings", "'../settings"), encoding="utf-8")
            self.assertEqual(len(sets), 256)
            self.sh(self.repo, "npx", "tsc")
        finally:
            shutil.rmtree(at)

    def test_3_the_gate_finds_each_fault(self):
        main = "src/main.ts"
        faults = {                                             # the step of the gate, a file, what it gets, what the gate says
            "a type error": ("typecheck", main, "level.value = 5;\n", "error TS2322"),
            "an enum": ("typecheck", main, "enum Way { Up }\nconsole.log(Way.Up);\n", "error TS1294"),
            "an engine that was edited": ("unit", "engines/pitch.js", "// mine\n", "engines/pitch.js: edited by hand"),
            "a look that was edited": ("unit", "look/look.css", "/* mine */\n", "look/look.css: edited by hand"),
            "a file that is not in the build": ("page", main, "void fetch('./notes.json');\n", "/notes.json: 404, not in the build"),
        }
        (self.repo / "src" / "notes.json").write_text("{}", encoding="utf-8")       # it is there, and the build does not see it
        for name, (step, path, more, says) in faults.items():
            with self.subTest(name):
                before = (self.repo / path).read_bytes()
                (self.repo / path).write_bytes(before + more.encode())
                try:
                    out = self.sh(self.repo, "python3", ".agent/gate.py", "run", "--base", "HEAD", "--only", step, "--report", ".gate/report.json", ok=False)
                finally:
                    (self.repo / path).write_bytes(before)
                self.assertIn(says, out)
                self.assertIn('"passed": false', out)
                self.assertEqual(self.sh(self.repo, "git", "status", "--porcelain"), "?? src/notes.json\n")
        (self.repo / "src" / "notes.json").unlink()

    def test_4_an_update_brings_the_tools_and_never_writes_in_src(self):
        own = ("index.html", "src/main.ts", "src/app.css", "public/icon.svg", "tests/page.spec.mjs")
        for name in own:
            (self.repo / name).write_text("OURS", encoding="utf-8")
        (self.repo / "src" / "settings.ts").unlink()
        self.commit("ours")
        copies = {p: p.read_bytes() for f in ("lib", "engines", "look") for p in (self.repo / f).rglob("*") if p.is_file()}
        for name in own:
            path = next(p for p in (APP / name, APP / f"{name}.jinja") if p.is_file())
            path = self.template / path.relative_to(ROOT)
            path.write_text("PLANTED", encoding="utf-8")
        self.change(self.template / APP.relative_to(ROOT), "tools/build.mjs", "// Writes dist/", "// PLANTED TOOL. Writes dist/")
        self.commit_template("planted")
        self.sh(self.repo, "python3", "-m", "copier", "update", "--trust", "--defaults", "--quiet", "--vcs-ref", "HEAD")
        for name in own:
            self.assertEqual(self.read(name), "OURS", name)
        self.assertFalse((self.repo / "src" / "settings.ts").exists())       # a file that you delete stays deleted
        self.assertIn("PLANTED TOOL", self.read("tools/build.mjs"))
        self.assertEqual({p: p.read_bytes() for p in copies}, copies)


if __name__ == "__main__":
    unittest.main()
