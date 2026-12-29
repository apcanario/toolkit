"""Tests for guard/: one planted case for each failure. Real git, sh, gitleaks, zizmor, actionlint; a fake `gh`."""
import contextlib
import hashlib
import importlib.util
import io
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

os.environ["GUARD_YARD"] = "0"             # the yardstick takes seconds, and these tests run the check many times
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


def sha(body):
    return hashlib.sha256(body).hexdigest()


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


class Taken(Repo):
    """Files that take.py brought, by the lock.json beside them. Each test starts green and plants its fault."""
    def setUp(self):
        super().setUp()
        self.files = {"core.js": b"export const a = 1;\n// uses: x/y@" + b"a" * 40 + b"\n", "instruments/dial.css": b"a { b: c }\n",
                      "fonts/one.woff2": bytes(range(256))}
        self.take("lib")
        self.commit("lib")

    def take(self, folder, **change):
        for name, body in self.files.items():
            self.raw(f"{folder}/{name}", body)
        lock = {"repo": "apcanario/toolkit", "path": "ui/lib", "commit": "a" * 40,
                "files": {n: sha(b) for n, b in self.files.items()}}
        self.put(f"{folder}/lock.json", json.dumps({**lock, **change}, indent=2) + "\n")

    def raw(self, name, body):
        (self.repo / name).parent.mkdir(parents=True, exist_ok=True)
        (self.repo / name).write_bytes(body)

    def faults(self, data=()):
        with contextlib.chdir(self.repo):
            return guard.taken_check(list(data))

    def one(self, *words):
        got = self.faults()
        self.assertEqual(len(got), 1, got)
        for word in (*words, "put it back from git", "ui/take.py"):
            self.assertIn(word, got[0])

    def test_verify_is_green_as_taken_and_red_after_an_edit(self):
        self.records()
        code, out = self.sh("verify.sh")
        self.assertEqual(code, 0, out)
        self.raw("lib/core.js", self.files["core.js"] + b"// mine\n")
        code, out = self.sh("verify.sh")
        self.assertEqual(code, 1, out)
        self.assertIn("FAIL files: lib/core.js is edited by hand, says lib/lock.json: put it back from git", out)

    def test_an_edited_file_in_each_place(self):
        self.assertEqual(self.faults(), [])
        for name, body in self.files.items():
            with self.subTest(name):
                self.raw(f"lib/{name}", body + b"x")
                self.one(f"lib/{name} is edited by hand", "lib/lock.json")
                self.raw(f"lib/{name}", body)
        self.raw("lib/core.js", self.files["core.js"].replace(b"@aa", b"@ab"))       # a commit in a text is text here
        self.one("lib/core.js is edited by hand")

    def test_a_lock_at_the_root_and_one_that_is_not_in_git_yet(self):
        self.take(".")
        self.take("a b/engines é")
        self.assertEqual(self.faults(), [])
        self.raw("core.js", b"mine\n")
        self.raw("a b/engines é/core.js", b"mine\n")
        got = self.faults()
        self.assertEqual([g.split(" is ")[0] for g in got], ["a b/engines é/core.js", "core.js"])

    def test_a_missing_file(self):
        (self.repo / "lib/instruments/dial.css").unlink()
        self.one("lib/instruments/dial.css is missing", "lib/lock.json")

    def test_no_lock_and_a_lock_of_another_tool_are_left_alone(self):
        self.git("rm", "-rq", "lib")
        self.assertEqual(self.faults(), [])
        for text in ("", "[]", "[1", "null", "// not json", '{"files": {"gone.js": "1"}}', '{"repo": "x/y", "files": {"gone.js": "1"}}',
                     '{"packages": [{"repo": "apcanario/toolkit"}], "files": {"gone.js": "1"}}', '{"repo": ["apcanario/toolkit"]}'):
            with self.subTest(text):
                self.put("other/lock.json", text)
                self.assertEqual(self.faults(), [])

    def test_a_broken_lock_of_the_toolkit_is_a_fault(self):
        good = (self.repo / "lib/lock.json").read_text(encoding="utf-8")
        self.raw("lib/core.js", b"mine\n")                    # a broken lock must not hide the edit
        for text in ("<<<<<<< HEAD\n" + good, good[:-10], '{"repo": "apcanario/toolkit"}', '{"repo": "apcanario/toolkit", "files": {}}',
                     '{"repo": "apcanario/toolkit", "files": ["core.js"]}'):
            with self.subTest(text[:40]):
                self.put("lib/lock.json", text)
                self.one("lib/lock.json is broken or names no file")

    def test_a_path_that_leaves_the_folder_is_a_fault_and_is_not_read(self):
        outside = sha((self.repo / "src/app.txt").read_bytes())       # its hash is right, and it is a fault
        for name in ("../src/app.txt", str(self.repo / "src/app.txt"), "x/../../src/app.txt"):
            with self.subTest(name):
                self.take("lib", files={name: outside})
                with mock.patch.object(pathlib.Path, "read_bytes", side_effect=AssertionError("it was read")):
                    self.one(f"lib/lock.json names {name}, outside its folder")

    @unittest.skipIf(os.name == "nt", "links need a right on Windows")
    def test_a_link_that_leaves_the_folder(self):
        (self.repo / "lib/core.js").unlink()
        (self.repo / "lib/core.js").symlink_to(self.repo / "src/app.txt")
        self.one("lib/lock.json names core.js, outside its folder")

    def test_windows_line_ends_are_no_edit(self):
        body = self.files["core.js"].replace(b"\n", b"\r\n")
        self.raw("lib/core.js", body)
        self.raw("lib/lock.json", (self.repo / "lib/lock.json").read_bytes().replace(b"\n", b"\r\n"))
        self.assertEqual(self.faults(), [])
        self.raw("lib/core.js", body.replace(b"= 1", b"= 2"))
        self.one("lib/core.js is edited by hand")
        self.files = {"core.js": body}                         # taken with such line ends
        self.take("lib")
        self.assertEqual(self.faults(), [])

    def test_a_data_folder_gives_no_name(self):
        self.take("chats/one-name")
        self.raw("chats/one-name/core.js", b"mine\n")
        self.raw("lib/core.js", b"mine\n")
        got = self.faults(["chats"])
        self.assertEqual(len(got), 2, got)
        self.assertIn("lib/core.js is edited", got[0])
        self.assertIn("1 fault(s) in copies", got[1])
        self.assertNotIn("one-name", "".join(got))

    def test_a_large_repo_takes_under_two_seconds(self):
        for i in range(5000):
            self.raw(f"many/{i % 50}/{i}.txt", b"x\n")
        self.commit("many")
        took = []
        for _ in range(3):
            start = time.time()
            self.assertEqual(self.faults(), [])
            took.append(time.time() - start)
        self.assertLess(sorted(took)[1], 2, took)             # the middle one: a machine that stands still one time is no slow check
        self.raw("lib/core.js", b"mine\n")
        self.one("lib/core.js is edited by hand")


