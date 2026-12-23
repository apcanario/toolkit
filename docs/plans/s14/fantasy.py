#!/usr/bin/env python3
"""Draws the markup of ui/concepts/fantasy: the dragon, piece by piece. Change a drawing here, not in the markup.

    python3 docs/plans/s14/fantasy.py        writes ui/concepts/fantasy/markup/*.html

Classes are the paints of components.css: h hide, hd its shade, hl its light; g, gd, gl gold; n, nd horn; f fire, e ember; m mouth, w wing, wl; k dark.
"""
import math
from pathlib import Path

OUT = Path(__file__).resolve().parents[3] / "ui/concepts/fantasy/markup"
f = lambda v: f"{v:.1f}".rstrip("0").rstrip(".") if "." in f"{v:.1f}" else f"{v:.1f}"
pt = lambda p: f"{f(p[0])} {f(p[1])}"
P = lambda cls, d: f'<path class="{cls}" d="{d}"/>'
C = lambda cls, x, y, r: f'<circle class="{cls}" cx="{f(x)}" cy="{f(y)}" r="{f(r)}"/>'
E = lambda cls, x, y, a, b, turn=0: f'<ellipse class="{cls}" cx="{f(x)}" cy="{f(y)}" rx="{f(a)}" ry="{f(b)}"' + (f' transform="rotate({turn} {f(x)} {f(y)})"' if turn else "") + "/>"
G = lambda cls, *inner: f'<g class="{cls}">{"".join(inner)}</g>'


def svg(cls, w, h, *inner, fit="xMidYMid meet", x=0, y=0):
    return f'<svg class="{cls}" viewBox="{f(x)} {f(y)} {f(w)} {f(h)}" preserveAspectRatio="{fit}" aria-hidden="true">{"".join(inner)}</svg>'


def curve(points, n=14):
    """A smooth line through the points (Catmull-Rom), as many small steps."""
    p = [points[0], *points, points[-1]]
    out = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1:i + 3]
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)))
    return out + [points[-1]]


