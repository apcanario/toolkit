#!/usr/bin/env python3
"""The tokens and the markup of the look `tube`: every drawing of its twelve parts, worked out as wire in space.

    python3 docs/plans/look-tube/draw.py      writes ui/concepts/tube/{design,markup,roles.json}

One rule for all of it: a tile has one point far away, and each line that goes into the depth goes to it. So a tile may be wide or high: a drawing with one far point stays right when it is stretched.
The CSS (components.css) and the instruments are written by hand. The places of the controls stand in both: here in PLACE, there as --x, --y, --w and --h.
"""
import json
import re
from math import cos, pi, sin
from pathlib import Path

LOOK = Path(__file__).resolve().parents[3] / "ui/concepts/tube"

# ---- colours and sizes: (day, night), or one for both ----
TOKENS = {
    "colour": {
        "glass": ("#bdeebf", "#0a0603"), "haze": ("#a6dfb0", "#1f1206"), "back": ("#c0efc3", "#120a04"),
        "words": ("#04241b", "#ffe3a8"), "faint": ("#1d5040", "#cf9440"), "beam": ("#08382a", "#ffb52e"), "hot": ("#021711", "#fff3d0"),
        "far": ("rgba(8, 56, 42, 0.56)", "rgba(255, 181, 46, 0.46)"), "deep": ("rgba(8, 56, 42, 0.3)", "rgba(255, 181, 46, 0.24)"), "lit": ("rgba(8, 56, 42, 0.16)", "rgba(255, 181, 46, 0.17)"),
        "glow": ("rgba(8, 56, 42, 0)", "rgba(255, 160, 30, 0.36)"), "signal": ("#8d1503", "#ff7350"), "alert": ("rgba(141, 21, 3, 0.14)", "rgba(255, 115, 80, 0.2)"),
        "main": ("#08382a", "#ffb52e"), "on-main": ("#dcfadb", "#1a0d00"), "edge": ("rgba(244, 255, 226, 0.92)", "rgba(0, 0, 0, 0.72)"), "rim": ("#fbfff0", "#1c1207"), "shade": ("rgba(126, 190, 146, 0.86)", "rgba(6, 3, 1, 0.84)"),
    },
    "type": {"face": '"tube/Beam", "Segoe UI", sans-serif', "t-m": "14px", "t-l": "18px"},
    "size": {"side": "12px"},
    "motion": {"near": "0.14s", "turn": "0.5s", "fold": "0.3s", "glide": "cubic-bezier(.2, .7, .2, 1)", "seat": "cubic-bezier(.2, 1.2, .4, 1)"},
}
PAIRS = [("words", "glass"), ("words", "back"), ("faint", "glass"), ("beam", "glass", 3), ("signal", "back"), ("on-main", "main")]


def token(css):
    if m := re.fullmatch(r"#([0-9a-f]{6})", css):
        parts, alpha = [int(m[1][i:i + 2], 16) for i in (0, 2, 4)], None
    elif m := re.fullmatch(r"rgba\((\d+), (\d+), (\d+), ([\d.]+)\)", css):
        parts, alpha = [int(m[i]) for i in (1, 2, 3)], float(m[4])
    elif m := re.fullmatch(r"([\d.]+)(px|s)", css):
        return {"$type": "dimension" if m[2] == "px" else "duration", "$value": {"value": float(m[1]) if "." in m[1] else int(m[1]), "unit": m[2]}}
    else:
        return {"$type": "string", "$value": css}
    value = {"colorSpace": "srgb", "components": [round(p / 255, 4) for p in parts], "hex": "#%02x%02x%02x" % tuple(parts)}
    return {"$type": "color", "$value": value | ({"alpha": alpha} if alpha is not None else {})}


def tokens():
    pick = lambda i: {n: token(v[i] if isinstance(v, tuple) else v) for n, v in TOKENS["colour"].items()}
    rest = {n: token(v) for group in ("type", "size", "motion") for n, v in TOKENS[group].items()}
    doc = {"$extensions": {"com.apcanario.toolkit": {"format": "2025.10 subset", "targets": [{"set": "light", "at": [], "selector": ":host"}, {"set": "dark", "at": [], "selector": ':host([data-mode="dark"])'}],
                                                      "pairs": [dict(zip(("fg", "bg", "min"), p)) for p in PAIRS]}},
           "sets": {"light": {"primitive": pick(0) | rest}, "dark": {"primitive": pick(1)}}}
    (LOOK / "design/tokens.json").write_text(json.dumps(doc, indent=1) + "\n", "utf-8")
    (LOOK / "roles.json").write_text('{ "ground": "glass", "text": "words", "accent": "beam", "line": "far" }\n', "utf-8")


