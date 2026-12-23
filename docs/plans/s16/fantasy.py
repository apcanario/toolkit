#!/usr/bin/env python3
"""The look `fantasy`, second round: python3 docs/plans/s16/fantasy.py   (needs numpy, scipy, Pillow; Node prints tokens.css)

A tide lamp, cut from one block of alabaster by one hand, so that a harbour can read the water at night: the keeper puts a flame behind the pane that is true now.
Writes design/, roles.json, markup/, and the pictures of the carvings at the foot of components.css. The rules above them are written by hand.
"""
import base64
import json
import subprocess
from pathlib import Path

import numpy as np

import fantasy_forms as forms
from fantasy_carve import veins, webp

ROOT = Path(__file__).resolve().parents[3]
LOOK = ROOT / "ui" / "concepts" / "fantasy"
NS = "com.apcanario.toolkit"

# name -> (day, night)
COLOURS = {
    "stone": ("#d3cbbe", "#252732"), "stone-lit": ("#e5ded1", "#313441"), "stone-deep": ("#b7ad9f", "#191a24"), "scribe": ("#756b72", "#8d90a6"),
    "text": ("#1f1728", "#fdedce"), "quiet": ("#463c4a", "#c9c2c6"),
    "shine": ("#fffbf0/.8", "#c4d2ff/.24"), "shade": ("#3a2a2c/.5", "#04040d/.72"), "edge": ("#3a2a2c/.34", "#04040d/.6"),
    "flame": ("#f2a13a", "#f2a13a"), "heart": ("#ffe2a0", "#ffe6ad"), "rim": ("#cf6a1c", "#cf6a1c"), "ember": ("#e9b569", "#cb8836"), "on-ember": ("#1f0a04", "#1f0a04"), "soot": ("#1f0a04", "#1f0a04"),
    "brass": ("#83602a", "#c39a55"), "hand": ("#1f1728", "#f5e0ba"), "veil": ("#1e1428/.62", "#04040d/.74"),
}
PAIRS = [("text", "stone"), ("text", "stone-lit"), ("text", "stone-deep"), ("quiet", "stone"), ("soot", "flame"), ("on-ember", "ember"), ("soot", "heart"), ("soot", "rim", 3), ("brass", "stone", 3), ("hand", "stone", 3)]


def tokens():
    def colour(v):
        hexa, _, alpha = v.partition("/")
        return {"$type": "color", "$value": {"colorSpace": "srgb", "components": [round(int(hexa[i:i + 2], 16) / 255, 4) for i in (1, 3, 5)], "hex": hexa, **({"alpha": float(alpha)} if alpha else {})}}
    px = lambda n: {"$type": "dimension", "$value": {"value": n, "unit": "px"}}
    ms = lambda n: {"$type": "duration", "$value": {"value": n, "unit": "ms"}}
    ease = lambda s: {"$type": "string", "$value": s}
    plain = {
        "face": {"$type": "fontFamily", "$value": ["fantasy/Marcellus", "Palatino", "serif"], "$extensions": {NS: {"css": '"fantasy/Marcellus", Palatino, serif'}}},
        "t-s": px(17), "t-m": px(20), "corner": px(5), "pad": px(14),
        "touch": ms(140), "turn": ms(520), "kindle": ms(760), "heavy": ease("cubic-bezier(.45, 0, .15, 1)"), "burn": ease("cubic-bezier(.2, .7, .2, 1)"),
    }
    one = lambda i: {k: colour(v[i]) for k, v in COLOURS.items()}
    doc = {"$extensions": {NS: {"format": "2025.10 subset",
                                "targets": [{"set": "light", "at": [], "selector": ":host"}, {"set": "dark", "at": [], "selector": ':host([data-mode="dark"])'}],
                                "pairs": [{"fg": p[0], "bg": p[1], **({"min": p[2]} if len(p) > 2 else {})} for p in PAIRS]}},
           "sets": {"light": {"primitive": {**one(0), **plain}}, "dark": {"primitive": one(1)}}}
    (LOOK / "design" / "tokens.json").write_text(json.dumps(doc, indent=1) + "\n", "utf-8")
    subprocess.run(["node", str(ROOT / "tokens" / "build.mjs"), str(LOOK / "design" / "tokens.json"), str(LOOK / "design" / "tokens.css")], check=True)
    (LOOK / "roles.json").write_text('{ "ground": "stone", "text": "text", "accent": "flame", "line": "scribe" }\n', "utf-8")


