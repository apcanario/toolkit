#!/usr/bin/env python3
"""Three directions for the look scifi, in one file that asks for nothing: python3 docs/plans/look-scifi/build.py
parts.html and four.html are the parts, one time, with the same words. glass.html, seam.html and metal.html are what each direction draws in them ("@slot markup").
--rdr <folder>: cut the pictures of rdr (shots.mjs <folder> rdr) to rdr-*.webp."""
import base64, json, math, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
UI = HERE.parents[2] / "ui"
read = lambda name: (HERE / name).read_text(encoding="utf-8")
LOOKS = {"glass": "1. Three sheets", "seam": "2. The lit gap", "metal": "3. Poured"}
SAYS = json.loads(read("says.json"))
ON = {0, 3, 4, 6, 8, 11, 12, 14, 15}
FACES = [("scifi1", 200, UI / "concepts/scifi/fonts/encode-sans-semi-expanded-latin-200-normal.woff2"), ("scifi1", 500, UI / "concepts/scifi/fonts/encode-sans-semi-expanded-latin-500-normal.woff2"),
         ("scifi2", 400, HERE / "fonts/rubik-latin-400-normal.woff2"), ("scifi2", 500, HERE / "fonts/rubik-latin-500-normal.woff2"),
         ("scifi3", 400, HERE / "fonts/outfit-latin-400-normal.woff2"), ("scifi3", 600, HERE / "fonts/outfit-latin-600-normal.woff2"),
         ("DM Sans", 400, UI / "fronts/wado/fonts/dm-sans-latin-400-normal.woff2"), ("DM Sans", 700, UI / "fronts/wado/fonts/dm-sans-latin-700-normal.woff2"), ("Space Mono", 400, UI / "fronts/wado/fonts/space-mono-latin-400-normal.woff2")]


def data(path, kind):
    return f"data:{kind};base64,{base64.b64encode(path.read_bytes()).decode()}"


def at(degrees, r, middle=72):
    a = math.radians(degrees - 90)
    return round(middle + r * math.cos(a), 1), round(middle + r * math.sin(a), 1)


def rain():
    """Three depths of rain: short and many behind, long and few in front."""
    out = []
    for name, count, length, step, lift in (("r3", 26, 16, 61, 37), ("r2", 13, 30, 97, 53), ("r1", 5, 52, 74, 41)):
        out.append(f'<path class="{name}" d="' + "".join(f"M{(i * step + 23) % 346} {(i * lift + 11) % (146 - length)}v{length}" for i in range(count)) + '"/>')
    return "".join(out)


def slots(look):
    made = dict(re.findall(r"^@(\w+) ?(.*)$", read(f"{look}.html"), re.M))
    made["rain"] = rain()
    made["tens"] = "".join(f'<i class="{"in" if i < 4 else ""}"></i>' for i in range(6))
    made["beads"] = made["tens"]
    made["fins"] = '<svg viewBox="0 0 144 144">' + "".join(f'<g transform="rotate({-135 + 13.5 * (i + .5):g} 72 72)"><rect data-from="{i * 5}" x="68.5" y="3" width="7" height="22"/></g>' for i in range(20)) + "</svg>"
    dents = [at(-135 + 27 * (i + .5), 62) for i in range(10)]
    made["dents"] = '<svg class="dents" viewBox="0 0 144 144"><circle class="bowl2" cx="72" cy="72" r="50"/>' + "".join(f'<circle cx="{x}" cy="{y}" r="7.5"/>' for x, y in dents) + "</svg>"
    made["drops"] = "".join(f'<circle class="drop" data-from="{i * 10 + 9}" cx="{x}" cy="{y}" r="7.5"/>' for i, (x, y) in enumerate(dents))
    made["water"] = '<path d="M60 96h70M190 92h44M120 112h120M40 130h90M210 132h100"/>'
    made["slats"] = "<i></i>" * 4
    made["pools"] = '<ellipse cx="96" cy="92" rx="74" ry="38"/><ellipse cx="168" cy="104" rx="26" ry="15"/><ellipse cx="262" cy="106" rx="52" ry="24"/><circle cx="206" cy="42" r="13"/><circle cx="298" cy="50" r="8"/><circle cx="122" cy="26" r="7"/><ellipse cx="206" cy="66" rx="4" ry="9"/>'
    made["pads"] = "".join(f'<button type="button" aria-pressed="{"true" if i in ON else "false"}" aria-label="Step {i + 1}">{made["pad1"]}</button>' for i in range(16))
    made["look"], made["title"] = look, LOOKS[look]
    return made


