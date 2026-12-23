"""What is carved in the lamp of the look `fantasy`: one serpent, the sea, the moon and the lamp itself. Each function gives a Block of fantasy_carve.py."""
import numpy as np
from fantasy_carve import SS, Block

TAU = 2 * np.pi


def curve(points, n=16, closed=True):
    """A soft line through the points (Catmull-Rom)."""
    p = np.asarray(points, float)
    q = np.vstack([p[-1:], p, p[:2]]) if closed else np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(1, len(q) - 2):
        t = np.linspace(0, 1, n, endpoint=False)[:, None]
        a, b, c, d = q[i - 1:i + 3]
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(out + ([] if closed else [p[-1:]]))


def skin(pitch=1.75, deep=.44):
    """The back of the serpent, in few strokes of the chisel: a line in the middle, and from it one long cut to each side. Sizes are parts of the width."""
    def cut(s, t, w):
        r = np.abs(t)
        fine = np.clip((w - 1.9) / 1.6, 0, 1)  # too thin to cut
        u = s / (pitch * np.maximum(w, 1.2)) + r * 1.15  # the cuts lean back
        f = np.abs(u - np.floor(u) - .5) * 2
        rib = np.clip((f - .60) / .40, 0, 1) * np.clip((.80 - r) / .16, 0, 1) * np.clip((r - .10) / .14, 0, 1)
        return w * deep * fine * rib
    return cut


def head(b, at, angle, size, flip=1, lift=3.2, tongue=False):
    """The head from the side. at: the end of the neck; size: half the width of the neck."""
    c, s = np.cos(angle), np.sin(angle)
    place = lambda pts: np.array([(at[0] + size * (x * c - y * flip * s), at[1] + size * (x * s + y * flip * c)) for x, y in pts])
    jaw = [(-.6, .55), (.7, 1.32), (2.2, 1.42), (3.7, 1.05), (4.9, .86), (5.7, .98), (6.05, .62), (5.3, .34), (3.8, .34), (2.0, .3), (.6, .1)]
    skull = [(-1.1, -.98), (.3, -1.22), (1.5, -1.95), (2.7, -2.0), (3.7, -1.42), (4.9, -1.08), (5.9, -1.12), (6.75, -1.55), (7.3, -1.0), (6.95, -.2), (5.9, .02), (4.3, .06), (2.7, .3), (1.2, .92), (-.2, .98), (-1.1, .9)]
    b.form(place(curve(jaw)), high=size * .8, soft=size * .75, base=lift * .5, moat=1.2)
    b.form(place(curve(skull)), high=size * 1.05, soft=size * 1.0, base=lift, moat=1.2)
    # the lappet: a tendril from the back of the head
    n = 60
    t = np.linspace(0, 1, n)
    lap = place(curve([(1.3, -1.5), (-.2, -2.3), (-1.9, -2.75), (-3.1, -2.2), (-3.0, -1.35), (-2.3, -1.45)], 12, False))
    b.strand(lap, size * (.50 - .36 * np.linspace(0, 1, len(lap))), np.full(len(lap), .6), lift=lift * .6, round_=.9, gap=1, tag=5e4)
    # the eye: an almond, its point to the nose
    eye = [(1.35, -.92), (1.95, -1.42), (2.75, -1.42), (3.95, -.82), (2.9, -.62), (1.95, -.6)]
    b.form(place(curve(eye)), high=size * .42, soft=size * .16, cut=True)
    ball = [(2.0 + .42 * np.cos(a) * 1.15, -1.0 + .36 * np.sin(a)) for a in np.linspace(0, TAU, 24, endpoint=False)]
    b.form(place([(x + .35, y) for x, y in ball]), high=size * .55, soft=size * .3, base=lift + size * .62)
    for cut in ([(1.0, -.3), (2.3, -.22), (3.6, -.36), (5.0, -.5), (6.3, -.66)], [(.1, -.75), (.7, -.2), (.6, .5)], [(-.5, -.8), (0, -.2), (-.1, .6)]):
        b.line(place(curve(cut, 14, False)), wide=max(.8, size * .13), deep=size * .3)
    b.form(place([(6.72 + .15 * np.cos(a), -.98 + .13 * np.sin(a)) for a in np.linspace(0, TAU, 14, endpoint=False)]), high=size * .4, soft=size * .1, cut=True)
    return place