# ---- wire ----
n = lambda v: f"{v:.1f}".removesuffix(".0").replace("-0.0", "0") if abs(v) >= .05 else "0"
d = lambda lines: "".join("M" + "L".join(f"{n(x)} {n(y)}" for x, y in l) for l in lines)
dots = lambda pts: "".join(f"M{n(x)} {n(y)}h0" for x, y in dict.fromkeys(pts))
path = lambda lines, css: f'<path class="{css}" d="{d(lines)}"/>' if lines else ""


def svg(inside, css, box="0 0 100 100", stretch=True):
    return f'<svg class="{css}" viewBox="{box}"{" preserveAspectRatio=" + chr(34) + "none" + chr(34) if stretch else ""} aria-hidden="true">{inside}</svg>'


def near(lines, ends=(), css=""):
    """Lines that count: a glow under them, the beam, and the bright points where it stands still."""
    more = f" {css}" if css else ""
    return path(lines, "halo" + more) + path(lines, "near" + more) + (f'<path class="tip{more}" d="{dots(ends)}"/>' if ends else "")


def rect(x, y, w, h):
    return [(x, y), (x + w, y), (x + w, y + h), (x, y + h), (x, y)]


def go(p, eye, k):
    """A point, further away: k of the way to the far point."""
    return p[0] + (eye[0] - p[0]) * k, p[1] + (eye[1] - p[1]) * k


def block(place, eye, k=.3, floors=()):
    """The depth of a plate: its four edges to the back, the back, and what lies between."""
    r = rect(*place)
    return [[p, go(p, eye, k)] for p in r[:4]] + [[go(p, eye, f) for p in r] for f in (*floors, k)]


def tile(part, css, inside, after=""):
    (LOOK / "markup" / f"{part}.html").write_text(f'<div class="tube {css}">\n  {inside}\n</div>{after}\n', "utf-8")


# ---- where the controls are, in hundredths of the tile: x, y, width, height ----
EYE = (50, 56)
PLACE = {
    "start": (8, 7, 84, 28), "repeat": (8, 41, 40, 25.5), "later": (52, 41, 40, 25.5),
    "low": (6, 7, 27.5, 52), "mid": (36.25, 7, 27.5, 52), "high": (66.5, 7, 27.5, 52), "rain": (6, 67, 27.5, 26), "wind": (36.25, 67, 27.5, 26), "sea": (66.5, 67, 27.5, 26),
}


def button():
    space = svg(path(block(PLACE["start"], EYE, .34), "far deep-start") + path(block(PLACE["repeat"], EYE, .34), "far deep-repeat"), "space")
    # a wedge that stands on its point, and behind it the way that it goes
    tri, bars = [(24, 12), (62, 32), (24, 52), (24, 12)], [[(24, 13), (36, 13), (36, 51), (24, 51), (24, 13)], [(46, 13), (58, 13), (58, 51), (46, 51), (46, 13)]]
    back = lambda l: [(x + (40 - x) * .3, y - 9 + (22 - y) * .2) for x, y in l]
    sign = svg('<g class="go">' + path([back(tri)] + [[p, back([p])[0]] for p in tri[:3]], "far") + f'<path class="fill" d="{d([tri])}z"/>' + near([tri], tri) + "</g>"
               + '<g class="rest">' + path([back(b) for b in bars] + [[p, back([p])[0]] for b in bars for p in b[:4]], "far") + f'<path class="fill" d="{d(bars)}"/>' + near(bars, [p for b in bars for p in b[:4]]) + "</g>", "sign", "0 0 80 64", False)
    tile("button", "keys", f'{space}\n  <button data-el="button" class="at start"></button>\n  <button data-el="button" class="at face repeat"></button><button data-el="button" class="at face later"></button>\n  <button data-el="button" class="play">{sign}</button>')


