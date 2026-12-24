#!/usr/bin/env python3
"""The tokens and the markup of the look `tube`: every drawing of its twelve parts and of the group "Form", worked out as wire in space.

    python3 docs/plans/look-tube/draw.py      writes ui/concepts/tube/{design,markup,roles.json}

One rule for all of it: a tile has one point far away, and each line that goes into the depth goes to it. So a tile may be wide or high: a drawing with one far point stays right when it is stretched.
The CSS (components.css) and the instruments are written by hand.
"""
import json
import re
from math import cos, pi, sin
from pathlib import Path

LOOK = Path(__file__).resolve().parents[3] / "ui/concepts/tube"

# ---- colours and sizes: (day, night), or one for both ----
TOKENS = {
    "colour": {
        "glass": ("#8fd39a", "#0a0603"), "haze": ("#d4f5c4", "#1f1206"), "back": ("#a3dba6", "#120a04"), "plate": ("#eafccb", "#120a04"),
        "words": ("#071b36", "#ffe3a8"), "faint": ("#17395a", "#e0a654"), "beam": ("#0d2f57", "#ffb52e"), "hot": ("#04142b", "#fff3d0"),
        "far": ("rgba(13, 47, 87, 0.6)", "rgba(255, 181, 46, 0.46)"), "deep": ("rgba(13, 47, 87, 0.36)", "rgba(255, 181, 46, 0.24)"), "lit": ("rgba(13, 47, 87, 0.13)", "rgba(255, 181, 46, 0.17)"),
        "glow": ("rgba(255, 255, 236, 0.62)", "rgba(255, 160, 30, 0.36)"), "signal": ("#a3120a", "#ff7350"), "alert": ("rgba(163, 18, 10, 0.16)", "rgba(255, 115, 80, 0.2)"),
        "main": ("#0d2f57", "#ffb52e"), "on-main": ("#dffbd8", "#1a0d00"), "edge": ("rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0.72)"), "rim": ("#f2ffe2", "#1c1207"), "shade": ("rgba(140, 200, 146, 0.86)", "rgba(6, 3, 1, 0.84)"),
    },
    # what makes two devices of it: the light of a tube is in its middle, that of a plate comes in at its foot; what is near lets the light through; a line cut into glass has a lit lip under it (--lip), a beam has a glow round it (--halo); lines that are far are broken; a tube is round, a plate is cut
    "kind": {
        "light": ("radial-gradient(130% 92% at 50% 112%, #f7ffe2, rgba(222, 248, 194, 0.85) 34%, rgba(143, 211, 154, 0) 84%)", "radial-gradient(90% 84% at 50% 46%, #1f1206, rgba(31, 18, 6, 0))"),
        "fill": ("radial-gradient(90% 150% at 50% 110%, #fdffe9, #dcf6b2)", "linear-gradient(rgba(255, 181, 46, 0.17), rgba(255, 181, 46, 0.17))"),
        "halo": ("2px", "7px"), "lip": ("1.4px", "0px"),
        "dash": ("5 3", "none"), "bend": ("3px", "20px / 16px"),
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
    pick = lambda i: {n: token(v[i] if isinstance(v, tuple) else v) for group in ("colour", "kind") for n, v in TOKENS[group].items()}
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


def tile(part, css, inside, after=""):
    (LOOK / "markup" / f"{part}.html").write_text(f'<div class="tube {css}">\n  {inside}\n</div>{after}\n', "utf-8")


def button():
    tri, bars = [(24, 10), (62, 32), (24, 54), (24, 10)], [[(22, 12), (35, 12), (35, 52), (22, 52), (22, 12)], [(47, 12), (60, 12), (60, 52), (47, 52), (47, 12)]]
    sign = svg("".join(f'<g class="{css}"><path class="fill" d="{d(l)}"/>{near(l)}</g>' for css, l, p in (("go", [tri], tri), ("rest", bars, [p for b in bars for p in b[:4]]))), "sign", "0 0 80 64", False)
    tile("button", "keys", f'<button data-el="button" class="at start"></button>\n  <button data-el="button" class="at face repeat"></button><button data-el="button" class="at face later"></button>\n  <button data-el="button" class="play">{sign}</button>')


def choice():
    # the level: as many floors as it has, each further up is further away
    floors = lambda k: svg("".join((near if i < k else lambda l, *_: path(l, "off"))([[(8 + i * 5, 62 - i * 15), (56 - i * 5, 62 - i * 15), (50 - i * 5, 53 - i * 15), (14 + i * 5, 53 - i * 15), (8 + i * 5, 62 - i * 15)]]) for i in range(3)), "floors", "0 0 64 66", False)
    one = "".join(f'<button data-el="item" class="at face tall {p}">{floors(i + 1)}</button>' for i, p in enumerate(("low", "mid", "high")))
    many = "".join(f'<button data-el="item" class="at face {p}"></button>' for p in ("rain", "wind", "sea"))
    tile("choice", "picks", f'<div data-el="choice">{one}</div>\n  <div data-el="choice">{many}</div>')


def switch():
    # a gate with two leaves: they meet when it is shut, and stand at its sides when it is open
    r = rect(3, 3, 66, 38)
    inner = [go(p, (36, 22), .62) for p in r]
    leaf = lambda x, grip, css: f'<g class="{css}"><path class="cover" d="{d([rect(x, 3, 33, 38)])}z"/>' + path([[(36, 3), (36, 41)]], "slat") + path([[(grip, 17), (grip, 27)]], "slat") + "</g>"
    gate = svg(path([[p, go(p, (36, 22), .62)] for p in r[:4]] + [[go(p, (36, 22), .34) for p in r]], "far way") + f'<path class="core" d="{d([inner])}z"/>' + leaf(3, 31, "leaf-a") + leaf(36, 41, "leaf-b") + near([r], r[:4], "frame"), "gate", "0 0 72 44", False)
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
    shaft = svg(near([r], r[:4]) + path([[p, go(p, eye, .68)] for p in r[:4]] + frames, "off") + f'<g class="leaf"><path class="core" d="{d([leaf])}z"/>' + path([leaf], "thin") + path(rows, "thin") + "</g>", "shaft")
    tile("sheet", "store", f'<button data-el="opener" class="opener">{shaft}</button>',
         '<dialog data-el="sheet" class="panel"><h2 data-el="heading" class="title"></h2><div data-el="body" class="text"><p data-el="text"></p><label data-el="label"></label><input data-el="field" class="write"><button data-el="next" class="face key"></button></div><button data-el="close" class="face key done"></button></dialog>')


def disclosure():
    # an arrow with its way: shut it goes down into the depth, open it comes up
    down = lambda y, w, h: [(24 - w, y), (24, y + h), (24 + w, y)]
    up = lambda y, w, h: [(24 - w, y + h), (24, y), (24 + w, y + h)]
    arrow = lambda f, far, thick: path([f(*far)], "far") + near([f(*thick)])
    mark = svg('<g class="shut">' + arrow(down, (21, 9, 7), (8, 15, 12)) + '</g><g class="wide">' + arrow(up, (8, 9, 7), (18, 15, 12)) + "</g>", "mark-of", "0 0 48 38", False)
    one = f'<details data-el="disclosure" class="fold"><summary data-el="summary" class="head">{mark}</summary><div data-el="body" class="told"></div></details>'
    tile("disclosure", "folds", f"{one}\n  {one}")


def pager():
    # five cards: the one that is read stands in front, those before it go away to the left, those after it to the right
    cards = "".join(f'<i class="leaf" style="--n:{i}"></i>' for i in range(5, 0, -1))
    arrow = '<i class="arrow"></i>'
    tile("pager", "file", f'<div data-el="pager" class="pages"><i class="cut"><i class="drawer">{cards}</i></i>\n  <button data-el="step" class="step">{arrow}</button><output data-el="output" class="place"></output><button data-el="step" class="step next">{arrow}</button></div>')


def field():
    trace = svg(near([[(0, 6), (38, 6), (42, 1), (47, 11), (52, 1), (57, 11), (61, 6), (100, 6)]], (), "bad"), "broken", "0 0 100 12")
    tile("field", "asks", f'<div data-el="field" class="ask"><label data-el="label" class="what"></label><input data-el="input" class="entry"><i class="brim"></i>{trace}<p data-el="hint" class="hint"></p><p data-el="error" class="wrong"></p></div>')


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
    one = '<li data-el="row" class="line"><span data-el="name" class="name"></span><span data-el="meta" class="hour"></span></li>'
    tile("row", "agenda", f'<ul data-el="list" class="lines">{one * 3}</ul>')


def toast():
    # the note is far away at the foot, where it will come out of the page
    r, eye = rect(13, 20, 74, 36), (50, 104)
    note = [go(p, eye, .62) for p in rect(5, 34, 90, 22)]
    way = svg(path([[r[3], note[0]], [r[2], note[1]]], "off") + f'<g class="leaf"><path class="core" d="{d([note])}z"/>' + path([note, [(note[0][0] + 3, (note[0][1] + note[3][1]) / 2), (note[0][0] + 19, (note[0][1] + note[3][1]) / 2)]], "thin") + "</g>", "space")
    tile("toast", "caster", f'<button data-el="opener" class="opener">{way}<i class="plate"></i></button>')
    file = LOOK / "markup/toast.html"
    file.write_text('<div data-el="toast"><div data-el="note" class="note"><span data-el="text"></span><button data-el="action" class="undo"></button><button data-el="close" class="shut-it"><i class="cross"></i></button></div></div>\n' + file.read_text("utf-8"), "utf-8")


def dial():
    """A round fence: a post for each 1/40, from the hub out."""
    at = lambda a, r: (r * sin(a * pi / 180), -r * cos(a * pi / 180))
    ks = [-135 + 270 * i / 40 for i in range(41)]
    posts, top = [[at(a, 36 if i % 10 else 32), at(a, 46)] for i, a in enumerate(ks)], [at(-135 + 270 * i / 80, 46) for i in range(81)]
    box = "-48 -48 96 96"
    off, on = svg(path(posts, "far") + path([top], "far"), "v-scope", box, False), svg(path(posts, "v-post") + near([top]), "v-scope v-on", box, False)
    hub = svg('<circle class="v-end" r="15"/>', "v-scope", box, False)
    (LOOK / "instruments/dial.html").write_text(f'''<div data-el="dial" class="tube v">
  <span data-el="label" class="v-name"></span><output data-el="value" class="v-val"></output>
  <div data-el="surface" class="v-dial">{off}{on}<i class="v-hand" data-turn><i class="v-point"></i></i>{hub}<input data-el="input"></div>
</div>
''', "utf-8")
    # the fader: a ladder, wide and thick where it is near
    n_, wide = 34, lambda y: 13 + 15 * y / 100
    bar = lambda i: (lambda y, h: [(28 - wide(y), y), (28 + wide(y), y), (28 + wide(y), y + h), (28 - wide(y), y + h)])(100 - (i + 1) * 100 / n_ + .6, .5 + .9 * (1 - i / n_))
    ladder = f'<path class="v-bars" d="{d([bar(i) for i in range(n_)])}"/>'
    rails = [[(28 - wide(100), 100), (28 - wide(0), 0)], [(28 + wide(100), 100), (28 + wide(0), 0)]]
    way, run = svg(ladder + path(rails, "thin"), "v-way-up", "0 0 56 100"), svg(ladder, "v-run", "0 0 56 100")
    (LOOK / "instruments/fader.html").write_text(f'''<div data-el="dial" class="tube v">
  <span data-el="label" class="v-name"></span><output data-el="value" class="v-val"></output>
  <div data-el="surface" class="v-fader">{way}{run}<i class="v-thumb" data-thumb></i><input data-el="input"></div>
  <div data-part="meter" data-el="meter" class="v-meter"><i data-el="level" class="v-level"></i><i data-el="peak" class="v-peak"></i></div>
</div>
''', "utf-8")


def form():
    """The group "Form" of the switchboard: the input of the sheet at its normal size, and the other buttons."""
    line = lambda css="write", more="": f'<div data-el="field" class="form-line"><label data-el="label"></label><input data-el="input" class="{css}">{more}</div>'
    wrong = '<p data-el="error" class="form-wrong"></p>'
    keys = "".join(f'<button data-el="button" class="{css}"></button>' for css in ("face key", "key form-quiet", "start form-main", "start form-main"))
    for name, lines in (("text-field", [line(), line(), line(more=wrong)]), ("typed-fields", [line(), line(), line("write form-area")]), ("fixed-fields", [line(), line()]), ("form-buttons", [f'<div class="form-keys">{keys}</div>'])):
        tile(name, "sheet-of", '<div class="form">' + "".join(lines) + "</div>")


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
    dial()
    form()
    for part in (button, choice, switch, slider, tabs, sheet, disclosure, pager, field, card, row, toast):
        part()
    print({f.name: f.stat().st_size for f in sorted((LOOK / "markup").iterdir())})
