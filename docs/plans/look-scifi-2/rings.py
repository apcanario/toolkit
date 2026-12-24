#!/usr/bin/env python3
"""The look `scifi`, rings: python3 docs/plans/look-scifi-2/rings.py [A|B|C]     (Node prints tokens.css)

Writes design/, roles.json and markup/. The balance of red and blue is one table here: another letter changes the tokens and nothing else.
All rules (components.css, instruments/) are written by hand.
"""
import json
import subprocess
import sys
from math import cos, pi, sin
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
LOOK = ROOT / "ui" / "concepts" / "scifi"
NS = "com.apcanario.toolkit"

# ---- the colours: name -> (day, night). B is the pick: blue for what rests and for each value, red for what is on, held or playing
BASE = {
    "air": ("#f6f9fd", "#02050d"), "haze": ("#dce6f2", "#040b1c"), "glow": ("#ffffff", "#07183a"),
    "hi": ("#061026", "#f4f8ff"), "words": ("#16386f", "#b9d6ff"), "rest": ("#0a50c8", "#3d8fff"), "val": ("#0a50c8", "#3d8fff"), "live": ("#c20e27", "#ff4655"),
    "warn": ("#7a5200", "#ffd23f"), "flag": ("#ffc814", "#ffd23f"), "on-flag": ("#100c00", "#100c00"),
    "lens": ("#07122b", "#050d20"), "on-lens": ("#ffffff", "#f4f8ff"), "lens-live": ("#ff9aa4", "#ff4655"),
    "solid": ("#eef4fb", "#071129"), "shade": ("#0a1c3c/.5", "#01030a/.76"),
}
A = {**BASE, "air": ("#f6f9fd", "#04050a"), "haze": ("#dce6f2", "#090a12"), "glow": ("#ffffff", "#0a1c3c"), "words": ("#2a3c58", "#cfdcee"), "rest": ("#41587a", "#a9bfdd"), "val": ("#0a50c8", "#358aff"), "solid": ("#eef3f9", "#0d111c")}
C = {**BASE, "air": ("#fdf7f6", "#0b0204"), "haze": ("#f3e0e0", "#15040a"), "glow": ("#ffffff", "#2a060d"), "hi": ("#1a0408", "#fff5f5"), "words": ("#7c1020", "#ffc4c8"), "rest": ("#c20e27", "#ff4f5e"), "live": ("#0a50c8", "#429aff"), "val": ("#0a50c8", "#429aff"), "lens": ("#25060d", "#1a0509"), "lens-live": ("#a8cdff", "#429aff"), "solid": ("#fbefee", "#1b070c")}
BALANCE = {"A": A, "B": BASE, "C": C}
# made from the ones above: a line that is only drawing, a fill, and the light of what is on, by night only
ALPHA = {"soft": ("rest", .68, .68), "faint": ("rest", .34, .24), "veil": ("rest", .09, .1), "ember": ("live", .1, .16), "lit": ("val", .16, .2), "halo": ("live", 0, .6)}
PAIRS = [(a, b) for a in ("hi", "words", "live", "warn") for b in ("air", "haze", "solid")] + [("on-lens", "lens"), ("on-flag", "flag")] + [(a, b, 3) for a in ("rest", "val") for b in ("air", "haze", "solid")] + [("lens-live", "lens", 3)]