def knot(size=236, p=8, q=3, turn=2.05, R=.372, a=.092, wmax=.034):
    """The serpent as a ring of three turns, eight bows, each crossing over and then under. Its neck leaves the ring, and the head lies in the middle, before the flame."""
    b, n, m = Block(size, size), 3000, 420
    k = np.linspace(0, 1, n)
    th = TAU * q * k * .985
    r = R - a * np.cos(p * th / q)
    z = -np.sin(p * th / q)
    back = np.linspace(-3.5, 0, m, endpoint=False)
    u = 1 + back / 3.5
    inward = .085 + (R - a - .085) * (u ** 1.15) * (1 + .22 * (1 - u) * u)
    r, th, z = np.concatenate([inward, r]), np.concatenate([back, th]), nd1(np.concatenate([np.linspace(1, -1, m), z]), 45)
    x, y = size / 2 + size * r * np.cos(th + turn), size / 2 + size * r * np.sin(th + turn)
    x, y = nd1(x, 6), nd1(y, 6)
    k = np.linspace(0, 1, n + m)
    w = size * wmax * (.86 + .3 * np.exp(-((k - .22) / .16) ** 2)) * (1 - .80 * k ** 2.2)
    b.strand(np.c_[x, y], w, z, lift=2.3, round_=.66, gap=1.5, skin=skin(), apart=size * .2)
    head(b, (x[0], y[0]), np.arctan2(y[0] - y[20], x[0] - x[20]) - .12, w[0] * 1.0, flip=-1, lift=2.6)
    return b


def frieze(w=560, h=96, waves=5, wide=7.4):
    """The serpent along the shore: it goes there and comes back over itself."""
    b, n = Block(w, h), 3400
    left, right, mid, amp = 26, w - 74, h * .55, h * .285
    L = right - left
    k = np.linspace(0, 1, n)
    s = k * 1.955 * L
    out = s < L
    x = np.where(out, right - s, left + (s - L))
    phase = np.pi * waves * (right - x) / L
    calm = np.clip(s / 60, 0, 1) ** .7  # the neck comes out level
    y = mid - np.where(out, calm, -1) * amp * np.sin(phase) - np.where(out, (1 - np.clip(s / 90, 0, 1)) ** 2 * 6, 0)
    z = np.where(out, 1, -1) * np.cos(phase) * np.clip(np.abs(s - L) / 40, 0, 1)
    x, y = nd1(x - np.exp(-((s - L) / 22) ** 2) * 14, 16), nd1(y, 16)
    wd = wide * (.92 + .16 * np.exp(-((k - .22) / .14) ** 2)) * (1 - .78 * k ** 2.1)
    b.strand(np.c_[x, y], wd, z, lift=2.2, round_=.7, gap=1.5, skin=skin(), apart=40)
    head(b, (x[0], y[0]), .06, wd[0] * 1.06, flip=1, lift=2.6)
    return b


def beads(w=230, h=128, n=31):
    """A cord of beads round a window, one for each day of a month."""
    b = Block(w, h)
    e, k = 3.2, np.linspace(0, 1, 2400, endpoint=False)
    c, s = np.cos(TAU * k - np.pi / 2), np.sin(TAU * k - np.pi / 2)
    r = (np.abs(c) ** e + np.abs(s) ** e) ** (-1 / e)
    x, y = w / 2 + (w / 2 - 8) * r * c, h / 2 + (h / 2 - 8) * r * s
    along = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(y)))])
    b.strand(np.c_[np.append(x, x[0]), np.append(y, y[0])], np.full(2401, 1.5), np.full(2401, -1.), lift=.6, round_=.9, apart=30, loop=True)
    for i in range(n):
        j = np.searchsorted(along, along[-1] * i / n)
        big = 6.2 if i == 0 else 4.1
        a = np.linspace(0, TAU, 28, endpoint=False)
        b.form([(x[j] + big * np.cos(q), y[j] + big * np.sin(q)) for q in a], high=big * .8, soft=big * .72, base=1, power=.8, moat=1)
    return b


def braid(turns, w=46, pitch=30, wide=3.6):
    """A plait of `turns` eyes, closed at both ends: how high the water comes."""
    h = int(turns * pitch + 18)
    b, n = Block(w, h), 700 * turns
    k = np.linspace(0, 1, n, endpoint=False)
    # up on one side, down on the other
    up = k < .5
    v = np.where(up, k * 2, 2 - k * 2)
    y = h - 9 - v * (h - 18)
    ph = v * np.pi * turns
    x = w / 2 + np.where(up, 1, -1) * np.sin(ph) * (w / 2 - wide * 1.9)
    z = np.where(up, 1, -1) * np.cos(ph) * np.clip(np.minimum(v, 1 - v) * turns * 5, 0, 1)
    x, y = [nd1(np.concatenate([q, q, q]), 9)[n:2 * n] for q in (x, y)]
    p = np.c_[x, y]
    b.strand(np.vstack([p, p[:12]]), np.full(n + 12, wide), np.concatenate([z, z[:12]]), lift=1.7, round_=.75, gap=1.3, skin=skin(), apart=16, loop=True)
    return b


