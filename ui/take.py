#!/usr/bin/env python3
"""An app takes files of the behaviour library (ui/lib/) or engines (engines/) by copy, with a lock that says which commit they come from.

    python3 <toolkit>/ui/take.py choice sheet slider --into <app>/lib     core.js, these parts and lib.css, and lock.json
    python3 <toolkit>/ui/take.py handpan --into <app>/lib                 an instrument too: it comes in lib/instruments/, with its layout, instruments.css and the parts that it is made of
    python3 <toolkit>/ui/take.py --into <app>/lib                         the parts of the lock again, at the commit of the clone
    python3 <toolkit>/ui/take.py --check <app>/lib                        exit 1, and the name of each file that is not the one of the lock
    python3 <toolkit>/ui/take.py --engines random --into <app>/engines    an engine, in a folder of its own with its own lock.json. The engines that are there already come too, at the same commit
    python3 <toolkit>/ui/take.py --into <app>/engines                     the engines of the lock again; --check works there too

It takes the files of a commit (HEAD of the clone, or --at), not of the folder: what is not committed does not come. A file that was
edited by hand is not written over, and the call says its name. --check reads only the app's folder: it needs no clone and no network.
"""
import argparse
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

REPO, PATH, ENGINES = "apcanario/toolkit", "ui/lib", "engines"
CLONE = Path(__file__).resolve().parent.parent


def sha(body: bytes) -> str:
    return hashlib.sha256(body).hexdigest()


def locked(into: Path) -> dict:
    lock = into / "lock.json"
    return json.loads(lock.read_text("utf-8")) if lock.exists() else {"files": {}}


def check(into: Path) -> list[str]:
    """What is wrong with the copy, a line for each file."""
    lock = locked(into)
    if not lock["files"]:
        return [f"{into}: no lock.json that names a file"]
    bad = [] if re.fullmatch(r"[0-9a-f]{40}", lock.get("commit", "")) else ["lock.json: `commit` is not a whole commit id"]
    for name, want in lock["files"].items():
        file = into / name
        if not file.is_file():
            bad.append(f"{name}: missing")
        elif sha(file.read_bytes()) != want:
            bad.append(f"{name}: edited by hand. Change it in {REPO} and take it again")
    found = sorted(p.relative_to(into).as_posix() for p in into.rglob("*") if p.is_file())
    return bad + [f"{name}: not in the lock" for name in found if name not in {*lock["files"], "lock.json"}]


def git(clone: Path, *args: str) -> bytes:
    got = subprocess.run(["git", "-C", str(clone), *args], capture_output=True)
    if got.returncode:
        raise SystemExit(f"take.py: git {' '.join(args)}: {got.stderr.decode().strip()}")
    return got.stdout


def made_of(parts: list[str], there: set, clone: Path, commit: str) -> list[str]:
    """The parts, and those that they import: the task cards are made of the disclosure and of the role rows."""
    found, ask = [], list(parts)
    while ask:
        if (name := ask.pop(0)) in found:
            continue
        found.append(name)
        if at := next((f for f in (f"{PATH}/{name}.js", f"{PATH}/instruments/{name}.js") if f in there), None):
            ask += [n for n in re.findall(r"""^import (?:[^'"]* from )?['"]\.{1,2}/([\w-]+)\.js['"];""", git(clone, "show", f"{commit}:{at}").decode(), re.M) if n not in ("core", "frames")]
    return sorted(found) if len(found) > len(parts) else parts


def files_of(parts: list[str], clone: Path, commit: str) -> list[str]:
    """The files of the parts, by the folder that the commit has them in. An instrument is in instruments/, for its import is ../core.js."""
    there = set(git(clone, "ls-tree", "-r", "--name-only", commit, "--", PATH).decode().splitlines())
    parts = made_of(parts, there, clone, commit)
    played = [p for p in parts if f"{PATH}/{p}.js" not in there and f"{PATH}/instruments/{p}.js" in there]
    return ["core.js", *(f"{p}.js" for p in parts if p not in played), "lib.css", *(f"instruments/{p}{end}" for p in played for end in (".js", ".css") if f"{PATH}/instruments/{p}{end}" in there), *([f"instruments/{n}" for n in ("frames.js", "instruments.css") if f"{PATH}/instruments/{n}" in there] if played else [])]


