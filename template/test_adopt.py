"""adopt.py: the backlog reader on small texts, then one invented old repo, adopted twice.

The second part needs copier==9.19.1, git and node; it is skipped where copier is not installed.
"""
import contextlib
import importlib.util
import io
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile
import tomllib
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("adopt", ROOT / "template" / "adopt.py")
adopt = importlib.util.module_from_spec(spec)
spec.loader.exec_module(adopt)

BACKLOG = """# Backlog

Nothing is worked that is not a row here.

## For Pedro

- Listen to version 0.4 on the phone. Report what sounds wrong.

## Queue

| Row | What | Why |
|---|---|---|
| L4 | Duplicates of the toolkit: `tools/make_icon.py`. Remove each when the kit can do its work. | Left by step F6. |
| L5 | A second row with a \\| pipe | |

### Bundle 2 · later

Prose between rows stays.

- **F2 Theme and terrain.** Built, awaiting a look.
  A second line of the same row.

  - a nested point
- [x] A ticked row
- [ ] An open box

```
a code block with
- a line that is not a row
```

1. A numbered row

## Done

- L1 (2026-12-22): the two teaser scripts draw from one file.

## Dropped

- R9: the music stops with the screen off. Settled as fine.

## Empty table

| # | Spec |
|---|---|
"""

PROFILE = """type = "code"
skills = []
modules = []

[commands]
check = "node tests/a.mjs && node tests/b.mjs"   # two programs
gate = ""                        # no gate tool in this repo yet
full = ""

[paths]
spec = "docs/SPEC.md"
backlog = "docs/BACKLOG.md"
changelog = "docs/CHANGELOG.md"
next = "docs/NEXT.md"

[budget]
full_minutes = 0
code_lines = 0
"""

PAGES = """name: Pages
on:
  push:
    branches: [main]
    paths-ignore:
      - 'docs/**'
      - '.agent/**'
  workflow_dispatch:
permissions:
  contents: read
jobs:
  deploy:
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
    steps:
      - run: node tools/build.mjs
      - uses: actions/deploy-pages@d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e # v4.0.5
"""


class Reader(unittest.TestCase):
    def setUp(self):
        self.items, self.intro, self.notes = adopt.convert(BACKLOG)

    def titles(self, state):
        return [i["title"] for i in self.items if i["state"] == state]

    def test_each_row_is_an_item_and_the_state_comes_from_the_heading_or_the_box(self):
        self.assertEqual(self.titles("inbox"), [
            "Listen to version 0.4 on the phone. Report what sounds wrong", "L4. Duplicates of the toolkit",
            "L5. A second row with a | pipe", "F2 Theme and terrain", "An open box", "A numbered row"])
        self.assertEqual(self.titles("done"), ["A ticked row", "L1 (2026-12-22): the two teaser scripts draw from one file"])
        self.assertEqual(self.titles("dropped"), ["R9: the music stops with the screen off. Settled as fine"])

    def test_a_row_keeps_its_lines_its_columns_and_its_section(self):
        body = {i["title"]: i["body"] for i in self.items}
        self.assertIn("A second line of the same row.\n\n- a nested point", body["F2 Theme and terrain"])
        self.assertTrue(body["F2 Theme and terrain"].endswith("Section: Queue › Bundle 2 · later"))
        self.assertIn("Row: L4\n\nWhat: Duplicates of the toolkit: `tools/make_icon.py`. Remove each when the kit can do "
                      "its work.\n\nWhy: Left by step F6.", body["L4. Duplicates of the toolkit"])

    def test_what_is_no_row_goes_to_the_intro_in_its_order(self):
        for words in ("Nothing is worked that is not a row here.", "**For Pedro**", "Prose between rows stays.",
                      "- a line that is not a row", "| # | Spec |"):
            self.assertIn(words, self.intro)
        self.assertLess(self.intro.index("**Queue**"), self.intro.index("Prose between rows stays."))
        self.assertNotIn("Listen to version", self.intro)

    def test_no_line_of_the_old_file_is_lost(self):
        new = "# Backlog\n" + self.intro + "\n" + "\n".join(i["body"] for i in self.items)   # the view has the title
        self.assertEqual(adopt.lost_lines(BACKLOG, new), [])
        self.assertEqual(adopt.lost_lines(BACKLOG + "\nA line that nobody kept.\n", new), ["A line that nobody kept."])

    def test_a_person_is_told_what_a_script_cannot_know(self):
        notes = " ".join(self.notes)
        self.assertIn('the table under "Queue" (Row, What, Why): 2 rows are items 2 to 3', notes)
        self.assertIn('the section "For Pedro": items 1 to 1 are in the inbox', notes)

    def test_the_small_tools(self):
        self.assertEqual(adopt.set_field(PROFILE, "commands", "gate", adopt.GATE).count(adopt.GATE), 1)
        self.assertIn('backlog = "backlog/"   # was: docs/BACKLOG.md', adopt.set_field(PROFILE, "paths", "backlog", "backlog/"))
        same = adopt.set_field(PROFILE, "paths", "next", "docs/NEXT.md")
        self.assertEqual(same, PROFILE)
        self.assertIn("[on_purpose]\nx = \"y\"", adopt.set_field(PROFILE, "on_purpose", "x", "y"))
        tomllib.loads(adopt.set_field(adopt.set_field(PROFILE, "commands", "new", "v"), "paths", "backlog", "backlog/"))
        raw = '{\n  "name": "x",\n  "scripts": {\n    "test": "node t.mjs"\n  }\n}\n'
        new = adopt.set_script(raw, "gate", adopt.GATE)
        self.assertEqual(json.loads(new)["scripts"], {"gate": adopt.GATE, "test": "node t.mjs"})
        self.assertEqual(adopt.set_script(new, "gate", "other").count('"gate"'), 1)
        self.assertEqual(json.loads(adopt.set_script('{"name": "x"}', "gate", "g"))["scripts"], {"gate": "g"})