def moon(size=112, pits=True):
    """The moon as a dome, its seas a little lower, and a line round it."""
    b = Block(size, size)
    yy, xx = np.mgrid[0:size * SS, 0:size * SS] / SS
    r = np.hypot(xx - size / 2, yy - size / 2) / (size / 2 - 3)
    b.H = np.where(r < 1, 3 + size * .085 * np.sqrt(np.clip(1 - r ** 2, 0, 1)), 0).astype(np.float32)
    c = lambda x, y, rx, ry, seed: curve([(size * (x + rx * np.cos(a) * (1 + .22 * np.sin(3 * a + seed))), size * (y + ry * np.sin(a) * (1 + .18 * np.cos(2 * a + seed)))) for a in np.linspace(0, TAU, 9, endpoint=False)], 10)
    for x, y, q in () if not pits else ((.36, .40, .055), (.58, .30, .03), (.62, .60, .042), (.42, .70, .024), (.27, .58, .02)):
        b.form(c(x, y, q, q, 0), high=1.7, soft=2.2, cut=True, power=.8)
    edge = np.clip(1 - np.abs(r - .93) / .02, 0, 1)
    b.H -= (1.3 * edge).astype(np.float32)
    return b


def sun(size=132):
    """Day: a disc and sixteen flames, straight and bent in turn."""
    b, c = Block(size, size), size / 2
    for i in range(16):
        a, bent = TAU * i / 16, i % 2
        tip, foot, half = size * (.485 if not bent else .43), size * .20, size * (.040 if not bent else .034)
        t = np.linspace(0, 1, 30)
        rad = foot + (tip - foot) * t
        ang = a + (bent * .11 * np.sin(t * TAU * .95))
        b.strand(np.c_[c + rad * np.cos(ang), c + rad * np.sin(ang)], half * (1 - t) ** .75 + .35, np.zeros(30), lift=1, round_=.75, gap=.8, tag=i * 1e3)
    disc = [(c + size * .205 * np.cos(q), c + size * .205 * np.sin(q)) for q in np.linspace(0, TAU, 80, endpoint=False)]
    b.form(disc, high=6.5, soft=size * .15, base=1.5, power=.55, moat=1.4)
    b.line([(c + size * .165 * np.cos(q), c + size * .165 * np.sin(q)) for q in np.linspace(0, TAU, 90)], 1.1, 1.8)
    for i in range(16):
        q = TAU * (i + .5) / 16
        b.line([(c + size * v * np.cos(q + (v - .05) * 2.2), c + size * v * np.sin(q + (v - .05) * 2.2)) for v in np.linspace(.055, .15, 9)], 1.0, 1.5)
    return b


def seven(size=132):
    """Week: seven moons round a crescent."""
    b, c = Block(size, size), size / 2
    ang = np.linspace(0, TAU, 200)
    b.strand(np.c_[c + size * .37 * np.cos(ang), c + size * .37 * np.sin(ang)], np.full(200, 1.3), np.full(200, -1.), lift=1, round_=1)
    for i in range(7):
        q = TAU * i / 7 - np.pi / 2
        x, y, r = c + size * .37 * np.cos(q), c + size * .37 * np.sin(q), size * .085
        o = [(x + r * np.cos(v), y + r * np.sin(v)) for v in np.linspace(0, TAU, 50, endpoint=False)]
        b.form(o, high=4.5, soft=r, base=1.5, power=.5, moat=1.6)
        off = (i - 3) / 3.0  # it grows and it wanes
        if abs(off) > .05:
            b.form([(x + r * .80 * np.cos(v) + 0, y + r * .80 * np.sin(v)) for v in np.linspace(np.pi / 2, 3 * np.pi / 2, 30)] + [(x + r * .80 * (1 - abs(off)) * -np.cos(v) * -1, y + r * .80 * np.sin(v)) for v in np.linspace(3 * np.pi / 2, np.pi / 2, 30)] if off < 0 else
                   [(x - r * .80 * np.cos(v), y + r * .80 * np.sin(v)) for v in np.linspace(np.pi / 2, 3 * np.pi / 2, 30)] + [(x - r * .80 * (1 - abs(off)) * np.cos(v), y + r * .80 * np.sin(v)) for v in np.linspace(3 * np.pi / 2, np.pi / 2, 30)], high=2.6, soft=1.2, cut=True)
    v = np.linspace(-2.25, 2.25, 60)
    R, f = size * .20, .40
    outer = [(c - R * np.cos(q) - size * .0, c + R * np.sin(q)) for q in v]
    inner = [(c + R * f - R * .80 * np.cos(q) * 1.0, c + R * .80 * np.sin(q)) for q in np.linspace(2.45, -2.45, 60)]
    b.form(outer + inner, high=6, soft=size * .055, base=1.5, power=.55)
    return b


