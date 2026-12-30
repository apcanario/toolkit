#!/usr/bin/env python3
"""The page of the handbook parts: in each look the full filter over the task cards, the role rows and the ladder, each in a shadow root, one file and no request.

    python3 docs/plans/i9/build.py            writes docs/plans/i9/handbook.html
    python3 docs/plans/i9/build.py --check    exit 1 when the file is not the one that the sources give

It reads what the switchboard reads of a look (tokens, components.css, fonts), <look>/instruments/tasks.css, which draws all four parts, and <look>/instruments/<part>.html. The data is that of the switchboard (ui/gallery/board_tasks.js).
The small tree and the dressing are those of the pages before (docs/plans/i1/build.py, i3/build.py). Needs Python 3.11, and Node for the tokens.
"""
import importlib.util
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
# a file of the drawing of a look. The four have theirs from the base since AR-22.3, so this page keeps the one by hand
of = lambda folder, f: own if (own := folder / "instruments" / f).exists() else HERE.parent / "ar-22" / "by-hand" / folder.name / f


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
PARTS = ("role-rows", "task-cards", "facets", "ladder")
SHOWN = [("facets", "Filter and task cards"), ("ladder", "Ladder"), ("role-rows", "Role rows")]
WIDE = ("fronts/wado", "fronts/portfolio", "concepts/scifi")  # the looks that show the groups beside the list


def host(folder: Path, part: str, lib: str, kind: str, name: str) -> str:
    markup = pads.dress((LIB / f"{part}.html").read_text("utf-8"), re.sub(r"\s*\n\s*", "", of(folder, f"{part}.html").read_text("utf-8")))
    # the styles of a look stand one time in the page; the script gives them to each of its places
    return f'<div class="host" data-look="{folder.name}" data-kind="{kind}" data-of="{part}" aria-label="{name}" role="group"><template shadowrootmode="open"><style>:host{{all:initial;display:block;height:100%;container-type:size}}[hidden]{{display:none!important}}</style>{markup}</template></div>'


def page() -> str:
    lib = board.small("".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", *(f"instruments/{p}.css" for p in PARTS))))
    head, sections, sheets, jumps = [], [], [], []
    for group, folders in LOOKS:
        cells = []
        for path in folders:
            folder = UI / path
            if not of(folder, "tasks.css").exists():
                continue
            name, css = WORDS.get(folder.name, folder.name), (folder / "components.css").read_text("utf-8")
            head.append(pan.faces(folder, css))
            sheets.append(f'<style media="not all" data-of="{folder.name}">{board.small(board.tokens_css(folder, True) + board.for_document(css)[1] + of(folder, "tasks.css").read_text("utf-8"))}</style>')
            cells.append(f'<article id="{folder.name}" aria-label="{name}"><h3>{name}</h3><div class="row">{"".join(host(folder, part, lib, part, title) for part, title in SHOWN)}</div></article>')
            jumps.append(f'<option value="{folder.name}">{name}</option>')
        if cells:
            sections.append(f'<section aria-label="{group}"><h2>{group}</h2>{"".join(cells)}</section>')
    if wide := [p for p in WIDE if of(UI / p, "tasks.css").exists()]:
        sections.append(f'<section class="wide" aria-label="In a wide place"><h2>In a wide place</h2>{"".join(f"<article><h3>{WORDS.get(Path(p).name, Path(p).name)}</h3>{host(UI / p, "facets", lib, "wide", "Filter beside the list")}</article>" for p in wide)}</section>')
    files = [UI / "lib" / f"{n}.js" for n in ("core", "disclosure", "choice", "sheet")] + [LIB / f"{n}.js" for n in ("make", "place", *PARTS)] + [UI / "gallery" / "board_tasks.js"]
    script = board.joined(files) + "\n" + (HERE / "page.js").read_text("utf-8")
    fill = {"css": (HERE / "page.css").read_text("utf-8").strip(), "faces": "\n".join(head), "lib": f'<style media="not all" id="lib">{lib}</style>', "sheets": "\n".join(sheets), "jumps": "".join(jumps), "body": "\n".join(sections), "script": "'use strict';\n{\n" + script + "\n}"}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out, text = HERE / "handbook.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == text else f"{out.name} is not the one that the sources give: run {Path(__file__).name}")
    out.write_text(text, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
