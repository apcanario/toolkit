#!/usr/bin/env python3
"""The surfaces of the second round, three grave versions of cut paper: python3 docs/plans/look-fantasy/grave.py [name ...]
a- ink and bone, blind embossing, a slit of light. b- boards and vellum, fine knife work. c- bark and moss, windows cut in steps.
One lamp for all: low, at the left, behind the last sheet. The light in front is weak and comes from the upper left."""
from PIL import ImageFilter

from light import *
from paper import fibres

BONE, INK = rgb(207, 198, 178), rgb(33, 33, 37)
OXBLOOD, SLATE, VELLUM = rgb(96, 38, 35), rgb(88, 90, 88), rgb(198, 180, 142)
BARK, MOSS, LICHEN = rgb(62, 50, 40), rgb(72, 76, 56), rgb(168, 165, 138)
LOW = ((0, (30, 17, 10)), (.3, (92, 50, 22)), (.6, (170, 108, 52)), (.85, (216, 164, 96)), (1.05, (236, 204, 150)))
DAYS = ("day", "night")


def lines(w, h, paths, wide=.6):
    """Thin lines with an even width, 0 to 1. paths: lists of points in CSS px; a third number of a point is its width."""
    k = 2
    im = Image.new("L", (int(w * RS * k), int(h * RS * k)), 0)
    d = ImageDraw.Draw(im)
    for p in paths:
        for a, b in zip(p[:-1], p[1:]):
            q = a[2] if len(a) > 2 else wide
            d.line([(a[0] * RS * k, a[1] * RS * k), (b[0] * RS * k, b[1] * RS * k)], fill=255, width=max(1, round(q * RS * k)))
            if q > 1:
                r = q * RS * k / 2
                d.ellipse([b[0] * RS * k - r, b[1] * RS * k - r, b[0] * RS * k + r, b[1] * RS * k + r], fill=255)
    return np.asarray(im.resize((int(w * RS), int(h * RS)), Image.BOX), np.float32) / 255


def relief(name, H, day, k=1., size=None, only=None):
    """Blind embossing: only the shadow and the shine, on a clear ground."""
    nx, ny, nz = normal(H)
    L = np.array((-.62, -.66, .42))
    L /= np.linalg.norm(L)
    v = (nx * L[0] + ny * L[1] + nz * L[2]) / L[2] - 1
    dark = np.clip(-v, 0, 1) * (.62 if day else .8) * k + .10 * np.clip(blur(H, 2) - H, 0, 1)
    shine = np.clip(v, 0, 1) * (.85 if day else .52) * k
    a = np.maximum(dark, shine)
    if only is not None:
        a = a * only
    c = np.where((shine > dark)[..., None], rgb(255, 252, 242) if day else rgb(214, 216, 222), rgb(58, 46, 36) if day else rgb(0, 0, 0))
    save(name, c, np.clip(a, 0, .92), 84, size)


def frame(w, h, r=0.):
    """How far a point is inside a rectangle with exact corners."""
    x, y = grid(w, h)
    dx, dy = np.minimum(x, w - x), np.minimum(y, h - y)
    if r:
        cx, cy = np.clip(r - dx, 0, None), np.clip(r - dy, 0, None)
        return np.where((cx > 0) & (cy > 0), r - np.hypot(cx, cy), np.minimum(dx, dy))
    return np.minimum(dx, dy)


def step(d, over=1.):
    return np.clip(d / over, 0, 1) ** 2 * (3 - 2 * np.clip(d / over, 0, 1))


def rule(d, at, wide=.5):
    return np.clip(1.2 - np.abs(d - at) / wide, 0, 1)


def skin(h, w, seed):
    """Calf vellum: clouds, fine veins, the pores of the hair side. About 1 in the middle."""
    v = np.exp(-(clouds(h, w, 42, seed) / .035) ** 2)
    return 1 + .016 * clouds(h, w, 40, seed + 2) - .055 * v - .05 * np.clip(noise(h, w, .9, seed + 3) - 1.3, 0, 2)


def tile(name, colour, seed, kind="cotton", q=64, k=1.):
    w = h = 200
    if kind == "vellum":
        t = skin(h, w, seed)
        out = np.broadcast_to(colour, t.shape + (3,)) * t[..., None]
    elif kind == "cloth":  # the cloth of a binding: a fine even weave
        x, y = grid(w, h)
        H = .22 * k * (np.sin(x * TAU / 1.25) * np.sin(y * TAU / 2) + np.sin(x * TAU / 2 + np.pi) * np.sin(y * TAU / 1.25)) + .10 * noise(h, w, 1.4, seed)
        out = matt(H, np.broadcast_to(colour, H.shape + (3,)) * (1 + .05 * clouds(h, w, 50, seed + 1))[..., None], True, ambient=.62, k=.1)
    else:
        f = fibres(h, w, seed)
        c = np.broadcast_to(colour, f.shape + (3,)) * (1 + .030 * f + .012 * clouds(h, w, 60, seed + 8))[..., None]
        out = matt(.10 * f, c, True, ambient=.66)
    save(name, out, q=q)