def choice():
    eye = (50, 62)
    space = svg("".join(path(block(PLACE[p], eye, .3), f"far deep-{p}") for p in ("low", "mid", "high", "rain", "wind", "sea")), "space")
    # the level: as many floors as it has, each further up is further away
    floors = lambda k: svg("".join((near if i < k else lambda l, *_: path(l, "off"))([[(8 + i * 5, 62 - i * 15), (56 - i * 5, 62 - i * 15), (50 - i * 5, 53 - i * 15), (14 + i * 5, 53 - i * 15), (8 + i * 5, 62 - i * 15)]]) for i in range(3)), "floors", "0 0 64 66", False)
    one = "".join(f'<button data-el="item" class="at face tall {p}">{floors(i + 1)}</button>' for i, p in enumerate(("low", "mid", "high")))
    many = "".join(f'<button data-el="item" class="at face {p}"></button>' for p in ("rain", "wind", "sea"))
    tile("choice", "picks", f'{space}\n  <div data-el="choice">{one}</div>\n  <div data-el="choice">{many}</div>')


def switch():
    r = rect(3, 3, 66, 38)
    inner = [go(p, (36, 22), .62) for p in r]
    gate = svg(path([[p, go(p, (36, 22), .62)] for p in r[:4]] + [[go(p, (36, 22), .34) for p in r]], "far way") + f'<path class="core" d="{d([inner])}z"/>' + path([inner], "near way")
               + f'<g class="blind"><path class="cover" d="{d([r])}z"/>' + path([[(3, 3 + i * 6.33), (69, 3 + i * 6.33)] for i in range(1, 7)], "slat") + "</g>" + near([r], r[:4], "frame"), "gate", "0 0 72 44", False)
    tile("switch", "arms", "\n  ".join(f'<button data-el="switch" class="arm">{gate}</button>' for _ in range(3)))


def slider():
    count, high = 28, lambda k: 14 + 80 * k ** 1.5
    top = [(i / count * 100, 100 - high(i / count)) for i in range(count + 1)]
    off = svg(path([[(x, 100), (x, y)] for x, y in top], "off") + path([top, [(0, 100), (100, 100)]], "far"), "fence")
    on = svg(path([[(x, 100), (x, y)] for x, y in top], "post") + near([top]), "fence")
    tile("slider", "bench", f'<div data-el="slider" class="gauge"><label data-el="label" class="what"></label><output data-el="output" class="figure"></output><i class="track">{off}<i class="so-far">{on}</i></i><i class="hand"></i><input data-el="input" class="pull"></div>')


def tabs():
    eye, front, back = (50, -90), 98, 48
    def plan(parts, marks, now, big):
        """The time as a floor that goes away: one field for each hour, day or month, and a post where something is."""
        at = lambda x, y: go((x, front), eye, (front - y) / (front - eye[1]))
        floor = [[at(100 * i / parts, front), at(100 * i / parts, back)] for i in range(parts + 1)]
        frame = [[at(0, front), at(100, front), at(100, back), at(0, back), at(0, front)]]
        inside = path([l for i, l in enumerate(floor) if i % big], "off") + path([l for i, l in enumerate(floor) if not i % big] + frame, "far")
        for i, (a, b) in enumerate(marks):
            lo, hi, foot, head = 100 * a + .4, 100 * b - .4, 84, 44
            q = [at(lo, foot), at(hi, foot), at(hi, foot - 6), at(lo, foot - 6)]
            up = lambda p: (p[0], p[1] - head)
            inside += f'<path class="solid" d="{d([[q[0], q[1], up(q[1]), up(q[2]), up(q[3]), up(q[0]), q[0]]])}z"/>' + near([[q[0], q[1], up(q[1]), up(q[0]), q[0]], [up(q[0]), up(q[3]), up(q[2]), up(q[1])]], [up(q[0]), up(q[1])], "now" if i == now else "")
        return svg(inside, "plan")
    day = plan(24, [(7 / 24, 8 / 24), (9 / 24, 10 / 24), (18 / 24, 19 / 24)], 1, 6)
    week = plan(7, [(0, 1 / 7), (1 / 7, 2 / 7), (3 / 7, 4 / 7), (5 / 7, 6 / 7)], 2, 1)
    year = plan(12, [(4 / 12, 5 / 12), (7 / 12, 8 / 12), (9 / 12, 10 / 12)], 2, 3)
    panels = "\n  ".join(f'<div data-el="panel" class="view"><h3 data-el="title" class="title"></h3><p data-el="text"></p>{p}</div>' for p in (day, week, year))
    tile("tabs", "times", f'{panels}\n  <i class="throw"></i>\n  <div data-el="tabs" class="bar"><button data-el="tab" class="face"></button><button data-el="tab" class="face"></button><button data-el="tab" class="face"></button></div>')


