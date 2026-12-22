#!/usr/bin/env python3
"""Three visual directions of one product, each a whole front folder, checked and shown beside each other. Python 3.11+, Node 22.

    directions.py <folder> [--only A] [--out <folder>/out]

<folder> holds directions.toml and A/, B/, C/: README.md says what is in them. Writes overview.png, live.html (one page for a phone:
all parts of the three looks, live), A.png and A-wide.png for each look, report.json, and what lock.py reads. --only: one look while you draw it.
Exit 1 when a direction fails a check: it is then not shown, and the output says which one and why. Exit 2 when an input cannot be read or a tool did not run.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
import tempfile
import tomllib
from html import escape
from pathlib import Path

import front as looks
from check import HERE, TOOLKIT, Broken, fault_line, file_findings, front_check, merged, run, word_findings

LETTERS = ("A", "B", "C")
WORDS = ("roles", "rules", "never")


class Bad(Exception):
    """The input as a whole cannot be used."""


def read_config(folder: Path, letters) -> dict:
    try:
        conf = tomllib.loads((folder / "directions.toml").read_text(encoding="utf-8"))
    except (OSError, tomllib.TOMLDecodeError) as e:
        raise Bad(f"directions.toml: {e}")
    if not conf.get("product"):
        raise Bad("directions.toml: needs product")
    for l in letters:
        if missing := [k for k in ("name", "idea") if not conf.get(l, {}).get(k)]:
            raise Bad(f"directions.toml: [{l}] needs {' and '.join(missing)}")
        if not (folder / l).is_dir():
            raise Bad(f"{l}/: no such folder; a direction is a whole front folder (design/README.md, 1)")
    return conf


def copy_look(source: Path, to: Path) -> None:
    shutil.copytree(source, to, ignore=shutil.ignore_patterns("node_modules", "out", "tokens.css", "app.css", "__pycache__", ".DS_Store"))


def check(folder: Path, letters, report: dict) -> list[dict]:
    """All checks of the looks that have complete files, into the report. The shares of equal styles come back."""
    whole = []
    for l in letters:
        report[l]["failures"] += file_findings(folder / l, l)
        if not [f for f in report[l]["failures"] if "is not there" in f]:
            whole.append(l)
    if not whole:
        return []
    with tempfile.TemporaryDirectory() as tmp:
        beside = Path(tmp) / "fronts"
        for l in whole:
            copy_look(folder / l, beside / l)
        # the looks that exist are beside them: a direction is no copy of one of those
        for other in sorted((TOOLKIT / "ui/fronts").glob("*/app.toml")):
            copy_look(other.parent, beside / other.parent.name)
        got = front_check([beside / l for l in whole])
        faults = merged(got["faults"])
        # of two that are one, neither is a direction
        faults += [{**f, "look": f["twin"], "reason": f["reason"].replace(f"as in {f['twin']} ", f"as in {f['look']} ")} for f in faults if f.get("twin") in whole]
        for f in faults:
            if f["look"] not in report:
                raise Broken(f"ui/front-check.mjs: {f['look']} {fault_line(f)}")
            report[f["look"]]["failures"].append(fault_line(f).strip())
    drawn = [l for l in whole if not any(re.search(r"(?:^| )(?:missing|script): |tokens.json", f) for f in report[l]["failures"])]
    if drawn:   # with a part that is not there, there is no page
        with tempfile.TemporaryDirectory() as tmp:
            page = Path(tmp) / "parts.html"
            page.write_text(looks.page({l: folder / l for l in drawn}, "words"), encoding="utf-8")
            for l, found in word_findings(page, drawn).items():
                report[l]["failures"] += found
    return got["alike"]


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("folder", type=Path)
    ap.add_argument("--only", choices=LETTERS, action="append", help="this look and no other; can stand more than once")
    ap.add_argument("--out", type=Path)
    args = ap.parse_args(argv)
    folder, out, letters = args.folder.resolve(), (args.out or args.folder / "out").resolve(), tuple(l for l in LETTERS if not args.only or l in args.only)
    try:
        if out.exists() and any(out.iterdir()) and not any((out / n).exists() for n in (".directions", "report.json")):
            raise Bad(f"{out}: not empty, and not a folder of this tool; nothing was deleted")
        conf = read_config(folder, letters)
        # a picture of an older run must never stand beside a new report
        shutil.rmtree(out, ignore_errors=True)
        out.mkdir(parents=True)
        (out / ".directions").touch()      # says whose folder this is, also when the run breaks
        report = {l: {"name": conf[l]["name"], "idea": conf[l]["idea"], "ok": False, "failures": []} for l in letters}
        shares = check(folder, letters, report)
        for l in letters:
            report[l]["ok"] = not report[l]["failures"]
        shown = [l for l in letters if report[l]["ok"]]
        near = max((s for s in shares if set(s["looks"]) <= set(letters)), key=lambda s: s["share"], default=None)
        said = {l: {k: conf[l].get(k, [] if k in WORDS else "") for k in ("name", "idea", *WORDS)} for l in letters}
        (out / "report.json").write_text(json.dumps({"product": conf["product"], "about": conf.get("about", ""), "whole": letters == LETTERS, "directions": report,
                                                     "words": said, "alike": shares}, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
        if shown:
            for l in shown:
                copy_look(folder / l, out / l)
            gone = "".join(f'<p class="gone"><b>{l} is not shown.</b> {escape(report[l]["name"])} failed {len(report[l]["failures"])} check(s).</p>' for l in letters if l not in shown)
            (out / "live.html").write_text(looks.page({l: out / l for l in shown}, conf["product"], conf.get("about", ""), said, gone), encoding="utf-8")
            code, text = run("node", HERE / "shots.mjs", out)
            if code:
                raise Broken(f"the pictures were not made:\n{text[-1500:]}")
    except (Bad, Broken) as e:
        print(f"directions: {e}", file=sys.stderr)
        return 2
    for l in letters:
        r = report[l]
        print(f"{l} {r['name']}: {'shown' if r['ok'] else 'NOT SHOWN, ' + str(len(r['failures'])) + ' failure(s)'}")
        for line in r["failures"]:
            print(f"  {line}")
    if near:
        print(f"most alike: {near['looks'][0]} and {near['looks'][1]}, {near['part']}: {near['share']:.0%} of the styles are equal (a failure from 80 %)")
    print(f"directions: {len(shown)} of {len(letters)} shown; {out}")
    return 0 if len(shown) == len(letters) else 1


if __name__ == "__main__":
    sys.exit(main())