def tokens(balance):
    def colour(v):
        hexa, _, alpha = v.partition("/")
        return {"$type": "color", "$value": {"colorSpace": "srgb", "components": [round(int(hexa[i:i + 2], 16) / 255, 4) for i in (1, 3, 5)], "hex": hexa, **({"alpha": float(alpha)} if alpha else {})}}
    px = lambda n: {"$type": "dimension", "$value": {"value": n, "unit": "px"}}
    ms = lambda n: {"$type": "duration", "$value": {"value": n, "unit": "ms"}}
    say = lambda s: {"$type": "string", "$value": s}
    all_ = {**BALANCE[balance], **{k: tuple(f"{BALANCE[balance][of][i]}/{a[i]}" for i in (0, 1)) for k, (of, *a) in ALPHA.items()}}
    one = lambda i: {k: colour(v[i]) for k, v in all_.items()}
    plain = {
        "face": {"$type": "fontFamily", "$value": ["scifi/Saira", "DIN Alternate", "sans-serif"], "$extensions": {NS: {"css": '"scifi/Saira", "DIN Alternate", sans-serif'}}},
        "t-s": px(12), "t-m": px(15), "t-l": px(19), "brink": px(14),
        "near": ms(140), "fold": ms(320), "turn": ms(560), "glide": say("cubic-bezier(.3, 0, .1, 1)"), "seat": say("cubic-bezier(.2, 1.3, .4, 1)"),
    }
    doc = {"$extensions": {NS: {"format": "2025.10 subset",
                                "targets": [{"set": "light", "at": [], "selector": ":host"}, {"set": "dark", "at": [], "selector": ':host([data-mode="dark"])'}],
                                "pairs": [{"fg": p[0], "bg": p[1], **({"min": p[2]} if len(p) > 2 else {})} for p in PAIRS]}},
           "sets": {"light": {"primitive": {**one(0), **plain}}, "dark": {"primitive": one(1)}}}
    (LOOK / "design" / "tokens.json").write_text(json.dumps(doc, indent=1) + "\n", "utf-8")
    subprocess.run(["node", str(ROOT / "tokens" / "build.mjs"), str(LOOK / "design" / "tokens.json"), str(LOOK / "design" / "tokens.css")], check=True)
    (LOOK / "roles.json").write_text('{ "ground": "air", "text": "words", "accent": "live", "line": "rest" }\n', "utf-8")


# ---- the drawing: a ring is 200 wide, 0 degrees is at the top, and it goes as a clock goes
def n(v):
    return f"{v:.1f}".rstrip("0").rstrip(".").replace("-0.", "-.").removeprefix("0") or "0"


def at(r, deg):
    a = (deg - 90) * pi / 180
    x, y = n(r * cos(a)), n(r * sin(a))
    return f"{'0' if x == '-0' else x} {'0' if y == '-0' else y}"


def arc(r, a, b):
    return f"M{at(r, a)}A{r} {r} 0 {int(b - a > 180)} 1 {at(r, b)}"


def ticks(r0, r1, every, a=0, b=360, skip=0):
    """One path with a tick at each step; `skip`: leave out each one that a stronger tick has."""
    k, out = 0, ""
    while a + k * every < b + (b - a < 360) * .01:
        if not skip or k % skip:
            out += f"M{at(r0, a + k * every)}L{at(r1, a + k * every)}"
        k += 1
    return out


def bars(r, wide, count, gap=.4, a=0, b=360, cls="heavy"):
    """A heavy arc of bars: one circle with a dash. `gap` is the share of each step that is empty."""
    unit = 360 / count
    part = f"<path class=\"{cls}\" stroke-width=\"{wide}\" pathLength=\"{round((b - a) / unit * 10)}\" stroke-dasharray=\"{n(10 - gap * 10)} {n(gap * 10)}\" d=\"{arc(r, a, b)}\"/>"
    return part if b - a < 360 else f"<circle class=\"{cls}\" r=\"{r}\" stroke-width=\"{wide}\" pathLength=\"{count * 10}\" stroke-dasharray=\"{n(10 - gap * 10)} {n(gap * 10)}\" transform=\"rotate({n(-90 + unit * gap / 2)})\"/>"


def path(d, cls="", more=""):
    return f"<path{f' class={chr(34)}{cls}{chr(34)}' if cls else ''}{more} d=\"{d}\"/>"


def circle(r, cls=""):
    return f"<circle{f' class={chr(34)}{cls}{chr(34)}' if cls else ''} r=\"{r}\"/>"


def glow(d):
    """The light of what is on: three wide strokes with round ends, one in the other. No blur."""
    return "".join(path(d, f"glow g{i}") for i in (1, 2, 3))