def cut(name, w, h, d, off, reach=1., lamp=None, front=(), q=78, states=("off", "on"), seed=5, over=1.8, base=0., slot=0.):
    """A hole that a knife has cut. d: how far a point is inside it. The lamp is low at the left; the edge that looks at it is bright. front: dark sheets that stand behind the hole, before the lamp."""
    x, y = grid(w, h)
    t = skin(h, w, seed)
    al = np.clip(d * 2 + .5, 0, 1)
    m = (d < 0).astype(np.float32)
    sh = np.maximum(blur(np.roll(m, (int(over * RS), int(over * .7 * RS)), (0, 1)), .8), .4 * blur(m, 1.2))
    lx, ly = lamp or (-.05 * w, 1.15 * h)
    v = base + (1.06 - base) * np.exp(-np.hypot(x - lx, y - ly) / (max(w, h) * 1.5 * reach))
    dark = off * (t * (1 - .62 * sh))[..., None]
    lit = ramp(v * t * (1 - .16 * sh), *LOW)
    for mask, tone in front:
        thr = blur(np.roll(mask, (int(1.6 * RS), int(1.1 * RS)), (0, 1)), .7)
        dark = mix(dark * (1 - .30 * thr)[..., None], off * tone * .62, mask)
        lit = mix(lit * (1 - .25 * thr)[..., None], ramp(v * tone * .62, *LOW) * .9, mask)
    # how thick the sheet is: that edge catches the lamp
    gy, gx = np.gradient(blur(np.clip(d, -2, 2), .3))
    n = np.hypot(gx, gy) + 1e-6
    face = np.clip((-(gx / n) * .6 * -1 * -1 + (gy / n) * .8), 0, 1)
    lit = mix(lit, rgb(246, 220, 172), .75 * np.exp(-(np.clip(d, 0, None) / .55) ** 2) * face)
    if slot:
        lit, al = mix(np.broadcast_to(rgb(38, 28, 18), lit.shape), lit, al), np.clip((d + slot) * 2 + .5, 0, 1)
    for s, c in (("off", dark), ("on", lit)):
        if s in states:
            save(f"{name}-{s}" if len(states) > 1 else name, c, al, q)


def brass(name, size, kind):
    """The dial stays brass, but it is old and flat: the disc of an instrument, with fine lines."""
    x, y = grid(size, size)
    x, y = x - size / 2, y - size / 2
    r, a = np.hypot(x, y), np.arctan2(y, x)
    R = size / 2 - 1
    q = r / R
    n = clouds(size, size, 14, 77)
    H = 2.2 * step(R - r, 2.2) + .05 * noise(size, size, 3, 5)
    if kind == "a":  # a thin ring, and in it the paper
        H = H - .5 * rule(r, R * .86, .4)
    if kind in "bc":  # from a lathe: a few true rings
        H = 2.2 * step(R - r, 2.2) - .7 * sum(rule(r, R * q_, .4) for q_ in ((.86, .82, .40) if kind == "b" else (.90, .30)))
        H = H - .5 * rule(np.abs(((a / TAU * 72) % 1) - .5) / 72 * TAU * r, 0, .3) * (q > .88) * (q < .96) * (kind == "b")
    old = np.clip(.44 + .035 * n, 0, .85)
    col = mix(np.broadcast_to(rgb(146, 112, 62), r.shape + (3,)), rgb(74, 62, 42), old)
    col = mix(col, rgb(196, 164, 104), .55 * np.exp(-((q - .97) / .03) ** 2))
    out = metal(H, col, rgb(214, 190, 142) * .34, warm=.10, spread=1.6, k=.12, tight=.6)
    al = np.clip((R - r) * 1.6 + .5, 0, 1)
    if kind == "a":
        al = al * np.clip((r - R * .80) * 1.6 + .5, 0, 1)
    save(name, out, al, 84)


ADDER = ([0, .25, .9, 2.0, 3.2, 4.4, 6.5, 9, 13], [.34, .56, .84, 1.12, 1.30, 1.18, .86, .84, 1])


def serpent_map(s=340, half=.0195, head=ADDER, **free):
    p, w, z, way, u = serpent(s, half=half, head=head, **free)
    at, t, k, on = strand(p, w, z, way, s, .3, 32)
    ww = np.where(on, w[k], 1)
    return p, w, z, way, u, at, t, k, on, ww


