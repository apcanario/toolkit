#!/usr/bin/env python3
"""An app takes files of the behaviour library (ui/lib/) by copy, with a lock that says which commit they come from.

    python3 <toolkit>/ui/take.py choice sheet slider --into <app>/lib     core.js, these parts and lib.css, and lock.json
    python3 <toolkit>/ui/take.py --into <app>/lib                         the parts of the lock again, at the commit of the clone
    python3 <toolkit>/ui/take.py --check <app>/lib                        exit 1, and the name of each file that is not the one of the lock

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

REPO, PATH = "apcanario/toolkit", "ui/lib"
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
    return bad + [f"{p.name}: not in the lock" for p in sorted(into.iterdir()) if p.name not in {*lock["files"], "lock.json"}]


def git(clone: Path, *args: str) -> bytes:
    got = subprocess.run(["git", "-C", str(clone), *args], capture_output=True)
    if got.returncode:
        raise SystemExit(f"take.py: git {' '.join(args)}: {got.stderr.decode().strip()}")
    return got.stdout


def take(parts: list[str], into: Path, clone: Path = CLONE, at: str = "HEAD") -> dict:
    old = locked(into)["files"]
    names = ["core.js", *(f"{p}.js" for p in sorted(set(parts))), "lib.css"] if parts else list(old)
    if not names:
        raise SystemExit(f"take.py: {into} has no lock.json: name the parts")
    commit = git(clone, "rev-parse", "--verify", f"{at}^{{commit}}").decode().strip()
    bodies = {n: git(clone, "show", f"{commit}:{PATH}/{n}") for n in names}
    # all is read and looked at before one file is written
    mine = [n for n, body in bodies.items() if (into / n).exists() and sha((into / n).read_bytes()) not in (old.get(n), sha(body))]
    if mine:
        raise SystemExit(f"take.py: edited by hand, nothing was written: {', '.join(mine)}. Delete or put back, then take again")
    into.mkdir(parents=True, exist_ok=True)
    for name, body in bodies.items():
        (into / name).write_bytes(body)
    lock = {"repo": REPO, "path": PATH, "commit": commit, "files": {n: sha(body) for n, body in bodies.items()}}
    (into / "lock.json").write_bytes((json.dumps(lock, indent=2) + "\n").encode())
    return lock


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("parts", nargs="*", help="names of parts, with no .js; none: those of the lock")
    where = ap.add_mutually_exclusive_group(required=True)
    where.add_argument("--into", type=Path, metavar="FOLDER")
    where.add_argument("--check", type=Path, metavar="FOLDER")
    ap.add_argument("--at", default="HEAD", metavar="COMMIT")
    args = ap.parse_args(argv)
    if args.into:
        lock = take(args.parts, args.into, at=args.at)
        print(f"{args.into} is {lock['commit'][:7]}: {', '.join(lock['files'])}")
    bad = check(args.into or args.check)
    print("\n".join(bad) or "each file is the one of the lock")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
