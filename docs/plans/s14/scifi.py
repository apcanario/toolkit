#!/usr/bin/env python3
"""The markup of the look `scifi`: python3 docs/plans/s14/scifi.py

A ship whose wall is porcelain, with dishes in it. Under the wall runs one magnetic oil. All that is oil is in a box `.oil`: plain bodies in one colour,
which the filter of the tile melts into each other and lights from three sides. So a body that moves pulls a neck behind it, with no drawing for it.
"""
from math import cos, exp, hypot, sin
from pathlib import Path

OUT = Path(__file__).resolve().parents[3] / "ui" / "concepts" / "scifi" / "markup"


def light(css, azimuth, height, constant, exponent, out, scale):
    return (f'<feSpecularLighting in="height" surfaceScale="{scale}" specularConstant="{constant}" specularExponent="{exponent}" class="{css}" result="{out}">'
            f'<feDistantLight azimuth="{azimuth}" elevation="{height}"/></feSpecularLighting>')


def oil_filter(name, melt, dome, scale, calm=0, far=False):
    """melt: how far two bodies reach for each other. dome: how round the edge is. calm: the lights are made soft, or a wide dome shows the 256 steps of its height.
    far: the oil comes from far over its dish; the place that is worked out is kept small everywhere else, for the speed."""
    place = 'x="-10%" y="-170%" width="120%" height="300%"' if far else 'x="-3%" y="-6%" width="106%" height="112%"' if name.startswith("bead") else 'x="-5%" y="-30%" width="110%" height="160%"'
    soft = f'<feGaussianBlur in="lights" stdDeviation="{calm}" result="lights"/>' if calm else ""
    return (f'<filter id="{name}" {place} color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="{melt}"/>'
            '<feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -8" result="body"/>'
            f'<feGaussianBlur in="body" stdDeviation="{dome}" result="height"/>'
            + light("lit-top", 0, 86, 1, 9, "top", scale) + light("lit-key", 240, 42, 1.3, 45, "key", scale) + light("lit-a", 40, 14, .9, 14, "a", scale) + light("lit-b", 140, 14, .9, 14, "b", scale)
            + '<feMerge result="lights"><feMergeNode in="top"/><feMergeNode in="a"/><feMergeNode in="b"/><feMergeNode in="key"/></feMerge>' + soft + '<feComposite in="lights" in2="body" operator="in" result="film"/>'
            f'<feGaussianBlur in="body" stdDeviation="{dome * 1.8:g}" result="far"/><feFlood class="cast" result="ink"/><feComposite in="ink" in2="far" operator="in" result="cast"/><feOffset in="cast" dy="{dome}" result="below"/>'
            '<feMerge><feMergeNode in="below"/><feMergeNode in="body"/><feMergeNode in="film"/></feMerge></filter>')


SMALL, DEEP = {"button", "choice", "slider", "tabs", "sheet", "disclosure"}, {"button", "toast", "sheet"}


def tile(part, css, inside, after=""):
    return (f'<div class="wall of-{part} {css}">\n  <svg class="defs" aria-hidden="true">{oil_filter("oil-" + part, 3, 3.6, 7, .6, part == "toast")}{oil_filter("bead-" + part, 1.8, 2.4, 5, 0, part == "sheet") if part in SMALL else ""}{oil_filter("deep-" + part, 4, 9, 15, 2, part == "toast") if part in DEEP else ""}</svg>\n  {inside}\n</div>{after}\n')


def body(css="", **style):
    s = ";".join(f"--{k}:{v:g}" if isinstance(v, (int, float)) else f"--{k}:{v}" for k, v in style.items())
    return f'<i class="{css}"' + (f' style="{s}"' if s else "") + "></i>"


# the oil of one control: the pool, and its spikes over and under it
POOL = '<i class="oil"><i class="full"></i><i class="up"></i><i class="down"></i></i>'
GLYPH = '<i class="drop{}"></i>'


# a great pool is never a box: three bodies lie in each other, and the dish shows at the waist
SWELL = '<i class="oil deep"><i class="full"></i><i class="swell"></i><i class="swell b"></i><i class="up"></i><i class="down"></i></i>'


def key(css="", more="", el="button", pool=POOL):
    return f'<button data-el="{el}" class="key{" " + css if css else ""}">{pool}{more}</button>'


def spikes(n, height):
    """A row of spikes. --x: its place, -1 to 1. --g: its share of the height."""
    return "".join(body("spike", x=round(2 * i / (n - 1) - 1, 3), g=round(height(2 * i / (n - 1) - 1), 3)) for i in range(n))