def svg(cls, *inside, box="-100 -100 200 200", more=""):
    return f"<svg class=\"{cls}\" viewBox=\"{box}\"{more} aria-hidden=\"true\">{''.join(inside)}</svg>"


CHARGE = '<i class="charge"></i>'
HOLD = '<i class="echo"></i>'  # the second, thin pair of arcs of a held word


def lamp():
    """The ring of a switch: two halves, apart and thin, or closed and heavy round a core."""
    return svg("lamp", circle(92, "far"), path(arc(64, 22, 122) + arc(64, 202, 302), "apart"), path(arc(64, 5, 175) + arc(64, 185, 355), "shut"), circle(33, "eye"), circle(22, "core"))


def markup():
    play = svg("ring disc", path(ticks(84, 92, 22.5)), bars(74, 13, 16, .2), bars(74, 13, 16, .2, cls="heavy on"), circle(56, "lens"), path("M-15 -24L27 0L-15 24Z", "tri"))
    big = svg("ring back", path(arc(98, 30, 150) + arc(98, 210, 330), "faint"), path(ticks(86, 93, 5, 30, 150) + ticks(86, 93, 5, 210, 330)), path(arc(78, 50, 130) + arc(78, 230, 310)))
    out = {
        "button": f'''<div class="air keys">
  <i class="cut">{big}</i>
  <button data-el="button" class="hold start">{HOLD}<i class="charge"></i></button>
  <button data-el="button" class="hold left">{HOLD}</button><button data-el="button" class="hold right">{HOLD}</button>
  <button data-el="button" class="play">{play}</button>
</div>''',
    }
    # one of three: a scale of three pieces, and a hand that stands on the one that is chosen
    seg = [(-78, -28), (-25, 25), (28, 78)]
    fan = svg("fan", path(ticks(91, 95, 5.2, -78, 78, 5)), path(ticks(91, 99, 26, -78, 78), "mark"), "".join(path(arc(86, a, b) + arc(73, a, b)) for a, b in seg),
              "".join(f'<g class="s{i + 1}">{bars(79.5, 9, 100, .3, a, b)}</g>' for i, (a, b) in enumerate(seg)), '<g class="hand">' + glow(arc(79.5, -23, 23)) + '<path class="tri" d="M0 -69L6 -59H-6Z"/><path class="mark" d="M0 -32V-17"/></g>', circle(12), circle(4, "dot"), box="-100 -100 200 104")
    item = lambda c: f'<button data-el="item" class="{c}"></button>'
    out["choice"] = f'''<div class="air picks">
  <div data-el="choice" class="one">{fan}{item("way w1")}{item("way w2")}{item("way w3")}</div>
  <div data-el="choice" class="set">{"".join(f'<button data-el="item" class="hold">{HOLD}</button>' for _ in range(3))}</div>
</div>'''
    out["switch"] = '<div class="air arms">\n' + "\n".join(f'  <button data-el="switch" class="arm">{lamp()}<i class="lead"></i></button>' for _ in range(3)) + "\n</div>"
    # a slider is a piece of a very large ring: 200 wide, radius 230
    R = 230
    y = lambda x, r=0: R - ((R + r) ** 2 - x * x) ** .5
    way = lambda r: f"M-100 {n(y(-100, r))}A{R + r} {R + r} 0 0 1 100 {n(y(100, r))}"
    rad = lambda x, r0, r1: f"M{n(x * (1 + r0 / R))} {n(y(x) - r0 * (1 - (x / R) ** 2) ** .5)}L{n(x * (1 + r1 / R))} {n(y(x) - r1 * (1 - (x / R) ** 2) ** .5)}"
    rule = svg("rule", path(way(9), "faint") + path(way(5) + way(-5)), path("".join(rad(-100 + 4 * i, -9, -12.500) for i in range(51) if i % 5)), path("".join(rad(-100 + 20 * i, -9, -15) for i in range(11)), "mark"), box="-100 0 200 40")
    run = svg("run", f'<path class="heavy" stroke-width="6" pathLength="500" stroke-dasharray="7 3" d="{way(0)}"/>', box="-100 0 200 40")
    grip = svg("grip", circle(94, "void"), path("".join(arc(94, q * 90 + 14, q * 90 + 76) for q in range(4)), "rim"), circle(20, "dot"))
    out["slider"] = f'''<div class="air bench">
  <div data-el="slider" class="gauge"><label data-el="label" class="what"></label>{rule}<i class="fill">{run}</i><i class="level"></i><i class="drop"></i><output data-el="output" class="figure"></output>{grip}<input data-el="input" class="pull"></div>
</div>'''
    # tabs: three pieces of the edge of a large ring. A ring for each time: 24 hours, 7 days, 12 months
    B = 420
    yy = lambda x, r: (((B + r) ** 2 - x * x) ** .5) - B
    piece = lambda a, b, r: f"M{a} {n(yy(a, r))}A{B + r} {B + r} 0 0 0 {b} {n(yy(b, r))}"
    spans = [(-150, -53), (-48, 48), (53, 150)]
    edge = svg("edge", "".join(path(piece(a, b, 0) + piece(a, b, 13)) for a, b in spans), "".join(f'<g class="s{i + 1}">{glow(piece(a, b, 6.500))}<path class="heavy" stroke-width="6.500" pathLength="200" stroke-dasharray="7 3" d="{piece(a, b, 6.500)}"/></g>' for i, (a, b) in enumerate(spans)), box="-150 -28 300 42", more=" preserveAspectRatio=\"none\"")

    def period(parts, strong, now, marks):
        return svg("ring clock", path(ticks(90, 97, 360 / parts, skip=strong)), path(ticks(86, 97, 360 / parts * strong), "mark"), circle(82), bars(70, 13, 60, .35, 0, now), circle(54, "faint"), "".join(f'<circle class="node" r="4.500" transform="translate({at(82, m).replace(" ", ",")})"/>' for m in marks), path(f"M{at(48, now)}L{at(90, now)}", "mark"), circle(8, "eye"))
    view = lambda ring: f'<div data-el="panel" class="view">{ring}<h3 data-el="title" class="title"></h3><p data-el="text"></p></div>'
    tab = "".join(f'<button data-el="tab" class="way w{i}"></button>' for i in (1, 2, 3))
    out["tabs"] = f'''<div class="air times">
  {view(period(24, 6, 138, [112, 135, 278]))}
  {view(period(7, 7, 231, [26, 77, 129, 283]))}
  {view(period(12, 3, 352, [90, 180, 285]))}
  <div data-el="tabs" class="tabs">{edge}{tab}</div>
</div>'''
    # a stack of rings on one axis, seen from the side: they go apart for the hand
    stack = [svg("plate p1", circle(98, "faint"), path(ticks(88, 95, 7.500)), circle(84)), svg("plate p2", bars(78, 14, 40, .35), circle(66), circle(96, "faint")), svg("plate p3", path(arc(88, 14, 166) + arc(88, 194, 346), "mark"), circle(74), path(ticks(60, 70, 30))), svg("plate p4", circle(58, "lens"), circle(58), bars(44, 9, 24, .4), circle(22, "tri"))]
    out["sheet"] = f'''<div class="air store">
  <button data-el="opener" class="opener hold">{HOLD}</button><i class="stack">{"".join(stack)}<i class="axis"></i></i>
</div><dialog data-el="sheet" class="panel">{svg("ring crest", circle(99), path(ticks(88, 95, 6)), bars(78, 11, 60, .35, 180, 268), circle(66, "faint"))}<i class="lock"></i><h2 data-el="heading" class="title"></h2><div data-el="body" class="text"><p data-el="text"></p><label data-el="label"></label><input data-el="field" class="write"><button data-el="next" class="hold next">{HOLD}</button></div><button data-el="close" class="hold done">{HOLD}<i class="charge"></i></button></dialog>'''
    knob = svg("knob", circle(92, "far"), path(arc(66, 18, 162) + arc(66, 198, 342), "apart"), path(arc(66, 4, 176) + arc(66, 184, 356), "shut"), path("M-24 0H24", "mark"), path("M0 -24V24", "mark post"))
    told = svg("ring mix", circle(98, "faint"), path(ticks(86, 93, 7.500)), bars(74, 12, 48, .35, 0, 235), circle(60), bars(48, 12, 32, .35, 0, 150), circle(34, "faint"))
    fold = lambda more: f'<details data-el="disclosure" class="fold"><summary data-el="summary" class="head">{knob}<i class="lead"></i></summary><div data-el="body" class="told"><i class="stem"></i>{more}</div></details>'
    out["disclosure"] = f'<div class="air folds">\n  {fold(told)}\n  {fold(svg("ring mix", circle(98, "faint"), path(ticks(86, 93, 15)), bars(74, 12, 48, .35, 180, 330), circle(52)))}\n</div>'
    fifths = "".join(f'<g class="s{i + 1}">{path(arc(94, i * 72 + 2, i * 72 + 70) + arc(74, i * 72 + 3, i * 72 + 69))}{bars(84, 13, 80, .35, i * 72 + 4, i * 72 + 68)}</g>' for i in range(5))
    arrow = svg("arrow", circle(92, "far"), path(arc(70, 20, 160) + arc(70, 200, 340), "apart"), path("M12 -26L-15 0L12 26", "mark"))
    out["pager"] = f'''<div class="air sky">
  <div data-el="pager" class="pages">{svg("ring orbit", circle(56, "lens"), circle(56, "faint"), '<g class="hand">' + glow(arc(84, -29, 29)) + '</g>', fifths, '<g class="hand"><path class="tri" d="M0 -72L5.500 -62H-5.500Z"/></g>')}<button data-el="step" class="step">{arrow}</button><output data-el="output" class="place"></output><button data-el="step" class="step next">{arrow}</button></div>
</div>'''
    out["field"] = f'''<div class="air asks">
  <div data-el="field" class="ask"><label data-el="label" class="what"></label>{svg("ring days", circle(99, "faint"), path(ticks(88, 94, 9, skip=5)), path(ticks(84, 94, 45), "mark"))}<i class="lock"></i><input data-el="input" class="entry"><p data-el="hint" class="hint"></p><p data-el="error" class="wrong"></p></div>
</div>'''
    out["card"] = f'''<div class="air scene">
  <article data-el="card" class="story">{svg("ring min", circle(99, "faint"), path(ticks(90, 96, 9)), bars(78, 15, 40, .3, 0, 243), path(arc(85, 243, 360) + arc(71, 243, 360)), circle(60), path(ticks(50, 55, 6)), path(arc(40, 0, 200), "mark"), circle(26, "faint"), path(f"M{at(26, 243)}L{at(88, 243)}", "mark"))}<h3 data-el="title" class="title"></h3><p data-el="text"></p><i class="lead"></i><p data-el="meta" class="time-of"></p></article>
</div>'''
    clock = lambda h: svg("ring dawn", circle(92, "far"), path(arc(70, h * 30 + 14, h * 30 + 346), "apart"), path(arc(70, 5, 175) + arc(70, 185, 355), "shut"), path(f"M{at(18, h * 30)}L{at(96, h * 30)}", "mark"), circle(20, "core"))
    out["row"] = f'''<div class="air agenda">
  <ul data-el="list" class="lines">{"".join(f'<li data-el="row" class="line"><i class="lock"></i>{clock(h)}<span data-el="name" class="name"></span><i class="lead"></i><span data-el="meta" class="hour"></span></li>' for h in (7.5, 9, 18.5))}</ul>
</div>'''
    cross = '<i class="cross"></i>'
    out["toast"] = f'''<div data-el="toast"><div data-el="note" class="note">{svg("lamp said", circle(92, "far"), path(arc(64, 5, 175) + arc(64, 185, 355), "shut"), circle(22, "core"))}<span data-el="text"></span><button data-el="action" class="undo"></button><button data-el="close" class="shut-of">{cross}</button></div></div>
<div class="air caster">
  <button data-el="opener" class="opener">{svg("ring wave", circle(99, "faint"), path(ticks(88, 94, 7.500)), bars(78, 13, 48, .3, 8, 172), bars(78, 13, 48, .3, 188, 352), circle(62, "lens"), circle(62))}</button>
</div>'''
    # the group "Form" of the board: the input of the sheet and the held word, in the states of an app
    line = lambda more="", cls="": f'  <div data-el="field" class="form-line"><label data-el="label"></label><input data-el="input" class="write{cls}">{more}</div>\n'
    form = lambda *lines: f'<div class="air"><div class="form">\n{"".join(lines)}</div></div>'
    key = lambda cls="", more=HOLD: f'<button data-el="button" class="hold{cls}">{more}</button>'
    out["text-field"] = form(line(), line(), line('<p data-el="error" class="form-wrong"></p>'))
    out["typed-fields"] = form(line(), line(), line(cls=" form-area"))
    out["fixed-fields"] = form(line(), line())
    out["form-buttons"] = form(f'  <div class="form-keys">{key()}{key(" form-quiet", "")}{key(more=HOLD + CHARGE)}{key(more=HOLD + CHARGE)}</div>\n')
    for part, text in out.items():
        (LOOK / "markup" / f"{part}.html").write_text(text + "\n", "utf-8")
    print(sum(len(t) for t in out.values()), "bytes of markup")


