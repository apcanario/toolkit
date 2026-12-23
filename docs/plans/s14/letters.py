#!/usr/bin/env python3
"""The letters of the look `eightbit`, drawn dot by dot for it, and made into fonts: python3 docs/plans/s14/letters.py   (needs fonttools and brotli)

Two alphabets are drawn: PLAIN (5 dots wide) and SLIM (4 dots, for small words). The rest is made of them the way the old machines did it:
Block is PLAIN printed two times, one dot apart. Tall is Block at twice the size with the corners filled dot by dot, and Great is Tall once more.
So a large word has the same dot as a small one, and more of them. 8 dots are one em of Slim and Block, 16 of Tall, 32 of Great.
"""
from pathlib import Path

OUT = Path(__file__).resolve().parents[3] / "ui" / "concepts" / "eightbit" / "fonts"

# rows from the top of a capital: 7 to the base line, then what hangs under it
PLAIN = """
# ..... .#.#. ##### .#.#. ##### .#.#. .....
· . . . # . . .
A .###. #...# #...# ##### #...# #...# #...#
B ####. #...# #...# ####. #...# #...# ####.
C .###. #...# #.... #.... #.... #...# .###.
D ####. #...# #...# #...# #...# #...# ####.
E ##### #.... #.... ####. #.... #.... #####
F ##### #.... #.... ####. #.... #.... #....
G .###. #...# #.... #.### #...# #...# .###.
H #...# #...# #...# ##### #...# #...# #...#
I ### .#. .#. .#. .#. .#. ###
J ..### ....# ....# ....# #...# #...# .###.
K #...# #..#. #.#.. ##... #.#.. #..#. #...#
L #.... #.... #.... #.... #.... #.... #####
M #...# ##.## #.#.# #.#.# #...# #...# #...#
N #...# ##..# ##..# #.#.# #..## #..## #...#
O .###. #...# #...# #...# #...# #...# .###.
P ####. #...# #...# ####. #.... #.... #....
Q .###. #...# #...# #...# #.#.# #..#. .##.#
R ####. #...# #...# ####. #.#.. #..#. #...#
S .###. #...# #.... .###. ....# #...# .###.
T ##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..
U #...# #...# #...# #...# #...# #...# .###.
V #...# #...# #...# #...# #...# .#.#. ..#..
W #...# #...# #...# #.#.# #.#.# ##.## #...#
X #...# #...# .#.#. ..#.. .#.#. #...# #...#
Y #...# #...# .#.#. ..#.. ..#.. ..#.. ..#..
Z ##### ....# ...#. ..#.. .#... #.... #####
a ..... ..... .###. ....# .#### #...# .####
b #.... #.... ####. #...# #...# #...# ####.
c ..... ..... .###. #...# #.... #...# .###.
d ....# ....# .#### #...# #...# #...# .####
e ..... ..... .###. #...# ##### #.... .###.
f ..## .#.. #### .#.. .#.. .#.. .#..
g ..... ..... .#### #...# #...# #...# .#### ....# .###.
h #.... #.... ####. #...# #...# #...# #...#
i # . # # # # #
j ..# ... ..# ..# ..# ..# ..# #.# .#.
k #.... #.... #..#. #.#.. ##... #.#.. #..#.
l # # # # # # #
m ..... ..... ##.#. #.#.# #.#.# #.#.# #.#.#
n ..... ..... ####. #...# #...# #...# #...#
o ..... ..... .###. #...# #...# #...# .###.
p ..... ..... ####. #...# #...# #...# ####. #.... #....
q ..... ..... .#### #...# #...# #...# .#### ....# ....#
r .... .... #.## ##.. #... #... #...
s ..... ..... .#### #.... .###. ....# ####.
t .#.. .#.. #### .#.. .#.. .#.. ..##
u ..... ..... #...# #...# #...# #...# .####
v ..... ..... #...# #...# #...# .#.#. ..#..
w ..... ..... #.#.# #.#.# #.#.# #.#.# .#.#.
x ..... ..... #...# .#.#. ..#.. .#.#. #...#
y ..... ..... #...# #...# #...# #...# .#### ....# .###.
z ..... ..... ##### ...#. ..#.. .#... #####
0 .###. #...# #...# #...# #...# #...# .###.
1 .#. ##. .#. .#. .#. .#. ###
2 .###. #...# ....# ..##. .#... #.... #####
3 .###. #...# ....# ..##. ....# #...# .###.
4 ...#. ..##. .#.#. #..#. ##### ...#. ...#.
5 ##### #.... ####. ....# ....# #...# .###.
6 .###. #.... #.... ####. #...# #...# .###.
7 ##### ....# ....# ...#. ..#.. ..#.. ..#..
8 .###. #...# #...# .###. #...# #...# .###.
9 .###. #...# #...# .#### ....# ....# .###.
. . . . . . . #
, .. .. .. .. .. .# .# #.
: . . # . . # .
; .. .. .# .. .. .# .# #.
! # # # # # . #
? .###. #...# ....# ..##. ..#.. ..... ..#..
' # # . . . . .
- .... .... .... #### .... .... ....
+ ..... ..#.. ..#.. ##### ..#.. ..#.. .....
/ ...# ...# ..#. ..#. .#.. .#.. #...
% ##..# ##..# ...#. ..#.. .#... #..## #..##
( .# #. #. #. #. #. .#
) #. .# .# .# .# .# #.
"""

