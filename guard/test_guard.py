"""Tests for guard/: one planted case for each failure. Real git, sh, gitleaks, zizmor, actionlint; a fake `gh`."""
import importlib.util
import json
import os
import pathlib
import random
import re
import shutil
import string
import subprocess
import sys
import tempfile
import time
import unittest
from unittest import mock

HERE = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("install", HERE / "install.py")
install = importlib.util.module_from_spec(spec)
spec.loader.exec_module(install)
guard = install.guard

ITEM = """---
id: 01-first
type: code
size: S
state: ready
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: the check passes
claim:
---

# The first item
"""
GATE = """[gate]
docs = ["**/*.md", "docs/**"]
force = ["src/**"]
[unit]
full = "%s check.py"
""" % pathlib.Path(sys.executable).as_posix()
# Fails when src/app.txt says "broken".
CHECK = "import sys; sys.exit('broken' in open('src/app.txt').read())\n"


def need(tool):
    return unittest.skipUnless(shutil.which(tool) or os.environ.get("CI"), f"{tool} is not installed here")


def job_script(name):
    """The `run: |` block of the only step of guard.yml."""
    text = (HERE / "files/.github/workflows" / name).read_text(encoding="utf-8")
    return "\n".join(l[10:] for l in text.split("        run: |\n", 1)[1].splitlines()) + "\n"


