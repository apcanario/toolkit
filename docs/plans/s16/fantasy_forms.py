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
    left, right, mid, amp = 12 + wide * 1.9, w - wide * 10, h * .55, h * .285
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


def month(w=230, h=128, days=31, wide=3.5):
    """The frame of a number: one strand that goes round two times and crosses itself 31 times, one time for each day."""
    b, n = Block(w, h), 5200
    k = np.linspace(0, 1, n, endpoint=False)
    e, th = 3.4, TAU * 2 * k - np.pi / 2
    c, s = np.cos(th), np.sin(th)
    r = (np.abs(c) ** e + np.abs(s) ** e) ** (-1 / e)
    m = 8.5
    x, y = (w / 2 - m) * r * c, (h / 2 - m) * r * s
    # the crossings are at even steps of the way, not of the angle
    step = np.hypot(np.gradient(x), np.gradient(y))
    way = np.cumsum(step) / step.sum() * 2
    ph = np.pi * days * way
    nx, ny = np.gradient(y), -np.gradient(x)
    q = np.hypot(nx, ny)
    a = 4.3 * np.sin(ph)
    x, y = w / 2 + x + nx / q * a, h / 2 + y + ny / q * a
    p = np.c_[x, y]
    b.strand(np.vstack([p, p[:30]]), np.full(n + 30, wide * .82), np.append(np.cos(ph), np.cos(ph)[:30]) * -1, lift=1.5, round_=.85, gap=1.1, apart=12, loop=True)
    return b


def rosette(p, q, size=132, R=.262, a=.150, wide=.034, turn=-np.pi / 2):
    """One strand, closed, with p bows: it goes round q times. 4 bows are a day, 7 a week, 12 a year."""
    b, n = Block(size, size), 700 * q
    k = np.linspace(0, 1, n, endpoint=False)
    th = TAU * q * k
    r = size * (R + a * np.cos(p * th / q))
    pts = np.c_[size / 2 + r * np.cos(th + turn), size / 2 + r * np.sin(th + turn)]
    z = np.sin(p * th / q)
    b.strand(np.vstack([pts, pts[:20]]), np.full(n + 20, size * wide), np.concatenate([z, z[:20]]), lift=2.0, round_=.72, gap=1.4, skin=skin(), apart=size * .12, loop=True)
    return b


def disc(size=112):
    """The stone that goes before the light: a low dome, a line, and a plait of nine bows in its rim."""
    b = Block(size, size)
    yy, xx = np.mgrid[0:size * SS, 0:size * SS] / SS
    r = np.hypot(xx - size / 2, yy - size / 2) / (size / 2 - 1.5)
    k = rosette(16, 5, size, R=.405, a=.036, wide=.0165)
    dome = np.where(r < 1, 3 + size * .06 * np.sqrt(np.clip(1 - (r / .66) ** 2, 0, 1)), 0)
    dome -= 1.5 * np.clip(1 - np.abs(r - .69) / .018, 0, 1) + 1.3 * np.clip(1 - np.abs(r - .955) / .016, 0, 1)
    b.H = np.where(k.solid, dome + k.H * .62, dome).astype(np.float32)
    b.H = np.where((r > .72) & (r < .93) & ~k.solid, b.H - 1.2, b.H).astype(np.float32)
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


def sea(w=300, h=78):
    """Slow water: rows of waves, one before the other, each with lines that follow its crest."""
    b = Block(w, h)
    x = np.linspace(-6, w + 6, 400)
    for i in range(5):
        L, amp = 78 + i * 13, 3.2 + i * .75
        ph = TAU * x / L + i * 2.1
        y = 8 + i * 14.5 - amp * (np.abs(np.sin(ph / 2)) ** .8 * 2 - 1)  # a crest is sharp, a hollow is round
        b.form(list(zip(x, y)) + [(w + 6, h + 6), (-6, h + 6)], high=4.2, soft=7, base=.6 + i * 1.7, power=.7)
        for j in (1, 2):
            b.line(list(zip(x, y + 1 + j * (3.6 + i * .3))), 1.1, 1.7)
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
