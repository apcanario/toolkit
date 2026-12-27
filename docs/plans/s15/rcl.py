#!/usr/bin/env python3
"""Writes the drawings of rcl: design/tokens.json and tokens.css, markup/*.html and instruments/*.html of ui/fronts/rcl/. Change a drawing or a value here, not there. The CSS is written by hand.

    python3 docs/plans/s15/rcl.py            writes
    python3 docs/plans/s15/rcl.py --check    exit 1 when a file is not what this script gives

The sphere is that of the app: a cloud of points in a circle that is a little larger, and one great circle that is tilted, its back half first and faint. Here it stands still, as paths: points of one depth are one path.
"""
import json
import math
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
RCL = ROOT / "ui" / "fronts" / "rcl"
sys.path.insert(0, str(ROOT / "ui" / "gallery"))
import front_tokens  # noqa: E402

# ---- the tokens: name -> (light, dark). Colours of the app; what differs from it has its reason in pairs.md
COLOURS = {
    "bg": ("#efeee9", "#0c0c11"), "fg": ("#101014", "#eeede8"), "red": ("#d8433f", "#ff6b6b"), "dot": ("#d8433f", "#ff6b6b"),
    "line": ("rgba(16, 16, 20, .15)", "rgba(238, 237, 232, .16)"), "mut": ("rgba(16, 16, 20, .59)", "rgba(238, 237, 232, .58)"), "soft": ("rgba(16, 16, 20, .05)", "rgba(238, 237, 232, .06)"),
    "a1": ("#e0457b", "#ff9fb2"), "a2": ("#c98a00", "#e9c46a"), "a3": ("#0a9a6e", "#2fc49a"), "a4": ("#e8742c", "#f4a261"), "a5": ("#e23d3d", "#ff6b6b"),
    "a6": ("#7b3fe4", "#aa75e9"), "a7": ("#4a5f8a", "#8d9bb8"), "a8": ("#1f6fa8", "#6ea8cc"), "a9": ("#8a7a55", "#d9c9a0"),
}
OTHER = {"t-mono": "14px", "t-text": "16px", "t-read": "16px", "t-row": "17px", "t-head": "26px", "edge": "12px", "hair": "1px", "hit": "44px", "touch": "120ms", "ease": "600ms", "slow": "1200ms", "e": "cubic-bezier(.22, .61, .36, 1)"}
# t-text and t-row get smaller in the dense size; t-read, for what a person reads and does not press, stays
WEIGHT = {"w-text": 400}  # of all letters under 18 px (AR-20): 200 and 300 are for the large ones alone
FACES = {"sans": ["rcl/Archivo", "system-ui", "sans-serif"], "mono": ["rcl/Space Mono", "ui-monospace", "monospace"]}
PAIRS = [("fg", "bg"), ("bg", "fg"), ("mut", "bg")]


def tokens() -> str:
    said = lambda names: ", ".join(f'"{n}"' if " " in n or "/" in n else n for n in names)
    light = {n: front_tokens.token(a) for n, (a, _) in COLOURS.items()}
    light |= {n: {"$type": "fontFamily", "$value": v, "$extensions": {front_tokens.NS: {"css": said(v)}}} for n, v in FACES.items()}
    light |= {n: front_tokens.token(v) for n, v in OTHER.items()}
    light |= {n: {"$type": "fontWeight", "$value": v} for n, v in WEIGHT.items()}
    dark = {n: front_tokens.token(b) for n, (_, b) in COLOURS.items()}
    doc = {
        "$description": "Written by docs/plans/s15/rcl.py. Do not edit.",
        "$extensions": {front_tokens.NS: {"format": "2025.10 subset", "targets": [{"set": "light", "at": [], "selector": ":host"}, {"set": "dark", "at": [], "selector": ':host([data-mode="dark"])'}], "pairs": [{"fg": a, "bg": b} for a, b in PAIRS]}},
        "sets": {"light": {"semantic": light}, "dark": {"semantic": dark}},
    }
    return json.dumps(doc, ensure_ascii=False, indent=1) + "\n"


