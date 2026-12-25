"""Tests for gate.py plan (and the ledger skip of run) on fixture git repos. Run: python3 -m unittest (in gate/)."""
import json
import os
import subprocess
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gate  # noqa: E402

CONFIG = """
[gate]
docs = ["**/*.md", "docs/**"]
force = ["package.json", "vite.config.*", "tests/helpers.ts"]
source = ["src/**", "tests/**/*.test.ts"]
shared = ["index.html"]

[unit]
typecheck = "TYPECHECK"
related = "RELATED --run"
full = "FULL"
slow = ["tests/big.test.ts"]

[unit.map]
"docs/data.md" = ["tests/data.test.ts"]

[smoke]
build = "BUILD"
command = "SMOKE"
parts_env = "PARTS"
parts = ["core", "logo", "app", "flaky"]
default = ["core"]
default_for = ["src/**", "index.html"]

[smoke.map]
"src/logo.ts" = ["logo"]
"src/app/**" = ["app"]
"src/flaky.ts" = ["flaky"]
"src/notes.txt" = []

[seed]
small = { N = "20" }

[quarantine]
parts = ["flaky"]
tests = ["tests/slow.test.ts"]
"""

FILES = {
    "README.md": "readme\n",
    "docs/guide.md": "guide\n",
    "docs/data.md": "data read by a test\n",
    "package.json": "{}\n",
    "index.html": "<html></html>\n",
    "src/engine.ts": "export const a = 1;\n",
    "src/logo.ts": "export const logo = 1;\n",
    "src/app/App.tsx": "export const App = 1;\n",
    "src/flaky.ts": "export const f = 1;\n",
    "src/notes.txt": "notes\n",
    "tests/engine.test.ts": "test\n",
    "tests/helpers.ts": "helper\n",
}


def sh(repo, *args):
    subprocess.run(["git", "-C", repo, *args], check=True, capture_output=True)


