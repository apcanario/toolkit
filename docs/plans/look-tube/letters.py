#!/usr/bin/env python3
"""The letters of the look `tube`, drawn for it: one line of one width, as a beam writes it, with round ends. Two files: for words, and for large figures, where the line is thin.

    pip install fonttools brotli shapely
    python3 docs/plans/look-tube/letters.py          writes ui/concepts/tube/fonts/*.woff2

A glyph is lines through points on a grid of our own: x to the right, y up, 0 is the foot, 6 the head of a capital, 4.2 the head of a small letter. `r` after a point makes its corner round, `R` rounder; `z` closes the line.
"""
import re
import unicodedata
from math import hypot
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from shapely.geometry import LineString, Point
from shapely.geometry.polygon import orient
from shapely.ops import unary_union

OUT = Path(__file__).resolve().parents[3] / "ui/concepts/tube/fonts"
X, Y, GAP = 112, 116, 172  # one step to the right, one step up, and what is between two letters
F = {  # width; lines
    "A": "4.2;0,0 2.1,6 4.2,0;.75,2 3.45,2", "B": "4;0,3.2 0,6 3.6,6r 3.6,3.2r 0,3.2;0,3.2 4,3.2r 4,0r 0,0 0,3.2", "C": "4;4,4.6 4,6R 0,6R 0,0R 4,0R 4,1.4", "D": "4.1;0,0 0,6 4.1,6R 4.1,0R 0,0", "E": "3.6;3.6,6 0,6 0,0 3.6,0;0,3.1 3.1,3.1",
    "F": "3.5;3.5,6 0,6 0,0;0,3 3,3", "G": "4.1;4.1,4.7 4.1,6R 0,6R 0,0R 4.1,0R 4.1,2.8 2.5,2.8", "H": "4;0,0 0,6;4,0 4,6;0,3.1 4,3.1", "I": "0;0,0 0,6", "J": "3.2;3.2,6 3.2,0R 0,0R 0,1.5", "K": "3.9;0,0 0,6;3.7,6 0,2.3;1.3,3.6 3.9,0", "L": "3.4;0,6 0,0 3.4,0",
    "M": "4.8;0,0 0,6 2.4,1.8 4.8,6 4.8,0", "N": "4.1;0,0 0,6 4.1,0 4.1,6", "O": "4.2;2,6 4.2,6R 4.2,0R 0,0R 0,6Rz", "P": "3.9;0,0 0,6 3.9,6r 3.9,2.7r 0,2.7", "Q": "4.2;2,6 4.2,6R 4.2,0R 0,0R 0,6Rz;2.6,1.5 4.4,-.5", "R": "4;0,0 0,6 3.9,6r 3.9,2.8r 0,2.8;2.1,2.8 4,0",
    "S": "3.9;3.8,4.8 3.8,6r .1,6r .1,3.15r 3.9,3.15r 3.9,0r 0,0r 0,1.2", "T": "4;0,6 4,6;2,6 2,0", "U": "4;0,6 0,0R 4,0R 4,6", "V": "4;0,6 2,0 4,6", "W": "5.6;0,6 1.3,0 2.8,4.6 4.3,0 5.6,6", "X": "4;0,6 4,0;4,6 0,0", "Y": "4;0,6 2,2.9 4,6;2,2.9 2,0", "Z": "3.8;0,6 3.8,6 0,0 3.8,0",
    "a": "3.3;3.3,4.2 3.3,0;3.3,2.9 3.3,4.2r 0,4.2r 0,0r 3.3,0r 3.3,1.3", "b": "3.4;0,6.4 0,0;0,1.3 0,0r 3.4,0r 3.4,4.2r 0,4.2r 0,2.9", "c": "3;3,3.2 3,4.2r 0,4.2r 0,0r 3,0r 3,1", "d": "3.4;3.4,6.4 3.4,0;3.4,1.3 3.4,0r 0,0r 0,4.2r 3.4,4.2r 3.4,2.9",
    "e": "3.3;0,2.15 3.3,2.15 3.3,4.2r 0,4.2r 0,0r 3.1,0r 3.1,.8", "f": "2.3;2.4,6.4 .8,6.4r .8,0;0,4.2 2.2,4.2", "g": "3.3;3.3,4.2 3.3,-1.9r .2,-1.9r;3.3,2.9 3.3,4.2r 0,4.2r 0,0r 3.3,0r 3.3,1.3", "h": "3.2;0,6.4 0,0;0,2.8 0,4.2r 3.2,4.2r 3.2,0", "i": "0;0,4.2 0,0;0,6 0,6.1", "j": ".6;.6,4.2 .6,-1.9r -.6,-1.9;.6,6 .6,6.1",
    "k": "3.1;0,6.4 0,0;2.9,4.2 0,1.5;1.1,2.5 3.1,0", "l": ".9;0,6.4 0,0r .9,0", "m": "5;0,4.2 0,0;0,2.8 0,4.2r 2.5,4.2r 2.5,0;2.5,2.8 2.5,4.2r 5,4.2r 5,0", "n": "3.2;0,4.2 0,0;0,2.8 0,4.2r 3.2,4.2r 3.2,0", "o": "3.4;1.7,4.2 3.4,4.2r 3.4,0r 0,0r 0,4.2rz", "p": "3.4;0,4.2 0,-1.9;0,1.3 0,0r 3.4,0r 3.4,4.2r 0,4.2r 0,2.9",
    "q": "3.4;3.4,4.2 3.4,-1.9;3.4,1.3 3.4,0r 0,0r 0,4.2r 3.4,4.2r 3.4,2.9", "r": "2.1;0,4.2 0,0;0,2.6 0,4.2r 2.1,4.2", "s": "2.9;2.8,3.4 2.8,4.2s .1,4.2s .1,2.2s 2.9,2.2s 2.9,0s 0,0s 0,.8", "t": "2.4;.8,5.7 .8,0r 2.4,0;0,4.2 2.2,4.2", "u": "3.2;0,4.2 0,0r 3.2,0r 3.2,1.4;3.2,4.2 3.2,0", "v": "3.3;0,4.2 1.65,0 3.3,4.2",
    "w": "4.8;0,4.2 1.1,0 2.4,3.4 3.7,0 4.8,4.2", "x": "3.1;0,4.2 3.1,0;3.1,4.2 0,0", "y": "3.3;0,4.2 1.65,0;3.3,4.2 .95,-1.9 0,-1.9", "z": "3;0,4.2 3,4.2 0,0 3,0",
    "0": "3.8;1.9,6 3.8,6R 3.8,0R 0,0R 0,6Rz", "1": "3.8;.7,4.7 2.3,6 2.3,0", "2": "3.8;0,4.7 0,6r 3.7,6r 3.7,3.4r 0,0 3.8,0", "3": "3.8;0,4.9 0,6r 3.6,6r 3.6,3.2r 1.4,3.2;1.4,3.2 3.8,3.2r 3.8,0r 0,0r 0,1.1", "4": "3.8;2.8,0 2.8,6 0,1.7 3.9,1.7", "5": "3.8;3.5,6 .3,6 0,3.4 .8,3.7 3.8,3.7r 3.8,0r 0,0r 0,1",
    "6": "3.8;3.5,5 3.5,6r 0,6R 0,1.4;1.9,3.6 3.8,3.6r 3.8,0r 0,0r 0,3.6rz", "7": "3.8;0,6 3.8,6 1.3,0", "8": "3.8;1.9,6 3.6,6r 3.6,3.2r .2,3.2r .2,6rz;1.9,3.2 3.8,3.2r 3.8,0r 0,0r 0,3.2rz", "9": "3.8;.3,1 .3,0r 3.8,0R 3.8,4.6;1.9,6 3.8,6r 3.8,2.4r 0,2.4r 0,6rz",
    ".": "0;0,0 0,.1", ",": ".4;.4,.2 0,-1", ":": "0;0,.3 0,.4;0,3.4 0,3.5", ";": ".4;.4,.2 0,-1;.4,3.4 .4,3.5", "!": "0;0,6 0,1.9;0,0 0,.1", "?": "3.2;0,4.8 0,6r 3.2,6r 3.2,3.4r 1.5,3.4r 1.5,1.9;1.5,0 1.5,.1", "'": "0;0,6.2 0,4.8", '"': "1.2;0,6.2 0,4.8;1.2,6.2 1.2,4.8", "-": "2;0,2.7 2,2.7", "_": "4;0,-.8 4,-.8", "+": "3.2;0,2.9 3.2,2.9;1.6,1.3 1.6,4.5", "=": "3.2;0,2 3.2,2;0,3.8 3.2,3.8", "/": "2.6;0,-.6 2.6,6.6", "\\": "2.6;0,6.6 2.6,-.6", "|": "0;0,-1 0,6.8",
    "%": "5;.5,0 4.5,6;.8,6 1.6,6s 1.6,4s 0,4s 0,6sz;4.2,2 5,2s 5,0s 3.4,0s 3.4,2sz", "(": "1.2;1.2,6.8 0,5.4r 0,.2r 1.2,-1.2", ")": "1.2;0,6.8 1.2,5.4r 1.2,.2r 0,-1.2", "[": "1.2;1.2,6.8 0,6.8 0,-1 1.2,-1", "]": "1.2;0,6.8 1.2,6.8 1.2,-1 0,-1", "&": "4.4;4.4,0 .7,4.4s .7,6r 3,6r 3,4.4r 0,2.6r 0,0r 3.6,0r 4.2,2.4", "*": "2.4;1.2,6.2 1.2,3.8;.1,5.6 2.3,4.4;.1,4.4 2.3,5.6", "#": "4;1.1,0 1.7,6;2.7,0 3.3,6;0,2 3.8,2;.3,4 4.1,4", "@": "5;3.6,1.6 3.6,4r 1.4,4r 1.4,1.6r 5,1.6r 5,6R 0,6R 0,-.6R 4,-.6",
    "<": "2.8;2.8,4.8 0,2.9 2.8,1", ">": "2.8;0,4.8 2.8,2.9 0,1", "·": "0;0,2.8 0,2.9", "•": "1.1;.55,3.5 1.1,3.5s 1.1,2.4s 0,2.4s 0,3.5sz;.55,2.9 .55,3", "–": "3.2;0,2.7 3.2,2.7", "—": "5;0,2.7 5,2.7", "−": "3.2;0,2.9 3.2,2.9", "×": "2.6;0,1.6 2.6,4.2;2.6,1.6 0,4.2", "’": ".4;.4,6.2 0,4.9", "‘": ".4;0,6.2 .4,4.9", "“": "1.6;0,6.2 .4,4.9;1.2,6.2 1.6,4.9", "”": "1.6;.4,6.2 0,4.9;1.6,6.2 1.2,4.9", "…": "3.6;0,0 0,.1;1.8,0 1.8,.1;3.6,0 3.6,.1", "°": "1.4;.7,6.2 1.4,6.2s 1.4,4.6s 0,4.6s 0,6.2sz",
    "♭": "2;0,6.4 0,0 2,1.8r 2,3.2r 0,2.6", "♯": "2.4;.6,-.4 .6,5.6;1.8,.2 1.8,6.2;0,1.5 2.4,2.1;0,3.7 2.4,4.3", "→": "4.4;0,2.9 4.4,2.9;2.9,4.4 4.4,2.9 2.9,1.4", "←": "4.4;4.4,2.9 0,2.9;1.5,4.4 0,2.9 1.5,1.4", "↑": "3;1.5,0 1.5,6;0,4.5 1.5,6 3,4.5", "↓": "3;1.5,6 1.5,0;0,1.5 1.5,0 3,1.5", "€": "4;4,4.9 4,6R .8,6R .8,0R 4,0R 4,1.1;0,3.6 3,3.6;0,2.4 2.8,2.4",
    "ß": "3.2;0,0 0,6.4R 2.9,6.4r 2.9,3.7r 1.6,3.7;1.6,3.7 3.2,3.7r 3.2,0r 1.4,0", "æ": "5.4;2.7,2.15 5.4,2.15 5.4,4.2r 2.7,4.2r 2.7,0r 5.2,0r 5.2,.8;2.7,2.9 2.7,4.2r 0,4.2r 0,0r 2.7,0r 2.7,1.3", "Æ": "6;6,6 2.6,6 0,0;3.2,6 3.2,0 6,0;.9,2 3.2,2;3.2,3.1 5.6,3.1", "ø": "3.4;1.7,4.2 3.4,4.2r 3.4,0r 0,0r 0,4.2rz;0,-.5 3.4,4.7", "Ø": "4.2;2,6 4.2,6R 4.2,0R 0,0R 0,6Rz;0,-.6 4.2,6.6",
    "œ": "5.8;2.9,2.15 5.8,2.15 5.8,4.2r 2.9,4.2r 2.9,0r 5.6,0r 5.6,.8;1.4,4.2 2.9,4.2r 2.9,0r 0,0r 0,4.2rz", "ł": "1.4;.5,6.4 .5,0r 1.4,0;-.3,2.6 1.3,3.8", "Ł": "3.4;0,6 0,0 3.4,0;-.7,2.4 1.5,3.8", "đ": "3.4;3.4,6.4 3.4,0;3.4,1.3 3.4,0r 0,0r 0,4.2r 3.4,4.2r 3.4,2.9;2,5.3 4.2,5.3", "ı": "0;0,4.2 0,0", "¿": "3.2;3.2,1.2 3.2,0r 0,0r 0,2.6r 1.7,2.6r 1.7,4.1;1.7,5.9 1.7,6", "¡": "0;0,0 0,4.1;0,5.9 0,6", "«": "2.8;1.2,3.9 0,2.4 1.2,.9;2.8,3.9 1.6,2.4 2.8,.9", "»": "2.8;0,3.9 1.2,2.4 0,.9;1.6,3.9 2.8,2.4 1.6,.9", " ": "1.2;",
}
MARK = {  # over a letter: x from its middle, y from its head
    "\u0300": "-.8,2 .4,1", "\u0301": "-.4,1 .8,2", "\u0302": "-1,1 0,2 1,1", "\u0303": "-1.2,1.1 -1.2,1.8s 0,1.8s 0,1.1s 1.2,1.1s 1.2,1.9", "\u0308": "-.8,1.5 -.8,1.6;.8,1.5 .8,1.6", "\u030a": "0,2.2 .7,2.2s .7,.9s -.7,.9s -.7,2.2sz", "\u030c": "-1,2 0,1 1,2", "\u0304": "-1.1,1.5 1.1,1.5", "\u0306": "-1,2 -1,1r 1,1r 1,2", "\u0307": "0,1.5 0,1.6", "\u030b": "-.9,1 -.3,2;.4,1 1,2",
    "\u0327": "0,0 0,-.9 .6,-1.5 -.6,-1.9", "\u0328": ".9,0 .3,-1.2r 1.4,-1.6"}