# ---- the sphere. 100 is its radius; the drawing is 240 wide, so the outline (110) has room
def n1(v: float) -> str:
    return f"{v:.1f}".rstrip("0").rstrip(".").replace("-0.", "-.").removeprefix("0") or "0"


def cloud(count: int, turn: float = .6, lean: float = .35) -> list:
    """Points that lie evenly on a sphere, seen a little from above: (x, y, z, r), z from -1 (behind) to 1."""
    out = []
    for i in range(count):
        y = 1 - 2 * (i + .5) / count
        a, w = i * math.pi * (3 - math.sqrt(5)) + turn, math.sqrt(1 - y * y)
        x, z = w * math.cos(a), w * math.sin(a)
        y, z = y * math.cos(lean) - z * math.sin(lean), y * math.sin(lean) + z * math.cos(lean)
        out.append((x * 100, y * 100, z, (.7, 1.25, .85, 1.7, 1)[i * 7 % 5]))
    return out


def dots(points: list, unit: float) -> str:
    """The points as few paths: three depths, two sizes and two tones, what is behind first. A point is a line of no length with a round end."""
    layers: dict = {}
    for x, y, z, r in points:
        layers.setdefault((0 if z < 0 else 1 if z < .5 else 2, r > 1.1), []).append((x, y))
    out = ""
    for (depth, big), all_ in sorted(layers.items()):
        size = unit * (1.5 if big else .85) * (.6, .85, 1.12)[depth]
        out += f'<path class="pt{"" if depth else " far"}" stroke-width="{n1(size * 2)}" d="{"".join(f"M{x:.0f} {y:.0f}h0" for x, y in all_)}"/>'
    return out


HALF = "A110 42 0 0 "
BACK, FRONT = f'<path class="ring far" d="M-110 0{HALF}1 110 0"/>', f'<path class="ring" d="M110 0{HALF}1 -110 0"/>'


def sphere(cls: str = "", count: int = 64, unit: float = 2.6, named: tuple = (), more: str = "", ring: bool = True, roll: int = -20, keep=lambda p: True) -> str:
    """The sphere. named: (which point, the number of its colour); more: what lies over it."""
    points = cloud(count)
    own = "".join(f'<path class="pt a{hue}" stroke-width="{n1(unit * 5)}" d="M{points[i][0]:.0f} {points[i][1]:.0f}h0"/>' for i, hue in named)
    rest = [p for i, p in enumerate(points) if i not in {i for i, _ in named} and keep(p)]
    far, near = (f'<g transform="rotate({roll})">{BACK}</g>', f'<g transform="rotate({roll})">{FRONT}</g>') if ring else ("", "")
    return f'<svg class="{f"globe {cls}".strip()}" viewBox="-120 -120 240 240" aria-hidden="true"><circle class="rim" r="110"/>{far}<g class="pts">{dots(rest, unit)}</g>{own}{near}{more}</svg>'


def filling(count: int = 54, steps: int = 9) -> str:
    """The sphere of the slider: a step of the value brings a few points more, spread over all of it. --n: the number of the step."""
    points = cloud(count)
    group = lambda n: "".join(f'<path class="pt{"" if near else " far"}" stroke-width="{17 if near else 12}" d="{"".join(f"M{x:.0f} {y:.0f}h0" for x, y in at)}"/>' for near in (False, True) if (at := [(x * .9, y * .9) for i, (x, y, z, _) in enumerate(points) if i * 5 % steps == n and (z > 0) == near]))
    groups = "".join(f'<g class="pts" style="--n:{n}">{group(n)}</g>' for n in range(steps))
    return f'<svg class="globe" viewBox="-120 -120 240 240" aria-hidden="true"><circle class="rim" r="110"/><g transform="rotate(-20)">{BACK}</g>{groups}<g transform="rotate(-20)">{FRONT}</g></svg>'


