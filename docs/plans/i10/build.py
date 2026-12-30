#!/usr/bin/env python3
"""The page of the book parts: in each look the glossary, the picture dictionary, the film and the language switch, each in a shadow root, one file and no request.

    python3 docs/plans/i10/build.py            writes docs/plans/i10/book.html
    python3 docs/plans/i10/build.py --check    exit 1 when the file is not the one that the sources give

It reads what the switchboard reads of a look (tokens, components.css, fonts), <look>/instruments/book.css, which draws all four parts, and <look>/instruments/<part>.html. The data is that of the switchboard (ui/gallery/board_book.js).
The small tree and the dressing are those of the pages before (docs/plans/i1/build.py, i3/build.py). Needs Python 3.11, and Node for the tokens.
"""
import importlib.util
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("page_i3", HERE.parent / "i3" / "build.py")
pads = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pads)
pan, board, UI, LIB = pads.pan, pads.board, pads.UI, pads.LIB
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
LOOKS = [("Apps", [f"fronts/{n}" for n in ORDER["looks"]]), ("Playground systems", [f"concepts/{n}" for n in ORDER["concepts"]])]
WORDS = {"grv": "groovebox", "wado": "wado-ryu"}
PARTS = [("glossary", "Glossary"), ("picture-dictionary", "Picture dictionary"), ("film", "Film"), ("language", "Language")]
WIDE = ("fronts/wado", "fronts/ram", "concepts/scifi")  # the looks that show each part in a wide place too
# a file of the drawing of a look. The four have theirs from the base since AR-22.3, so this page keeps the one by hand
of = lambda folder, f: own if (own := folder / "instruments" / f).exists() else HERE.parent / "ar-22" / "by-hand" / folder.name / f


def host(folder: Path, part: str, name: str, wide: bool = False) -> str:
    markup = pads.dress((LIB / f"{part}.html").read_text("utf-8"), re.sub(r"\s*\n\s*", "", of(folder, f"{part}.html").read_text("utf-8")))
    # the styles of a look stand one time in the page; the script gives them to each of its places
    return f'<div class="host" data-look="{folder.name}" data-kind="{part}"{" data-wide" if wide else ""}><template shadowrootmode="open"><style>:host{{all:initial;display:block;height:100%;container-type:size}}[hidden]{{display:none!important}}</style>{markup}</template></div>'


def page() -> str:
    lib = board.small("".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "instruments/finder.css", *(f"instruments/{p}.css" for p, _ in PARTS))))
    head, sections, sheets, jumps = [], [], [], []
    for group, folders in LOOKS:
        cells = []
        for folder in (UI / f for f in folders if of(UI / f, "book.css").exists()):
            name, css = WORDS.get(folder.name, folder.name), (folder / "components.css").read_text("utf-8")
            drawn = of(folder, "book.css").read_text("utf-8")
            head.append(pan.faces(folder, css + board.for_document(drawn)[0]))
            sheets.append(f'<style media="not all" data-of="{folder.name}">{board.small(board.tokens_css(folder, True) + board.for_document(css)[1] + board.for_document(drawn)[1])}</style>')
            cells.append(f'<article id="{folder.name}" aria-label="{name}"><h3>{name}</h3><div class="row">{"".join(host(folder, part, title) for part, title in PARTS)}</div></article>')
            jumps.append(f'<option value="{folder.name}">{name}</option>')
        if cells:
            sections.append(f'<section aria-label="{group}"><h2>{group}</h2>{"".join(cells)}</section>')
    wide = [UI / p for p in WIDE if of(UI / p, "book.css").exists()]
    sections.append(f'<section class="wide" aria-label="In a wide place"><h2>In a wide place</h2>{"".join(f"<article><h3>{WORDS.get(f.name, f.name)}</h3>{host(f, part, title, True)}</article>" for f in wide for part, title in PARTS[:3])}</section>')
    files = [UI / "lib" / "core.js", LIB / "place.js", LIB / "finder.js", *(LIB / f"{p}.js" for p, _ in PARTS), UI / "gallery" / "board_book.js"]
    script = board.joined(files) + "\n" + (HERE / "page.js").read_text("utf-8")
    fill = {"css": (HERE / "page.css").read_text("utf-8").strip(), "faces": "\n".join(head), "lib": f'<style media="not all" id="lib">{lib}</style>', "sheets": "\n".join(sheets), "jumps": "".join(jumps), "body": "\n".join(sections), "script": "'use strict';\n{\n" + script + "\n}"}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out, text = HERE / "book.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == text else f"{out.name} is not the one that the sources give: run {Path(__file__).name}")
    out.write_text(text, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