def wells(css, places, full):
    """A tray: each well is a time, and a full one is taken."""
    return (f'<i class="tray {css}">' + "".join(body("well") for _ in range(places))
            + '<i class="oil small">' + "".join(body("full-well" if i in full else "dry-well") for i in range(places)) + "</i></i>")


parts = {}

parts["button"] = tile("button", "desk", key("start", pool=SWELL) + "\n  " + key() + key() + "\n  "
    + key("play", '<i class="oil small sign"><i class="drop right"></i><i class="bead before"></i><i class="bead last"></i></i>'))

parts["choice"] = tile("choice", "field-of", '<i class="stand"><i class="oil small"><i class="heap"></i>' + spikes(9, lambda x: exp(-(x * 1.25) ** 2)) + "</i></i>\n  "
    + '<div data-el="choice" class="trio"><i class="oil"><i class="pool lead"></i><i class="pool trail"></i><i class="crown"></i></i>' + '<button data-el="item" class="dish"></button>' * 3 + "</div>\n  "
    + '<div data-el="choice" class="three">' + key("", el="item") * 3 + "</div>")

TROUGH = '<i class="trough"><i class="pole"></i><i class="oil"><i class="tail"></i><i class="bar"></i><i class="head"></i></i></i>'
parts["switch"] = tile("switch", "valves", "\n  ".join(f'<button data-el="switch" class="valve">{TROUGH}</button>' for _ in range(3)))

parts["slider"] = tile("slider", "bench", '<div data-el="slider" class="magnet"><label data-el="label" class="small-word"></label><output data-el="output" class="figure"></output>'
    + '<i class="bed"></i><i class="oil small"><i class="filled"></i><i class="along">' + "".join(body("quill", i=round(i / 30, 4)) for i in range(31)) + '</i></i><input data-el="input" class="range"></div>')

parts["tabs"] = tile("tabs", "views", "\n  ".join(f'<div data-el="panel" class="view">{w}<h3 data-el="title" class="title"></h3><p data-el="text" class="say"></p></div>' for w in (
        wells("hours", 24, {7, 9, 18}), wells("days", 7, {0, 1, 3, 5}), wells("months", 12, {3, 4, 9})))
    + '\n  <div data-el="tabs" class="trio"><i class="oil"><i class="pool lead"></i><i class="pool trail"></i><i class="crown"></i></i>' + '<button data-el="tab" class="dish"></button>' * 3 + "</div>")



def ball(n=84, reach=.6, seed=2.399963):
    """The ball of oil: n spikes on the half of a sphere that one sees. Each is a cone with two sides, and each side has the light that falls on it:
    white from the upper left, one film from the lower left, the other from the lower right. Those at the edge are drawn first, those that come at you last."""
    cones = []
    for i in range(n):
        z = 1 - (i + .5) / n * 1.06
        r, a = max(0, 1 - z * z) ** .5, i * seed
        cones.append((z, cos(a) * r, sin(a) * r))
    out = {}
    order = []
    for z, x, y in sorted(cones):
        r = hypot(x, y) or .01
        ux, uy = x / r, y / r
        size = 50 * (1 - reach / 1.62)
        bx, by, tx, ty = x * size * .9, y * size * .9, x * size * (1 + reach * 1.05), y * size * (1 + reach * 1.05)
        w = 5.6 + 1.8 * z
        f = lambda *p: " ".join(f"{50 + q:.1f}".rstrip("0").rstrip(".") for q in p)
        for side in (1, -1):
            nx, ny = -uy * side, ux * side
            ex, ey = bx + nx * w, by + ny * w
            # hollow flanks: the line bends to the axis
            qx, qy = bx + (tx - bx) * .34 + nx * w * .3, by + (ty - by) * .34 + ny * w * .3
            # a side has light when it looks at the lamp, and when its place on the ball does: so the ball is round, and most of it is black
            lamps = {"key": (-.5, -.86), "low-b": (-.8, .6), "low-a": (.8, .6)}
            power, name = max(((nx * lx + ny * ly) * .5 + (x * lx + y * ly) * .95 - .3 + (.12 if k == "key" else 0), k) for k, (lx, ly) in lamps.items())
            d = f"M{f(bx - ux * w * .7, by - uy * w * .7)}L{f(ex, ey)}Q{f(qx, qy)} {f(tx, ty)}z"
            order.append((name + str(1 + min(4, max(0, int(power ** 1.5 * 5.6)))) if power > .04 else "dark", d))
    # one path as long as the light stays the same
    joined = []
    for name, d in order:
        if joined and joined[-1][0] == name:
            joined[-1][1] += d
        else:
            joined.append([name, d])
    return '<svg class="ball" viewBox="0 0 100 100" aria-hidden="true">' + "".join(f'<path class="c {name}" d="{d}"/>' for name, d in joined) + "</svg>"