OLD_FLOW = """name: APK
on:
  push:
    branches: [main]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v5.1.0
        with:
          java-version: 21
      - uses: someone/sign-android@v1
      - uses: actions/upload-artifact@v3
      - uses: ./.github/actions/local
      - run: ./gradlew assembleRelease
"""


class Hints(unittest.TestCase):
    """What a changed deploy workflow and a store folder need, said with the file and the line."""

    def repo(self, files):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = pathlib.Path(tmp.name)
        for name, body in files.items():
            (root / name).parent.mkdir(parents=True, exist_ok=True)
            (root / name).write_text(body, encoding="utf-8")
        subprocess.run(["git", "init", "-q", "-b", "main", str(root)], check=True)
        subprocess.run(["git", "-C", str(root), "add", "-A"], check=True)
        return adopt.Run(root, "x", "HEAD")

    def test_a_changed_workflow_gets_the_known_pins_and_the_rest_is_named_by_line(self):
        run = self.repo({".github/workflows/apk.yml": OLD_FLOW})
        run.lint([".github/workflows/apk.yml"])
        text = (run.repo / ".github/workflows/apk.yml").read_text()
        pins = adopt.known_pins()
        self.assertIn(f"      - uses: actions/checkout@{pins[('actions/checkout', '4')][0]} # {pins[('actions/checkout', '4')][1]}\n", text)
        self.assertIn(f"uses: actions/setup-java@{pins[('actions/setup-java', '5')][0]} # ", text)
        for same in ("uses: someone/sign-android@v1\n", "uses: actions/upload-artifact@v3\n", "uses: ./.github/actions/local\n",
                     "java-version: 21\n", "- run: ./gradlew assembleRelease\n"):
            self.assertIn(same, text)
        self.assertIn("workflows: 2 actions pinned by commit", run.did[0])
        self.assertRegex(text, r"uses: actions/checkout@[^\n]+\n        with:\n          persist-credentials: false\n      - uses: actions/setup-java")
        self.assertIn("`persist-credentials: false` added to each checkout of .github/workflows/apk.yml (1)", run.did[1])
        self.assertIn("`git ls-remote --tags https://github.com/<owner>/<name>`", run.hand[0])
        hand = run.hand[0]
        self.assertIn("apk.yml changed (the deploy filter), so the check `gate` now reads each whole file", hand)
        self.assertIn(".github/workflows/apk.yml:15: `- uses: someone/sign-android@v1`", hand)
        self.assertIn(".github/workflows/apk.yml:16: `- uses: actions/upload-artifact@v3`", hand)    # no pin of major 3 is known
        self.assertNotIn("actions/checkout", hand)
        self.assertIn("no `permissions:` at the top", hand)
        self.assertTrue(hand.rstrip().endswith(".github/workflows/apk.yml"))
        again = self.repo({".github/workflows/apk.yml": text.replace("jobs:", "permissions:\n  contents: read\njobs:")})
        again.lint([".github/workflows/apk.yml"])
        self.assertEqual(again.did, [])
        self.assertNotIn("no `permissions:`", again.hand[0])

    def test_every_known_pin_is_a_full_commit_of_the_same_major(self):
        pins = adopt.known_pins()
        self.assertGreater(len(pins), 8)
        for (name, major), (sha, version, _) in pins.items():
            self.assertRegex(sha, r"^[0-9a-f]{40}$")
            self.assertTrue(version.startswith(f"v{major}"), (name, major, version))

    def test_a_listing_in_store_must_move_to_fastlane(self):
        files = {"capacitor.config.json": '{"appId": "com.example.app"}', "store/listing.md": "# Title\n", "store/icon.png": "x",
                 "store/notes.txt": "x"}
        run = self.repo(files)
        run.listing()
        self.assertIn("listing: the store text is in store/listing.md, store/notes.txt.", run.hand[0])
        self.assertIn("`fastlane/metadata/android/<locale>/`", run.hand[0])
        for words in ("`title.txt` (30 characters)", "`short_description.txt` (80)", "`full_description.txt` (4,000)",
                      "the pictures (1 next to it)", "release.py listing"):
            self.assertIn(words, run.hand[0])
        kit = self.repo({"android/build.gradle": "x", "kit/play/listing.md": "x", "kit/player.md": "x"})
        kit.listing()
        self.assertIn("the store text is in kit/play/listing.md.", kit.hand[0])
        base = "fastlane/metadata/android/en-US/"
        moved = self.repo({**files, **{base + n: "x" for n in ("title.txt", "short_description.txt", "full_description.txt")}})
        moved.listing()
        self.assertEqual(moved.hand, [])
        web = self.repo({"store/listing.md": "x"})                    # no Android: no Play listing
        web.listing()
        self.assertEqual(web.hand, [])


