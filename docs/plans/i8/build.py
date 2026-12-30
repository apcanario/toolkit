#!/usr/bin/env python3
"""The page of the second world: in each look the filter rail, the two spheres in one place with their arcs, and the picked card, tied by the events of the parts. One file and no request.

    python3 docs/plans/i8/build.py            writes docs/plans/i8/world2.html
    python3 docs/plans/i8/build.py --check    exit 1 when the file is not the one that the sources give

It reads a look as the switchboard does (ui/gallery/board_build.py: read_played), so a drawing here is the drawing there. The data are those of the switchboard (ui/gallery/board_data.js: beds, kitchen).
The small tree, the modules in one script and the dressing are those of the pages before (docs/plans/i1/build.py, i3/build.py). Needs Python 3.11, and Node for the tokens.
"""
import importlib.util
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent


def by_hand(folder: Path) -> dict:
    """The parts that the base draws in the four since AR-22.3 and AR-22.4: this page keeps the drawings by hand."""
    old = HERE.parent / "ar-22" / "by-hand" / folder.name
    # the two spheres of one place take the drawing of the sphere, as in read_played() of board_build.py
    line, held = lambda p: re.sub(r"\s*\n\s*", "", (old / f"{p}.html").read_text("utf-8")), lambda p: ["sphere"] if p == "sphere-swap" else []
    return {p: {"html": line(p).replace('<div data-el="sphere"></div>', line("sphere")), "css": board.small("\n".join(board.for_document((old / f"{n}.css").read_text("utf-8"))[1] for n in [*held(p), p]))} for p in PARTS if (old / f"{p}.css").exists()}


def other(step: str):
    spec = importlib.util.spec_from_file_location(f"page_{step}", HERE.parent / step / "build.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


pads = other("i3")
pan, board, UI, LIB = pads.pan, pads.board, pads.UI, pads.LIB
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
LOOKS = [("Apps", [f"fronts/{n}" for n in ORDER["looks"]]), ("Playground systems", [f"concepts/{n}" for n in ORDER["concepts"]])]
WORDS = {"grv": "groovebox", "wado": "wado-ryu"}
MANY = {"sphere"}  # the look has one place for both
PARTS = ("filter-rail", "sphere-swap", "picked-card")
MODULES = ("sphere", "sphere-swap", "picked-card", "filter-rail")
key = lambda name: name.replace("-", "_")


def dress(bare: str, look: str) -> str:
    """The part in the markup of a look: an element with data-el is a place, and the element of the part takes its classes and stands there. The n-th of a name goes to the n-th place; when the look has one place for them, it is for each."""
    def fill(node, scope):
        tag, attrs, inside = node
        name, used = attrs.get("data-el"), {}
        if name:
            tag, attrs, inside = scope[0], {**scope[1], "class": attrs.get("class", "")}, [*(c for c in scope[2] if isinstance(c, str) and (c.strip() or not inside)), *inside]
            if not attrs["class"]:
                del attrs["class"]
        out = []
        for child in inside:
            own = None if isinstance(child, str) else child[1].get("data-el")
            if not own:
                out.append(child if isinstance(child, str) else fill(child, scope))
                continue
            places = [n for n in pan.finds(scope, own)]
            some = places if own in MANY else places[used.get(own, 0):][:1]
            used[own] = used.get(own, 0) + 1
            out += [fill(child, one) for one in some]
        return [tag, attrs, out]

    root, top = pan.Tree(look).root, pan.Tree(bare).root[2][0]
    return pan.printed(["", {}, [fill(n, top) if n[1].get("data-el") == top[1]["data-el"] else n for n in root[2]]])


def module(path: Path, name: str) -> str:
    """pan.module() for a file that gives an import another name, or that imports a part only to have it there."""
    code = pan.module(path, name)
    code = re.sub(r"^const (\{[^}]*\}) = \$", lambda m: f"const {re.sub(r'(\w+) as (\w+)', r'\1: \2', m[1])} = $", code, flags=re.M)
    return re.sub(r"^import '[^']+';\n", "", code, flags=re.M)


def cell(name: str, part: str, drawn: dict, lib: str, tokens: str) -> str:
    markup = dress((LIB / f"{part}.html").read_text("utf-8"), drawn["html"])
    return f'<div class="host" data-look="{name}" data-kind="{part}"><template shadowrootmode="open"><style>:host{{all:initial;display:block;height:100%;container-type:size}}[hidden]{{display:none!important}}\n{lib}\n{tokens}{drawn["css"]}</style>{markup}</template></div>'


def page() -> str:
    lib = board.small("".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", *(f"instruments/{p}.css" for p in MODULES))))
    head, sections, names = [], [], []
    script = [module(UI / "lib" / "core.js", "core"), module(LIB / "frames.js", "frames"), *(module(LIB / f"{p}.js", key(p)) for p in MODULES), module(UI / "gallery" / "board_data.js", "data")]
    for group, folders in LOOKS:
        cells = []
        for path in folders:
            folder = UI / path
            css, drawn = (folder / "components.css").read_text("utf-8"), {**by_hand(folder), **board.read_played(folder, list(PARTS))}
            if len(drawn) < len(PARTS):
                continue
            head.append(pan.faces(folder, css))
            tokens = board.small(board.tokens_css(folder, True) + board.for_document(css)[1])
            cells.append(f'<figure data-look="{folder.name}"><figcaption>{WORDS.get(folder.name, folder.name)}</figcaption>{"".join(cell(folder.name, p, drawn[p], lib, tokens) for p in PARTS)}</figure>')
            script.append(module(next(f for f in (folder / "instruments" / "sphere.js", HERE.parent / "ar-22" / "by-hand" / folder.name / "sphere.js") if f.exists()), f"{folder.name}_sphere"))
            names.append(f'{folder.name}: ${folder.name}_sphere.look')
        if cells:
            sections.append(f'<section aria-label="{group}"><h2>{group}</h2><div class="row">{"".join(cells)}</div></section>')
    script.append(f"const LOOKS = {{ {', '.join(names)} }};\n" + (HERE / "page.js").read_text("utf-8"))
    fill = {"css": (HERE / "page.css").read_text("utf-8").strip(), "faces": "\n".join(head), "body": "\n".join(sections), "script": "'use strict';\n{\n" + "\n".join(script) + "\n}"}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out, text = HERE / "world2.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == text else f"{out.name} is not the one that the sources give: run {Path(__file__).name}")
    out.write_text(text, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
