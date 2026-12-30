#!/usr/bin/env python3
"""The list of the files of a version, with a sha256 for each: ui/files.json. `take.py --tag` asks for it first and believes no file that is not in it.

    python3 ui/files.py --tag ui-v0.1.0                       writes ui/files.json from HEAD (or --at COMMIT)
    python3 ui/files.py --check                               exit 1 when a file of HEAD is not the one of the list
    python3 ui/files.py --tag ui-v0.1.0 --mirror FOLDER       writes the list and its files to FOLDER/ui-v0.1.0/: a place for `take.py --from`, and for a test

To make a version: on `main`, run the first line, commit ui/files.json alone, run --check, and put the tag on that commit. The list names the commit before it,
which has the same files: a file cannot name the commit that it is in. Between two versions the list is old, and that is right.
"""
import argparse
import json
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import take  # noqa: E402

OUT = take.CLONE / take.LIST
# the library, the looks to take, the engines, the licence, and take.py. The looks of the apps (ui/fronts/) are examples and are not in it
WANTED = re.compile(r"ui/lib/(?!README).+|ui/concepts/(?!starter/)[^/]+/((?:components|extra|plain|reader|desk|theme|values|forced)\.css|design/tokens\.css|draw\.js|LICENSE.*|(markup|instruments|fonts)/.+)|engines/([^/]+)/\3(-native)?\.js|LICENSE|ui/take\.py")


def list_of(tag: str, source: take.Clone) -> tuple[dict, dict[str, bytes]]:
    if not re.fullmatch(take.TAG, tag):
        take.stop(f"{tag} is not a tag of the library: it looks like ui-v0.1.0")
    names = sorted(n for n in source.there if WANTED.fullmatch(n))
    if odd := [n for n in names if not take.SAFE.fullmatch(n)]:
        take.stop(f"take.py will not take a file of this name: {odd[0]}")
    with ThreadPoolExecutor(8) as pool:
        bodies = dict(zip(names, pool.map(source.read, names)))
    return {"form": 1, "repo": take.REPO, "tag": tag, "commit": source.commit, "files": {n: take.sha(b) for n, b in bodies.items()}}, bodies


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--tag")
    ap.add_argument("--at", default="HEAD", metavar="COMMIT")
    ap.add_argument("--mirror", type=Path, metavar="FOLDER")
    ap.add_argument("--check", action="store_true")
    args = ap.parse_args(argv)
    source = take.Clone(take.CLONE, args.at)
    if args.check:
        said = json.loads(source.read(take.LIST)) if take.LIST in source.there else take.stop(f"{take.LIST} is not in {source.name}")
        now = list_of(said["tag"], source)[0]["files"]
        bad = [n for n in sorted({*said["files"], *now}) if said["files"].get(n) != now.get(n)]
        print("\n".join(f"{n}: not the one of the list" for n in bad) or f"{len(now)} files of {source.name} are those of {said['tag']}")
        return 1 if bad else 0
    if not args.tag:
        ap.error("--tag, or --check")
    told, bodies = list_of(args.tag, source)
    text = (json.dumps(told, indent=1) + "\n").encode()
    if args.mirror:
        for name, body in {**bodies, take.LIST: text}.items():
            (file := args.mirror / args.tag / name).parent.mkdir(parents=True, exist_ok=True)
            file.write_bytes(body)
    else:
        OUT.write_bytes(text)
    print(f"{args.tag}: {len(bodies)} files of {source.name}, the list has {len(text):,} bytes")
    return 0


if __name__ == "__main__":
    sys.exit(main())