class Packages(Repo):
    """What the row gate needs: installed on GitHub, named on a machine that does not have it."""
    LOCK = json.dumps({"packages": {"": {}, "node_modules/x": {}}})

    def fake(self, *names):
        """Programs that write down where they ran and with what."""
        folder = self.top / "fake"
        folder.mkdir(exist_ok=True)
        for name in names:
            real = f'exec "{sys.executable}" "$@"' if name == "python3" else ""
            (folder / name).write_text(f'#!/bin/sh\ncase "$*" in *playwright*|ci*|install*) echo "$(basename "$PWD"): {name} $*" '
                                       f'>> "{self.top}/calls"; [ "{name}" = npm ] && mkdir -p node_modules/playwright; exit 0 ;; esac\n{real}\n')
            (folder / name).chmod(0o755)
        (self.top / "calls").write_text("")
        return {"PATH": f"{folder}{os.pathsep}{os.environ['PATH']}"}

    @unittest.skipIf(os.name == "nt", "the fake programs are sh scripts")
    def test_a_slow_download_of_the_browsers_packages_is_stopped_and_tried_again(self):
        self.put("requirements.txt", "playwright==1.66.1\n")
        self.put("package-lock.json", self.LOCK)
        env = {**self.fake("npm", "npx", "pip", "python3"), "GITHUB_ACTIONS": "true"}
        folder, calls = self.top / "fake", self.top / "calls"
        says = {"python3": 'sudo -- sh -c "apt-get update&& apt-get install -y --no-install-recommends libnss3 fonts-unifont libasound2t64"',
                "npx": "Missing system dependencies (3):\\n  libnss3\\n  fonts-unifont\\n  libasound2t64"}     # 1.63 and later
        for name, text in says.items():
            old = (folder / name).read_text()
            (folder / name).write_text(old.replace("#!/bin/sh\n", f"#!/bin/sh\ncase \"$*\" in *--dry-run*) printf '%b\\n' '{text}'; exit 1 ;; esac\n", 1))
        fails = self.top / "fails"
        (folder / "sudo").write_text(f'#!/bin/sh\necho "sudo $*" >> "{calls}"\ncase "$*" in *--download-only*) n=$(cat "{fails}"); '
                                     f'[ "$n" -gt 0 ] && echo $((n - 1)) > "{fails}" && exit 124 ;; esac\nexit 0\n')
        (folder / "sudo").chmod(0o755)
        for bad, tries in ((0, 1), (1, 2), (9, 3)):
            fails.write_text(str(bad))
            calls.write_text("")
            code, out = self.sh("run.sh", "install", env=env)
            self.assertEqual(code, 0, out)                    # a download that never works leaves the install as it was
            said = calls.read_text().splitlines()
            got = [c for c in said if "--download-only" in c]
            self.assertEqual(len(got), {0: 2, 1: 3, 9: 6}[bad], got)
            for line in got:
                self.assertTrue(line.endswith("--download-only libnss3 fonts-unifont libasound2t64"), line)
            self.assertIn("timeout -k 5 30 ", got[0])
            if tries > 1:
                self.assertIn("timeout -k 5 45 ", got[1])
            self.assertEqual(len([c for c in said if "install --with-deps chromium" in c]), 2, said)
        (folder / "npx").write_text((folder / "npx").read_text().replace("Missing system", "Something new"))
        self.assertIn("the package list of playwright is not read", self.sh("run.sh", "install", env=env)[1])

    @unittest.skipIf(os.name == "nt", "the fake programs are sh scripts")
    def test_the_gate_installs_each_named_folder_and_a_browser_for_python_playwright(self):
        self.put(".agent/profile.toml", '[paths]\nnpm = ["kit/"]\n')
        self.put("kit/package-lock.json", self.LOCK)
        self.put("requirements.txt", "markdown==3.11\nplaywright==1.66.1  # the page tests\n")
        env = {**self.fake("npm", "npx", "pip", "python3"), "GITHUB_ACTIONS": ""}
        code, out = self.sh("run.sh", "install", env=env)
        self.assertEqual(code, 0, out)
        browser = "playwright install --with-deps chromium"
        self.assertEqual((self.top / "calls").read_text().splitlines(), [
            "kit: npm ci", f"kit: npx {browser}", "demo: pip install -r requirements.txt", f"demo: python3 -m {browser}"])
        self.put(".agent/profile.toml", '[paths]\nnpm = ["other"]\n')
        code, out = self.sh("run.sh", "install", env=env)
        self.assertEqual(code, 1)
        self.assertIn("paths.npm names other, which has no package-lock.json", out)
        flow = (HERE / "files/.github/workflows/gate.yml").read_text(encoding="utf-8")
        self.assertIn("run: sh scripts/guard/run.sh install", flow)
        self.assertIn("hashFiles('**/package-lock.json')", flow)

    def test_missing_packages_are_named_here_and_are_a_failure_on_github(self):
        self.put("package-lock.json", self.LOCK)
        self.put("requirements.txt", "no-such-package-of-the-guard==1\n")
        self.put("src/app.txt", "broken\n")
        gone = "import sys\nprint(\"Error: Cannot find package 'x' imported from /a/b.mjs\")\nsys.exit('broken' in open('src/app.txt').read())\n"
        self.put("check.py", gone)
        self.records()
        want = "npm ci && pip install -r requirements.txt"
        code, out = self.sh("verify.sh")
        self.assertEqual(code, 0, out)
        self.assertIn(f"note: packages missing: run `{want}`", out)
        self.assertRegex(out.splitlines()[-1], r"^verify: OK, not run here: .*the tests \(packages missing: run")
        code, out = self.sh("run.sh", "stop", stdin='{"session_id": "s", "stop_hook_active": false}')
        self.assertNotIn("decision", json.loads(out))
        self.assertIn("NOT verified here", json.loads(out)["systemMessage"])
        got = json.loads(self.sh("run.sh", "here", stdin="{}")[1])
        self.assertIn(f"packages missing: run `{want}`", got["hookSpecificOutput"]["additionalContext"])
        code, out = self.sh("verify.sh", "--ci")
        self.assertIn("FAIL gate: failed: unit", out)
        self.put(".agent/gate.toml", GATE + '[unit.map]\n"a.md" = ["b.py"]\n')       # a refused config is no missing package
        self.assertIn("unit.map has no effect", self.sh("verify.sh")[1])
        self.assertEqual(self.sh("verify.sh")[0], 1)
        self.put(".agent/gate.toml", GATE)
        self.put("check.py", "assert 1 == 2\n")                       # a real failure stays one, packages or not
        code, out = self.sh("verify.sh")
        self.assertEqual(code, 1)
        self.assertIn("FAIL gate: failed: unit", out)
        self.assertNotIn("not run here: the tests", out)
        (self.repo / "node_modules").mkdir()                          # with the packages, a failure is a failure
        self.put("requirements.txt", "")
        self.assertIn("FAIL gate: failed: unit", self.sh("verify.sh")[1])


    def test_what_counts_as_a_missing_package(self):
        cwd = os.getcwd()
        self.addCleanup(os.chdir, cwd)
        os.chdir(self.repo)
        for line in ("Error: Cannot find module 'playwright'", "Cannot find package '@scope/x' imported from /a/b.mjs", "sh: 1: vitest: not found",
                     "Error: Cannot find module '/r/node_modules/vitest/vitest.mjs'", "ModuleNotFoundError: No module named 'markdown'",
                     # the first words of each tool on a clone with no packages, taken from a run on 22 Dec 2026
                     "error TS2688: Cannot find type definition file for 'vite/client'.",
                     "src/a.tsx(1,19): error TS2307: Cannot find module 'vitest' or its corresponding type declarations.",
                     "src/a.tsx(1,1): error TS2875: This JSX tag requires the module path 'react/jsx-runtime' to exist, but none could be found.",
                     "error TS2591: Cannot find name 'process'. Do you need to install type definitions for node?",
                     "Error [ERR_MODULE_NOT_FOUND]: Cannot find package '@eslint/js' imported from /r/eslint.config.js",
                     "Error: Cannot find package '@playwright/test' imported from /r/a.test.mjs",
                     "# Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'jsdom' imported from /r/a.test.mjs",
                     'npm error npx canceled due to missing packages and no YES option: ["vitest@5.1.2"]',
                     "/usr/bin/python3: No module named pytest", "/usr/bin/python3: No module named copier",
                     "sh: 1: eslint: not found", "sh: 1: playwright: not found", "gate: command not found: pytest",
                     "bash: line 1: tsc: command not found", "'vite' is not recognized as an internal or external command,"):
            self.assertTrue(guard.lacks_package("x\n" + line), line)
        for line in ("src/a.tsx(1,45): error TS2307: Cannot find module './own' or its corresponding type declarations.",
                     "src/a.tsx(1,45): error TS2307: Cannot find module '@/own' or its corresponding type declarations.",
                     "src/a.ts(2,7): error TS2322: Type 'string' is not assignable to type 'number'.",
                     "Error: Cannot find module './own.js'", "Cannot find module '/r/src/own.mjs' imported from /r/t.mjs", "Cannot find module 'C:\\\\r\\\\own.js'",
                     "No module named 'check'", "AssertionError: 1 != 2", "page: not found"):
            self.assertFalse(guard.lacks_package("x\n" + line), line)

    def test_only_the_token_check_of_the_lock_needs_no_changelog(self):
        self.put(".agent/profile.toml", '[paths]\nsource = ["scripts/", "tools/"]\n')
        self.put("design/tokens.json", "{}\n")
        self.put("tokens.css", "")
        self.commit("source")
        self.git("branch", "-f", "main")
        with mock.patch("builtins.print"):
            install.install(self.repo)
        self.assertEqual(self.sh("docs-check.sh")[0], 0)               # tools/tokens.mjs is new, and is the toolkit's
        self.put("scripts/guard/verify.sh", "x\n")
        self.assertEqual(self.sh("docs-check.sh")[0], 1)


@unittest.skipIf(os.name == "nt", "the fake programs are sh scripts")
class Tools(Repo):
    def programs(self, **bodies):
        folder = self.top / "tools"
        folder.mkdir(exist_ok=True)
        for name, body in bodies.items():
            (folder / name).write_text(f"#!/bin/sh\n{body}\n")
            (folder / name).chmod(0o755)
        return f"{folder}{os.pathsep}/usr/bin{os.pathsep}/bin{os.pathsep}{pathlib.Path(sys.executable).parent}"

    def test_zizmor_is_online_only_on_github(self):
        self.put(".github/workflows/x.yml", "on: push\n")
        path = self.programs(gitleaks="", actionlint="",
                             zizmor='case "$*" in *--offline*) ;; *) echo "401 Unauthorized"; exit 1 ;; esac')
        env = {"PATH": path, "GH_TOKEN": "of-a-session", "GITHUB_ACTIONS": ""}
        self.assertNotIn("FAIL zizmor", self.sh("verify.sh", "--ci", env=env)[1])
        self.assertIn("FAIL zizmor", self.sh("verify.sh", "--ci", env={**env, "GITHUB_ACTIONS": "true"})[1])

    def test_the_last_line_names_each_tool_that_did_not_run(self):
        self.put(".github/workflows/x.yml", "on: push\n")
        with mock.patch.object(guard.shutil, "which", return_value=None), contextlib.redirect_stdout(io.StringIO()) as out:
            cwd = os.getcwd()
            self.addCleanup(os.chdir, cwd)
            os.chdir(self.repo)
            self.assertEqual(guard.main(["verify"]), 0)
        self.assertRegex(out.getvalue().splitlines()[-1], r"^verify: OK, not run here: gitleaks, actionlint, zizmor · seconds")

    def test_without_docker_go_builds_the_pinned_gitleaks_where_verify_finds_it(self):
        path = self.programs(docker="exit 1", go='echo "$*" >> "%s/calls"; printf "#!/bin/sh\\n" > "$GOBIN/gitleaks"; chmod +x "$GOBIN/gitleaks"' % self.top)
        got = subprocess.run(["sh", "scripts/guard/tools.sh", str(self.repo / ".git/guard/bin"), "secrets"], cwd=self.repo,
                             env={**os.environ, "PATH": path}, capture_output=True, text=True)
        self.assertEqual(got.returncode, 0, got.stderr)
        self.assertRegex((self.top / "calls").read_text(), r"^install github\.com/zricethezav/gitleaks/v8@v\d+\.\d+\.\d+\n$")
        (self.top / "tools/docker").unlink()
        self.assertNotIn("gitleaks", self.sh("verify.sh", env={"PATH": path})[1])          # found in .git/guard/bin


