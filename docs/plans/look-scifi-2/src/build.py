#!/usr/bin/env python3
"""Put the parts of the page into one file with no request: python3 build.py"""
import base64, pathlib
here = pathlib.Path(__file__).parent
read = lambda n: (here / n).read_text()
data = lambda n, t: f"data:{t};base64," + base64.b64encode((here / "assets" / n).read_bytes()).decode()
face = lambda name, file, more: f'@font-face {{ font-family: "{name}"; src: url({data(file, "font/woff2")}) format("woff2"); {more} }}\n'
fonts = (face("Look Saira", "saira.woff2", "font-weight: 250 600;") + face("Look Barlow", "barlow-300.woff2", "font-weight: 300;") + face("Look Barlow", "barlow-500.woff2", "font-weight: 500;")
         + face("DM Sans", "dm-sans.woff2", "font-weight: 100 1000;") + face("Space Mono", "space-mono.woff2", "font-weight: 700;"))
page = read("page.html")
js = "\n".join(read(n) for n in ("core.js", "ring.js", "tube.js", "wall.js"))
for key, value in {"FONTS": fonts, "HULL": data("hull.webp", "image/webp"), "DUST": data("dust.webp", "image/webp"), 
                   "CSS": read("page.css"), "ANSWER": read("answer.txt").strip(), "JS": js, "DROP": data("drop.webp", "image/webp")}.items():
    page = page.replace(f"/*{key}*/", value, 1)
(here.parent / "page.html").write_text(page)
print(len(page) // 1024, "KB")