def scales(at, t, ww, way, tight=3.1):
    """Fine lines, as in a copper plate: two sets that cross, and none on the head."""
    g = way[-1] - at
    r = t / np.maximum(ww, .5)
    fine = np.where(g > 30, tight, tight * .72)
    a = sum(rule(np.abs(((at / fine + s * r * 1.25) % 1) - .5) * fine, fine / 2, .24) for s in (1, -1)) * np.where(g > 30, 1, .55) * step(g - 7, 6)
    middle = rule(np.abs(t), 0, .3) * (g < 22) * (g > 5)
    return np.clip(np.clip(a, 0, 1) * (np.abs(r) < .86) + .8 * middle, 0, 1)


def eyes(p, w, u, s):
    x, y = grid(s, s)
    i = int(np.argmin(np.abs(u - 2.5)))
    d = p[i] - p[i - 30]
    d = d / np.hypot(*d)
    out = np.zeros(x.shape)
    for side in (1, -1):  # a narrow slit at the side of the head
        ex, ey = p[i] + side * np.array([-d[1], d[0]]) * w[i] * .80
        along, across = (x - ex) * d[0] + (y - ey) * d[1], -(x - ex) * d[1] + (y - ey) * d[0]
        out = np.maximum(out, np.clip(1.4 - np.hypot(along / 1.25, across / .42), 0, 1))
    return out


def a_serpent():
    s = 340
    p, w, z, way, u, at, t, k, on, ww = serpent_map(s)
    r = np.clip(np.abs(t) / np.maximum(ww, .1), 0, 1)
    H = np.where(on, (1.5 + .75 * (z[k] + 1)) * step(ww - np.abs(t), 1.1) + 1.5 * np.sqrt(1 - r ** 2 * .98), 0) - .55 * scales(at, t, ww, way) * on - 1.2 * eyes(p, w, u, s)
    H = blur(H, .14)
    sh = blur(np.roll(on.astype(np.float32), (int(1.6 * RS), int(1.1 * RS)), (0, 1)), .9) * .5
    f = fibres(s, s, 501)
    for m, c in (("day", BONE), ("night", rgb(70, 69, 70))):  # of the same sheet as the ground
        out = matt(H, np.broadcast_to(c, H.shape + (3,)) * (1 + .03 * f)[..., None], sun=(-.62, -.66, .75), ambient=.30 if m == "day" else .1, k=.12)
        save(f"a-serpent-{m}", out * on[..., None], np.maximum(np.clip(blur(on.astype(np.float32), .16) * 2 - .6, 0, 1), sh), 76)


def flat_serpent(name, colour, line, edge):
    """The serpent of one long strip of paper. Where it goes over itself it throws a shadow."""
    s = 340
    p, w, z, way, u, at, t, k, on, ww = serpent_map(s)
    f = fibres(s, s, 371)
    o = z[k] * on
    over = np.zeros(f.shape, np.float32)
    for q in range(1, 11):
        sh = (q, int(q * .7))
        over = np.maximum(over, (np.roll(on, sh, (0, 1)) & (np.roll(o, sh, (0, 1)) > o + .5) & (np.abs(np.roll(at, sh, (0, 1)) - at) > 30)) * (1 - q / 12))
    col = np.broadcast_to(colour, f.shape + (3,)) * (1 + .04 * f)[..., None]
    r = np.clip(np.abs(t) / np.maximum(ww, .1), 0, 1)
    col = col * (1.06 - .24 * r ** 3)[..., None]
    col = mix(col, line, .72 * scales(at, t, ww, way) + 1.0 * eyes(p, w, u, s))
    col = mix(col, edge, .6 * np.exp(-(np.clip(ww - np.abs(t), 0, None) / .5) ** 2) * (t < 0))
    col = col * (1 - .66 * blur(over, .4))[..., None]
    sh = blur(np.roll(on.astype(np.float32), (int(2.4 * RS), int(1.6 * RS)), (0, 1)), 1.2) * .55
    save(name, col * on[..., None], np.maximum(np.clip(blur(on.astype(np.float32), .18) * 2 - .6, 0, 1), sh), 76)


# ---- A

def a_plates():
    w, h = 120, 60
    d = frame(w, h)
    for m in DAYS:
        relief(f"a-plate-{m}", .8 * step(d - 1.2, 1.1) - .9 * rule(d, 5, .5), m == "day")
        relief(f"a-sunk-{m}", -1.3 * step(d - 1.0, 1.3), m == "day")
        c, f = (INK, fibres(h, w, 11)) if m == "day" else (BONE * .92, fibres(h, w, 11))
        H = -.9 * step(d - .6, 1.1) + .035 * f - .8 * rule(d, 5, .5)
        save(f"a-ink-{m}", matt(H, np.broadcast_to(c, f.shape + (3,)) * (1 + .03 * f)[..., None], ambient=.6), np.clip((d - .6) * 2 + .5, 0, 1), 80)


