#!/usr/bin/env python3
"""The letters of the look `eightbit`, second round: python3 docs/plans/s16/eightbit_letters.py   (needs fonttools, brotli)

Slim and Block, for small words, are as they were (docs/plans/s14/letters.py). The large words have a face of their own, Slot: each letter is as tall and thin as the windows
of the house, and has a window in it. It is written on a grid of 3 by 5 parts (stem, gap, stem; bar, gap, bar, gap, bar) and printed at two sizes with the same dot.
c: a part whose outer corner is cut, in steps, as the arch of a window is.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "s14"))
import letters  # noqa: E402

OUT = Path(__file__).resolve().parents[3] / "ui" / "concepts" / "eightbit" / "fonts"
SLOT = """
A c#c #.# ### #.# #.#
B ##c #.# ##. #.# ##c
C c## #.. #.. #.. c##
D ##c #.# #.# #.# ##c
E ### #.. ##. #.. ###
F ### #.. ##. #.. #..
G c## #.. #.# #.# c##
H #.# #.# ### #.# #.#
I # # # # #
J ..# ..# ..# #.# c#c
K #.# #.# ##. #.# #.#
L #.. #.. #.. #.. ###
M c###c #.#.# #.#.# #.#.# #.#.#
N ##c #.# #.# #.# #.#
O c#c #.# #.# #.# c#c
P ##c #.# ##c #.. #..
Q c#c #.# #.# #.# c##
R ##c #.# ##. #.# #.#
S c## #.. c#c ..# ##c
T ### .#. .#. .#. .#.
U #.# #.# #.# #.# c#c
V #.# #.# #.# #.# .#.
W #.#.# #.#.# #.#.# #.#.# c###c
X #.# #.# .#. #.# #.#
Y #.# #.# c#c .#. .#.
Z ### ..# .#. #.. ###
0 c#c #.# #.# #.# c#c
1 ##. .#. .#. .#. ###
2 c#c ..# .## #.. ###
3 ##c ..# .## ..# ##c
4 #.# #.# ### ..# ..#
5 ### #.. ##c ..# ##c
6 c## #.. ##c #.# c#c
7 ### ..# ..# .#. .#.
8 c#c #.# ### #.# c#c
9 c#c #.# c## ..# ##c
. . . . . #
, . . . . #
: . # . # .
- ... ... ### ... ...
+ ... .#. ### .#. ...
! # # # . #
? c#c ..# .## ... .#.
' # . . . .
/ ..# ..# .#. #.. #..
( .# #. #. #. .#
) #. .# .# .# #.
"""
# (stem, gap, bar, height of a gap, dots of the cut corner)
SIZES = {"Tall": (2, 2, 2, 5, 1), "Great": (4, 4, 4, 10, 2)}


def grow(rows, size):
    stem, gap, bar, high, cut = size
    n = len(rows[0])
    wide = [stem if i % 2 == 0 else gap for i in range(n)] if n != 2 else [stem, stem]
    tall = [bar, high, bar, high, bar]
    dots = [["."] * sum(wide) for _ in range(sum(tall))]
    y0 = 0
    for j, row in enumerate(rows):
        x0 = 0
        for i, c in enumerate(row):
            for y in range(tall[j]):
                for x in range(wide[i]):
                    ex, ey = x if i == 0 else wide[i] - 1 - x, y if j < 2 else tall[j] - 1 - y
                    if j == 2:
                        ey = y if rows[1][i] == "." else tall[j] - 1 - y
                    if c == "#" or c == "c" and ex + ey >= cut:
                        dots[y0 + y][x0 + x] = "#"
            x0 += wide[i]
        y0 += tall[j]
    return ["".join(r) for r in dots]


def percent(size):
    """Two small windows, and a stair between them with air on both sides."""
    stem, gap, bar, high, cut = size
    h, box, w = 3 * bar + 2 * high, (stem + gap // 2, 2 * bar + 1), 3 * stem + 2 * gap + 1
    dots = [["."] * w for _ in range(h)]
    for ox, oy in ((0, 0), (w - box[0], h - box[1])):
        for y in range(box[1]):
            for x in range(box[0]):
                if (x, y) not in ((0, 0), (box[0] - 1, 0)):
                    dots[oy + y][ox + x] = "#"
    steps = (w - stem) // stem + 1  # the stair has steps as wide as a stem
    for y in range(h):
        k = min(steps - 1, y * steps // h)
        x = (steps - 1 - k) * stem + (w - steps * stem)
        for d in range(stem):
            if not (y < box[1] + 1 and x + d <= box[0]) and not (y >= h - box[1] - 1 and x + d >= w - box[0] - 1):
                dots[y][x + d] = "#"
    return ["".join(r) for r in dots]


def slot(size):
    glyphs = {c: grow(r, size) for c, r in letters.read(SLOT).items()}
    glyphs["%"] = percent(size)
    glyphs |= {c.lower(): r for c, r in glyphs.items() if c.isalpha()}  # one alphabet: the machine has no room for a second
    return glyphs


def font(name, glyphs, em, rise, gap, path):
    """letters.font() with another base line: `rise` dots of a capital, `gap` dots between two letters."""
    from fontTools.fontBuilder import FontBuilder
    from fontTools.pens.ttGlyphPen import TTGlyphPen
    unit = 1024 // em
    empty = TTGlyphPen(None).glyph()
    made, widths = {".notdef": empty, "space": empty}, {".notdef": gap * 3 * unit, "space": gap * 3 * unit}
    cmap, names = {32: "space", 160: "space"}, [".notdef", "space"]
    for char, rows in glyphs.items():
        g, pen = f"uni{ord(char):04X}", TTGlyphPen(None)
        for loop in letters.outline(rows):
            pen.moveTo((loop[0][0] * unit, (rise - loop[0][1]) * unit))
            for x, y in loop[1:]:
                pen.lineTo((x * unit, (rise - y) * unit))
            pen.closePath()
        names.append(g)
        cmap[ord(char)] = g
        made[g], widths[g] = pen.glyph(), (max(map(len, rows)) + gap) * unit
    build = FontBuilder(1024, isTTF=True)
    build.setupGlyphOrder(names)
    build.setupCharacterMap(cmap)
    build.setupGlyf(made)
    build.setupHorizontalMetrics({n: (w, made[n].xMin if made[n].numberOfContours else 0) for n, w in widths.items()})
    build.setupHorizontalHeader(ascent=em * unit, descent=0)
    build.setupNameTable({"familyName": name, "styleName": "Regular"})
    build.setupOS2(sTypoAscender=em * unit, sTypoDescender=0, sTypoLineGap=0, usWinAscent=em * unit, usWinDescent=0, sxHeight=rise * unit, sCapHeight=rise * unit)
    build.setupPost()
    build.font.flavor = "woff2"
    build.save(path)


if __name__ == "__main__":
    for name, (glyphs, em) in letters.faces().items():
        path = OUT / f"eightbit-{name.lower()}.woff2"
        if name in SIZES:
            size = SIZES[name]
            glyphs = slot(size)
            font(f"Eightbit {name}", glyphs, em, 3 * size[2] + 2 * size[3], size[0] - size[0] // 2 if name == "Tall" else 3, path)
        else:
            letters.font(f"Eightbit {name}", glyphs, em, path)
        print(path.name, path.stat().st_size)