def orbit() -> str:
    """The ring of the sphere alone: it goes round what is there already."""
    return f'<svg class="globe" viewBox="-120 -120 240 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="rotate(-20)">{BACK}{FRONT}</g></svg>'


def front_points(count: int, n: int) -> list:
    """The points that are the most in front, but not two that are near each other."""
    points, out = cloud(count), []
    for i in sorted(range(count), key=lambda i: -points[i][2]):
        if points[i][2] < .15:
            break
        if all(math.dist(points[i][:2], points[j][:2]) > 46 for j in out):
            out.append(i)
    return out[:n]


def link(count: int, at: int, to: list) -> str:
    p = cloud(count)
    x, y = p[at][:2]
    return f'<path class="tie" d="{"".join(f"M{x:.0f} {y:.0f}L{p[j][0]:.0f} {p[j][1]:.0f}" for j in to)}"/><circle class="now" cx="{x:.0f}" cy="{y:.0f}" r="9"/>'


ARROW = '<svg class="arrow" viewBox="0 0 24 12" aria-hidden="true"><path d="M23 6H1M6 1L1 6l5 5"/></svg>'
CROSS = '<svg class="shut" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 1l10 10M11 1L1 11"/></svg>'
SQ = lambda hue: f'<i class="sq a{hue}"></i>'