def slits(size, n, long, wide, at, lean=0.):
    """Cuts round a dial, one for each step, from the lower left to the lower right."""
    x, y = grid(size, size)
    x, y = x - size / 2, y - size / 2
    r, t = np.hypot(x, y), (np.arctan2(x, -y) / TAU * 360 + 135) % 360
    st = 270 / n
    i = np.floor(t / st)
    a = np.deg2rad(t - (i + .5) * st)
    return r * np.sin(a), r * np.cos(a) - at, i, (i < n)


def a_dial():
    s = 148
    lx, ly, i, on = slits(s, 40, 0, 0, 60)
    long = np.where((i % 10 == 9) | (i == 0), 8.5, 6)
    d = np.where(on, np.minimum(.95 - np.abs(lx), long - np.abs(ly + (8.5 - long))), -2)
    cut("a-ring", s, s, d + .15, rgb(96, 84, 68), base=.80, states=("on",), slot=1.1)
    x, y = grid(s, s)
    r = np.hypot(x - s / 2, y - s / 2)
    H = 1.6 * step(46 - r, 1.8) - 1.0 * step(33 - r, 1.2) - .9 * step(d + .3, .5)
    for m in DAYS:
        relief(f"a-knob-{m}", H, m == "day")
    brass("a-brass", 92, "a")


def arch_d(x, y, cx, half, top, foot):
    """How far a point is inside a round arch."""
    return np.where(y < top + half, half - np.hypot(x - cx, y - top - half), np.minimum(half - np.abs(x - cx), foot - y))


def a_arches():
    """Three arches. Low, mid, high: one, two, three arches stand in each other, and the lines are the cuts."""
    w, h = 153, 112
    x, y = grid(w, h)
    H, d = np.zeros(x.shape), np.full(x.shape, -9.)
    for i in range(3):
        cx = 25.5 + i * 51
        o = arch_d(x, y, cx, 22, 4, h - 4)
        H = H - 1.0 * step(o, 1.2)
        for j in range(i + 1):
            half = 16 - j * 5
            q = arch_d(x, y, cx, half, 11 + j * 10, h - 10)
            d = np.maximum(d, 1.0 - np.abs(q - 1.0))
    H = H - 1.0 * step(d + .3, .5)
    for m in DAYS:
        relief(f"a-arches-{m}", H, m == "day")
    cut("a-arches", w, h, d + .1, rgb(96, 84, 68), base=.70, reach=1.4, states=("on",), slot=1.0)


def a_pan():
    s = 340
    x, y = grid(s, s)
    x, y = x - s / 2, y - s / 2
    r, a = np.hypot(x, y), np.arctan2(x, y)
    R = s / 2 - 4
    f = np.max([.086 * s - np.hypot(x - .35 * s * np.sin((i + .5) / 8 * TAU), y - .35 * s * np.cos((i + .5) / 8 * TAU)) for i in range(8)] + [.118 * s - r], 0)
    H = 2.2 * step(R - r, 2.6) - .8 * rule(r, R - 7, .5) - 1.9 * step(f, 2) - .7 * rule(r, .155 * s, .5)
    tick = np.abs(((a / TAU * 96 + .5) % 1) - .5) / 96 * TAU * r
    H = H - .7 * rule(tick, 0, .4) * (r > R - 7) * (r < R - 3)
    for m in DAYS:
        relief(f"a-pan-{m}", H, m == "day")
    q = np.hypot(*(v - 40 for v in grid(80, 80)))
    cut("a-field", 80, 80, 1.1 - np.abs(q - 32), rgb(96, 84, 68), base=.8, states=("on",), slot=1.0)


def seas(s):
    """The seas of the moon as an engraver cuts them: fine level lines, close where it is dark, and one line for the shore."""
    x, y = grid(s, s)
    x, y = x - s / 2, y - s / 2
    e = np.full(x.shape, 9.)
    for cx, cy, k in ((-15, -14, 15), (4, -20, 10), (-22, 6, 11), (14, -4, 9), (-6, 14, 7), (24, 16, 6)):
        e = np.minimum(e, np.hypot(x - cx, y - cy) / k + .15 * noise(s, s, 8, 382))
    hatch = rule(np.abs(((y / 1.9) % 1) - .5) * 1.9, .95, .34)
    return np.hypot(x, y), s / 2 - 2, np.maximum(hatch * (e < 1), .8 * rule(e * 9, 9, .5))


