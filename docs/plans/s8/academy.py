#!/usr/bin/env python3
"""The markup of the look `academy`: python3 docs/plans/s8/academy.py <clone of learning>

The contour drawings come from the app: the object reliefs from design/outlines/<id>.json, the hills from the tile patch of a course home.
Each path has --d, its distance from the core (0 to 1), as kit/viz.py writes it: components.css moves the lines away from the core.
"""
import json
import re
import sys
from pathlib import Path

APP, OUT = Path(sys.argv[1]), Path(__file__).resolve().parents[3] / "ui" / "fronts" / "academy" / "markup"
LIBRARY = {o["id"]: o for o in json.loads((APP / "design/outlines/outlines.json").read_text("utf-8"))["outlines"]}


def simple(points, far):
    """Douglas and Peucker."""
    if len(points) < 3:
        return points
    (x0, y0), (x1, y1) = points[0], points[-1]
    dx, dy = x1 - x0, y1 - y0
    long = (dx * dx + dy * dy) ** .5
    off = [abs((x - x0) * dy - (y - y0) * dx) / long if long > 1e-6 else ((x - x0) ** 2 + (y - y0) ** 2) ** .5 for x, y in points[1:-1]]
    most = max(off)
    if most < far:
        return [points[0], points[-1]]
    at = off.index(most) + 1
    return simple(points[:at + 1], far)[:-1] + simple(points[at:], far)


def path(points, closed=True):
    r = [(round(x), round(y)) for x, y in points]
    steps = " ".join("%d %d" % (b - a[0], c - a[1]) for a, (b, c) in zip(r, r[1:]))
    return ("M%d %dl%s" % (*r[0], steps)).replace(" -", "-") + ("z" if closed else "")


def relief(name, levels=(-2, -1, 0, 2, 4, 6), size=220, far=.6, least=5):
    d = json.loads((APP / f"design/outlines/{name}.json").read_text("utf-8"))
    k, found = size / max(d["width"], d["height"]), {}
    for line in d["lines"]:
        if line["lv"] in levels:
            p, half = [(x * k, y * k) for x, y in line["pts"]], len(line["pts"]) // 2
            p = simple(p[:half + 1], far)[:-1] + simple(p[half:] + [p[0]], far)[:-1] if line["closed"] else simple(p, far)
            if len(p) >= least:
                found.setdefault(line["lv"], []).append(path(p, line["closed"]))
    w, h, top = round(d["width"] * k), round(d["height"] * k), max(found)
    lines = "".join(f'<path{" class=\"halo\"" if lv < 0 else ""} style="--d:{(top - lv) / (top + 2):.2f}" d="{"".join(p)}"/>' for lv, p in sorted(found.items()))
    m = round(size * .05)
    o = LIBRARY[name]
    return f'<!-- {o["depicts"]}. {o["credit"]}; changed: drawn as contour lines --><svg class="relief" viewBox="{-m} {-m} {w + 2 * m} {h + 2 * m}" aria-hidden="true">{lines}</svg>'


def hills():
    """Five rises of the course Greece, on a ridge; a unit that is not written yet is a dashed ring, as on a tile of the app."""
    page = (APP / "kit/academy/greece/home.html").read_text("utf-8")
    rises = re.findall(r'<g class="ct-rise[^>]*data-rings="(\d)" data-at="(\d+) (\d+)" data-box="(\d+) (\d+) (\d+) (\d+)"[^>]*>(.*?)</g>', page.split("topo-patch", 1)[1])
    pick = [r for r in rises if r[0] in "3456"][:5]
    out, x, last = "", 0, len(pick) - 1
    for i, (_, ax, ay, x0, y0, x1, y1, inner) in enumerate(pick):
        ax, ay, x0, x1 = int(ax), int(ay), int(x0), int(x1)
        mid, high = 58 + i * 98, 105 + (-36 if i % 2 else 36)
        big = round(112 / max(x1 - x0, int(y1) - int(y0)), 2)
        lines = re.sub(r"<path d=", '<path style="--d:0" d=', inner)
        out += f'<g class="rise r{i + 1}" style="--o:{ax}px {ay}px" transform="translate({mid - big * (x0 + x1) / 2:.0f} {high - big * (int(y0) + int(y1)) / 2:.0f}) scale({big})">{lines}</g><circle class="plan p{i + 1}" cx="{mid}" cy="{high}" r="24"/>'
    return f'<svg class="patch" viewBox="0 0 508 210" aria-hidden="true">{out}</svg>'


