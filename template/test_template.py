"""The template: fast checks of its files, then one real page (copy, verify, update, adopt), one real app, one site and one engine.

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
SITE = FILES / "{% if kind == 'site' %}.{% endif %}"    # and a site
ENGINE = FILES / "{% if kind == 'engine' %}.{% endif %}"
OLD = "{% if kind in ['page', 'app'] %}"                # a file that only a page and an app get
PRIVATE = re.compile(rb"personal-assistant|session_\w{8}|\b(opus|sonnet|haiku)\b", re.I)       # no product starts with one of these

MARK = '<meta name="tdm-reservation" content="1">'
# The approved words of the page about privacy, letter by letter. They stand here a second time on purpose: a change of template/privacy.jinja is red.
CHANGES = "That promise does not change. If another part of this page changes, the new text comes to this address with a new date."
RIGHTS = ("All rights reserved. You may not use my work, or any part of it, to train, test or improve AI or machine learning models, and you may not mine it "
          "for text and data. This reserves my rights under Article 4(3) of Directive (EU) 2019/790. Parts that come with their own licence keep it.")
APP_WORDS = {
    "What I collect": "I will never gather your data. I will never use this app, or anything that you make with it, to train AI or large language models. "
                      "This holds for everything that I publish.",
    "Changes": CHANGES, "Copyright": RIGHTS}
SITE_WORDS = {
    "What I collect": "Nothing. There is no account, and no ads, analytics or tracking. I will never gather your data. I will never use this site, or anything "
                      "that you do on it, to train AI or large language models. This holds for everything that I publish.",
    "What the host sees": "The site is on GitHub. Like any host, GitHub gets the address of your connection when you open a page. I don't get it.",
    "Changes": CHANGES, "Copyright": RIGHTS}


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class Files(unittest.TestCase):
    def test_a_copy_runs_no_script(self):
        """One entry under `_tasks`, and copier asks for --trust again: a session then waits for a person."""
        text = (ROOT / "copier.yml").read_text(encoding="utf-8")
        self.assertNotRegex(text, r"(?m)^_(tasks|jinja_extensions):")
        self.assertRegex(text, r"(?m)^_migrations:")

    def test_the_carried_files_are_equal_to_their_source(self):
        got = subprocess.run([sys.executable, str(ROOT / "template" / "carry.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(got.returncode, 0, got.stdout + got.stderr)

    def test_no_name_of_python_is_a_name_for_an_engine(self):
        import keyword
        names = set((ROOT / "template" / "python-names.txt").read_text(encoding="utf-8").split())
        here = {n for n in {*sys.stdlib_module_names, *keyword.kwlist} if not n.startswith("_") and n == n.lower()}
        self.assertEqual(here - names, set())

    def test_nothing_private_is_in_the_starter_files(self):
        for path in FILES.rglob("*"):
            if path.is_file() and "__pycache__" not in path.parts and path.name != "board.py":
                self.assertIsNone(PRIVATE.search(path.read_bytes()), path)

    def test_the_product_pins_the_commit_that_copier_renders(self):
        self.assertIn('"github:apcanario/toolkit#{{ _copier_conf.vcs_ref_hash }}"', (ROOT / "copier.yml").read_text(encoding="utf-8"))

    def test_each_action_is_pinned_by_commit(self):
        for path in (FILES / ".github/workflows/pages.yml", SITE / ".github/workflows/site.yml"):
            uses = re.findall(r"uses:\s*(\S+)", path.read_text(encoding="utf-8"))
            self.assertGreaterEqual(len(uses), 4)
            for line in uses:
                self.assertRegex(line, r"@[0-9a-f]{40}$")

    def test_the_two_deploy_workflows_differ_only_where_a_site_needs_it(self):
        import difflib
        old, new = (p.read_text(encoding="utf-8").splitlines() for p in (FILES / ".github/workflows/pages.yml", SITE / ".github/workflows/site.yml"))
        lines = [l for l in difflib.unified_diff(old, new, lineterm="", n=0) if l[0] in "+-" and l[:3] not in ("+++", "---")]
        self.assertEqual([l for l in lines if l[0] == "-"], ["-      - '**/*.md'"])
        self.assertTrue(all(re.search(r"\.md'|setup-python|with:|python-version|pip install", l) for l in lines), lines)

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
        text = (FILES / ".agent" / f"{OLD}gate.toml{{% endif %}}.jinja").read_text(encoding="utf-8")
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
        self.assertIn("  when: \"{{ kind in ['app', 'site'] }}\"", text)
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
            for kind in (APP, SITE):
                self.assertEqual(icon.read_bytes(), (kind / "public" / icon.name).read_bytes(), icon.name)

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
        text = (FILES / ".agent" / "{% if kind != 'engine' %}profile.toml{% endif %}.jinja").read_text(encoding="utf-8")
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

    @unittest.skipUnless(importlib.util.find_spec("jinja2"), "jinja2 is not installed (it comes with copier)")
    def test_the_first_items_give_a_board_that_passes_and_its_view(self):
        import datetime
        import jinja2
        board = load("board", ROOT / "board" / "board.py")
        env = jinja2.Environment(keep_trailing_newline=True)
        now = datetime.datetime.now(datetime.timezone.utc)
        for kind in ("page", "app", "site", "engine"):
            for own in (False, True):
                for targets in (["web"], ["web", "android"])[:2 if kind in ("page", "app") else 1]:
                    with self.subTest(kind=kind, own=own, targets=targets), tempfile.TemporaryDirectory() as tmp:
                        given = {"kind": kind, "own_slices": own, "targets": targets, "package": "x_y", "name": "x-y"}
                        top = pathlib.Path(tmp)
                        (top / "backlog").mkdir()
                        (top / "docs").mkdir()
                        for f in [*(FILES / "backlog").iterdir(), FILES / "docs/BACKLOG.md.jinja"]:
                            name = env.from_string(f.name).render(given).removesuffix(".jinja")
                            left_out = own and name in ("02-plan.md", "04-slice-1.md") or kind == "engine" and name == "03-design.md"       # copier.yml
                            if name and not left_out:
                                text = f.read_text(encoding="utf-8")
                                (top / f.parent.name / name).write_text(env.from_string(text).render(given) if f.suffix == ".jinja" else text, encoding="utf-8")
                        items = board.load(tmp)
                        self.assertEqual(board.check(tmp, items, now), [])           # also: docs/BACKLOG.md is the view of the items
                        first = board.next_item(items, now)
                        self.assertEqual(first and first["id"], "02-plan" if not own else None if kind == "engine" else "03-design")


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
        shutil.copytree(ROOT, cls.template, ignore=lambda at, names: shutil.ignore_patterns(".git", "__pycache__", "out", "node_modules")(at, names) | ({"plans"} if at == str(ROOT / "docs") else set()))  # docs/plans: 280 MB of records that no product reads, and each npm install would take them
        for i, url in enumerate(("ssh://git@github.com/apcanario/toolkit.git", "https://github.com/apcanario/toolkit.git")):
            cls.env |= {f"GIT_CONFIG_KEY_{i}": f"url.{cls.template.as_uri()}.insteadOf", f"GIT_CONFIG_VALUE_{i}": url}
        cls.env["GIT_CONFIG_COUNT"] = "2"
        cls.sh(cls.template, "git", "init", "-q", "-b", "main")
        for name, value in (("gc.auto", "0"), ("maintenance.auto", "false")):  # no work of git in the background while the folder is taken away
            cls.sh(cls.template, "git", "config", name, value)
        cls.commit_template("first")
        cls.repo = cls.top / "scratch"
        cls.copy(cls.repo, *(w for a in cls.answers for w in ("-d", a)))
        cls.fill()
        cls.commit("first")

    # The places of the page about privacy that a person fills in: {the start of the text that stands there: an invented answer}.
    privacy = "www/privacy.html"
    places = {"TO FILL IN: the date": "31 January 2027", "TO FILL IN: what the app": "The level that you set.",
              "TO FILL IN: where a person": '<a href="mailto:test@example.invalid">test@example.invalid</a>'}

    @classmethod
    def fill(cls):
        file = cls.repo / cls.privacy
        cls.empty = file.read_text(encoding="utf-8")
        text = cls.empty
        for start, answer in cls.places.items():
            text, n = re.subn(re.escape(start) + r"""[^<"']*""", lambda m: answer, text)
            if n != 1:
                raise AssertionError(f"{cls.privacy}: {n} times: {start}")
        file.write_text(text, encoding="utf-8")

    def the_promise(self, words, built, step):
        """The built page has the approved words, and the gate is red when one of them, a place to fill in, the link or the mark is missing."""
        import html
        parts = re.findall(r"(?s)<h2>(.*?)</h2>\s*<p[^>]*>(.*?)</p>", self.read(built))
        self.assertEqual({n: html.unescape(p) for n, p in parts if n in words}, words)
        names = [n for n, _ in parts]
        self.assertEqual([n for n in names if n in words], list(words))
        self.assertEqual(names[-3:], ["Changes", "Copyright", "Contact"])
        for name in ("README.md", "docs/NEXT.md"):
            for word in (f"`{self.privacy}`", "Before this is published, a person checks", "accounts, analytics, crash reports, what a server sees"):
                self.assertIn(word, self.read(name), name)
        for start, answer in self.places.items():                       # each place alone
            left = re.search(re.escape(start) + r"""[^<"']*""", self.empty)[0]
            with self.subTest(start):
                self.fault(self.privacy, lambda b: b.replace(answer.encode(), left.encode()), "unit", start)
            with self.subTest(f"nothing in the place of: {start}"):
                self.fault(self.privacy, lambda b: b.replace(answer.encode(), b""), "unit", '"passed": false')
            with self.subTest(f"only the label is gone: {start}"):
                hint = left.replace("TO FILL IN: ", "")
                if "<a" in answer:
                    hint = f'<a href="#">{hint}</a>'
                self.fault(self.privacy, lambda b: b.replace(answer.encode(), hint.encode()), "unit", '"passed": false')
        for name, text in words.items():                                # one full stop less
            with self.subTest(name):
                self.fault(self.privacy, lambda b: b.replace(text.encode(), text[:-1].encode()), "unit", name)
        for file in self.marked:
            with self.subTest(f"the mark of {file}"):
                self.fault(file, lambda b: b.replace(MARK.encode(), b""), step, "the mark in the head")
        self.fault(self.marked[0], lambda b: re.sub(rb"<footer.*?</footer>", b"", b), step, "a link to privacy")

    @classmethod
    def sh(cls, cwd, *args, ok=True):
        got = subprocess.run([shutil.which(args[0]) or args[0], *args[1:]], cwd=cwd, env=cls.env,
                             stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8")
        if ok and got.returncode:
            raise AssertionError(f"{' '.join(args)}\n{got.stdout[-6000:]}")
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
        """The commands of README.md, "From go to a green repo": no --trust, and each one is seen."""
        to.mkdir(exist_ok=True)
        cls.sh(to, "git", "init", "-q", "-b", "main")
        cls.sh(to, "git", "commit", "-q", "--allow-empty", "-m", "Start")
        cls.sh(to, "python3", "-m", "copier", "copy", "--defaults", "--quiet", "--vcs-ref", "HEAD", *args, str(cls.template), ".")
        if (to / "package-lock.json").is_file():
            cls.sh(to, "npm", "ci", "--no-fund", "--no-audit")
        if (to / "capacitor.config.json").is_file():
            cls.sh(to, "npx", "cap", "add", "android")

    def whole(self):
        """What each new product has: no script was run, and nothing is left to repair."""
        self.assertIn("OK: the guard of toolkit", self.sh(self.top, "python3", str(self.template / "guard" / "install.py"), str(self.repo), "--check"))
        self.sh(self.repo, "python3", ".agent/board.py", "check")                    # docs/BACKLOG.md is the view of the items too
        flow = self.read(".github/workflows/gate.yml")
        self.assertNotIn("needs:", flow)                                             # one job
        gate = load("gate", ROOT / "gate" / "gate.py")
        cfg = gate.load_config(str(self.repo / ".agent" / "gate.toml"))
        lists = [*cfg["gate"]["docs"], *cfg["gate"]["force"], *cfg["smoke"]["map"]]
        files = self.sh(self.repo, "git", "ls-files").splitlines()
        self.assertEqual([f for f in files if not gate.matches(f, lists)], [], "in no list of .agent/gate.toml")
        for name in files:
            if name != ".agent/board.py":                                            # its table has the names of the models
                self.assertIsNone(PRIVATE.search((self.repo / name).read_bytes()), name)
        head = self.sh(self.template, "git", "rev-parse", "HEAD").strip()
        locks = [f for f in files if f.endswith("lock.json") and f != "package-lock.json"]
        for name in locks:
            lock = json.loads(self.read(name))
            self.assertEqual((lock["repo"], lock["commit"]), ("apcanario/toolkit", head), name)
        return locks

    def fault(self, path, change, step, says):
        """The gate, at one step, is red and says why; then the file is as it was."""
        file = self.repo / path
        before = file.read_bytes() if file.exists() else None
        file.parent.mkdir(parents=True, exist_ok=True)
        if change is None:
            file.unlink()
        else:
            file.write_bytes(change(before or b""))
        try:
            out = self.sh(self.repo, "python3", ".agent/gate.py", "run", "--base", "HEAD", "--only", step, "--report", ".gate/report.json", ok=False)
        finally:
            file.write_bytes(before) if before is not None else file.unlink()
        for words in [says] if isinstance(says, str) else says:
            self.assertIn(words, out)
        self.assertIn('"passed": false', out)
        self.assertEqual(self.sh(self.repo, "git", "status", "--porcelain"), "")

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
    marked = ("www/index.html", "www/privacy.html")

    def test_1_the_first_commit_passes_the_gate_and_the_tests(self):
        self.assertEqual(self.whole(), [])
        tree = self.sh(self.repo, "git", "rev-list", "--max-parents=0", "HEAD").strip()
        out = self.sh(self.repo, "sh", "scripts/guard/verify.sh", "--base", tree)
        self.assertIn("verify: OK", out)
        self.assertIn("5 passed", self.sh(self.repo, "npm", "run", "page"))
        self.assertIn("kind: page", self.read(".copier-answers.yml"))
        for name in ("src", "public", "lib", "index.html", "vite.config.ts", "tsconfig.json", "tools/taken.mjs", ".gitattributes"):
            self.assertFalse((self.repo / name).exists(), name)       # what only an app has
        here = self.sh(self.repo, "sh", "scripts/guard/run.sh", "here")
        for words in ("phase plan", "02-plan", "Paste: Attach the vault"):
            self.assertIn(words, here)
        self.assertIn("<h1>Scratch Product</h1>", self.read("www/index.html"))
        self.assertIn("__VERSION__", self.read("tools/sw.js"))
        self.assertNotRegex(self.read("dist/sw.js"), "__[A-Z]+__")
        self.assertIn("'network' === 'cache'", self.read("dist/sw.js"))
        self.assertFalse((self.repo / ".github/workflows/full-nightly.yml").exists())
        self.sh(self.repo, "npm", "run", "shot")
        for theme in ("light", "dark"):
            self.assertTrue((self.repo / f".media/first-look-{theme}.png").is_file(), theme)
        self.assertNotIn("assets", self.sh(self.repo, "git", "check-ignore", "-v", "www/assets/logo.svg", ok=False))

    def test_1a_the_page_about_privacy_is_there_and_a_fault_in_it_is_red(self):
        self.the_promise(APP_WORDS, "dist/privacy.html", "page")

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
        for name in ("scripts", ".claude", ".github/workflows/gate.yml", ".gitleaks.toml", "package-lock.json", "docs/BACKLOG.md"):
            self.assertFalse((old / name).exists(), name)             # a repo with files of its own: guard/install.py merges (adopt.py)
        self.sh(self.top, "python3", str(self.template / "guard" / "install.py"), str(old))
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
    engines = ("clock", "file-out", "haptics", "pitch", "random", "sound-start", "stage", "storage", "wake-lock")
    answers = ("kind=app", "name=scratch", "title=Scratch App", f"engines=[{', '.join(engines)}]", "look=rcl", "targets=[web, android]")
    privacy = "src/privacy.html"
    marked = ("index.html", "src/privacy.html")

    def test_1_the_first_commit_passes_the_gate(self):
        self.assertEqual(self.whole(), ["engines/lock.json", "lib/lock.json", "look/lock.json"])
        first = self.sh(self.repo, "git", "rev-list", "--max-parents=0", "HEAD").strip()
        self.assertIn("verify: OK", self.sh(self.repo, "sh", "scripts/guard/verify.sh", "--base", first))
        steps = {n: s["result"] for n, s in json.loads(self.read(".gate/ledger.json")).items()}
        self.assertEqual(steps, dict.fromkeys(("typecheck", "unit", "page", "release"), "pass"))
        for name in self.engines:
            self.assertTrue((self.repo / "engines" / f"{name}.js").is_file(), name)
        self.assertFalse((self.repo / "www").exists())
        self.assertTrue((self.repo / "android").is_dir())
        self.assertNotIn("dress:", self.read("index.html"))
        self.assertIn('data-sign="play"', self.read("index.html"))         # the one markup, that the base draws in rcl
        self.assertNotIn("www/", self.read("backlog/04-slice-1.md") + self.read("tools/icons.mjs") + self.read("AGENTS.md"))
        kept = json.loads(re.search(r"const FILES = (\[.*?\]);", self.read("dist/sw.js"))[1])
        self.assertIn("'network' === 'cache'", self.read("dist/sw.js"))
        self.change(self.repo, "package.json", '"private": true,', '"private": true,\n  "shell": "cache",')
        self.sh(self.repo, "npm", "run", "build")
        self.assertIn("'cache' === 'cache'", self.read("dist/sw.js"))
        self.sh(self.repo, "git", "checkout", "package.json")
        built = {"./" + p.relative_to(self.repo / "dist").as_posix() for p in (self.repo / "dist").rglob("*") if p.is_file()}
        self.assertEqual({*kept, "./sw.js"}, {*built, "./"})

    def test_1a_the_page_about_privacy_is_there_and_a_fault_in_it_is_red(self):
        self.the_promise(APP_WORDS, "dist/privacy.html", "page")
        self.assertFalse((self.repo / "dist" / "src").exists())
        (self.repo / "src/privacy.html").rename(self.repo / "kept.html")       # an app from before this page: an update brings vite.config.ts
        try:
            self.sh(self.repo, "npm", "run", "build")
            self.assertTrue((self.repo / "dist/index.html").is_file())
            self.assertFalse((self.repo / "dist/privacy.html").exists())
        finally:
            (self.repo / "kept.html").rename(self.repo / "src/privacy.html")

    def test_1b_an_app_for_the_web_alone_has_no_type_error_and_its_page(self):
        """With Android the packages bring the types of Node, and a script that needs them is green there only."""
        plain = self.top / "plain"
        self.copy(plain, "-d", "kind=app", "-d", "name=plain")
        self.assertFalse((plain / "node_modules/@types/node").exists())
        self.sh(plain, "npm", "run", "types")
        self.sh(plain, "npm", "run", "build")
        self.assertTrue((plain / "dist/privacy.html").is_file())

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
            self.assertEqual(len(sets), 512)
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


@unittest.skipUnless(importlib.util.find_spec("copier"), "copier is not installed (pip install copier==9.19.1)")
class Site(Scratch):
    """One site of many pages, with a look. The tests run in the order of their names."""
    answers = ("kind=site", "name=scratch", "title=Scratch Site", "look=esc")
    privacy = "src/draw.py"
    places = {k: v for k, v in Scratch.places.items() if "the app" not in k}
    marked = ("src/draw.py", "tools/build.py")

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.sh(cls.repo, sys.executable, "-m", "pip", "install", "-q", "--target", str(cls.top / "pip"), "-r", "requirements.txt")
        cls.env["PYTHONPATH"] = str(cls.top / "pip")

    def tree(self, name):
        """A copy of the content and the code, to change as you like."""
        to = self.top / name
        shutil.copytree(self.repo, to, ignore=shutil.ignore_patterns(".git", "node_modules", "dist", "out", ".gate"))
        return to

    def write(self, root, files):
        for name, body in files.items():
            (root / name).parent.mkdir(parents=True, exist_ok=True)
            (root / name).write_text(body, encoding="utf-8")

    def build(self, root, *args, ok=True):
        return self.sh(root, "python3", "tools/build.py", *args, ok=ok)

    def test_1_the_first_commit_passes_the_gate(self):
        self.assertEqual(self.whole(), ["lib/lock.json", "look/lock.json"])
        first = self.sh(self.repo, "git", "rev-list", "--max-parents=0", "HEAD").strip()
        self.assertIn("verify: OK", self.sh(self.repo, "sh", "scripts/guard/verify.sh", "--base", first))
        steps = {n: s["result"] for n, s in json.loads(self.read(".gate/ledger.json")).items()}
        self.assertEqual(steps, dict.fromkeys(("unit", "page"), "pass"))
        for name in ("www", "index.html", "vite.config.ts", "tools/sw.js", "tools/build.mjs", "scripts/release", ".github/workflows/release.yml", ".github/workflows/pages.yml", "pyproject.toml", "capacitor.config.json"):
            self.assertFalse((self.repo / name).exists(), name)
        self.assertIn("pip install -r requirements.txt", self.read(".github/workflows/site.yml"))
        self.assertNotIn("www/", self.read("backlog/03-design.md") + self.read("backlog/04-slice-1.md") + self.read("tools/icons.mjs") + self.read("AGENTS.md"))
        kept = json.loads(re.search(r"const FILES = (\[.*?\]);", self.read("dist/sw.js"))[1])
        self.assertFalse([k for k in kept if "first-steps" in k or "builds" in k])          # a module is kept when it is opened
        self.assertIn("./look/fonts/inter-latin-400-normal.woff2", kept)

    def test_1a_the_page_about_privacy_is_there_and_a_fault_in_it_is_red(self):
        self.the_promise(SITE_WORDS, "dist/privacy/index.html", "unit")

    def test_2_the_gate_finds_each_fault(self):
        page = "modules/first-steps/write-a-page.md"
        add = lambda text: lambda b: b + text.encode()
        faults = {
            "a broken link": (page, add("\n[x](no-such.md)\n"), "write-a-page.md: broken link: no-such.md"),
            "a link to a heading that is not there": (page, add("\n[x](../builds/editions.md#nothing)\n"), "that page has no heading with this name"),
            "a picture that is not there": ("modules/first-steps/hill.svg", None, "missing picture or file: hill.svg"),
            "a picture with no words": (page, add("\n![](hill.svg)\n"), "a picture with no words"),
            "a picture of another host": (page, add("\n![x](https://example.com/x.png)\n"), "a request to another host: https://example.com/x.png"),
            "a font of another host": ("src/site.css", add("@import url(https://example.com/x.css);\n"), "src/site.css: a request to another host"),
            "a link in the drawing": ("src/draw.py", lambda b: b.replace(b'to("site.css")', b'to("nothing.css")'), "src/draw.py: broken link: nothing.css"),
            "an old address that is in use": (page, lambda b: b.replace(b'"a-page"', b'"numbers"'), "the address /first-steps/numbers/ is there already"),
            "an edition with a module that is not there": ("catalog.toml", lambda b: b.replace(b'["first-steps"]', b'["first-step"]'), "Not there: first-step"),
            "two faults of one page, in one run": (page, add("\n[x](no-such.md) ![y](no-such.svg) [z](../builds/editions.md#nothing)\n"), ("broken link: no-such.md", "missing picture or file: no-such.svg", "broken link: ../builds/editions.md#nothing: that page")),
            "a head with no end": ("modules/builds/new.md", add('+++\nline = "x"\n# New\n'), "there is no second line +++"),
            "a block with no key": ("modules/builds/new.json", add('{"title": "x", "body": [{"table": {"head": []}}]}'), "(table): the key 'rows' is missing"),
            "a page with no title": ("modules/builds/new.md", add("Words.\n"), "modules/builds/new.md: no title"),
            "a block that nobody draws": ("modules/builds/new.json", add('{"title": "x", "body": [{"quiz": 1}]}'), "one of: text, table, picture"),
            "a library that was edited": ("lib/core.js", add("// mine\n"), "lib/core.js: edited by hand"),
        }
        for name, (path, change, says) in faults.items():
            with self.subTest(name):
                self.fault(path, change, "unit", says)

    def test_3_a_module_is_a_folder_and_an_edition_is_two_lines(self):
        root = self.tree("more")
        code = {p: p.read_bytes() for f in ("tools", "src") for p in (root / f).rglob("*") if p.is_file()}
        self.write(root, {"modules/knots/module.toml": 'title = "Knots"\nwas = ["ropes"]\n', "modules/knots/bowline.md": "# Bowline\n\nSee [write](../first-steps/write-a-page.md#the-head) and [builds](../builds/module.toml).\n",
                          "modules/knots/pictures/a.txt": "a", "modules/knots/_draft.md": "no title"})
        out = self.build(root)
        self.assertIn("all: 3 modules, 4 pages", out)
        self.assertIn('href="knots/"', (root / "dist/index.html").read_text(encoding="utf-8"))
        page = (root / "dist/knots/bowline/index.html").read_text(encoding="utf-8")
        self.assertIn('<a href="../../first-steps/write-a-page/#the-head">write</a> and <a href="../../builds/">builds</a>', page)
        self.assertTrue((root / "dist/knots/pictures/a.txt").is_file())
        for old, to in (("ropes", "../knots/"), ("ropes/bowline", "../../knots/bowline/"), ("first-steps/a-page", "../write-a-page/")):
            self.assertIn(f'<meta http-equiv="refresh" content="0; url={to}">', (root / "dist" / old / "index.html").read_text(encoding="utf-8"))
        with (root / "catalog.toml").open("a", encoding="utf-8") as f:
            f.write('\n[editions.rope]\ntitle = "Rope"\nmodules = ["knots"]\n')
        self.assertIn("rope: 1 modules, 1 pages", self.build(root, "--edition", "rope"))
        page = (root / "out/rope/knots/bowline/index.html").read_text(encoding="utf-8")
        self.assertIn("See write and builds.", page)                      # the words of a link that this edition does not hold
        self.assertFalse((root / "out/rope/first-steps").exists())
        self.assertTrue((root / "dist/first-steps").exists())             # the other edition is as it was
        self.assertEqual({p: p.read_bytes() for p in code}, code)

    def test_4_two_hundred_pages_build_in_seconds_and_no_page_holds_another(self):
        import time
        root = self.tree("many")
        words = "The rope goes round the post and under itself, and then it holds. " * 12
        for m in range(10):
            self.write(root, {f"modules/m{m}/module.toml": f'title = "Module {m}"\n'})
            self.write(root, {f"modules/m{m}/p{p:02}.md": f"# Page {m}-{p}\n\nMark-{m}-{p}. [Next](p{(p + 1) % 20:02}.md)\n\n" + "".join(f"## Part {i}\n\n{words}\n\n" for i in range(8)) for p in range(20)})
        start = time.monotonic()
        out = self.build(root)
        took = time.monotonic() - start
        self.assertIn("12 modules, 203 pages", out)
        self.assertLess(took, 20)
        built = {p: p.read_text(encoding="utf-8") for p in (root / "dist").rglob("*.html")}
        self.assertEqual({len(re.findall(r"Mark-\d-\d+", t)) for t in built.values()}, {0, 1})
        self.assertLess(max(map(len, built.values())), 20000)
        self.assertNotIn("m3/p", (root / "dist/sw.js").read_text(encoding="utf-8"))

    def test_5_an_update_never_writes_in_the_product_files(self):
        own = ("catalog.toml", "modules/first-steps/write-a-page.md", "src/draw.py", "src/site.css", "public/icon.svg", "tests/page.spec.mjs")
        for name in own:
            (self.repo / name).write_text("OURS", encoding="utf-8")
        shutil.rmtree(self.repo / "modules" / "builds")
        self.commit("ours")
        for name in own:
            path = next(p for p in (SITE / name, SITE / f"{name}.jinja") if p.is_file())
            (self.template / path.relative_to(ROOT)).write_text("PLANTED", encoding="utf-8")
        self.change(self.template / SITE.relative_to(ROOT), "tools/build.py", '"""Builds the site', '"""PLANTED TOOL. Builds the site')
        self.commit_template("planted")
        self.sh(self.repo, "python3", "-m", "copier", "update", "--trust", "--defaults", "--quiet", "--vcs-ref", "HEAD")
        for name in own:
            self.assertEqual(self.read(name), "OURS", name)
        self.assertFalse((self.repo / "modules" / "builds").exists())
        self.assertFalse((self.repo / "www").exists())
        self.assertIn("PLANTED TOOL", self.read("tools/build.py"))


@unittest.skipUnless(importlib.util.find_spec("copier"), "copier is not installed (pip install copier==9.19.1)")
class Engine(Scratch):
    """One engine with no screen. The tests run in the order of their names."""
    answers = ("kind=engine", "name=bar-maker", "title=Bar Maker", 'description=Draws "bars".')
    fill = classmethod(lambda cls: None)                       # no screen, no page

    def test_1_the_first_commit_passes_the_gate(self):
        self.assertEqual(self.whole(), [])
        first = self.sh(self.repo, "git", "rev-list", "--max-parents=0", "HEAD").strip()
        self.assertIn("verify: OK", self.sh(self.repo, "sh", "scripts/guard/verify.sh", "--base", first))
        self.assertEqual({n: s["result"] for n, s in json.loads(self.read(".gate/ledger.json")).items()}, {"unit": "pass"})
        for name in ("www", "src", "public", "design", "tools", "media.toml", "package.json", "node_modules", "playwright.config.mjs", "backlog/03-design.md",
                     ".github/workflows/pages.yml", ".github/workflows/site.yml", ".github/workflows/design-baselines.yml"):
            self.assertFalse((self.repo / name).exists(), name)
        item = self.read("backlog/04-slice-1.md")
        for word in ("www/", "phone", "03-design", "node_modules"):
            self.assertNotIn(word, item)
        self.assertIn("touches: bar_maker/, tests/", item)

    def test_2_the_command_makes_its_file_and_the_gate_finds_a_change_of_it(self):
        self.sh(self.repo, "python3", "-m", "bar_maker", "examples/first.toml", "--out", "out/first.svg")
        self.assertEqual(self.read("out/first.svg"), self.read("examples/first.svg"))
        # not 321: Python takes its compiled file again when the size and the second of the change are the same
        self.fault("bar_maker/make.py", lambda b: b.replace(b"WIDE, HIGH, GAP = 320", b"WIDE, HIGH, GAP = 1320"), "unit", "test_the_example_gives_its_file")
        self.fault("tests/test_make.py", lambda b: b + b"raise SystemExit(3)\n", "unit", '"passed": false')

    def test_2b_the_gate_sees_an_example_that_is_markdown(self):
        gate = load("gate", ROOT / "gate" / "gate.py")
        cfg = gate.load_config(str(self.repo / ".agent" / "gate.toml"))
        for name in ("examples/first.md", "tests/x.md", "bar_maker/words.md"):
            self.assertEqual(gate.make_plan(cfg, [name])["kind"], "force", name)
        for name in ("README.md", "docs/NEXT.md", "backlog/02-plan.md", "marketing/product.md"):
            self.assertEqual(gate.make_plan(cfg, [name])["kind"], "nothing", name)

    def test_3_it_installs_as_a_command_and_has_a_release(self):
        self.sh(self.repo, sys.executable, "-m", "pip", "install", "-q", "--no-deps", "--target", str(self.top / "installed"), ".")
        got = subprocess.run([str(self.top / "installed" / "bin" / "bar-maker"), "--version"], capture_output=True, text=True, env={**self.env, "PYTHONPATH": str(self.top / "installed")}, cwd=self.top)
        self.assertEqual((got.returncode, got.stdout), (0, "0.1.0\n"), got.stderr)
        self.assertEqual(self.sh(self.repo, "git", "status", "--porcelain"), "")
        out = self.sh(self.repo, "python3", "scripts/release/release.py", "open", "--bump", "minor", "--dry-run")
        self.assertIn("0.2.0", out)

    def test_9_an_update_never_writes_in_the_package(self):
        own = ("bar_maker/make.py", "tests/test_make.py", "examples/first.toml", "pyproject.toml")
        for name in own:
            (self.repo / name).write_text("OURS", encoding="utf-8")
        self.commit("ours")
        for name in ("{{ package }}/make.py.jinja", "tests/test_make.py.jinja", "examples/first.toml", "pyproject.toml.jinja"):
            (self.template / ENGINE.relative_to(ROOT) / name).write_text("PLANTED", encoding="utf-8")
        self.change(self.template / "template" / "files", "AGENTS.md.jinja", 'No "done" without', 'PLANTED: no "done" without')
        self.commit_template("planted")
        self.sh(self.repo, "python3", "-m", "copier", "update", "--trust", "--defaults", "--quiet", "--vcs-ref", "HEAD")
        for name in own:
            self.assertEqual(self.read(name), "OURS", name)
        self.assertIn("PLANTED: no", self.read("AGENTS.md"))
        for name in ("package.json", "design", ".github/workflows/design-baselines.yml", "backlog/03-design.md"):
            self.assertFalse((self.repo / name).exists(), name)

    def test_5_a_name_that_python_uses_is_refused_and_a_digit_gets_a_letter(self):
        got = subprocess.run([sys.executable, "-m", "copier", "copy", "--defaults", "--quiet", "--vcs-ref", "HEAD", "-d", "kind=engine", "-d", "name=json",
                              str(self.template), str(self.top / "json")], env=self.env, capture_output=True, text=True)
        self.assertNotEqual(got.returncode, 0)
        self.assertIn("cannot have the name json", got.stderr + got.stdout)
        self.copy(self.top / "digit", "-d", "kind=engine", "-d", "name=4-bars")
        self.assertIn("OK", self.sh(self.top / "digit", "python3", "-m", "unittest", "discover", "tests"))
        self.assertTrue((self.top / "digit" / "e4_bars" / "make.py").is_file())

    def test_6_a_site_or_an_engine_with_android_is_refused(self):
        for kind in ("site", "engine"):
            got = subprocess.run([sys.executable, "-m", "copier", "copy", "--defaults", "--quiet", "--vcs-ref", "HEAD", "-d", f"kind={kind}", "-d", "name=x",
                                  "-d", "targets=[web, android]", str(self.template), str(self.top / f"no-{kind}")], env=self.env, capture_output=True, text=True)
            self.assertNotEqual(got.returncode, 0, kind)
            self.assertIn("only a page or an app has Android", got.stderr + got.stdout)


if __name__ == "__main__":
    unittest.main()