def moons():
    s = 112
    r, R, sea = seas(s)
    H = -.35 * sea
    x, y = grid(s, s)
    t = skin(s, s, 55)
    v = (.98 - .0034 * np.hypot(x - 14, y - 90)) * t * (1 - .46 * sea)
    al = np.clip((R - r) * 1.8 + .5, 0, 1)
    save("a-moon", ramp(v, (0, (70, 58, 44)), (.5, (168, 146, 112)), (.8, (218, 202, 168)), (1.05, (240, 230, 204))), al, 82)
    save("b-moon", ramp(v, (0, (52, 34, 20)), (.5, (150, 108, 62)), (.8, (206, 164, 104)), (1.05, (234, 210, 160))), al, 82)
    save("c-moon", ramp(v, (0, (58, 44, 28)), (.5, (150, 116, 70)), (.8, (206, 176, 122)), (1.05, (232, 212, 168))), al, 82)
    f = fibres(s, s, 56)
    d = R - r
    for name, c in (("a-cover-day", INK), ("a-cover-night", rgb(24, 24, 28)), ("b-cover-day", SLATE), ("b-cover-night", rgb(38, 39, 39)), ("c-cover-day", MOSS * .8), ("c-cover-night", rgb(36, 40, 28))):
        K = .16 * f + 1.2 * step(d, 1.4)
        if name[0] == "a":
            K = K + H
        if name[0] == "b":  # rings that a compass drew
            K = K - .6 * sum(rule(r, q, .4) for q in (14, 26, 38, 49))
        col = np.broadcast_to(c, f.shape + (3,)) * (1 + .04 * f)[..., None]
        save(name, matt(K, col, ambient=.6), al, 80)


def a_waves():
    """Water, as an engraver draws it: long lines, close at the far shore."""
    w, h = 149, 44
    x, y = grid(w, h)
    H, d = np.zeros(x.shape), np.full(x.shape, -9.)
    for i in range(9):
        y0 = 3 + 2.2 * i + .30 * i * i
        yy = y0 + (.25 + .16 * i) * np.sin(x / (7 + 1.5 * i) + i * 1.9) + .1 * i * np.sin(x / 23 + i)
        gap = noise(h, w, 30, 60 + i)[int(min(y0, h - 1) * RS)][None]
        there = (gap > -1.1)
        H = H - .75 * rule(y - yy, 0, .5) * there
        if i in (2, 4, 6):
            d = np.maximum(d, np.where(there, .8 - np.abs(y - yy), -9))
    for m in DAYS:
        relief(f"a-waves-{m}", H, m == "day")
    cut("a-waves", w, h, d, rgb(96, 84, 68), base=.5, states=("on",), over=.6, slot=.9)


# ---- B

def board(name, w, h, colour, seed, d=None, holes=None, inset=5.0, q=80):
    """A board of a binding: cloth, an exact edge, one line that a hot tool has pressed."""
    x, y = grid(w, h)
    d = frame(w, h, 1.2) - .6 if d is None else d
    if holes is not None:
        d = np.minimum(d, -holes)
    H = .7 * step(d, .9) - .55 * rule(d, inset, .4)
    H = H + .07 * (np.sin(x * TAU / 1.0) * np.sin(y * TAU / 1.5) + np.sin(x * TAU / 1.5 + np.pi) * np.sin(y * TAU / 1.0)) * (d > 1)
    n = clouds(h, w, 26, seed)
    col = np.broadcast_to(colour, d.shape + (3,)) * (1 + .03 * n)[..., None]
    col = mix(col, colour * 1.7 + 12, .20 * np.exp(-((d - .5) / .5) ** 2) * (.6 + .4 * noise(h, w, 6, seed + 3)))  # rubbed at the edge
    save(name, matt(H, col, ambient=.55, k=.1), np.clip(d * 2 + .5, 0, 1), q)


def b_plates():
    for m, a, b in (("day", OXBLOOD, SLATE), ("night", OXBLOOD * 1.05, rgb(80, 82, 80))):
        board(f"b-main-{m}", 120, 60, a, 401)
        board(f"b-board-{m}", 120, 60, b, 402)
        board(f"b-lid-{m}", 120, 60, VELLUM * (.96 if m == "day" else .80), 403)


def lancet(lx, ly, half, long):
    """A narrow window. Its head is two arcs, each drawn from the foot of the other: lx across, ly along (up is minus), from the middle."""
    up = np.clip(-long + 1.732 * half - ly, 0, 1.732 * half)
    side = np.sqrt(np.maximum((2 * half) ** 2 - up ** 2, 0)) - half
    return np.where(np.abs(ly) < long, np.minimum(side - np.abs(lx), long - np.abs(ly)), -3)


