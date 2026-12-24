#!/usr/bin/env python3
"""The tokens and the markup of the look `scifi`: python3 docs/plans/s16/scifi.py   (needs Node, which prints tokens.css)

NOT IN USE since 2026-12-24: the look is drawn again as three sheets of glass, by docs/plans/look-scifi/look.py and by hand. This file stays for the record, and it does not write.

A console of light. Each tile is a volume of air: thin panes stand round the person, instruments lie in it at more than one distance,
and each arc and tick is the state of its control. Change a drawing here, not in the markup.
"""
import json
import subprocess
from math import cos, hypot, pi, sin
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
LOOK = ROOT / "ui" / "concepts" / "scifi"
NS = "com.apcanario.toolkit"

# ---- tokens: name -> (light, dark), "#rrggbb/.4" with an opacity ---------------------------------------------------------------------------
COLOURS = {
    "air": ("#dfe9ed", "#04090e"), "haze": ("#f8fbfc", "#0d2230"),           # the ground, and the light in it
    "words": ("#0b2633", "#e2f5fc"), "faint": ("#48636f", "#86a8b6"),        # what one reads; what is off
    "beam": ("#17607f", "#9adcf2"), "trace": ("#17607f/.52", "#9adcf2/.4"),  # a line of light; the same line farther away
    "glass": ("#ffffff/.62", "#9adcf2/.07"), "lit": ("#17607f/.18", "#9adcf2/.2"), "breath": ("#17607f/.12", "#9adcf2/.16"),
    "signal": ("#c23a08", "#ffb152"), "alert": ("#c23a08/.12", "#ffb152/.14"),
    "main": ("#17607f", "#a5dcee"), "on-main": ("#ffffff", "#04131c"), "pale": ("#ffffff/.26", "#9adcf2/.07"), "full": ("#17607f/.4", "#9adcf2/.42"), "solid": ("#f3f8fa", "#081621"), "shade": ("#b9ccd4/.72", "#010407/.76"),
}
PAIRS = [("words", "air"), ("faint", "air"), ("words", "solid"), ("beam", "air", 3), ("signal", "air", 3), ("on-main", "main")]


def colour(value):
    hexa, _, alpha = value.partition("/")
    v = {"colorSpace": "srgb", "components": [round(int(hexa[i:i + 2], 16) / 255, 4) for i in (1, 3, 5)], "hex": hexa}
    return {"$type": "color", "$value": {**v, **({"alpha": float(alpha)} if alpha else {})}}


def tokens():
    ms = lambda n: {"$type": "duration", "$value": {"value": n, "unit": "ms"}}
    px = lambda n: {"$type": "dimension", "$value": {"value": n, "unit": "px"}}
    names = ["scifi/Encode Sans Semi Expanded", "Segoe UI", "sans-serif"]
    plain = {
        "face": {"$type": "fontFamily", "$value": names, "$extensions": {NS: {"css": '"scifi/Encode Sans Semi Expanded", "Segoe UI", sans-serif'}}},
        "t-m": px(14), "t-l": px(17), "side": px(12), "hair": px(1), "corner": px(9),
        "near": ms(160), "turn": ms(620), "fold": ms(360),
        "glide": {"$type": "string", "$value": "cubic-bezier(.3, 0, .1, 1)"}, "seat": {"$type": "string", "$value": "cubic-bezier(.2, 1.3, .4, 1)"},
    }
    sets = [{k: colour(v[i]) for k, v in COLOURS.items()} for i in (0, 1)]
    doc = {
        "$extensions": {NS: {
            "format": "2025.10 subset",
            "targets": [{"set": "light", "at": [], "selector": ":host"}, {"set": "dark", "at": [], "selector": ':host([data-mode="dark"])'}],
            "pairs": [{"fg": p[0], "bg": p[1], **({"min": p[2]} if len(p) > 2 else {})} for p in PAIRS]}},
        "sets": {"light": {"primitive": {**sets[0], **plain}}, "dark": {"primitive": sets[1]}},
    }
    path = LOOK / "design" / "tokens.json"
    path.write_text(json.dumps(doc, indent=1) + "\n", "utf-8")
    subprocess.run(["node", str(ROOT / "tokens" / "build.mjs"), str(path), str(path.with_suffix(".css"))], check=True)
    (LOOK / "roles.json").write_text('{ "ground": "air", "text": "words", "accent": "beam", "line": "trace" }\n', "utf-8")


# ---- drawing: the centre is 0,0, the edge is 100, and an angle goes from the top with the clock ---------------------------------------------
def n(v): return f"{v:.1f}".removesuffix(".0").replace("-0.0", "0")
def at(r, a): return f"{n(r * sin(a * pi / 180))} {n(-r * cos(a * pi / 180))}"