def b(css, more="", el="button"):
    return f'<button data-el="{el}" class="{css}">{more}</button>'


def carved(name, more=""):
    """A carving in the sun, and the same one before the flame. The flame is between the two."""
    return f'<i class="day c-{name}"></i><i class="fire">{more}<i class="dark c-{name}-dark"></i></i>'


def tile(part, inside, after=""):
    return f'<div class="block at-{part}">\n  <i class="skin vein"></i>\n  {inside}\n</div>{after}\n'


GLOW = '<i class="glow vein-after"></i>'
CUT = '<svg class="cut" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg>'
P = {}
P["button"] = tile("button", b("slab great", GLOW) + "\n  " + b("slab one", GLOW) + b("slab two", GLOW) + "\n  " + b("oculus", f'<i class="collar"></i>{GLOW}<svg class="sign" viewBox="0 0 24 24" aria-hidden="true"><path class="go" d="M8.500 5.200 19 12 8.500 18.800z"/><path class="hold" d="M7 6h3.600v12H7zM13.400 6H17v12h-3.600z"/></svg>'))
P["choice"] = tile("choice", '<div data-el="choice" class="arcade">' + "".join(b(f"niche n{i}", f'{GLOW}<i class="plait"><i class="day c-plait{i}"></i><i class="dark c-plait{i}-dark"></i></i>', "item") for i in (1, 2, 3)) + '</div>\n  <div data-el="choice" class="course">' + b("slab", GLOW, "item") * 3 + "</div>")
P["switch"] = tile("switch", "\n  ".join(b("keep", '<i class="spill"><i></i></i><i class="slot"><i class="hole"></i><i class="shutter c-boss"></i></i>', "switch") for _ in range(3)))
P["slider"] = tile("slider", '<div data-el="slider" class="tide"><label data-el="label" class="small"></label><output data-el="output" class="big"></output><i class="shore"><i class="day c-frieze"></i><i class="lit"><i class="behind"><i class="spot"></i><i class="dark c-frieze-dark"></i><i class="day faint c-frieze"></i></i></i></i>'
    '<i class="rail"></i><i class="grip"><i class="knob c-boss"></i></i><input data-el="input" class="pull"></div>')
P["tabs"] = tile("tabs", "\n  ".join(f'<div data-el="panel" class="view"><i class="rose vein-after"><i class="dark c-{n}-dark"></i></i><h3 data-el="title" class="title"></h3><p data-el="text" class="say"></p></div>' for n in ("four", "seven", "twelve"))
    + '\n  <i class="cord c-rope"></i><div data-el="tabs" class="course">' + b("slab", GLOW, "tab") * 3 + "</div>")
P["sheet"] = tile("sheet", f'<i class="knot">{carved("knot")}</i>\n  ' + b("slab great", GLOW, "opener"),
    '\n<dialog data-el="sheet" class="leaf"><i class="crest"><i class="dark c-frieze-dark"></i><i class="day faint c-frieze"></i></i><h2 data-el="heading" class="title"></h2>' + b("slab", GLOW, "close") + '<div data-el="body" class="inner"><p data-el="text" class="say"></p><label data-el="label" class="small"></label><input data-el="field" class="hollow">' + b("slab great", GLOW, "next") + "</div></dialog>")
