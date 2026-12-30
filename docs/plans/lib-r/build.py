#!/usr/bin/env python3
"""The page of the radar, the strip and the bloom in all looks: one music, each part in a shadow root of its own, one file and no request.

    python3 docs/plans/lib-r/build.py            writes docs/plans/lib-r/parts.html
    python3 docs/plans/lib-r/build.py --check    exit 1 when the file is not the one that the sources give

The looks and their order come from ui/gallery/board.json; how a part is dressed comes from docs/plans/i3/build.py; the music, its clock and the sound are those of the switchboard (ui/gallery/board_turns.js, board_sound.js).
The styles of a look are in the page one time, for its three parts. Needs Python 3.11, and Node for the tokens.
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
pads.MANY |= {"mark", "entry"}  # as many as the app has
pan, board, UI, LIB = pads.pan, pads.board, pads.UI, pads.LIB

ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
GROUPS = [("Apps", "fronts", ORDER["looks"]), ("Playground systems", "concepts", ORDER["concepts"])]
WORDS = {"grv": "groovebox", "wado": "wado-ryu"}
PARTS = ("radar", "strip", "bloom")


def page() -> str:
    lib = board.small("".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", *(f"instruments/{p}.css" for p in PARTS))))
    head, sections, names, sheets = [], [], [], {"lib": ":host{all:initial;display:block;height:100%}[hidden]{display:none!important}\n" + lib}
    script = [board.joined([UI / "lib" / "core.js", LIB / "frames.js", *(LIB / f"{p}.js" for p in PARTS), UI / "gallery" / "board_sound.js", UI / "gallery" / "board_turns.js"])]
    for group, where, looks in GROUPS:
        figures = []
        for name in looks:
            folder = UI / where / name
            own, css, hosts = (own if (own := folder / "instruments").exists() else HERE.parent / "ar-22" / "by-hand" / folder.name), (folder / "components.css").read_text("utf-8"), []
            head.append(pan.faces(folder, css))
            sheets[name] = board.small(board.tokens_css(folder, True) + board.for_document(css)[1])
            for part in PARTS:
                sheets[f"{name} {part}"] = board.small((own / f"{part}.css").read_text("utf-8"))
                markup = pads.dress(re.sub(r'(data-part="\w+" [^>]*aria-label="[^"]*)', rf"\1, {WORDS.get(name, name)}", (LIB / f"{part}.html").read_text("utf-8")), re.sub(r"\s*\n\s*", "", (own / f"{part}.html").read_text("utf-8")))
                names.append(f'"{name} {part}": ${name}_{part}.look')
                script.append(pan.module(own / f"{part}.js", f"{name}_{part}"))
                hosts.append(f'<div class="host" data-look="{name}" data-kind="{part}"><template shadowrootmode="open">{markup}</template></div>')
            figures.append(f'<figure><figcaption>{WORDS.get(name, name)}</figcaption>{"".join(hosts)}</figure>')
        sections.append(f'<section aria-label="{group}"><h2>{group}</h2><div class="row">{"".join(figures)}</div></section>')
    data = json.dumps(sheets, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    script.append(f"const LOOKS = {{ {', '.join(names)} }};\n" + board.page_fronts(UI) + (HERE / "page.js").read_text("utf-8"))
    fill = {"css": (HERE / "page.css").read_text("utf-8").strip(), "faces": "\n".join(head), "body": "\n".join(sections), "sheets": data, "script": "'use strict';\n{\n" + "\n".join(script) + "\n}"}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out, text = HERE / "parts.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == text else f"{out.name} is not the one that the sources give: run docs/plans/lib-r/{Path(__file__).name}")
    out.write_text(text, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
