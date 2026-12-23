#!/usr/bin/env python3
"""The markup of the handpan in five looks that have a drawing in it: python3 docs/plans/i2/forms.py [academy wado rlx eightbit fantasy]
fantasy needs numpy, scipy and Pillow; the others need nothing. The CSS and the script of each look are written by hand."""
import base64
import sys
from math import cos, hypot, pi, sin, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
UI = HERE.parents[2] / "ui"
FIELD = '<button data-el="field"{centre} class="{css}">{inside}</button>'
NAME = '<span data-el="note"></span><span data-el="octave" class="{oct}"></span>'
TUNING = '<p data-el="tuning" class="{css}"></p>'


def field(css, inside, centre=False):
    return FIELD.format(css=css, inside=inside, centre=" data-centre" if centre else "")


def write(folder, name, text):
    (UI / folder / "instruments" / name).write_text(text + "\n", "utf-8")
    print(folder, name, len(text))


def n(v):
    return f"{v:.1f}".rstrip("0").rstrip(".") or "0"


def soft(points, closed=True):
    """A path through the middles of the sides, each corner a curve: the hand of the site's relief."""
    mid = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    ms = [mid(a, points[(i + 1) % len(points)]) for i, a in enumerate(points)]
    return f"M{n(ms[-1][0])} {n(ms[-1][1])}" + "".join(f"Q{n(p[0])} {n(p[1])} {n(m[0])} {n(m[1])}" for p, m in zip(points, ms)) + "z"


# ---- academy: the back of a tortoise. Hermes made the first lyre of one. Nine plates, each with its own rings of growth ----
W, H = 300, 320
CENTRE = [(118, 112), (182, 112), (202, 160), (182, 208), (118, 208), (98, 160)]
TOP = [(120, 26), (180, 26), (194, 70), (182, 112), (118, 112), (106, 70)]
FOOT = [(118, 208), (182, 208), (196, 252), (178, 298), (122, 298), (104, 252)]
RIGHT = [
    [(182, 208), (196, 252), (178, 298), (224, 282), (256, 250), (274, 214)],   # low
    [(182, 112), (202, 160), (182, 208), (274, 214), (282, 160), (274, 106)],
    [(180, 26), (194, 70), (182, 112), (274, 106), (258, 68), (226, 38)],       # high
]


def flip(poly):
    return [(W - x, y) for x, y in poly]


# low to high: the foot, then left and right in turn, then the head
PLATES = [CENTRE, FOOT, flip(RIGHT[0]), RIGHT[0], flip(RIGHT[1]), RIGHT[1], flip(RIGHT[2]), RIGHT[2], TOP]


def core(poly):
    return sum(p[0] for p in poly) / len(poly), sum(p[1] for p in poly) / len(poly)


def turned(poly):
    """In order round the core, so that a plate written in another order has no crossing."""
    from math import atan2
    x, y = core(poly)
    return sorted(poly, key=lambda p: atan2(p[1] - y, p[0] - x))