def twelve(size=132):
    """Year: a star of twelve, two and two over and under, in a ring of twelve pits."""
    b, c = Block(size, size), size / 2
    n = 1600
    k = np.linspace(0, 1, n, endpoint=False)
    p, q = 12, 5
    th = TAU * q * k
    r = size * (.262 + .118 * np.cos(p * th / q))
    pts = np.c_[c + r * np.cos(th + .13), c + r * np.sin(th + .13)]
    z = np.sin(p * th / q)
    b.strand(np.vstack([pts, pts[:20]]), np.full(n + 20, size * .0185), np.concatenate([z, z[:20]]), lift=1.4, round_=.9, gap=1.1, apart=20, loop=True)
    ang = np.linspace(0, TAU, 240)
    b.strand(np.c_[c + size * .455 * np.cos(ang), c + size * .455 * np.sin(ang)], np.full(240, size * .028), np.zeros(240), lift=1, round_=.7, tag=9e5, loop=True)
    for i in range(12):
        a = TAU * i / 12 + .13
        o = [(c + size * .455 * np.cos(a) + 1.9 * np.cos(v), c + size * .455 * np.sin(a) + 1.9 * np.sin(v)) for v in np.linspace(0, TAU, 20, endpoint=False)]
        b.form(o, high=2.4, soft=.9, cut=True)
    o = [(c + size * .085 * np.cos(v), c + size * .085 * np.sin(v)) for v in np.linspace(0, TAU, 60, endpoint=False)]
    b.form(o, high=5, soft=size * .085, base=1.5, power=.5)
    return b


def sea(w=300, h=132):
    """The strait: rows of waves, one before the other, and the serpent that goes through them."""
    b = Block(w, h)
    m = moon(46, False)
    mx, my = int(w * .80 - 23) * SS, 2 * SS
    b.H[my:my + 46 * SS, mx:mx + 46 * SS] = m.H * .8
    top = lambda i, x: h * .47 + i * 13.5 + 3.4 * np.sin(x / (15.5 + i * 2.2) + i * 1.9) ** 1 - 3.2 * np.abs(np.sin(x / (15.5 + i * 2.2) / 2 + i * .95 + .4)) ** 3
    x = np.linspace(-6, w + 6, 260)

    def row(i):
        y = top(i, x)
        b.form(list(zip(x, y)) + [(w + 6, h + 6), (-6, h + 6)], high=3.2, soft=5, base=.6 + i * 1.5, power=.5)
        for j in (1, 2, 3):
            b.line(list(zip(x, y + 1.6 + j * 2.6)), .8, 1.1)
    row(0)
    # a boat that comes home: a hull with a high stem and stern, a mast, one square sail with the wind in it
    x0, y0 = w * .33, h * .44
    b.strand(curve([(x0 - 58, y0 - 24), (x0 - 52, y0 - 12), (x0 - 36, y0 + 5), (x0, y0 + 11), (x0 + 36, y0 + 5), (x0 + 52, y0 - 12), (x0 + 58, y0 - 24)], 14, False), 6.4 * np.concatenate([np.linspace(.42, 1, 42), np.linspace(1, .42, 43)]), np.zeros(85), lift=2, round_=.8, gap=1.2)
    for v in (-2.2, 1.6):
        b.line(curve([(x0 - 47, y0 - 9 + v), (x0 - 34, y0 + 4 + v), (x0, y0 + 10 + v), (x0 + 34, y0 + 4 + v), (x0 + 47, y0 - 9 + v)], 14, False), .9, 1.8)
    b.strand(np.linspace((x0, y0 + 4), (x0, y0 - 55), 12), np.linspace(1.9, 1.5, 12), np.zeros(12), lift=1.4, round_=.8, tag=3e4)
    sail = lambda f: [(x0 - 27 * f, y0 - 48 * f - 4), (x0, y0 - 45 * f - 4), (x0 + 27 * f, y0 - 48 * f - 4), (x0 + 25 * f, y0 - 28), (x0 + 30 * f, y0 - 9), (x0, y0 - 4), (x0 - 30 * f, y0 - 9), (x0 - 25 * f, y0 - 28)]
    b.form(curve(sail(1), 14), high=6, soft=11, base=2.2, power=.8, moat=1)
    b.strand(np.linspace((x0 - 31, y0 - 51), (x0 + 31, y0 - 51), 12), np.full(12, 1.8), np.zeros(12), lift=3.6, round_=.8, tag=4e4)
    for v in (-15, -5, 5, 15):
        b.line(curve([(x0 + v, y0 - 48), (x0 + v * .92, y0 - 28), (x0 + v * 1.12, y0 - 7)], 12, False), .9, 1.5)
    row(1)
    row(2)
    row(3)
    row(4)
    return b