def b_cuts():
    off = VELLUM * .44
    # the window of a switch: seven bars
    w, h = 60, 34
    x, y = grid(w, h)
    d = np.minimum(frame(w, h) - 4, np.abs(((x - 4) % 6.5) - 3.25) * -1 + 2.55)
    cut("b-lamp", w, h, d, off, base=.55)
    # a row of slits: tabs, rows, chosen numbers, the card
    w, h = 90, 13
    x, y = grid(w, h)
    cut("b-band", w, h, np.minimum(1.05 - np.abs((x % 5) - 2.5), 5 - np.abs(y - 6.5)), off, base=.62, over=.8)
    # the slider: twenty of them
    w, h = 149, 30
    x, y = grid(w, h)
    p = w / 20
    cut("b-arcade", w, h, lancet((x % p) - p / 2, y - 15, 2.0, 12.5), off, base=.72, over=1.2)
    # the dial
    s = 148
    lx, ly, i, on = slits(s, 40, 0, 0, 60)
    d = np.where(on, lancet(lx, -ly, 1.45 + .012 * ly, 11), -3)
    cut("b-ring", s, s, d, off, base=.72, over=1.0)
    # the arches: one light, two, three; a small eye over the bars
    w, h = 153, 112
    x, y = grid(w, h)
    d = np.full(x.shape, -9.)
    for i in range(3):
        cx = 25.5 + i * 51
        o = arch_d(x, y, cx, 21, 5, h - 5)
        n = i + 1
        d = np.maximum(d, .75 - np.abs(o - .8))  # one line holds them together
        lane = 11.4  # each light has the same width: one, two, three of them
        u = ((x - cx + n * lane / 2) % lane) - lane / 2
        d = np.maximum(d, np.where(np.abs(x - cx) < n * lane / 2, lancet(u, y - (30 + h - 9.5) / 2, lane / 2 - 1.1, (h - 39.5) / 2), -9))
        d = np.maximum(d, 5 - np.hypot(x - cx, y - 19))
    cut("b-arches", w, h, d, off, base=.30, reach=1.1)
    x, y = grid(80, 80)
    cut("b-field", 80, 80, 37 - np.hypot(x - 40, y - 40), VELLUM * .40, base=.25)
    # the net before the pad: exact, thin
    w = h = 12
    x, y = grid(w, h)
    e = np.minimum(np.minimum(x, w - x), np.minimum(y, h - y))
    al = np.clip((.42 - e) * 2.4 + .3, 0, 1)
    save("b-net", np.broadcast_to(rgb(40, 38, 36), x.shape + (3,)), np.maximum(al, .28 * np.clip(1 - e / 1.6, 0, 1)), 86)


def b_slot():
    """One slit in a small plate of slate: a place in a list."""
    w, h = 14, 32
    x, y = grid(w, h)
    d = np.minimum(1.6 - np.abs(x - 7), 11 - np.abs(y - 16))
    for s, c in (("off", VELLUM * .30), ("on", None)):
        v = 1.04 - .34 * (h - y) / h
        col = mix(np.broadcast_to(SLATE * .92, x.shape + (3,)), np.broadcast_to(c, x.shape + (3,)) if c is not None else ramp(v, *LOW), np.clip(d * 2 + .5, 0, 1))
        col = mix(col, rgb(24, 24, 23), .6 * np.exp(-(np.clip(-d, 0, None) / .5) ** 2) * (d < 0))
        save(f"b-slot-{s}", col, np.clip((frame(w, h) - .4) * 2 + .5, 0, 1), 84)


def b_pan():
    s = 340
    x, y = grid(s, s)
    x, y = x - s / 2, y - s / 2
    r = np.hypot(x, y)
    f = np.max([.083 * s - np.hypot(x - .35 * s * np.sin((i + .5) / 8 * TAU), y - .35 * s * np.cos((i + .5) / 8 * TAU)) for i in range(8)] + [.115 * s - r], 0)
    d = s / 2 - 3 - r
    for m, c in (("day", SLATE * .86), ("night", rgb(62, 64, 63))):
        board(f"b-pan-{m}", s, s, c, 411, d=np.minimum(d, 60) + 0 * r, holes=f, inset=7, q=70)


def leaf():
    """The card: a leaf of vellum on the board, with one line round it."""
    w, h = 173, 224
    t = skin(h, w, 421)
    d = frame(w, h) - 9
    for m, k in (("day", 1.06), ("night", .82)):
        col = VELLUM * k * (t * (1 - .08 * np.exp(-np.clip(d, 0, None) / 6)))[..., None]
        save(f"b-leaf-{m}", mix(col, rgb(70, 48, 30), .55 * rule(d, 5, .4)), np.clip(d * 2 + .5, 0, 1), 76)


# ---- C

PLIES = (rgb(104, 98, 72), rgb(70, 62, 46))  # the sheets that one sees in a cut: moss, then bark
FLOOR = rgb(36, 31, 23)