def markup() -> dict:
    f = front_points(90, 9)
    high = min((i for i, p in enumerate(cloud(90)) if p[2] > .3 and p[3] > 1.1), key=lambda i: abs(cloud(90)[i][1] + 62) + abs(cloud(90)[i][0] + 20))  # the picked point is where a low tile still shows it
    near = sorted((i for i in f if i != high and cloud(90)[i][1] < -18), key=lambda i: math.dist(cloud(90)[i][:2], cloud(90)[high][:2]))[:3]
    top = min((i for i, p in enumerate(cloud(150)) if p[2] > .5), key=lambda i: math.dist(cloud(150)[i][:2], (30, -46)))
    item = lambda cls, inside="": f'<button data-el="item" class="{cls}">{inside}</button>'
    fold = f'<details data-el="disclosure" class="fold"><summary data-el="summary" class="head"><i class="disc"><i></i></i></summary><div class="open-of"><div data-el="body" class="told"></div>{sphere("side", 48, 3.4)}</div></details>'
    moon = '<button data-el="switch" class="turn"><i class="way"><i class="moon"></i></i></button>'
    row = lambda hue: f'<li data-el="row" class="line">{SQ(hue)}<span data-el="name"></span><span data-el="meta" class="k"></span></li>'
    week = "".join(f'<circle class="{"free" if i in (2, 5, 6) else "full"}" cx="{12 + 26 * i}" cy="50" r="{8 if i in (2, 5, 6) else 9}"/>' for i in range(7))
    year = lambda front: "".join(f'<circle class="{"full" if i in (1, 4, 6) else "free"}" cx="{90 + 80 * math.cos(a):.0f}" cy="{50 + 34 * math.sin(a):.0f}" r="{6 + 3.5 * math.sin(a):.1f}"/>' for i in range(12) if (math.sin(a := math.tau * (i + .5) / 12) > 0) == front)
    view = lambda name, art: f'<div data-el="panel" class="view"><svg class="art {name}" viewBox="0 0 180 100" aria-hidden="true">{art}</svg><h3 data-el="title" class="h"></h3><p data-el="text" class="mu"></p></div>'
    return {
        "button": '<div class="tile keys"><button data-el="button" class="btn pri"></button><button data-el="button" class="btn rep"></button><button data-el="button" class="btn"></button>'
                  '<button data-el="button" class="planet"><svg viewBox="-20 -20 40 40" aria-hidden="true"><path class="go" d="M-6 -10L11 0L-6 10z"/><path class="hold" d="M-7 -9h4.500v18h-4.500zM2.500 -9h4.500v18h-4.500z"/></svg></button>'
                  f'<i class="way-round">{orbit()}</i></div>',
        "choice": f'<div class="tile picks"><div data-el="choice" class="rank">{item("size s1", "<i></i>")}{item("size s2", "<i></i>")}{item("size s3", "<i></i>")}</div><div data-el="choice" class="set">{item("fl", SQ(8))}{item("fl", SQ(2))}{item("fl", SQ(3))}</div></div>',
        "switch": f'<div class="tile turns">{moon * 3}</div>',
        "slider": f'<div class="tile"><div data-el="slider" class="reach"><label data-el="label" class="k"></label><output data-el="output" class="n"></output><i class="full-of">{filling()}</i><i class="thread"></i><i class="core">{orbit()}</i><input data-el="input" class="pull"></div></div>',
        "tabs": '<div class="tile sections">' + view("day", '<circle class="full" cx="130" cy="50" r="40"/><path class="orbit" d="M10 50H178"/><circle class="gap" cx="46" cy="50" r="7"/>') + view("week", f'<path class="orbit" d="M0 50H180"/>{week}')
                + view("year", f'{year(False)}<ellipse class="orbit" cx="90" cy="50" rx="80" ry="34"/>{year(True)}') + '<div data-el="tabs" class="nav"><button data-el="tab" class="tab"></button><button data-el="tab" class="tab"></button><button data-el="tab" class="tab"></button></div></div>',
        "sheet": f'<div class="tile door"><i class="sky"><i class="sun">{sphere("", 90, 2.3)}</i><i class="leaf"><i></i><i></i><i></i></i></i><button data-el="opener" class="btn"></button></div>'
                 f'<dialog data-el="sheet" class="reader"><h2 data-el="heading" class="h"></h2><button data-el="close" class="btn"></button><div data-el="body" class="read"><p data-el="text"></p><label data-el="label" class="k"></label><input data-el="field" class="q"><button data-el="next" class="btn pri"></button></div>'
                 f'<i class="rise-of">{sphere("", 150, 1.7, (), link(150, top, []))}</i></dialog>',
        "disclosure": f'<div class="tile folds">{fold * 2}</div>',
        "pager": f'<div class="tile"><div data-el="pager" class="pages"><i class="system">{sphere("", 48, 3)}{"".join(f"<i class={chr(34)}p{i}{chr(34)}></i>" for i in range(1, 6))}<i class="here"></i></i><button data-el="step" class="icon">{ARROW}</button><output data-el="output" class="k"></output><button data-el="step" class="icon on-of">{ARROW}</button></div></div>',
        "field": f'<div class="tile"><div data-el="field" class="ask"><label data-el="label" class="k"></label><input data-el="input" class="big"><p data-el="hint" class="k"></p><p data-el="error" class="k wrong"></p></div></div>',
        "card": f'<div class="tile"><div class="in-view"><article data-el="card" class="peek"><p data-el="meta" class="k">{SQ(8)}</p><h3 data-el="title" class="h"></h3><p data-el="text" class="mu"></p></article><i class="world">{sphere("", 90, 2.2, tuple((i, 8) for i in near), link(90, high, near))}</i></div></div>',
        "row": f'<div class="tile"><ul data-el="list" class="ls">{row(3)}{row(8)}{row(6)}</ul></div>',
        "toast": f'<div class="tile door"><i class="flow"><i class="stop"></i><i class="trip"></i></i><button data-el="opener" class="btn pri"></button></div><div data-el="toast"><div data-el="note" class="status"><i class="load"></i><span data-el="text"></span><button data-el="action" class="btn"></button><button data-el="close" class="icon">{CROSS}</button></div></div>',
    }