class FixtureRepo:
    def __init__(self, config=CONFIG):
        self.tmp = tempfile.TemporaryDirectory()
        self.path = self.tmp.name
        sh(self.path, "init", "-q")
        sh(self.path, "config", "user.email", "gate@test")
        sh(self.path, "config", "user.name", "gate")
        os.makedirs(os.path.join(self.path, ".agent"))
        self.write(".agent/gate.toml", config)
        for f, text in FILES.items():
            self.write(f, text)
        self.write(".gitignore", ".gate/\n")
        sh(self.path, "add", "-A")
        sh(self.path, "commit", "-q", "-m", "base")
        sh(self.path, "tag", "base")

    def write(self, rel, text):
        path = os.path.join(self.path, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w") as fh:
            fh.write(text)

    def change(self, *rels, commit=True):
        for rel in rels:
            self.write(rel, "changed " + rel + "\n")
        if commit:
            sh(self.path, "add", "-A")
            sh(self.path, "commit", "-q", "-m", "change")

    def plan(self, **kw):
        cfg = gate.load_config(os.path.join(self.path, ".agent", "gate.toml"))
        return gate.make_plan(cfg, gate.changed_files(self.path, "base"), **kw)

    def close(self):
        self.tmp.cleanup()


class PlanTest(unittest.TestCase):
    def setUp(self):
        self.repo = FixtureRepo()

    def tearDown(self):
        self.repo.close()

    def test_docs_only_runs_nothing(self):
        self.repo.change("README.md", "docs/guide.md")
        p = self.repo.plan()
        self.assertEqual(p["kind"], "nothing")
        self.assertEqual(p["changed"], ["README.md", "docs/guide.md"])
        self.assertIsNone(p["unit"])
        self.assertEqual(p["parts"], [])

    def test_a_file_only_in_shared_plans_nothing_and_says_so(self):
        repo = FixtureRepo(CONFIG.replace('shared = ["index.html"]', 'shared = ["index.html", "styles.css"]'))
        self.addCleanup(repo.close)
        repo.change("styles.css")
        p = repo.plan()
        self.assertEqual((p["kind"], p["shared_only"]), ("nothing", ["styles.css"]))
        got = subprocess.run([sys.executable, os.path.join(HERE, "gate.py"), "run", "--base", "base", "--repo", repo.path],
                             capture_output=True, text=True)
        self.assertIn("gate: note: only in gate.shared, so NOTHING ran: styles.css", got.stderr)

    def test_no_change_runs_nothing(self):
        self.assertEqual(self.repo.plan()["kind"], "nothing")

    def test_one_source_file_runs_related_tests_and_its_part(self):
        self.repo.change("src/logo.ts")
        p = self.repo.plan()
        self.assertEqual(p["kind"], "related")
        self.assertEqual(p["unit"], "RELATED --run src/logo.ts --exclude tests/big.test.ts --exclude tests/slow.test.ts")
        self.assertEqual(p["typecheck"], "TYPECHECK")
        self.assertEqual(p["parts"], ["logo"])
        self.assertEqual(p["seed"], {"GATE_TIER": "small", "N": "20"})
        self.assertEqual(p["build"], "BUILD")

    def test_unmapped_source_file_runs_the_default_part(self):
        self.repo.change("src/engine.ts")
        p = self.repo.plan()
        self.assertEqual(p["parts"], ["core"])
        self.assertEqual(p["reasons"], {"core": ["src/engine.ts"]})

    def test_empty_map_entry_runs_no_part(self):
        self.repo.change("src/notes.txt")
        p = self.repo.plan()
        self.assertEqual(p["parts"], [])
        self.assertEqual(p["kind"], "related")  # still a source file: typecheck and related tests

    def test_test_file_runs_unit_only(self):
        self.repo.change("tests/engine.test.ts")
        p = self.repo.plan()
        self.assertEqual(p["parts"], [])
        self.assertIn("tests/engine.test.ts", p["unit"])

    def test_force_file_runs_full_suite_and_every_part(self):
        self.repo.change("package.json")
        p = self.repo.plan()
        self.assertEqual(p["kind"], "force")
        self.assertEqual(p["unit"], "FULL --exclude tests/big.test.ts --exclude tests/slow.test.ts")
        self.assertEqual(p["parts"], ["core", "logo", "app"])
        self.assertEqual(p["quarantined"], ["flaky"])
        self.assertEqual(p["seed"], {"GATE_TIER": "small", "N": "20"})

    def test_unlisted_file_runs_full_unit_and_the_default_parts(self):
        self.repo.write("android/build.gradle", "x")
        p = self.repo.plan()
        self.assertEqual((p["kind"], p["unlisted"]), ("unlisted", ["android/build.gradle"]))
        self.assertTrue(p["unit"].startswith("FULL"))
        self.assertEqual((p["typecheck"], p["parts"]), ("TYPECHECK", ["core"]))
        self.repo.write("src/logo.ts", "changed")            # a listed file keeps its own part
        self.assertEqual(self.repo.plan()["parts"], ["core", "logo"])
        self.repo.write("package.json", "{}")                 # force wins: every part
        self.assertEqual(self.repo.plan()["kind"], "force")

    def test_unlisted_file_without_default_parts_runs_every_part(self):
        path = os.path.join(self.repo.path, ".agent", "gate.toml")
        with open(path) as fh:
            text = fh.read()
        with open(path, "w") as fh:
            fh.write(text.replace('default = ["core"]', "default = []"))
        self.repo.write("media.toml", "x")
        self.assertEqual(self.repo.plan()["parts"], ["core", "logo", "app"])        # flaky is in quarantine

    def test_force_glob_with_star(self):
        self.repo.change("vite.config.ts")
        self.assertEqual(self.repo.plan()["kind"], "force")

    def test_test_helper_forces(self):
        self.repo.change("tests/helpers.ts")
        self.assertEqual(self.repo.plan()["kind"], "force")

    def test_quarantined_part_is_left_out(self):
        self.repo.change("src/flaky.ts")
        p = self.repo.plan()
        self.assertEqual(p["parts"], [])
        self.assertEqual(p["quarantined"], ["flaky"])
        self.assertIsNone(p["build"])

    def test_doc_read_by_a_test_is_not_docs_only(self):
        self.repo.change("docs/data.md")
        p = self.repo.plan()
        self.assertEqual(p["kind"], "related")
        self.assertIn("tests/data.test.ts", p["unit"])
        self.assertEqual(p["parts"], [])

    def test_uncommitted_and_untracked_changes_count(self):
        self.repo.change("src/app/App.tsx", commit=False)
        self.repo.write("src/app/New.tsx", "new\n")
        p = self.repo.plan()
        self.assertEqual(p["changed"], ["src/app/App.tsx", "src/app/New.tsx"])
        self.assertEqual(p["parts"], ["app"])

    def test_full_runs_everything_at_the_full_tier(self):
        p = self.repo.plan(full=True)
        self.assertEqual(p["kind"], "full")
        self.assertEqual(p["unit"], "FULL")  # the full run keeps quarantined tests and parts
        self.assertEqual(p["parts"], ["core", "logo", "app", "flaky"])
        self.assertEqual(p["quarantined"], [])
        self.assertEqual(p["seed"], {"GATE_TIER": "full"})

    def test_full_one_part(self):
        p = self.repo.plan(full=True, only_part="logo")
        self.assertEqual(p["parts"], ["logo"])
        self.assertIsNone(p["unit"])

    def test_plan_command_prints_json(self):
        self.repo.change("src/logo.ts")
        out = subprocess.run([sys.executable, os.path.join(HERE, "gate.py"), "plan", "--base", "base", "--repo", self.repo.path],
                             check=True, capture_output=True, text=True).stdout
        self.assertEqual(json.loads(out)["parts"], ["logo"])

    def test_unknown_part_in_config_is_refused(self):
        self.repo.write(".agent/gate.toml", CONFIG.replace('"src/logo.ts" = ["logo"]', '"src/logo.ts" = ["nope"]'))
        with self.assertRaises(SystemExit):
            gate.load_config(os.path.join(self.repo.path, ".agent", "gate.toml"))


class RefusedOrRun(unittest.TestCase):
    """A config that would run nothing, or something else than it says (v0.27.0)."""

    def load(self, *swaps):
        text = CONFIG
        for old, new in swaps:
            self.assertIn(old, text)
            text = text.replace(old, new)
        self.repo = FixtureRepo(text)
        self.addCleanup(self.repo.close)
        return gate.load_config(os.path.join(self.repo.path, ".agent", "gate.toml"))

    def test_a_unit_map_without_unit_related_is_refused(self):
        with self.assertRaises(SystemExit) as stop:
            self.load(('related = "RELATED --run"\n', ""))
        self.assertIn("unit.map has no effect without unit.related", str(stop.exception))
        self.load(('related = "RELATED --run"\n', ""), ('"docs/data.md" = ["tests/data.test.ts"]\n', ""))      # an empty map is fine

    def test_a_runner_that_cannot_leave_a_test_out_is_refused(self):
        for cmd, name in (("node --test tests/", "node --test"), ("python3 -m pytest -q", "pytest")):
            with self.assertRaises(SystemExit) as stop:
                self.load(('full = "FULL"', f'full = "{cmd}"'))
            self.assertIn(f"`{name}` has no `--exclude`", str(stop.exception))
            self.load(('full = "FULL"', f'full = "{cmd}"'), ('slow = ["tests/big.test.ts"]', "slow = []"),
                      ('tests = ["tests/slow.test.ts"]', "tests = []"))

    def test_unittest_leaves_out_a_quarantined_file(self):
        py = sys.executable.replace("\\", "/")
        bad = "import unittest\nraise SystemExit('imported')\n"
        good = "import unittest\nclass T(unittest.TestCase):\n    def test_a(self):\n        print('good ran')\n"
        for args in ("discover -s tests", "tests/test_good.py tests/test_bad.py"):
            with self.subTest(args):
                cfg = self.load(('full = "FULL"', f'full = "{py} -m unittest {args}"'), ('slow = ["tests/big.test.ts"]', "slow = []"),
                                ('tests = ["tests/slow.test.ts"]', 'tests = ["tests/test_bad.py"]'))
                body = bad if "discover" in args else "import unittest\nclass B(unittest.TestCase):\n    def test_b(self):\n        self.fail('ran')\n"
                self.repo.write("tests/test_bad.py", body)
                self.repo.write("tests/test_good.py", good)
                plan = gate.make_plan(cfg, ["package.json"])
                got = subprocess.run(gate.argv_of(plan["unit"]), cwd=self.repo.path, capture_output=True, text=True)
                self.assertEqual(got.returncode, 0, got.stdout + got.stderr)
                self.assertIn("good ran", got.stdout)
                self.assertIn("left out: tests/test_bad.py", got.stderr)
                full = gate.make_plan(cfg, [], full=True)["unit"]                  # the full run still has it
                self.assertNotEqual(subprocess.run(gate.argv_of(full), cwd=self.repo.path, capture_output=True).returncode, 0)

    def test_a_part_of_the_full_run_only(self):
        cfg = self.load(('default = ["core"]', 'default = ["core"]\nfull_only = ["app"]'))
        plan = gate.make_plan(cfg, ["package.json"])
        self.assertEqual((plan["parts"], plan["full_only"]), (["core", "logo"], ["app"]))
        self.assertIn("app", gate.make_plan(cfg, [], full=True)["parts"])
        with self.assertRaises(SystemExit):
            self.load(('default = ["core"]', 'full_only = ["nope"]'))
        every = ('default = ["core"]', 'full_only = ["core", "logo", "app", "flaky"]')
        self.load(every)                                       # unit.full is left
        with self.assertRaises(SystemExit) as stop:
            self.load(every, ('full = "FULL"\n', ""))
        self.assertIn("smoke.full_only names every part and there is no unit.full", str(stop.exception))


class NoProgram(unittest.TestCase):
    def test_a_program_that_is_not_there_is_a_failed_step_with_a_name(self):
        repo = FixtureRepo()
        self.addCleanup(repo.close)
        repo.write("android/new.gradle", "x")
        repo.write(".agent/gate.toml", CONFIG.replace('typecheck = "TYPECHECK"', 'typecheck = "no-such-checker --noEmit"'))
        got = subprocess.run([sys.executable, os.path.join(HERE, "gate.py"), "run", "--base", "base", "--repo", repo.path],
                             capture_output=True, text=True)
        self.assertEqual(got.returncode, 1)
        self.assertIn("gate: command not found: no-such-checker", got.stdout)
        self.assertNotIn("Traceback", got.stderr)
        self.assertIn('"passed": false', got.stdout)


class DataFolders(unittest.TestCase):
    """`paths.data` of the profile: such files are docs, and no output names one."""

    def test_no_name_is_printed_and_a_mapped_folder_still_runs_its_part(self):
        repo = FixtureRepo(CONFIG.replace('"src/notes.txt" = []', '"src/notes.txt" = []\n"chats/**" = ["logo"]'))
        self.addCleanup(repo.close)
        repo.write(".agent/profile.toml", '[paths]\ndata = ["chats/", "search"]\n')
        sh(repo.path, "add", "-A")
        sh(repo.path, "commit", "-q", "-m", "profile")
        sh(repo.path, "tag", "-f", "base")
        repo.change("chats/invented name.txt", "chats/invent\u00e9d \"two\".txt", "search/invented.json", "docs/guide.md")

        def call(*args):
            got = subprocess.run([sys.executable, os.path.join(HERE, "gate.py"), *args, "--base", "base", "--repo", repo.path],
                                 capture_output=True, text=True)
            self.assertNotIn("invent", got.stdout + got.stderr)
            return got
        plan = json.loads(call("plan").stdout)
        self.assertIn("(3 in the data folders)", plan["changed"])
        self.assertEqual((plan["parts"], plan["reasons"]), (["logo"], {"logo": ["a file in a data folder"]}))
        repo.write(".agent/gate.toml", CONFIG)                          # not mapped: docs, so nothing runs for them
        sh(repo.path, "add", "-A")
        sh(repo.path, "commit", "-q", "-m", "config")
        sh(repo.path, "tag", "-f", "base")
        repo.change("chats/invented name.txt.2", "search/invented3")
        self.assertEqual(json.loads(call("plan").stdout)["kind"], "nothing")

    def test_a_folder_that_cannot_be_read_as_one_is_refused(self):
        repo = FixtureRepo()
        self.addCleanup(repo.close)
        for bad in (".", "chats/*"):
            repo.write(".agent/profile.toml", f'[paths]\ndata = ["{bad}"]\n')
            with self.assertRaises(SystemExit):
                gate.data_folders(repo.path)


class GlobTest(unittest.TestCase):
    def test_globs(self):
        self.assertTrue(gate.matches("README.md", ["**/*.md"]))
        self.assertTrue(gate.matches("a/b/c.md", ["**/*.md"]))
        self.assertTrue(gate.matches("docs/x/y.txt", ["docs/**"]))
        self.assertFalse(gate.matches("src/a.ts", ["*.ts"]))
        self.assertTrue(gate.matches("src/engine/parts/x/tiles.ts", ["src/engine/parts/**/tiles.ts"]))
        self.assertTrue(gate.matches("src/engine/parts/tiles.ts", ["src/engine/parts/**/tiles.ts"]))
        self.assertTrue(gate.matches("vite.config.ts", ["vite.config.*"]))
        self.assertFalse(gate.matches("src/vite.config.ts", ["vite.config.*"]))


PASS = [sys.executable, "-c", "import sys; sys.exit(0)"]
FAIL = [sys.executable, "-c", "import sys; sys.exit(1)"]


class RunTest(unittest.TestCase):
    """The ledger: a part green on its fingerprint is skipped; a change to its files reruns it; a failure is rerun."""

    def setUp(self):
        self.repo = FixtureRepo()
        self.cfg = gate.load_config(os.path.join(self.repo.path, ".agent", "gate.toml"))
        self.calls = []
        self.result = "pass"
        self._execute = gate.execute
        self.envs = {}
        gate.execute = lambda repo, cmd, env, timeout: (self.calls.append((cmd, env.get("PARTS"))) or self.envs.setdefault(env.get("PARTS") or cmd, env) or True) and (self.result, 0.1)

    def tearDown(self):
        gate.execute = self._execute
        self.repo.close()

    def go(self, fresh=False):
        plan = gate.make_plan(self.cfg, gate.changed_files(self.repo.path, "base"))
        return gate.run(self.repo.path, self.cfg, plan, fresh)

    def test_green_part_is_skipped_and_rerun_after_a_change(self):
        self.repo.change("src/logo.ts")
        r = self.go()
        self.assertTrue(r["passed"])
        self.assertEqual([c[1] for c in self.calls if c[1]], ["logo"])
        with open(os.path.join(self.repo.path, ".gate", "ledger.json")) as fh:
            ledger = json.load(fh)
        self.assertEqual(set(ledger), {"typecheck", "unit", "logo"})
        self.assertEqual(ledger["logo"]["result"], "pass")
        self.calls.clear()
        r = self.go()
        self.assertEqual(self.calls, [])
        self.assertTrue(all(s["result"].startswith("skipped") for s in r["steps"]))
        self.repo.change("src/logo.ts", commit=False)
        self.repo.write("src/logo.ts", "again\n")
        self.calls.clear()
        self.go()
        self.assertIn(("SMOKE", "logo"), self.calls)
        self.assertEqual(self.calls[0][0], "TYPECHECK")

    def test_a_change_to_an_unlisted_file_reruns_the_steps(self):
        self.repo.write("android/build.gradle", "one")
        self.go()
        self.calls.clear()
        self.go()
        self.assertEqual(self.calls, [])
        self.repo.write("android/build.gradle", "two")
        self.go()
        self.assertIn(("SMOKE", "core"), self.calls)
        self.assertEqual(self.calls[0][0], "TYPECHECK")

    def test_every_test_step_runs_at_the_small_tier(self):
        self.repo.change("src/logo.ts")
        self.go()
        self.assertEqual(self.envs["logo"]["GATE_TIER"], "small")
        unit_cmd = next(c for c, _p in self.calls if c.startswith("RELATED"))
        self.assertEqual(self.envs[unit_cmd], {"GATE_TIER": "small"})

    def test_failed_part_is_not_skipped(self):
        self.repo.change("src/logo.ts")
        self.result = "fail"
        r = self.go()
        self.assertFalse(r["passed"])
        self.result = "pass"
        self.calls.clear()
        self.assertTrue(self.go()["passed"])
        self.assertIn(("SMOKE", "logo"), self.calls)

    def test_fresh_ignores_the_ledger(self):
        self.repo.change("src/logo.ts")
        self.go()
        self.calls.clear()
        self.go(fresh=True)
        self.assertIn(("SMOKE", "logo"), self.calls)


SPLIT = CONFIG.replace("RELATED --run", "npx vitest related --run").replace('full = "FULL"', 'full = "npx vitest run"\nshards = 3\nshard = "--shard={n}/{of}"\nlist = "LIST"') \
    .replace("[seed]", "[split.seconds]\nunit = 300\ncore = 100\nlogo = 90\napp = 140\ntypecheck = 5\n\n[seed]")


class SplitTest(unittest.TestCase):
    """The plan over machines: every step once, 12 machines at most, and only when it pays."""

    def cfg(self, text=SPLIT):
        with tempfile.NamedTemporaryFile("w", suffix=".toml", delete=False) as fh:
            fh.write(text)
        self.addCleanup(os.unlink, fh.name)
        return gate.load_config(fh.name)

    def split(self, changed, text=SPLIT, public=True):
        cfg = self.cfg(text)
        return gate.split(cfg, gate.make_plan(cfg, changed), public)

    def test_each_step_is_on_one_machine_and_the_unit_tests_on_three(self):
        got = self.split(["package.json"])
        self.assertTrue(got["split"], got)
        steps = [s for c in got["cells"] for s in c["steps"]]
        self.assertEqual(sorted(steps), ["app", "core", "logo", "typecheck", "unit-1-of-3", "unit-2-of-3", "unit-3-of-3"])
        self.assertEqual([c["n"] for c in got["cells"]], list(range(1, len(got["cells"]) + 1)))

    def test_a_short_change_and_a_docs_change_stay_on_one_machine(self):
        self.assertFalse(self.split(["src/logo.ts"], SPLIT.replace("unit = 300", "unit = 130"))["split"])      # 225 s: one machine meets the limit
        self.assertTrue(self.split(["src/logo.ts"])["split"])                # 395 s, and 100 s at best
        self.assertEqual(self.split(["README.md"])["cells"], [])
        self.assertFalse(self.split(["README.md"])["split"])

    def test_the_rule_that_a_split_must_pay(self):
        """It saves more than 300 s, or one machine cannot meet the limit of 5 minutes and it saves more than 100 s."""
        for unit, app, want in ((1000, 100, False), (1000, 101, True), (130, 100, False), (129, 101, False), (130, 101, True), (250, 250, True)):
            text = CONFIG.replace("[seed]", f"[split.seconds]\nunit = {unit}\ntypecheck = 0\napp = {app}\n[seed]")
            self.assertIs(self.split(["src/app/App.tsx"], text)["split"], want, (unit, app))
        self.assertTrue(gate.pays(gate.FITS, gate.FITS - gate.SAVES - 1))    # the first half of the rule, alone
        self.assertFalse(gate.pays(gate.FITS, gate.FITS - gate.SAVES))

    def test_public_is_on_private_is_off_and_the_repo_can_say_otherwise(self):
        self.assertFalse(self.split(["package.json"], public=False)["split"])
        on, off = (SPLIT.replace("[split.seconds]", f"[split]\non = {v}\n[split.seconds]") for v in ("true", "false"))
        self.assertTrue(self.split(["package.json"], on, public=False)["split"])
        self.assertFalse(self.split(["package.json"], off)["split"])

    def test_seconds_that_nobody_measured_are_no_reason_for_a_split(self):
        """The first product of the template had 12 seconds of tests and got four machines, for 60 guessed seconds each."""
        got = self.split(["package.json"], CONFIG)
        self.assertFalse(got["split"])                                        # 5 steps, no number
        self.assertIn("0 s of measured tests", got["why"])
        one = CONFIG.replace("[seed]", "[split.seconds]\nunit = 900\n\n[seed]")
        self.assertFalse(self.split(["package.json"], one)["split"])          # the rest is not known: nothing says that it pays

    def test_can_split_says_if_any_change_would_go_over_more_machines(self):
        self.assertFalse(gate.can_split(self.cfg(CONFIG)))
        self.assertTrue(gate.can_split(self.cfg()))
        self.assertFalse(gate.can_split(self.cfg(SPLIT.replace("[split.seconds]", "[split]\non = false\n[split.seconds]"))))
        self.assertFalse(gate.can_split(self.cfg('[unit]\nfull = "npm test"\n')))
        self.assertFalse(gate.can_split(self.cfg("[gate]\n")))                # no step at all

    def test_more_steps_than_machines(self):
        steps = [(f"s{i}", 10 + i * 7 % 50) for i in range(40)]
        got = gate.share_out(steps, gate.CELLS)
        self.assertEqual(sorted(s for c in got for s in c), sorted(steps))
        self.assertEqual(len(got), gate.CELLS)
        self.assertLessEqual(gate.CELLS + 2, 12)
        load = [sum(s for _, s in c) for c in got]
        self.assertLess(max(load) - min(load), 60)

    def test_a_long_step_leaves_the_short_ones_together(self):
        got = gate.share_out([("pages", 291), ("play", 249), ("unit", 200), ("sound", 161), ("low", 81), ("lab", 56)], gate.CELLS)
        self.assertEqual(max(sum(s for _, s in c) for c in got), 291)
        self.assertEqual(len(got), 4)

    def test_no_random_sharing_loses_or_doubles_a_step(self):
        import random
        rng = random.Random(17)
        for _ in range(300):
            steps = [(f"s{i}", rng.choice([0, 1, 60, rng.randrange(900)])) for i in range(rng.randrange(1, 30))]
            got = gate.share_out(steps, rng.randrange(1, 11))
            self.assertEqual(sorted(s for c in got for s in c), sorted(steps))

    def test_the_shards_run_the_whole_suite_without_what_the_row_gate_leaves_out(self):
        cfg = self.cfg()
        plan = gate.make_plan(cfg, ["src/logo.ts"])
        self.assertTrue(plan["unit"].startswith("npx vitest related"))
        cmds = [s[1] for s in gate.steps_of(cfg, plan, 3) if s[0].startswith("unit-")]
        self.assertEqual(cmds, [f"npx vitest run --exclude tests/big.test.ts --exclude tests/slow.test.ts --shard={n}/3" for n in (1, 2, 3)])
        self.assertEqual([s[0] for s in gate.steps_of(cfg, plan)], ["typecheck", "unit", "logo"])     # a person's machine: as before

    def test_a_split_that_cannot_be_proved_is_refused(self):
        for bad, word in ((SPLIT.replace('list = "LIST"', ""), "unit.list"), (SPLIT.replace("/{of}", ""), "{of}"),
                          (SPLIT.replace("npx vitest run", "npm test"), "test runner itself"),
                          (SPLIT.replace("shards = 3", "shards = 11"), "1 to 10"), (SPLIT.replace("shards = 3", "shards = true"), "1 to 10"),
                          (SPLIT.replace("unit = 300", "units = 300"), "not there"), (SPLIT.replace("unit = 300", 'unit = "x"'), "table"),
                          (SPLIT.replace("[split.seconds]", '[split]\non = "no"\n[split.seconds]'), "true or false")):
            with self.assertRaises(SystemExit) as e:
                self.cfg(bad)
            self.assertIn(word, str(e.exception))
        for bad in (SPLIT.replace("npx vitest related --run", "LINT"), SPLIT.replace("unit = 300", "unit = nan")):
            with self.assertRaises(SystemExit):
                self.cfg(bad)

    def test_a_name_that_the_split_cannot_use_stays_on_one_machine(self):
        for name in ("unit", "typecheck", "a part", "x;y", "unit-1-of-3", "core"):
            got = self.split(["package.json"], CONFIG.replace('"logo"', f'"{name}"'))
            self.assertEqual((got["split"], got["cells"]), (False, []), name)


class OnlyTest(unittest.TestCase):
    """run --only: these steps, each one, or red."""

    def setUp(self):
        self.repo = FixtureRepo()
        self.addCleanup(self.repo.close)
        self.cfg = gate.load_config(os.path.join(self.repo.path, ".agent", "gate.toml"))
        self.calls, self.result = [], {}
        old = gate.execute
        self.addCleanup(setattr, gate, "execute", old)
        gate.execute = lambda repo, cmd, env, timeout: (self.calls.append(env.get("PARTS") or cmd), (self.result.get(cmd, "pass"), 0.1))[1]
        self.repo.change("src/logo.ts")
        self.plan = gate.make_plan(self.cfg, gate.changed_files(self.repo.path, "base"))

    def go(self, *only, fresh=True):
        return gate.run(self.repo.path, self.cfg, self.plan, fresh, list(only))

    def test_only_what_is_named(self):
        self.assertTrue(self.go("logo")["passed"])
        self.assertEqual(self.calls, ["BUILD", "logo"])

    def test_a_name_that_is_not_planned_no_name_and_a_name_twice_are_refused(self):
        for only in (["app"], [], ["logo", "logo"], ["unit-1-of-3"], ["build"]):
            with self.assertRaises(SystemExit):
                self.go(*only)
        self.assertEqual(self.calls, [])

    def test_a_build_that_fails_leaves_no_step_green(self):
        self.result["BUILD"] = "fail"
        got = self.go("logo", "typecheck")
        self.assertFalse(got["passed"])
        self.assertEqual([(s["name"], s["result"], s.get("setup")) for s in got["steps"]], [("build", "fail", True)])

    def test_a_step_that_a_ledger_calls_green_is_no_proof(self):
        self.assertTrue(self.go("logo", fresh=False)["passed"])
        self.assertFalse(self.go("logo", fresh=False)["passed"])


class OneProgramTest(unittest.TestCase):
    """A step is one program, started with no shell: `a && b` would run `a` alone and pass."""

    def load(self, line):
        repo = FixtureRepo(CONFIG.replace('full = "FULL"', line))
        self.addCleanup(repo.close)
        return gate.load_config(os.path.join(repo.path, ".agent", "gate.toml"))

    def test_a_shell_operator_is_refused_with_its_key_and_its_word(self):
        for cmd, word in (("node a.mjs && node b.mjs", "&&"), ("a || b", "||"), ("a | b", "|"), ("a; b", ";"),
                          ("a&&b", "&&"), ("a > out.txt", ">")):
            with self.assertRaises(SystemExit) as stop:
                self.load(f'full = "{cmd}"')
            self.assertIn(f"unit.full has `{word}`", str(stop.exception))
            self.assertIn("one program", str(stop.exception))

    def test_a_quoted_operator_is_an_argument(self):
        for cmd in ("node -e 'a && b'", "sh -c 'a; b'", "npx vitest run --exclude 'x|y'", "npm test"):
            self.assertEqual(self.load(f'full = "{cmd}"')["unit"]["full"], cmd)

    def test_without_the_refusal_the_chain_passes_and_the_second_program_never_starts(self):
        py = sys.executable.replace("\\", "/")
        chain = f"{py} -c pass && {py} -c 'raise SystemExit(1)'"      # a shell would fail here
        repo = FixtureRepo()
        self.addCleanup(repo.close)
        self.assertEqual(gate.execute(repo.path, chain, {}, 30)[0], "pass")
        with self.assertRaises(SystemExit):
            self.load(f'full = "{chain}"')

    def test_each_command_key_is_read(self):
        for key in ('typecheck = "TYPECHECK"', 'related = "RELATED --run"', 'build = "BUILD"', 'command = "SMOKE"'):
            repo = FixtureRepo(CONFIG.replace(key, key[:-1] + ' && x"'))
            self.addCleanup(repo.close)
            with self.assertRaises(SystemExit):
                gate.load_config(os.path.join(repo.path, ".agent", "gate.toml"))


if __name__ == "__main__":
    unittest.main()
