#!/usr/bin/env python3
"""The page of the ten parts of esc and ram, in each look: pick a look, or a part, or both. One file and no request.

    python3 docs/plans/lib-em/build.py            writes docs/plans/lib-em/ten.html
    python3 docs/plans/lib-em/build.py --check    exit 1 when the file is not the one that the sources give

It reads of a look what the front check reads (tokens, components.css, extra.css, markup, fonts) and <look>/instruments/{bands,breath-ring,scenes}.*. The markup is dressed here, as the switchboard does it.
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
# the bare markup, its name on the page, the height of its tile, and what a hand can do there
PARTS = {
    "slider-ticks": ("Slider with ticks", 116, "Drag it: one tick for each tenth"),
    "tick-row": ("Tick row", 176, "The letter is refused: it goes back"),
    "grouped-list": ("Grouped list", 284, "The first two of each, then the rest"),
    "edit-list": ("List to edit", 244, "Write, move, remove, add"),
    "long-press": ("Long press", 120, "Hold a row. A tap is another thing"),
    "fit": ("Fitted words", 72, "Long names get smaller"),
    "hidden-controls": ("Hidden controls", 200, "Tap beside the words, or wait"),
    "breath-ring": ("Breath ring", 320, "Tap the ring: it stops, or it starts"),
    "halo": ("Breath ring, small form", 220, "The same breath, with no word"),
    "bands": ("Bands", 520, "Slide over them. Low is at the foot"),
    "scenes": ("Scenes", 200, "The picture says how deep the breath is"),
}
PLAYED = ("breath-ring", "halo", "bands", "scenes")
MODULES = ["core", "slider", "tick-row", "grouped-list", "edit-list", "long-press", "fit", "hidden-controls", "instruments/breath-ring", "instruments/bands", "instruments/scenes"]


def dressed(folder: Path, part: str) -> str:
    kind = "instruments" if part in PLAYED else "parts"
    line = lambda f: re.sub(r"\s*\n\s*", "", f.read_text("utf-8"))
    return board.in_cell(part, board.board_still.dress(line(UI / "lib" / kind / f"{part}.html"), board.drawn_by(folder, [part])[0][part]))


def look(path: str) -> dict:
    folder = UI / path
    sheets = [folder / "components.css", folder / "extra.css", *(folder / "instruments" / f"{n}.css" for n in ("breath-ring", "bands", "scenes") if (folder / "instruments" / f"{n}.css").exists())]
    return {"name": WORDS.get(folder.name, folder.name), "css": board.small(board.tokens_css(folder, True) + "".join(board.for_document(f.read_text("utf-8"))[1] for f in sheets)) + board.drawn_by(folder, [*PARTS])[1], "html": {p: dressed(folder, p) for p in PARTS}}


def faces(path: str) -> str:
    folder = UI / path
    return board.inside(board.Look(folder.name, "", folder, {}, "", board.for_document("".join((folder / f).read_text("utf-8") for f in ("components.css", "extra.css")))[0], {}, {}))


def drawing(path: str) -> str:
    code = re.sub(r"^export ", "", next(f for f in (UI / path / "instruments" / "scenes.js", HERE.parent / "ar-22" / "by-hand" / Path(path).name / "scenes.js") if f.exists()).read_text("utf-8"), flags=re.M)
    return f"SCENES[{json.dumps(Path(path).name)}] = (() => {{\n{code}return {{ scene, colours }};\n}})();"


def page() -> str:
    lib = board.small("".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "instruments/instruments.css", "instruments/breath-ring.css", "instruments/bands.css")))
    data = {"lib": lib, "looks": {Path(p).name: look(p) for p in LOOKS}, "parts": {k: {"name": n, "high": h, "say": s} for k, (n, h, s) in PARTS.items()}}
    option = lambda value, text: f'<option value="{value}">{text}</option>'
    group = lambda name, places: f'<optgroup label="{name}">{"".join(option(n, WORDS.get(n, n)) for n in places)}</optgroup>'
    script = [board.joined([UI / "lib" / f"{m}.js" for m in MODULES] + [HERE.parents[2] / "engines" / "stage" / "stage.js"]), "const SCENES = {};", *map(drawing, LOOKS), (HERE / "page.js").read_text("utf-8")]
    fill = {
        "css": (HERE / "page.css").read_text("utf-8").strip(), "faces": "\n".join(map(faces, LOOKS)),
        "looks": option("", "All") + group("Apps", ORDER["looks"]) + group("Playground systems", ORDER["concepts"]), "parts": option("", "All ten") + "".join(option(k, n) for k, (n, _, _) in PARTS.items()),
        "data": json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c"), "script": "'use strict';\n{\n" + "\n".join(script) + "\n}",
    }
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out, text = HERE / "ten.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == text else f"{out.name} is not the one that the sources give: run {Path(__file__).name}")
    out.write_text(text, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
