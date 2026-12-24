#!/usr/bin/env python3
"""The page of the three directions for rstr: one file and no request.

    python3 docs/plans/look-rstr/build.py            writes docs/plans/look-rstr/page.html
    python3 docs/plans/look-rstr/build.py --check    exit 1 when the file is not the one that the sources give

Sources: src/ in this folder, engines/random/random.js, and the fonts of the repo. Needs only Python 3.11.
"""
import base64
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SRC = HERE / "src"
FACES = [
    ("DM Sans", 500, "ui/fronts/rstr/fonts/dm-sans-latin-500-normal.woff2"),
    ("DM Sans", 700, "ui/fronts/rstr/fonts/dm-sans-latin-700-normal.woff2"),
    ("DM Mono", 400, "ui/fronts/rstr/fonts/dm-mono-latin-400-normal.woff2"),
    ("Space Mono", 700, "ui/fronts/rdr/fonts/space-mono-700.woff2"),
]


def page() -> str:
    def text(name):
        return (SRC / name).read_text(encoding="utf-8")

    faces = "".join(
        f'@font-face{{font-family:"{name}";font-weight:{weight};src:url(data:font/woff2;base64,'
        f'{base64.b64encode((ROOT / file).read_bytes()).decode()}) format("woff2")}}\n' for name, weight, file in FACES)
    chance = re.sub(r"^export ", "", (ROOT / "engines/random/random.js").read_text(encoding="utf-8"), flags=re.M)
    script = "\n".join([chance, f"const LETTERS = {text('glyphs.json').strip()};", *(text(f"{n}.js") for n in ("kit", "one", "two", "three", "page"))])
    style = faces + "".join(text(f"{n}.css") for n in ("page", "boards", "one", "two", "three"))
    return text("page.template").replace("/*STYLE*/", style).replace("/*SCRIPT*/", script)


def main() -> int:
    out, new = HERE / "page.html", page()
    if "--check" in sys.argv:
        same = out.exists() and out.read_text(encoding="utf-8") == new
        print("page.html is up to date" if same else "page.html is old: python3 docs/plans/look-rstr/build.py")
        return 0 if same else 1
    out.write_text(new, encoding="utf-8")
    print(f"page.html {len(new.encode()) // 1024} kB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