def sheet():
    # the sheet is far away in a shaft, and comes near when it is called
    eye, r = (50, 46), rect(17, 4, 66, 92)
    frames = [[go(p, eye, k) for p in r] for k in (.3, .5)]
    leaf = [go(p, eye, .68) for p in r]
    x0, y0, x1, y1 = leaf[0][0], leaf[0][1], leaf[2][0], leaf[2][1]
    rows = [[(x0 + 4, y0 + (y1 - y0) * f), (x0 + (x1 - x0) * w, y0 + (y1 - y0) * f)] for f, w in ((.2, .6), (.42, .82), (.6, .82), (.78, .5))]
    shaft = svg(path([r], "far") + path([[p, go(p, eye, .68)] for p in r[:4]] + frames, "off") + f'<g class="leaf"><path class="core" d="{d([leaf])}z"/>' + near([leaf], leaf[:4]) + path(rows, "near") + "</g>", "shaft")
    tile("sheet", "store", f'<button data-el="opener" class="opener">{shaft}</button>',
         '<dialog data-el="sheet" class="panel"><h2 data-el="heading" class="title"></h2><div data-el="body" class="text"><p data-el="text"></p><label data-el="label"></label><input data-el="field" class="write"><button data-el="next" class="face key"></button></div><button data-el="close" class="face key done"></button></dialog>')


def disclosure():
    # a hatch in the floor: shut it is a plate with its grip, open the lid stands up and the light comes out
    hole = [(3, 34), (45, 34), (37, 19), (11, 19), (3, 34)]
    lid = [(11, 19), (37, 19), (41, 3), (7, 3), (11, 19)]
    hatch = svg(f'<g class="shut"><path class="solid" d="{d([hole])}z"/>' + near([hole], hole[:4]) + near([[(19, 28), (29, 28)]]) + "</g>" + f'<g class="wide"><path class="core" d="{d([hole])}z"/>' + near([hole, lid], [*hole[:2], *lid[2:4]]) + "</g>", "hatch", "0 0 48 38", False)
    one = f'<details data-el="disclosure" class="fold"><summary data-el="summary" class="head">{hatch}</summary><div data-el="body" class="told"></div></details>'
    tile("disclosure", "folds", f"{one}\n  {one}")


def pager():
    # five cards in a drawer: what is read lies in front, what comes stands behind
    cards = "".join(f'<i class="leaf" style="--n:{i}"></i>' for i in range(5, 0, -1))
    arrow = '<i class="arrow"></i>'
    tile("pager", "file", f'<div data-el="pager" class="pages"><i class="cut"><i class="drawer">{cards}</i></i>\n  <button data-el="step" class="step">{arrow}</button><output data-el="output" class="place"></output><button data-el="step" class="step next">{arrow}</button></div>')


def field():
    # a tray: the front edge is the line that is written on
    eye = (50, 18)
    f = [(0, 100), (100, 100)]
    b = [go(p, eye, .62) for p in f]
    tray = svg(path([[f[0], b[0], b[1], f[1]]] + [[(x, 100), go((x, 100), eye, .62)] for x in (25, 50, 75)], "far"), "tray")
    trace = lambda: svg(near([[(0, 6), (38, 6), (42, 1), (47, 11), (52, 1), (57, 11), (61, 6), (100, 6)]], (), "bad"), "broken", "0 0 100 12")
    tile("field", "asks", f'<div data-el="field" class="ask"><label data-el="label" class="what"></label>{tray}<input data-el="input" class="entry"><i class="brim"></i>{trace()}<p data-el="hint" class="hint"></p><p data-el="error" class="wrong"></p></div>')