class DataFolders(Repo):
    """`paths.data`: no output of the guard names a file in such a folder, or a line of one."""

    def setUp(self):
        super().setUp()
        self.put(".agent/profile.toml", '[paths]\nchangelog = "docs/CHANGELOG.md"\ndata = ["chats/", "search/"]\n')
        self.commit("profile")
        self.git("branch", "-f", "main")

    def silent(self, *args, **kw):
        code, out = self.sh(*args, **kw)
        self.assertNotRegex(out, "(?i)invented")
        return code, out

    def test_docs_check_and_precompact_say_nothing_of_them(self):
        self.put("chats/invented person.txt", "x\n")
        self.put('search/invent\u00e9d "q".json', "x\n")
        self.assertEqual(self.silent("docs-check.sh")[0], 0)             # they are docs, not source
        self.commit("chat with an invented person")
        self.put("chats/invented person.txt", "y\n")
        self.put("chats/invented new.txt", "y\n")
        self.put("src/app.txt", "new\n")
        code, out = self.silent("run.sh", "precompact", stdin="{}")
        self.assertIn("(a commit in the data folders)", out)
        self.assertIn("Not committed: 3", out)
        self.assertIn("src/app.txt", out)
        self.silent("run.sh", "here", stdin='{"source": "compact"}')
        self.records()
        self.silent("verify.sh")

    @need("gitleaks")
    def test_a_secret_in_them_fails_without_a_name_and_one_outside_is_named(self):
        random.seed(7)
        token = "ghp" + "_" + "".join(random.choices(string.ascii_letters + string.digits, k=36))
        self.put("chats/invented person.txt", f"token = '{token}'\n")
        self.commit("a chat")
        code, out = self.silent("verify.sh")
        self.assertEqual(code, 1)
        self.assertIn("1 in the data folders (paths.data): the names are not shown", out)
        self.put("docs/note.md", f"token = '{token}'\n")
        self.commit("a note")
        code, out = self.silent("verify.sh")
        self.assertIn("docs/note.md:1 github-pat in ", out)
        self.assertNotIn(token, out)
        self.assertFalse((self.repo / ".git/guard/leaks.json").exists())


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
    """The job `gate`: a warning over 4 minutes, a fault to repair over 5 that stays green, red over 20."""

    def time(self, seconds):
        got = subprocess.run([sys.executable, "scripts/guard/guard.py", "time", "--seconds", str(seconds)],
                             cwd=self.repo, capture_output=True, text=True, encoding="utf-8")
        return got.returncode, got.stdout

    def keep(self, total, steps):
        folder = self.repo / ".git" / "guard"
        folder.mkdir(exist_ok=True)
        (folder / "seconds.json").write_text(json.dumps({"total": total, "steps": steps}))

    def test_to_four_minutes_says_nothing(self):
        self.assertEqual(self.time(240), (0, ""))

    def test_over_four_minutes_is_near_the_limit(self):
        self.keep(230, {"docs": 1, "gate: smoke:app": 200})
        for seconds in (241, 300):
            code, out = self.time(seconds)
            self.assertEqual(code, 0)
            self.assertIn(f"::warning title=gate-time::The check takes {seconds // 60} min {seconds % 60:02d} s, near the limit of 5. "
                          "Slowest step: smoke:app (200 s)", out)
            self.assertNotIn("FAULT", out)

    def test_over_five_minutes_is_a_fault_to_repair_and_stays_green(self):
        self.keep(290, {"docs": 1, "gate: smoke:app": 280})
        code, out = self.time(301)
        self.assertEqual(code, 0)
        self.assertIn("::error title=gate-time::FAULT TO REPAIR, it does not stop the merge: the check takes 5 min 01 s, the limit is 5", out)
        self.assertIn("Slowest step: smoke:app (280 s)", out)
        self.assertIn('board.py add "Speed up the gate: smoke:app"', out)
        self.assertIn(guard.GUIDE, out)
        self.assertTrue((HERE.parent / guard.GUIDE.split()[0]).is_file())
        self.keep(30, {"gate: smoke:app": 20})
        self.assertIn("The set-up took longest (290 s), not the tests", self.time(320)[1])

    def test_a_slow_machine_makes_no_fault(self):
        for fair, says in ((240, ""), (290, "::warning"), (310, "::error")):
            with contextlib.redirect_stdout(io.StringIO()) as out, contextlib.chdir(self.repo):
                self.assertEqual(guard.over_time(500, fair), 0)
            self.assertTrue(out.getvalue().startswith(says) and bool(says) == bool(out.getvalue()), out.getvalue())
        self.assertIn("(measured 8 min 20 s, corrected for a slow machine)", out.getvalue())

    def test_over_twenty_minutes_fails(self):
        self.keep(100, {"gate": 90})
        code, out = self.time(1300)
        self.assertEqual(code, 1)
        self.assertIn("::error title=gate-time::", out)
        self.assertIn("over 20 it is red. Slowest step: install (1200 s)", out)

    def test_ci_verify_keeps_the_parts_of_the_row_gate(self):
        self.put("src/app.txt", "fine again\n")
        self.put("docs/CHANGELOG.md", "# C\n\n## new\n")
        self.sh("verify.sh", "--ci", "--base", "HEAD")
        data = json.loads((self.repo / ".git/guard/seconds.json").read_text())
        self.assertIn("gate: unit", data["steps"])
        self.assertNotIn("gate", data["steps"])

    def test_the_job_calls_it_and_a_changed_base_starts_guard(self):
        flows = HERE / "files/.github/workflows"
        self.assertIn("guard/run.sh time;", (flows / "gate.yml").read_text(encoding="utf-8"))
        self.assertIn("synchronize, edited,", (flows / "guard.yml").read_text(encoding="utf-8"))


PY = pathlib.Path(sys.executable).as_posix()
SPLIT = f"""[gate]
docs = ["**/*.md", "docs/**"]
force = ["src/**", "part.py", "units.py", "check.py"]
[unit]
full = "{PY} units.py run"
shards = 2
shard = "--shard={{n}}/{{of}}"
list = "{PY} units.py list"
[smoke]
command = "{PY} part.py"
build = "{PY} part.py build"
parts_env = "PART"
parts = ["pages", "play", "low"]
[split.seconds]
unit = 300
pages = 290
play = 250
low = 80
"""
# A step fails when src/app.txt holds its name; `list` and `run` share four test files out as a real runner does.
PART = """import os, sys
name = sys.argv[1] if sys.argv[1:] else os.environ["PART"]
print("ran", name)
sys.exit(name in open("src/app.txt").read().split())
"""
UNITS = """import sys
files = sorted(f"src/{n}.test" for n in "abcd")
flag = [a for a in sys.argv if a.startswith("--shard=")]
n, of = map(int, flag[0][8:].split("/")) if flag else (1, 1)
mine = files[n - 1::of]
print("\\n".join(mine))
sys.exit(sys.argv[1] == "run" and any(f in open("src/app.txt").read().split() for f in mine))
"""