def arc(r, a, b):
    if b - a >= 360:
        return f"M{at(r, 0)}A{n(r)} {n(r)} 0 1 1 {at(r, 180)}A{n(r)} {n(r)} 0 1 1 {at(r, 360)}"
    return f"M{at(r, a)}A{n(r)} {n(r)} 0 {int(b - a > 180)} 1 {at(r, b)}"


def path(d, css=""):
    return f'<path{f" class={chr(34)}{css}{chr(34)}" if css else ""} d="{d}"/>'


def ticks(r, count, css="", long=5, share=.12):
    """A ring of ticks is one circle with a dash: `share` of each step is drawn."""
    return f'<circle r="{n(r)}" pathLength="{count * 100}" stroke-dasharray="{n(share * 100)} {n(100 - share * 100)}" stroke-dashoffset="{n(share * 50)}" stroke-width="{n(long)}" class="ticks{" " + css if css else ""}"/>'


def ring(css, inside, box="-102 -102 204 204"):
    """One layer of an instrument: its own box, so that it turns and shifts with no new drawing."""
    return f'<i class="ring {css}"><svg viewBox="{box}" aria-hidden="true">{inside}</svg></i>'


def tile(part, css, inside, after=""):
    (LOOK / "markup").mkdir(parents=True, exist_ok=True)
    (LOOK / "markup" / f"{part}.html").write_text(f'<div class="air {css}">\n  {inside}\n</div>{after}\n', "utf-8")


LOCK = '<i class="lock"></i>'  # four brackets that come to what is chosen


# ---- button: the rings round Play are the loop. Repeat closes the outer one ---------------------------------------------------------------
def button():
    loop = (ring("r3", path(arc(98, 24, 336)) + path(arc(98, 336, 384), "gap")) + ring("r2", ticks(80, 48, "", 7)) + ring("r1", path(arc(64, 200, 340)) + path(arc(64, 20, 160)) + path(arc(68, 30, 70), "bold") + path(arc(68, 210, 250), "bold")))
    tile("button", "keys", f'<i class="loop">{loop}</i>\n  <button data-el="button" class="pane start">{LOCK}</button>\n  '
         f'<button data-el="button" class="pane left">{LOCK}</button><button data-el="button" class="pane right">{LOCK}</button>\n  '
         '<button data-el="button" class="play"><i class="sign"></i></button>')


# ---- choice: three panes stand round the person, and one, two or three arcs are the level -------------------------------------------------
def choice():
    level = lambda k: ring("level", "".join(path(arc(r, 14 + 60 * i, 346 + 60 * i), "bold" if i < k else "") for i, r in enumerate((34, 64, 94))) + path("M0 -8V8M-8 0H8", "bold"))
    tile("choice", "picks", '<div data-el="choice" class="round">' + "".join(f'<button data-el="item" class="pane {c}">{level(k)}</button>' for k, c in enumerate(("left", "mid", "right"), 1))
         + '<i class="sight"><i class="lock"></i></i></div>\n  <div data-el="choice" class="set">' + f'<button data-el="item" class="pane">{LOCK}</button>' * 3 + "</div>")


# ---- switch: three rings, each with one gap. When the gaps stand in one line the key goes in: armed ----------------------------------------
def switch():
    tumblers = "".join(ring(c, path(arc(r, 270 + g, 630 - g), "bold" if c == "r1" else "")) for c, r, g in (("r3", 94, 13), ("r2", 68, 18), ("r1", 42, 22)))
    tile("switch", "arms", "\n  ".join(f'<button data-el="switch" class="arm"><i class="lead"></i><i class="tumbler"><i class="cut">{tumblers}</i><i class="key"></i></i></button>' for _ in range(3)))


# ---- slider: the instrument goes along the scale with the hand. Outer ring: the whole; inner ring: the ones, ten times as fast ----------------
def slider():
    dial = (ring("far", ticks(97, 100, "", 5, .16) + ticks(95, 10, "bold", 9, .035))
            + '<i class="whole"></i>'
            + ring("ones", ticks(70, 50, "", 4, .14) + ticks(68, 10, "bold", 8, .05) + path("M0 -61L3 -54L-3 -54Z", "mark"))
            + ring("still", path(arc(58, 128, 232)) + path(arc(58, -52, 52)) + path("M0 100L0 88", "bold")))
    tile("slider", "bench", f'<div data-el="slider" class="gauge"><label data-el="label" class="what"></label><i class="scale"></i><i class="run"></i><i class="cut"><i class="dial">{dial}</i></i><i class="grip"></i>'
         '<output data-el="output" class="figure"></output><input data-el="input" class="pull"></div>')