class Gaps(Hints):
    """What the workers of thirteen repos reported (v0.27.0)."""
    test_a_changed_workflow_gets_the_known_pins_and_the_rest_is_named_by_line = None
    test_every_known_pin_is_a_full_commit_of_the_same_major = None
    test_a_listing_in_store_must_move_to_fastlane = None

    def test_a_checkout_that_a_later_push_needs_is_only_listed(self):
        text = "    steps:\n      - name: Get it\n        uses: actions/checkout@v4\n        with:\n          fetch-depth: 0\n      - run: make\n"
        new, added, asks = adopt.no_token(text)
        self.assertEqual((added, asks), (1, []))
        self.assertIn("        with:\n          persist-credentials: false\n          fetch-depth: 0\n", new)
        self.assertEqual(adopt.no_token(new), (new, 0, []))
        push = text.replace("make", "git push origin HEAD:main")
        self.assertEqual(adopt.no_token(push), (push, 0, [3]))

    def test_an_app_in_an_inner_android_folder_is_found(self):
        run = self.repo({"phone/android/app/build.gradle": "x", "package.json": "{}"})
        self.assertEqual({k: run.facts()[k] for k in ("android", "folder", "why")},
                         {"android": True, "folder": "phone/android", "why": ["phone/android/"]})
        self.assertEqual(self.repo({"android/app/build.gradle": "x"}).facts()["folder"], "")

    def test_a_later_run_writes_no_second_entry(self):
        log = "# Changelog\n\n## 2026-12-22 · the pipeline, in my own words\n"
        run = self.repo({"docs/CHANGELOG.md": log, ".copier-answers.yml": "_commit: x\n"})
        run.changelog()
        self.assertEqual(run.read("docs/CHANGELOG.md"), log)
        first = self.repo({"docs/CHANGELOG.md": log})
        first.changelog()
        self.assertIn(adopt.ENTRY, first.read("docs/CHANGELOG.md"))

    def test_an_old_gate_is_known_by_its_words(self):
        old = (ROOT / "gate/gate.py").read_text(encoding="utf-8")
        for body, said in ((old, True), ('"""Leave out each content folder that fails."""\n', False)):
            run = self.repo({"tools/gate.py": body, "package.json": '{"scripts": {}}\n'})
            run.scripts()
            self.assertEqual(any("tools/gate.py: an older copy" in h for h in run.hand), said)

    def test_markdown_is_content_only_where_something_deploys(self):
        self.assertEqual(self.repo({"notes/a.md": "x"}).content_md(), [])
        self.assertEqual(self.repo({"notes/a.md": "x", ".github/workflows/release.yml": "gh release create"}).content_md(), [])
        self.assertEqual(self.repo({"notes/a.md": "x", ".github/workflows/pages.yml": PAGES}).content_md(), ["notes"])

    def test_the_whole_folder_as_the_upload_is_named(self):
        flow = PAGES.replace("      - uses: actions/deploy-pages", "      - uses: actions/upload-pages-artifact@v3\n        with:\n"
                             "          path: %s\n      - uses: actions/deploy-pages")
        for path, said in ((".", True), ("'./'", True), ("dist", False)):
            run = self.repo({".github/workflows/pages.yml": flow % path, "index.html": "x"})
            run.deploy()
            self.assertEqual(any("pages.yml uploads the whole folder" in h for h in run.hand), said, path)

    def test_a_text_repo_puts_the_folders_that_no_program_names_in_docs(self):
        files = {".agent/profile.toml": 'type = "text"\n[commands]\ncheck = "python3 tools/check.py"\n', "essays/a.txt": "x",
                 "poems/a.txt": "x", "tools/check.py": "open('essays/a.txt')\n"}
        run = self.repo(files)
        run.gate_toml()
        cfg = tomllib.loads(run.read(".agent/gate.toml"))["gate"]
        self.assertIn("poems/**", cfg["docs"])
        self.assertIn("essays/**", cfg["force"])
        walks = self.repo({**files, "tools/check.py": "subprocess.run(['git', 'ls-files'])\n"})
        walks.gate_toml()
        self.assertIn("poems/**", tomllib.loads(walks.read(".agent/gate.toml"))["gate"]["force"])
        code = self.repo({**files, ".agent/profile.toml": files[".agent/profile.toml"].replace("text", "code")})
        code.gate_toml()
        self.assertIn("poems/**", tomllib.loads(code.read(".agent/gate.toml"))["gate"]["force"])

    def test_a_table_cell_with_several_lines_is_one_row(self):
        old = "# Backlog\n\n| Row | What | Why |\n|---|---|---|\n| A | first line\n- a point\nlast line | because |\n| B | short | |\n\nAfter.\n"
        items, intro, _ = adopt.convert(old)
        self.assertEqual([i["title"] for i in items], ["A. first line - a point last line", "B. short"])
        self.assertIn("What: first line\n- a point\nlast line\n\nWhy: because", items[0]["body"])
        self.assertEqual(intro.strip(), "After.")
        self.assertEqual(adopt.lost_lines(old, "# Backlog\n" + "\n".join(i["body"] for i in items) + intro), [])
        broken = "| A | B |\n|---|---|\n| never closed\n\n- a row\n"                    # not eaten: the next row is still a row
        self.assertEqual([i["title"] for i in adopt.convert(broken)[0]], ["a row"])

    def test_scripts_that_read_the_old_backlog_are_listed(self):
        run = self.repo({"docs/BACKLOG.md": "# Backlog\n\n- a row\n", "tools/count.py": "open('docs/BACKLOG.md')\n", "tools/x.py": "1\n"})
        run.board()
        self.assertTrue(any("these scripts name BACKLOG.md" in h and "tools/count.py" in h and "x.py" not in h for h in run.hand))

    def test_a_private_repo_is_not_told_to_run_the_ruleset(self):
        run = self.repo({"a.txt": "x"})
        for private, words, not_ in ((True, "`ruleset.sh` does not work there", "--apply"), (False, "--apply", "private"), (None, "for a public repo only", "is private")):
            run.is_private = lambda p=private: p
            out = io.StringIO()
            with contextlib.redirect_stdout(out):
                run.report()
            self.assertIn(words, out.getvalue())
            self.assertNotIn(not_, out.getvalue())

    def test_a_file_keeps_its_line_ends_and_its_last_newline(self):
        run = self.repo({})
        profile = '[commands]\r\ncheck = "x"\r\n'.encode()
        for name, old in (("crlf.toml", profile), ("lf.toml", profile.replace(b"\r", b"")), ("open.toml", profile[:-2])):
            (run.repo / name).write_bytes(old)
            run.write(name, adopt.set_field(run.read(name), "paths", "next", "n"))
            new = (run.repo / name).read_bytes()
            self.assertEqual((new.count(b"\r\n") == new.count(b"\n"), new.endswith(b"\n")), (b"\r" in old, old.endswith(b"\n")), name)
            self.assertIn(b'next = "n"', new)
        flow = PAGES.replace("\n", "\r\n").encode()
        (run.repo / ".github/workflows").mkdir(parents=True)
        (run.repo / ".github/workflows/pages.yml").write_bytes(flow)
        adopt.drift.fix_deploy(run.repo)
        new = (run.repo / ".github/workflows/pages.yml").read_bytes()
        self.assertNotEqual(new, flow)
        self.assertEqual(new.count(b"\r\n"), new.count(b"\n"))

    def test_no_file_of_a_data_folder_is_listed(self):
        run = self.repo({".agent/profile.toml": 'type = "data"\n[commands]\ncheck = "true"\n[paths]\ndata = ["chats/"]\n',
                         "chats/invented person.txt": "x", "chats/invent\u00e9d.md": "x", "other/a.txt": "x"})
        run.gate_toml()
        self.assertEqual([f for f in run.files() + run.tracked() if "chats" in f], [])
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            run.report()
        self.assertNotRegex(out.getvalue() + run.read(".agent/gate.toml"), "invent|chats")
        self.assertIn("other/**", run.read(".agent/gate.toml"))