class Split(Repo):
    """gate.yml on several machines, played here job by job with the real scripts. Each planted fault must be red."""

    def setUp(self):
        super().setUp()
        self.put(".agent/gate.toml", SPLIT)
        self.put("part.py", PART)
        self.put("units.py", UNITS)
        for n in "abcd":
            self.put(f"src/{n}.test", "x\n")
        self.commit("split")
        # gitleaks and the like have tests of their own; here they only have to be there
        self.bin = self.top / "bin"
        self.bin.mkdir()
        (self.bin / "gitleaks").write_text("#!/bin/sh\nexit 0\n")
        (self.bin / "gitleaks").chmod(0o755)

    def change(self, text="new\n", name="src/app.txt"):
        self.put(name, text)
        self.put("docs/CHANGELOG.md", "# Changelog\n\n## 2026-01-03 Now\n")
        self.commit("change")

    def job(self, *args, **env):
        out = self.top / "output"
        out.write_text("")
        env = {"PATH": f"{self.bin}{os.pathsep}{os.environ['PATH']}", "GITHUB_OUTPUT": str(out), "GATE_PRIVATE": "false", **env}
        code, text = self.sh("run.sh", *args, "--base", "HEAD^1", env=env)
        return code, text, dict(l.split("=", 1) for l in out.read_text().splitlines())

    def after_plan(self):
        pass

    def plan(self, **env):
        got = subprocess.run(["sh", "scripts/guard/run.sh", "split", "--base", "HEAD^1"], cwd=self.repo, capture_output=True, text=True,
                             env={**os.environ, "GATE_PRIVATE": "false", **env})
        return got.returncode, dict(l.split("=", 1) for l in got.stdout.splitlines()), got.stderr

    def flow(self, lose=(), **over):
        """The whole workflow. `lose`: machines that write no receipt. `over`: what the job `gate` gets instead."""
        code, out, _ = self.plan()
        self.cells = json.loads(out["cells"]) if code == 0 else []
        said, result = {f"c{i}": "" for i in range(1, 11)}, "success" if self.cells else "skipped"
        self.after_plan()                                              # what the install step of a machine writes
        for cell in self.cells:
            bad, _, wrote = self.job("cell", CELL=json.dumps(cell), START=str(int(time.time()) - 30))
            said.update({} if cell["n"] in lose else wrote)
            result = "failure" if bad else result
        self.git("clean", "-fdq")                                      # the job `gate` has a checkout of its own
        env = {"GATE_PLAN": "success" if code == 0 else "failure", "GATE_SPLIT": out.get("split", ""), "GATE_CELLS": out.get("cells", ""),
               "GATE_PART": result, "GATE_SAID": json.dumps(said)}
        self.env = {**env, **{k: v(env[k]) if callable(v) else v for k, v in over.items()}}
        return self.job("verify", "--ci", **self.env)[:2]

    def red(self, words, **kw):
        code, out = self.flow(**kw)
        self.assertEqual(code, 1, out)
        self.assertIn(words, out)
        self.assertIn("verify: FAIL", out)

    def said(self, n, **change):
        """GATE_SAID with the receipt of machine n changed."""
        def edit(text):
            said = json.loads(text)
            said[f"c{n}"] = json.dumps({**json.loads(said[f"c{n}"]), **change})
            return json.dumps(said)
        return edit

    # ---------- green ----------

    def test_green_and_no_test_runs_in_the_job_gate(self):
        self.change()
        code, out = self.flow()
        self.assertEqual(code, 0, out)
        self.assertGreater(len(self.cells), 2)
        self.assertNotIn("ran pages", out)
        steps = json.loads((self.repo / ".git/guard/seconds.json").read_text())["steps"]
        self.assertLessEqual({"gate: pages", "gate: play", "gate: low", "gate: unit-1-of-2", "docs", "secrets"}, set(steps))
        self.assertNotIn("gate", steps)
        self.assertIn('for [split.seconds] of .agent/gate.toml: "', out)

    def test_docs_only_is_one_machine_and_its_docs_are_still_checked(self):
        self.put("docs/x.md", "words\n")
        self.commit("docs")
        self.assertEqual(self.flow()[0], 0)
        self.assertEqual((self.cells, self.env["GATE_PART"]), ([], "skipped"))
        (self.repo / "scripts/guard/docs-check.sh").write_text("exit 0\n")
        self.commit("a changed guard file")
        self.red("files: scripts/guard/docs-check.sh is not the toolkit's version")

    def test_a_private_repo_runs_every_step_in_the_job_gate(self):
        self.change("play\n")
        code, out, _ = self.plan(GATE_PRIVATE="true")
        self.assertEqual((code, out), (0, {"split": "false", "cells": "[]"}))
        env = {"GATE_PRIVATE": "true", "GATE_PLAN": "success", "GATE_SPLIT": "false", "GATE_CELLS": "[]", "GATE_PART": "skipped"}
        code, text, _ = self.job("verify", "--ci", **env)
        self.assertEqual(code, 1)
        self.assertIn("gate: failed: play", text)
        self.assertIn("ran pages", text)
        self.assertEqual(self.plan(GATE_PRIVATE="")[1]["split"], "false")        # GitHub does not say: one machine

    # ---------- every way to be wrongly green ----------

    def test_a_step_that_fails(self):
        self.change("play\n")
        self.red("failed: play (fail). The output is in the job `gate part")
        self.assertEqual(self.env["GATE_PART"], "failure")             # the machine itself is red too, not only its receipt

    def test_a_step_that_fails_when_github_says_success(self):
        self.change("play\n")
        self.red("failed: play (fail)", GATE_PART="success")

    def test_a_unit_test_that_fails_in_one_shard(self):
        self.change("src/c.test\n")
        self.red("failed: unit-1-of-2 (fail)")

    def test_a_build_that_fails(self):
        self.change("build\n")
        self.red("failed: build (fail)")

    def test_github_does_not_say_success(self):
        self.change()
        for word in ("failure", "cancelled", "skipped", ""):         # with a good receipt from each machine
            self.red(f"GitHub says '{word}' for the machines", GATE_PART=word)

    def test_a_machine_that_wrote_nothing(self):
        self.change()
        self.red("machine 2 (", lose=[2])
        self.red("wrote no result", GATE_SAID="")
        self.red("wrote no result", GATE_SAID="null")
        self.red("wrote no result", GATE_SAID="{not json")

    def test_the_plan_job_failed(self):
        self.change()
        for word in ("failure", "cancelled", "skipped", ""):
            self.red(f"the job `plan` ended with '{word}'", GATE_PLAN=word)

    def test_a_plan_that_says_less(self):
        self.change()
        self.red("planned something else", GATE_CELLS="[]")
        self.red("planned something else", GATE_CELLS=lambda c: json.dumps(json.loads(c)[:-1], separators=(",", ":")))
        self.red("planned something else", GATE_CELLS="[]", GATE_SPLIT="false", GATE_PART="skipped")
        self.red("planned something else", GATE_CELLS="", GATE_SPLIT="")

    def test_one_machine_planned_and_the_others_did_not_end_as_skipped(self):
        self.put("docs/x.md", "words\n")
        self.commit("docs")
        self.red("one machine was planned", GATE_PART="failure")

    def test_a_receipt_with_less_work_or_of_another_commit(self):
        self.change()
        self.red("and ran nothing", GATE_SAID=self.said(1, steps=[]))
        self.red("and ran docs", GATE_SAID=self.said(1, steps=[{"name": "docs", "result": "pass", "seconds": 1}]))
        self.red("(skipped (green in ledger))", GATE_SAID=self.said(1, steps=[{"name": self.cells[0]["steps"][0], "result": "skipped (green in ledger)"}]))
        self.red("machine 1 tested another commit", GATE_SAID=self.said(1, head="0" * 40))

    def test_a_shard_that_loses_or_doubles_a_file_or_does_not_say(self):
        self.change()
        self.flow()
        n = next(c["n"] for c in self.cells if "unit-1-of-2" in c["steps"])
        self.red("did not say which test files", GATE_SAID=self.said(n, shards=None))
        runner = UNITS.replace("mine = files[n - 1::of]", "mine = files[n - 1::of][:1 if flag else 9]")
        self.change(runner, "units.py")
        self.red("a test file is in no shard")
        self.change(UNITS.replace("files[n - 1::of]", "files"), "units.py")          # a runner that does not know --shard
        self.red("a test file is in more than one shard")
        self.change(UNITS.replace("files[n - 1::of]", "files[2 * n - 2:2 * n] if sys.argv[1] == 'run' else ['noise']"), "units.py")
        self.red("failed: unit-")

    def test_an_install_that_writes_a_file_that_starts_a_step(self):
        text = SPLIT.replace("[split.seconds]", '[smoke.map]\n"src/app.txt" = ["pages", "play"]\n"public/**" = ["low"]\n[split.seconds]').replace("= 290", "= 400").replace("= 250", "= 400")
        self.put(".agent/gate.toml", text.replace('"src/**", ', "").replace("[unit]", 'source = ["src/**"]\n[unit]'))
        self.commit("only two parts for the app")
        self.change()
        self.assertEqual(self.flow()[0], 0)
        self.assertNotIn("low", str(self.cells))
        self.after_plan = lambda: self.put("public/new.js", "written by npm ci\n")
        self.red("plans other steps after the install")

    def test_a_test_that_unit_map_names_and_no_shard_has(self):
        self.put("src/odd.py", "x\n")
        text = SPLIT.replace('"src/**", ', "").replace("[smoke]\n", '[unit.map]\n"src/app.txt" = ["src/odd.py"]\n[smoke]\ndefault = ["pages", "play"]\n'
                                                      'default_for = ["src/**"]\n').replace("[unit]\n", f'[unit]\nrelated = "{PY} units.py related"\n')
        self.put(".agent/gate.toml", text)
        self.commit("map")
        self.change()
        self.red("failed: unit-")

    def test_a_ledger_in_the_commit_calls_nothing_green(self):
        self.put(".agent/gate.toml", SPLIT.replace('"docs/**"]', '"docs/**", ".gate/**"]'))    # else the ledger itself is a change
        self.commit("the ledger is in no fingerprint")
        self.change("play\n")
        # a ledger that is right in every way but one: the step never passed
        self.sh("run.sh", "verify", "--ci", "--base", "HEAD^1", env={"PATH": f"{self.bin}{os.pathsep}{os.environ['PATH']}"})
        ledger = json.loads((self.repo / ".gate/ledger.json").read_text())
        for step in ledger.values():
            step["result"] = "pass"
        self.put(".gate/ledger.json", json.dumps(ledger))
        self.git("add", "-f", ".gate/ledger.json")
        self.git("commit", "-q", "--amend", "-m", "with a ledger")
        self.red("failed: play (fail)")
        self.git("checkout", "-q", ".gate")                                       # and on one machine
        code, out = self.sh("run.sh", "verify", "--ci", "--base", "HEAD^1", env={"PATH": f"{self.bin}{os.pathsep}{os.environ['PATH']}"})
        self.assertEqual(code, 1, out)
        self.assertIn("gate: failed: play", out)

    def test_a_config_that_gate_py_refuses_is_no_plan(self):
        self.change(SPLIT.replace("shards = 2", "shards = 99"), ".agent/gate.toml")
        self.assertNotEqual(self.plan()[0], 0)
        self.red("the job `plan` ended with 'failure'")
        self.red("no plan", GATE_PLAN="success", GATE_SPLIT="false", GATE_CELLS="[]", GATE_PART="skipped")

    def test_a_fault_in_the_sharing_out_is_found_too(self):
        """The same fault in both jobs: the plans are equal, and the step is still missing."""
        self.change()
        path = self.repo / ".agent/gate.py"
        path.write_text(path.read_text().replace("    shared = share_out(steps, CELLS)\n", "    shared = share_out(steps, CELLS)[:-1]\n"))
        self.commit("a fault")
        self.git("commit", "-q", "--allow-empty", "-m", "x")
        self.git("reset", "-q", "--soft", "HEAD~3")
        self.git("commit", "-q", "-m", "one commit")
        self.red("do not have each planned step once")

    def test_a_test_cannot_speak_to_the_runner(self):
        self.put("part.py", PART + "\nassert not [k for k in os.environ if k in ('GITHUB_OUTPUT', 'GITHUB_ENV', 'GITHUB_PATH', 'GH_TOKEN')]\n")
        self.put("part.py", (self.repo / "part.py").read_text().replace("sys.exit(", "if ", 1).replace(".split())", ".split(): sys.exit(1)", 1))
        self.change()
        code, out = self.flow()
        self.assertEqual(code, 0, out)

    # ---------- the time ----------

    def test_the_time_is_the_wait_and_the_machine_time_is_beside_it(self):
        now = 10_000
        said = json.dumps({"c1": json.dumps({"steps": [], "seconds": 300}), "c2": json.dumps({"steps": [], "seconds": 200}), "c3": ""})
        env = {"GATE_SPLIT": "true", "GATE_SAID": said, "PLAN_START": "9600", "PLAN_TOOK": "20", "PLAN_ATTEMPT": "1",
               "GITHUB_RUN_ATTEMPT": "1", "OWN": "9960"}
        with mock.patch.dict(os.environ, env):
            self.assertEqual(guard.waited(now), (400, 360, 360, 20 + 500 + 40, 4))
        with mock.patch.dict(os.environ, {**env, "GITHUB_RUN_ATTEMPT": "2"}):          # an hour later: not the clock of the plan
            self.assertEqual(guard.waited(now)[0], 340)
        with mock.patch.dict(os.environ, {**env, "PLAN_START": "", "PLAN_TOOK": "", "GATE_SPLIT": "", "GATE_SAID": "null"}):
            self.assertEqual(guard.waited(now), (40, 40, 40, 40, 2))
        with mock.patch.dict(os.environ, {"OWN": "9960"}):                             # the workflow with one job
            self.assertEqual(guard.waited(now), (40, 40, 40, 40, 1))

    def test_each_machine_is_corrected_before_the_longest_is_chosen(self):
        def machine(seconds, tests, slow):
            return json.dumps({"steps": [{"name": "x", "seconds": tests}], "seconds": seconds, "slow": slow})
        env = {"GATE_SPLIT": "true", "PLAN_START": "9600", "PLAN_TOOK": "20", "PLAN_ATTEMPT": "1", "GITHUB_RUN_ATTEMPT": "1", "OWN": "9960",
               "GATE_SAID": json.dumps({"c1": machine(340, 300, 2), "c2": machine(240, 200, 1)})}
        with mock.patch.dict(os.environ, env):                 # 40 + 300 / 2 = 190 and 240: the second one is the longest
            self.assertEqual(guard.waited(10_000)[1:3], (20 + 340 + 40, 20 + 240 + 40))
        for slow in (9, 0.5, 0, -1, "2", None, True, float("nan")):                # nonsense corrects nothing
            with mock.patch.dict(os.environ, {**env, "GATE_SAID": json.dumps({"c1": machine(340, 300, slow)})}):
                self.assertEqual(guard.waited(10_000)[2], 20 + 340 + 40, slow)

    def test_one_job_is_corrected_too_and_its_set_up_is_not(self):
        folder = self.repo / ".git" / "guard"
        folder.mkdir(exist_ok=True)
        (folder / "seconds.json").write_text(json.dumps({"total": 300, "verify": 300, "steps": {}, "slow": 1.5}))
        with mock.patch.dict(os.environ, {"OWN": "9640"}), contextlib.chdir(self.repo):
            self.assertEqual(guard.waited(10_000)[1:3], (360, 60 + 200))

    def test_the_yardstick(self):
        with contextlib.redirect_stdout(io.StringIO()):
            n = guard.NORMAL
            self.assertEqual(guard.slower([], []), 1)
            self.assertEqual(guard.slower([n * 0.5] * 4, [n * 0.5] * 4), 1)                              # a quick machine is no reason
            self.assertEqual(guard.slower([n * 1.2, n * 1.8], [n * 1.5] * 2), 1.5)
            self.assertEqual(guard.slower([n * 9], [n * 9]), guard.MOST)
            self.assertEqual([guard.slower([n * 1.5], []), guard.slower([], [n * 1.5])], [1.5, 1.5])     # one of them did not end
        with mock.patch.dict(os.environ, {"GUARD_YARD": "1"}):
            self.assertEqual(len(guard.yardstick()), os.cpu_count())
            with mock.patch.object(guard, "YARD", "raise SystemExit(1)"):
                self.assertEqual(guard.yardstick(), [])
            with mock.patch.object(guard.subprocess, "Popen", side_effect=OSError):
                self.assertEqual(guard.yardstick(), [])

    def test_a_server_that_the_tests_leave_running_does_not_make_the_machine_slow(self):
        """The yardstick after the tests reads 1.78 times slower, for the server still works. The one before says what the machine is."""
        for job, extra in (("verify", ("--ci",)), ("cell", ())):
            loads = iter([[guard.NORMAL], [guard.NORMAL * 1.78]])
            env = {"CELL": json.dumps({"n": 1, "steps": ["pages"]}), "START": "0", "GITHUB_OUTPUT": str(self.repo / ".git/out")}
            self.change("pages\n" if job == "cell" else "x\n")
            with contextlib.chdir(self.repo), contextlib.redirect_stdout(io.StringIO()), mock.patch.dict(os.environ, env), \
                    mock.patch.object(guard, "yardstick", lambda: next(loads)):
                for name in ("GATE_PLAN", "GATE_SPLIT"):
                    os.environ.pop(name, None)
                guard.main([job, "--base", "HEAD^1", *extra])
            self.assertEqual(next(loads, "none left"), "none left")                 # both were asked
            said = json.loads((self.repo / ".git/guard/seconds.json").read_text()) if job == "verify" else \
                json.loads((self.repo / ".git/out").read_text().split("=", 1)[1])
            self.assertEqual(said["slow"], 1, job)

    def test_the_numbers_for_the_split_are_corrected(self):
        said = {"c1": json.dumps({"steps": [{"name": "build", "result": "pass", "seconds": 9, "setup": True}, {"name": "unit-1-of-2", "seconds": 200}], "slow": 2}),
                "c2": json.dumps({"steps": [{"name": "unit-2-of-2", "seconds": 90}, {"name": "app", "seconds": 60}]})}
        with contextlib.redirect_stdout(io.StringIO()) as out, contextlib.chdir(self.repo), \
                mock.patch.dict(os.environ, {"GATE_SPLIT": "true", "GATE_PLAN": "success", "GATE_SAID": json.dumps(said)}):
            guard.timings({"total": 5, "gate": 5})
        self.assertIn('"unit" = 190, "app" = 60', out.getvalue())

    def test_one_job_runs_each_step_and_says_when_a_split_would_pay(self):
        self.change()
        env = {k: "" for k in ("GATE_PLAN", "GATE_SPLIT")}
        for seconds, says in ((100, False), (101, True)):
            (self.repo / ".gate").mkdir(exist_ok=True)
            (self.repo / ".gate/ledger.json").write_text(json.dumps({"unit": {"seconds": 400}, "pages": {"seconds": seconds}}))
            with contextlib.redirect_stdout(io.StringIO()) as out, contextlib.chdir(self.repo), mock.patch.dict(os.environ):
                for name in env:
                    os.environ.pop(name, None)
                guard.timings({"total": 5, "gate": 5})
            self.assertEqual("title=gate-split" in out.getvalue(), says, out.getvalue())
        code, out, _ = self.job("verify", "--ci")
        self.assertEqual(code, 0, out)
        for part in ("pages", "play", "low"):
            self.assertIn(f"ran {part}", out)
        self.change("play\n")
        code, out, _ = self.job("verify", "--ci")
        self.assertEqual(code, 1)
        self.assertIn("failed: play", out)

    def test_a_queue_at_github_is_no_fault_and_long_work_is_red(self):
        with mock.patch.dict(os.environ, {"PLAN_START": "8700", "PLAN_TOOK": "10", "PLAN_ATTEMPT": "1", "GITHUB_RUN_ATTEMPT": "1", "OWN": "9800"}), \
                contextlib.redirect_stdout(io.StringIO()) as out, contextlib.chdir(self.repo), mock.patch.object(guard.time, "time", lambda: 10_000):
            self.assertEqual(guard.time_job(), 0)
        self.assertIn("seconds=1300 ", out.getvalue())
        self.assertIn(" work=210 corrected=210 longest=install", out.getvalue())
        self.assertNotIn("gate-time", out.getvalue())
        for work, code in ((1200, 0), (1201, 1)):              # red also when the machine was slow, as before
            with contextlib.redirect_stdout(io.StringIO()) as out, contextlib.chdir(self.repo):
                self.assertEqual(guard.over_time(work, 200), code)
            self.assertEqual("over 20 it is red" in out.getvalue(), bool(code))

    def test_the_slowest_step_of_another_machine_is_named(self):
        self.change()
        self.flow()
        path = self.repo / ".git/guard/seconds.json"
        data = json.loads(path.read_text())
        data["steps"]["gate: play"], data["total"] = 640, 660
        path.write_text(json.dumps(data))
        got = subprocess.run([sys.executable, "scripts/guard/guard.py", "time"], cwd=self.repo, capture_output=True, text=True,
                             env={**os.environ, **self.env, "PLAN_START": str(int(time.time()) - 700), "PLAN_ATTEMPT": "1",
                                  "GITHUB_RUN_ATTEMPT": "1", "CODE": "true", "OWN": str(int(time.time()) - 30)})
        self.assertRegex(got.stdout, r"title=gate-seconds::seconds=70\d code=true machine_seconds=\d+ machines=\d")
        self.assertIn("longest=play\n", got.stdout)
        self.assertNotIn("near the limit", got.stdout)         # 700 s with the wait, and 30 s of work


