#!/usr/bin/env python3
"""The page of the world: the same garden on the data sphere and its diary on the timeline thread in all looks, each in a shadow root, one file and no request.

    python3 docs/plans/i7/build.py            writes docs/plans/i7/world.html
    python3 docs/plans/i7/build.py --check    exit 1 when the file is not the one that the sources give

It reads what the switchboard reads of a look (tokens, components.css, fonts) and <look>/instruments/{sphere,thread}.{html,css} and sphere.js. The garden is that of the switchboard (ui/gallery/board_data.js). The small tree, the modules in one script and
the dressing are those of the pages before (docs/plans/i1/build.py, i3/build.py). Needs Python 3.11, and Node for the tokens.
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
PARTS = ("sphere", "thread")


def cell(folder: Path, part: str, lib: str, tokens: str) -> str:
    name = folder.name
    styles = tokens + board.small(of(folder, f"{part}.css").read_text("utf-8"))
    markup = pads.dress((LIB / f"{part}.html").read_text("utf-8"), re.sub(r"\s*\n\s*", "", of(folder, f"{part}.html").read_text("utf-8")))
    return f'<figure><figcaption>{WORDS.get(name, name)}</figcaption><div class="host" data-look="{name}" data-kind="{part}"><template shadowrootmode="open"><style>:host{{all:initial;display:block;height:100%;container-type:size}}[hidden]{{display:none!important}}\n{lib}\n{styles}</style>{markup}</template></div></figure>'


def page() -> str:
    lib = board.small("".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", *(f"instruments/{p}.css" for p in PARTS))))
    head, sections, names = [], [], []
    script = [pan.module(UI / "lib" / "core.js", "core"), pan.module(LIB / "frames.js", "frames"), *(pan.module(LIB / f"{p}.js", p) for p in PARTS), pan.module(UI / "gallery" / "board_data.js", "data")]
    for group, folders in LOOKS:
        cells = []
        for path in folders:
            folder = UI / path
            if not all(of(folder, f"{p}.css").exists() for p in PARTS):
                continue
            css = (folder / "components.css").read_text("utf-8")
            head.append(pan.faces(folder, css))
            tokens = board.small(board.tokens_css(folder, True) + board.for_document(css)[1])
            cells += [cell(folder, p, lib, tokens) for p in PARTS]
            script.append(pan.module(folder / "instruments" / "sphere.js", f"{folder.name}_sphere"))
            names.append(f'{folder.name}: ${folder.name}_sphere.look')
        if cells:
            sections.append(f'<section aria-label="{group}"><h2>{group}</h2><div class="row">{"".join(cells)}</div></section>')
    script.append(f"const LOOKS = {{ {', '.join(names)} }};\n" + board.page_fronts(UI) + (HERE / "page.js").read_text("utf-8"))
    fill = {"css": (HERE / "page.css").read_text("utf-8").strip(), "faces": "\n".join(head), "body": "\n".join(sections), "script": "'use strict';\n{\n" + "\n".join(script) + "\n}"}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out, text = HERE / "world.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == text else f"{out.name} is not the one that the sources give: run {Path(__file__).name}")
    out.write_text(text, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
