"""Tests for drift.py: a repo that is equal to the standard, then one planted difference each time."""
import base64
import contextlib
import importlib.util
import io
import pathlib
import subprocess
import sys
import tempfile
import unittest

HERE = pathlib.Path(__file__).resolve().parent


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


drift = load("drift", HERE / "drift.py")
install = load("guard_install", HERE.parent / "guard" / "install.py")

ROUTER = "## How work runs here\n1. Read the profile first.\n2. No done without fresh output.\n"
PROFILE = """type = "code"
skills = []
[commands]
check = ""
gate = ""
full = ""
[paths]
spec = ""
backlog = ""
changelog = ""
next = "docs/NEXT.md"
[budget]
full_minutes = 10
code_lines = 0
[on_purpose]
nightly = "the row gate runs every check"
"""
FILTER = "".join(f"      - '{g}'\n" for globs in drift.IGNORE.values() for g in globs)
FLOW = f"""name: pages
on:
  push:
    branches: [main]
    paths-ignore:
{FILTER}  workflow_dispatch:
jobs:
  deploy:
    steps:
      - uses: actions/deploy-pages@v4
"""
HOOK = '{"hooks": {"SessionStart": [{"hooks": [{"type": "command", "command": "sh .claude/hooks/p.sh"}]}]}}'
# Stands for the vault's sync_skills.py: drift when the repo has no lock.
SKILLS = """import pathlib, sys
if not (pathlib.Path(sys.argv[2]) / ".agent" / "skills.lock").is_file():
    print("DRIFT: .agent/skills.lock: missing"); sys.exit(1)
"""


def no_api(path):
    raise drift.NotChecked("GitHub answered 403")