class SplitFlow(unittest.TestCase):
    """What gate.yml itself must hold: GitHub counts a skipped required check as passed."""

    def setUp(self):
        self.text = (HERE / "files/.github/workflows/gate.yml").read_text(encoding="utf-8")
        parts = re.split(r"(?m)^  (?=\w+:$)", self.text.split("\njobs:\n", 1)[1])
        self.jobs = {p.split(":", 1)[0]: p for p in parts if p}

    def test_the_verdict_is_never_skipped_and_waits_for_both(self):
        self.assertEqual(list(self.jobs), ["plan", "part", "gate"])
        gate = self.jobs["gate"]
        self.assertIn("\n    needs: [plan, part]\n    if: always() #", gate)
        self.assertNotIn("\n    name:", gate)                          # the required check is called by its key
        self.assertNotIn("continue-on-error", self.text)
        for line in ("GATE_PLAN: ${{ needs.plan.result }}", "GATE_PART: ${{ needs.part.result }}", "VERDICT: ${{ steps.verify.outcome }}",
                     '[ "$VERDICT" = success ]\n'):
            self.assertIn(line, gate)
        verify = gate.split("- name: Verify", 1)[1].split("- name:", 1)[0]
        self.assertNotIn(" if:", verify)

    def test_a_new_push_stops_the_machines_and_waits_for_no_verdict(self):
        """`gate` runs also after a stop. In a group of the whole run it held the next run until it got a machine."""
        self.assertNotIn("concurrency:", self.text.split("\njobs:\n", 1)[0])
        self.assertNotIn("concurrency:", self.jobs["gate"])
        for job, group in (("plan", "gate-plan-${{ github.event.pull_request.number }}"),
                           ("part", "gate-part-${{ github.event.pull_request.number }}-${{ matrix.n }}")):
            self.assertIn(f"    concurrency:\n      group: {group}\n      cancel-in-progress: true\n", self.jobs[job])

    def test_the_file_with_one_job_does_what_the_job_gate_does(self):
        one = (HERE / "gate-one.yml").read_text(encoding="utf-8")
        head, job = one.split("\njobs:\n  gate:\n", 1)
        self.assertIn("\npermissions:\n  contents: read\n", head)
        self.assertIn("  cancel-in-progress: true", head)
        above = job.split("    steps:\n", 1)[0]
        for word in ("needs", " if:", "name:"):                        # no other job, never skipped, the name of the required check
            self.assertNotIn(word, above)
        self.assertNotIn("needs.", job)

        def steps(text):
            """The steps without what only the file with three jobs has."""
            text = re.sub(r"(?m)^ *#.*\n", "", text.split("    steps:\n", 1)[1])
            text = re.sub(r"(?m)^          (GATE|PLAN)_\w+: .*\n| # else the machines have it", "", text)
            got = [s for s in re.split(r"(?m)^(?=      - )", text.replace(" && needs.plan.outputs.split == 'false'", "")) if s.strip()]
            return [s.strip() for s in got if "A run that was stopped" not in s]
        self.assertEqual(steps(job), steps(self.jobs["gate"]))

    def test_a_machine_cannot_use_a_secret_or_write(self):
        self.assertIn("\npermissions:\n  contents: read\n", self.text)
        self.assertEqual(self.text.count("permissions:"), 1)
        self.assertNotIn("secrets.", self.text)
        self.assertNotIn("github.token", self.jobs["part"] + self.jobs["plan"])
        self.assertEqual(self.text.count("uses: actions/checkout@"), self.text.count("persist-credentials: false"))
        for job in self.jobs.values():                                 # what a repo wrote reaches a shell only as a variable
            for run in re.findall(r"run: (?:\|\n((?:          .*\n|\n)+)|(.+))", job):
                self.assertNotIn("${{", "".join(run))

    def test_the_copy_that_runs_in_the_toolkit_is_this_file(self):
        spec = importlib.util.spec_from_file_location("selftest", HERE / "selftest.py")
        selftest = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(selftest)
        self.assertEqual(selftest.COPY.read_text(encoding="utf-8"), selftest.flow(), "run: python3 guard/selftest.py write")

    def test_each_machine_has_an_output_and_there_are_twelve_at_most(self):
        cells = int(re.search(r"(?m)^MACHINES = (\d+)", (HERE.parent / "gate/gate.py").read_text()).group(1)) - 2
        self.assertEqual(re.findall(r"(?m)^      (c\d+): \$\{\{ steps\.cell\.outputs\.\1 \}\}$", self.jobs["part"]),
                         [f"c{i}" for i in range(1, cells + 1)])
        self.assertEqual(cells + 2, 12)


