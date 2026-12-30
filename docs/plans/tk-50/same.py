"""Holds two sets of files of lib-same.spec.ts against each other: python3 same.py <OUTX of the one> <OUTX of the other>. It says what differs, and exits 1 when something other than the role of a hidden item of a menu does."""
import glob
import json
import re
import sys


def norm(line):
    """The attributes in one order, for the order in which they are written is not seen, and no empty class."""
    a = line.split("|")
    names = sorted(x for x in re.split(r" (?=[\w-]+=)", "|".join(a[2:-3])) if x.strip() and x != "class=")
    return "|".join([*a[:2], " ".join(names), *a[-3:]])


one, two = sys.argv[1:3]
bad = 0
for path in sorted(glob.glob(f"{one}-*.json")):
    for stage, old in json.load(open(path)).items():
        new = json.load(open(path.replace(one, two)))[stage]
        pairs = [(norm(p), norm(q)) for p, q in zip(old, new)]
        roles = [(p, q) for p, q in pairs if p != q and "hidden=" in p and re.sub(r" (role=menuitem\w*|tabindex=-1)", "", q) == p]
        other = [(p, q) for p, q in pairs if p != q and (p, q) not in roles]
        bad += len(other) + abs(len(old) - len(new))
        print(path.rsplit("/", 1)[-1], len(old), len(new), "elements,", len(roles), "roles of a hidden item,", len(other), "other")
        for p, q in other[:3]:
            print("  -", p[:300], "\n  +", q[:300])
sys.exit(bad > 0)
