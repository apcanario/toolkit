#!/usr/bin/env python3
"""The page of the two pads: one part of ui/lib/instruments/, with lanes and without them, each in four looks, each in a shadow root, one file and no request.

    python3 docs/plans/i3/build.py            writes docs/plans/i3/pads.html
    python3 docs/plans/i3/build.py --check    exit 1 when the file is not the one that the sources give

It reads what the switchboard reads of a look (tokens, components.css, fonts) and <look>/instruments/{touch-pad,harmony-pad}.{html,css,js}. The small tree and the
modules in one script are those of the page of the handpan (docs/plans/i1/build.py). Needs Python 3.11, and Node for the tokens.
"""
import importlib.util
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("handpan_page", HERE.parent / "i1" / "build.py")
pan = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pan)
board, UI, LIB = pan.board, pan.UI, pan.LIB

PADS = [("touch-pad", "Touch pad"), ("harmony-pad", "Harmony pad")]
LOOKS = [("Apps", ["fronts/rdr", "fronts/grv", "fronts/ram"]), ("Playground systems", ["concepts/scifi"])]
WORDS = {"grv": "groovebox"}
MANY = {"finger", "lane"}  # as many as the app has

# one instrument in each of the four looks: the same names, limits, lanes, release and number of fingers. Only the look is another
FOUR = '<i data-el="finger"></i>' * 4


def dress(bare: str, look: str) -> str:
    """The part in the markup of a look: an element with data-el is a place, and the element of the part takes its classes and stands there; for fingers and lanes there is one place for all."""
    def fill(node, scope):
        tag, attrs, inside = node
        name = attrs.get("data-el")
        if name:
            own = scope if scope[1].get("data-el") == name else next(iter(pan.finds(scope, name)), None)
            if own is None:
                return ""
            tag, attrs, inside, scope = own[0], {**own[1], "class": attrs.get("class", "")}, inside or [c for c in own[2] if isinstance(c, str)], own
            if not attrs["class"]:
                del attrs["class"]
        out = []
        for child in inside:
            if isinstance(child, str) or child[1].get("data-el") not in MANY:
                out.append(child if isinstance(child, str) else fill(child, scope))
            else:
                out += [fill(child, one) for one in pan.finds(scope, child[1]["data-el"])]
        return [tag, attrs, out]

    # an input has no end tag: the small tree wants one
    closed = lambda text: re.sub(r"(<input[^>]*[^/])>", r"\1/>", text)
    text = pan.printed(fill(pan.Tree(closed(look)).root, pan.Tree(closed(bare)).root))
    return text.replace("</input>", "")


def page() -> str:
    lib = board.small((UI / "lib" / "lib.css").read_text("utf-8") + (LIB / "touch-pad.css").read_text("utf-8"))
    head, sections, script, names = [], [], [pan.module(UI / "lib" / "core.js", "core"), pan.module(LIB / "frames.js", "frames"), pan.module(LIB / "touch-pad.js", "pads")], []
    for part, title in PADS:
        bare, groups = (LIB / f"{part}.html").read_text("utf-8"), []
        for group, folders in LOOKS:
            cells = []
            for path in folders:
                folder = UI / path
                name, own = folder.name, (own if (own := folder / "instruments").exists() else HERE.parent / "ar-22" / "by-hand" / folder.name)
                css = (folder / "components.css").read_text("utf-8")
                if part == PADS[0][0]:
                    head.append(pan.faces(folder, css))
                styles = board.small(board.tokens_css(folder, True) + board.for_document(css)[1] + (own / f"{part}.css").read_text("utf-8"))
                data = bare.replace('<i data-el="finger"></i>', FOUR)
                markup = dress(data, re.sub(r"\s*\n\s*", "", (own / f"{part}.html").read_text("utf-8")))
                key = f"{name}_{part.split('-')[0]}"
                names.append(f'"{name} {part}": ${key}.look')
                script.append(pan.module(own / f"{part}.js", key))
                cells.append(f'<figure><figcaption>{WORDS.get(name, name)}</figcaption><div class="host" data-look="{name}" data-pad="{part}"><template shadowrootmode="open"><style>:host{{all:initial;display:block;height:100%}}[hidden]{{display:none!important}}\n{lib}\n{styles}</style>{markup}</template></div></figure>')
            groups.append(f'<div class="group" role="group" aria-label="{title}, {group}"><h3>{group}</h3><div class="row">{"".join(cells)}</div></div>')
        sections.append(f'<section class="{part}"><h2>{title}</h2><div class="groups">{"".join(groups)}</div></section>')
    script.append(f"const LOOKS = {{ {', '.join(names)} }};\n" + (HERE / "page.js").read_text("utf-8") + board.page_fronts(UI))
    fill = {"css": (HERE / "page.css").read_text("utf-8").strip(), "faces": "\n".join(head), "body": "\n".join(sections), "script": "'use strict';\n{\n" + "\n".join(script) + "\n}"}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out, text = HERE / "pads.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == text else f"{out.name} is not the one that the sources give: run {Path(__file__).name}")
    out.write_text(text, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