def played() -> dict:
    ticks = "".join(f"M{50 + 47 * math.sin(a):.1f} {50 - 47 * math.cos(a):.1f}h0" for i in range(28) if (a := math.radians(-135 + 10 * i)) is not None)
    # a point that a field would cut is not drawn: the pan is 240 wide, its fields are those of ui/lib/instruments/handpan.css
    fields = [(0, 0, 36)] + [(84 * math.sin(a), 84 * math.cos(a), 22.8) for a in (math.tau * i / 16 for i in range(1, 16, 2))]
    clear = lambda p: all(math.dist(p[:2], (x, y)) > r + 5 for x, y, r in fields)
    field = '<button data-el="field"{} class="moon-of"><i class="fall"></i><i class="spark"></i><span class="nm"><span data-el="note"></span><span data-el="octave" class="oct-of"></span></span></button>'
    return {
        "handpan": f'<div data-el="handpan" class="tile sky-of"><i data-pan>{sphere("", 190, 1.7, keep=clear)}</i><p data-el="tuning" class="name-of"></p>{field.format(" data-centre")}{field.format("")}</div>',
        "touch-pad": '<div data-el="touch-pad" class="tile sky-of"><div data-el="surface" class="plane"><canvas aria-hidden="true"></canvas><i data-el="finger" class="hand"></i><span data-el="y-label" class="k tag-of"></span><span data-el="x-label" class="k tag-of"></span><span class="numbers k tag-of"><output data-el="x-value"></output><output data-el="y-value"></output></span><input data-el="x"><input data-el="y"></div></div>',
        "harmony-pad": '<div data-el="touch-pad" class="tile sky-of"><p data-el="chord" class="chord-of"><span data-el="now" class="is-now"></span><span data-el="next" class="k is-next"></span></p><div data-el="surface" class="plane"><canvas aria-hidden="true"></canvas><span data-el="lane" class="round"><span data-el="name" class="nm"></span></span><i data-el="finger" class="hand"></i><input data-el="x"><input data-el="y"></div></div>',
        "dial": f'<div data-el="dial" class="tile v"><span data-el="label" class="v-name"></span><output data-el="value" class="v-val"></output><div data-el="surface" class="v-dial"><svg class="v-ticks" viewBox="0 0 100 100" aria-hidden="true"><path d="{ticks}"/></svg><svg class="v-ticks v-past" viewBox="0 0 100 100" aria-hidden="true"><path d="{ticks}"/></svg>{sphere("v-globe", 48, 3.2, ring=False)}<i data-turn><svg class="v-ring" viewBox="0 0 100 100" aria-hidden="true"><path class="far" d="M50 14A13 36 0 0 1 50 86"/><path d="M50 14A13 36 0 0 0 50 86"/></svg><i class="v-point"></i></i><input data-el="input"></div></div>',
        "number-drag": '<div data-el="dial" class="tile v"><span data-el="label" class="v-name"></span><span data-el="unit" class="v-name"></span><div data-el="surface" class="v-number"><i class="v-scale" data-scale><i class="v-mark" data-mark></i></i><input data-el="input" class="v-digits"></div></div>',
        "fader": '<div data-el="dial" class="tile v"><span data-el="label" class="v-name"></span><output data-el="value" class="v-val"></output><div data-el="surface" class="v-fader"><i class="v-run"></i><i class="v-thumb" data-thumb></i><input data-el="input"></div><div data-part="meter" data-el="meter" class="v-meter"><i data-el="level" class="v-level"></i><i data-el="peak" class="v-peak"></i></div></div>',
    }


def main() -> int:
    files = {RCL / "design" / "tokens.json": tokens()}
    files |= {RCL / "markup" / f"{n}.html": h + "\n" for n, h in markup().items()}
    files |= {RCL / "instruments" / f"{n}.html": h + "\n" for n, h in played().items()}
    if "--check" in sys.argv:
        old = [p.name for p, text in files.items() if not p.exists() or p.read_text("utf-8") != text]
        if not old and front_tokens.printed(RCL) != (RCL / "design" / "tokens.css").read_text("utf-8"):
            old = ["tokens.css"]
        print("not what rcl.py gives: " + ", ".join(old) if old else "rcl: equal to its script")
        return bool(old)
    for path, text in files.items():
        path.write_text(text, "utf-8")
    (RCL / "design" / "tokens.css").write_text(front_tokens.printed(RCL), "utf-8")
    print(f"{len(files) + 1} files")
    return 0


if __name__ == "__main__":
    sys.exit(main())
