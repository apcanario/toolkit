#!/usr/bin/env python3
"""The page of the two parts of a shop, tiles and gallery, in each look: pick a look, or a part, or both. One file and no request.

    python3 docs/plans/lib-shop/build.py            writes docs/plans/lib-shop/shop.html
    python3 docs/plans/lib-shop/build.py --check    exit 1 when the file is not the one that the sources give

The looks, how a part is dressed and the frame of the page come from docs/plans/lib-em/build.py and its page.css. A picture is in the page one time, however many looks show it.
Needs Python 3.11, and Node for the tokens.
"""
import importlib.util
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("ten", HERE.parent / "lib-em" / "build.py")
ten = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ten)
board, UI = ten.board, ten.UI

# the bare markup, its name on the page, the height of its tile, and what a hand can do there
# the tile of the board has one height and scrolls; the place of this page grows with what is in it
GROWS = "[data-place][data-place][data-place] { container-type: inline-size; overflow: visible; }"
PARTS = {"tiles": ("Tiles", 288, "Tap one, tap it again, or press Escape"), "gallery": ("Gallery", 404, "Tap a small one, or see all five")}
MODULES = ["core", "choice", "sheet", "tiles", "gallery"]
PICTURE = re.compile(r"data:image/svg\+xml,[^\"]+")


def page() -> str:
    pictures: list[str] = []

    def once(found: re.Match) -> str:
        if found[0] not in pictures:
            pictures.append(found[0])
        return f"picture:{pictures.index(found[0])};"

    looks = {}
    for path in ten.LOOKS:
        folder = UI / path
        css = "".join(board.for_document((folder / f).read_text("utf-8"))[1] for f in ("components.css", "extra.css"))
        looks[folder.name] = {"name": ten.WORDS.get(folder.name, folder.name), "css": board.small(board.tokens_css(folder, True) + css) + board.drawn_by(folder, [*PARTS])[1] + GROWS, "html": {p: PICTURE.sub(once, ten.dressed(folder, p)) for p in PARTS}}
    option = lambda value, text: f'<option value="{value}">{text}</option>'
    group = lambda name, places: f'<optgroup label="{name}">{"".join(option(n, ten.WORDS.get(n, n)) for n in places)}</optgroup>'
    data = {"lib": board.small((UI / "lib" / "lib.css").read_text("utf-8")), "looks": looks, "pictures": pictures, "parts": {k: {"name": n, "high": h, "say": s} for k, (n, h, s) in PARTS.items()}}
    fill = {
        "css": (HERE.parent / "lib-em" / "page.css").read_text("utf-8").strip(), "faces": "\n".join(map(ten.faces, ten.LOOKS)),
        "looks": option("", "All") + group("Apps", ten.ORDER["looks"]) + group("Playground systems", ten.ORDER["concepts"]), "parts": option("", "Both") + "".join(option(k, n) for k, (n, _, _) in PARTS.items()),
        "data": json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c"),
        "script": "'use strict';\n{\n" + board.joined([UI / "lib" / f"{m}.js" for m in MODULES]) + "\n" + (HERE / "page.js").read_text("utf-8") + "\n}",
    }
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out, text = HERE / "shop.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == text else f"{out.name} is not the one that the sources give: run {Path(__file__).name}")
    out.write_text(text, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