def ridge(which):
    """The end of a section: a hill for each paragraph, on a ridge."""
    page = (APP / f"kit/academy/greece/r-{which}.html").read_text("utf-8")
    drawing = min((d.split("</svg>")[0] for d in page.split('viewBox="0 0 1200 170"')[1:] if d.split("</svg>")[0].count('" style="--o') >= 3), key=len)
    out = "".join(f'<g style="--o:{o}">{inner.replace("<path d=", '<path style="--d:0" d=')}</g>' for o, inner in re.findall(r'<g [^>]*--o:([^";]+)[^>]*>(.*?)</g>', drawing, re.S))
    return f'<svg class="ridge" viewBox="0 0 1200 170" aria-hidden="true">{out}</svg>'


def nested(shapes, d):
    return "".join(f'<path{" class=\"halo\"" if i < 2 else ""} style="--d:{1 - i / (len(shapes) - 1):.2f}" d="{s}"/>' for i, s in enumerate(shapes)) if d else ""


def play():
    """The sign of the round button, drawn as the app draws an object: the outline, the levels in it, two fainter ones round it."""
    def tri(off):  # a triangle round 60 60 whose sides lie `off` inside the outline; outside it the corners are round
        a, b = 42 - off * 1.0, off
        r = max(0, -b)
        p = [(38 + max(b, 0), 24 + max(b, 0) * 1.75), (38 + max(b, 0), 96 - max(b, 0) * 1.75), (100 - max(b, 0) * 2, 60)]
        if not r:
            return "M%.1f %.1fL%.1f %.1fL%.1f %.1fz" % (*p[0], *p[1], *p[2])
        n = [(-1, 0), (.5, .866), (.5, -.866)]  # the outer normal of each side: left, lower, upper
        q = [(p[0], n[2], n[0]), (p[1], n[0], n[1]), (p[2], n[1], n[2])]
        s = ""
        for i, (c, u, v) in enumerate(q):
            s += ("L" if i else "M") + "%.1f %.1fA%d %d 0 0 0 %.1f %.1f" % (c[0] + u[0] * r, c[1] + u[1] * r, r, r, c[0] + v[0] * r, c[1] + v[1] * r)
        return s + "z"

    def bars(off):
        r, s = max(0, -off), ""
        for x in (31, 71):
            x0, y0, w, h = x + off, 26 + off, 20 - 2 * off, 68 - 2 * off
            s += f"M{x0 + r} {y0}h{w - 2 * r}" + (f"a{r} {r} 0 0 1 {r} {r}" if r else "") + f"v{h - 2 * r}" + (f"a{r} {r} 0 0 1-{r} {r}" if r else "") + f"h-{w - 2 * r}" + (f"a{r} {r} 0 0 1-{r}-{r}" if r else "") + f"v-{h - 2 * r}" + (f"a{r} {r} 0 0 1 {r}-{r}" if r else "") + "z"
        return s
    return f'<svg class="relief sign" viewBox="16 8 96 104" aria-hidden="true"><g class="go-on">{nested([tri(o) for o in (-9, -5, 0, 5, 10, 14)], 1)}</g><g class="hold">{nested([bars(o) for o in (-9, -5, 0, 3, 6, 9)], 1)}</g></svg>'


def small(name, tone):
    return relief(name, levels=(-1, 0, 3), size=110, far=.5).replace('class="relief"', f'class="relief {tone}"')


