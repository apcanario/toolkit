#!/usr/bin/env python3
"""The switchboard: one page with the parts of ui/lib/ in the look of each folder of ui/fronts/.

python3 ui/gallery/board_build.py --one-file    writes out/switchboard.html: fonts, styles and script inside, no request
Needs Python 3.11 and Node (tokens/build.mjs prints the tokens). A new folder in ui/fronts/ appears with no change here.
"""
import argparse
import base64
import json
import re
import subprocess
import tempfile
import tomllib
from html import escape
from pathlib import Path

import front_tokens

HERE = Path(__file__).resolve().parent
UI = HERE.parent
OUT = HERE / "out" / "switchboard.html"
PARTS = ["button", "choice", "switch", "slider", "tabs", "sheet", "disclosure", "pager", "field", "card", "row", "toast"]  # the order of the grid
FIRST = ["esc", "ram"]  # the others follow by name
MODES = ["light", "dark"]


def tokens_css(front: Path) -> str:
    if why := front_tokens.stale(front):
        raise SystemExit(f"{front.name}: {why}")
    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp) / "tokens.css"
        subprocess.run(["node", UI.parent / "tokens" / "build.mjs", front / "design" / "tokens.json", out], check=True, stdout=subprocess.DEVNULL)
        return out.read_text("utf-8")


def small(css: str) -> str:
    """No comments and no line indents: the page carries them for nobody."""
    return re.sub(r"\n\s*", "\n", re.sub(r"/\*.*?\*/", "", css, flags=re.S)).strip()


def for_document(css: str, front: Path) -> tuple[str, str]:
    """(rules that only work at document level, the rest). @font-face and @property do nothing in a shadow tree."""
    rule = re.compile(r"@(?:font-face|property)\b[^{]*\{[^{}]*\}\s*")
    faces = "".join(rule.findall(css))
    faces = re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((front / m[1]).read_bytes()).decode(), faces)
    return faces, rule.sub("", css)


def colour(css: str, name: str) -> str:
    """The value of a colour token, for the dots of the switch."""
    found = re.search(rf"--{re.escape(name)}:\s*([^;]+);", css)
    if not found:
        raise SystemExit(f"roles.json names --{name}, which the tokens do not have")
    return found[1]


def dots(css: str, roles: dict) -> dict:
    blocks = {m[1] or "": m[2] for m in re.finditer(r':host(?:\(\[data-mode="(\w+)"\]\))?\s*\{([^}]*)\}', css)}
    # the later declaration wins, so the block of the mode is read first
    return {mode: [colour(blocks.get(mode, "") + blocks[""], roles[r]) for r in ("ground", "text", "accent")] for mode in MODES}


def read_front(front: Path) -> tuple[str, dict]:
    tokens, app = tokens_css(front), tomllib.loads((front / "app.toml").read_text("utf-8"))
    document, css = for_document((front / "components.css").read_text("utf-8"), front)
    markup = {p: re.sub(r"\s*\n\s*", "", (front / "markup" / f"{p}.html").read_text("utf-8")) for p in PARTS}
    return small(document), {
        "name": app["name"], "css": small(tokens + css), "markup": markup, "new": app["new"],
        "dots": dots(tokens, json.loads((front / "roles.json").read_text("utf-8"))),
    }


def script() -> str:
    """The modules of the library and board.js as one classic script: each file in a function of its own."""
    out = []
    for path in [UI / "lib" / "core.js", *(f for p in PARTS if (f := UI / "lib" / f"{p}.js").exists()), HERE / "board.js"]:
        code = path.read_text("utf-8")
        code = re.sub(r"^import '\./[\w-]+\.js';\n", "", code, flags=re.M)
        code = re.sub(r"^import (\{[^}]*\}) from '\./([\w-]+)\.js';", r"const \1 = $\2;", code, flags=re.M)
        names = re.findall(r"^export (?:const|function) (\w+)", code, flags=re.M)
        code = re.sub(r"^export ", "", code, flags=re.M)
        if re.search(r"^\s*(?:import|export)\b", code, flags=re.M):
            raise SystemExit(f"{path.name}: an import or export that this build does not read")
        out.append(f"const ${path.stem} = (() => {{\n{code}return {{ {', '.join(names)} }};\n}})();")
    return "'use strict';\n{\n" + "\n".join(out) + "\n}"


def build() -> str:
    folders = {p.parent.name: p.parent for p in (UI / "fronts").glob("*/app.toml")}
    order = [n for n in FIRST if n in folders] + sorted(set(folders) - set(FIRST))
    fronts, document = {}, []
    for name in order:
        rules, fronts[name] = read_front(folders[name])
        document.append(rules)
    registered = re.findall(r"@property (--[\w-]+)", "".join(document))
    if twice := {n for n in registered if registered.count(n) > 1}:
        raise SystemExit(f"@property is for the whole page: two front ends register {', '.join(sorted(twice))}")
    bare = {p: (UI / "lib" / "parts" / f"{p}.html").read_text("utf-8").strip() for p in PARTS}
    data = {"lib": small((UI / "lib" / "lib.css").read_text("utf-8")), "frame": small((HERE / "frame.css").read_text("utf-8")), "fronts": fronts}
    fill = {
        "page_css": small((HERE / "page.css").read_text("utf-8")) + "\n" + "\n".join(document),
        "looks": str(len(order)),
        "count": str(len(PARTS)),
        "switches": "".join(f'<button class="switch" type="button" data-el="item" value="{n}"><kbd aria-hidden="true">{i}</kbd>{escape(fronts[n]["name"])}<span class="dots" data-of="{n}" aria-hidden="true"><i></i><i></i><i></i></span></button>' for i, n in enumerate(order, 1)),
        "cells": "".join(f'<div data-item="{p}" style="--item:{p}"><div data-cell="{p}">{bare[p]}</div><slot name="{p}"></slot></div>' for p in PARTS),
        "captions": "".join(f'<h2 class="cap" slot="{p}">{p.capitalize()}<span></span></h2>' for p in PARTS),
        "fronts": json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c"),
        "script": script(),
    }
    return re.sub(r"\{(%s)\}" % "|".join(fill), lambda m: fill[m[1]], (HERE / "board.template").read_text("utf-8"))


def main() -> None:
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("--one-file", action="store_true", required=True, help="the only form until step S9 builds the page for the portfolio")
    args.parse_args()
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(build(), "utf-8")
    print(f"{OUT.relative_to(UI.parent)}: {OUT.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
