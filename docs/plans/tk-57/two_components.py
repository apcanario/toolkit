#!/usr/bin/env python3
"""What two components more cost the jobs `design` and `units (design)`: a copy of the repo as it is, and one with two components more. They are the QR code under two other names, with all that a new component brings, and are in no commit.

    python3 docs/plans/tk-57/two_components.py                  the tests of the two jobs in both copies, and the seconds of their steps: about ten minutes
    python3 docs/plans/tk-57/two_components.py --list [commit]  only how many tests and visits of the front check each job has; also in an older commit

The steps are those of .github/workflows/ci.yml, one after the other, on a machine that does nothing else.
"""
import os
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
NAMES = ["zz-one", "zz-two"]
VISITS = """import { contract, APART } from "%s/ui/front-check.mjs"; import { undrawn } from "%s/ui/each.mjs"; import { basename } from "node:path";
const parts = contract().parts, waits = undrawn("%s/ui");
console.log(APART.looks().reduce((n, f) => n + 2 * parts.filter(p => !(waits[basename(f)] ?? []).includes(p)).length, 0));"""


def copy(to: Path, commit: str, more: list) -> Path:
    to.mkdir()
    pack = subprocess.run(["git", "archive", commit], cwd=ROOT, check=True, capture_output=True).stdout
    subprocess.run(["tar", "x"], cwd=to, input=pack, check=True)
    (to / "node_modules").symlink_to(ROOT / "node_modules")
    for path in [p for p in (to / "ui").rglob("qr-code.*") if p.name != "qr-code.test.mjs"]:
        for name in more:
            text = path.read_text("utf-8")
            path.with_name(path.name.replace("qr-code", name, 1)).write_text(text.replace("qr-code", name).replace("QR code", f"QR code {name}"), "utf-8")
    subprocess.run(["python3", "design/md/make.py"], cwd=to, check=True, capture_output=True)  # what each new component asks for
    return to


def tests(at: Path, folder: str, *more: str) -> int:
    out = subprocess.run(["npx", "playwright", "test", *more, "--list"], cwd=at / folder, capture_output=True, text=True).stdout
    return int(re.search(r"Total: (\d+) tests?", out)[1])


def counts(at: Path) -> dict:
    out = {"tests of verify/ (job design)": tests(at, "verify")}
    if (at / "ui/planted.config.ts").exists():
        out["planted faults (job units (ui drift release))"] = tests(at, "ui", "-c", "planted.config.ts")
    looks = "units (design)" if (at / "design/test_looks.py").exists() else "units (gate ...)"
    out[f"a look opens a part (job {looks})"] = int(subprocess.run(["node", "--input-type=module", "-e", VISITS % (at, at, at)], check=True, capture_output=True, text=True).stdout)
    return out


STEPS = {
    "design: the tests of verify/": "cd verify && npx playwright test",
    "design: the three looks of tern": 'python3 design/directions.py design/fixtures/tern --out "$OUT/tern"',
    "design: values from four short files": 'for f in design/fixtures/directions/*.toml; do python3 design/new-system.py "$f" --into "$OUT/systems/$(basename "$f" .toml)" || exit 1; done',
    "units (design): the tests of Python": "python3 -m unittest discover -s design -p 'test_*.py'",
    "units (design): the tests of Node": "find design -maxdepth 4 -type f \\( -name '*.test.js' -o -name '*.test.mjs' \\) -print0 | xargs -0 node --test",
}


def seconds(at: Path, out: Path) -> dict:
    found = {}
    for name, command in STEPS.items():
        began = time.time()
        run = subprocess.run(["bash", "-c", command], cwd=at, env={**os.environ, "OUT": str(out)}, capture_output=True, text=True)
        found[name] = time.time() - began
        print(f"  {at.name}: {name}: {found[name]:.0f} s", flush=True)
        if run.returncode:
            raise SystemExit(f"{name}: exit {run.returncode}\n{(run.stdout + run.stderr)[-3000:]}")
    return found


if __name__ == "__main__":
    args = sys.argv[1:]
    only, commit = "--list" in args, next((a for a in args if a != "--list"), "HEAD")
    with tempfile.TemporaryDirectory() as tmp:
        two = [copy(Path(tmp) / name, commit, more) for name, more in (("now", []), ("more", NAMES))]
        for name, a, b in [(k, v, counts(two[1])[k]) for k, v in counts(two[0]).items()]:
            print(f"{name}: {a} now, {b} with two components more", flush=True)
        if not only:
            now, then = [seconds(at, Path(tmp) / f"out-{at.name}") for at in two]
            for name in STEPS:
                print(f"{name}: {now[name]:.0f} s now, {then[name]:.0f} s with two components more")
            print(f"both jobs: {sum(now.values()):.0f} s now, {sum(then.values()):.0f} s with two components more")