def well(name, w, h, d, steps=2, wide=1.9, leaf=None, dark=None, floor=FLOOR, q=80, states=("off", "on"), base=.35, reach=1.):
    """A window cut in steps: each sheet under the first is cut a little smaller. leaf: cuts in the floor, or None when the floor itself is the light."""
    x, y = grid(w, h)
    f = fibres(h, w, 461)
    al = np.clip(d * 2 + .5, 0, 1)
    col = np.zeros(x.shape + (3,), np.float32)
    before = (d < 0).astype(np.float32)
    gy, gx = np.gradient(blur(np.clip(d, -3, 12), .4))
    n = np.hypot(gx, gy) + 1e-6
    toward = np.clip(-(gx / n) * .55 + (gy / n) * .8, 0, 1)  # the edges that look to the lamp
    v = base + (1.06 - base) * np.exp(-np.hypot(x + .05 * w, y - 1.15 * h) / (max(w, h) * 1.5 * reach))
    glow = np.zeros(x.shape, np.float32)
    for i in range(steps + 1):
        on = np.clip((d - i * wide) * 2 + .5, 0, 1)
        c = PLIES[min(i, 1)] if i < steps else (floor if leaf is not None else (dark if dark is not None else floor))
        sh = np.maximum(blur(np.roll(before, (int(1.5 * RS), int(1.0 * RS)), (0, 1)), .55), .35 * blur(before, .8))
        ply = np.broadcast_to(c, x.shape + (3,)) * (1 + .04 * f)[..., None] * (1 - .62 * sh)[..., None]
        if i < steps:
            ply = mix(ply, c * 1.45, .5 * np.exp(-(((d - (i + 1) * wide)) / .45) ** 2))
        col = mix(col, ply, on)
        glow = np.maximum(glow, (i < steps) * np.exp(-((d - (i + 1) * wide + .5) / .8) ** 2) * toward)
        before = np.maximum(before, 1 - on)
    hole = np.clip((d - steps * wide) * 2 + .5, 0, 1) if leaf is None else np.clip(leaf * 2 + .5, 0, 1)
    off, lit = col, ramp(v * skin(h, w, 7), *LOW)
    if leaf is not None:
        off = mix(col, rgb(14, 12, 9), hole)
    on_ = mix(mix(col, rgb(226, 168, 98), .8 * glow), lit, hole)
    for s_, c in (("off", off), ("on", on_)):
        if s_ in states:
            save(f"{name}-{s_}" if len(states) > 1 else name, c, al, q)


def c_plates():
    """A piece of card. One sheet, exact, with a pale edge where the knife went."""
    w, h = 120, 60
    f = fibres(h, w, 431)
    d = frame(w, h) - .5
    for name, c in (("main-day", BARK * .92), ("main-night", LICHEN * .96), ("card-day", rgb(134, 134, 108)), ("card-night", rgb(66, 68, 52))):
        col = np.broadcast_to(c, f.shape + (3,)) * (1 + .025 * f)[..., None]
        col = mix(col, rgb(236, 230, 206), .30 * np.exp(-(np.clip(d, 0, None) / .5) ** 2))
        save(f"c-{name}", matt(.05 * f, col, ambient=.7), np.clip(d * 2 + .5, 0, 1), 82)


def frond(w, h, mid, long, p):
    """A frond. One pair of leaves is one step of the slider."""
    x, y = grid(w, h)
    d = .6 - np.abs(y - mid)
    for i in range(int(round(w / p))):
        u_ = (i + .5) * p / w
        l = long * (.50 + .50 * np.sin(np.pi * (.10 + .80 * u_))) * (1 - .55 * u_ ** 9)
        for s in (1, -1):
            a = 1.05
            u = (x - i * p - 1.4) * np.cos(a) + s * (y - mid) * np.sin(a)
            v = -(x - i * p - 1.4) * np.sin(a) + s * (y - mid) * np.cos(a) + .04 * u
            t = np.clip(u / l, 0, 1)
            d = np.maximum(d, np.where((u > 0) & (u < l), 1.5 * np.sin(np.pi * t ** .75) ** .8 - np.abs(v), -9))
    return d


def c_cuts():
    w, h = 60, 34
    well("c-lamp", w, h, frame(w, h) - 1)
    w, h = 104, 14
    well("c-band", w, h, frame(w, h) - .8, steps=1, wide=1.6, base=.45)
    w, h = 16, 32
    well("c-slot", w, h, frame(w, h) - .8, wide=1.7, base=.75)
    w, h = 157, 38
    x, y = grid(w, h)
    leaf = np.full(x.shape, -9.)
    f = frond(149, 38, 19, 14.5, 149 / 20)
    leaf[:, 4 * RS:153 * RS] = f
    leaf = np.minimum(leaf, frame(w, h) - 4.6)
    well("c-frond", w, h, frame(w, h) - .6, steps=2, wide=1.5, leaf=leaf, base=.78)
    s = 148
    lx, ly, i, on = slits(s, 40, 0, 0, 59)
    x, y = grid(s, s)
    r = np.hypot(x - s / 2, y - s / 2)
    needle = np.where(on & (np.abs(ly) < 8.5), 1.25 * np.sqrt(np.clip(1 - (ly / 8.6) ** 2, 0, 1)) - np.abs(lx), -9)
    well("c-ring", s, s, np.minimum(s / 2 - 1 - r, r - 30), steps=2, wide=1.5, leaf=needle, base=.80)
    # the arches: the window opens one third, two thirds, all of it
    w, h = 153, 112
    x, y = grid(w, h)
    arch = np.max([arch_d(x, y, 25.5 + i * 51, 22, 4, h - 4) for i in range(3)], 0)
    gate = np.max([np.where(np.abs(x - 25.5 - i * 51) < 25.5, y - (h - 8 - (h - 16) * (i + 1) / 3), -99) for i in range(3)], 0)
    leaf = np.minimum(arch - 4.4, gate)
    well("c-arches", w, h, arch, steps=2, wide=1.9, leaf=leaf, base=.40, reach=1.1, floor=rgb(92, 84, 62))
    q = 38.5 - np.hypot(*(v - 40 for v in grid(80, 80)))
    well("c-field", 80, 80, q, steps=2, wide=1.7, dark=rgb(48, 43, 32), base=.3)
    w, h = 149, 164
    well("c-pad", w, h, frame(w, h) - .3, steps=2, wide=2, base=.9)