def card():
    # water: rows that go away, and between them the way of the swell
    rows, cols = 10, 34
    def pt(i, j):
        z = j / (rows - 1)
        k = 1 / (1 + z * 2.4)
        h = 9 * sin(i * .46 + j * .85) + 7 * sin(i * .21 - j * 1.25)
        return 100 + (i / cols - .5) * 330 * k, 14 + 88 * (k - .294) / .706 - h * k * 1.05 + 8
    row = lambda j: [pt(i, j) for i in range(cols + 1)]
    ribs = [[pt(i, j) for j in range(rows)] for i in range(0, cols + 1, 1)]
    sea = svg(path(ribs, "off") + path([row(j) for j in range(5, rows)], "far") + path([row(j) for j in range(1, 5)], "mid") + near([row(0)]), "swell", "0 0 200 116", False).replace("<svg", '<svg preserveAspectRatio="xMidYMax slice"')
    tile("card", "scene", f'<article data-el="card" class="story">{sea}<h3 data-el="title" class="title"></h3><p data-el="text"></p><p data-el="meta" class="time-of"></p></article>')


def row():
    # the edges of the one that is on now come towards the eye, out of the tile
    reach = svg(path([[(0, 0), (-9, -26)], [(100, 0), (109, -26)], [(0, 100), (-9, 126)], [(100, 100), (109, 126)]], "far"), "reach")
    one = f'<li data-el="row" class="line">{reach}<span data-el="name" class="name"></span><span data-el="meta" class="hour"></span></li>'
    tile("row", "agenda", f'<ul data-el="list" class="lines">{one * 3}</ul>')


def toast():
    # the note is far away at the foot, where it will come out of the page; the plate throws it
    plate, eye = (13, 13, 74, 47), (50, 103)
    r, note = rect(*plate), [go(p, (50, 103), .7) for p in rect(13, 34, 74, 26)]
    way = svg(path([[r[3], note[3]], [r[2], note[2]], [r[0], note[0]], [r[1], note[1]]], "far") + path([[go(p, eye, .38) for p in r]], "off") + f'<g class="leaf"><path class="core" d="{d([note])}z"/>' + near([note], note[:4]) + "</g>", "space")
    tile("toast", "caster", f'<button data-el="opener" class="opener">{way}<i class="plate"></i></button>')
    file = LOOK / "markup/toast.html"
    file.write_text('<div data-el="toast"><div data-el="note" class="note"><span data-el="text"></span><button data-el="action" class="undo"></button><button data-el="close" class="shut-it"><i class="cross"></i></button></div></div>\n' + file.read_text("utf-8"), "utf-8")


def peak():
    """The peak of the step grid as a cut (clip-path): a line of 2.5 px along a bell, and what is under it. Shares of the step, and the width of the line in px."""
    from math import exp, hypot
    pts = [(x, 90 - 80 * exp(-(((x - 50) / 17) ** 2))) for x in (0, 14, 20, 24, 27, 30, 33, 36, 39, 42, 45, 48, 50, 52, 55, 58, 61, 64, 67, 70, 73, 76, 80, 86, 100)]
    sides = ([], [])
    for i, (x, y) in enumerate(pts):
        (ax, ay), (bx, by) = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]
        dx, dy = (bx - ax) * .7, (by - ay) * .52  # a step is about 70 by 52 px
        l = hypot(dx, dy)
        for side, k in zip(sides, (1.25, -1.25)):
            side.append(f"calc({n(x)}% + {dy / l * k:.2f}px) calc({n(y)}% - {dx / l * k:.2f}px)")
    line, under = ", ".join(sides[0] + sides[1][::-1]), ", ".join(f"{n(x)}% {n(y)}%" for x, y in pts[1:-1])
    file = LOOK / "instruments/step-grid.css"
    file.write_text(re.sub(r"--peak: [^;]*; --under: [^;]*;", f"--peak: polygon({line}); --under: polygon({under});", file.read_text("utf-8")), "utf-8")


if __name__ == "__main__":
    for folder in ("design", "markup"):
        (LOOK / folder).mkdir(parents=True, exist_ok=True)
    tokens()
    peak()
    for part in (button, choice, switch, slider, tabs, sheet, disclosure, pager, field, card, row, toast):
        part()
    print({f.name: f.stat().st_size for f in sorted((LOOK / "markup").iterdir())})
