#!/usr/bin/env python3
"""The token file of a front end, made from the token file of its app. Nobody writes it by hand.

    python3 ui/gallery/front_tokens.py                       writes ui/fronts/*/design/tokens.json and tokens.css
    python3 ui/gallery/front_tokens.py --check               exit 1 when one is not what its sources give (board_build.py asks this too)
    python3 ui/gallery/front_tokens.py --app esc <clone>     compares with the app as it is now: says each name that differs, exit 1
    python3 ui/gallery/front_tokens.py --app esc <clone> --take    takes the app's file, its commit and its hash, and writes

`tokens.css` is `tokens.json` printed by tokens/build.mjs: a site takes it with no Node.

Two sources in design/: `app.tokens.json` is the app's own file, byte for byte. `gallery.json` says where it comes from
(`source`) and holds only what the gallery needs beside it: `mode` (what the app's base set is), `add` (a name that the app writes as a literal, or does not have), `change` (a name with another
value here), `other` (the mode that the app does not have). `add` and `change` say why.
Of the app only the set of :root is taken: a set of one of its elements holds sizes of a screen, not of a tile.
"""
import argparse
import hashlib
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

FRONTS = Path(__file__).resolve().parent.parent / "fronts"
NS = "com.apcanario.toolkit"


def token(css: str) -> dict:
    """A token from its CSS text: a colour by its parts, all else as text."""
    own = {"$extensions": {NS: {"css": css}}}
    if m := re.fullmatch(r"#([0-9a-fA-F]{6})", css):
        parts, alpha = [int(m[1][i:i + 2], 16) for i in (0, 2, 4)], None
    elif m := re.fullmatch(r"rgba\((\d+), (\d+), (\d+), ([\d.]+)\)", css):
        parts, alpha = [int(m[i]) for i in (1, 2, 3)], float(m[4])
    elif m := re.fullmatch(r"([\d.]+)(px|m?s)", css):
        return {"$type": "dimension" if m[2] == "px" else "duration", "$value": {"value": float(m[1]) if "." in m[1] else int(m[1]), "unit": m[2]}, **own}
    else:
        return {"$type": "string", "$value": css}
    value = {"colorSpace": "srgb", "components": [round(p / 255, 4) for p in parts], "hex": "#%02x%02x%02x" % tuple(parts)}
    if alpha is not None:
        value["alpha"] = alpha
    return {"$type": "color", "$value": value, **own}


def names(doc: dict, which: str) -> dict:
    """name -> (tier, token) of one set."""
    return {n: (tier, t) for tier, group in doc["sets"][which].items() for n, t in group.items() if not n.startswith("$")}


def made(front: Path) -> str:
    app, own = (json.loads((front / "design" / f).read_text("utf-8")) for f in ("app.tokens.json", "gallery.json"))
    mode, other = own["mode"], {"dark": "light", "light": "dark"}[own["mode"]]
    ext = app["$extensions"][NS]
    base = json.loads(json.dumps(app["sets"][ext.get("base", "light")]))
    have = {n: tier for n, (tier, _) in names(app, ext.get("base", "light")).items()}
    for name, (css, _) in own.get("change", {}).items():
        base[have[name]][name] = token(css)
    for name, (css, _) in own.get("add", {}).items():
        if name in have:
            raise SystemExit(f"{front.name}: `add` names --{name}, which the app has now: take it out, or move it to `change`")
        base.setdefault("semantic", {})[name] = token(css)
        have[name] = "semantic"
    # @font-face is for the whole page, so a family has the name of the front end
    for name in ("font", "font-display", "head", "body"):
        if name in have:
            families = [f"{front.name}/{base[have[name]][name]['$value'][0]}", *base[have[name]][name]["$value"][1:]]
            base[have[name]][name] = {"$type": "fontFamily", "$value": families, "$extensions": {NS: {"css": ", ".join([f'"{families[0]}"', *families[1:]])}}}
    over = {}
    for name, css in own["other"].items():
        if name not in have:
            raise SystemExit(f"{front.name}: `other` names --{name}, which the base does not have")
        over.setdefault(have[name], {})[name] = token(css)
    doc = {
        "$description": "Made by ui/gallery/front_tokens.py from app.tokens.json and gallery.json. Do not edit.",
        "$extensions": {NS: {
            "format": ext["format"],
            "targets": [{"set": mode, "at": [], "selector": ":host"}, {"set": other, "at": [], "selector": f':host([data-mode="{other}"])'}],
            "pairs": own["pairs"], **({"base": mode} if mode == "dark" else {})}},
        "sets": {mode: base, other: over},
    }
    return json.dumps(doc, ensure_ascii=False, indent=1) + "\n"