def c_pan():
    s = 340
    x, y = grid(s, s)
    x, y = x - s / 2, y - s / 2
    r = np.hypot(x, y)
    f = np.max([.090 * s - np.hypot(x - .35 * s * np.sin((i + .5) / 8 * TAU), y - .35 * s * np.cos((i + .5) / 8 * TAU)) for i in range(8)] + [.119 * s - r], 0)
    n = fibres(s, s, 451)
    for m, c in (("day", rgb(108, 92, 72)), ("night", rgb(56, 48, 38))):
        d = np.minimum(s / 2 - 3 - r, -f)
        col = np.broadcast_to(c, r.shape + (3,)) * (1 + .028 * n)[..., None]
        col = mix(col, rgb(230, 222, 196), .28 * np.exp(-(np.clip(d, 0, None) / .5) ** 2))
        col = mix(col, c * .55, .8 * rule(r, s / 2 - 10, .45))
        save(f"c-pan-{m}", matt(.07 * n, col, ambient=.68), np.clip(d * 2 + .5, 0, 1), 70)


JOBS = {
    "a-paper-day": lambda: tile("a-paper-day", BONE, 501), "a-paper-night": lambda: tile("a-paper-night", rgb(30, 30, 34), 501, q=86),
    "a-back-day": lambda: tile("a-back-day", BONE * .84, 503), "a-back-night": lambda: tile("a-back-night", rgb(18, 18, 21), 503, q=86),
    "a-plates": a_plates, "a-dial": a_dial, "a-arches": a_arches, "a-pan": a_pan, "a-serpent": a_serpent, "a-waves": a_waves, "moons": moons,
    "b-ground-day": lambda: tile("b-ground-day", VELLUM * .98, 511, "vellum"), "b-ground-night": lambda: tile("b-ground-night", rgb(34, 33, 33), 511, "vellum", 84),
    "b-back-day": lambda: tile("b-back-day", rgb(104, 92, 74), 513, q=56), "b-back-night": lambda: tile("b-back-night", rgb(18, 18, 19), 513, "cloth", 70),
    "b-plates": b_plates, "b-cuts": b_cuts, "b-slot": b_slot, "b-cloth-day": lambda: tile("b-cloth-day", SLATE, 402, "cloth", 60, .35), "b-cloth-night": lambda: tile("b-cloth-night", rgb(76, 78, 76), 402, "cloth", 60, .35), "b-pan": b_pan, "b-leaf": leaf, "b-brass": lambda: brass("b-brass", 88, "b"),
    "b-serpent-day": lambda: flat_serpent("b-serpent-day", VELLUM * 1.06, rgb(66, 40, 28), rgb(240, 228, 196)), "b-serpent-night": lambda: flat_serpent("b-serpent-night", VELLUM * .78, rgb(44, 28, 20), rgb(214, 196, 156)),
    "c-ground-day": lambda: tile("c-ground-day", rgb(190, 188, 164), 521), "c-ground-night": lambda: tile("c-ground-night", rgb(35, 35, 27), 521, q=86),
    "c-back-day": lambda: tile("c-back-day", rgb(92, 80, 62), 523, q=56), "c-back-night": lambda: tile("c-back-night", rgb(22, 19, 15), 523, q=86),
    "c-plates": c_plates, "c-cuts": c_cuts, "c-pan": c_pan, "c-brass": lambda: brass("c-brass", 84, "c"),
    "c-serpent-day": lambda: flat_serpent("c-serpent-day", rgb(58, 56, 42), rgb(20, 19, 13), rgb(150, 144, 114)), "c-serpent-night": lambda: flat_serpent("c-serpent-night", rgb(138, 134, 110), rgb(34, 32, 24), rgb(190, 184, 154)),
}

if __name__ == "__main__":
    run_all(JOBS, sys.argv[1:] or list(JOBS))
