#!/usr/bin/env python3
"""The page of the eight reading parts, in each look: pick a look, or a part, or both. One file and no request.

    python3 docs/plans/lib-learn/build.py            writes docs/plans/lib-learn/reading.html
    python3 docs/plans/lib-learn/build.py --check    exit 1 when the file is not the one that the sources give

It reads of a look what the front check reads (tokens, components.css, reader.css, markup, fonts). The markup is dressed here, as the switchboard does it.
Needs Python 3.11, and Node for the tokens.
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
UI = HERE.parents[2] / "ui"
sys.path.insert(0, str(UI / "gallery"))
import board_build as board  # noqa: E402

ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
LOOKS = [f"fronts/{n}" for n in ORDER["looks"]] + [f"concepts/{n}" for n in ORDER["concepts"]]
WORDS = {"grv": "groovebox", "wado": "wado-ryu"}
# a tile of the page: the part, its name, its height, what a hand can do there. Two parts have a second tile: page.js puts them in the state that its name says
TILES = {
    "drawer": ("drawer", "Drawer", 360, "It is open. Fold a group, or close it"),
    "drawer-side": ("drawer", "Drawer at the side", 360, "Where there is room, it stands in the page"),
    "reader": ("reader", "Reader", 300, "Next, back, or the list in the bar"),
    "reader-list": ("reader", "Reader, its list open", 480, "Pick a step, or the whole text"),
    "contents": ("contents", "Contents", 210, "Scroll the text: the mark goes along"),
    "wide": ("wide", "Wide drawing", 150, "Move it sideways: the edge says where more is"),
    "copy": ("copy", "Copy", 176, "It copies, and says so"),
    "continue": ("continue", "Continue", 104, "Tap it, and there is no last page: begin"),
    "theme": ("theme", "Theme", 96, "Dark and light, here for this tile"),
    "questions": ("questions", "Questions", 270, "Think, then open the answer"),
}
MODULES = ["core", "button", "disclosure", "contents", "reader", "drawer", "continue", "wide", "copy", "theme"]
LAYOUTS = ["lib.css", "drawer.css", "reader.css", "wide.css", "copy.css"]


def dressed(folder: Path, part: str) -> str:
    line = lambda f: re.sub(r"\s*\n\s*", "", f.read_text("utf-8"))
    return board.in_cell(part, board.board_still.dress(line(UI / "lib" / "parts" / f"{part}.html"), board.drawn_by(folder, [part])[0][part]))


def look(path: str) -> dict:
    folder = UI / path
    css = board.tokens_css(folder, True) + "".join(board.for_document((folder / f).read_text("utf-8"))[1] for f in ("components.css", "reader.css") if (folder / f).exists())
    return {"name": WORDS.get(folder.name, folder.name), "css": board.small(css) + board.drawn_by(folder, [*dict.fromkeys(t[0] for t in TILES.values())])[1], "html": {p: dressed(folder, p) for p in dict.fromkeys(t[0] for t in TILES.values())}}


def faces(path: str) -> str:
    folder = UI / path
    return board.inside(board.Look(folder.name, "", folder, {}, "", board.for_document((folder / "components.css").read_text("utf-8"))[0], {}, {}))


def page() -> str:
    lib = board.small("".join((UI / "lib" / f).read_text("utf-8") for f in LAYOUTS))
    data = {"lib": lib, "looks": {Path(p).name: look(p) for p in LOOKS}, "tiles": {k: {"part": p, "name": n, "high": h, "say": s} for k, (p, n, h, s) in TILES.items()}}
    option = lambda value, text: f'<option value="{value}">{text}</option>'
    group = lambda name, places: f'<optgroup label="{name}">{"".join(option(n, WORDS.get(n, n)) for n in places)}</optgroup>'
    fill = {
        "css": (HERE / "page.css").read_text("utf-8").strip(), "faces": "\n".join(map(faces, LOOKS)),
        "looks": option("", "All") + group("Apps", ORDER["looks"]) + group("Playground systems", ORDER["concepts"]), "parts": option("", "All") + "".join(option(k, n) for k, (_, n, _, _) in TILES.items()),
        "data": json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c"),
        "script": "'use strict';\n{\n" + board.joined([UI / "lib" / f"{m}.js" for m in MODULES]) + "\n" + (HERE / "page.js").read_text("utf-8") + "\n}",
    }
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out, text = HERE / "reading.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == text else f"{out.name} is not the one that the sources give: run {Path(__file__).name}")
    out.write_text(text, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