class Case(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.top = pathlib.Path(tmp.name)
        self.repo = self.top / "demo"
        for name, body in {"AGENTS.md": ROUTER + "\nOwn rules.\n", "CLAUDE.md": "@AGENTS.md\n",
                           ".agent/profile.toml": PROFILE, ".agent/skills.lock": "{}\n",
                           ".claude/settings.json": HOOK, ".claude/hooks/p.sh": "true\n",
                           ".github/workflows/pages.yml": FLOW}.items():
            self.put(name, body)
        (self.top / "skills.py").write_text(SKILLS)
        self.cfg = {"owner": "o", "router_text": ROUTER, "skills_tool": self.top / "skills.py",
                    "skills_name": "skills.py", "config_name": "drift.toml", "guard_waits": "step P12"}

    def put(self, name, body):
        path = self.repo / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(body.encode())

    def change(self, name, old, new):
        body = (self.repo / name).read_text(encoding="utf-8")
        self.assertIn(old, body)
        self.put(name, body.replace(old, new, 1))

    def row(self, api=no_api, **entry):
        return drift.check_repo({"name": "demo", **entry}, self.cfg, self.repo, api=api)

    def found(self, **entry):
        return [f[2] for f in self.row(**entry)["found"]]


class Differences(Case):
    def test_equal_to_the_standard_is_green(self):
        row = self.row()
        self.assertEqual((row["found"], row["unknown"], drift.state(row)), ([], [], 3))
        self.assertIn("guard: not yet adopted (step P12)", row["notes"])

    def test_a_changed_word_in_the_router_is_named(self):
        self.change("AGENTS.md", "fresh output", "old output")
        self.assertRegex(self.found()[0], "router text changed, rule 2: “old” where the standard says “fresh”")

    def test_a_missing_filter_line_is_named(self):
        self.change(".github/workflows/pages.yml", "      - '.claude/**'\n", "")
        self.assertEqual(self.found(), ["a file in .claude/ starts a deploy (pages.yml)"])

    def test_an_edited_guard_file_is_named(self):
        with contextlib.redirect_stdout(io.StringIO()):
            install.install(self.repo)
        self.assertEqual(self.found(), [])
        self.put("scripts/guard/verify.sh", "exit 0\n")
        self.assertEqual(self.found(), ["guard files changed: verify.sh"])

    def test_a_removed_guard_is_a_difference_when_the_config_says_it_has_one(self):
        self.assertTrue(self.found(guard=True)[0].startswith("guard files missing:"))

    def test_claude_profile_skills_and_hook(self):
        self.put("CLAUDE.md", "my own rules\n")
        self.change(".agent/profile.toml", "code_lines = 0", "")
        (self.repo / ".agent/skills.lock").unlink()
        (self.repo / ".claude/hooks/p.sh").unlink()
        self.assertEqual([f[0] for f in self.row()["found"]], ["claude", "profile", "skills", "hook"])
        self.assertIn("budget.code_lines is missing", " ".join(self.found()))

    def test_on_purpose_is_not_an_error(self):
        self.change(".github/workflows/pages.yml", "      - '**/*.md'\n", "")
        row = self.row(on_purpose={"deploy:md": "the site is Markdown"})
        self.assertEqual(row["found"], [])
        self.assertEqual(row["purpose"], ["a Markdown file starts a deploy (pages.yml). On purpose: the site is Markdown"])

    def test_the_carried_files_are_the_ones_that_carry_py_writes(self):
        """They make no product "behind": an update does not bring them."""
        sys.path.insert(0, str(drift.TOOLKIT / "template"))
        import carry
        mine = {f"template/{n}" for n in carry.wanted() if n.startswith("files/")}
        for path in (drift.TOOLKIT / "template" / "files").rglob("*"):
            name = path.relative_to(drift.TOOLKIT).as_posix()
            if path.is_file() and "__pycache__" not in name:
                self.assertEqual(bool(drift.CARRIED.match(name)), name in mine, name)

    def test_the_router_text_does_not_name_the_private_repo(self):
        text = f"## How (from {drift.VAULT} system/x.md)\nIt is in `{drift.VAULT}`, `system/`."
        self.assertEqual(drift.public(text), "## How (from the vault system/x.md)\nIt is in the vault, `system/`.")
        block = drift.router_block((drift.TOOLKIT / "template/files/AGENTS.md.jinja").read_text(encoding="utf-8"))
        self.assertIn("The process is defined in the vault, `system/pipeline/`.", block)
        self.assertNotIn(drift.VAULT, block)

    def test_a_repo_behind_the_template_is_named_with_its_command(self):
        self.assertIn("template: not yet adopted (step P12)", self.row()["notes"])
        with tempfile.TemporaryDirectory() as tmp:
            kit = pathlib.Path(tmp)
            git = lambda *a: subprocess.run(["git", "-C", tmp, "-c", "user.name=t", "-c", "user.email=t@example.invalid", *a],
                                            check=True, capture_output=True, text=True).stdout.strip()
            git("init", "-q")
            (kit / "template" / "files").mkdir(parents=True)
            commits = []
            for body, where in (("one", "template/files/a"), ("other", "template/adopt.py"), ("two", "template/files/a")):
                (kit / where).write_text(body)
                git("add", "-A")
                git("commit", "-q", "-m", body)
                commits.append(git("rev-parse", "--short", "HEAD"))
            answers = lambda ref: {".copier-answers.yml": f"_commit: {ref}\nname: demo\n".encode()}
            self.assertEqual(drift.template(answers(commits[2]), kit), [])
            self.assertEqual(drift.template(answers(f"v0.5.0-9-g{commits[2]}"), kit), [])
            found = drift.template(answers(commits[1]), kit)
            self.assertEqual([f[2] for f in found], [f"template {commits[1]} is behind the toolkit's commit"])
            git("reset", "-q", "--hard", commits[1])
            self.assertEqual(drift.template(answers(commits[0]), kit), [])  # adopt.py never reaches a product
            for where in ("copier.yml", "template/tasks.py"):
                git("reset", "-q", "--hard", commits[1])
                (kit / where).write_text("new")
                git("add", "-A")
                git("commit", "-q", "-m", where)
                self.assertEqual(len(drift.template(answers(commits[1]), kit)), 1, where)
            with self.assertRaises(drift.NotChecked):
                drift.template(answers("0000000"), kit)
            self.assertIn("names no template commit", drift.template({".copier-answers.yml": b"name: demo\n"}, kit)[0][2])
        row = {"name": "demo", "found": [("template", "template", "x", "template")], "unknown": [], "notes": [], "purpose": []}
        self.assertIn("copier update --trust --defaults --vcs-ref main", "\n".join(drift.repairs(row, self.cfg)))

    def test_waits_and_out_of_scope(self):
        (self.repo / "AGENTS.md").unlink()
        row = self.row(waits="an answer")
        self.assertEqual((row["found"], drift.state(row)), ([], 2))
        row = drift.check_repo({"name": "gone", "skip": "closed"}, self.cfg, self.top / "nothing")
        self.assertEqual((drift.state(row), row["unknown"]), (4, []))

    def test_a_repo_that_cannot_be_read_is_never_green(self):
        row = drift.check_repo({"name": "demo"}, {**self.cfg, "url": (self.top / "no").as_uri()})
        self.assertEqual(drift.state(row), 1)
        self.assertIn("git clone", row["unknown"][0])


class Filters(unittest.TestCase):
    def test_forms_of_on_push(self):
        self.assertEqual(drift.push_filter("on: [push]\n"), {})
        self.assertIsNone(drift.push_filter("on:\n  pull_request:\n"))
        self.assertIsNone(drift.push_filter("on:\n  push:\n    branches: [dev]\n"))
        self.assertIsNone(drift.push_filter("on:\n  push:\n    tags: ['v*']\n"))
        got = drift.push_filter("on:\n  push:\n    branches: [main]\n    paths:\n    - 'src/**' # x\n  schedule:\n")
        self.assertEqual(got, {"branches": ["main"], "paths": ["src/**"]})
        self.assertTrue(drift.starts(got, "src/a"))
        self.assertFalse(drift.starts(got, "docs/a"))
        got = drift.push_filter("on:\n  push:\n    paths-ignore: ['docs/**', '**/*.md']\n")
        self.assertFalse(drift.starts(got, "x.md"))


class Readers(Case):
    def test_git_reads_main_and_only_the_compared_files(self):
        self.put("secret/chat.txt", "private\n")
        for args in (["init", "-q", "-b", "main"], ["add", "-A"],
                     ["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "x"]):
            subprocess.run(["git", "-C", str(self.repo), *args], check=True)
        files = drift.read_git(self.repo.as_uri())
        self.assertIn("AGENTS.md", files)
        self.assertNotIn("secret/chat.txt", files)

    def test_the_api_reader_never_asks_for_another_path(self):
        tree = {"": [("AGENTS.md", "file"), ("chats", "dir"), ("docs", "dir"), (".claude", "dir"), ("scripts", "dir")],
                ".claude": [(".claude/settings.json", "file")]}
        asked = []

        def api(path):
            name = path.split("/contents")[1].strip("/")
            asked.append(name)
            if name in tree:
                return [{"path": p, "type": t} for p, t in tree[name]]
            return {"content": base64.b64encode(b"x").decode()}
        files = drift.read_api("o/r", ["AGENTS.md", ".claude/"], api)
        self.assertEqual(sorted(files), [".claude/settings.json", "AGENTS.md"])
        self.assertEqual(asked, ["", "AGENTS.md", ".claude", ".claude/settings.json"])


class Times(Case):
    def setUp(self):
        super().setUp()
        self.put(".github/workflows/gate.yml", "on: pull_request\n")
        self.put(".github/workflows/full-nightly.yml", "on: workflow_dispatch\n")

    def api(self, path):
        if "/jobs" in path:
            return {"jobs": [{"name": "gate", "started_at": "2026-01-01T00:00:00Z",
                              "completed_at": "2026-01-01T00:14:00Z"}]}
        return {"workflow_runs": [{"id": 1, "conclusion": "success", "run_started_at": "2026-01-01T00:00:00Z",
                                   "updated_at": "2026-01-01T00:12:00Z"}]}

    def test_over_the_limits(self):
        row = self.row(api=self.api)
        self.assertEqual(row["times"], "gate 14 min · full run 12 min")
        self.assertEqual([f[1] for f in row["found"]], ["time:gate", "time:full"])
        self.assertIn('board.py add "Prune the gate"', " ".join(drift.repairs(row, self.cfg)))

    def test_a_split_gate_is_the_time_that_a_person_waits(self):
        def at(name, start, end, **more):
            return {"name": name, "started_at": f"2026-01-01T{start}Z", "completed_at": f"2026-01-01T{end}Z", **more}
        run = {"run_started_at": "2026-01-01T09:59:50Z"}
        jobs = [at("gate plan", "10:00:00", "10:00:20"), at("gate part 1 (unit)", "10:00:25", "10:04:25"),
                at("gate part 2 (app)", "10:00:25", "10:05:25"), at("gate", "10:05:30", "10:06:10")]
        self.assertEqual(drift.gate_time(run, jobs), (370, 20 + 240 + 300 + 40, 4))
        api = lambda p: {"jobs": jobs} if "/jobs" in p else {"workflow_runs": [{**run, "id": 1, "conclusion": "success",     # noqa: E731
                                                                               "updated_at": "2026-01-01T10:06:10Z"}]}
        self.assertIn("gate 6 min (10 machine min on 4)", self.row(api=api)["times"])
        # one machine: the job that did not run costs nothing, and the plan is part of the wait
        one = [jobs[0], at("gate part", "10:00:20", "10:00:20", conclusion="skipped"), at("gate", "10:00:25", "10:02:00")]
        self.assertEqual(drift.gate_time(run, one), (120, 115, 2))
        # a second attempt: the plan and a machine of the first one, an hour before, do not count
        again = {"run_started_at": "2026-01-01T11:00:00Z"}
        self.assertEqual(drift.gate_time(again, [*jobs[:2], at("gate part 2 (app)", "11:00:05", "11:05:05"),
                                                 at("gate", "11:05:10", "11:05:50")]), (345, 340, 2))
        self.assertIsNone(drift.gate_time(run, jobs[:3]))

    def test_no_access_is_not_checked(self):
        row = self.row()
        self.assertEqual(row["times"], "gate not checked · full run not checked")
        self.assertEqual(drift.state(row), 1)


class PageAndFix(Case):
    def test_fix_repairs_and_the_page_orders_the_worst_first(self):
        self.change("AGENTS.md", "fresh", "old")
        self.change(".github/workflows/pages.yml", "      - 'docs/**'\n", "")
        (self.repo / "CLAUDE.md").unlink()
        bad = self.row()
        good = {**bad, "name": "aaa", "found": []}
        text = drift.page([good, bad], self.cfg, "2026-01-01")
        self.assertIn("**1 differ, 0 not checked, 0 not yet adopted, 1 green, 0 out of scope.**", text)
        self.assertLess(text.index("**demo**"), text.index("**aaa**"))
        self.assertLess(text.index("starts a deploy"), text.index("router text changed"))
        drift.fix(self.repo, self.cfg, {})
        self.assertEqual(self.found(), [])
        self.assertIn("Own rules.", (self.repo / "AGENTS.md").read_text())
        self.assertEqual(drift.fix(self.repo, self.cfg, {}), ["nothing to repair"])

    def test_fix_adds_a_filter_where_there_is_none_and_keeps_on_purpose(self):
        self.change(".github/workflows/pages.yml", "    paths-ignore:\n" + FILTER, "")
        entry = {"on_purpose": {"deploy:md": "content"}}
        drift.fix(self.repo, self.cfg, entry)
        self.assertEqual(self.found(**entry), [])
        self.assertNotIn("**/*.md", (self.repo / ".github/workflows/pages.yml").read_text())


class Release(unittest.TestCase):
    ROOT = HERE.parent

    def files(self, profile=PROFILE):
        sys.path.insert(0, str(self.ROOT / "release"))
        from release import FILES
        got = {n: (self.ROOT / "release" / s).read_bytes() for n, s in FILES.items()}
        return {**got, ".agent/profile.toml": profile.encode(), ".copier-answers.yml": b"_commit: x\n"}

    def texts(self, files):
        found, words = drift.release(files, self.ROOT)
        return [f[2] for f in found], words

    def test_the_release_files_of_the_toolkit_are_equal_also_with_another_pin(self):
        files = self.files()
        flow = ".github/workflows/release.yml"
        files[flow] = files[flow].replace(b"3d3c42e5aac5ba805825da76410c181273ba90b1", b"0" * 40)
        self.assertEqual(self.texts(files), ([], ""))

    def test_a_changed_and_a_missing_release_file_differ(self):
        files = self.files()
        files["scripts/release/release.py"] += b"# mine\n"
        del files["scripts/release/smoke.sh"]
        found, _ = self.texts(files)
        self.assertEqual(found, ["release files missing: smoke.sh", "release files changed: release.py"])

    def test_a_template_repo_with_no_release_file_differs(self):
        found, _ = self.texts({".copier-answers.yml": b"_commit: x\n", ".agent/profile.toml": PROFILE.encode()})
        self.assertEqual(len(found), 1)

    def test_no_release_by_the_profile_is_on_purpose(self):
        for text in (PROFILE.replace('type = "code"', 'type = "data"'), PROFILE + "[release]\nenabled = false\n"):
            found, words = self.texts({".agent/profile.toml": text.encode(), ".copier-answers.yml": b""})
            self.assertEqual(found, [])
            self.assertIn("On purpose", words)

    def test_a_release_that_is_off_and_has_its_files_is_named(self):
        found, words = self.texts(self.files(PROFILE + "[release]\nenabled = false\n"))
        self.assertIn("is off", found[0])
        self.assertEqual(words, "")

    def test_a_release_key_that_is_no_table_is_a_row_and_no_crash(self):
        found, _ = self.texts({".agent/profile.toml": ("release = 1\n" + PROFILE).encode()})
        self.assertIn("is not a table", found[0])

    def test_the_reason_that_adopt_wrote_is_on_purpose(self):
        profile = PROFILE.replace("[on_purpose]\n", '[on_purpose]\nrelease = "a site without versions"\n')
        found, words = self.texts({".agent/profile.toml": profile.encode(), ".copier-answers.yml": b""})
        self.assertEqual(found, [])
        self.assertIn("says the repo's profile: a site without versions", words)

    def test_an_old_repo_has_not_adopted_it_yet(self):
        found, words = self.texts({".agent/profile.toml": PROFILE.encode()})
        self.assertEqual((found, words), ([], "release: not yet adopted (release/README.md)"))


class GuardAndTemplateUpdates(Case):
    """What an update of the guard, of the template or of the board writes must start no deploy."""

    def test_each_new_line_of_the_filter_is_asked_for_and_fix_adds_it(self):
        lines = ("scripts/guard/**", ".github/workflows/gate.yml", ".github/workflows/guard.yml",
                 ".github/dependabot.yml", ".copier-answers.yml", "backlog/**", "scripts/release/**",
                 ".github/workflows/release.yml")
        for glob in lines:
            self.change(".github/workflows/pages.yml", f"      - '{glob}'\n", "")
        self.assertEqual(self.found(), ["an update of the guard starts a deploy (pages.yml)",
                                        ".copier-answers.yml starts a deploy (pages.yml)",
                                        ".github/dependabot.yml starts a deploy (pages.yml)",
                                        "a file in backlog/ starts a deploy (pages.yml)",
                                        "an update of the release path starts a deploy (pages.yml)"])
        self.assertEqual(drift.fix_deploy(self.repo), ["repaired .github/workflows/pages.yml"])
        body = (self.repo / ".github/workflows/pages.yml").read_text()
        for glob in lines:
            self.assertEqual(body.count(f"'{glob}'"), 1, glob)
        self.assertEqual(self.found(), [])

    def test_fix_adds_only_the_line_of_the_guard_that_is_missing_and_only_the_keys_asked_for(self):
        self.change(".github/workflows/pages.yml", "      - '.github/workflows/guard.yml'\n", "")
        self.change(".github/workflows/pages.yml", "      - '**/*.md'\n", "")
        drift.fix_deploy(self.repo, keys=("guard", "answers", "dependabot", "backlog"))
        body = (self.repo / ".github/workflows/pages.yml").read_text()
        self.assertEqual(body.count("scripts/guard/**"), 1)
        self.assertEqual(body.count(".github/workflows/guard.yml"), 1)
        self.assertNotIn("**/*.md", body)

    def test_the_token_check_is_compared_when_the_repo_has_a_token_file(self):
        with contextlib.redirect_stdout(io.StringIO()):
            install.install(self.repo)
        self.put("design/tokens.json", "{}\n")
        self.assertEqual(self.found(), [])                    # no CSS is built from it: a theme written by hand
        self.put("www/tokens.css", ":root {}\n")
        self.assertEqual(self.found(), ["guard files missing: tokens.mjs"])
        with contextlib.redirect_stdout(io.StringIO()):
            install.install(self.repo)
        self.assertEqual(self.found(), [])
        self.put("tools/tokens.mjs", "// own\n")
        self.assertEqual(self.found(), ["guard files changed: tokens.mjs"])


class Nightly(Case):
    def setUp(self):
        super().setUp()
        with contextlib.redirect_stdout(io.StringIO()):
            install.install(self.repo)

    def test_a_repo_with_the_guard_and_no_nightly_run_is_named(self):
        self.change(".agent/profile.toml", '[on_purpose]\nnightly = "the row gate runs every check"\n', "")
        self.assertRegex(self.found()[0], r"^no full-nightly\.yml: add it .* `\[on_purpose\]` `nightly = ")

    def test_the_repo_can_say_that_it_is_on_purpose(self):
        row = self.row()
        self.assertEqual(row["found"], [])
        self.assertEqual(row["purpose"], ["no full-nightly.yml. On purpose, says the repo's profile: the row gate runs every check"])

    def test_the_repo_cannot_call_its_guard_intended(self):
        self.put(".agent/profile.toml", PROFILE + 'guard = "we like ours"\nrouter = "ours"\n')
        self.put("scripts/guard/verify.sh", "exit 0\n")
        self.change("AGENTS.md", "fresh", "old")
        self.assertEqual([f[0] for f in self.row()["found"]], ["guard", "router"])

    def test_with_the_workflow_there_is_nothing_to_say(self):
        body = (drift.TOOLKIT / "workflows/full-nightly.yml").read_text(encoding="utf-8")
        self.put(".github/workflows/full-nightly.yml", body.replace("TOOLKIT_REF: v0.3.0", "TOOLKIT_REF: " + "a" * 40))
        row = self.row()
        self.assertEqual((row["found"], row["purpose"]), ([], []))

    def test_an_old_copy_of_the_workflow_is_named_until_the_repo_says_why(self):
        self.put(".github/workflows/full-nightly.yml", "name: full\non:\n  schedule:\n    - cron: '0 3 * * *'\njobs: {}\n")
        self.assertIn("full-nightly.yml is not the toolkit's", self.row()["purpose"][0])     # the reason in the profile
        self.change(".agent/profile.toml", '[on_purpose]\nnightly = "the row gate runs every check"\n', "")
        self.assertRegex(self.found()[0], r"^full-nightly\.yml is not the toolkit's: take the new copy")


if __name__ == "__main__":
    unittest.main()