def printed(front: Path) -> str:
    """tokens.json as custom properties."""
    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp) / "tokens.css"
        subprocess.run(["node", FRONTS.parent.parent / "tokens" / "build.mjs", front / "design" / "tokens.json", out], check=True, stdout=subprocess.DEVNULL)
        return out.read_text("utf-8")


def write(front: Path) -> None:
    (front / "design" / "tokens.json").write_text(made(front), "utf-8")
    (front / "design" / "tokens.css").write_text(printed(front), "utf-8")


def commit_of(clone: Path) -> str:
    return subprocess.run(["git", "-C", clone, "rev-parse", "HEAD"], check=True, capture_output=True, text=True).stdout.strip()


def stale(front: Path) -> str:
    """Why the token file of a front end is not right, or nothing."""
    design = front / "design"
    if not (design / "gallery.json").exists():
        return ""  # a look with no app behind it writes its own tokens.json
    want = json.loads((design / "gallery.json").read_text("utf-8"))["source"]["sha256"]
    if hashlib.sha256((design / "app.tokens.json").read_bytes()).hexdigest() != want:
        return "app.tokens.json is not the app's file (its hash is not the one in gallery.json)"
    out = design / "tokens.json"
    if not out.exists() or out.read_text("utf-8") != made(front):
        return "tokens.json is not what its sources give: run python3 ui/gallery/front_tokens.py"
    css = design / "tokens.css"
    return "" if css.exists() and css.read_text("utf-8") == printed(front) else "tokens.css is not what tokens.json gives: run python3 ui/gallery/front_tokens.py"


def flat(doc: dict) -> dict:
    return {f"{s} --{n}" if len(doc["sets"]) > 1 else f"--{n}": t.get("$value") for s in doc["sets"] for n, (_, t) in names(doc, s).items()}


def against(front: Path, clone: Path, take: bool) -> int:
    source, mine = json.loads((front / "design" / "gallery.json").read_text("utf-8")), front / "design" / "app.tokens.json"
    theirs = clone / source["source"]["file"]
    if theirs.read_bytes() == mine.read_bytes():
        print(f"{front.name}: equal to the app")
        return 0
    old, new = (flat(json.loads(p.read_text("utf-8"))) for p in (mine, theirs))
    for name in sorted(old.keys() | new.keys()):
        if old.get(name) != new.get(name):
            print(f"{front.name}: {name}: {json.dumps(old.get(name, 'not there'), ensure_ascii=False)} -> {json.dumps(new.get(name, 'not there'), ensure_ascii=False)}")
    if not take:
        print(f"{front.name}: the app has another token file. --take takes it")
        return 1
    mine.write_bytes(theirs.read_bytes())
    commit = commit_of(clone)
    source["source"].update(commit=commit, sha256=hashlib.sha256(mine.read_bytes()).hexdigest())
    (front / "design" / "gallery.json").write_text(json.dumps(source, ensure_ascii=False, indent=2) + "\n", "utf-8")
    write(front)
    print(f"{front.name}: taken at {commit[:7]}. Look at the board: the gallery's own values did not change")
    return 0


def main() -> int:
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("--check", action="store_true")
    args.add_argument("--app", nargs=2, metavar=("NAME", "CLONE"))
    args.add_argument("--take", action="store_true")
    a = args.parse_args()
    if a.app:
        return against(FRONTS / a.app[0], Path(a.app[1]), a.take)
    fronts, bad = sorted(p.parent.parent for p in FRONTS.glob("*/design/gallery.json")), 0
    for front in fronts:
        if a.check:
            if why := stale(front):
                print(f"{front.name}: {why}")
                bad = 1
        else:
            write(front)
    print(f"{len(fronts)} front ends: {'a difference' if bad else 'equal to their sources' if a.check else 'written'}")
    return bad


if __name__ == "__main__":
    sys.exit(main())