@unittest.skipUnless(importlib.util.find_spec("copier") and shutil.which("node"), "copier or node is not installed")
class OldRepo(unittest.TestCase):
    """One invented old repo with an Android wrapper, a hand-written backlog, a token file and a deploy workflow."""

    @classmethod
    def setUpClass(cls):
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        cls.top = pathlib.Path(tmp.name)
        cls.env = {**os.environ, "GIT_AUTHOR_NAME": "Test", "GIT_AUTHOR_EMAIL": "test@example.invalid",
                   "GIT_COMMITTER_NAME": "Test", "GIT_COMMITTER_EMAIL": "test@example.invalid"}
        cls.toolkit = cls.toolkit_copy(cls.top)
        cls.repo = cls.top / "work" / "old-app"
        own = {"index.html": "<link rel=\"stylesheet\" href=\"tokens.css\"><p>app</p>\n", "AGENTS.md": "# old-app\n\nOwn rules.\n",
               "CLAUDE.md": "@AGENTS.md\n", "README.md": "# old-app\n", ".gitignore": "node_modules\n",
               "package.json": '{\n  "name": "old-app",\n  "description": "An invented app",\n  "scripts": {\n'
                               '    "build": "node tools/build.mjs"\n  }\n}\n',
               "capacitor.config.ts": "const config = {\n  appId: \"com.example.oldapp\",\n  webDir: \"dist\"\n};\nexport default config;\n",
               "android/build.gradle": "// own\n", "tools/build.mjs": "console.log('built')\n",
               "tests/a.mjs": "console.log('a ok')\n", "tests/b.mjs": "console.log('b ok')\n",
               "fonts/OFL.txt": "licence\n", "CNAME": "example.invalid\n", "content/page.md": "# content\n",
               "docs/BACKLOG.md": BACKLOG, "docs/CHANGELOG.md": "# Changelog\n\nNewest first.\n\n## 2026-12-01 · the first entry\n\nText.\n",
               "docs/NEXT.md": "NEXT: nothing\n", "docs/SPEC.md": "# Spec\n", ".agent/profile.toml": PROFILE,
               ".github/workflows/pages.yml": PAGES}
        for name, body in own.items():
            (cls.repo / name).parent.mkdir(parents=True, exist_ok=True)
            (cls.repo / name).write_text(body, encoding="utf-8")
        cls.sh(cls.repo, "git", "init", "-q", "-b", "main")
        cls.sh(cls.repo, "python3", str(ROOT / "tokens" / "extract.py"), str(ROOT / "tokens/fixtures/theme.css"), "--out", "design")
        cls.sh(cls.repo, "node", str(ROOT / "tokens" / "check.mjs"), "design/tokens.json", "tokens.css", "--write")
        cls.sh(cls.repo, "git", "add", "-A")
        cls.sh(cls.repo, "git", "commit", "-q", "-m", "the old repo")
        cls.sh(cls.repo, "git", "switch", "-q", "-c", "restructure/P12")
        cls.own = own
        cls.first = cls.adopt()
        cls.after_first = cls.snapshot()
        cls.second = cls.adopt()

    @classmethod
    def toolkit_copy(cls, top):
        """The working tree of this toolkit as a scratch git repo that copier renders."""
        toolkit = top / "toolkit"
        shutil.copytree(ROOT, toolkit, ignore=lambda at, names: shutil.ignore_patterns(".git", "__pycache__", "out", "node_modules")(at, names) | ({"plans"} if at == str(ROOT / "docs") else set()))  # docs/plans: 280 MB of records that no product reads, and each npm install would take them
        env = {**os.environ, "GIT_AUTHOR_NAME": "Test", "GIT_AUTHOR_EMAIL": "test@example.invalid",
               "GIT_COMMITTER_NAME": "Test", "GIT_COMMITTER_EMAIL": "test@example.invalid"}
        # after a commit of so many files git cleans up in the background, and would still write here while the folder is taken away
        for args in (("init", "-q", "-b", "main"), ("config", "gc.auto", "0"), ("config", "maintenance.auto", "false"),
                     ("add", "-A"), ("commit", "-q", "-m", "toolkit")):
            subprocess.run(["git", "-C", str(toolkit), *args], check=True, env=env, capture_output=True)
        return toolkit

    @classmethod
    def sh(cls, cwd, *args):
        got = subprocess.run([shutil.which(args[0]) or args[0], *args[1:]], cwd=cwd, env=cls.env, capture_output=True,
                             text=True, encoding="utf-8")
        if got.returncode:
            raise AssertionError(f"{' '.join(args)}\n{got.stdout[-3000:]}{got.stderr[-3000:]}")
        return got.stdout

    @classmethod
    def adopt(cls):
        out = io.StringIO()
        with contextlib.redirect_stdout(out), mock_env(cls.env):
            code = adopt.main([str(cls.repo), "--source", str(cls.toolkit), "--vcs-ref", "HEAD"])
        assert code == 0, out.getvalue()
        return out.getvalue()

    @classmethod
    def snapshot(cls):
        return {p.relative_to(cls.top).as_posix(): p.read_bytes() for p in sorted((cls.top / "work").rglob("*"))
                if p.is_file() and ".git/" not in p.as_posix() and ".gate/" not in p.as_posix()}

    def read(self, name):
        return (self.repo / name).read_text(encoding="utf-8")

    def test_the_targets_come_from_the_repo(self):
        answers = self.read(".copier-answers.yml")
        self.assertIn("targets:\n- web\n- android\n", answers)
        self.assertIn("app_id: com.example.oldapp", answers)
        self.assertIn("adopt: true", answers)
        self.assertIn("targets [web, android] (found capacitor.config.ts; app id com.example.oldapp)", self.first)
        self.assertFalse((self.repo / "capacitor.config.json").exists())     # the repo has its own, as .ts

    def test_an_app_with_android_gets_the_release_files(self):
        for name, src in adopt.release.FILES.items():
            self.assertEqual(self.read(name), (ROOT / "release" / src).read_text(encoding="utf-8"), name)
        self.assertNotIn("release", tomllib.loads(self.read(".agent/profile.toml")).get("on_purpose", {}))
        self.assertIn("the gate part `release`", self.first)

    def test_no_file_of_the_app_changed(self):
        for name in ("index.html", "AGENTS.md", "README.md", "capacitor.config.ts", "android/build.gradle", "tools/build.mjs",
                     "tests/a.mjs", "docs/SPEC.md", "tokens.css", "design/tokens.json"):
            self.assertEqual(self.read(name), self.own.get(name, self.read(name)), name)
        self.assertEqual(self.sh(self.repo, "git", "status", "--porcelain", "--", "index.html", "tools/build.mjs", "tests", "android", "tokens.css"), "")

    def test_the_gate_lists_each_file_and_names_what_no_standard_list_covers(self):
        gate = adopt.gate.load_config(str(self.repo / ".agent/gate.toml"))
        self.assertEqual(gate["unit"]["full"], "sh -c 'node tests/a.mjs && node tests/b.mjs'")
        files = self.sh(self.repo, "git", "ls-files", "--cached", "--others", "--exclude-standard").split()
        known = gate["gate"]["docs"] + gate["gate"]["force"]
        self.assertEqual([f for f in files if not adopt.gate.matches(f, known)], [])
        self.assertIn("# In no standard list, so named one by one: CNAME, content/**, fonts/**", self.read(".agent/gate.toml"))
        self.assertIn("CNAME, content/**, fonts/**", self.first)
        self.assertIn("*.md", gate["gate"]["docs"])                  # content/page.md may be content: not `**/*.md`
        self.assertNotIn("**/*.md", gate["gate"]["docs"])
        plan = adopt.gate.make_plan(gate, ["design/tokens.json"])
        self.assertEqual(plan["kind"], "force")
        self.assertEqual(adopt.gate.make_plan(gate, ["docs/SPEC.md", "backlog/01-x.md", "scripts/guard/guard.py"])["kind"], "nothing")

    def test_the_board_holds_each_row_and_the_view_is_generated(self):
        names = sorted(p.name for p in (self.repo / "backlog").glob("*.md"))
        self.assertEqual(len(names), 10)                            # 9 rows and README.md
        self.assertEqual(names[0], "01-listen-to-version-0-4-on-the-phone-report-what-s.md")
        view = self.read("docs/BACKLOG.md")
        self.assertTrue(view.startswith(adopt.board.GENERATED_MARK))
        self.assertEqual(adopt.lost_lines(BACKLOG, view), [])
        self.assertIn(f"({len([l for l in BACKLOG.splitlines() if l.strip()])} lines) to 9 files in backlog/ "
                      "(6 inbox, 2 done, 1 dropped)", self.first)
        self.assertIn("lines lost: 0", self.first)
        self.assertIn("check: 9 item(s), no failure", self.sh(self.repo, "python3", ".agent/board.py", "check"))

    def test_profile_scripts_ignore_and_changelog(self):
        profile = tomllib.loads(self.read(".agent/profile.toml"))
        self.assertEqual((profile["commands"]["gate"], profile["paths"]["backlog"]), (adopt.GATE, "backlog/"))
        self.assertIn("# two programs", self.read(".agent/profile.toml"))        # each other line stays
        scripts = json.loads(self.read("package.json"))["scripts"]
        self.assertEqual(scripts["gate"], adopt.GATE)
        self.assertEqual(scripts["tokens:check"], "node tools/tokens.mjs")
        self.assertEqual(scripts["build"], "node tools/build.mjs")
        self.assertIn("\n.gate/\n", self.read(".gitignore"))
        log = self.read("docs/CHANGELOG.md")
        self.assertEqual(log.count("the shared pipeline (restructure step P12)"), 1)
        self.assertLess(log.index("the shared pipeline"), log.index("the first entry"))

    def test_the_token_check_is_the_toolkits_and_is_locked(self):
        self.assertEqual(self.read("tools/tokens.mjs"), (ROOT / "tokens" / "check.mjs").read_text(encoding="utf-8"))
        self.assertIn("tools/tokens.mjs", json.loads(self.read(".agent/guard.lock"))["files"])
        self.sh(self.repo, "npm", "run", "tokens:check")

    def test_an_update_of_the_guard_starts_no_deploy_and_a_build_input_still_does(self):
        flow = self.read(".github/workflows/pages.yml")
        for glob in ("scripts/guard/**", ".github/workflows/gate.yml", ".copier-answers.yml", "backlog/**", ".claude/**"):
            self.assertEqual(flow.count(f"'{glob}'"), 1, glob)
        filters = adopt.drift.push_filter(flow)
        for path in ("tools/tokens.mjs", "index.html", "package.json", "content/page.md"):
            self.assertTrue(adopt.drift.starts(filters, path), path)
        self.assertNotIn("**/*.md", flow)                           # nobody can say from here that Markdown is no content
        self.assertIn("`**/*.md` is not in pages.yml", self.first + self.second)

    def test_the_checks_pass_and_the_hand_list_is_printed(self):
        self.assertIn("verify.sh: OK", self.first)
        self.assertIn("install.py --check: OK", self.first)
        self.assertIn("DECIDE BY HAND", self.first)
        for words in ("all 6 open rows are `inbox`", "complete the entry", "nightly:", "router text"):
            self.assertIn(words, self.first)
        self.assertIn("verify: OK", self.sh(self.repo, "sh", "scripts/guard/verify.sh"))

    def test_a_second_run_changes_nothing_and_nothing_is_written_outside_the_repo(self):
        after = self.snapshot()
        self.assertEqual(sorted(after), sorted(self.after_first))
        self.assertEqual([n for n in after if after[n] != self.after_first[n]], [])
        self.assertTrue(all(n.startswith("work/old-app/") for n in after))
        self.assertEqual(sorted(p.name for p in self.top.iterdir()), ["toolkit", "work"])
        self.assertIn("WAS THERE", self.second)
        self.assertIn("board: backlog/ has items; nothing converted", self.second)
        self.assertEqual(self.sh(self.repo, "git", "log", "--oneline").count("\n"), 1)      # it commits nothing

    def test_it_stops_on_main(self):
        self.sh(self.repo, "git", "stash", "-q", "--include-untracked")
        try:
            self.sh(self.repo, "git", "switch", "-q", "main")
            with self.assertRaises(SystemExit), contextlib.redirect_stderr(io.StringIO()):
                adopt.main([str(self.repo)])
        finally:
            self.sh(self.repo, "git", "switch", "-q", "restructure/P12")
            self.sh(self.repo, "git", "stash", "pop", "-q")


