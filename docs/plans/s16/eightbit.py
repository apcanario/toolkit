#!/usr/bin/env python3
"""The look `eightbit`, second round: python3 docs/plans/s16/eightbit.py   (needs Node, which prints tokens.css)

One narrow house on a street of steps, and who lives in it. The machine that shows it has limits, and they are held by ui/test_eightbit.py and ui/tests/board-eightbit.spec.ts:
six colours, four in a tile; one dot of 2 px, and all stands on it; what lives or moves is a slot, 8 dots by 20, two side by side at most; three colours in each strip of
8 by 4 dots of a person; twelve pictures a second, and a move is a whole number of them; one thing moves by itself, and only while it plays.
"""
import json
import subprocess
import sys
from pathlib import Path

import eightbit_sprites as sprites

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "docs" / "plans" / "s14"))
from letters import outline  # noqa: E402

LOOK = ROOT / "ui" / "concepts" / "eightbit"
NS = "com.apcanario.toolkit"
KINDS = {"#": "k", "k": "k", "o": "o", "y": "y", "r": "r", "f": "f", "b": "b", "s": "skin", "c": "coat"}
INK, BONE, LAMP, RUST, VERDIGRIS, LILAC = "#1f1435", "#f6ecd2", "#ffc533", "#c4532c", "#24897b", "#8576dc"
FRAME = 1000 / 12


def tokens():
    colour = lambda h: {"$type": "color", "$value": {"colorSpace": "srgb", "components": [round(int(h[i:i + 2], 16) / 255, 4) for i in (1, 3, 5)], "hex": h}}
    px = lambda n: {"$type": "dimension", "$value": {"value": n, "unit": "px"}}
    ms = lambda frames: {"$type": "duration", "$value": {"value": round(frames * FRAME), "unit": "ms"}}
    text = lambda s: {"$type": "string", "$value": s}
    face = lambda n: {"$type": "fontFamily", "$value": [f"eightbit/{n}", "ui-monospace", "monospace"], "$extensions": {NS: {"css": f'"eightbit/{n}", ui-monospace, monospace'}}}
    colours = {"ink": (INK, INK), "bone": (BONE, BONE), "lamp": (LAMP, LAMP), "rust": (RUST, RUST), "verdigris": (VERDIGRIS, VERDIGRIS), "lilac": (LILAC, LILAC),
               "bg": (BONE, INK), "fg": (INK, BONE)}
    plain = {"slim": face("Slim"), "block": face("Block"), "tall": face("Tall"), "great": face("Great"), "t-1": px(16), "t-2": px(32), "t-4": px(64),
             "dot": px(2), "bold-line": px(4), "cell": px(16), "slot": px(40), "short": ms(3), "walk": ms(6), "steps-3": text("steps(3, end)"), "steps-6": text("steps(6, end)")}
    one = lambda i: {k: colour(v[i]) for k, v in colours.items()}
    pairs = [("fg", "bg"), ("ink", "lamp"), *((h, g, 3) for h in ("rust", "verdigris", "lilac") for g in ("ink", "bone"))]
    doc = {"$extensions": {NS: {"format": "2025.10 subset", "targets": [{"set": "light", "at": [], "selector": ":host"}, {"set": "dark", "at": [], "selector": ':host([data-mode="dark"])'}],
                                "pairs": [{"fg": p[0], "bg": p[1], **({"min": p[2]} if len(p) > 2 else {})} for p in pairs]}},
           "sets": {"light": {"primitive": {**one(0), **plain}}, "dark": {"primitive": one(1)}}}
    (LOOK / "design" / "tokens.json").write_text(json.dumps(doc, indent=1) + "\n", "utf-8")
    subprocess.run(["node", str(ROOT / "tokens" / "build.mjs"), str(LOOK / "design" / "tokens.json"), str(LOOK / "design" / "tokens.css")], check=True)
    (LOOK / "roles.json").write_text('{ "ground": "bg", "text": "fg", "accent": "verdigris", "line": "fg" }\n', "utf-8")