def academy():
    groups = boxes = ""
    for i, plate in enumerate(PLATES):
        poly = turned(plate)
        cx, cy = core(poly)
        cut = [(cx + (x - cx) * .965, cy + (y - cy) * .965) for x, y in poly]
        lines = "".join(f'<path d="{soft([(cx + (x - cx) * k, cy + (y - cy) * k) for x, y in poly])}"/>' for k in (.5, .66, .82, .97))
        groups += f'<g class="plate" style="--o:{n(cx)}px {n(cy)}px"><path class="floor" d="{soft(cut)}"/><g class="grow">{lines}</g></g>'
        x0, y0, x1, y1 = min(p[0] for p in cut), min(p[1] for p in cut), max(p[0] for p in cut), max(p[1] for p in cut)
        shape = ", ".join(f"{n((x - x0) / (x1 - x0) * 100)}% {n((y - y0) / (y1 - y0) * 100)}%" for x, y in cut)
        boxes += (f".scute:nth-of-type({i + 1}) {{ left: {n(x0 / W * 100)}%; top: {n((y0 + 16) / 344 * 100)}%; width: {n((x1 - x0) / W * 100)}%; height: {n((y1 - y0) / 344 * 100)}%; "
                  f"--x: {n((cx - x0) / (x1 - x0) * 100)}%; --y: {n((cy - y0) / (y1 - y0) * 100)}%; clip-path: polygon({shape}); }}\n")
    # what goes out from under the shell: a head, four feet and a tail, each three lines round its core
    out = ""
    for poly in ([(136, 14), (142, -8), (150, -14), (158, -8), (164, 14)], [(238, 32), (268, 10), (284, 20), (278, 48), (262, 62)], [(262, 258), (282, 272), (284, 300), (264, 304), (236, 288)], [(142, 306), (158, 306), (150, 326)]):
        for one in [poly] + ([flip(poly)] if poly[0][0] > 200 else []):
            cx, cy = core(one)
            for k in (1, .55):
                out += f'<path d="{soft([(cx + (x - cx) * k, cy + (y - cy) * k) for x, y in one])}"/>'
    shell = f'<svg class="shell" viewBox="0 -16 {W} 344" aria-hidden="true"><g class="limbs">{out}</g><path class="rim" d="{soft([(150, 16), (232, 24), (276, 88), (294, 160), (276, 232), (232, 296), (150, 308), (68, 296), (24, 232), (6, 160), (24, 88), (68, 24)])}"/>{groups}</svg>'
    inside = f'<span class="mark">{NAME.format(oct="low")}</span>'
    write("fronts/academy", "handpan.html", f'<div data-el="handpan" class="tile red lab">{TUNING.format(css="h")}<div class="carapace">{shell}{field("scute", inside, True)}{field("scute", inside)}</div></div>')
    return boxes


# ---- wado: the floor of a kata. Nine places on its line, and a foot ----
FOOT_OF = ('<svg class="sole" viewBox="0 3 23 45" aria-hidden="true"><path d="M11 15C5 15 2 19 2 24c0 5 3 8 3 13 0 5 2 9 6 9s6-4 5-9c0-5 4-8 4-13 0-5-3-9-9-9z"/>'
           '<circle cx="4" cy="11.5" r="2.3"/><circle cx="8" cy="8.5" r="2.3"/><circle cx="12.5" cy="7.5" r="2.4"/><circle cx="18" cy="8" r="3.2"/></svg>')


def wado():
    line = '<svg class="kata" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 88V12M15 88H85M15 12H85M50 50L79 32M50 50L21 32"/><path class="way" d=""/></svg>'
    waves = '<svg class="waves" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true"><path d="M-5 60C60 20 120 90 190 50S290 60 310 40M-5 150C70 110 140 190 210 140S290 160 310 130M-5 240C60 210 130 280 200 235S290 250 310 220" vector-effect="non-scaling-stroke"/></svg>'
    inside = f'<i class="tread">{FOOT_OF}</i><span class="call">{NAME.format(oct="deg")}</span>'
    write("fronts/wado", "handpan.html", f'<div data-el="handpan" class="tile red aqua dojo">{waves}{TUNING.format(css="title")}<div class="yard">{line}{field("place from", inside, True)}{field("place", inside)}</div></div>')


# ---- rlx: a rack of nine balls on the table. A ball is whole dots ----
def rows_of(size, r, cx, cy, test=lambda x, y: True):
    out = ""
    for y in range(size):
        run = [x for x in range(size) if hypot(x + .5 - cx, y + .5 - cy) <= r and test(x, y)]
        if run:
            out += f"M{run[0]} {y}h{run[-1] - run[0] + 1}v1H{run[0]}z"
    return out


def rlx():
    d = 24
    ball = (f'<svg class="orb" viewBox="0 0 {d} {d}" aria-hidden="true"><path class="rim" d="{rows_of(d, 12, 12, 12)}"/><path class="skin" d="{rows_of(d, 11, 12, 12)}"/>'
            f'<path class="low" d="{rows_of(d, 11, 12, 12, lambda x, y: hypot(x + .5 - 11, y + .5 - 10) > 10.6)}"/><path class="hi" d="M6 4h4v1h-4zM5 5h3v1h-3zM4 6h2v2h-2z"/>'
            f'<path class="white-of" d="{rows_of(d, 6.6, 12, 12)}"/></svg>')
    inside = f'<i class="shade"></i><i class="ball-of">{ball}</i><span class="no">{NAME.format(oct="tiny")}</span>'
    corner = "".join(f'<i class="bag b{i}"></i>' for i in range(1, 5))
    write("fronts/rlx", "handpan.html", f'<div data-el="handpan" class="tile cloth">{corner}{TUNING.format(css="head sign-of")}<div class="diamond">{field("cue-of", inside, True)}{field("shot", inside)}</div></div>')