ROUND = {"": 0, "s": .75, "r": 1.35, "R": 1.95}


def line(text, move=(0, 0)):
    """One line as points on the em, its corners round."""
    closed, pts = text.endswith("z"), []
    for m in re.finditer(r"(-?[\d.]+),(-?[\d.]+)([rRs]?)", text):
        pts.append(((float(m[1]) + move[0]) * X, (float(m[2]) + move[1]) * Y, ROUND[m[3]] * (X + Y) / 2))
    out, n = [], len(pts)
    for i, (x, y, r) in enumerate(pts):
        if not r or (not closed and i in (0, n - 1)):
            out.append((x, y)); continue
        (ax, ay, ar), (bx, by, br) = pts[i - 1], pts[(i + 1) % n]
        la, lb = hypot(ax - x, ay - y), hypot(bx - x, by - y)
        r = min(r, la / (2 if ar else 1), lb / (2 if br else 1))
        p, q = (x + (ax - x) * r / la, y + (ay - y) * r / la), (x + (bx - x) * r / lb, y + (by - y) * r / lb)
        k = .552  # as a quarter of a circle
        for j in range(9):
            t, u = j / 8, 1 - j / 8
            c1, c2 = (p[0] + (x - p[0]) * k, p[1] + (y - p[1]) * k), (q[0] + (x - q[0]) * k, q[1] + (y - q[1]) * k)
            out.append(tuple(u**3 * p[a] + 3 * u * u * t * c1[a] + 3 * u * t * t * c2[a] + t**3 * q[a] for a in (0, 1)))
    if closed:
        out.append(out[0])
    return LineString(out)