def s(name, css=""):
    """A sprite: one path for each colour, each area of dots with one edge."""
    rows = getattr(sprites, name.upper()).strip("\n").split("\n")
    w, h, paths = len(rows[0]), len(rows), {}
    for sign, kind in KINDS.items():
        plane = ["".join("#" if c == sign else "." for c in r) for r in rows]
        if d := "".join(f"M{x[0][0]} {x[0][1]}" + "".join(f"H{q[0]}" if o[1] == q[1] else f"V{q[1]}" for o, q in zip(x, x[1:])) + "z" for x in outline(plane)):
            paths[kind] = paths.get(kind, "") + d
    return f'<svg class="dots {css or name.lower()}" style="--w:{w};--h:{h}" viewBox="0 0 {w} {h}" aria-hidden="true">' + "".join(f'<path class="{k}" d="{d}"/>' for k, d in paths.items()) + "</svg>"


def tile(part, hue, inside, after=""):
    return f'<div class="lot {hue} at-{part}"><div class="cells">\n  {inside}\n</div></div>{after}\n'


def b(css, more="", el="button"):
    return f'<button data-el="{el}" class="arch {css}">{more}</button>'


def win(kind="dark", more=""):
    """One window. dark: nobody is seen; lit: a light; in: a light and who is at home; blind: it is down; late: a light at night only."""
    home = kind not in ("dark", "lit", "blind", "late")
    return f'<i class="win {"lit in" if home else kind}{more}">{s(kind) if home else ""}</i>'


def front(n):
    """The front of the house. Who is at home is written once, so each night is the same night."""
    who = "dark dancer late lit blind dark cat dark lit late dark writer dark late lit dark blind dark lit late dark runner dark lit dark late lit dark dark porter late dark blind dark lit dark dancer dark late lit dark cat late dark blind lit dark writer".split()
    return "".join(win(who[i % len(who)]) for i in range(n))


BOX = '<i class="box"></i>'
TENANTS = ("dancer", "writer", "runner")
P = {}
P["button"] = tile("button", "rust", b("sign", s("shut", "to") + s("ajar", "open")) + "\n  " + b("plate") + b("plate") + "\n  " + b("plate bell", s("play", "go") + s("pause", "hold")) + f'<i class="hall-of arch">{s("dancer", "one")}{s("dancer2", "two")}{s("cat")}<i class="bulb"></i><i class="roll"></i></i>')
P["choice"] = tile("choice", "lilac", '<i class="stacks">' + "".join(f'<i class="stack n{i}"><i class="up">{s("cat")}</i></i>' for i in (1, 2, 3)) + '</i>\n  <div data-el="choice" class="floor top">' + b("pane", el="item") * 3
    + '</div>\n  <div data-el="choice" class="floor">' + "".join(b("pane sky", s(n), "item") for n in ("rain", "wind", "sea")) + "</div>")
P["switch"] = tile("switch", "verdigris", "\n  ".join(f'<button data-el="switch" class="room"><i class="sash more">{s("cat")}<i class="blind"></i></i><i class="sash">{s(n)}<i class="blind"></i></i></button>' for n in ("dancer", "runner", "writer")))
P["slider"] = tile("slider", "rust", '<div data-el="slider" class="street"><i class="front"></i><i class="lights">' + "".join(s(n).replace('style="', f'style="--x:{x};--y:{y};') for n, x, y in (("dancer", 1, 0), ("cat", 3, 0), ("writer", 5, 1), ("runner", 8, 0), ("cat", 10, 1), ("dancer", 13, 1), ("writer", 15, 0))) + f'</i><div class="board"><label data-el="label" class="slim"></label><output data-el="output" class="tall"></output></div>'
    f'<i class="road"></i><i class="doors">{s("shut") * 6}</i><i class="walker">{s("porter")}{s("porter2", "stride")}<i class="pole">{s("pole", "torch")}</i></i><input data-el="input" class="range"></div>')