# ---- eightbit: eight windows and a door. Who lives there sings ----
def eightbit():
    sys.path.insert(0, str(HERE.parent / "s16"))
    import eightbit as made
    import eightbit_sprites as sprites
    sprites.NOTE_UP = "..#.\n..##\n..#.\n..#.\n###.\n###.\n"
    who = '<i class="singer w1">' + made.s("dancer", "one") + made.s("dancer2", "two") + '</i><i class="singer w2">' + made.s("writer") + '</i><i class="singer w3">' + made.s("runner") + '</i><i class="singer w4">' + made.s("cat") + '</i>'
    note = made.s("note_up", "tune")
    window = f'<i class="hole">{who}<i class="roll"></i></i>{note}<span class="sill">{NAME.format(oct="nr")}</span>'
    door = f'<i class="hole">{made.s("porter", "one")}{made.s("porter2", "two")}{made.s("cat")}<i class="roll"></i></i>{note}<span class="sill">{NAME.format(oct="nr")}</span>'
    write("concepts/eightbit", "handpan.html", f'<div data-el="handpan" class="lot rust choir"><div class="cells"><i class="eaves"></i>{field("arch flat door-of", door, True)}{field("arch flat", window)}<p data-el="tuning" class="plaque"></p></div></div>')


# ---- fantasy: two strands of alabaster that make eight eyes, and a flame behind each ----
def fantasy():
    sys.path.insert(0, str(HERE.parent / "s16"))
    import numpy as np
    from fantasy_carve import Block, webp
    from fantasy_forms import skin
    size, tau = 330, 2 * np.pi
    b, m = Block(size, size), 1700
    k = np.linspace(0, 1, m, endpoint=False)
    # the eyes are where the fields are: the first is a sixteenth of a turn from the foot
    th = tau * k
    for side in (1, -1):
        r = size * .362 + side * size * .094 * np.cos(4 * (th - tau / 16))
        pts = np.c_[size / 2 + r * np.sin(th), size / 2 + r * np.cos(th)]
        z = side * np.sin(4 * (th - tau / 16))
        b.strand(np.vstack([pts, pts[:20]]), np.full(m + 20, size * .0235), np.concatenate([z, z[:20]]), lift=2.4, round_=.8, gap=1.5, skin=skin(), apart=26, tag=0 if side > 0 else 5e4, loop=True)
    data = webp(b.day(scale=1.3, rough=0), 22, 46)
    print("carving", len(data))
    css = UI / "concepts/fantasy/instruments/handpan.css"
    start = "/* the carving, written by docs/plans/i2/forms.py */"
    text = css.read_text("utf-8").split(start)[0] if css.exists() else ""
    css.write_text(f"{text}{start}\n.wreath {{ background-image: url(data:image/webp;base64,{base64.b64encode(data).decode()}); }}\n", "utf-8")
    inside = f'<i class="spill-of"></i><i class="fire-of"></i><i class="spark"></i><i class="spark"></i><i class="spark"></i><span class="rune">{NAME.format(oct="deg")}</span>'
    moon = f'<i class="spill-of"></i><i class="fire-of"></i><i class="cover-of day c-three"></i><i class="cover-of dark c-three-dark"></i><i class="spark"></i><i class="spark"></i><i class="spark"></i><span class="rune">{NAME.format(oct="deg")}</span>'
    write("concepts/fantasy", "handpan.html", f'<div data-el="handpan" class="block lamp-of"><i class="skin vein"></i>{TUNING.format(css="title")}<div class="wheel"><i class="well"></i>{field("eye moon-of", moon, True)}{field("eye", inside)}<i class="wreath day"></i><i class="wreath day near-of"></i></div></div>')


if __name__ == "__main__":
    asked = sys.argv[1:] or ["academy", "wado", "rlx", "eightbit", "fantasy"]
    for name in asked:
        got = globals()[name]()
        if name == "academy":  # the places of the plates are in its CSS, between two marks
            css = UI / "fronts/academy/instruments/handpan.css"
            a, z = "/* the plates, written by docs/plans/i2/forms.py */\n", "/* end of the plates */\n"
            text = css.read_text("utf-8")
            css.write_text(text[:text.index(a)] + a + got + text[text.index(z):], "utf-8")