class Install(Repo):
    def test_a_repo_with_short_tests_gets_one_job_and_one_with_long_tests_three(self):
        def jobs():
            with mock.patch("builtins.print"):
                install.install(self.repo)
            self.assertEqual(self.check()[0], 0)
            return re.findall(r"(?m)^  (\w+):$", (self.repo / ".github/workflows/gate.yml").read_text(encoding="utf-8").split("\njobs:\n")[1])
        self.assertEqual(jobs(), ["gate"])                             # no gate.toml, or no number in it
        self.put(".agent/gate.toml", SPLIT.split("[split.seconds]")[0])
        self.assertEqual(jobs(), ["gate"])
        self.put(".agent/gate.toml", SPLIT)                            # measured: a split pays
        self.assertIn("CHANGED  .github/workflows/gate.yml", self.check()[1])
        self.assertEqual(jobs(), ["plan", "part", "gate"])
        self.put(".agent/gate.toml", SPLIT.replace("[split.seconds]", "[split]\non = false\n[split.seconds]"))
        self.assertEqual(jobs(), ["gate"])
        self.put(".agent/gate.toml", "[gate\n")                         # broken: the gate says so
        self.assertEqual(jobs(), ["gate"])

    def test_the_number_of_the_rule_is_the_one_of_the_gate(self):
        for name in ("SAVES", "FITS", "HELPS"):
            self.assertEqual(getattr(guard, name), getattr(install.gate, name))
        for total, longest in ((600, 299), (600, 300), (231, 130), (231, 131), (230, 100), (100, 50)):
            self.assertEqual(guard.pays(total, longest), install.gate.pays(total, longest))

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

    def test_a_theme_written_by_hand_gets_no_token_check_and_an_old_copy_goes(self):
        self.put("design/tokens.json", "{}\n")
        self.put("design/theme.css", ":root {}\n")
        with mock.patch("builtins.print"):
            install.install(self.repo)
        self.assertFalse((self.repo / "tools/tokens.mjs").exists())
        self.assertEqual(self.check()[0], 0)
        self.put("tools/check.py", "# runs node tools/tokens.mjs\n")       # a program of the repo calls it: then it is given
        with mock.patch("builtins.print"):
            install.install(self.repo)
        self.assertTrue((self.repo / "tools/tokens.mjs").is_file())
        (self.repo / "tools/check.py").unlink()
        self.assertEqual(self.check()[0], 0)                               # an installed guard stays whole
        with mock.patch("builtins.print"):
            install.install(self.repo)
        self.assertFalse((self.repo / "tools/tokens.mjs").exists())
        self.assertEqual(self.check()[0], 0)

    def test_a_repo_can_say_that_its_tokens_css_is_written_by_hand(self):
        self.put("design/tokens.json", "{}\n")
        self.put("tokens.css", "")
        self.assertEqual(self.check()[0], 1)
        with open(self.repo / ".agent/profile.toml", "a", encoding="utf-8") as fh:
            fh.write('[on_purpose]\ntokens = "a person writes tokens.css"\n')
        self.assertEqual(self.check()[0], 0)
        with mock.patch("builtins.print"):
            install.install(self.repo)
        self.assertFalse((self.repo / "tools/tokens.mjs").exists())

    def test_the_token_check_is_copied_and_locked_only_with_a_built_css(self):
        self.assertFalse((self.repo / "tools/tokens.mjs").exists())
        self.assertNotIn("tools/tokens.mjs", (self.repo / ".agent/guard.lock").read_text())
        self.put("design/tokens.json", "{}\n")
        self.put("tokens.css", "")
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
        self.put("tokens.css", "")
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