# ---- tabs: a table of time. The day has 24 marks and what is on at its hour, the week has its free days open, the year its trips and its race ---
def tabs():
    stem = lambda a, c="": f'<i class="stem{c}" style="--a:{n(a)}deg"></i>'
    hour = lambda h: h * 15
    day = ring("floor", path(arc(100, 0, 360)) + ticks(92, 24, "", 9, .05) + path(arc(70, hour(7.5), hour(18.5)), "bold") + path(arc(48, 0, 360))) + stem(hour(7.5)) + stem(hour(9), " now") + stem(hour(18.5))
    week = ring("floor", "".join(path(arc(96, i * 360 / 7 + 4, (i + 1) * 360 / 7 - 4), "bold" if i in (0, 1, 2, 4) else "") + path(arc(78, i * 360 / 7 + 4, (i + 1) * 360 / 7 - 4)) for i in range(7)) + path(arc(48, 0, 360))) + "".join(stem((i + .5) * 360 / 7) for i in (0, 1, 2, 4))
    year = ring("floor", "".join(path(arc(96, i * 30 + 2, i * 30 + 28)) for i in range(12)) + path(arc(84, 122, 148), "bold") + path(arc(84, 212, 268), "bold") + path(arc(48, 0, 360))) + stem(135) + stem(240) + stem(285, " now")
    view = lambda d: f'<div data-el="panel" class="view"><h3 data-el="title" class="title"></h3><p data-el="text"></p><i class="table">{d}</i></div>'
    tile("tabs", "times", "\n  ".join(map(view, (day, week, year))) + '\n  <div data-el="tabs" class="round tabs">' + "".join(f'<button data-el="tab" class="pane {c}"></button>' for c in ("left", "mid", "right"))
         + '<i class="sight"><i class="lock"></i></i></div>')


# ---- sheet: the panel, taken apart. Its four layers stand one behind the other; the hand brings them together -----------------------------------
def sheet():
    # heading, text, field, button: what is in the panel
    layers = ["M-88 -112H-10M-88 -100H-40", "M-88 -70H84M-88 -56H70M-88 -42H40", "M-88 -8H88V26H-88ZM-76 9H-20", "M-88 74H88V110H-88Z"]
    frame = "M-100 -108V-128H-78M78 -128H100V-108M100 108V128H78M-78 128H-100V108"
    slabs = "".join(f'<i class="slab s{i}"><svg viewBox="-102 -130 204 260" aria-hidden="true">{path(frame)}{path(d, "bold")}</svg></i>' for i, d in enumerate(layers))
    edges = "".join(f'<i class="edge e{i}"></i>' for i in range(4))
    base = ring("floor", path(arc(100, 0, 360)) + ticks(84, 60, "", 8, .08) + path(arc(62, 20, 160), "bold") + path(arc(62, 200, 340), "bold"))
    tile("sheet", "store", f'<button data-el="opener" class="opener"><i class="base">{base}</i><i class="cone"></i><i class="apart"><i class="spin">{slabs}{edges}</i></i></button>',
         f'<dialog data-el="sheet" class="panel">{LOCK}<h2 data-el="heading" class="title"></h2><div data-el="body" class="text"><p data-el="text"></p><label data-el="label"></label>'
         f'<input data-el="field" class="write"><button data-el="next" class="pane next">{LOCK}</button></div><button data-el="close" class="pane done">{LOCK}</button></dialog>')


# ---- disclosure: a pane comes down from its line. Its cross closes to one line --------------------------------------------------------
def disclosure():
    eye = '<i class="eye">' + ring("r2", path(arc(94, 20, 160)) + path(arc(94, 200, 340)) + path("M-42 0H42", "bold")) + ring("r1", path("M-42 0H42", "bold")) + "</i>"
    sound = "".join(path(arc(r, 0, 360)) + path(arc(r, 270, 270 + 90 * v), "bold") for r, v in ((98, .8), (78, .45), (58, .65)))  # rain, wind, sea: how much of each
    motion = "".join(path(arc(r, 270 + a, 350 - a), "bold" if r == 58 else "") for r, a in ((38, 0), (58, 6), (78, 12), (98, 18)))
    fold = lambda d: f'<details data-el="disclosure" class="fold"><summary data-el="summary" class="head">{eye}</summary><div data-el="body" class="told"><i class="drop"></i>{ring("mix", d)}</div></details>'
    tile("disclosure", "folds", fold(sound) + "\n  " + fold(motion))