SCENES = [
    '<i class="scene day">' + "".join(win(n) for n in TENANTS) + "".join(win(k, " far") for k in ("dark", "late", "blind", "dark", "lit", "dark", "late")) + "</i>",
    '<i class="scene week"><i class="line"></i>' + "".join(f'<i class="peg">{s(x)}</i>' for x in ("shirt", "trousers", "coat", "socks", "shirt", "coat", "trousers")) + '<i class="under">' + "".join(win(k) for k in ("late", "lit", "dark", "cat", "dark")) + "</i></i>",
    f'<i class="scene year">{s("case")}{s("case", "case second")}{s("cat")}{s("cup")}<i class="shelf"></i><i class="under">{"".join(win(k) for k in ("blind", "dark", "dark", "lit", "dark"))}</i></i>']
P["tabs"] = tile("tabs", "lilac", "\n  ".join(f'<div data-el="panel" class="view">{w}<h3 data-el="title" class="head"></h3><p data-el="text" class="slim say"></p></div>' for w in SCENES)
    + '\n  <div data-el="tabs" class="shops">' + b("shop", el="tab") * 3 + "</div>")
P["sheet"] = tile("sheet", "rust", f'<i class="house">{front(64)}</i>\n  ' + b("plate gate", el="opener"),
    '\n<dialog data-el="sheet" class="lodge-of lilac"><i class="lintel"></i><div class="counter">' + s("porter") + '<h2 data-el="heading" class="head"></h2>' + b("plate", el="close") + "</div>"
    '<div data-el="body" class="goods"><p data-el="text" class="slim say"></p><label data-el="label" class="slim"></label><input data-el="field" class="entry">' + b("plate main", el="next") + "</div></dialog>")
P["disclosure"] = tile("disclosure", "verdigris", "\n  ".join(f'<details data-el="disclosure" class="flat"><summary data-el="summary" class="landing"><i class="entrance">{s("ajar")}{s("shut")}</i></summary><div data-el="body" class="slim inside">{s(n)}</div></details>' for n in ("radio", "bowl")))
P["pager"] = tile("pager", "lilac", '<div data-el="pager" class="well"><output data-el="output" class="tall"></output><i class="stairs">' + "".join(f'<i class="stair" style="--n:{i}"></i>' for i in range(5)) + f'<i class="climber">{s("porter")}</i>{s("cat")}</i>'
    + b("plate before", s("next"), "step") + b("plate after", s("next"), "step") + "</div>")
P["field"] = tile("field", "rust", f'<div data-el="field" class="number-of"><label data-el="label" class="tag"></label><div class="enamel arch"><input data-el="input" class="number">{win("writer", " flat-of").replace("</i>", '<i class="roll"></i></i>')}</div><div class="notes"><p data-el="hint" class="tag"></p><p data-el="error" class="tag wrong"></p></div></div>')
P["card"] = tile("card", "verdigris", f'<article data-el="card" class="bath"><i class="tiles"></i>{s("tub")}<i class="over">{win("dark")}{win("late")}{win("lit")}{win("dark")}{win("late")}{win("dark")}{win("dark")}</i><h3 data-el="title" class="head"></h3><p data-el="text" class="slim say"></p><p data-el="meta" class="slim meta"></p></article>')
P["row"] = tile("row", "verdigris", '<ul data-el="list" class="hall">' + "".join(f'<li data-el="row" class="storey"><i class="win">{s(n)}</i><span data-el="name" class="what"></span><span data-el="meta" class="slim when"></span></li>' for n in TENANTS) + "</ul>")
P["toast"] = tile("toast", "lilac", f'<i class="post">{s("gull")}{BOX * 4}<i class="box due"><i class="letter"></i></i>{BOX * 10}</i>\n  ' + b("plate save", s("envelope"), "opener"),
    f'\n<div data-el="toast"><div data-el="note" class="note lilac arch">{s("fly")}<span data-el="text" class="said"></span>' + b("plate", el="action") + b("plate shut-it", s("cross"), "close") + "</div></div>")

if __name__ == "__main__":
    tokens()
    for name, html in P.items():
        (LOOK / "markup" / f"{name}.html").write_text(html, "utf-8")
    print(sum(map(len, P.values())), "bytes")
