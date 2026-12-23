#!/usr/bin/env python3
"""The markup of the look `eightbit`: python3 docs/plans/s14/eightbit.py

One house. Each part is a place in it, drawn with dots of one size: sprites.py has the drawings, letters.py the letters. A tile has four colours and no more.
"""
from pathlib import Path

import sprites
from letters import outline

OUT = Path(__file__).resolve().parents[3] / "ui" / "concepts" / "eightbit" / "markup"
NAMES = {"#": "k", "o": "o", "y": "y", "r": "r", "f": "f", "b": "b"}


def s(name, css=""):
    """A sprite: one path for each colour, each area of dots with one edge."""
    rows = getattr(sprites, name.upper()).strip("\n").split("\n")
    w, h = max(map(len, rows)), len(rows)
    paths = ""
    for sign, kind in NAMES.items():
        plane = ["".join("#" if c == sign else "." for c in r) for r in rows]
        d = "".join(f"M{x[0][0]} {x[0][1]}" + "".join(f"H{b[0]}" if a[1] == b[1] else f"V{b[1]}" for a, b in zip(x, x[1:])) + "z" for x in outline(plane))
        if d:
            paths += f'<path class="{kind}" d="{d}"/>'
    return f'<svg class="s {css or name.lower()}" style="--w:{w};--h:{h}" viewBox="0 0 {w} {h}" aria-hidden="true">{paths}</svg>'


def tile(part, hue, inside, after=""):
    return f'<div class="lot {hue} at-{part}"><div class="cells">\n  {inside}\n</div></div>{after}\n'


def b(css, more="", el="button"):
    return f'<button data-el="{el}" class="{css}">{more}</button>'


def windows(n):
    """The front of the house. Who is at home is written here once, so each night is the same night."""
    who = ["", "in lodger", "", "lit", "blind", "in cat", "lit", "", "in plant", "", "lit", "", "in cook", "blind", "lit", "", "", "lit", "in lodger", "", "in plant", "", "lit", "blind", "", "in cat"]
    out = ""
    for i in range(n):
        kind = who[i % len(who)]
        name = {"in lodger": "lodger", "in cook": "stretch", "in cat": "cat", "in plant": "plant"}.get(kind, "")
        out += f'<i class="win {kind.split(" ")[0] if name else kind}">{s(name) if name else ""}</i>'
    return out


parts = {}
parts["button"] = tile("button", "red", b("plate sign") + "\n  " + b("plate") + b("plate") + "\n  " + b("plate door", s("play", "go") + s("pause", "hold")) + f'<i class="wall-top">{s("cat")}{s("plant")}</i>')

parts["choice"] = tile("choice", "blue", s("cloud") + '<i class="stacks">' + "".join(f'<i class="stack n{i}">{s("smoke", "smoke one")}{s("smoke", "smoke two")}</i>' for i in (1, 2, 3)) + "</i>\n  "
    + '<div data-el="choice" class="floor top">' + b("pane", el="item") * 3 + '</div>\n  <div data-el="choice" class="floor">' + "".join(b("pane small", s(n), "item") for n in ("rain", "wind", "sea")) + "</div>")

parts["switch"] = tile("switch", "green", "\n  ".join(b("room", f'<i class="hang">{s("bulb")}{s("lit", "glow")}{s("socket")}</i>{s("lodger")}', "switch") for _ in range(3)))

parts["slider"] = tile("slider", "red", '<div data-el="slider" class="street"><i class="front"></i><i class="front lights"></i><div class="board"><label data-el="label" class="slim"></label><output data-el="output" class="tall"></output></div>'
    + f'<i class="road"></i><i class="walker">{s("lighter")}</i><input data-el="input" class="range"></div>')

SCENES = [
    f'<i class="scene day">{s("sun")}{s("moon")}{s("cloud")}<i class="roof"></i>{s("cock")}</i>',
    '<i class="scene week"><i class="line"></i>' + "".join(f'<i class="peg">{x}</i>' for x in (s("shirt"), "", s("trousers"), s("socks"), "", s("dress"), "")) + "</i>",
    f'<i class="scene year">{s("case")}{s("case")}{s("cup")}<i class="shelf"></i></i>']
parts["tabs"] = tile("tabs", "blue", "\n  ".join(f'<div data-el="panel" class="view">{w}<h3 data-el="title" class="head"></h3><p data-el="text" class="slim say"></p></div>' for w in SCENES)
    + '\n  <div data-el="tabs" class="shops">' + b("shop", el="tab") * 3 + "</div>")

parts["sheet"] = tile("sheet", "red", f'<i class="house">{windows(48)}</i>\n  ' + b("plate shutter", el="opener"),
    '\n<dialog data-el="sheet" class="shopfront blue"><i class="awning"></i><div class="counter"><h2 data-el="heading" class="head"></h2>' + b("plate", el="close") + "</div>"
    '<div data-el="body" class="goods"><p data-el="text" class="slim say"></p><label data-el="label" class="slim"></label><input data-el="field" class="entry">' + b("plate main", el="next") + "</div></dialog>")

parts["disclosure"] = tile("disclosure", "green", "\n  ".join(
    f'<details data-el="disclosure" class="flat"><summary data-el="summary" class="landing">{s("shut")}{s("ajar")}</summary><div data-el="body" class="slim inside">{s(n)}</div></details>' for n in ("radio", "bowl")))

parts["pager"] = tile("pager", "blue", f'<div data-el="pager" class="well"><output data-el="output" class="tall"></output>{s("cloud")}<i class="stairs">' + "".join(f'<i class="stair" style="--n:{i}"></i>' for i in range(5)) + f'{s("lodger", "climber")}{s("cat")}</i>'
    + b("plate back", s("next"), "step") + b("plate on", s("next"), "step") + "</div>")

parts["field"] = tile("field", "red", '<div data-el="field" class="number-of"><label data-el="label" class="tag"></label><div class="enamel"><input data-el="input" class="number"></div>'
    '<div class="notes"><p data-el="hint" class="tag"></p><p data-el="error" class="tag wrong"></p></div></div>')

parts["card"] = tile("card", "blue", f'<article data-el="card" class="bath"><i class="tiles"></i>{s("tub")}{s("cat")}{s("plant")}<i class="drip"></i><h3 data-el="title" class="head"></h3><p data-el="text" class="slim say"></p><p data-el="meta" class="slim meta"></p></article>')

parts["row"] = tile("row", "green", '<ul data-el="list" class="hall">' + "".join(f'<li data-el="row" class="lodge">{s(n)}<span data-el="name" class="what"></span><span data-el="meta" class="slim when"></span></li>' for n in ("stretch", "write", "run")) + "</ul>")

parts["toast"] = tile("toast", "red", f'<i class="post">{s("pigeon")}<i class="lid"></i><i class="slot"><i class="letter"></i></i>{s("envelope")}</i>\n  ' + b("plate save", el="opener"),
    f'\n<div data-el="toast"><div data-el="note" class="note red">{s("fly")}<span data-el="text" class="said"></span>' + b("plate", el="action") + b("plate shut-it", s("cross"), "close") + "</div></div>")

if __name__ == "__main__":
    for name, html in parts.items():
        (OUT / f"{name}.html").write_text(html, "utf-8")
    print(sum(len(h) for h in parts.values()), "bytes")
