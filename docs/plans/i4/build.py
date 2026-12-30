#!/usr/bin/env python3
"""The page of the two pads in all looks: one part of ui/lib/instruments/, with lanes and without them, each look in a shadow root, one file and no request.

    python3 docs/plans/i4/build.py            writes docs/plans/i4/pads.html
    python3 docs/plans/i4/build.py --check    exit 1 when the file is not the one that the sources give

The looks and their order come from ui/gallery/board.json; how a part is dressed comes from docs/plans/i3/build.py. The styles of a look are in the page one time, for both of its pads.
Needs Python 3.11.
"""
import importlib.util
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
UI = HERE.parents[2] / "ui"
spec = importlib.util.spec_from_file_location("i3", HERE.parent / "i3" / "build.py")
i3 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(i3)
board, module, LIB = i3.board, i3.pan.module, i3.LIB

ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
GROUPS = [("Apps", "fronts", ORDER["looks"]), ("Playground systems", "concepts", ORDER["concepts"])]
WORDS = {"grv": "groovebox", "wado": "wado-ryu"}


def page() -> str:
    lib = board.small((UI / "lib" / "lib.css").read_text("utf-8") + (LIB / "touch-pad.css").read_text("utf-8"))
    head, sections, names, sheets = [], [], [], {"lib": ":host{all:initial;display:block;height:100%}[hidden]{display:none!important}\n" + lib}
    script = [module(UI / "lib" / "core.js", "core"), module(LIB / "frames.js", "frames"), module(LIB / "touch-pad.js", "pads"), module(UI / "gallery" / "board_sound.js", "sound")]
    for part, title in i3.PADS:
        bare, groups = (LIB / f"{part}.html").read_text("utf-8").replace('<i data-el="finger"></i>', i3.FOUR), []
        for group, where, looks in GROUPS:
            cells = []
            for name in looks:
                folder = UI / where / name
                own = (own if (own := folder / "instruments").exists() else HERE.parent / "ar-22" / "by-hand" / folder.name)
                if not (own / f"{part}.css").exists():
                    continue
                if name not in sheets:
                    css = (folder / "components.css").read_text("utf-8")
                    head.append(i3.pan.faces(folder, css))
                    sheets[name] = board.small(board.tokens_css(folder, False) + board.for_document(css)[1])
                sheets[f"{name} {part}"] = board.small((own / f"{part}.css").read_text("utf-8"))
                markup = i3.dress(bare, re.sub(r"\s*\n\s*", "", (own / f"{part}.html").read_text("utf-8")))
                key = f"{name}_{part.split('-')[0]}"
                names.append(f'"{name} {part}": ${key}.look')
                script.append(module(own / f"{part}.js", key))
                cells.append(f'<figure><figcaption>{WORDS.get(name, name)}</figcaption><div class="host" data-look="{name}" data-pad="{part}"><template shadowrootmode="open">{markup}</template></div></figure>')
            groups.append(f'<div role="group" aria-label="{title}, {group}"><h3>{group}</h3><div class="row">{"".join(cells)}</div></div>')
        sections.append(f'<section class="{part}" id="{part}"><h2>{title}</h2>{"".join(groups)}</section>')
    data = json.dumps(sheets, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    script.append(f"const LOOKS = {{ {', '.join(names)} }};\n" + (HERE / "page.js").read_text("utf-8") + board.page_fronts(UI))
    fill = {"css": (HERE / "page.css").read_text("utf-8").strip(), "faces": "\n".join(head), "body": "\n".join(sections), "sheets": data, "script": "'use strict';\n{\n" + "\n".join(script) + "\n}"}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out, text = HERE / "pads.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == text else f"{out.name} is not the one that the sources give: run docs/plans/i4/{Path(__file__).name}")
    out.write_text(text, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