class UpdateAll(FakeGh):
    """update-all.sh on local bare repos, with a fake `gh` that writes down each call."""

    def sh(self, *args, cwd=None, **kw):
        return subprocess.run(args, cwd=cwd or self.top, env=self.env, check=True, capture_output=True, text=True, **kw).stdout.strip()

    def setUp(self):
        super().setUp()
        who = {f"GIT_{r}_{k}": v for r in ("AUTHOR", "COMMITTER") for k, v in (("NAME", "Test"), ("EMAIL", "test@example.invalid"))}
        self.env = {**self.gh(f"""case "$*" in
"api user"*) echo x ;;
*"repos/apcanario/secret-one"*private*) echo true ;;
*private*) echo false ;;
*"-X POST"*"/pulls "*) [ -f "{self.top}/no-pulls" ] && {{ echo "gh: Forbidden (HTTP 403)" >&2; exit 1; }}; echo "7 https://github.com/x/pull/7" ;;
*"/pulls?head="*) [ -f "{self.top}/open" ] && echo https://github.com/x/pull/7 ;;
*"labels/guard-change"*) exit 1 ;;
esac
exit 0"""), **who, "GUARD_URL": str(self.top / "bare")}
        self.toolkit = self.top / "toolkit"
        for part in ("guard", "gate", "board", "tokens", "drift", "release", "template"):
            shutil.copytree(HERE.parent / part, self.toolkit / part, ignore=shutil.ignore_patterns("__pycache__", "node_modules", "test-results"))
        shutil.copy(HERE.parent / "package.json", self.toolkit)
        (self.toolkit / ".gitignore").write_text("__pycache__/\n")
        self.publish(self.toolkit, "toolkit")
        self.tag = "v" + install.version()

    def publish(self, folder, name):
        bare = self.top / "bare" / f"{name}.git"
        self.sh("git", "init", "-q", "-b", "main", str(folder))
        self.sh("git", "add", "-A", cwd=folder)
        self.sh("git", "commit", "-q", "-m", "x", cwd=folder)
        self.sh("git", "clone", "-q", "--bare", str(folder), str(bare))
        self.sh("git", "remote", "add", "origin", str(bare), cwd=folder)

    def repo(self, name, old=True, **files):
        folder = self.top / name
        (folder / "docs").mkdir(parents=True)
        (folder / "backlog").mkdir()
        (folder / "backlog/01-first.md").write_text(ITEM)
        (folder / "docs/CHANGELOG.md").write_text("# Changelog\n\n## [Unreleased]\n\n## 1.0.0 - 2026-01-01\n")
        (folder / ".agent").mkdir()
        (folder / ".agent/profile.toml").write_text('[commands]\ncheck = "true"\n')
        self.sh("git", "init", "-q", str(folder))
        self.sh(sys.executable, str(HERE / "install.py"), str(folder))
        if old:                                               # an older guard: one file differs, and its lock says so
            path = folder / "scripts/guard/docs-check.sh"
            path.write_text(path.read_text() + "# old\n")
            lock = json.loads((folder / ".agent/guard.lock").read_text())
            lock["files"]["scripts/guard/docs-check.sh"] = guard.digest(path.read_bytes())
            (folder / ".agent/guard.lock").write_text(json.dumps(lock))
        for path, text in files.items():
            (folder / path).parent.mkdir(parents=True, exist_ok=True)
            (folder / path).write_text(text)
        shutil.rmtree(folder / ".git")
        self.publish(folder, name)

    def run_it(self, *args):
        self.log.write_text("")
        got = subprocess.run(["sh", str(self.toolkit / "guard/update-all.sh"), *args], env=self.env, capture_output=True, text=True)
        self.assertEqual(got.stderr, "")
        return got.returncode, got.stdout

    def refs(self, name):
        return self.sh("git", "for-each-ref", "--format=%(refname)", cwd=self.top / "bare" / f"{name}.git").split()

    def test_one_line_for_each_repo_and_it_goes_on_after_a_failure(self):
        self.repo("behind")
        self.repo("current", old=False)
        code, out = self.run_it("nope", "behind", "current")
        lines = out.splitlines()
        self.assertEqual(code, 1, out)
        self.assertRegex(lines[0], rf"^toolkit: DONE\. Tag {re.escape(self.tag)} on [0-9a-f]{{40}}\.$")
        self.assertIn("nope: FAILED. git clone:", lines[1])
        self.assertIn("behind: DONE. https://github.com/x/pull/7", lines[2])
        self.assertEqual(lines[3:], [f"current: ALREADY. It has the guard of toolkit {self.tag}."])
        self.assertIn(f"refs/tags/{self.tag}", self.refs("toolkit"))
        branch = f"refs/heads/guard/{self.tag}"
        self.assertEqual(self.refs("behind"), [branch, "refs/heads/main"])
        bare = self.top / "bare/behind.git"
        self.assertEqual(self.sh("git", "diff", "--name-only", "main", branch, cwd=bare).split(),
                         [".agent/guard.lock", "scripts/guard/docs-check.sh"])
        calls = self.log.read_text()
        self.assertIn("issues/7/labels -f labels[]=guard-change", calls)
        self.assertIn("behind/labels -f name=guard-change", calls)                       # made when it is missing
        (self.top / "open").write_text("")
        code, out = self.run_it("behind")                                                  # again: nothing new
        self.assertEqual((code, out.splitlines()[1]), (0, "behind: ALREADY. It waits for the merge: https://github.com/x/pull/7"))
        self.assertNotIn("POST", self.log.read_text())

    def test_a_refused_pull_request_is_said_and_the_next_run_makes_only_that(self):
        self.repo("behind")
        (self.top / "no-pulls").write_text("")
        code, out = self.run_it("behind")
        self.assertEqual(code, 1)
        self.assertIn("behind: FAILED. The branch", out)
        self.assertIn("gh: Forbidden (HTTP 403)", out)
        (self.top / "no-pulls").unlink()
        self.assertIn("behind: DONE. https://github.com/x/pull/7", self.run_it("behind")[1])

    def test_a_changelog_line_only_where_the_docs_check_asks(self):
        self.repo("asks", **{"design/tokens.json": "{}\n", "tokens.css": ""})                # it gets tools/tokens.mjs
        self.repo("theme", **{"design/tokens.json": "{}\n", "tokens.css": ""})
        bare = self.top / "bare"
        self.assertEqual(self.run_it("asks")[0], 0)
        self.assertNotIn("CHANGELOG", self.sh("git", "diff", "--name-only", "main", f"guard/{self.tag}", cwd=bare / "asks.git"))
        work = self.top / "theme"                             # the copy is there and the CSS goes: a file that is source is deleted
        self.sh(sys.executable, str(HERE / "install.py"), str(work))
        (work / "tokens.css").unlink()
        self.sh("git", "add", "-A", cwd=work)
        self.sh("git", "commit", "-q", "-m", "by hand now", cwd=work)
        self.sh("git", "push", "-q", "origin", "main", cwd=work)
        path = work / "scripts/guard/verify.sh"
        path.write_text(path.read_text() + "# old\n")
        self.sh("git", "commit", "-qam", "older", cwd=work)
        self.sh("git", "push", "-q", "origin", "main", cwd=work)
        code, out = self.run_it("theme")
        self.assertEqual(code, 0, out)
        log = self.sh("git", "show", f"guard/{self.tag}:docs/CHANGELOG.md", cwd=bare / "theme.git")
        self.assertIn(f"## [Unreleased]\n\n### Changed\n- Guard of toolkit {self.tag}.", log)

    def test_dry_run_shows_each_write_and_makes_none(self):
        self.repo("behind")
        code, out = self.run_it("--dry-run", "behind")
        self.assertEqual(code, 0, out)
        for text in (f":refs/tags/{self.tag}", f"would run: git push -q origin HEAD:refs/heads/guard/{self.tag}",
                     "would run: gh api -X POST repos/apcanario/behind/pulls", "behind: DRY RUN. Nothing was changed."):
            self.assertIn(text, out)
        self.assertNotIn("POST", self.log.read_text())
        self.assertEqual((self.refs("behind"), self.refs("toolkit")), (["refs/heads/main"], ["refs/heads/main"]))

    def test_no_tag_from_a_folder_that_is_not_main(self):
        (self.toolkit / "own.txt").write_text("x")
        code, out = self.run_it("behind")
        self.assertEqual(code, 1)
        self.assertIn("toolkit: STOP. this folder has changes that are not committed", out)
        self.sh("git", "add", "-A", cwd=self.toolkit)
        self.sh("git", "commit", "-q", "-m", "not pushed", cwd=self.toolkit)
        self.assertIn("this folder is not main as it is on GitHub", self.run_it("behind")[1])
        self.assertEqual(self.refs("toolkit"), ["refs/heads/main"])

    def test_a_check_that_fails_stops_before_the_push(self):
        self.repo("red", **{".github/workflows/other.yml": "on: push\njobs:\n  gate:\n    runs-on: x\n"})
        code, out = self.run_it("red")
        self.assertEqual(code, 1)
        self.assertIn("red: FAILED. verify.sh, nothing was pushed: FAIL files:", out)
        self.assertEqual(self.refs("red"), ["refs/heads/main"])
        gate = '[gate]\ndocs = []\nforce = [".agent/**"]\n[unit]\nfull = "python3 check.py"\n'
        check = "print('one line first')\nraise ValueError('chats/invented person.txt')\n"
        self.repo("reason", **{".agent/gate.toml": gate, "check.py": check})
        out = self.run_it("reason")[1]
        self.assertIn("FAIL gate: failed: unit | ValueError: chats/invented", out)
        self.repo("private", **{".agent/gate.toml": gate, "check.py": check, ".agent/profile.toml": '[paths]\ndata = ["chats/"]\n'})
        out = self.run_it("private")[1]
        self.assertIn("private: FAILED. verify.sh, nothing was pushed: FAIL gate: failed: unit (the reason is not shown: paths.data)", out)
        self.assertNotIn("invented", out)

    def test_a_python_with_another_name_is_enough(self):
        self.repo("behind", **{".agent/gate.toml": '[gate]\ndocs = []\nforce = [".agent/**"]\n[unit]\nfull = "python3 check.py"\n',
                               "check.py": "print('ran')\n"})
        few = self.top / "few"                                # every program that the run needs, and python3 is a dead alias
        few.mkdir()
        for name in ("sh", "git", "awk", "sed", "grep", "tr", "cut", "tail", "head", "sort", "mktemp", "rm", "mkdir", "chmod", "cat", "dirname", "basename"):
            (few / name).symlink_to(shutil.which(name, path="/usr/bin:/bin") or shutil.which(name))
        (few / "py").write_text(f'#!/bin/sh\nexec "{sys.executable}" "$@"\n')
        (few / "python3").write_text("#!/bin/sh\nexit 49\n")
        shutil.copy(self.top / "gh", few / "gh")
        for name in ("py", "python3"):
            (few / name).chmod(0o755)
        self.env["PATH"] = str(few)
        code, out = self.run_it("behind")
        self.assertEqual(code, 0, out)
        self.assertIn("behind: DONE.", out)
        self.assertNotIn("the tests", out)

    def test_a_tag_at_another_commit_stops_and_an_annotated_one_is_peeled(self):
        bare = self.top / "bare/toolkit.git"
        self.sh("git", "tag", "-a", "-m", "x", self.tag, "main", cwd=bare)
        self.assertIn(f"toolkit: ALREADY. The tag {self.tag} is there.", self.run_it("nope")[1])
        (self.toolkit / "more.txt").write_text("x")
        self.sh("git", "add", "-A", cwd=self.toolkit)
        self.sh("git", "commit", "-q", "-m", "later", cwd=self.toolkit)
        self.sh("git", "push", "-q", "origin", "main", cwd=self.toolkit)
        code, out = self.run_it("nope")
        self.assertEqual((code, len(out.splitlines())), (1, 1))
        self.assertIn(f"toolkit: STOP. The tag {self.tag} is at ", out)
        self.assertIn(f"toolkit: NOTE. main is not at the tag {self.tag}.", self.run_it("--rules", "secret-one")[1])

    def test_no_network_is_not_a_missing_login(self):
        for said, words in (("error connecting to api.github.com", "GitHub does not answer (no network?): error connecting"),
                            ("To get started with GitHub CLI, please run:  gh auth login", "gh is not logged in"),
                            ("gh: Bad credentials (HTTP 401)", "gh is not logged in")):
            self.gh(f'echo "{said}" >&2; exit 1')
            code, out = self.run_it("behind")
            self.assertEqual(code, 2)
            self.assertIn(words, out)

    def test_line_ends_of_git_for_windows_make_no_noise(self):
        config = self.top / "gitconfig"
        config.write_text("[core]\n\tautocrlf = true\n\tsafecrlf = warn\n")
        self.repo("behind", **{"notes.txt": "one\r\ntwo\r\n"})
        self.env["GIT_CONFIG_GLOBAL"] = str(config)
        code, out = self.run_it("behind")
        self.assertIn("behind: DONE.", out)
        self.assertEqual(self.sh("git", "diff", "--name-only", "main", f"guard/{self.tag}", cwd=self.top / "bare/behind.git").split(),
                         [".agent/guard.lock", "scripts/guard/docs-check.sh"])

    def test_an_old_branch_is_made_again_without_force_only_when_no_pull_request_is_open(self):
        self.repo("behind")
        bare, branch = self.top / "bare/behind.git", f"guard/{self.tag}"
        old = self.sh("git", "commit-tree", "main^{tree}", "-p", "main", "-m", "an earlier run", cwd=bare)
        self.sh("git", "update-ref", f"refs/heads/{branch}", old, cwd=bare)
        (self.top / "open").write_text("")
        code, out = self.run_it("behind")
        self.assertEqual(code, 1)
        self.assertIn("has other guard files than this toolkit. Close it, then run this again.", out)
        self.assertEqual(self.sh("git", "rev-parse", branch, cwd=bare), old)
        (self.top / "open").unlink()
        self.sh("git", "config", "receive.denyNonFastForwards", "true", cwd=bare)
        code, out = self.run_it("behind")
        self.assertIn("behind: DONE.", out)
        self.assertEqual(self.sh("git", "rev-list", "--parents", "-1", branch, cwd=bare).split()[1:],
                         [old, self.sh("git", "rev-parse", "main", cwd=bare)])
        self.assertIn("scripts/guard/docs-check.sh", self.sh("git", "diff", "--name-only", "main", branch, cwd=bare))

    def test_the_paste_of_the_readme_works_from_any_folder(self):
        self.repo("behind")
        line = next(l for l in (HERE / "README.md").read_text(encoding="utf-8").splitlines() if l.startswith("d=~/toolkit-guard"))
        line = line.replace("https://github.com/apcanario/toolkit", str(self.top / "bare/toolkit.git")).replace("<repo> <repo> ...", "--dry-run behind")
        home = self.top / "a home"
        home.mkdir()
        for _ in range(2):                                    # no clone yet, then a clone that is there
            got = subprocess.run(["bash", "-c", line], cwd=home, env={**self.env, "HOME": str(home)}, capture_output=True, text=True)
            self.assertEqual((got.returncode, got.stderr), (0, ""), got.stdout)
            self.assertIn("behind: DRY RUN.", got.stdout)
            self.assertNotIn("STOP", got.stdout)

    def test_rules_skip_a_private_repo_and_set_no_ruleset_where_a_workflow_pushes(self):
        flow = "on: push\njobs:\n  site:\n    steps:\n      - run: |\n          if git pull && git push --quiet origin HEAD:main; then exit 0; fi\n"
        self.repo("snapshots", old=False, **{".github/workflows/site.yml": flow})
        self.repo("late")
        self.repo("plain", old=False, **{".github/workflows/site.yml": "on: push\n# git push is not used\njobs: {}\n"})
        script = self.toolkit / "guard/ruleset.sh"
        script.write_text('echo "ruleset $*"\nfor r in "$@"; do :; done\n[ "$r" = broken ] && { echo "$r: STOP. x"; exit 1; }\n'
                          'echo "$r: DONE. guard runs (proved), and so on"\n')
        self.repo("broken", old=False)
        self.sh("git", "commit", "-qam", "fake", cwd=self.toolkit)
        self.sh("git", "push", "-q", "origin", "main", cwd=self.toolkit)
        code, out = self.run_it("--rules", "secret-one", "snapshots", "plain", "broken")
        self.assertEqual(code, 1, out)
        self.assertEqual(out.splitlines()[1:], [
            "secret-one: SKIPPED. It is private: rulesets need a paid plan.",
            "snapshots: NOTE. Its workflow site.yml pushes to the repo, and a ruleset would stop a push to main. It gets all but the ruleset.",
            "ruleset --apply --no-ruleset snapshots", "snapshots: DONE. guard runs (proved), and so on",
            "ruleset --apply plain", "plain: DONE. guard runs (proved), and so on",
            "ruleset --apply broken", "broken: STOP. x",
            "SUMMARY",
            "  secret-one: guard not proved to start (private, skipped)",
            "  snapshots: guard proved to start, no ruleset on main (site.yml pushes)",
            "  plain: guard proved to start, ruleset on main",
            "  broken: guard NOT proved to start, or a step failed: see its line above"])
        code, out = self.run_it("--rules", "late")
        self.assertEqual((code, out.splitlines()[1:]), (1, [
            f"late: REFUSED. main does not have the guard of toolkit {self.tag}. Merge the guard pull request first.",
            "SUMMARY", "  late: guard NOT proved to start (its pull request is not merged)"]))
        self.assertIn("ruleset plain", self.run_it("--dry-run", "--rules", "plain")[1])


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

    def test_without_the_ruleset_the_guard_is_still_switched_on_and_proved(self):
        code, out = self.run_script("--apply", "--no-ruleset", "ram")
        self.assertEqual(code, 0, out)
        self.assertIn("ram: DONE. guard runs (proved), ruleset 'guard-main' NOT set, because a workflow of this repo pushes to main", out)
        self.assertEqual((self.db["rulesets"], len(self.db["policies"]), self.db["label"], self.db["branch"]), ([], 1, True, False))
        self.assertIn(("PATCH", ""), self.writes())                     # secret scanning
        self.assertNotIn(("POST", "rulesets"), self.writes())
        self.assertNotIn("POST repos/apcanario/ram/rulesets", self.run_script("--no-ruleset", "ram")[1])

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
