#!/usr/bin/env python3
"""Copy the guard into a repo, or say whether a repo has it unchanged. Standard library, Python 3.11+.

    install.py <repo>            copy the files, merge .claude/settings.json, write .agent/guard.lock
                                 one run is enough: it does not depend on backlog/; run it again only when
                                 design/tokens.json is new (then it adds tools/tokens.mjs) or to update
    install.py <repo> --check    change nothing; exit 1 when a file is missing or not this version
    install.py --list            the files that a repo gets
"""
import argparse
import importlib.util
import json
import os
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
# in the repo -> in the toolkit. Copied as they are.
FILES = {p.relative_to(HERE / "files").as_posix(): p for p in sorted((HERE / "files").rglob("*"))
         if p.is_file() and "__pycache__" not in p.parts}
SEEDS = {".github/dependabot.yml": FILES.pop(".github/dependabot.yml")}     # written only when the repo has none
FILES[".agent/gate.py"] = ROOT / "gate" / "gate.py"
FILES[".agent/board.py"] = ROOT / "board" / "board.py"                      # used when the repo has backlog/
TOKENS = {"tools/tokens.mjs": ROOT / "tokens" / "check.mjs"}                # only when the repo has the token file
TOKEN_FILE = "design/tokens.json"
# Written only when the repo has none, and not asked for by --check: a guard that was installed before it stays whole.
GITLEAKS = {".gitleaks.toml": HERE / "gitleaks.toml"}
ALLOWED = r"^\.agent/guard\.lock$"                                        # the one path of its one exception
SETTINGS = ".claude/settings.json"                                         # merged: a repo has its own keys
OLD_HOOK = "print-next.sh"

spec = importlib.util.spec_from_file_location("guard", HERE / "files" / "scripts" / "guard" / "guard.py")
guard = importlib.util.module_from_spec(spec)
sys.dont_write_bytecode = True
spec.loader.exec_module(guard)


def wanted(repo):
    return {**FILES, **(TOKENS if (repo / TOKEN_FILE).is_file() else {})}


def version():
    return json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]


def commands(entries):
    return [h.get("command", "") for e in entries for h in e.get("hooks", [])]


def missing_settings(have, want):
    out = [f"deny {r}" for r in want["permissions"]["deny"] if r not in have.get("permissions", {}).get("deny", [])]
    for event, entries in want["hooks"].items():
        have_cmds = commands(have.get("hooks", {}).get(event, []))
        out += [f"hook {event}" for c in commands(entries) if c not in have_cmds]
    return out


def merge_settings(have, want):
    deny = have.setdefault("permissions", {}).setdefault("deny", [])
    deny += [r for r in want["permissions"]["deny"] if r not in deny]
    for event, entries in want["hooks"].items():
        old = have.setdefault("hooks", {}).setdefault(event, [])
        for entry in old:
            entry["hooks"] = [h for h in entry.get("hooks", [])
                              if OLD_HOOK not in h.get("command", "") and "scripts/guard/" not in h.get("command", "")]
        have["hooks"][event] = [e for e in old if e["hooks"]] + entries
    return have


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {}


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(text.replace("\r\n", "\n").encode("utf-8"))


def install(repo):
    files = wanted(repo)
    want = read_json(HERE / "settings.json")
    settings = merge_settings(read_json(repo / SETTINGS), want)      # first: a broken file stops here, nothing written
    for name, src in files.items():
        write(repo / name, src.read_text(encoding="utf-8"))
        if name.endswith(".sh") and os.name == "posix":
            (repo / name).chmod(0o755)
    for name, src in SEEDS.items():
        if not (repo / name).exists():
            write(repo / name, src.read_text(encoding="utf-8"))
    for name, src in GITLEAKS.items():
        if not (repo / name).exists():
            write(repo / name, src.read_text(encoding="utf-8"))
        elif ALLOWED not in (repo / name).read_text(encoding="utf-8", errors="replace"):
            print(f"note: {name} is the repo's own and was not changed. gitleaks takes a sha256 in {guard.LOCK} for a key "
                  f"(the name tools/tokens.mjs): add the `[[allowlists]]` block of the toolkit's guard/gitleaks.toml to it")
    write(repo / SETTINGS, json.dumps(settings, indent=2) + "\n")
    (repo / ".claude" / "hooks" / OLD_HOOK).unlink(missing_ok=True)
    lock = {"toolkit": version(), "files": {n: guard.digest(s.read_bytes()) for n, s in sorted(files.items())}}
    write(repo / guard.LOCK, json.dumps(lock, indent=2) + "\n")
    print(f"installed {len(files)} files, {SETTINGS} merged, {guard.LOCK} written (toolkit {version()})")
    if not (repo / ".agent" / "gate.toml").is_file():
        print("note: no .agent/gate.toml, so `commands.check` of .agent/profile.toml runs (gate/README.md)")


def check(repo):
    bad = []
    for name, src in wanted(repo).items():
        path = repo / name
        if not path.is_file():
            bad.append(f"MISSING  {name}")
        elif guard.digest(path.read_bytes()) != guard.digest(src.read_bytes()):
            bad.append(f"CHANGED  {name}")
    bad += [f"MISSING  {name}" for name in SEEDS if not (repo / name).is_file()]
    bad += [f"MISSING  {SETTINGS}: {m}" for m in
            missing_settings(read_json(repo / SETTINGS), read_json(HERE / "settings.json"))]
    if not (repo / guard.LOCK).is_file():
        bad.append(f"MISSING  {guard.LOCK}")
    print("\n".join(bad) or f"OK: the guard of toolkit {version()}, unchanged")
    return 1 if bad else 0


def main(argv=None):
    p = argparse.ArgumentParser(prog="install.py", description=__doc__.splitlines()[0])
    p.add_argument("repo", nargs="?")
    p.add_argument("--check", action="store_true")
    p.add_argument("--list", action="store_true")
    a = p.parse_args(argv)
    if a.list:
        print("\n".join([*FILES, *(f"{n}  (when the repo has {TOKEN_FILE})" for n in TOKENS),
                         *(f"{n}  (when the repo has none)" for n in [*SEEDS, *GITLEAKS]),
                         f"{SETTINGS}  (merged)", f"{guard.LOCK}  (written)"]))
        return 0
    if not a.repo or not (pathlib.Path(a.repo) / ".git").exists():
        p.error("give the folder of a git repo")
    repo = pathlib.Path(a.repo).resolve()
    if a.check:
        return check(repo)
    install(repo)
    return 0


if __name__ == "__main__":
    sys.exit(main())