def drawing(char):
    """Width in steps, and lines."""
    if char in F:
        wide, *lines = F[char].split(";")
        return float(wide), [line(l) for l in lines if l]
    base, *marks = unicodedata.normalize("NFD", char)
    if base not in F or not marks or any(m not in MARK for m in marks):
        return None
    wide, lines = drawing("ı" if base == "i" else base)
    for m in marks:
        head = 0 if m in "\u0327\u0328" else (6 if base.isupper() else 6.2 if base in "bdhkl" else 4.2)
        lines = lines + [line(l, (wide / 2, head)) for l in MARK[m].split(";")]
    return wide, lines


def glyph(lines, weight):
    pen = TTGlyphPen(None)
    if lines:
        body = unary_union([l.buffer(weight / 2, quad_segs=5) for l in lines]).simplify(1.6)
        for shape in getattr(body, "geoms", [body]):
            shape = orient(shape, -1)  # the outside runs with the clock
            for ring in (shape.exterior, *shape.interiors):
                pts = [(round(x), round(y)) for x, y in ring.coords][:-1]
                pen.moveTo(pts[0])
                for p in pts[1:]:
                    pen.lineTo(p)
                pen.closePath()
    return pen.glyph()


def font(name, weight, css):
    chars = {chr(c) for c in (*range(0x20, 0x7f), *range(0xa1, 0x180))} | set(F)
    chars = {c: d for c in sorted(chars) if (d := drawing(c))}
    names = {c: f"u{ord(c):04X}" for c in chars}
    glyphs, metrics = {".notdef": glyph([], weight), }, {".notdef": (500, 0)}
    for c, (wide, lines) in chars.items():
        side = GAP / 2 if c != " " else 60
        moved = [LineString([(x + side, y) for x, y in l.coords]) for l in lines]
        glyphs[names[c]] = glyph(moved, weight)
        metrics[names[c]] = (round(wide * X + 2 * side), 0)
    b = FontBuilder(1000, isTTF=True)
    b.setupGlyphOrder(list(glyphs))
    b.setupCharacterMap({ord(c): names[c] for c in chars} | {0xA0: names[" "]})
    b.setupGlyf(glyphs)
    b.setupHorizontalMetrics({g: (w, b.font["glyf"][g].xMin if hasattr(b.font["glyf"][g], "xMin") else 0) for g, (w, _) in metrics.items()})
    b.setupHorizontalHeader(ascent=960, descent=-290)
    b.setupNameTable({"familyName": f"Beam {name}", "styleName": "Regular", "copyright": "Drawn for the toolkit, MIT licence"})
    b.setupOS2(sTypoAscender=960, sTypoDescender=-290, sTypoLineGap=0, usWinAscent=1000, usWinDescent=330, sxHeight=487, sCapHeight=696, usWeightClass=css)
    b.setupPost()
    b.font.flavor = "woff2"
    b.font["head"].created = b.font["head"].modified = 3850000000  # the same bytes each time
    b.font.recalcTimestamp = False
    b.save(OUT / f"beam-{css}.woff2")
    print(name, len(chars), "letters,", (OUT / f"beam-{css}.woff2").stat().st_size, "bytes")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    font("words", 86, 500)
    font("figures", 54, 300)