def engines_of(names: list[str], clone: Path, commit: str) -> dict[str, str]:
    """The files of the engines, each with its place in the commit. The interface file and the test stay in the toolkit."""
    there = set(git(clone, "ls-tree", "-r", "--name-only", commit, "--", ENGINES).decode().splitlines())
    lost = [n for n in names if f"{ENGINES}/{n}/{n}.js" not in there]
    if lost:
        has = sorted(p.split("/")[1] for p in there if re.fullmatch(rf"{ENGINES}/([^/]+)/\1\.js", p))
        raise SystemExit(f"take.py: no engine {', '.join(lost)} at {commit[:7]}. There: {', '.join(has) or 'none'}. A file that is not committed does not come")
    return {f"{n}{end}": f"{ENGINES}/{n}/{n}{end}" for n in names for end in (".js", "-native.js") if f"{ENGINES}/{n}/{n}{end}" in there}


def take(parts: list[str], into: Path, clone: Path = CLONE, at: str = "HEAD", engines: bool = False) -> dict:
    lock = locked(into)
    old = lock["files"]
    if not parts and not old:
        raise SystemExit(f"take.py: {into} has no lock.json: name the parts")
    if engines and old and lock.get("path") != ENGINES:
        raise SystemExit(f"take.py: {into} has files of {lock.get('path')}: the engines go to a folder of their own")
    path = ENGINES if engines else lock.get("path", PATH)
    commit = git(clone, "rev-parse", "--verify", f"{at}^{{commit}}").decode().strip()
    # with no name: the parts of the lock. A file that they need since then comes too (instruments/frames.js)
    if path == ENGINES:
        held = [Path(n).stem for n in old if not n.endswith("-native.js")]
        places = engines_of(sorted({*held, *parts}), clone, commit)
    else:
        parts = parts or [Path(n).stem for n in old if n.endswith(".js") and Path(n).stem not in ("core", "frames")]
        if parts and (named := git(clone, "ls-tree", "--name-only", commit, "--", *(f"{ENGINES}/{p}/{p}.js" for p in parts)).decode().split()):
            raise SystemExit(f"take.py: {', '.join(Path(n).stem for n in named)}: an engine, not a part. Say --engines, and a folder of its own")
        places = {n: f"{PATH}/{n}" for n in files_of(sorted(set(parts)), clone, commit)}
    bodies = {n: git(clone, "show", f"{commit}:{place}") for n, place in places.items()}
    # all is read and looked at before one file is written
    mine = [n for n, body in bodies.items() if (into / n).exists() and sha((into / n).read_bytes()) not in (old.get(n), sha(body))]
    if mine:
        raise SystemExit(f"take.py: edited by hand, nothing was written: {', '.join(mine)}. Delete or put back, then take again")
    into.mkdir(parents=True, exist_ok=True)
    for name, body in bodies.items():
        (into / name).parent.mkdir(exist_ok=True)
        (into / name).write_bytes(body)
    lock = {"repo": REPO, "path": path, "commit": commit, "files": {n: sha(body) for n, body in bodies.items()}}
    (into / "lock.json").write_bytes((json.dumps(lock, indent=2) + "\n").encode())
    return lock


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("parts", nargs="*", help="names of parts, with no .js; none: those of the lock")
    where = ap.add_mutually_exclusive_group(required=True)
    where.add_argument("--into", type=Path, metavar="FOLDER")
    where.add_argument("--check", type=Path, metavar="FOLDER")
    ap.add_argument("--engines", action="store_true", help="the names are engines (engines/), not parts of the library")
    ap.add_argument("--at", default="HEAD", metavar="COMMIT")
    args = ap.parse_args(argv)
    if args.into:
        lock = take(args.parts, args.into, at=args.at, engines=args.engines)
        print(f"{args.into} is {lock['commit'][:7]}: {', '.join(lock['files'])}")
    bad = check(args.into or args.check)
    print("\n".join(bad) or "each file is the one of the lock")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