@unittest.skipUnless(importlib.util.find_spec("copier") and shutil.which("node"), "copier or node is not installed")
class NoRelease(unittest.TestCase):
    """A site with no version and a data repo: no release file, and the reason in the profile."""

    def adopted(self, profile, package, *more):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        repo, toolkit = pathlib.Path(tmp.name) / "site", OldRepo.toolkit_copy(pathlib.Path(tmp.name))
        own = {"index.html": "<p>site</p>\n", "package.json": package, "docs/CHANGELOG.md": "# Changelog\n",
               ".agent/profile.toml": profile}
        for name, body in own.items():
            (repo / name).parent.mkdir(parents=True, exist_ok=True)
            (repo / name).write_text(body, encoding="utf-8")
        env = {**os.environ, "GIT_AUTHOR_NAME": "Test", "GIT_AUTHOR_EMAIL": "test@example.invalid",
               "GIT_COMMITTER_NAME": "Test", "GIT_COMMITTER_EMAIL": "test@example.invalid"}
        OldRepo.env = env
        OldRepo.sh(repo, "git", "init", "-q", "-b", "main")
        OldRepo.sh(repo, "git", "add", "-A")
        OldRepo.sh(repo, "git", "commit", "-q", "-m", "site")
        out = io.StringIO()
        with contextlib.redirect_stdout(out), mock_env(env):
            self.assertEqual(adopt.main([str(repo), "--source", str(toolkit), "--vcs-ref", "HEAD", "--on-main", *more]), 0)
        return repo, out.getvalue()

    def test_no_guard_writes_no_guard_file(self):
        repo, out = self.adopted(PROFILE, '{"name": "site"}\n', "--no-guard")
        self.assertTrue((repo / ".copier-answers.yml").is_file())
        for name in ("scripts/guard", ".agent/guard.lock", ".claude/settings.json", ".github/workflows/gate.yml"):
            self.assertFalse((repo / name).exists(), name)
        self.assertIn("guard: not touched (--no-guard)", out)

    def test_no_file_and_an_on_purpose_reason(self):
        for profile, package, why in (
                (PROFILE, '{"name": "site"}\n', "a site without versions"),
                (PROFILE.replace('type = "code"', 'type = "data"'), '{"name": "d", "version": "1.0.0"}\n', "a data repo")):
            with self.subTest(why):
                repo, out = self.adopted(profile, package)
                self.assertEqual([n for n in adopt.release.FILES if (repo / n).exists()], [])
                said = tomllib.loads((repo / ".agent/profile.toml").read_text(encoding="utf-8"))["on_purpose"]["release"]
                self.assertIn(why, said)
                self.assertIn("release: none", out)


@contextlib.contextmanager
def mock_env(env):
    old = dict(os.environ)
    os.environ.update(env)
    try:
        yield
    finally:
        os.environ.clear()
        os.environ.update(old)


if __name__ == "__main__":
    unittest.main()