# ---- pager: five bodies on one orbit; the one that is read stands in front --------------------------------------------------------------------
def pager():
    body = '<svg viewBox="-12 -16 24 32" aria-hidden="true"><path d="M0 -15L11 0L0 15L-11 0ZM-11 0L-3 4L11 0M0 -15L-3 4L0 15"/></svg>'  # an octahedron
    bodies = "".join(f'<i class="body" style="--a:{i * 72}deg"><i class="up">{body}</i></i>' for i in range(5))
    tile("pager", "sky", '<div data-el="pager" class="pages"><i class="cut"><i class="system"><i class="orbit">' + ring("way", path(arc(100, 0, 360)) + ticks(90, 60, "", 6, .08) + "".join(path(arc(78, i * 72 + 8, i * 72 + 64)) for i in range(5)))
         + f'{bodies}</i><i class="here"><i class="lock"></i></i></i></i>\n  <button data-el="step" class="step"><i class="arrow"></i></button><output data-el="output" class="place"></output><button data-el="step" class="step next"><i class="arrow"></i></button></div>')


# ---- field: 31 marks for 31 days. The beam reads what is written, and lets go of what it cannot accept -------------------------------------------
def field():
    span = 264
    marks = "".join(path(f"M{at(98, a)}L{at(88 if i % 5 else 82, a)}", "" if i % 5 else "bold") for i in range(31) for a in [-span / 2 + i * span / 30])
    tile("field", "asks", f'<div data-el="field" class="ask"><label data-el="label" class="what"></label>' + ring("days", marks + path(arc(74, -132, -60)) + path(arc(74, 60, 132)))
         + '<i class="lock"></i><input data-el="input" class="entry"><i class="scan"><i class="beam"></i></i><p data-el="hint" class="hint"></p><p data-el="error" class="wrong"></p></div>')


# ---- card: one drop in slow water ------------------------------------------------------------------------------------------------------------------
def card():
    rows, size = [], 13
    high = lambda x, y: 44 * cos(hypot(x, y) * 1.35) / (1 + .36 * hypot(x, y) ** 1.3)
    def seen(x, y):  # from a little above, turned by 30 degrees
        a = pi / 6
        u, v = x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)
        k = 13 / (13 - v)
        return f"{n(u * 17 * k)} {n((v * 7.6 - high(x, y) * .8) * k)}"
    steps = [(-size / 2 + i * .5) for i in range(2 * size + 1)]
    line = lambda pts: "M" + "L".join(pts)
    for j in range(0, len(steps), 2):
        rows.append(line([seen(x, steps[j]) for x in steps]))
        rows.append(line([seen(steps[j], y) for y in steps]))
    time = ring("time", path(arc(90, 0, 360)) + path(arc(90, 0, 240), "bold"))  # 40 of 60 minutes
    tile("card", "scene", f'<article data-el="card" class="story"><i class="cut"><i class="water"><svg viewBox="-160 -70 320 150" aria-hidden="true">{path("".join(rows))}</svg></i></i><h3 data-el="title" class="title"></h3><p data-el="text"></p>'
         f'<p data-el="meta" class="time-of">{time}</p></article>')


# ---- row: the one that is now comes nearer; the hand of each clock is the time of its row, on 24 hours -----------------------------------------------
def row():
    clock = lambda h: ring("clock", path(arc(92, 0, 360)) + ticks(78, 24, "", 12, .06) + path(f"M0 0L{at(88, h * 15)}", "bold"))
    tile("row", "agenda", '<ul data-el="list" class="lines">' + "".join(f'<li data-el="row" class="line">{LOCK}{clock(h)}<span data-el="name" class="name"></span><span data-el="meta" class="hour"></span></li>' for h in (7.5, 9, 18.5)) + "</ul>")


# ---- toast: the message stands in the light of a projector, and leaves it for the edge of the screen -----------------------------------------------
def toast():
    base = ring("floor", path(arc(100, 0, 360)) + ticks(84, 60, "", 8, .08) + path(arc(62, 20, 160), "bold") + path(arc(62, 200, 340), "bold"))
    tile("toast", "caster", f'<button data-el="opener" class="opener"><i class="base">{base}</i><i class="cone"></i><i class="stand"><i class="lock"></i></i></button>')
    file = LOOK / "markup" / "toast.html"
    file.write_text(f'<div data-el="toast"><div data-el="note" class="note">{LOCK}<i class="from"></i><span data-el="text"></span><button data-el="action" class="undo"></button><button data-el="close" class="shut"><i class="cross"></i></button></div></div>\n' + file.read_text("utf-8"), "utf-8")


raise SystemExit("not in use: the look is drawn by docs/plans/look-scifi/look.py")