# in a high tile the ball hangs over a pool, and the pool reaches up
URCHIN = ('<i class="floor"><i class="oil small"><i class="under"></i>' + spikes(7, lambda x: exp(-(x * 1.5) ** 2)).replace("spike", "reach") + "</i></i>"
          '<i class="oil small far"><i class="stream"></i><i class="core"></i></i>' + ball())
parts["sheet"] = tile("sheet", "well-room", f'<i class="run shaft"></i><i class="bowl">{URCHIN}</i>\n  ' + key("wide", el="opener"),
    '\n<dialog data-el="sheet" class="flood of-sheet"><i class="oil deep"><i class="tide"></i><i class="crest"></i></i>'
    '<div class="flood-top"><h2 data-el="heading" class="title"></h2><button data-el="close" class="stone"></button></div>'
    '<div data-el="body" class="flood-body"><p data-el="text" class="say"></p><label data-el="label" class="small-word"></label><input data-el="field" class="entry"><button data-el="next" class="stone main"></button></div></dialog>')


def stands(css):
    """How the oil stands up out of its own pool: a sound as a row of spikes, a motion as domes that run away."""
    if css == "sound":
        return "".join(body("tooth", i=i, h=round(.3 + .7 * abs(sin(i * .62) * cos(i * .2)), 2)) for i in range(17))
    return "".join(body("dome", i=i, h=round(1 - .11 * i, 2)) for i in range(7))


parts["disclosure"] = tile("disclosure", "lids", "\n  ".join(
    f'<details data-el="disclosure" class="lid"><summary data-el="summary" class="lid-top"><i class="oil"><i class="spill"></i></i><i class="oil small stands">{stands(c)}</i>{GLYPH.format("")}</summary><div data-el="body" class="inside"></div></details>' for c in ("sound", "motion")))

parts["pager"] = tile("pager", "route", '<div data-el="pager" class="pages"><i class="chain">' + "".join(body("stop", n=i) for i in range(5)) + '<i class="oil"><i class="pool lead"></i><i class="pool trail"></i></i></i>'
    + '<output data-el="output" class="figure"></output>' + f'<button data-el="step" class="key">{POOL}{GLYPH.format(" left")}</button><button data-el="step" class="key">{POOL}{GLYPH.format(" right")}</button></div>')

parts["field"] = tile("field", "log", '<div data-el="field" class="entry-of"><label data-el="label" class="small-word"></label><div class="basin"><input data-el="input" class="number"><i class="oil"><i class="film"></i><i class="lift"></i>'
    + spikes(11, lambda x: .55 + .45 * abs(cos(x * 7))) + '</i></div><div class="notes"><p data-el="hint" class="hint"></p><p data-el="error" class="hint wrong"></p></div></div>')

parts["card"] = tile("card", "still", '<article data-el="card" class="lake"><i class="oil"><i class="level"></i><i class="foot"></i><i class="jet"></i><i class="falling"></i></i>'
    '<h3 data-el="title" class="title"></h3><p data-el="text" class="say"></p><p data-el="meta" class="depth"></p></article>')

parts["row"] = tile("row", "steps", '<ul data-el="list" class="list">' + '<li data-el="row" class="step"><i class="oil"><i class="full"></i><i class="drip"></i><i class="drip second"></i><i class="drip third"></i></i><span data-el="name" class="what"></span><span data-el="meta" class="when"></span></li>' * 3 + "</ul>")

parts["toast"] = tile("toast", "source", '<i class="run shaft"></i>\n  <button data-el="opener" class="key great"><i class="oil deep"><i class="stream"></i><i class="full"></i><i class="swell"></i><i class="up"></i><i class="down"></i></i></button>',
    '\n<div data-el="toast"><div data-el="note" class="note of-toast"><i class="oil"><i class="cord"></i><i class="full"></i></i><span data-el="text" class="said"></span><button data-el="action" class="stone"></button><button data-el="close" class="stone cross"></button></div></div>')

if __name__ == "__main__":
    for name, html in parts.items():
        (OUT / f"{name}.html").write_text(html, "utf-8")
    print(sum(len(h) for h in parts.values()), "bytes")
