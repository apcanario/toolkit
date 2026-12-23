#!/usr/bin/env python3
"""Three visual directions of one product, each a whole front folder, checked and shown beside each other. Python 3.11+, Node 22.

    directions.py <folder> [--only A] [--out <folder>/out]

<folder> holds directions.toml and A/, B/, C/: README.md says what is in them. Writes overview.png, live.html (one page for a phone:
all parts of the three looks, live), A.png and A-wide.png for each look, report.json, and what lock.py reads.
--only: one look while you draw it, in a folder of its own (<folder>/out/only-A); it is drawn also when it fails a check.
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


def step(text: str) -> None:
    print(f"directions: {text}", file=sys.stderr, flush=True)


def check(folder: Path, letters, report: dict) -> tuple[list[dict], list[str]]:
    """All checks of the looks that have complete files, into the report. Back come the shares of equal styles, and the looks that a browser can show."""
    whole = []
    for l in letters:
        report[l]["failures"] += file_findings(folder / l, l)
        if not [f for f in report[l]["failures"] if "is not there" in f]:
            whole.append(l)
    if not whole:
        return [], []
    with tempfile.TemporaryDirectory() as tmp:
        beside = Path(tmp) / "fronts"
        for l in whole:
            copy_look(folder / l, beside / l)
        # the looks that exist are beside them: a direction is no copy of one of those
        for other in sorted([*(TOOLKIT / "ui/fronts").glob("*/app.toml"), *(TOOLKIT / "ui/concepts").glob("*/app.toml")]):
            copy_look(other.parent, beside / other.parent.name)
        step(f"the front check of {', '.join(whole)} (up to a minute)")
        got = front_check([beside / l for l in whole])
        faults = merged(got["faults"])
        # of two that are one, neither is a direction
        faults += [{**f, "look": f["twin"], "reason": f["reason"].replace(f"as in {f['twin']} ", f"as in {f['look']} ")} for f in faults if f.get("twin") in whole]
        for a, b in ((a, b) for a in whole for b in whole if a != b):
            if len(same := looks.same_drawing(folder / a, folder / b)) >= looks.SAME_DRAWING:
                report[a]["failures"].append(f"alike: {len(same)} parts have the elements of {b}, one for one ({', '.join(same)}): other colours, sizes and faces on one drawing are one look")
        for f in faults:
            if f["look"] not in report:
                raise Broken(f"ui/front-check.mjs: {f['look']} {fault_line(f)}")
            report[f["look"]]["failures"].append(fault_line(f).strip())
    drawn = [l for l in whole if not any(re.search(r"(?:^| )(?:missing|script): |(?:design/tokens|roles)\.json|app\.toml", f) for f in report[l]["failures"])]
    if drawn:   # with a part that is not there, there is no page
        with tempfile.TemporaryDirectory() as tmp:
            step("the words of each control, from 320 to 1440 px")
            page = Path(tmp) / "parts.html"
            page.write_text(looks.page({l: folder / l for l in drawn}, "words"), encoding="utf-8")
            for l, found in word_findings(page, drawn).items():
                report[l]["failures"] += found
    return got["alike"], drawn


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("folder", type=Path)
    ap.add_argument("--only", choices=LETTERS, action="append", help="this look and no other; can stand more than once")
    ap.add_argument("--out", type=Path)
    args = ap.parse_args(argv)
    folder, letters = args.folder.resolve(), tuple(l for l in LETTERS if not args.only or l in args.only)
    out = (args.out or folder / "out" / (f"only-{''.join(letters)}" if args.only else "")).resolve()
    try:
        mine = {out, *([folder / "out"] if not args.out else [])}
        for place in mine:
            if folder == place or place in folder.parents or any(place == folder / l or folder / l in place.parents for l in LETTERS):
                raise Bad(f"{place}: the looks are in it or it is in a look; name another folder for --out")
            if place.exists() and any(place.iterdir()) and not (place / ".directions").is_file():
                raise Bad(f"{place}: not empty, and not a folder of this tool; nothing was deleted")
        conf = read_config(folder, letters)
        # a picture of an older run must never stand beside a new report
        shutil.rmtree(out, ignore_errors=True)
        out.mkdir(parents=True)
        for ours in mine:
            (ours / ".directions").touch()      # says whose folder this is, also when the run breaks
            (ours / ".gitignore").write_text("*\n", encoding="utf-8")      # made files: no commit takes them
        report = {l: {"name": conf[l]["name"], "idea": conf[l]["idea"], "ok": False, "failures": []} for l in letters}
        shares, whole = check(folder, letters, report)
        for l in letters:
            report[l]["ok"] = not report[l]["failures"]
        shown = [l for l in letters if report[l]["ok"]]
        drawn = whole if args.only else shown      # who draws a look needs to see what is wrong in it
        for l in letters:
            report[l]["drawn"] = l in drawn
        near = max((s for s in shares if set(s["looks"]) <= set(letters)), key=lambda s: s["share"], default=None)
        said = {l: {k: conf[l].get(k, [] if k in WORDS else "") for k in ("name", "idea", *WORDS)} for l in letters}
        (out / "report.json").write_text(json.dumps({"product": conf["product"], "about": conf.get("about", ""), "whole": letters == LETTERS, "directions": report,
                                                     "words": said, "alike": shares}, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
        if drawn:
            for l in drawn:
                copy_look(folder / l, out / l)
            step("the pictures")
            gone = "".join(f'<p class="gone"><b>{l} is not shown.</b> {escape(report[l]["name"])} failed {len(report[l]["failures"])} check(s).</p>' for l in letters if l not in drawn)
            (out / "live.html").write_text(looks.page({l: out / l for l in drawn}, conf["product"], conf.get("about", ""), said, gone), encoding="utf-8")
            code, text = run("node", HERE / "shots.mjs", out)
            if code:
                raise Broken(f"the pictures were not made:\n{text[-1500:]}")
    except (Bad, Broken) as e:
        print(f"directions: {e}", file=sys.stderr)
        return 2
    for l in letters:
        r = report[l]
        print(f"{l} {r['name']}: {'shown' if r['ok'] else ('FAILED, drawn for you only, ' if r['drawn'] else 'NOT SHOWN, ') + str(len(r['failures'])) + ' failure(s)'}")
        for line in r["failures"]:
            print(f"  {line}")
    if near:
        print(f"most alike: {near['looks'][0]} and {near['looks'][1]}, {near['part']}: {near['share']:.0%} of the styles are equal (a failure from 80 %)")
    print(f"directions: {len(shown)} of {len(letters)} {'pass' if args.only else 'shown'}; {out}")
    return 0 if len(shown) == len(letters) else 1


if __name__ == "__main__":
    sys.exit(main())