def fill(text, made):
    while "{{" in text:
        text = re.sub(r"\{\{(\w+)\}\}", lambda m: made[m[1]], text)
    return text


def beside(look):
    cells = fill(read("four.html"), slots(look)).strip().split("\n")
    out = []
    for cell, name in zip(cells, ("dial", "fader", "number", "pad")):
        out.append(cell)
        out.append(f'<div class="cell rdr" role="img" aria-label="The {name} of rdr" data-rdr="{name}"></div>')
    return f'<div class="set four {look}" data-look="{look}" aria-label="Beside rdr">' + "".join(out) + "</div>"


def tile(look, mode):
    return f'<div class="set tile {look}" data-look="{look}" data-fixed="{mode}" aria-hidden="true"><div class="mat">{fill(slots(look)["mat"], slots(look))}</div></div>'


def cut(folder):
    from PIL import Image
    boxes = {"dial": (148, 180, 568, 640), "fader": (60, 80, 656, 710), "number": (20, 0, 700, 716), "pad": (10, 72, 706, 620)}
    for name, box in boxes.items():
        for mode in ("light", "dark"):
            picture = Image.open(Path(folder) / f"{name}-{mode}.png").convert("RGB").crop(box)
            picture.thumbnail((360, 440))
            canvas = Image.new("RGB", (360, 440), picture.getpixel((2, 2)))
            canvas.paste(picture, ((360 - picture.width) // 2, (440 - picture.height) // 2))
            canvas.save(HERE / f"rdr-{name}-{mode}.webp", quality=82)


def build():
    faces = "".join(f'@font-face{{font-family:"{name}";font-weight:{weight};src:url({data(path, "font/woff2")}) format("woff2")}}' for name, weight, path in FACES)
    rdr = "".join(f'.set[data-mode="{mode}"] [data-rdr="{name}"]{{background-image:url({data(HERE / f"rdr-{name}-{mode}.webp", "image/webp")})}}' for name in ("dial", "fader", "number", "pad") for mode in ("light", "dark"))
    css = "\n".join([faces, read("page.css"), read("set.css"), *(read(f"{look}.css") for look in LOOKS), rdr])
    made = {"css": css, "js": read("page.js")}
    made["ideas"] = "".join(f'''<section class="idea"><div class="pair">{tile(look, "light")}{tile(look, "dark")}</div><div class="say"><h2>{LOOKS[look]}</h2><p>{SAYS[look]["idea"]}</p>{f'<p class="my">{SAYS[look]["pick"]}</p>' if "pick" in SAYS[look] else ""}<button type="button" class="go" data-pick="{look}">See the parts of {n}</button></div></section>''' for n, look in enumerate(LOOKS, 1))
    made["stage"] = "".join(f'''<div class="in-{look}">{fill(read("parts.html"), slots(look))}<div class="about"><h3>Beside rdr, with no names</h3>Left: this direction, live. Right: pictures of rdr.</div>{beside(look)}<div class="about"><h3>{LOOKS[look]}</h3><dl>{"".join(f"<dt>{k}</dt><dd>{v}</dd>" for k, v in SAYS[look]["rest"])}</dl></div></div>''' for look in LOOKS)
    # by night the metal shows a darker room: the same two filters with other tables
    night = ".95 .95 .8 .36 .08 .2 .52 .72 .8 .42 .2", ".7 .52 .4 .16 .06 .2 .54 .74 .88 .58 .34", ".45 .3 .2 .12 .09 .26 .63 .83 .98 .8 .55"
    frame = read("page.template")
    first = re.search(r'<filter id="pour".*?</filter>\n<filter id="pour-thin".*?</filter>', frame, re.S)[0]
    dark = first.replace('id="pour"', 'id="pour-night"').replace('id="pour-thin"', 'id="pour-thin-night"')
    for letter, table in zip("RGB", night):
        dark = re.sub(rf'(<feFunc{letter} type="table" tableValues=")[^"]+', lambda m: m[1] + table, dark)
    made["night"] = dark
    page = re.sub(r"\{\{(\w+)\}\}", lambda m: made[m[1]], frame)
    (HERE / "page.html").write_text(page, encoding="utf-8", newline="\n")
    return page


if __name__ == "__main__":
    if "--rdr" in sys.argv:
        cut(sys.argv[sys.argv.index("--rdr") + 1])
    print(f"page.html {len(build()) // 1024} KB")