SLIM = """
A .##. #..# #..# #### #..# #..# #..#
B ###. #..# #..# ###. #..# #..# ###.
C .##. #..# #... #... #... #..# .##.
D ###. #..# #..# #..# #..# #..# ###.
E #### #... #... ###. #... #... ####
F #### #... #... ###. #... #... #...
G .### #... #... #.## #..# #..# .###
H #..# #..# #..# #### #..# #..# #..#
J ..## ...# ...# ...# ...# #..# .##.
K #..# #..# #.#. ##.. #.#. #..# #..#
L #... #... #... #... #... #... ####
N #..# ##.# ##.# #.## #.## #..# #..#
O .##. #..# #..# #..# #..# #..# .##.
P ###. #..# #..# ###. #... #... #...
Q .##. #..# #..# #..# #..# #.## .###
R ###. #..# #..# ###. #.#. #..# #..#
S .### #... #... .##. ...# ...# ###.
U #..# #..# #..# #..# #..# #..# .##.
Z #### ...# ..#. .##. .#.. #... ####
a .... .... .##. ...# .### #..# .###
b #... #... ###. #..# #..# #..# ###.
c ... ... .## #.. #.. #.. .##
d ...# ...# .### #..# #..# #..# .###
e .... .... .##. #..# #### #... .###
f .## #.. ### #.. #.. #.. #..
g .... .... .### #..# #..# #..# .### ...# .##.
h #... #... ###. #..# #..# #..# #..#
j .# .. .# .# .# .# .# .# #.
k #... #... #..# #.#. ##.. #.#. #..#
n .... .... ###. #..# #..# #..# #..#
o .... .... .##. #..# #..# #..# .##.
p .... .... ###. #..# #..# #..# ###. #... #...
q .... .... .### #..# #..# #..# .### ...# ...#
r ... ... #.# ##. #.. #.. #..
s .... .... .### #... .##. ...# ###.
t #.. #.. ### #.. #.. #.. .##
u .... .... #..# #..# #..# #..# .###
y .... .... #..# #..# #..# #..# .### ...# .##.
z .... .... #### ..#. .#.. #... ####
0 .##. #..# #..# #..# #..# #..# .##.
2 .##. #..# ...# ..#. .#.. #... ####
3 .##. #..# ...# .##. ...# #..# .##.
4 ..#. .##. #.#. #.#. #### ..#. ..#.
5 #### #... ###. ...# ...# #..# .##.
6 .##. #... #... ###. #..# #..# .##.
7 #### ...# ...# ..#. ..#. .#.. .#..
8 .##. #..# #..# .##. #..# #..# .##.
9 .##. #..# #..# .### ...# ...# .##.
"""

# where the second print would close a letter, the bold one is drawn
BOLD = """
# ....... .##.##. ####### .##.##. ####### .##.##. .......
M ##...## ###.### ####### ##.#.## ##...## ##...## ##...##
W ##...## ##...## ##...## ##.#.## ####### ###.### ##...##
m ....... ....... ######. ##.#.## ##.#.## ##.#.## ##.#.##
w ....... ....... ##.#.## ##.#.## ##.#.## ####### .##.##.
V ##..## ##..## ##..## ##..## ##..## .####. ..##..
X ##..## ##..## .####. ..##.. .####. ##..## ##..##
Y ##..## ##..## .####. ..##.. ..##.. ..##.. ..##..
v ...... ...... ##..## ##..## ##..## .####. ..##..
x ...... ...... ##..## .####. ..##.. .####. ##..##
T ###### ..##.. ..##.. ..##.. ..##.. ..##.. ..##..
I #### .##. .##. .##. .##. .##. ####
1 .##. ###. .##. .##. .##. .##. ####
4 ##..##. ##..##. ##..##. ####### ....##. ....##. ....##.
% ##...# ##..## ...##. ..##.. .##... ##..## #...##
"""


def read(text):
    return {line.split(" ")[0]: line.split(" ")[1:] for line in text.strip().split("\n")}


def bold(rows):
    """Printed two times, one dot apart."""
    return ["".join("#" if "#" in (("." + r + ".")[x:x + 2]) else "." for x in range(len(r) + 1)) for r in rows]