P["disclosure"] = tile("disclosure", "\n  ".join('<details data-el="disclosure" class="hatch"><summary data-el="summary" class="lid"><i class="latch"><i class="c-boss"></i>' + CUT + '</i></summary><div data-el="body" class="chamber"></div></details>' for _ in range(2)))
P["pager"] = tile("pager", '<div data-el="pager" class="phases"><i class="moon"><i class="glow"></i><i class="cover"><i class="day c-disc"></i></i></i><output data-el="output" class="title"></output>' + b("slab before", GLOW + CUT, "step") + b("slab after", GLOW + CUT, "step") + "</div>")
P["field"] = tile("field", '<div data-el="field" class="mark"><label data-el="label" class="small"></label><input data-el="input" class="number"><i class="frame day c-month"></i><i class="crack"><svg viewBox="0 0 200 110" preserveAspectRatio="none" aria-hidden="true"><path d="M36 0l7 19-10 14 15 17-6 12"/><path d="M168 110l-9-21 12-13-14-15 5-14"/><path d="M48 50l12 4M157 61l-12-3"/></svg></i><p data-el="hint" class="small"></p><p data-el="error" class="small wrong"></p></div>')
P["card"] = tile("card", '<article data-el="card" class="strait"><i class="sea"><i class="day c-sea"></i></i><h3 data-el="title" class="title"></h3><p data-el="text" class="say"></p><p data-el="meta" class="small meta"></p></article>')
P["row"] = tile("row", '<ul data-el="list" class="hours">' + '<li data-el="row" class="hour"><i class="pit"></i><span data-el="name" class="deed"></span><span data-el="meta" class="small"></span></li>' * 3 + "</ul>")
P["toast"] = tile("toast", f'<i class="seal">{carved("three")}</i>\n  ' + b("slab great", GLOW, "opener"),
    '\n<div data-el="toast"><div data-el="note" class="note"><i class="wick"></i><span data-el="text"></span>' + b("slab", GLOW, "action") + b("slab off", GLOW + '<svg class="cut" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>', "close") + "</div></div>")

# name -> (block, scale of the day, scale of the dark or None)
CARVED = {
    "knot": (forms.knot, 1.35, 1.1), "frieze": (forms.frieze, 1.35, 1.1), "short": (lambda: forms.frieze(134, 66, 2, 4.7), 2, 1.5), "month": (forms.month, 1.5, None), "disc": (forms.disc, 1.5, None), "sea": (forms.sea, 1.3, None),
    "four": (lambda: forms.rosette(4, 3, a=.165, R=.262, wide=.044, turn=-np.pi / 4), None, 1.3), "seven": (lambda: forms.rosette(7, 3, wide=.036), None, 1.3), "twelve": (lambda: forms.rosette(12, 5, a=.135, R=.29, wide=.027), None, 1.4),
    "three": (lambda: forms.rosette(3, 2, a=.17, R=.25, wide=.052), 1.3, 1.1), "rope": (forms.rope, 2, None), "boss": (forms.boss, 2, None),
    "plait1": (lambda: forms.braid(1), 1.5, 1.2), "plait2": (lambda: forms.braid(2), 1.5, 1.2), "plait3": (lambda: forms.braid(3), 1.5, 1.2),
}
START, END = "/* ---- The carvings, written by docs/plans/s16/fantasy.py ---- */", "/* ---- end of the carvings ---- */"


def pictures():
    url = lambda data: f"url(data:image/webp;base64,{base64.b64encode(data).decode()})"
    out, total = [], 0
    for name, (make, day, dark) in CARVED.items():
        block = make()
        kept = ([(f"c-{name}", webp(block.day(scale=day, rough=0, coat={"boss": 0, "sea": .1, "disc": .3}.get(name, .46)), 24, 80 if name == "disc" else 48))] if day else []) + ([(f"c-{name}-dark", webp(block.against(scale=dark), 5, 50))] if dark else [])
        for css, data in kept:
            total += len(data)
            print(f"{css:16}{len(data):7}")
            rule = f".{css} {{ background-image: {url(data)}; }}"
            # on a phone the serpent of the slider is a shorter one, with its head and its tail
            out.append(rule if not name.startswith("short") else f"@container (max-height: 236px) and (max-width: 339px) {{ .shore .{css.replace('short', 'frieze')} {{ background-image: {url(data)}; }} }}")
    stone = webp(veins(), 20, 45)
    total += len(stone)
    out.append(f".vein, .vein-after::after {{ background-image: {url(stone)}; }}")
    print("stone", len(stone))
    print("carvings", total, "bytes")
    css = (LOOK / "components.css").read_text("utf-8")
    a, z = css.index(START), css.index(END)
    (LOOK / "components.css").write_text(css[:a] + START + "\n" + "\n".join(out) + "\n" + css[z:], "utf-8")


if __name__ == "__main__":
    import sys
    tokens()
    for name, html in P.items():
        (LOOK / "markup" / f"{name}.html").write_text(html, "utf-8")
    if "--no-pictures" not in sys.argv:
        pictures()
