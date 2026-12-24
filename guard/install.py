#!/usr/bin/env python3
"""Copy the guard into a repo, or say whether a repo has it unchanged. Standard library, Python 3.11+.

    install.py <repo>            copy the files, merge .claude/settings.json, write .agent/guard.lock
                                 one run is enough: it does not depend on backlog/; run it again only to update,
                                 or when the CSS is built from design/tokens.json (then it adds tools/tokens.mjs)
    install.py <repo> --check    change nothing; exit 1 when a file is missing or not this version
    install.py --list            the files that a repo gets
"""
import argparse
import importlib.util
import json
import os
import pathlib
import sys
import tomllib

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
# in the repo -> in the toolkit. Copied as they are.
FILES = {p.relative_to(HERE / "files").as_posix(): p for p in sorted((HERE / "files").rglob("*"))
         if p.is_file() and "__pycache__" not in p.parts}
SEEDS = {".github/dependabot.yml": FILES.pop(".github/dependabot.yml")}     # written only when the repo has none
FILES[".agent/gate.py"] = ROOT / "gate" / "gate.py"
FILES[".agent/board.py"] = ROOT / "board" / "board.py"                      # used when the repo has backlog/
TOKENS = {"tools/tokens.mjs": ROOT / "tokens" / "check.mjs"}                # only when the CSS is built from the token file
TOKEN_FILE = "design/tokens.json"
# Written only when the repo has none, and not asked for by --check: a guard that was installed before it stays whole.
GITLEAKS = {".gitleaks.toml": HERE / "gitleaks.toml"}
ALLOWED = r"^\.agent/guard\.lock$"                                        # the one path of its one exception
SETTINGS = ".claude/settings.json"                                         # merged: a repo has its own keys
OLD_HOOK = "print-next.sh"

GATE_FLOW, ONE_JOB = ".github/workflows/gate.yml", HERE / "gate-one.yml"    # one name in the repo, two files here


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    sys.dont_write_bytecode = True
    spec.loader.exec_module(module)
    return module


guard = load("guard", HERE / "files" / "scripts" / "guard" / "guard.py")
gate = load("gate_of_the_toolkit", ROOT / "gate" / "gate.py")


def one_job(repo):
    """Is one machine enough for each change of this repo? Then the check `gate` is one job: nobody waits for three machines
    one after the other. The measured seconds in .agent/gate.toml say it (gate.py can_split)."""
    path = repo / ".agent" / "gate.toml"
    if not path.is_file():
        return True
    try:
        return not gate.can_split(gate.load_config(str(path)))
    except (SystemExit, tomllib.TOMLDecodeError):      # the gate itself refuses this file, with the reason
        return True


def by_hand(repo):
    """`[on_purpose]` `tokens = "<reason>"` of the profile: the CSS is written by hand, also when it is called tokens.css."""
    path = repo / ".agent" / "profile.toml"
    said = tomllib.loads(path.read_text(encoding="utf-8")).get("on_purpose") if path.is_file() else None
    return isinstance(said, dict) and isinstance(said.get("tokens"), str) and bool(said["tokens"].strip())


def builds_css(repo):
    """Is a CSS file built from the token file? A `tokens.css`, or a program of the repo that calls tools/tokens.mjs.

    design/tokens.json alone says nothing: it can be extracted from a theme that a person writes."""
    if not (repo / TOKEN_FILE).is_file() or by_hand(repo):
        return False
    for top, folders, names in os.walk(repo):
        at = pathlib.Path(top).relative_to(repo)
        folders[:] = [f for f in folders if f not in ("node_modules", ".git", ".agent", ".agents", ".claude", "__pycache__")
                      and (at / f).as_posix() not in ("docs", "backlog", "portfolio", "scripts/guard", ".github/actions")]
        for name in names:
            if name == "tokens.css":
                return True
            path = at / name
            if (name == "package.json" or name.endswith((".py", ".sh", ".mjs", ".js", ".ts", ".yml", ".yaml"))) \
                    and path.as_posix() not in TOKENS and (repo / path).is_file() and (repo / path).stat().st_size < 1_000_000 \
                    and next(iter(TOKENS)) in (repo / path).read_text(encoding="utf-8", errors="replace"):
                return True
    return False


def locked(repo):
    return read_json(repo / guard.LOCK).get("files", {})


def wanted(repo, check=False):
    """`check`: a copy that the lock names is compared also when the program that calls it is not seen (drift/)."""
    has = builds_css(repo) or (check and not by_hand(repo) and (repo / TOKEN_FILE).is_file() and any(n in locked(repo) for n in TOKENS))
    return {**FILES, **({GATE_FLOW: ONE_JOB} if one_job(repo) else {}), **(TOKENS if has else {})}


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
    files, before = wanted(repo), locked(repo)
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
    for name in TOKENS:                        # locked before, and nothing in the repo uses it
        path = repo / name
        if name in before and name not in files and path.is_file() and guard.digest(path.read_bytes()) == before[name]:
            path.unlink()
            print(f"removed {name}: no CSS here is built from {TOKEN_FILE}, and no program calls it")
    lock = {"toolkit": version(), "files": {n: guard.digest(s.read_bytes()) for n, s in sorted(files.items())}}
    write(repo / guard.LOCK, json.dumps(lock, indent=2) + "\n")
    print(f"installed {len(files)} files, {SETTINGS} merged, {guard.LOCK} written (toolkit {version()})")
    if not (repo / ".agent" / "gate.toml").is_file():
        print("note: no .agent/gate.toml, so `commands.check` of .agent/profile.toml runs (gate/README.md)")


def check(repo):
    bad = []
    for name, src in wanted(repo, check=True).items():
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
        print("\n".join([*FILES, *(f"{n}  (when the CSS is built from {TOKEN_FILE})" for n in TOKENS),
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
