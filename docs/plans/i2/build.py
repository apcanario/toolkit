#!/usr/bin/env python3
"""The page of the handpan in all looks: one part of ui/lib/instruments/, each look in a shadow root, one file and no request.

    python3 docs/plans/i2/build.py            writes docs/plans/i2/handpans.html
    python3 docs/plans/i2/build.py --check    exit 1 when the file is not the one that the sources give

The looks and their order come from ui/gallery/board.json; how a part is dressed comes from docs/plans/i1/build.py. Needs Python 3.11.
"""
import importlib.util
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
UI = HERE.parents[2] / "ui"
spec = importlib.util.spec_from_file_location("i1", HERE.parent / "i1" / "build.py")
i1 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(i1)
board = i1.board

ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
GROUPS = [("Apps", "fronts", ORDER["looks"]), ("Playground systems", "concepts", ORDER["concepts"])]
WORDS = {"grv": "groovebox", "wado": "wado-ryu"}


def page() -> str:
    lib_folder = UI / "lib" / "instruments"
    bare = (lib_folder / "handpan.html").read_text("utf-8")
    lib = board.small((UI / "lib" / "lib.css").read_text("utf-8") + (lib_folder / "instruments.css").read_text("utf-8") + (lib_folder / "handpan.css").read_text("utf-8"))
    head, body, names = [], [], []
    script = [i1.module(UI / "lib" / "core.js", "core"), i1.module(lib_folder / "frames.js", "frames"), i1.module(lib_folder / "handpan.js", "handpan"), i1.module(UI / "gallery" / "board_sound.js", "sound")]
    for group, where, looks in GROUPS:
        cells = []
        for name in looks:
            folder = UI / where / name
            own, css = (own if (own := folder / "instruments").exists() else HERE.parent / "ar-22" / "by-hand" / folder.name), (folder / "components.css").read_text("utf-8")
            if not (own / "handpan.css").exists():
                continue
            names.append(name)
            head.append(i1.faces(folder, css))
            styles = board.small(board.tokens_css(folder, False) + board.for_document(css)[1] + (own / "handpan.css").read_text("utf-8"))
            markup = i1.dress(bare, re.sub(r"\s*\n\s*", "", (own / "handpan.html").read_text("utf-8")))
            script.append(i1.module(own / "handpan.js", name))
            cells.append(f'<figure id="{name}"><figcaption>{WORDS.get(name, name)}</figcaption><div class="host" data-look="{name}"><template shadowrootmode="open"><style>:host{{all:initial;display:block;height:100%}}\n{lib}\n{styles}</style>{markup}</template></div></figure>')
        body.append(f'<section aria-label="{group}"><h2>{group}</h2><div class="row">{"".join(cells)}</div></section>')
    script.append(f"const LOOKS = {{ {', '.join(f'{n}: ${n}.look' for n in names)} }};\n" + (HERE / "page.js").read_text("utf-8") + board.page_fronts(UI))
    fill = {"css": (HERE / "page.css").read_text("utf-8").strip(), "faces": "\n".join(head), "body": "\n".join(body), "script": "'use strict';\n{\n" + "\n".join(script) + "\n}"}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE.parent / "i1" / "page.template").read_text("utf-8").replace("<title>Handpan<", "<title>Handpans<").replace("<h1>Handpan<", "<h1>Handpans<"))


if __name__ == "__main__":
    out, text = HERE / "handpans.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == text else f"{out.name} is not the one that the sources give: run docs/plans/i2/{Path(__file__).name}")
    out.write_text(text, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