def instruments():
    """What an instrument shows without a script. The place of each box is of the library."""
    scale = svg("v-scope", path(ticks(91, 97, 5.4, -135, 135, 5)), path(ticks(88, 98, 27, -135, 135), "mark"), path(arc(83, -135, 135) + arc(65, -135, 135)), circle(50, "lens"), circle(50))
    run = svg("v-scope v-arc", bars(74, 12, 60, .3, -135, 135))
    hand = '<i class="v-hand" data-turn>' + svg("v-scope", '<path class="tri" d="M0 -64L7 -52H-7Z"/>', path("M0 -46V-22", "mark v-needle")) + "</i>"
    cross = "".join(arc(94, q * 90 + 14, q * 90 + 76) for q in range(4))
    # two rings round the finger: the outer one is as long as x, the inner one as y
    far = svg("tp-far", path("".join(f"M{r} 0A{r} {r} 0 1 1 {-r} 0A{r} {r} 0 1 1 {r} 0" for r in (30, 60, 90, 120)), "faint"), '<circle r="92.500" stroke-width="4" pathLength="720" stroke-dasharray="1 9"/>')
    aim = lambda k: svg(f"tp-ring {k}", '<circle class="void edge-of" r="94"/>', path(arc(84, -135, 135) + arc(56, -135, 135)), '<g class="tp-x">' + path(arc(84, -135, 135), "heavy", ' pathLength="100" stroke-width="11"') + '</g><g class="tp-y">' + path(arc(56, -135, 135), "heavy", ' pathLength="100" stroke-width="9"') + "</g>", path(ticks(18, 34, 90), "mark"), circle(6, "dot"))
    grip = svg("v-grip", circle(94, "void"), path(cross, "rim"), circle(20, "dot"))
    # the scale of a number is a piece of a large ring too, on its side: 76 high, as the box of the library
    S = 90
    bx = lambda y, r: 40 - ((S + r) ** 2 - (y - 38) ** 2) ** .5 + S
    lie = lambda r, a=0, b=76: f"M{n(bx(b, r))} {b}A{S + r} {S + r} 0 0 1 {n(bx(a, r))} {a}"
    tick = lambda y, r0, r1: "M" + "L".join(f"{n(40 + S - (S + r) * cos((38 - y) / S))} {n(38 - (S + r) * sin((38 - y) / S))}" for r in (r0, r1))
    bow = svg("v-bow", path(lie(5) + lie(-5) + lie(11)), path("".join(tick(76 / 30 * i, -8, -12) for i in range(31) if i % 5)), path("".join(tick(76 / 6 * i, -8, -16) for i in range(7)), "mark"), box="0 0 76 76")
    full = svg("v-bow", path(lie(0), "heavy", ' stroke-width="7" pathLength="200" stroke-dasharray="6.5 3.5"'), box="0 0 76 76")
    out = {
        "dial": f'''<div data-el="dial" class="air v">
  <span data-el="label" class="v-name"></span><output data-el="value" class="v-val"></output>
  <div data-el="surface" class="v-dial">{scale}<i class="v-way">{run}</i>{hand}<input data-el="input"></div>
</div>''',
        "fader": f'''<div data-el="dial" class="air v">
  <span data-el="label" class="v-name"></span><output data-el="value" class="v-val"></output>
  <div data-el="surface" class="v-fader"><i class="v-track"></i><i class="v-run"></i><i class="v-thumb" data-thumb>{grip}</i><input data-el="input"></div>
  <div data-part="meter" data-el="meter" class="v-meter"><i data-el="level" class="v-level"></i><i data-el="peak" class="v-peak"></i></div>
</div>''',
        "number-drag": f'''<div data-el="dial" class="air v">
  <span data-el="label" class="v-name"></span><span data-el="unit" class="v-name v-unit"></span>
  <div data-el="surface" class="v-number"><i class="lock"></i>{bow}<i class="v-fill">{full}</i><i class="v-scale" data-scale><i class="v-mark" data-mark></i></i><input data-el="input" class="v-digits"></div>
</div>''',
        "touch-pad": f'''<div data-el="touch-pad" class="air">
  <div data-el="surface" class="tp">{far}<i class="tp-h"></i><i class="tp-v"></i>{aim("tp-rest")}<i data-el="finger" class="tp-aim">{aim("tp-held")}</i><i class="tp-foot"></i><i class="tp-edge"></i><span data-el="y-label" class="what tp-name"></span><span data-el="x-label" class="what tp-name"></span><span class="numbers tp-figure"><output data-el="x-value"></output><output data-el="y-value"></output></span><input data-el="x"><input data-el="y"></div>
</div>''',
        "harmony-pad": '''<div data-el="touch-pad" class="air">
  <p data-el="chord" class="hp-chord"><span data-el="now" class="hp-now"></span><span data-el="next" class="hp-next"></span></p>
  <div data-el="surface" class="hp"><span data-el="lane" class="hp-lane"><span data-el="name" class="hp-name"></span></span><canvas class="ink" aria-hidden="true"></canvas><i data-el="finger" class="hp-bead"></i><input data-el="x"><input data-el="y"></div>
</div>''',
        "handpan": '''<div data-el="handpan" class="air hn"><canvas data-pan aria-hidden="true"></canvas><p data-el="tuning" class="what hn-call"></p>''' + "".join(f'<button data-el="field"{c} class="hn-field"><span class="hn-id"><span data-el="note"></span><span data-el="octave" class="hn-oct"></span></span></button>' for c in (" data-centre", "")) + "</div>",
        "queued-switch": '''<div data-el="queued-switch" class="air qs">
  <div data-el="channel" class="qs-item">
    <button data-el="switch" class="hold qs-key"><i class="echo"></i><i data-lamp class="qs-lamp"><i class="qs-half"></i><i class="qs-half qs-next"></i><i class="qs-core"></i></i></button>
    <p data-el="words" class="qs-words"><span data-el="label" class="qs-name"></span><span data-el="state" class="qs-state"></span></p>
  </div>
</div>''',
    }
    for part, text in out.items():
        (LOOK / "instruments" / f"{part}.html").write_text(text + "\n", "utf-8")


if __name__ == "__main__":
    tokens((sys.argv[1:] or ["B"])[0])
    markup()
    instruments()