class Repo(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.top = pathlib.Path(tmp.name)
        self.repo = self.top / "demo"
        self.git("init", "-q", "-b", "main", str(self.repo), cwd=self.top)
        self.git("config", "user.email", "test@example.com")
        self.git("config", "user.name", "Test")
        self.put("src/app.txt", "fine\n")
        self.put("check.py", CHECK)
        self.put(".gitignore", ".gate/\n__pycache__/\n")
        self.put(".agent/gate.toml", GATE)
        self.put(".agent/profile.toml", '[paths]\nchangelog = "docs/CHANGELOG.md"\nnext = "docs/NEXT.md"\n')
        self.put("docs/CHANGELOG.md", "# Changelog\n\n## 2026-01-02 The newest entry\n\n## 2026-01-01 Older\n")
        self.put("docs/NEXT.md", "# Next\n\nNEXT: do the first item\n")
        self.put("backlog/01-first.md", ITEM)
        with mock.patch("builtins.print"):
            install.install(self.repo)
        self.commit("base")
        self.base = self.git("rev-parse", "HEAD")
        self.git("checkout", "-q", "-b", "work")

    def git(self, *args, cwd=None):
        return subprocess.run(["git", *args], cwd=cwd or self.repo, check=True, capture_output=True,
                              text=True).stdout.strip()

    def put(self, name, text):
        path = self.repo / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")

    def commit(self, message):
        self.git("add", "-A")
        self.git("commit", "-q", "-m", message)

    def sh(self, script, *args, stdin="", env=None):
        got = subprocess.run(["sh", f"scripts/guard/{script}", *args], cwd=self.repo, input=stdin,
                             capture_output=True, text=True, encoding="utf-8", env={**os.environ, **(env or {})})
        return got.returncode, got.stdout + got.stderr

    def records(self):
        self.put("docs/CHANGELOG.md", "# Changelog\n\n## 2026-01-03 Now\n")
        self.put("docs/NEXT.md", "NEXT: the second item\n")


class Verify(Repo):
    def test_source_without_docs_fails(self):
        self.put("src/app.txt", "new\n")
        code, out = self.sh("docs-check.sh")
        self.assertEqual(code, 1, out)
        self.assertIn("but docs/CHANGELOG.md did not", out)      # a board: the hand-off file is not asked for
        self.put("docs/CHANGELOG.md", "x\n")
        self.assertEqual(self.sh("docs-check.sh")[0], 0)

    def test_the_answers_file_of_the_template_is_not_source(self):
        self.put(".copier-answers.yml", "_commit: abc1234\n")      # what `copier update` writes in an old repo
        self.put("design/README.md", "# design\n")
        code, out = self.sh("docs-check.sh")
        self.assertEqual((code, out), (0, "docs: OK\n"))

    def test_without_a_board_the_hand_off_must_change_too(self):
        shutil.rmtree(self.repo / "backlog")
        self.commit("no board")
        self.put("src/app.txt", "new\n")
        self.put("docs/CHANGELOG.md", "x\n")
        code, out = self.sh("docs-check.sh")
        self.assertEqual(code, 1)
        self.assertIn("but docs/NEXT.md did not", out)

    def test_paths_come_from_the_profile(self):
        self.put(".agent/profile.toml", '[paths]\nchangelog = "LOG.md"\nnext = "docs/NEXT.md"\nsource = ["src/"]\n')
        self.commit("profile")
        self.put("other.txt", "not source here\n")
        self.assertEqual(self.sh("docs-check.sh")[0], 0)
        self.put("src/app.txt", "new\n")
        self.assertIn("LOG.md", self.sh("docs-check.sh")[1])

    def test_docs_only_is_fast_and_runs_no_tests(self):
        self.put("check.py", "import sys; sys.exit(1)\n")     # would fail if it ran
        self.commit("a check that fails")
        self.git("branch", "-f", "main")
        self.put("docs/NEXT.md", "NEXT: only words\n")
        self.commit("docs")
        code, out = self.sh("run.sh", "kind", "--base", "main")
        self.assertEqual(out.split(), ["code=false", "workflows=false"])
        t0 = time.time()
        code, out = self.sh("verify.sh", "--base", "main")
        self.assertEqual(code, 0, out)
        self.assertLess(time.time() - t0, 10)

    def test_failing_test_fails(self):
        self.put("src/app.txt", "broken\n")
        self.records()
        self.assertIn("code=true", self.sh("run.sh", "kind")[1])
        code, out = self.sh("verify.sh")
        self.assertEqual(code, 1)
        self.assertIn("FAIL gate: failed: unit", out)

    def test_without_gate_toml_the_check_of_the_profile_runs(self):          # E2
        (self.repo / ".agent/gate.toml").unlink()
        for cmd, want in (("false", 1), ("true", 0)):
            self.put(".agent/profile.toml", f'[commands]\ncheck = "{cmd}"\n')
            self.commit(cmd)
            self.git("branch", "-f", "main")
            self.put("docs/NEXT.md", f"NEXT: {cmd}\n")
            self.assertIn("code=false", self.sh("run.sh", "kind", "--base", "main")[1])
            self.assertEqual(self.sh("verify.sh", "--base", "main")[0], 0)     # docs only: it does not run
            self.put("src/app.txt", cmd)
            self.put("docs/CHANGELOG.md", cmd)
            self.assertIn("code=true", self.sh("run.sh", "kind", "--base", "main")[1])
            code, out = self.sh("verify.sh", "--base", "main")
            self.assertEqual(code, want, out)
            self.assertEqual("FAIL check: exit 1" in out, bool(want))
            self.commit("next")
        self.put(".agent/profile.toml", "")
        self.assertIn("NO TEST RUNS", self.sh("verify.sh")[1])

    def test_the_tests_do_not_get_the_token(self):
        self.put("check.py", "import os, sys; sys.exit('GH_TOKEN' in os.environ)\n")
        self.records()
        self.put("src/app.txt", "new\n")
        code, out = self.sh("verify.sh", env={"GH_TOKEN": "x"})
        self.assertNotIn("FAIL gate", out)

    def test_a_file_that_no_list_names_runs_the_tests(self):
        self.put("android/build.gradle", "x\n")
        self.put("check.py", "import sys; sys.exit(1)\n")
        self.records()
        self.assertEqual(self.sh("run.sh", "kind")[1].split(), ["code=true", "workflows=false"])
        code, out = self.sh("verify.sh")
        self.assertIn("FAIL gate: failed: unit", out)
        self.assertIn("note: not in any list of gate.toml: android/build.gradle", out)

    def test_broken_board_fails(self):
        self.put("backlog/01-first.md", ITEM.replace("size: S", "size: L"))
        self.assertIn("FAIL board", self.sh("verify.sh")[1])

    def test_changed_guard_file_fails(self):
        self.put("scripts/guard/verify.sh", "exit 0\n")
        code, out = self.sh("run.sh", "verify")
        self.assertEqual(code, 1)
        self.assertIn("scripts/guard/verify.sh is not the toolkit's version", out)

    def test_second_job_called_gate_fails(self):
        flow = "on: push\njobs:\n  gate:\n    runs-on: ubuntu-latest\n    steps: []\n"
        self.put(".github/workflows/other.yml", flow)
        self.assertIn("a job is also called 'gate'", self.sh("verify.sh")[1])
        self.assertEqual(guard.job_names(flow.replace("  gate:\n", "  gate:\n    name: signing\n")), ["signing"])

    def test_slow_gate_is_left_to_ci(self):
        self.put("src/app.txt", "new\n")
        self.records()
        self.put("check.py", "import time; time.sleep(60)\n")
        cwd = os.getcwd()
        self.addCleanup(os.chdir, cwd)
        os.chdir(self.repo)
        t0 = time.time()
        with mock.patch.object(guard, "LIMIT", 1):            # the gate then gets its minimum of 5 seconds
            fails, notes, _ = guard.verify(self.base, ci=False)
        self.assertLess(time.time() - t0, 30)
        self.assertEqual(fails, [])
        self.assertIn("CI runs it in full", " ".join(notes))

    def test_missing_tool_fails_in_ci_only(self):
        with mock.patch.object(guard.shutil, "which", return_value=None):
            cwd = os.getcwd()
            self.addCleanup(os.chdir, cwd)
            os.chdir(self.repo)
            self.assertEqual(guard.verify(self.base, ci=False)[0], [])
            self.assertIn("gitleaks is not installed", " ".join(guard.verify(self.base, ci=True)[0]))

    @need("gitleaks")
    def test_secret_fails_even_when_a_later_commit_removes_it(self):
        random.seed(7)
        token = "ghp" + "_" + "".join(random.choices(string.ascii_letters + string.digits, k=36))
        self.put("docs/note.md", f"token = '{token}'\n")
        self.commit("oops")
        self.put("docs/note.md", "nothing\n")
        self.commit("removed")
        code, out = self.sh("verify.sh")
        self.assertEqual(code, 1, out)
        self.assertIn("FAIL secrets", out)
        self.assertIn("docs/note.md", out)
        self.assertNotIn(token, out)

    @need("zizmor")
    def test_action_pinned_by_tag_fails(self):
        flow = ("on: push\npermissions: {}\njobs:\n  x:\n    runs-on: ubuntu-latest\n    steps:\n"
                "      - uses: actions/setup-node@%s\n")
        self.put(".github/workflows/x.yml", flow % "v4")
        code, out = self.sh("verify.sh")
        self.assertEqual(code, 1)
        self.assertIn("unpinned-uses", out)
        self.put(".github/workflows/x.yml", flow % "8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0")
        self.assertNotIn("FAIL zizmor", self.sh("verify.sh")[1])

    @need("zizmor")
    def test_templates_are_clean(self):
        got = subprocess.run(["zizmor", "--offline", "--min-severity=medium", str(HERE / "files/.github/workflows")],
                             capture_output=True, text=True)
        self.assertEqual(got.returncode, 0, got.stdout)

    @need("actionlint")
    def test_actionlint(self):
        flows = sorted(str(p) for p in (HERE / "files/.github/workflows").glob("*.yml"))
        got = subprocess.run(["actionlint", "-shellcheck=", "-pyflakes=", "-ignore", guard.NEW_LABEL, *flows], capture_output=True, text=True)
        self.assertEqual(got.returncode, 0, got.stdout)
        self.put(".github/workflows/x.yml", "on: push\njobs:\n  x:\n    runs-on: ubuntu-latest\n    stepz: []\n")
        self.assertIn("FAIL actionlint", self.sh("verify.sh")[1])

    def test_every_action_in_the_templates_has_a_commit(self):
        for path in (HERE / "files/.github/workflows").glob("*.yml"):
            for use in re.findall(r"uses: (.+)", path.read_text(encoding="utf-8")):
                self.assertRegex(use, r"^[\w./-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+$")


class Hooks(Repo):
    def stop(self, active):
        code, out = self.sh("run.sh", "stop", stdin=json.dumps({"session_id": "s1", "stop_hook_active": active}))
        self.assertEqual(code, 0, out)
        return json.loads(out) if out.strip() else {}

    def test_stop_lets_go_after_three_tries(self):
        self.put("src/app.txt", "broken\n")
        first, second, third = self.stop(False), self.stop(True), self.stop(True)
        self.assertEqual((first["decision"], second["decision"]), ("block", "block"))
        self.assertIn("try 2 of 3", second["reason"])
        self.assertNotIn("decision", third)
        self.assertIn("NOT verified", third["systemMessage"])
        self.assertEqual(self.stop(False), {})                 # same files: it does not start again
        self.put("src/app.txt", "broken again\n")
        self.assertEqual(self.stop(False)["decision"], "block")

    def test_hooks_never_block_when_the_guard_is_not_in_the_tree(self):       # E1
        shutil.rmtree(self.repo / "scripts")
        hooks = json.loads((self.repo / ".claude/settings.json").read_text(encoding="utf-8"))["hooks"]
        for name in ("SessionStart", "Stop", "PreCompact"):
            cmd = hooks[name][0]["hooks"][0]["command"]
            got = subprocess.run(["sh", "-c", cmd], cwd=self.repo, input="{}", capture_output=True, text=True,
                                 env={**os.environ, "CLAUDE_PROJECT_DIR": str(self.repo)})
            self.assertEqual((got.returncode, got.stdout), (0, ""), name)

    def test_stop_lets_go_with_a_broken_event(self):
        self.put("src/app.txt", "broken\n")
        got = [json.loads(self.sh("run.sh", "stop", stdin="not json")[1]) for _ in range(3)]
        self.assertIn("systemMessage", got[2])

    def test_stop_is_silent_when_there_is_nothing_or_all_is_good(self):
        self.assertEqual(self.stop(False), {})
        self.put("src/app.txt", "new\n")
        self.records()
        self.assertEqual(self.stop(False), {})

    def test_you_are_here(self):
        self.put("backlog/02-second.md", ITEM.replace("01-first", "02-second").replace("first item", "second item")
                 .replace("state: ready", "state: doing").replace("claim:", "claim: s1 2999-01-01T00:00:00Z"))
        self.put("portfolio/case.toml", 'status = "building"\n')
        code, out = self.sh("run.sh", "here", stdin='{"source": "startup"}')
        got = json.loads(out)
        block = got["systemMessage"]
        self.assertLessEqual(len(block.splitlines()), 12)
        for text in ("YOU ARE HERE: demo · phase building", "Doing: 02-second: The second item",
                     "Last change: 2026-01-02 The newest entry", "NEXT ACTION:", "01-first"):
            self.assertIn(text, block)
        self.assertIn("NEXT: do the first item", got["hookSpecificOutput"]["additionalContext"])

    def test_you_are_here_without_a_board_and_with_a_long_hand_off(self):
        shutil.rmtree(self.repo / "backlog")
        self.put("docs/CHANGELOG.md", "# C\n\n| Date | Row |\n|---|---|\n| 2 Jan | D5 |\n| 1 Jan | D4 |\n")
        self.put("docs/NEXT.md", "D5: DONE\nNEXT: look 6\n" + "x" * 20000)
        got = json.loads(self.sh("run.sh", "here", stdin="{}")[1])
        self.assertIn("NEXT ACTION: look 6", got["systemMessage"])
        self.assertIn("Last change: 2 Jan | D5", got["systemMessage"])
        self.assertLess(len(got["hookSpecificOutput"]["additionalContext"]), 10000)

    def test_precompact_keeps_the_state(self):
        self.put("src/app.txt", "half done\n")
        code, out = self.sh("run.sh", "precompact", stdin='{"trigger": "auto"}')
        self.assertEqual(code, 0, out)
        self.assertIn("src/app.txt", out)
        after = json.loads(self.sh("run.sh", "here", stdin='{"source": "compact"}')[1])
        self.assertIn("state before the last compaction", after["hookSpecificOutput"]["additionalContext"])
        fresh = json.loads(self.sh("run.sh", "here", stdin='{"source": "startup"}')[1])
        self.assertNotIn("state before", fresh["hookSpecificOutput"]["additionalContext"])


class GateTime(Repo):
    """The job `gate`: a warning over 10 minutes, a failure over 20."""

    def time(self, seconds):
        got = subprocess.run([sys.executable, "scripts/guard/guard.py", "time", "--seconds", str(seconds)],
                             cwd=self.repo, capture_output=True, text=True, encoding="utf-8")
        return got.returncode, got.stdout

    def keep(self, total, steps):
        folder = self.repo / ".git" / "guard"
        folder.mkdir(exist_ok=True)
        (folder / "seconds.json").write_text(json.dumps({"total": total, "steps": steps}))

    def test_under_ten_minutes_says_nothing(self):
        self.assertEqual(self.time(600), (0, ""))

    def test_over_ten_minutes_warns_and_names_the_slowest_step(self):
        self.keep(600, {"docs": 1, "gate: smoke:app": 540})
        code, out = self.time(700)
        self.assertEqual(code, 0)
        self.assertIn("::warning title=gate-time::gate took 11 min", out)
        self.assertIn("Slowest step: gate: smoke:app (540 s)", out)
        self.assertIn("board.py add", out)

    def test_over_twenty_minutes_fails(self):
        self.keep(100, {"gate": 90})
        code, out = self.time(1300)
        self.assertEqual(code, 1)
        self.assertIn("::error title=gate-time::", out)
        self.assertIn("Slowest step: install (1200 s)", out)

    def test_ci_verify_keeps_the_parts_of_the_row_gate(self):
        self.put("src/app.txt", "fine again\n")
        self.put("docs/CHANGELOG.md", "# C\n\n## new\n")
        self.sh("verify.sh", "--ci", "--base", "HEAD")
        data = json.loads((self.repo / ".git/guard/seconds.json").read_text())
        self.assertIn("gate: unit", data["steps"])
        self.assertNotIn("gate", data["steps"])

    def test_the_job_calls_it_and_a_changed_base_starts_guard(self):
        flows = HERE / "files/.github/workflows"
        self.assertIn('guard/run.sh time --seconds "$secs"', (flows / "gate.yml").read_text(encoding="utf-8"))
        self.assertIn("synchronize, edited,", (flows / "guard.yml").read_text(encoding="utf-8"))


class Install(Repo):
    def check(self):
        got = subprocess.run([sys.executable, str(HERE / "install.py"), str(self.repo), "--check"],
                             capture_output=True, text=True, encoding="utf-8")
        return got.returncode, got.stdout

    def test_twice_is_the_same_and_check_finds_a_change(self):
        with mock.patch("builtins.print"):
            install.install(self.repo)
        self.assertEqual(self.git("status", "--porcelain"), "")
        self.assertEqual(self.check()[0], 0)
        (self.repo / ".agent/board.py").unlink()
        (self.repo / ".agent/guard.lock").unlink()
        self.put(".github/workflows/gate.yml", "on: push\n")
        code, out = self.check()
        self.assertIn("MISSING  .agent/guard.lock", out)
        self.assertEqual(code, 1)
        self.assertIn("MISSING  .agent/board.py", out)
        self.assertIn("CHANGED  .github/workflows/gate.yml", out)

    def test_one_run_is_enough_before_the_board_exists(self):
        shutil.rmtree(self.repo / "backlog")
        (self.repo / ".agent/board.py").unlink()
        with mock.patch("builtins.print"):
            install.install(self.repo)                       # the repo has no backlog/ yet
        self.assertTrue((self.repo / ".agent/board.py").is_file())
        self.put("backlog/01-first.md", ITEM)                # the board comes later: no second run
        self.assertEqual(self.check(), (0, f"OK: the guard of toolkit {install.version()}, unchanged\n"))
        self.put("docs/CHANGELOG.md", "# Changelog\n\n## 2026-01-03 The board\n")
        code, out = self.sh("verify.sh")
        self.assertEqual(code, 0, out)
        self.assertIn('"board"', out)

    def test_the_token_check_is_copied_and_locked_only_with_a_token_file(self):
        self.assertFalse((self.repo / "tools/tokens.mjs").exists())
        self.assertNotIn("tools/tokens.mjs", (self.repo / ".agent/guard.lock").read_text())
        self.put("design/tokens.json", "{}\n")
        code, out = self.check()
        self.assertEqual((code, out), (1, "MISSING  tools/tokens.mjs\n"))
        with mock.patch("builtins.print"):
            install.install(self.repo)
        same = (HERE.parent / "tokens" / "check.mjs").read_text(encoding="utf-8")
        self.assertEqual((self.repo / "tools/tokens.mjs").read_text(encoding="utf-8"), same)
        self.assertIn("tools/tokens.mjs", json.loads((self.repo / ".agent/guard.lock").read_text())["files"])
        self.assertEqual(self.check()[0], 0)
        self.assertIn("Edit(/tools/tokens.mjs)", (self.repo / ".claude/settings.json").read_text())
        self.put("tools/tokens.mjs", same + "// an own line\n")
        self.assertEqual(self.check(), (1, "CHANGED  tools/tokens.mjs\n"))
        self.commit("tokens")
        self.assertIn("FAIL files: tools/tokens.mjs is not the toolkit's version", self.sh("verify.sh")[1])

    def test_the_gitleaks_file_is_written_once_and_a_guard_without_it_stays_whole(self):
        want = (HERE / "gitleaks.toml").read_text(encoding="utf-8")
        self.assertEqual((self.repo / ".gitleaks.toml").read_text(encoding="utf-8"), want)
        self.assertIn(install.ALLOWED, want)
        self.assertNotIn(".gitleaks.toml", (self.repo / ".agent/guard.lock").read_text())
        (self.repo / ".gitleaks.toml").unlink()                       # a guard that was installed before this file
        self.assertEqual(self.check()[0], 0)
        self.put(".gitleaks.toml", "[extend]\nuseDefault = true\n")    # the repo's own: kept, and the block is named
        with mock.patch("builtins.print") as said:
            install.install(self.repo)
        self.assertEqual((self.repo / ".gitleaks.toml").read_text(), "[extend]\nuseDefault = true\n")
        self.assertIn("add the `[[allowlists]]` block", " ".join(str(c.args[0]) for c in said.call_args_list))

    @need("gitleaks")
    def test_a_fresh_install_with_a_token_file_passes_the_scan_and_a_made_up_token_is_still_found(self):
        self.put("design/tokens.json", "{}\n")
        with mock.patch("builtins.print"):
            install.install(self.repo)
        self.assertIn("tools/tokens.mjs", (self.repo / ".agent/guard.lock").read_text())
        self.records()
        self.commit("the token check")
        code, out = self.sh("verify.sh")
        self.assertEqual(code, 0, out)
        self.assertIn('"secrets"', out)
        (self.repo / ".gitleaks.toml").unlink()                       # without the file: the finding that rdr had
        self.commit("no exception")
        code, out = self.sh("verify.sh")
        self.assertIn("FAIL secrets", out)
        self.assertIn(".agent/guard.lock", out)
        self.git("reset", "-q", "--hard", "HEAD~1")
        made_up = "tk_live_" + "9fQ2xLmZ81pRvT4cWy7BnH3sKd06JaEu"
        self.put("src/app.txt", f'api_token = "{made_up}"\n')
        lock = json.loads((self.repo / ".agent/guard.lock").read_text())
        lock["files"]["tools/token-extra"] = made_up                   # in the lock, but not a sha256
        self.put(".agent/guard.lock", json.dumps(lock, indent=2) + "\n")
        self.commit("planted")
        code, out = self.sh("verify.sh")
        self.assertEqual(code, 1)
        found = re.findall(r"File:\s+(\S+)", out)
        self.assertEqual(sorted(found), [".agent/guard.lock", "src/app.txt"])
        self.assertNotIn(made_up, out)

    def test_a_broken_settings_file_stops_before_the_first_write(self):
        shutil.rmtree(self.repo / "scripts")
        self.put(".claude/settings.json", "{ not json")
        with self.assertRaises(ValueError):
            install.install(self.repo)
        self.assertFalse((self.repo / "scripts").exists())

    def test_moved_pins_and_windows_line_ends_are_not_a_change(self):
        path = self.repo / ".github/workflows/gate.yml"
        text = re.sub(r"@[0-9a-f]{40} # v7\.0\.1", "@" + "a" * 40 + " # v7.0.2", path.read_text(encoding="utf-8"))
        path.write_bytes(text.replace("\n", "\r\n").encode())
        self.assertEqual(self.check()[0], 0)
        self.assertNotIn("FAIL files", self.sh("verify.sh")[1])

    def test_settings_keep_what_the_repo_has(self):
        old = {"permissions": {"allow": ["Bash(ls)"], "deny": ["Bash(rm *)"]}, "hooks": {
            "SessionStart": [{"hooks": [{"type": "command", "command": "sh .claude/hooks/print-next.sh"}]}],
            "Stop": [{"hooks": [{"type": "command", "command": "sh own.sh"}]}]}}
        want = json.loads((HERE / "settings.json").read_text(encoding="utf-8"))
        got = install.merge_settings(old, want)
        self.assertEqual(got["permissions"]["allow"], ["Bash(ls)"])
        self.assertIn("Bash(rm *)", got["permissions"]["deny"])
        self.assertNotIn("print-next", json.dumps(got))
        self.assertIn("sh own.sh", json.dumps(got["hooks"]["Stop"]))
        self.assertEqual(install.missing_settings(got, want), [])
        del got["hooks"]["Stop"]
        self.assertEqual(install.missing_settings(got, want), ["hook Stop"])


@unittest.skipIf(os.name == "nt", "the fake gh is a sh script")
class FakeGh(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.top = pathlib.Path(tmp.name)
        self.log = self.top / "log"
        self.log.write_text("")

    def gh(self, body):
        path = self.top / "gh"
        path.write_text(f'#!/bin/sh\necho "$*" >> "{self.log}"\n{body}\n')
        path.chmod(0o755)
        return {**os.environ, "PATH": f"{self.top}{os.pathsep}{os.environ['PATH']}", "RUNNER_TEMP": str(self.top)}


class GuardJob(FakeGh):
    def job(self, files, labelled="false", count=None, action="labeled"):
        (self.top / "list").write_text("".join(json.dumps(f) + "\n" for f in files))
        env = self.gh(f'''case "$*" in
*"-X DELETE"*) ;;
*"/labels"*) echo {labelled} ;;
*) cat "{self.top}/list" ;;
esac''')
        env.update(REPO="o/r", PR="1", COUNT=str(len(files)) if count is None else str(count), ACTION=action)
        return subprocess.run(["bash", "-c", job_script("guard.yml")], env=env, capture_output=True, text=True)

    def test_workflow_edit_needs_the_label(self):
        for name in (".github/workflows/gate.yml", ".claude/settings.json", "scripts/guard/verify.sh", ".agent/gate.toml",
                     ".Claude/settings.json"):
            files = [["src/a.js"], [name]]
            got = self.job(files)
            self.assertEqual(got.returncode, 1, name)
            self.assertIn("add the label guard-change", got.stdout)
            self.assertEqual(self.job(files, "true").returncode, 0, name)

    def test_other_files_pass(self):
        got = self.job([["src/a.js"], ["docs/.github/x.md"], ["docs/scripts/guard/x.md"]])
        self.assertEqual(got.returncode, 0, got.stdout + got.stderr)

    def test_a_guarded_file_moved_away_needs_the_label(self):
        self.assertEqual(self.job([["old/verify.sh", "scripts/guard/verify.sh"]]).returncode, 1)

    def test_a_new_commit_removes_the_label(self):
        got = self.job([[".github/workflows/gate.yml"]], "true", action="synchronize")
        self.assertEqual(got.returncode, 1)
        self.assertIn("-X DELETE repos/o/r/issues/1/labels/guard-change", self.log.read_text())
        self.assertEqual(self.job([[".github/workflows/gate.yml"]], "true", action="reopened").returncode, 1)
        # `edited` can replace the waiting run of a new commit, so it does not trust the label either
        self.assertEqual(self.job([[".github/workflows/gate.yml"]], "true", action="edited").returncode, 1)
        self.assertEqual(self.job([["src/a.js"]], "true", action="edited").returncode, 0)
        self.assertEqual(self.job([["src/a.js"]], "true", action="synchronize").returncode, 0)

    def test_no_file_count_fails(self):
        self.assertEqual(self.job([["src/a.js"]], count="").returncode, 1)

    def test_a_short_list_fails(self):
        self.assertEqual(self.job([["src/a.js"]], "true", count=3001).returncode, 1)


FAKE_GITHUB = r'''#!%s
"""A small GitHub for ruleset.sh. State and faults in a JSON file; each call goes to the log; real jq runs the filters."""
import json, pathlib, re, subprocess, sys
top = pathlib.Path(__file__).parent
db = json.loads((top / "db.json").read_text())
args, method, jq, body = sys.argv[2:], "GET", None, None
rest = []
while args:
    a = args.pop(0)
    if a == "-X": method = args.pop(0)
    elif a == "-H": args.pop(0)
    elif a == "--jq": jq = args.pop(0)
    elif a == "--input": args.pop(0); body = json.loads(sys.stdin.read())
    elif a == "-f": k, v = args.pop(0).split("=", 1); body = {**(body or {}), k: v}
    elif a == "-i": print("HTTP/2.0 200 OK\r\nX-Oauth-Scopes: " + db["scopes"] + "\r\n\r"); sys.exit()
    else: rest.append(a)
path = rest[0].split("?")[0].removeprefix("repos/apcanario/ram").strip("/")
with open(top / "log", "a") as fh: fh.write(json.dumps([method, path, body]) + "\n")
def out(value):
    if jq is None: print(value if isinstance(value, str) else json.dumps(value))
    else: sys.stdout.write(subprocess.run(["jq", "-r", jq], input=json.dumps(value), text=True, capture_output=True, check=True).stdout)
    (top / "db.json").write_text(json.dumps(db)); sys.exit()
def fail(text="Not Found (HTTP 404)"):
    (top / "db.json").write_text(json.dumps(db)); print("gh: " + text, file=sys.stderr, flush=True); print("{}"); sys.exit(1)
if f"{method} {path}" in db["refuse"]: fail("Forbidden (HTTP 403)")
if path == "user": out({"login": "x"})
if path == "": out({"private": db["private"], "id": 1})
if path.startswith("contents/.github"): out(db["flows"].get(path.split("/")[-1]) or fail())
for name in ("rulesets", "actions/policies"):
    rows = db[name.split("/")[-1]]
    if path == name and method == "GET": out(rows if name == "rulesets" else {"policies": rows})
    if path == name and method == "POST": rows.append({"id": 40 + len(rows), "source_type": "Repository", **body}); db["change"] and rows[-1].update(db["change"]); out(rows[-1])
    if path.startswith(name + "/"):
        row = next(x for x in rows if x["id"] == int(path.split("/")[-1]))
        if method == "PUT": row.update(body)
        if method == "DELETE": rows.remove(row)
        out(row)
if path == "git/ref/heads/main": out({"object": {"sha": "m1"}})
if path == "git/refs": db["branch"] = True; out({"id": 1})
if path == "git/refs/heads/guard-probe": was, db["branch"] = db["branch"], False; out({}) if was else fail()
if path == "contents/docs/guard-probe.md": out({"commit": {"sha": "p1"}})
if path == "pulls": db["pull"] = "open"; out({"number": 7})
if path == "pulls/7": db["pull"] = body["state"]; out({})
if path == "commits/p1/check-runs":
    out({"check_runs": [{"name": n, "conclusion": c, "app": {"id": 15368}} for n, c in db["checks"].items()]})
if path == "actions/workflows/guard.yml/runs": out({"workflow_runs": [{"conclusion": "startup_failure"}]})
if path == "labels/guard-change": out({"name": "guard-change"}) if db["label"] else fail()
if path == "labels": db["label"] = True; out({"id": 1})
fail()
'''


@unittest.skipUnless(shutil.which("jq") or os.environ.get("CI"), "jq is not installed here")
class Ruleset(FakeGh):
    def setUp(self):
        super().setUp()
        (self.top / "gh").write_text(FAKE_GITHUB % sys.executable)
        (self.top / "gh").chmod(0o755)
        self.start = {"scopes": "gist, read:org, repo", "private": False, "refuse": [], "change": None, "rulesets": [],
                      "policies": [], "branch": False, "pull": None, "label": False,
                      "checks": {"gate": None, "guard": "success"},
                      "flows": {n + ".yml": f"on: x\njobs:\n  {n}:\n    runs-on: x\n" for n in ("gate", "guard")}}

    def run_script(self, *args, again=False, **db):
        if not again:
            (self.top / "db.json").write_text(json.dumps({**self.start, **db}))
        self.log.write_text("")
        env = {**os.environ, "PATH": f"{self.top}{os.pathsep}{os.environ['PATH']}", "GUARD_PAUSE": "0"}
        got = subprocess.run(["sh", str(HERE / "ruleset.sh"), *args], env=env, capture_output=True, text=True)
        self.assertEqual(got.stderr, "")
        self.db = json.loads((self.top / "db.json").read_text())
        return got.returncode, got.stdout

    def writes(self):
        calls = [json.loads(l) for l in self.log.read_text().splitlines()]
        return [(m, p) for m, p, _ in calls if m != "GET"]

    def test_dry_run_prints_each_call_and_changes_nothing(self):
        code, out = self.run_script("ram")
        self.assertEqual(code, 0, out)
        self.assertEqual(self.writes(), [])
        for text in ("POST repos/apcanario/ram/actions/policies {", '"allowed_events": ["pull_request_target"]',
                     "POST repos/apcanario/ram/pulls {", "POST repos/apcanario/ram/rulesets {", "PATCH repos/apcanario/ram {"):
            self.assertIn(text, out)

    def test_apply_proves_the_guard_before_the_ruleset_and_cleans_up(self):
        code, out = self.run_script("--apply", "ram")
        self.assertEqual(code, 0, out)
        self.assertIn("ram: DONE. guard runs (proved), ruleset 'guard-main' created, label OK", out)
        calls = self.writes()
        order = [calls.index(c) for c in (("POST", "actions/policies"), ("POST", "pulls"), ("PATCH", "pulls/7"),
                                          ("POST", "rulesets"))]
        self.assertEqual(order, sorted(order))
        self.assertEqual((self.db["pull"], self.db["branch"]), ("closed", False))
        policy = self.db["policies"][0]
        self.assertEqual(policy["conditions"], {"workflow_path": {"include": [".github/workflows/guard.yml"], "exclude": []}})
        code, out = self.run_script("--apply", "ram", again=True)       # twice: the same policy and ruleset, updated
        self.assertEqual(code, 0, out)
        self.assertIn("'guard-main' updated", out)
        self.assertEqual((len(self.db["policies"]), len(self.db["rulesets"])), (1, 1))

    def test_no_ruleset_when_guard_does_not_run(self):
        for checks in ({"gate": "success"}, {"gate": "success", "guard": "failure"}):
            code, out = self.run_script("--apply", "ram", checks=checks)
            self.assertEqual(code, 1, out)
            self.assertIn("ram: STOP. The check 'guard' is not green", out)
            self.assertIn("last run: startup_failure", out)
            self.assertEqual((self.db["rulesets"], self.db["policies"]), ([], []))
            self.assertEqual((self.db["pull"], self.db["branch"]), ("closed", False))

    def test_the_policy_goes_when_it_stops_another_workflow(self):
        old = {"id": 9, "name": "allow-guard", "source_type": "Repository"}
        code, out = self.run_script("--apply", "ram", checks={"guard": "success"}, policies=[old])
        self.assertEqual(code, 1)
        self.assertIn("'gate' did not start", out)
        self.assertEqual((self.db["rulesets"], self.db["policies"], self.db["branch"]), ([], [], False))

    def test_a_policy_with_a_wider_reach_is_removed_before_the_probe(self):
        code, out = self.run_script("--apply", "ram", change={"conditions": {}})
        self.assertEqual(code, 1)
        self.assertIn("another policy than the one I sent", out)
        self.assertEqual((self.db["policies"], self.db["pull"]), ([], None))

    def test_a_refused_call_stops_with_the_reason(self):
        for call, text in (("GET actions/policies", "does not show the Actions policies"),
                           ("POST actions/policies", "refused the policy: gh: Forbidden (HTTP 403)"),
                           ("POST pulls", "could not open the test pull request")):
            code, out = self.run_script("--apply", "ram", refuse=[call])
            self.assertEqual(code, 1)
            self.assertIn(text, out)
            self.assertEqual((self.db["rulesets"], self.db["policies"], self.db["branch"]), ([], [], False))

    def test_a_missing_scope_gives_the_command(self):
        code, out = self.run_script("ram", scopes="gist, public_repo")
        self.assertEqual(code, 2)
        self.assertIn("gh auth refresh -h github.com -s repo", out)
        self.assertEqual(self.run_script("ram", scopes="")[0], 0)

    def test_other_rulesets_are_named(self):
        self.assertIn("NOTE. Other rulesets stay active and add to this one: old one",
                      self.run_script("ram", rulesets=[{"id": 1, "name": "old one"}])[1])
        self.assertNotIn("NOTE", self.run_script("ram")[1])

    def test_refuses_without_the_gate_job_and_a_private_repo(self):
        code, out = self.run_script("--apply", "ram", flows={})
        self.assertEqual(code, 1)
        self.assertIn("REFUSED. No job 'gate' on main yet", out)
        code, out = self.run_script("--apply", "ram", private=True)
        self.assertEqual(code, 1)
        self.assertIn("REFUSED. It is private", out)
        self.assertEqual(self.writes(), [])

    def test_the_rules_are_valid_json(self):
        body = (HERE / "ruleset.sh").read_text(encoding="utf-8").split("rules() {", 1)[1].split("\n}\n", 1)[0]
        got = subprocess.run(["sh", "-c", f'NAME=n; APP=15368; rules() {{{body}\n}}; rules'], capture_output=True, text=True)
        rules = json.loads(got.stdout)
        self.assertEqual(rules["bypass_actors"], [])
        checks = rules["rules"][3]["parameters"]["required_status_checks"]
        self.assertEqual([(c["context"], c["integration_id"]) for c in checks], [("gate", 15368), ("guard", 15368)])


if __name__ == "__main__":
    unittest.main()
