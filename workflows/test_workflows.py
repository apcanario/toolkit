"""Tests for toolkit/workflows templates (standard library; uses PyYAML when available)."""
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import textwrap
import unittest

try:
    import yaml  # type: ignore
except ModuleNotFoundError:
    yaml = None

HERE = os.path.dirname(os.path.abspath(__file__))
GATE_DIR = os.path.abspath(os.path.join(HERE, "..", "gate"))


class WorkflowsTemplateTests(unittest.TestCase):
    def test_three_template_files_exist(self):
        for name in ("paths-ignore.md", "full-nightly.yml", "quarantine.md"):
            path = os.path.join(HERE, name)
            self.assertTrue(os.path.isfile(path), f"missing {name}")
            with open(path, encoding="utf-8") as fh:
                self.assertGreater(len(fh.read().strip()), 50, f"{name} looks empty")

    def test_paths_ignore_contents(self):
        with open(os.path.join(HERE, "paths-ignore.md"), encoding="utf-8") as fh:
            text = fh.read()
        for glob in ("docs/**", "portfolio/**", ".agent/**", ".agents/**", ".claude/**", "**/*.md"):
            self.assertIn(glob, text)
        for repo in ("wado-ryu", "bielsko26", "learning"):
            self.assertIn(repo, text)

    def test_an_update_of_the_guard_or_the_template_starts_no_deploy(self):
        """Each block of paths-ignore.md, and the template's own deploy workflow, has the lines that drift.py asks for."""
        root = os.path.dirname(HERE)
        spec = importlib.util.spec_from_file_location("drift", os.path.join(root, "drift", "drift.py"))
        drift = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(drift)
        with open(os.path.join(HERE, "paths-ignore.md"), encoding="utf-8") as fh:
            blocks = re.findall(r"```yaml\n(on:\n.*?)```", fh.read(), re.S)
        files = os.path.join(root, "template", "files")
        for flow in (os.path.join(files, ".github", "workflows", "pages.yml"),
                     os.path.join(files, "{% if kind == 'site' %}.{% endif %}", ".github", "workflows", "site.yml")):
            with open(flow, encoding="utf-8") as fh:
                blocks.append(fh.read())
        self.assertEqual(len(blocks), 4)
        for block in blocks:
            filters = drift.push_filter(block)
            for key in ("guard", "answers", "dependabot", "backlog", "release", "docs", ".agent", ".claude"):
                for probe in drift.PROBES[key]:
                    self.assertFalse(drift.starts(filters, probe), f"{probe} starts a deploy:\n{block[:300]}")
            # a file that a build reads is never ignored
            for path in ("tools/tokens.mjs", "package.json", "index.html", ".github/workflows/pages.yml"):
                self.assertTrue(drift.starts(filters, path), path)

    def test_no_file_of_the_toolkit_is_in_the_workspace_when_the_checks_run(self):
        """A test runner of the repo (vitest) collects every test under the workspace, also the toolkit's."""
        with open(os.path.join(HERE, "full-nightly.yml"), encoding="utf-8") as fh:
            raw = fh.read()
        jobs = re.split(r"(?m)^  (?=[a-z]+:\n)", raw.split("\njobs:\n", 1)[1])
        with_toolkit = [j for j in jobs if "repository: apcanario/toolkit" in j]
        self.assertEqual(len(with_toolkit), 3)
        for job in with_toolkit:
            checkout, rest = job.split("path: .toolkit\n", 1)
            move = re.search(r"- name: Move the toolkit out of the workspace\n\s+run: (.+)\n", rest)
            self.assertIsNotNone(move, job[:40])
            after = rest[move.end():]
            self.assertNotIn(".toolkit", after, job[:40])             # each later step uses the new place
            self.assertLess(move.start(), rest.index("- uses:") if "- uses:" in rest else len(rest), "the move is the next step")
            self.assertIn("RUNNER_TEMP", after)
            with tempfile.TemporaryDirectory() as top:
                work, temp = os.path.join(top, "work"), os.path.join(top, "temp")
                os.makedirs(os.path.join(work, ".toolkit", "tokens"))
                os.makedirs(os.path.join(work, "src"))
                os.makedirs(os.path.join(temp, "toolkit", "old"))      # a second attempt on the same runner
                for name in (".toolkit/tokens/build.test.mjs", ".toolkit/gate/gate.py", "src/own.test.ts"):
                    os.makedirs(os.path.dirname(os.path.join(work, name)), exist_ok=True)
                    with open(os.path.join(work, name), "w") as fh:
                        fh.write("x\n")
                subprocess.run(["sh", "-c", move.group(1)], cwd=work, check=True, env={**os.environ, "RUNNER_TEMP": temp})
                left = sorted(os.path.relpath(os.path.join(d, n), work) for d, _, names in os.walk(work) for n in names)
                self.assertEqual(left, [os.path.join("src", "own.test.ts")])
                self.assertTrue(os.path.isfile(os.path.join(temp, "toolkit", "gate", "gate.py")))
                self.assertFalse(os.path.exists(os.path.join(temp, "toolkit", "old")))

    def test_quarantine_rule_contents(self):
        with open(os.path.join(HERE, "quarantine.md"), encoding="utf-8") as fh:
            text = fh.read().lower()
        self.assertIn("two failing runs", text)
        self.assertIn("dated", text)
        self.assertIn("nightly", text)
        self.assertIn("row gate", text)

    def test_full_nightly_yaml_structure(self):
        yml_path = os.path.join(HERE, "full-nightly.yml")
        with open(yml_path, encoding="utf-8") as fh:
            raw = fh.read()
        for needle in (
            "schedule:",
            "workflow_dispatch:",
            "fail-fast: false",
            "gate.py",
            "--full",
            ".gate/ledger.json",
            "Full run failed",
            "issues: write",
        ):
            self.assertIn(needle, raw)

        if yaml is not None:
            doc = yaml.safe_load(raw)
            self.assertIsInstance(doc, dict)
            # PyYAML 1.1 parses bare `on:` as boolean True
            triggers = doc.get("on") if "on" in doc else doc.get(True)
            self.assertIsInstance(triggers, dict)
            self.assertIn("schedule", triggers)
            self.assertIn("workflow_dispatch", triggers)
            self.assertEqual(doc["permissions"], {"contents": "read"})
            jobs = doc["jobs"]
            self.assertEqual(jobs["report"]["permissions"], {"issues": "write"})
            self.assertEqual(set(jobs.keys()), {"plan", "unit", "parts", "report"})
            self.assertIs(jobs["parts"]["strategy"]["fail-fast"], False)
            self.assertEqual(jobs["report"]["if"], "always()")

    def test_every_upload_of_a_hidden_path_includes_hidden_files(self):
        """actions/upload-artifact@v4 leaves out hidden paths (.gate/) unless the step says so."""
        with open(os.path.join(HERE, "full-nightly.yml"), encoding="utf-8") as fh:
            steps = fh.read().split("\n      - ")
        uploads = [s for s in steps if "uses: actions/upload-artifact@" in s]
        self.assertEqual(len(uploads), 3)
        for step in uploads:
            self.assertIn("path: .gate/", step)
            self.assertIn("\n          include-hidden-files: true\n", step)

    def test_every_action_has_a_commit_and_no_checkout_keeps_the_token(self):
        with open(os.path.join(HERE, "full-nightly.yml"), encoding="utf-8") as fh:
            raw = fh.read()
        for use in re.findall(r"uses: (.+)", raw):
            self.assertRegex(use, r"^actions/[\w-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+$")
        self.assertEqual(raw.count("uses: actions/checkout@"), raw.count("persist-credentials: false"))

    @unittest.skipUnless(shutil.which("zizmor") or os.environ.get("CI"), "zizmor is not installed here")
    def test_zizmor_has_no_finding(self):
        got = subprocess.run(["zizmor", "--offline", "--min-severity=medium", os.path.join(HERE, "full-nightly.yml")],
                             capture_output=True, text=True)
        self.assertEqual(got.returncode, 0, got.stdout)

    def test_a_full_run_over_budget_goes_into_the_issue(self):
        """Runs the Python of the step "Merge ledgers" with a fake ledger."""
        with open(os.path.join(HERE, "full-nightly.yml"), encoding="utf-8") as fh:
            step = fh.read().split("- name: Merge ledgers and inspect results", 1)[1]
        script = textwrap.dedent(step.split("python3 - <<'PY'\n", 1)[1].split("\n          PY\n", 1)[0])
        for budget, want in ((60, "failed=true"), (0, "failed=false"), (90, "failed=false")):
            with tempfile.TemporaryDirectory() as tmp:
                os.makedirs(os.path.join(tmp, ".gate-parts", "a"))
                with open(os.path.join(tmp, ".gate-parts", "a", "ledger.json"), "w") as fh:
                    json.dump({"smoke:app": {"result": "pass", "seconds": 4000}}, fh)
                env = {**os.environ, "PLAN_RESULT": "success", "UNIT_RESULT": "success", "PARTS_RESULT": "success",
                       "RUN_URL": "u", "SHA": "abcdef012", "REF_NAME": "main", "BUDGET": str(budget),
                       "STARTED": str(int(time.time()) - 72 * 60), "GITHUB_OUTPUT": os.path.join(tmp, "out"),
                       "GITHUB_STEP_SUMMARY": os.path.join(tmp, "sum")}
                subprocess.run([sys.executable, "-c", script], cwd=tmp, env=env, check=True)
                with open(os.path.join(tmp, "out")) as fh:
                    self.assertEqual(fh.read().strip(), want, budget)
                with open(os.path.join(tmp, ".gate", "issue-body.md")) as fh:
                    body = fh.read()
                self.assertEqual("board.py add \"Prune the full run: smoke:app\"" in body, budget == 60)

    def test_nightly_unit_invocation_against_gate(self):
        """Verify the unit job pattern runs typecheck + unit at GATE_TIER=full without smoke parts."""
        spec = importlib.util.spec_from_file_location("gate", os.path.join(GATE_DIR, "gate.py"))
        gate = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(gate)

        with tempfile.TemporaryDirectory() as tmp:
            subprocess.run(["git", "init", "-q"], cwd=tmp, check=True)
            subprocess.run(["git", "config", "user.email", "test@example.com"], cwd=tmp, check=True)
            subprocess.run(["git", "config", "user.name", "Test"], cwd=tmp, check=True)
            os.makedirs(os.path.join(tmp, ".agent"), exist_ok=True)
            cfg_path = os.path.join(tmp, ".agent", "gate.toml")
            py = sys.executable
            with open(cfg_path, "w", encoding="utf-8") as fh:
                fh.write(
                    f'[gate]\n'
                    f'docs = ["docs/**"]\n'
                    f'source = ["src/**"]\n'
                    f'[unit]\n'
                    f'typecheck = "{py} -c \\"import os; assert True\\""\n'
                    f'full = "{py} -c \\"import os; assert os.environ[\'GATE_TIER\'] == \'full\'\\""\n'
                    f'[smoke]\n'
                    f'parts = ["p1", "p2"]\n'
                    f'parts_env = "PARTS"\n'
                    f'command = "{py} -c \\"raise SystemExit(2)\\""\n'
                    f'[quarantine]\n'
                    f'parts = ["p2"]\n'
                )
            subprocess.run(["git", "add", "."], cwd=tmp, check=True)
            subprocess.run(["git", "commit", "-q", "-m", "init"], cwd=tmp, check=True)

            cfg = gate.load_config(cfg_path)
            plan = gate.make_plan(cfg, [], full=True)
            # Full plan includes quarantined parts for the matrix
            self.assertEqual(plan["parts"], ["p1", "p2"])
            # Unit job clears parts and build so only typecheck + unit run
            plan["parts"] = []
            plan["build"] = None
            report = gate.run(tmp, cfg, plan, fresh=True)
            self.assertTrue(report["passed"])
            self.assertEqual([s["name"] for s in report["steps"]], ["typecheck", "unit"])
            ledger_path = os.path.join(tmp, ".gate", "ledger.json")
            self.assertTrue(os.path.isfile(ledger_path))
            with open(ledger_path, encoding="utf-8") as fh:
                ledger = json.load(fh)
            self.assertEqual(set(ledger.keys()), {"typecheck", "unit"})
            self.assertEqual(ledger["unit"]["result"], "pass")


if __name__ == "__main__":
    unittest.main()