def normals(line):
    out = []
    for i in range(len(line)):
        a, b = line[max(0, i - 1)], line[min(len(line) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        s = math.hypot(dx, dy) or 1
        out.append((dy / s, -dx / s))
    return out


def body(points, wide, narrow, spines=0, side=1, high=1.0, tip="", marks=True, belly=True, first=.06, last=.94):
    """A length of dragon along a line: it goes from `wide` to `narrow`, with spines on its back and gold on its belly."""
    line = curve(points)
    nrm, n = normals(line), len(line) - 1
    w = [wide + (narrow - wide) * (i / n) ** 1.15 for i in range(n + 1)]
    off = lambda i, k: (line[i][0] + nrm[i][0] * w[i] / 2 * k * side, line[i][1] + nrm[i][1] * w[i] / 2 * k * side)
    poly = lambda a, b: "M" + "L".join(pt(p) for p in [off(i, a) for i in range(0, n + 1, 2)] + [off(n, a)] + [off(n, b)] + [off(i, b) for i in range(n, -1, -2)] + [off(0, b)]) + "Z"
    out = []
    if spines:
        for s in range(spines):
            i = round((first + (last - first) * s / max(1, spines - 1)) * n)
            h, half = (w[i] * .62 + 3) * high, max(1, round(n / spines * .34))
            a, b = off(max(0, i - half), .8), off(min(n, i + half), .8)
            top = (line[i][0] + nrm[i][0] * side * (w[i] / 2 + h) - (b[0] - a[0]) * .35, line[i][1] + nrm[i][1] * side * (w[i] / 2 + h) - (b[1] - a[1]) * .35)
            mid = ((b[0] + top[0]) / 2 - nrm[i][0] * side * h * .16, (b[1] + top[1]) / 2 - nrm[i][1] * side * h * .16)
            out.append(P("n", f"M{pt(a)}L{pt(top)}Q{pt(mid)} {pt(b)}Z"))
    if tip:
        i = n
        dx, dy = nrm[i][1] * -1, nrm[i][0]
        t = tip
        at = lambda along, across: (line[i][0] + dx * along * t + nrm[i][0] * across * t, line[i][1] + dy * along * t + nrm[i][1] * across * t)
        out.append(P("f", f"M{pt(at(-.2, 0))}Q{pt(at(.1, 1.1))} {pt(at(-.5, 1.3))}Q{pt(at(1.3, 1.2))} {pt(at(2.3, 0))}Q{pt(at(1.3, -1.2))} {pt(at(-.5, -1.3))}Q{pt(at(.1, -1.1))} {pt(at(-.2, 0))}Z"))
    out.append(P("h", poly(1, -1)))
    if belly:
        out.append(P("g", poly(-.42, -1)))
        cuts = "".join(f"M{pt(off(i, -.42))}L{pt(off(i, -1))}" for i in range(3, n, max(3, round(n / 26))))
        out.append(P("cut", cuts))
    out.append(P("hl", poly(1, .78)))
    if marks:
        u = ""
        for k, i in enumerate(range(4, n - 2, max(3, round(n / 22)))):
            c, r = off(i, .42 if k % 2 else .02), w[i] * .11
            u += f"M{pt((c[0] - r, c[1] - r * .4))}q{f(r)} {f(r * 1.7)} {f(2 * r)} 0"
        out.append(P("u", u))
    return "".join(out)


def scales(x0, y0, x1, y1, s, inside=lambda x, y: True, cls="u"):
    """Rows of scale marks: each one is a small bow, every second row half a step on."""
    d, row, y = "", 0, y0
    while y < y1:
        x = x0 + (s / 2 if row % 2 else 0)
        while x < x1:
            if inside(x + s / 2, y):
                d += f"M{f(x)} {f(y)}q{f(s / 2)} {f(s * .62)} {f(s)} 0"
            x += s
        y += s * .62
        row += 1
    return P(cls, d)


def claw(x, y, long, wide, turn=0, cls="claw"):
    """One claw: from its root at (x, y) down to a point that bends."""
    d = f"M{f(-wide / 2)} 0C{f(-wide * .55)} {f(long * .5)} {f(-wide * .1)} {f(long * .85)} {f(wide * .3)} {f(long)}C{f(wide * .35)} {f(long * .6)} {f(wide * .75)} {f(long * .4)} {f(wide / 2)} 0Z"
    s = f"M{f(wide * .3)} {f(long)}C{f(wide * .35)} {f(long * .6)} {f(wide * .75)} {f(long * .4)} {f(wide / 2)} 0L{f(wide * .16)} 0C{f(wide * .3)} {f(long * .45)} {f(wide * .16)} {f(long * .7)} {f(wide * .3)} {f(long)}Z"
    return f'<g class="{cls}" transform="translate({f(x)} {f(y)}) rotate({turn})">{P("n", d)}{P("nd", s)}</g>'


def flame(cls, w, h):
    """A flame that stands on the middle of its foot at (0, 0)."""
    one = lambda c, k: P(c, f"M0 0C{f(-w * .62 * k)} {f(-h * .02)} {f(-w * .6 * k)} {f(-h * .42 * k)} {f(-w * .2 * k)} {f(-h * .6 * k)}C{f(-w * .22 * k)} {f(-h * .42 * k)} {f(-w * .06 * k)} {f(-h * .44 * k)} {f(-w * .02 * k)} {f(-h * k)}C{f(w * .34 * k)} {f(-h * .74 * k)} {f(w * .3 * k)} {f(-h * .5 * k)} {f(w * .36 * k)} {f(-h * .56 * k)}C{f(w * .66 * k)} {f(-h * .3 * k)} {f(w * .5 * k)} {f(-h * .01)} 0 0Z")
    return G(cls, one("f", 1), one("e", .58))


def eye(cls="eye"):
    """The eye of a switch, 84 by 48: a ball with a slit, a lid of hide that comes down, and a brow of horn."""
    almond = "M4 27C16 8 34 3 50 5C66 8 76 17 81 29C68 41 54 46 38 45C22 44 11 37 4 27Z"
    return svg(cls, 84, 52, P("socket", "M0 27C13 3 34 -2 52 1C70 4 80 15 84 30C70 45 55 51 37 50C19 48 7 40 0 27Z"),
               f'<g style="clip-path:path(\'{almond}\')">', '<rect class="ball" width="84" height="52"/>', C("iris", 44, 25, 19), C("iris2", 44, 25, 12), E("slit", 44, 25, 4, 20), E("glint", 37, 17, 4, 2.6, -24),
               G("lid", '<rect x="0" y="0" width="84" height="52"/>', P("u", "M20 14q6 8 12 0M36 10q6 8 12 0M52 14q6 8 12 0M28 25q6 8 12 0M44 25q6 8 12 0M12 25q6 8 12 0M60 26q6 8 12 0")), "</g>",
               P("shut", "M6 28C20 42 34 46 46 45C62 44 72 38 80 29M20 40l-4 6M34 45l-2 7M49 46l1 6M63 41l4 6"),
               P("brow", "M1 24C12 4 34 -5 54 -1C72 3 82 14 84 27C74 14 64 9 50 8C32 6 16 11 1 24Z"))


def write(name, *inner):
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"{name}.html").write_text("\n".join(inner) + "\n", "utf-8")


def mirror(*inner):
    return "".join(inner) + f'<g transform="scale(-1 1)">{"".join(inner)}</g>'


SPINE = lambda x, y, w, h, lean=.3: P("n", f"M{f(x - w / 2)} {f(y)}Q{f(x - w * .2)} {f(y - h * .5)} {f(x - w * lean)} {f(y - h)}Q{f(x + w * .34)} {f(y - h * .66)} {f(x + w / 2)} {f(y)}Z") + P("nd", f"M{f(x - w * lean)} {f(y - h)}Q{f(x + w * .34)} {f(y - h * .66)} {f(x + w / 2)} {f(y)}L{f(x + w * .14)} {f(y)}Q{f(x + w * .06)} {f(y - h * .6)} {f(x - w * lean)} {f(y - h)}Z")


# ---- Button: its flank. The big plate is gold, and the spines over it lie down when one strokes it
def button():
    back = svg("spines", 173, 40, *(SPINE(14 + i * 24.5, 41, 25, h, .34) for i, h in enumerate((22, 29, 35, 38, 35, 29, 22))), fit="none")
    fire = svg("fire", 60, 60, f'<g transform="translate(6 30) rotate(90)">{flame("flame", 46, 52)}</g>', P("hold", "M17 14h9v32h-9zM34 14h9v32h-9z"))
    write("button", '<div class="lair flank">', f'<button data-el="button" class="plate">{back}<i class="slab"></i></button>',
          '<button data-el="button" class="scale one"></button>', '<button data-el="button" class="scale two"></button>', f'<button data-el="button" class="throat">{fire}</button>', "</div>")


# ---- Choice: three eggs in a nest. The chosen one has a crack, and somebody looks out
def egg(k):
    shell = "M30 2C46 2 58 34 58 56C58 74 46 84 30 84C14 84 2 74 2 56C2 34 14 2 30 2Z"
    spots = [((16, 36, 4), (41, 22, 3), (45, 41, 4), (27, 24, 2.4), (24, 79, 2.6)), ((13, 46, 3), (46, 42, 4), (22, 20, 3), (40, 78, 3), (30, 44, 2.4)), ((18, 28, 3.4), (40, 20, 3), (47, 45, 3.4), (12, 48, 3), (30, 80, 3.4))][k]
    crack = "M4 34L13 40L19 31L28 41L36 31L43 40L50 32L56 37"
    top = "M4 34L13 40L19 31L28 41L36 31L43 40L50 32L56 37C52 18 42 2 30 2C18 2 8 18 4 34Z"
    return svg("egg", 60, 86, P("shell", shell), P("shade", "M58 56C58 74 46 84 30 84C20 84 12 80 7 73C30 80 48 70 52 32C56 40 58 48 58 56Z"), *(C("spot", *s) for s in spots),
               G("hatch", P("k", f"{top}"), E("iris", 30, 25, 11, 10), E("k", 30, 25, 2.6, 9), P("cap", "M8 25C13 10 21 2 30 2C39 2 48 12 52 26L46 18L40 25L31 14L22 23L15 17Z")), P("crack", crack))


def choice():
    straws = "".join(P("twig" if i % 3 else "twig2", f"M{f(-6 + i * 9.5)} {f(20 + (i * 7) % 11)}q{f(18 + (i * 5) % 12)} {f(-14 + (i * 11) % 9)} {f(44)} {f(-2 + (i * 5) % 13)}") for i in range(18))
    nest = svg("nest", 173, 40, P("nestbed", "M-2 10C30 22 140 22 175 10C170 32 140 40 86 40C32 40 4 32 -2 10Z"), straws, fit="none")
    write("choice", '<div class="lair brood">', '<div data-el="choice" class="eggs">', *(f'<button data-el="item" class="hatchling {n}">{egg(i)}</button>' for i, n in enumerate(("small", "middle", "large"))), nest, "</div>",
          '<div data-el="choice" class="trio">', *(['<button data-el="item" class="scale"></button>'] * 3), "</div>", "</div>")


def switch():
    skin = svg("skin", 173, 184, scales(-6, 6, 180, 190, 17), fit="xMidYMid slice")
    write("switch", f'<div class="lair face">{skin}', *(f'<button data-el="switch" class="look">{eye()}</button>' for _ in range(3)), "</div>")


# ---- Slider: it puts its neck out. The head is where the hand is
def head():
    skull = "M-4 36C10 33 20 22 38 18C46 9 60 9 68 19C80 24 93 24 104 28C114 25 122 32 120 42C119 48 112 50 104 50C90 51 76 53 62 55C44 62 20 60 -4 66Z"
    jaw = "M50 52C66 58 86 58 101 54C107 58 103 66 94 68C76 73 52 74 36 69C22 65 8 68 -4 72L-4 56Z"
    return svg("head", 172, 84, G("breath", f'<g transform="translate(108 52) rotate(90)">{flame("flame", 34, 60)}</g>'),
               P("w", "M22 34L-8 18L2 36L-16 42L0 52L-14 66L4 66L2 80L26 64Z"), P("wl", "M22 40L2 30L8 42L-4 46L8 54L-2 64L10 63L10 72L24 60Z"), P("n", "M40 20C30 4 12 -4 -12 -1C6 5 18 14 27 27Z"), P("nd", "M40 20C30 4 12 -4 -12 -1C10 1 24 10 33 24Z"), P("n", "M24 30C12 20 -4 18 -20 25C-4 27 6 33 14 40Z"),
               G("jaw", P("hd", jaw), P("g", "M-4 63C10 60 24 60 38 64C56 69 78 68 97 61C100 64 98 67 94 68C76 73 52 74 36 69C22 65 8 68 -4 72Z"), P("n", "M70 57l4 -8l4 8zM84 57l3.4 -7l3.6 6z")),
               P("h", skull), P("hl", "M-4 36C10 33 20 22 38 18C46 9 60 9 68 19C80 24 93 24 104 28C92 29 78 30 66 25C58 18 48 18 40 25C24 30 12 38 -4 42Z"), P("n", "M96 50l4 10l5 -10.500zM82 51.500l2.500 7l4 -7.500z"),
               E("ember eyeball", 58, 28, 8, 6.4, 12), E("k", 59, 28, 2, 6), P("hd", "M46 24C52 15 64 16 70 26C62 21 54 21 46 24Z"), E("k", 111, 36, 3, 2, -30), P("u", "M8 44q5 6 10 0M20 40q5 6 10 0M32 38q5 6 10 0M14 52q5 6 10 0M28 50q5 6 10 0M42 46q5 6 10 0M74 36q5 6 10 0M86 38q5 6 10 0"), x=-20, y=-4)


def slider():
    land = svg("land", 541, 60, P("far", "M0 60V26C60 6 120 8 190 24C270 42 330 8 400 6C460 4 510 20 541 30V60Z"), P("earth", "M0 60V48C120 40 300 52 541 44V60Z"), fit="none")
    write("slider", '<div class="lair field-of">', land, '<div data-el="slider" class="reach">', '<label data-el="label" class="small"></label><output data-el="output" class="big"></output>',
          '<i class="neck"><i class="ridge"></i></i>', head(), '<input data-el="input" class="pull">', "</div></div>")


# ---- Tabs: a foot with three toes. The one that is chosen puts its claw out
def tabs():
    day = svg("scene", 200, 130, C("orb", 104, 66, 44), body([(214, 118), (170, 96), (150, 50), (104, 14), (58, 34), (52, 78), (84, 98)], 26, 5, 13, side=-1, tip=7))
    week = svg("scene", 200, 130, C("orb", 164, 28, 15), body([(214, 122), (176, 112), (136, 78), (96, 66), (54, 74), (26, 52), (30, 24)], 30, 6, 7, side=-1, high=1.7, tip=8, first=.12, last=.86))
    ring = [(104 + 52 * math.cos(a), 66 + 50 * math.sin(a)) for a in [math.radians(60 + 24.2 * i) for i in range(15)]]
    year = svg("scene", 200, 130, C("orb", 104, 66, 26), body(ring, 26, 6, 12, side=1, tip=7))
    toe = lambda: f'<button data-el="tab" class="toe">{svg("nail", 30, 40, claw(15, 40, 38, 17, 180, "claw"))}</button>'
    write("tabs", '<div class="lair paw">', svg("hills", 541, 90, P("far", "M0 90V44C70 12 150 26 230 44C330 66 420 8 541 26V90Z"), fit="none"), *(f'<div data-el="panel" class="vista">{s}<h3 data-el="title" class="title"></h3><p data-el="text" class="say"></p></div>' for s in (day, week, year)),
          f'<div data-el="tabs" class="toes">{toe() * 3}</div>', "</div>")


# ---- Sheet: it looks at you. The sheet is its wing
def face():
    horn = P("n", "M20 -58C34 -84 62 -92 66 -128C84 -96 76 -62 46 -42Z") + P("nd", "M66 -128C84 -96 76 -62 46 -42L36 -50C62 -70 70 -92 66 -128Z")
    frill = P("w", "M48 -34L92 -48L74 -24L98 -14L72 -4L84 18L52 14Z") + P("wl", "M48 -30L84 -42L68 -23L88 -13L66 -7L74 10L52 8Z")
    skull = "M0 -66C18 -68 34 -58 46 -44C62 -30 62 -6 50 12C42 24 38 34 42 48C48 66 36 84 0 86Z"
    half = P("h", skull) + P("hl", "M0 -66C18 -68 34 -58 46 -44C54 -37 58 -28 58 -20C48 -36 30 -44 16 -34C10 -28 8 -10 10 10C6 14 2 14 0 14Z")
    looks = (G("lids", P("k", "M12 -8C20 -24 38 -30 52 -24C48 -8 32 2 12 -8Z"), P("ember", "M16 -9C23 -21 38 -26 48 -22C44 -9 31 -2 16 -9Z"), E("k", 33, -14, 2.8, 9, 14), G("lid", P("hd", "M11 -7C19 -26 39 -32 54 -25C49 -6 32 4 11 -7Z"))),
             P("crease", "M12 -7C27 3 45 -5 52 -23"), P("hd", "M8 -12C16 -34 40 -38 58 -26C42 -32 24 -26 8 -12Z"))
    snout = E("k", 17, 52, 6, 4, -28) + P("hl", "M8 46C14 38 26 40 30 48C24 44 16 43 8 46Z") + P("mouthline", "M0 74C16 74 30 70 40 60") + P("n", "M26 68l4 12l5 -15z")
    ridge = "".join(P("g", f"M0 {f(y - r)}L{f(r * .9)} {f(y)}L0 {f(y + r)}L{f(-r * .9)} {f(y)}Z") for y, r in ((-46, 11), (-24, 10), (-4, 9), (14, 8), (30, 7)))
    return mirror(horn, frill) + mirror(half, *looks, snout) + P("u", "M-34 26q5 7 10 0M24 26q5 7 10 0M-22 16q5 7 10 0M12 16q5 7 10 0M-30 -50q5 7 10 0M20 -50q5 7 10 0M-18 -56q5 7 10 0M8 -56q5 7 10 0") + ridge


def sheet():
    wing = P("w", "M18 330C40 250 60 190 84 92C92 60 108 30 128 6C130 60 134 90 131 120C150 160 146 190 131 214C140 250 134 280 100 330Z")
    wing = P("w", "M20 250C46 200 60 150 70 92L122 20C124 64 128 92 131 128C118 134 112 150 114 172C100 176 92 190 92 214C74 220 62 240 60 268Z")
    bones = P("bone", "M22 258C48 200 62 150 71 92L122 18M71 92C92 104 116 112 131 128M71 92C88 122 104 146 114 172M71 92C80 130 90 170 92 214M71 92C68 150 62 210 58 268") + claw(71, 94, 26, 11, 196)
    scene = svg("beast", 262, 480, C("orb", 0, 118, 62), mirror(wing, bones), f'<g transform="translate(0 344) scale(1.12)">{P("h", "M-46 0C-60 60 -70 120 -90 160H90C70 120 60 60 46 0Z")}{scales(-70, 40, 60, 150, 20, lambda x, y: abs(x) < 44 + y * .2)}</g>',
                f'<g transform="translate(0 326) scale(1.12)">{face()}</g>', fit="xMidYMax slice", x=-131)
    grip = svg("grip", 262, 44, *(E("h", x, 12, 13, 15) + P("hl", f"M{f(x - 10)} 8q10 -13 20 0q-10 -6 -20 0z") + claw(x - 1, 14, 26, 14, 0) for x in (30, 56, 82, 180, 206, 232)), fit="none")
    grip = '<i class="grip left">' + (half := svg("hand", 80, 44, *(E("h", x, 14, 14, 16) + P("hl", f"M{f(x - 10)} 9q10 -13 20 0q-10 -6 -20 0z") + claw(x - 1, 16, 26, 14, 0) for x in (15, 40, 65)))) + f'</i><i class="grip right">{half}</i>'
    top = svg("arm", 390, 96, P("w", "M0 97V50C40 24 74 24 104 40C130 20 170 14 206 34C240 14 292 14 322 40C346 26 372 30 390 46V97Z"), *(P("wl", d) for d in ("M12 92C24 62 52 44 92 40C60 34 30 38 6 54L4 92Z", "M30 92C70 62 128 40 192 36C168 24 136 28 112 44C76 56 44 74 24 92Z", "M60 93C130 70 230 48 308 42C282 24 244 26 214 40C150 52 92 74 50 93Z", "M110 94C200 84 310 70 390 62V50C372 38 348 36 330 46C240 56 150 78 92 94Z")),
              P("bone", "M4 95C24 70 62 52 104 40M10 95C60 74 140 46 206 34M20 95C110 76 250 50 322 40"), claw(104, 44, 36, 14, 192), claw(206, 38, 36, 14, 184), claw(322, 44, 36, 14, 172), fit="none")
    write("sheet", f'<div class="lair watch">{scene}<button data-el="opener" class="plate bar"><i class="slab"></i>{grip}</button></div>',
          f'<dialog data-el="sheet" class="wing">{top}<h2 data-el="heading" class="title"></h2><button data-el="close" class="scale shut"></button>',
          '<div data-el="body" class="under"><p data-el="text" class="say"></p><label data-el="label"></label><input data-el="field" class="carve"><button data-el="next" class="scale"></button></div></dialog>')


# ---- Disclosure: jaws
def disclosure():
    fang = svg("fang", 24, 30, claw(11, 3, 25, 15))
    one = f'<details data-el="disclosure" class="jaw"><summary data-el="summary" class="lip">{fang}<i class="nose"></i></summary><div data-el="body" class="maw"></div></details>'
    write("disclosure", f'<div class="lair jaws">{one}', f"{one}</div>")


# ---- Pager: its back has five spines, and a bird that is not afraid
def pager():
    at = [(20, 76), (53, 58), (86.5, 52), (120, 58), (153, 76)]
    hump = "M-4 190V104C20 78 54 66 86.500 66C120 66 152 78 177 104V190Z"
    back = svg("hump", 173, 184, P("far", "M0 120V84C30 70 60 86 100 78C130 72 150 60 173 66V120Z"), *(G(f"s{i + 1}", SPINE(x, y + 22, 27, 36, .1)) for i, (x, y) in enumerate(at)), P("h", hump), P("hl", "M-4 104C20 78 54 66 86.500 66C120 66 152 78 177 104V113C152 86 120 74 86.500 74C54 74 20 86 -4 113Z"),
               scales(-6, 92, 178, 184, 17, lambda x, y: y > 84 + abs(x - 86) ** 2 / 230), fit="none")
    bird = svg("bird", 34, 30, P("fire", "M3 15C6 6 14 4 19 8C22 3 29 4 30 9L34 11L30 13C29 21 23 25 16 25C10 25 6 22 4 19L-2 21Z"), P("ember", "M8 17C12 12 19 13 21 18C18 22 11 22 8 17Z"), C("k", 26, 9, 1.5), P("legs", "M15 25v5M19 25v5"))
    step = lambda s: f'<button data-el="step" class="talon {s}">{svg("hook", 48, 34, P("n", "M46 4C28 0 10 6 2 20C16 14 24 18 30 30C40 30 48 20 46 4Z"), P("nd", "M2 20C16 14 24 18 30 30C40 30 48 20 46 4C42 14 32 18 22 14C14 12 7 15 2 20Z"))}</button>'
    write("pager", '<div class="lair ridgeway"><i class="moon"></i>', f'<div data-el="pager" class="count">{back}{bird}{step("back")}<output data-el="output" class="title"></output>{step("on")}</div>', "</div>")


# ---- Field: its breast. Two hands hold the stone that one writes on
def field():
    hand = lambda s: svg(f"holder {s}", 44, 92, P("h", "M-4 10C10 2 24 6 26 20C34 22 34 40 26 44C34 48 32 66 24 68C22 84 8 90 -4 84Z"), P("hl", "M-4 10C10 2 24 6 26 20C20 12 8 12 -4 18Z"), *(claw(17, y, 27, 14, -90) for y in (22, 45, 68)), P("u", "M0 30q5 7 10 0M8 42q5 7 10 0M0 54q5 7 10 0M6 66q5 7 10 0"))
    crack = svg("split", 150, 80, P("break", "M34 0L40 13L32 22L38 34M32 22L22 27M118 80L112 66L121 57L114 46M121 57L131 53M96 0L93 8L99 13"), fit="none")
    write("field", '<div class="lair breast"><div data-el="field" class="ask"><label data-el="label" class="small"></label>', f'<input data-el="input" class="stone">{crack}{hand("left")}{hand("right")}', '<p data-el="hint" class="small hint"></p><p data-el="error" class="small wrong"></p></div></div>')


# ---- Card: far away on the lake one sees all of it
def card():
    drops = "".join(f"M{x} {y}l-3 9" for x, y in ((14, 8), (40, 20), (66, 4), (150, 16), (176, 6), (204, 22), (232, 8), (250, 30), (120, 26), (92, 14)))
    lake = svg("lake", 262, 110, C("orb", 200, 26, 18), P("far", "M0 62C40 34 80 40 120 56C160 40 210 44 262 54V80H0Z"), P("rain", drops),
               P("water", "M0 66C40 60 80 72 130 66C180 60 220 70 262 64V110H0Z"), P("waterlit", "M150 74h70M176 82h54M20 98h52M96 104h40M200 100h44"),
               '<g transform="translate(46 11) scale(.86)">' +
               body([(52, 84), (56, 58), (72, 48), (88, 62), (92, 84)], 13, 14, 4, belly=False, marks=False, first=.3, last=.8) + body([(104, 84), (110, 66), (124, 58), (138, 68), (144, 84)], 13, 11, 4, belly=False, marks=False, first=.3, last=.8) + body([(158, 84), (162, 72), (172, 66), (182, 72), (190, 62)], 9, 3, 3, belly=False, marks=False, tip=4) +
               f'<g transform="translate(58 66) scale(-1 1)">{body([(18, 22), (20, 2), (26, -18), (38, -26)], 13, 9, 5, side=1, belly=True, marks=False)}<g transform="translate(30 -40) scale(.29)">{P("n", "M40 20C30 4 12 -4 -12 -1C6 5 18 14 27 27Z")}{P("h", "M10 40C16 30 26 20 38 18C46 9 60 9 68 19C80 24 93 24 104 28C114 25 122 32 120 42C119 60 100 66 80 64C60 66 40 70 14 72Z")}{E("ember", 60, 30, 8, 7)}</g></g>' + "</g>",
               P("water", "M40 80C70 74 90 84 130 79C160 76 180 82 200 79L196 90H44Z"), P("waterlit", "M44 82h54M106 83h44M160 82h34"), fit="xMidYMax slice")
    write("card", '<div class="lair shore"><article data-el="card" class="tale"><h3 data-el="title" class="title"></h3><p data-el="text" class="say"></p><p data-el="meta" class="small tag"></p></article>', lake, "</div>")


def row():
    grip = svg("nails", 26, 60, *(claw(0, y, 24, 13, -90) for y in (12, 30, 48)))
    one = f'<li data-el="row" class="shingle"><span data-el="name" class="deed"></span><span data-el="meta" class="small"></span>{grip}</li>'
    write("row", '<div class="lair roof">', f'<ul data-el="list" class="shingles">{one * 3}</ul>', "</div>")


# ---- Toast: its nose. What is saved goes up in smoke, and the smoke has the words
def toast():
    puff = lambda x, y, r: C("puff", x, y, r) + P("curl", f"M{f(x - r * .5)} {f(y)}a{f(r * .5)} {f(r * .5)} 0 1 1 {f(r * .8)} {f(r * .3)}")
    smoke = G("smoke", G("low", puff(52, 66, 9), puff(121, 66, 9)), G("mid", puff(40, 44, 13), puff(132, 46, 12)), G("top", puff(56, 16, 17), puff(118, 14, 18), puff(86, 26, 14)))
    muzzle = "M-6 200V150C-2 104 26 78 56 78C70 78 78 88 86.500 88C95 88 103 78 117 78C147 78 175 104 179 150V200Z"
    nose = svg("nose-of", 173, 184, smoke, P("h", muzzle), P("hl", "M-6 150C-2 104 26 78 56 78C70 78 78 88 86.500 88C95 88 103 78 117 78C147 78 175 104 179 150C168 112 142 90 118 90C104 90 96 99 86.500 99C77 99 69 90 55 90C31 90 5 112 -6 150Z"),
               E("k", 52, 102, 13, 7.500, -22), E("k", 121, 102, 13, 7.500, 22), E("glow", 52, 104, 7, 3, -22), E("glow", 121, 104, 7, 3, 22), scales(18, 122, 160, 134, 17), fit="xMidYMax slice")
    write("toast", '<div data-el="toast"><div data-el="note" class="cloud"><span data-el="text"></span><button data-el="action" class="scale"></button><button data-el="close" class="scale off"><i class="cross"></i></button></div></div>',
          f'<div class="lair doze">{nose}<button data-el="opener" class="plate bar"><i class="slab"></i></button></div>')


for draw in (button, choice, switch, slider, tabs, sheet, disclosure, pager, field, card, row, toast):
    draw()