def twice(rows):
    """Each dot becomes four, and a corner between two dots that touch is filled or cut: the old rule for a sprite at twice the size."""
    w = len(rows[0])
    at = lambda x, y: rows[y][x] if 0 <= y < len(rows) and 0 <= x < w else "."
    out = []
    for y in range(len(rows)):
        up, low = "", ""
        for x in range(w):
            p, a, b, c, d = at(x, y), at(x, y - 1), at(x + 1, y), at(x - 1, y), at(x, y + 1)
            one = a if c == a and c != d and a != b else p
            two = b if a == b and a != c and b != d else p
            three = c if d == c and d != b and c != a else p
            four = d if b == d and b != a and d != c else p
            up += one + two
            low += three + four
        out += [up, low]
    return out


def outline(rows):
    """The edge of the dots as closed loops of corners, so that no seam is between two dots. y goes down."""
    on = lambda x, y: 0 <= y < len(rows) and 0 <= x < len(rows[y]) and rows[y][x] == "#"
    go = {}
    for y in range(len(rows)):
        for x in range(len(rows[y])):
            if on(x, y):
                for edge, free in ((((x, y), (x + 1, y)), not on(x, y - 1)), (((x + 1, y), (x + 1, y + 1)), not on(x + 1, y)), (((x + 1, y + 1), (x, y + 1)), not on(x, y + 1)), (((x, y + 1), (x, y)), not on(x - 1, y))):
                    if free:
                        go.setdefault(edge[0], []).append(edge[1])
    loops = []
    while go:
        start = here = next(iter(go))
        loop, was = [], None
        while True:
            ways = go[here]
            # two dots that touch at a corner stay two: turn right
            pick = 0 if len(ways) == 1 else next(i for i, q in enumerate(ways) if (q[0] - here[0], q[1] - here[1]) == (-was[1], was[0]))
            there = ways.pop(pick)
            if not ways:
                del go[here]
            step = (there[0] - here[0], there[1] - here[1])
            if step != was:
                loop.append(here)
            was, here = step, there
            if here == start:
                break
        loops.append(loop)
    return loops


def font(name, glyphs, em, path):
    from fontTools.fontBuilder import FontBuilder
    from fontTools.pens.ttGlyphPen import TTGlyphPen
    unit = 1024 // em  # one dot
    k = em // 8        # dots of this size to a dot of the drawing
    names, cmap, made, widths = [".notdef", "space"], {32: "space", 160: "space"}, {}, {}
    empty = TTGlyphPen(None).glyph()
    made[".notdef"] = made["space"] = empty
    widths[".notdef"] = widths["space"] = (4 * k * unit, 0)
    for char, rows in glyphs.items():
        g = f"uni{ord(char):04X}"
        pen = TTGlyphPen(None)
        for loop in outline(rows):
            # y goes up in a font, and the base line is under the seventh row
            points = [(x * unit, (7 * k - y) * unit) for x, y in loop]
            pen.moveTo(points[0])
            for p in points[1:]:
                pen.lineTo(p)
            pen.closePath()
        names.append(g)
        cmap[ord(char)] = g
        made[g] = pen.glyph()
        widths[g] = ((max(map(len, rows)) + k) * unit, 0)
    build = FontBuilder(1024, isTTF=True)
    build.setupGlyphOrder(names)
    build.setupCharacterMap(cmap)
    build.setupGlyf(made)
    build.setupHorizontalMetrics({n: (w, made[n].xMin if made[n].numberOfContours else 0) for n, (w, _) in widths.items()})
    build.setupHorizontalHeader(ascent=8 * k * unit, descent=-2 * k * unit)
    build.setupNameTable({"familyName": name, "styleName": "Regular"})
    build.setupOS2(sTypoAscender=8 * k * unit, sTypoDescender=-2 * k * unit, sTypoLineGap=0, usWinAscent=8 * k * unit, usWinDescent=2 * k * unit, sxHeight=5 * k * unit, sCapHeight=7 * k * unit)
    build.setupPost()
    build.font.flavor = "woff2"
    build.save(path)


def faces():
    plain, slim = read(PLAIN), {**read(PLAIN), **read(SLIM)}
    block = {**{c: bold(r) for c, r in plain.items()}, **read(BOLD)}
    tall = {c: twice(r) for c, r in block.items()}
    return {"Slim": (slim, 8), "Block": (block, 8), "Tall": (tall, 16), "Great": ({c: twice(r) for c, r in tall.items()}, 32)}


if __name__ == "__main__":
    for name, (glyphs, em) in faces().items():
        for c, rows in glyphs.items():
            assert len({len(r) for r in rows}) == 1, (name, c, rows)
        path = OUT / f"eightbit-{name.lower()}.woff2"
        font(f"Eightbit {name}", glyphs, em, path)
        print(path.name, path.stat().st_size)
