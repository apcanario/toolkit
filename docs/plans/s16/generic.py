#!/usr/bin/env python3
"""Six pictures in a general 8-bit style, for the line-up of the look `eightbit`: python3 docs/plans/s16/generic.py <folder>

A design director who does not know the project sees them among tiles of the look, of the look before it and of rlx, and has to find the look again."""
import random
import sys
from pathlib import Path

from PIL import Image

W, H, DOT = 66, 60, 4
RED, BLUE, GREEN, YELLOW, BLACK, WHITE, BROWN, SKY, SKIN, GREY = "#e4002b #1f5fd6 #18a030 #ffd000 #101010 #ffffff #8a4a20 #6cb8ff #ffc89a #8a8a8a".split()
MAN = ["..rrrr..", ".rrrrrr.", "..sksk..", "..ssss..", ".rbbbbr.", "srbbbbrs", "..bbbb..", "..b..b..", ".kk..kk."]
GIRL = ["..nnnn..", ".nnnnnn.", ".nskskn.", ".nssssn.", "..rrrr..", ".srrrrs.", ".rrrrrr.", "..s..s..", "..k..k.."]
CAT = ["k..k....", "kkkk....", "kwkw...k", "kkkk...k", ".kkkkkk.", ".kkkkkk.", ".k.kk.k."]
GHOST = ["..wwww..", ".wwwwww.", ".wkwwkw.", ".wwwwww.", ".wwwwww.", ".wwwwww.", ".w.ww.w."]
KEY = dict(r=RED, b=BLUE, s=SKIN, k=BLACK, n=BROWN, w=WHITE, y=YELLOW, g=GREEN)


def picture(sky):
    im = Image.new("RGB", (W, H), sky)
    box = lambda x, y, w, h, c: im.paste(c, (x, y, min(W, x + w), min(H, y + h)))
    def put(rows, x, y):
        for j, r in enumerate(rows):
            for i, c in enumerate(r):
                if c != "." and 0 <= x + i < W and 0 <= y + j < H:
                    im.putpixel((x + i, y + j), tuple(bytes.fromhex(KEY[c][1:])))
    return im, box, put


def bricks(box, x0, y0, w, h, c=RED, line=BLACK):
    box(x0, y0, w, h, c)
    for y in range(y0, y0 + h, 4):
        box(x0, y, w, 1, line)
        for x in range(x0 + (y // 4 % 2) * 4, x0 + w, 8):
            box(x, y, 1, 4, line)


def jump():
    im, box, put = picture(SKY)
    box(6, 8, 12, 4, WHITE); box(9, 6, 6, 8, WHITE); box(44, 12, 14, 4, WHITE)
    box(0, 50, W, 10, BROWN); box(0, 48, W, 3, GREEN); box(48, 36, 10, 14, GREEN); box(46, 34, 14, 4, GREEN); bricks(box, 20, 28, 20, 4, BROWN); box(28, 28, 4, 4, YELLOW)
    put(MAN, 24, 39); put(CAT, 8, 41); return im


def block():
    im, box, put = picture("#141440")
    bricks(box, 8, 6, 50, 50); box(0, 56, W, 4, GREY)
    for y in range(10, 44, 11):
        for x in range(12, 54, 11):
            on = (x * 7 + y) % 3
            box(x, y, 7, 7, BLACK); box(x + 1, y + 1, 5, 5, YELLOW if on else BLUE); box(x + 3, y + 1, 1, 5, BLACK); box(x + 1, y + 3, 5, 1, BLACK)
    box(30, 46, 7, 10, BROWN); put(GIRL, 14, 47); return im


def cave():
    im, box, put = picture(BLACK)
    for x in range(0, W, 8):
        for y in (0, 52):
            box(x, y, 7, 7, BLUE)
    for y in range(8, 52, 8):
        box(0, y, 7, 7, BLUE); box(58, y, 8, 7, BLUE)
    put(MAN, 14, 28); put(GHOST, 40, 16); put(GHOST, 46, 38); box(28, 40, 6, 5, YELLOW); box(28, 42, 6, 1, BROWN); return im


def stars():
    im, box, put = picture(BLACK)
    rng = random.Random(4)
    for _ in range(40):
        im.putpixel((rng.randrange(W), rng.randrange(H)), (255, 255, 255))
    for i in range(5):
        for j in range(3):
            put(["..gg..", ".gggg.", "gkggkg", "gggggg", ".g..g."], 6 + i * 11, 6 + j * 9)
    box(30, 48, 5, 6, WHITE); box(27, 51, 11, 4, RED); box(32, 34, 1, 8, YELLOW); return im


def room():
    im, box, put = picture("#3aa0a0")
    box(0, 44, W, 16, BROWN); box(6, 8, 16, 14, WHITE); box(8, 10, 12, 10, SKY); box(13, 10, 1, 10, WHITE)
    box(36, 34, 24, 10, RED); box(36, 28, 5, 16, RED); box(44, 6, 1, 8, BLACK); box(41, 14, 7, 5, YELLOW); put(GIRL, 14, 38); put(CAT, 44, 27); return im


def street():
    im, box, put = picture("#20206a")
    for x, h, c in ((2, 30, GREEN), (20, 40, RED), (40, 26, BLUE)):
        box(x, 50 - h, 17, h, c)
        for y in range(54 - h, 44, 8):
            for i in (3, 10):
                box(x + i, y, 4, 5, YELLOW if (y + i + x) % 3 else BLACK)
    box(0, 50, W, 10, GREY); box(50, 6, 8, 8, WHITE); put(MAN, 28, 45); box(12, 34, 1, 16, BLACK); box(10, 31, 5, 4, YELLOW); return im


if __name__ == "__main__":
    out = Path(sys.argv[1])
    for f in (jump, block, cave, stars, room, street):
        f().resize((W * DOT, H * DOT), Image.NEAREST).save(out / f"g-{f.__name__}.png")
