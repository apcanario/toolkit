#!/usr/bin/env python3
"""Run the real gate.yml on GitHub, in the toolkit, which has no gate of its own. Standard library, Python 3.11+.

    selftest.py write [<scenario> <file>]   write .github/workflows/gate-selftest.yml from guard/files/.github/workflows/gate.yml
    selftest.py fixture                     on a runner only: the checkout becomes a small made-up repo with the guard

The copy is gate.yml with another name and one more step after each checkout. test_guard.py fails when it is old. The scenario
`green` stays in the toolkit; the others are for a branch that tries to get a wrong green, and each of them must be red.
"""
import importlib.util
import os
import pathlib
import shutil
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
FLOW = HERE / "files/.github/workflows/gate.yml"
COPY = HERE.parent / ".github/workflows/gate-selftest.yml"
CHECKOUT = "          fetch-depth: 0\n          persist-credentials: false\n"
SCENARIOS = {
    "green": "each step passes",
    "docs": "only docs changed: one machine, green",
    "fail": "one part fails",
    "again": "one part fails in the first attempt and passes in the second",
    "slow": "one machine is stopped by its time limit",
    "plan": "the plan cannot be made",
    "shard": "a test file is in no shard",
}

GATE = """[gate]
docs = ["**/*.md", "docs/**"]
force = ["src/**", "part.py", "units.py"]
[unit]
full = "python3 units.py run"
shards = {shards}
shard = "--shard={{n}}/{{of}}"
list = "python3 units.py list"
[smoke]
command = "python3 part.py"
build = "python3 part.py build"
parts_env = "PART"
parts = ["pages", "play", "low"]
[split.seconds]
unit = 300
pages = 290
play = 250
low = 80
"""
PART = """import os, sys, time
name, scenario = (sys.argv[1:] or [os.environ.get("PART")])[0], open("src/scenario").read().strip()
print("part", name, "in", scenario, flush=True)
time.sleep(0 if name == "build" else 300 if (name, scenario) == ("play", "slow") else 20)
if name != "build":
    import subprocess
    JS = "let o=[];for(let i=0;i<3e4;i++)o.push({id:i,n:(i*7919%16777216).toString(16),a:[i/3,i/7,i/9]});const t=performance.now();let s=0;for(let k=0;k<60;k++){const b=JSON.parse(JSON.stringify(o));b.sort((x,y)=>x.n<y.n?-1:1);s+=b.map(x=>x.n).join(' ').replace(/a./g,'').length}console.log((performance.now()-t)/1000)"
    for _ in range(2):
        ps = [subprocess.Popen(["node", "-e", JS], stdout=subprocess.PIPE, text=True) for _ in range(os.cpu_count())]
        v = [float(p.communicate()[0]) for p in ps]
        print("guard: node work", round(sum(v) / len(v), 3), "cores", len(v), "python", sys.version.split()[0], [l for l in open("/proc/cpuinfo") if l.startswith("model name")][0].strip(), flush=True)
sys.exit(name == "play" and (scenario == "fail" or scenario == "again" and os.environ["GITHUB_RUN_ATTEMPT"] == "1"))
"""
UNITS = """import sys
files, scenario = [f"src/{n}.test" for n in "abcdef"], open("src/scenario").read().strip()
flag = [a for a in sys.argv if a.startswith("--shard=")]
n, of = map(int, flag[0][8:].split("/")) if flag else (1, 1)
print("\\n".join(f for f in files[n - 1::of] if not (flag and scenario == "shard" and f == "src/c.test")))
"""


def flow(scenario="green"):
    text = FLOW.read_text(encoding="utf-8")
    fixture = f"\n      - name: The checkout becomes a made-up repo\n        run: python3 guard/selftest.py fixture {scenario}\n"
    assert text.count(CHECKOUT) == 3 and "\nname: gate\n" in text and text.count("  group: gate-p") == 2 and "  pull_request:\n" in text
    text = text.replace(CHECKOUT, CHECKOUT + fixture).replace("\nname: gate\n", f"\nname: gate selftest {scenario}\n")
    text = text.replace("  group: gate-p", f"  group: gate-selftest-{scenario}-p")
    text = text.replace("  pull_request:\n", "  pull_request:\n    paths: [\"guard/**\", \"gate/**\", \".github/workflows/gate-selftest*.yml\"]\n")
    if scenario == "slow":
        text = text.replace("timeout-minutes: 45\n    strategy", "timeout-minutes: 2\n    strategy")
    return f"# Written by guard/selftest.py ({SCENARIOS[scenario]}). Do not edit.\n" + text


def fixture(scenario):
    if os.environ.get("GITHUB_ACTIONS") != "true":
        sys.exit("selftest.py fixture empties the checkout: only on a runner of GitHub")
    work, kit = pathlib.Path(os.environ["GITHUB_WORKSPACE"]), pathlib.Path(os.environ["RUNNER_TEMP"]) / "toolkit"
    shutil.copytree(HERE.parent, kit, ignore=shutil.ignore_patterns(".git"))
    for path in work.iterdir():
        shutil.rmtree(path) if path.is_dir() and not path.is_symlink() else path.unlink()
    build(work, kit, scenario)


def build(work, kit, scenario):
    """Two commits, the same in each job: the dates are fixed."""
    when = {k: "2026-01-01T00:00:00Z" for k in ("GIT_AUTHOR_DATE", "GIT_COMMITTER_DATE")}

    def git(*args):
        subprocess.run(["git", "-c", "user.name=selftest", "-c", "user.email=selftest@example.com", *args], cwd=work, check=True,
                       env={**os.environ, **when})

    def put(name, text):
        (work / name).parent.mkdir(parents=True, exist_ok=True)
        (work / name).write_text(text, encoding="utf-8")
    git("init", "-q", "-b", "main")
    put(".agent/gate.toml", GATE.format(shards=2))
    put("part.py", PART)
    put("units.py", UNITS)
    put(".gitignore", ".gate/\n__pycache__/\n")
    for n in "abcdef":
        put(f"src/{n}.test", "x\n")
    put("src/scenario", "none\n")
    put("docs/CHANGELOG.md", "# Changelog\n")
    put("docs/NEXT.md", "NEXT: nothing\n")
    spec = importlib.util.spec_from_file_location("install", kit / "guard/install.py")
    install = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(install)
    install.install(work)
    git("add", "-A")
    git("commit", "-q", "-m", "base")
    put("docs/CHANGELOG.md", "# Changelog\n\n## Now\n")
    put("docs/NEXT.md", "NEXT: the next thing\n")
    if scenario != "docs":
        put("src/scenario", scenario + "\n")
    if scenario == "plan":
        put(".agent/gate.toml", GATE.format(shards=99))
    git("add", "-A")
    git("commit", "-q", "-m", "change")


if __name__ == "__main__":
    if sys.argv[1:2] == ["fixture"] and sys.argv[2] in SCENARIOS:
        fixture(sys.argv[2])
    elif sys.argv[1:2] == ["write"]:
        scenario, path = (sys.argv[2:] or ["green", COPY])
        pathlib.Path(path).write_text(flow(scenario), encoding="utf-8")
    else:
        sys.exit(__doc__)
