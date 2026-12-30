#!/usr/bin/env python3
"""The page of the reading parts: in each look the trail reader, find-all, the cited answer, the line in place and the work steps, each in a shadow root, one file and no request.

    python3 docs/plans/i11/build.py            writes docs/plans/i11/library.html
    python3 docs/plans/i11/build.py --check    exit 1 when the file is not the one that the sources give

It reads what the switchboard reads of a look (tokens, components.css, fonts), <look>/instruments/reading.css, which draws all five parts, and <look>/instruments/<part>.html. The data is that of the switchboard (ui/gallery/board_reading.js).
The small tree, the dressing and the frame are those of the page before (docs/plans/i9/build.py). Needs Python 3.11, and Node for the tokens.
"""
import importlib.util
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("page_i9", HERE.parent / "i9" / "build.py")
before = importlib.util.module_from_spec(spec)
spec.loader.exec_module(before)
pads, pan, board, UI, LIB, LOOKS, WORDS = before.pads, before.pan, before.board, before.UI, before.LIB, before.LOOKS, before.WORDS
PARTS = [("trail-reader", "Trail reader"), ("find-all", "Find all"), ("cited-answer", "Cited answer"), ("line-in-place", "Line in place"), ("work-steps", "Work steps")]
WIDE = ("fronts/wado", "fronts/portfolio", "concepts/scifi")  # the looks that show the reader at the side of its list
# a file of the drawing of a look. The four have theirs from the base since AR-22.3, so this page keeps the one by hand
of = lambda folder, f: own if (own := folder / "instruments" / f).exists() else HERE.parent / "ar-22" / "by-hand" / folder.name / f


def page() -> str:
    lib = board.small("".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", *(f"instruments/{p}.css" for p, _ in PARTS))))
    head, sections, sheets, jumps = [], [], [], []
    for group, folders in LOOKS:
        cells = []
        for path in folders:
            folder = UI / path
            name, css = WORDS.get(folder.name, folder.name), (folder / "components.css").read_text("utf-8")
            head.append(pan.faces(folder, css))
            sheets.append(f'<style media="not all" data-of="{folder.name}">{board.small(board.tokens_css(folder, True) + board.for_document(css)[1] + of(folder, "reading.css").read_text("utf-8"))}</style>')
            cells.append(f'<article id="{folder.name}" aria-label="{name}"><h3>{name}</h3><div class="row">{"".join(before.host(folder, part, lib, part, title) for part, title in PARTS)}</div></article>')
            jumps.append(f'<option value="{folder.name}">{name}</option>')
        sections.append(f'<section aria-label="{group}"><h2>{group}</h2>{"".join(cells)}</section>')
    sections.append(f'<section class="wide" aria-label="In a wide place"><h2>In a wide place</h2>{"".join(f"<article><h3>{WORDS.get(Path(p).name, Path(p).name)}</h3>{before.host(UI / p, PARTS[0][0], lib, "wide", "Reader at the side of its list")}</article>" for p in WIDE)}</section>')
    files = [UI / "lib" / f"{n}.js" for n in ("core", "disclosure", "choice", "sheet")] + [LIB / f"{n}.js" for n in ("make", "place", *(p for p, _ in PARTS))] + [UI / "gallery" / "board_reading.js"]
    script = board.joined(files) + "\n" + (HERE / "page.js").read_text("utf-8")
    css = (HERE.parent / "i9" / "page.css").read_text("utf-8").strip() + "\n" + (HERE / "page.css").read_text("utf-8").strip()
    fill = {"css": css, "faces": "\n".join(head), "lib": f'<style media="not all" id="lib">{lib}</style>', "sheets": "\n".join(sheets), "jumps": "".join(jumps), "body": "\n".join(sections), "script": "'use strict';\n{\n" + script + "\n}"}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out, text = HERE / "library.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == text else f"{out.name} is not the one that the sources give: run {Path(__file__).name}")
    out.write_text(text, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
