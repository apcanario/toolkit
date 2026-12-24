"""What a plain app copies from gate/adopt/: the loose type check in its gate, and the check of the files that it took. Run: python3 -m unittest (in gate/)."""
import hashlib
import json
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent


class App(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.app = Path(tmp.name)

    def put(self, name, text):
        (self.app / name).parent.mkdir(parents=True, exist_ok=True)
        (self.app / name).write_text(text, "utf-8")

    def run_in(self, *args):
        got = subprocess.run(args, cwd=self.app, capture_output=True, text=True)
        return got.returncode, got.stdout + got.stderr


class Types(App):
    """The line of gate/README.md in a gate.toml, run by gate.py, in an app with an engine, no types and one planted error."""

    def setUp(self):
        super().setUp()
        self.guide = (HERE / "README.md").read_text("utf-8")
        self.line = re.search(r'^typecheck = "npx .*tsc .*"$', self.guide, re.M).group()
        shutil.copy(HERE / "adopt/tsconfig.check.json", self.app)
        shutil.copy(HERE / "gate.py", self.app)
        self.put("package.json", '{"type": "module"}')
        self.put("engines/random.js", (ROOT / "engines/random/random.js").read_text("utf-8"))
        self.put("engine/main.js", "import { rng } from '../engines/random.js';\nlet at;\nexport function step(o) { at = o; return rng(o.seed).next() * o.size; }\ndocument.title = String(step({ seed: 1, size: 2 }));\n")
        self.put(".agent/gate.toml", f'[gate]\nforce = ["engine/**", "engines/**"]\n[unit]\n{self.line}\nfull = "node --version"\n')
        self.put(".gitignore", "node_modules\n.gate/\n")
        (self.app / "node_modules").symlink_to(ROOT / "node_modules")
        self.git("init", "-q")
        self.git("add", "-A")
        self.git("commit", "-qm", "x")

    def git(self, *args):
        subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", *args], cwd=self.app, check=True, capture_output=True)

    def gate(self):
        return self.run_in(sys.executable, "gate.py", "run", "--base", "HEAD")

    def test_plain_code_passes_and_a_planted_error_stops_the_gate(self):
        with (self.app / "engine/main.js").open("a") as f:
            f.write("// a change\n")
        code, out = self.gate()
        self.assertEqual(code, 0, out)
        self.assertRegex(out, r'"name": "typecheck",\s*"result": "pass"')
        with (self.app / "engine/main.js").open("a") as f:
            f.write("rng('one');\n")
        code, out = self.gate()
        self.assertEqual(code, 1, out)
        self.assertIn("engine/main.js(6,5): error TS2345", out)

    def test_it_reads_the_types_of_an_engine_and_is_off_when_no_line_is_there(self):
        self.put("engine/more.js", "import { rng } from '../engines/random.js';\nrng(1).nxt();\n")
        self.assertIn("engine/more.js(2,8): error TS2", self.gate()[1])
        self.put(".agent/gate.toml", '[gate]\nforce = ["engine/**", ".agent/**"]\n[unit]\nfull = "node --version"\n')
        code, out = self.gate()
        self.assertEqual((code, '"typecheck",' in out), (0, False), out)

    def test_the_guide_names_the_version_that_the_toolkit_tests_with(self):
        pinned = json.loads((ROOT / "package.json").read_text("utf-8"))["devDependencies"]["typescript"]
        self.assertIn(f"npm install -D -E typescript@{pinned}", self.guide)


class Taken(App):
    def setUp(self):
        super().setUp()
        files = {"lib": {"core.js": "a", "instruments/dial.js": "b"}, "engines": {"random.js": "c"}}
        for folder, bodies in files.items():
            for name, body in bodies.items():
                self.put(f"{folder}/{name}", body)
            lock = {"repo": "apcanario/toolkit", "path": folder, "commit": "0" * 40, "files": {n: hashlib.sha256(b.encode()).hexdigest() for n, b in bodies.items()}}
            self.put(f"{folder}/lock.json", json.dumps(lock))

    def check(self, *folders):
        return self.run_in("node", str(HERE / "adopt/taken.mjs"), *folders)

    def test_clean(self):
        self.assertEqual(self.check("lib", "engines"), (0, "lib, engines: each file is the one of the lock\n"))

    def test_each_fault_is_named(self):
        self.put("engines/random.js", "mine")
        self.put("engines/own.js", "")
        (self.app / "lib/instruments/dial.js").unlink()
        code, out = self.check("lib", "engines", "nowhere")
        self.assertEqual((code, [line.split(". ")[0] for line in out.splitlines()]), (1, ["lib/instruments/dial.js: missing", "engines/random.js: edited by hand", "engines/own.js: not in the lock", "nowhere: no lock.json"]))
        self.assertEqual(self.check()[0], 1)


if __name__ == "__main__":
    unittest.main()
