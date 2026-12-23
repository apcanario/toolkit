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

NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
# the plate of rdr as it starts: A minor from 53 to 79 (clock.js, padRange and scalePcs), and the notes of its first chord
RDR = "".join(f'<span data-el="lane" data-value="{n}" data-at="{n}"{" data-wide" if n % 12 in (9, 0, 4, 7) else ""}>{NOTES[n % 12]}{n // 12 - 1}</span>' for n in range(53, 80) if (n - 9) % 12 in (0, 2, 3, 5, 7, 8, 10))


def pad(name, release, fingers, x, y, lanes=""):
    """The bare markup with the data of one app: x and y are (name, min, max, step, value, words). The name is on the range too: a look has a place for the words or not."""
    axis = lambda a, v: f'<span data-el="{a}-label">{v[0]}</span><output data-el="{a}-value">{(v[5] or "{value}").replace("{value}", str(v[4]))}</output><input data-el="{a}" type="range" aria-label="{v[0]}" min="{v[1]}" max="{v[2]}" step="{v[3]}" value="{v[4]}"' + (f' data-text="{v[5]}"' if v[5] else "") + ">"
    return f'<div data-part="touch-pad" data-el="touch-pad" aria-label="{name}" data-release="{release}"><div data-el="surface">{lanes}' + '<i data-el="finger"></i>' * fingers + f'{axis("x", x)}{axis("y", y)}</div></div>'


# what differs from the bare markup in ui/lib/instruments/: the data of each app
DATA = {
    ("rdr", "touch-pad"): pad("Pad", "none", 4, ("Brightness", 0, 100, 1, 50, ""), ("Pitch", 53, 79, "any", 66, ""), RDR),
    ("ram", "touch-pad"): pad("Effort and worth", "stay", 1, ("Effort", 0, 10, 1, 6, ""), ("Worth", 0, 10, 1, 7, "")),
    ("scifi", "touch-pad"): pad("Course", "home", 3, ("Bearing", -45, 45, 1, 0, "{value}°"), ("Elevation", -30, 30, 1, 0, "{value}°")),
}
FINGERS = {("rdr", "harmony-pad"): 4, ("scifi", "harmony-pad"): 3}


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
    lib = board.small((UI / "lib" / "lib.css").read_text("utf-8") + (LIB / "instruments.css").read_text("utf-8"))
    head, sections, script, names = [], [], [pan.module(UI / "lib" / "core.js", "core"), pan.module(LIB / "touch-pad.js", "pads")], []
    for part, title in PADS:
        bare, groups = (LIB / f"{part}.html").read_text("utf-8"), []
        for group, folders in LOOKS:
            cells = []
            for path in folders:
                folder = UI / path
                name, own = folder.name, folder / "instruments"
                css = (folder / "components.css").read_text("utf-8")
                if part == PADS[0][0]:
                    head.append(pan.faces(folder, css))
                styles = board.small(board.tokens_css(folder, True) + board.for_document(css)[1] + (own / f"{part}.css").read_text("utf-8"))
                data = DATA.get((name, part), bare).replace('<i data-el="finger"></i>', '<i data-el="finger"></i>' * FINGERS.get((name, part), 1))
                # the harmony pad of rdr has the ground and the letters of its touch pad
                if part != PADS[0][0] and name == "rdr":
                    styles = styles.replace(board.small((own / f"{part}.css").read_text("utf-8")), "") + board.small((own / "touch-pad.css").read_text("utf-8") + (own / f"{part}.css").read_text("utf-8"))
                markup = dress(data, re.sub(r"\s*\n\s*", "", (own / f"{part}.html").read_text("utf-8")))
                key = f"{name}_{part.split('-')[0]}"
                names.append(f'"{name} {part}": ${key}.look')
                script.append(pan.module(own / f"{part}.js", key))
                cells.append(f'<figure><figcaption>{WORDS.get(name, name)}</figcaption><div class="host" data-look="{name}" data-pad="{part}"><template shadowrootmode="open"><style>:host{{all:initial;display:block;height:100%}}[hidden]{{display:none!important}}\n{lib}\n{styles}</style>{markup}</template></div></figure>')
            groups.append(f'<div class="group" role="group" aria-label="{title}, {group}"><h3>{group}</h3><div class="row">{"".join(cells)}</div></div>')
        sections.append(f'<section class="{part}"><h2>{title}</h2><div class="groups">{"".join(groups)}</div></section>')
    script.append(f"const LOOKS = {{ {', '.join(names)} }};\n" + (HERE / "page.js").read_text("utf-8"))
    fill = {"css": (HERE / "page.css").read_text("utf-8").strip(), "faces": "\n".join(head), "body": "\n".join(sections), "script": "'use strict';\n{\n" + "\n".join(script) + "\n}"}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out, text = HERE / "pads.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == text else f"{out.name} is not the one that the sources give: run {Path(__file__).name}")
    out.write_text(text, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
