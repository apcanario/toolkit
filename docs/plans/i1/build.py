#!/usr/bin/env python3
"""The page of the handpan: one part of ui/lib/instruments/ in four looks, each in a shadow root, one file and no request.

    python3 docs/plans/i1/build.py            writes docs/plans/i1/handpan.html
    python3 docs/plans/i1/build.py --check    exit 1 when the file is not the one that the sources give

It reads what the switchboard reads of a look (tokens, components.css, fonts) and <look>/instruments/handpan.{html,css,js}.
Needs Python 3.11, and Node for the tokens.
"""
import base64
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

HERE = Path(__file__).resolve().parent
UI = HERE.parents[2] / "ui"
sys.path.insert(0, str(UI / "gallery"))
import board_build as board  # noqa: E402

LOOKS = [("Apps", ["fronts/esc", "fronts/grv", "fronts/rstr"]), ("Playground systems", ["concepts/minimal"])]
WORDS = {"grv": "groovebox"}
LIB = UI / "lib" / "instruments"


class Tree(HTMLParser):
    """Just enough of a tree: each node is [tag, attributes, children], a text is a string."""

    def __init__(self, text: str):
        super().__init__(convert_charrefs=False)
        self.root = ["", {}, []]
        self.at = [self.root]
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        node = [tag, dict(attrs), []]
        self.at[-1][2].append(node)
        self.at.append(node)

    def handle_startendtag(self, tag, attrs):
        self.at[-1][2].append([tag, dict(attrs), []])

    def handle_endtag(self, tag):
        self.at.pop()

    def handle_data(self, data):
        if data.strip():
            self.at[-1][2].append(data.strip())

    def handle_entityref(self, name):
        self.at[-1][2].append(f"&{name};")


def printed(node) -> str:
    if isinstance(node, str):
        return node
    tag, attrs, inside = node
    body = "".join(map(printed, inside))
    if not tag:
        return body
    # the parser makes the names small; SVG has one that is not
    head = "".join(f" {'viewBox' if k == 'viewbox' else k}" + ("" if v is None else f'="{v}"') for k, v in attrs.items())
    return f"<{tag}{head}>{body}</{tag}>"


def finds(node, name, out=None):
    out = [] if out is None else out
    for child in node[2]:
        if not isinstance(child, str):
            if child[1].get("data-el") == name:
                out.append(child)
            finds(child, name, out)
    return out


def dress(bare: str, look: str) -> str:
    """The part in the markup of a look: an element with data-el is a place, and the element of the part takes its classes and stands there.
    The number of fields is data: the place of a field is for each of them, and that with data-centre for the one in the centre."""
    frame = Tree(look).root
    places = finds(frame, "field")

    def place_of(field):
        return next((p for p in places if ("data-centre" in p[1]) == ("data-centre" in field[1])), places[-1])

    def fill(node, scope):
        tag, attrs, inside = node
        name = attrs.get("data-el")
        if name:
            own = scope if scope[1].get("data-el") == name else next(iter(finds(scope, name)), None)
            if own:  # else it is of the look alone: a canvas
                tag, attrs, inside, scope = own[0], {**own[1], "class": attrs.get("class", "")}, inside or [c for c in own[2] if isinstance(c, str)], own
        out = []
        for child in inside:
            if isinstance(child, str):
                out.append(child)
            elif child[1].get("data-el") != "field":
                out.append(fill(child, scope))
            elif "data-centre" not in child[1]:
                out += [fill(place_of(f), f) for f in finds(scope, "field")]
        return [tag, attrs, out]

    return printed(fill(frame, Tree(bare).root))


def sheet(folder: Path) -> str:
    """What a look gives all its drawings by hand: its components.css, or the one that it had before the base drew it (AR-24.8)."""
    kept = HERE.parent / "ar-22" / "by-hand" / folder.name / "components.css"
    return (kept if kept.exists() else folder / "components.css").read_text("utf-8")


def faces(folder: Path, css: str) -> str:
    """@font-face and @property of a look, with the files in them."""
    rules = board.for_document(css)[0]
    return re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((folder / m[1]).read_bytes()).decode(), rules)


def module(path: Path, name: str) -> str:
    """A module as a function of its own in one classic script."""
    code = path.read_text("utf-8")
    code = re.sub(r"^import (\{[^}]*\}) from '[./]+(?:draw/)?([\w-]+)\.js';", lambda m: f"const {m[1].replace(' as ', ': ')} = ${m[2].replace('-', '_')};", code, flags=re.M)
    names = re.findall(r"^export (?:const|let|function) (\w+)", code, flags=re.M)
    code = re.sub(r"^export ", "", code, flags=re.M)
    # what a finger draws on takes strokes.js beside core.js
    more = "\n" + module(path.with_name("strokes.js"), "strokes") if name == "core" else ""
    # what the base draws on a canvas: the instruments ask for it since AR-22.4. No look of these pages has a draw.js
    if name == "frames":
        more = "".join("\n" + module(f, f.stem.replace("-", "_")) for f in sorted((UI / "lib" / "draw").glob("*ink.js"), key=lambda f: (f.name != "ink.js", f.name)))
    code = code.replace("import('../art.js')", "Promise.resolve({ instruments: async () => ({}) })")
    return f"const ${name} = (() => {{\n{code}return {{ {', '.join(names)} }};\n}})();{more}"


def page() -> str:
    bare = (LIB / "handpan.html").read_text("utf-8")
    lib = board.small((UI / "lib" / "lib.css").read_text("utf-8") + (LIB / "instruments.css").read_text("utf-8") + (LIB / "handpan.css").read_text("utf-8"))
    head, body, script = [], [], [module(UI / "lib" / "core.js", "core"), module(LIB / "frames.js", "frames"), module(LIB / "handpan.js", "handpan")]
    for group, folders in LOOKS:
        cells = []
        for path in folders:
            folder = UI / path
            name = folder.name
            css = sheet(folder)
            own = (own if (own := folder / "instruments").exists() else HERE.parent / "ar-22" / "by-hand" / folder.name)
            head.append(faces(folder, css))
            styles = board.small(board.tokens_css(folder, True) + board.for_document(css)[1] + (own / "handpan.css").read_text("utf-8"))
            markup = dress(bare, re.sub(r"\s*\n\s*", "", (own / "handpan.html").read_text("utf-8")))
            script.append(module(own / "handpan.js", name))
            cells.append(f'<figure id="{name}"><figcaption>{WORDS.get(name, name)}</figcaption><div class="host" data-look="{name}"><template shadowrootmode="open"><style>:host{{all:initial;display:block;height:100%}}\n{lib}\n{styles}</style>{markup}</template></div></figure>')
        body.append(f'<section aria-label="{group}"><h2>{group}</h2><div class="row">{"".join(cells)}</div></section>')
    looks = ", ".join(f"{n}: ${n}.look" for _, folders in LOOKS for n in (f.split("/")[1] for f in folders))
    script.append(f"const LOOKS = {{ {looks} }};\n" + (HERE / "page.js").read_text("utf-8") + board.page_fronts(UI))
    fill = {"css": (HERE / "page.css").read_text("utf-8").strip(), "faces": "\n".join(head), "body": "\n".join(body), "script": "'use strict';\n{\n" + "\n".join(script) + "\n}"}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out, text = HERE / "handpan.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == text else f"{out.name} is not the one that the sources give: run {Path(__file__).name}")
    out.write_text(text, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