CHEV = '<i class="chev"></i>'
PARTS = {
    "button": f'''<div class="tile acts red">
  <button data-el="button" class="fill go"><i class="arrow"></i></button>
  <button data-el="button" class="line gold"></button>
  <button data-el="button" class="line"></button>
  <button data-el="button" class="object teal">{play()}</button>
</div>''',
    "choice": f'''<div class="tile blue">
  <div data-el="choice" class="tree">
    <i class="root"></i>
    <svg class="wires" viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true"><path d="M60 0V20H20V40M60 0V40M60 0V20H100V40"/><path class="on w1" pathLength="1" d="M60 0V20H20V40"/><path class="on w2" pathLength="1" d="M60 0V40"/><path class="on w3" pathLength="1" d="M60 0V20H100V40"/></svg>
    <button data-el="item" class="leaf a orange"></button><button data-el="item" class="leaf b orange"></button><button data-el="item" class="leaf c orange"></button>
  </div>
  <div data-el="choice" class="cells"><button data-el="item" class="cell teal"></button><button data-el="item" class="cell teal"></button><button data-el="item" class="cell teal"></button></div>
</div>''',
    "switch": '''<div class="tile ranges purple">
  <button data-el="switch" class="range-of teal"><i class="span"></i></button>
  <button data-el="switch" class="range-of blue"><i class="span"></i></button>
  <button data-el="switch" class="range-of purple"><i class="span"></i></button>
</div>''',
    "slider": '''<div class="tile teal">
  <div data-el="slider" class="heat">
    <label data-el="label" class="eye"></label><output data-el="output" class="stat"></output>
    <i class="matrix"><i></i><i></i><i></i><i></i></i>
    <input data-el="input" class="range">
  </div>
</div>''',
    "tabs": f'''<div class="tile page">
  <div data-el="tabs" class="nav"><button data-el="tab" class="tab red"></button><button data-el="tab" class="tab gold"></button><button data-el="tab" class="tab blue"></button></div>
  <div data-el="panel" class="view red"><h3 data-el="title" class="h"></h3><p data-el="text" class="lede"></p>{relief("sun")}</div>
  <div data-el="panel" class="view gold"><h3 data-el="title" class="h"></h3><p data-el="text" class="lede"></p>{relief("temple", least=3)}</div>
  <div data-el="panel" class="view blue"><h3 data-el="title" class="h"></h3><p data-el="text" class="lede"></p>{relief("trireme")}</div>
</div>''',
    "sheet": f'''<div class="tile page leaf-of gold">
  {relief("owl", levels=(-2, 0, 2, 4, 6))}
  <i class="shelf">{small("amphora", "orange")}{small("torch", "red")}{small("winged-sandal", "teal")}{small("scales", "purple")}{small("greek-helmet", "blue")}{small("coins", "gold")}</i>
  <button data-el="opener" class="stepbar"><i class="menu"></i></button>
</div>
<dialog data-el="sheet" class="drawer red">
  <div class="top"><h2 data-el="heading" class="brand"></h2><button data-el="close" class="line"></button></div>
  <div data-el="body" class="body"><p data-el="text" class="lede"></p><label data-el="label" class="eye"></label><input data-el="field" class="box"><button data-el="next" class="fill"><i class="arrow"></i></button></div>
  <i class="foot">{relief("greek-helmet")}</i>
</dialog>''',
    "disclosure": f'''<div class="tile page bands">
  <details data-el="disclosure" class="fold red"><summary data-el="summary" class="band">{CHEV}</summary><div data-el="body" class="read"></div>{ridge("1.1")}</details>
  <details data-el="disclosure" class="fold purple"><summary data-el="summary" class="band">{CHEV}</summary><div data-el="body" class="read"></div>{ridge("1.3")}</details>
</div>''',
    "pager": f'''<div class="tile gold">
  <div data-el="pager" class="units">{hills()}<output data-el="output" class="stat"></output><i class="meter"></i>
  <button data-el="step" class="line back"><i class="chev"></i></button><button data-el="step" class="line on"><i class="chev"></i></button></div>
</div>''',
    "field": '''<div class="tile gold">
  <div data-el="field" class="record">
    <label data-el="label" class="name-bar"></label>
    <i class="in"><input data-el="input" class="box big"><i class="axis"></i><i class="month"><i></i></i></i>
    <p data-el="hint" class="note"></p>
    <p data-el="error" class="note wrong"></p>
  </div>
</div>''',
    "card": f'''<div class="tile course purple"><article data-el="card" class="card"><p data-el="meta" class="chip"></p><h3 data-el="title" class="h"></h3><p data-el="text" class="lede"></p></article>{relief("lyre")}</div>''',
    "row": '''<div class="tile red">
  <ul data-el="list" class="flow"><li data-el="row" class="orange"><span data-el="name"></span><span data-el="meta"></span></li><li data-el="row" class="red"><span data-el="name"></span><span data-el="meta"></span></li><li data-el="row" class="teal"><span data-el="name"></span><span data-el="meta"></span></li></ul>
</div>''',
    "toast": f'''<div class="tile states teal">
  <button data-el="opener" class="state"></button>
  <i class="then"></i>
  <i class="end">{relief("scroll")}</i>
</div>
<div data-el="toast">
  <div data-el="note" class="toast teal"><span data-el="text" class="said"></span><button data-el="action" class="line"></button><button data-el="close" class="line shut"><i class="cross"></i></button></div>
</div>''',
}
for name, text in PARTS.items():
    (OUT / f"{name}.html").write_text(text + "\n", "utf-8")
print(sum(len(t) for t in PARTS.values()), "bytes of markup")