def lantern(w=112, h=150):
    """The lamp itself: a ring, a cap, a body with three windows, a foot."""
    b, c = Block(w, h), w / 2
    o = lambda x, y, r, ry=None: [(x + r * np.cos(v), y + (ry or r) * np.sin(v)) for v in np.linspace(0, TAU, 60, endpoint=False)]
    a = np.linspace(0, TAU, 80)
    b.strand(np.c_[c + 9 * np.cos(a), 12 + 9 * np.sin(a)], np.full(80, 2.1), np.zeros(80), lift=1, round_=.9, loop=True)
    b.form(curve([(c - 5, 22), (c + 5, 22), (c + 7, 27), (c - 7, 27)]), high=5, soft=4, base=1)
    dome = [(c + s * x, y) for s, side in ((-1, 1), (1, -1)) for x, y in [(43, 60), (40, 52), (31, 42), (19, 35), (10, 29), (5, 25)][::side]]
    b.form(dome, high=9, soft=17, base=1, power=.6)
    for i in (-3, -2, -1, 0, 1, 2, 3):
        b.line([(c + i * (1.4 + 10.6 * v ** .8), 28 + 30 * v) for v in np.linspace(0, 1, 14)], 1.1, 1.8)
    box = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    b.form(box(c - 46, 60, c + 46, 67), high=6, soft=3, base=1.5, moat=1)
    b.form(box(c - 40, 67, c + 40, 129), high=7.5, soft=12, base=1, power=.55)
    b.form(box(c - 46, 129, c + 46, 136), high=6, soft=3, base=1.5, moat=1)
    b.form([(c - 38, 136), (c + 38, 136), (c + 30, 144), (c - 30, 144)], high=5, soft=4, base=1, moat=.8)
    for x, half in ((c - 27, 8), (c, 12), (c + 27, 8)):
        arch = [(x - half, 124), (x - half, 88)] + [(x - half * np.cos(v), 88 - half * 1.25 * np.sin(v)) for v in np.linspace(.1, np.pi - .1, 24)] + [(x + half, 88), (x + half, 124)]
        b.form(arch, high=7.5, soft=1.6, cut=True)
        b.line(arch + arch[:1], .9, 0)
    return b


def rope(period=22, h=11):
    """A twisted cord, one turn of it: it repeats."""
    b = Block(period * 5, h)
    for i in range(-1, 7):
        x0 = i * period
        for half in (0, .5):
            u = np.linspace(0, 1, 40)
            b.strand(np.c_[x0 + half * period + u * period * 1.0, h / 2 + (h / 2 - 2.4) * np.cos(np.pi * u)], np.full(40, 2.5) * (.35 + .65 * np.sin(np.pi * u) ** .6), np.sin(np.pi * u), lift=1.2, round_=.8, gap=.9, tag=(i * 2 + half * 2) * 1e3, apart=9)
    return b


def boss(size=44):
    """What a hand takes hold of: a round knob with a line, and nine cuts round it."""
    b, c = Block(size, size), size / 2
    yy, xx = np.mgrid[0:size * SS, 0:size * SS] / SS
    r = np.hypot(xx - c, yy - c) / (c - 2)
    b.H = np.where(r < 1, 2.5 + 3.2 * np.sqrt(np.clip(1 - r ** 6, 0, 1)) - 2.4 * np.exp(-((r - .62) / .07) ** 2) + 2.2 * np.sqrt(np.clip(1 - (r / .55) ** 2, 0, 1)), 0).astype(np.float32)
    for i in range(18):
        a = TAU * i / 18
        b.line([(c + (c - 2) * v * np.cos(a), c + (c - 2) * v * np.sin(a)) for v in (.76, 1.0)], .9, 1.8)
    return b


def nd1(v, by):
    from scipy.ndimage import gaussian_filter1d
    return gaussian_filter1d(v, by, mode="nearest")
