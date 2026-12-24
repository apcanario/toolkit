#!/usr/bin/env python3
"""The surfaces of direction 1, worn metal: python3 docs/plans/look-fantasy/forged.py [name ...]   writes img/f-*.webp"""
import sys

from light import *

IRON, EDGE, RUST = rgb(66, 67, 72), rgb(206, 200, 190), rgb(96, 60, 38)
BRONZE, WORN, GREEN = rgb(176, 122, 54), rgb(255, 220, 140), rgb(74, 116, 98)


def hammered(h, w, seed, across=11, deep=.85):
    """A sheet that a hammer has made: round dents that meet in low ridges, fine scratches, small holes."""
    a, b, _ = cells(h, w, across, seed)
    H = deep * np.minimum((a / across) ** 2 * 2.4, 1.1)
    c, _, _ = cells(h, w, across * 1.7, seed + 5)
    H = blur(H + .4 * deep * np.minimum((c / across / 1.7) ** 2 * 2.2, 1), .8, True)
    cut = scratches(h, w, int(h * w / 420), seed + 1, lean=-.6)
    pit = np.clip(noise(h, w, 1.5, seed + 2) - 2.1, 0, 1)
    return H - .13 * blur(cut, .12, True) - .32 * pit + .012 * noise(h, w, .8, seed + 3), cut


def coat(h, w, seed, base, rust, cut, edge, much=.5):
    """What years leave on metal: spots of patina, and bright lines where something went over it."""
    p = clouds(h, w, 34, seed + 11)
    c = mix(np.broadcast_to(base, p.shape + (3,)), rust, np.clip((p - .5) * .55, 0, much))
    c = c * (1 + .07 * noise(h, w, 3, seed + 12))[..., None]
    return mix(c, edge, cut * .42)


def plate(name, w, h, seed, base=IRON, rust=RUST, edge=EDGE, corner=6., cham=0., deep=.85, warm=.5, chips=1., q=78, high=3.2, groove=0., old=.5):
    """A plate for `border-image`: its middle and its edges repeat, for the noise in it repeats."""
    pw, ph = w - 48, h - 48  # the part that repeats
    H0, cut = hammered(ph, pw, seed, deep=deep)
    col = coat(ph, pw, seed, base, rust, cut, edge, old)
    ch, wob = noise(ph, pw, 5, seed + 21), noise(ph, pw, 14, seed + 22)
    wear = clouds(ph, pw, 16, seed + 23)
    roll = lambda a: np.roll(np.tile(a, (2, 2) + (1,) * (a.ndim - 2)), (24 * RS, 24 * RS), (0, 1))[:h * RS, :w * RS]
    H0, col, ch, wob, wear = map(roll, (H0, col, ch, wob, wear))
    x, y = grid(w, h)
    dx, dy = np.minimum(x, w - x), np.minimum(y, h - y)
    if cham:
        d = np.minimum(np.minimum(dx, dy), (dx + dy - cham) / np.sqrt(2))
    else:
        cx, cy = np.clip(corner - dx, 0, None), np.clip(corner - dy, 0, None)
        d = np.where((cx > 0) & (cy > 0), corner - np.hypot(cx, cy), np.minimum(dx, dy))
    d = d - 1 - .28 * wob - chips * 2.4 * np.clip(ch - 1.15, 0, 1.1)
    up = np.clip(d / 3.4, 0, 1)
    H = high * (1 - (1 - up) ** 2) + H0 * np.clip(d / 6, 0, 1)
    if groove:  # a wire of brass, beaten into a groove; here and there it is gone
        g = np.abs(d - groove)
        wire = (g < .95) & (roll(noise(ph, pw, 13, seed + 31)) > -1.45)
        H = H - 1.0 * np.clip(1.5 - g, 0, 1) + wire * 1.15 * np.sqrt(np.clip(1 - (g / 1.1) ** 2, 0, 1))
        col = np.where(wire[..., None], rgb(214, 158, 74), col)
    rub = np.clip(np.exp(-((d - 2.2) / 1.5) ** 2) * (.62 + .5 * wear), 0, 1)
    col = mix(col, edge, rub * .85)
    out = metal(H, col, mix(np.broadcast_to(edge, col.shape), rgb(214, 226, 240), np.full(d.shape, .4)) * .62, warm=warm, spread=2)
    save(name, out * np.clip(.45 + d / 1.6, .45, 1)[..., None], np.clip(d * 1.6 + .5, 0, 1), q)


def leather(name, colour, seed, dark):
    w = h = 200
    a, b, i = cells(h, w, 3.1, seed, 1.)
    c, e, _ = cells(h, w, 6.5, seed + 1, 1.)
    H = .62 * np.clip((b - a) / 1.1, 0, 1) ** .6 + .5 * np.clip((e - c) / 1.6, 0, 1) ** .6
    H = blur(H, .16, True) + .5 * noise(h, w, 14, seed + 2) + .1 * noise(h, w, 1, seed + 4)
    crease = scratches(h, w, 16, seed + 3, (20, 70), .5)
    H = H - .5 * blur(crease, .3, True)
    t = clouds(h, w, 60, seed + 5)
    col = np.broadcast_to(colour, H.shape + (3,)) * (1 + .085 * t + .05 * noise(h, w, 9, seed + 6))[..., None]
    save(name, matt(H * (1 if dark else .62), col, True, ambient=.34 if dark else .5, k=.55 if dark else .42, spread=.8, shine=.07 if dark else .03, tight=10), q=66)


def stone(name, colour, seed, dark):
    w = h = 220
    H = .55 * clouds(h, w, 26, seed) + .22 * noise(h, w, 1.6, seed + 1) - .7 * np.clip(noise(h, w, 3, seed + 2) - 1.5, 0, 2)
    H = H - .55 * blur(scratches(h, w, 80, seed + 3, (10, 26), 1.05), .4, True)  # the marks of the tooth chisel
    col = np.broadcast_to(colour, H.shape + (3,)) * (1 + .06 * clouds(h, w, 70, seed + 4))[..., None]
    save(name, matt(H, col, True, ambient=.4, k=.3), q=62)


def parchment():
    w, h, seed = 220, 170, 41
    pw, ph = w - 48, h - 48
    roll = lambda a: np.roll(np.tile(a, (2, 2)), (24 * RS, 24 * RS), (0, 1))[:h * RS, :w * RS]
    t, f, wob = roll(clouds(ph, pw, 40, seed)), roll(noise(ph, pw, 1.2, seed + 1)), roll(clouds(ph, pw, 11, seed + 2))
    vein = roll(np.exp(-(clouds(ph, pw, 30, seed + 3) / .045) ** 2))
    x, y = grid(w, h)
    d = np.minimum(np.minimum(x, w - x), np.minimum(y, h - y)) - 2.4 - 1.05 * wob
    H = .5 * t + .10 * f + 1.6 * np.exp(-np.clip(d, 0, None) / 3.5)  # the edge curls to you
    col = mix(np.broadcast_to(rgb(236, 217, 176), t.shape + (3,)), rgb(204, 170, 116), .22 + .2 * t + .22 * vein)
    col = mix(col, rgb(126, 80, 38), .75 * np.exp(-np.clip(d, 0, None) / 4.2) + .14 * np.exp(-np.clip(d, 0, None) / 16))
    save("f-parchment", matt(H, col, ambient=.55, k=.06), np.clip(d * 1.4 + .5, 0, 1), 74)


def fire():
    w, h, s = 240, 120, 7
    t = clouds(h, w, 60, s, 3)
    v = np.clip(.56 + .15 * t, 0, 1)
    save("f-fire", ramp(v, (0, (150, 34, 4)), (.3, (214, 76, 10)), (.52, (250, 142, 34)), (.74, (255, 200, 92)), (1, (255, 240, 190))), q=60)


def coal():
    w, h, s = 160, 80, 17
    save("f-cold", matt(.8 * clouds(h, w, 10, s), np.broadcast_to(rgb(30, 26, 26), (h * RS, w * RS, 3)), True, k=.4), q=55)


def round_(size):
    x, y = grid(size, size)
    x, y = x - size / 2, y - size / 2
    return x, y, np.hypot(x, y), np.arctan2(y, x)


def boss(name, size, flutes, seed=5, dome=.30):
    """A knob of bronze: a high dome, a ring, and flutes for the fingers. Bright where hands have been."""
    x, y, r, a = round_(size)
    R = size / 2 - 1.5
    q = r / R
    wave = .5 + .5 * np.cos(a * flutes)
    H = np.where(q < 1, size * .16 * np.clip(1 - np.clip((q - .80) / .20, 0, 1) ** 2.2, 0, 1), 0)
    H = H - size * .034 * (1 - wave) ** .6 * np.clip((q - .66) / .08, 0, 1)
    H = H - size * .022 * np.exp(-((q - .62) / .028) ** 2) + size * .012 * np.exp(-((q - .54) / .03) ** 2)
    H = H + size * dome * .32 * np.sqrt(np.clip(1 - (q / .52) ** 2, 0, 1)) * (q < .52)
    n = noise(size, size, 6, seed)
    H = blur(H, .3) + .16 * n - .2 * blur(scratches(size, size, int(size * .5), seed + 1), .12)
    low = np.clip((blur(H, size * .03) - H) * 26 / size, 0, 1)
    col = mix(np.broadcast_to(BRONZE, r.shape + (3,)), GREEN * .8, low * 1.5 + .16 * np.clip(n, 0, 2) * (q > .55))
    rub = np.clip((H - blur(H, size * .04)) * 9 / size * 6, 0, 1)
    col = mix(col, WORN, rub * .8)
    out = metal(H, col, WORN * .95, warm=.7, spread=size * .03, k=.9 / size * 14, reach=0, tight=.36)
    save(name, out * np.clip(.35 + (R - r) / 2.4, .35, 1)[..., None], np.clip((R - r) * 1.5 + .5, 0, 1), 84)


def ring(size=148, slots=28):
    """The iron collar of the dial, with a slot for each step. Through the slots one sees the fire."""
    x, y, r, a = round_(size)
    R = size / 2 - 1.5
    t = ((np.arctan2(x, -y) / TAU * 360 + 135) % 360)  # 0 at the low end, 270 at the high end
    step = 270 / (slots - 1)
    near = np.abs((t + step / 2) % step - step / 2) * np.pi / 180 * r
    on = (t < 270 + step / 2) | (t > 360 - step / 2)
    mid, half = R - 13.5, 7.5
    along = np.clip(np.abs(r - mid) - (half - 2.3), 0, None)
    s = np.where(on, np.hypot(near, along) - 2.35, 9)  # under 0: in the slot
    n = clouds(size, size, 8, 9)
    h0, cut = hammered(size, size, 61, 8, .5)
    d = np.minimum(R - r - .3 * n, r - (size / 2 - 29.5))
    H = 3 * (1 - (1 - np.clip(d / 3, 0, 1)) ** 2) * np.clip(s / 1.6, 0, 1) ** .6 + h0 * .7
    H = H + 1.1 * np.exp(-((r - R + 3.4) / 1.1) ** 2)
    col = mix(coat(size, size, 62, IRON, RUST, cut, EDGE), EDGE, np.exp(-((d - 1.6) / 1.2) ** 2) * .7 + .55 * np.exp(-((s - .9) / .7) ** 2))
    save("f-ring", metal(H, col, EDGE * .6, spread=1.6), np.clip(d * 1.6 + .5, 0, 1) * np.clip(s * 1.8 + .2, 0, 1), 80)


def rivet():
    x, y, r, a = round_(16)
    q = r / 6.4
    n = noise(16, 16, 4, 3)
    H = np.where(q < 1, 3.4 * np.sqrt(np.clip(1 - q ** 2.4, 0, 1)), 0) + .22 * n
    col = mix(np.broadcast_to(IRON * 1.25, r.shape + (3,)), EDGE, .5 * np.clip(1 - q, 0, 1))
    al = np.clip((6.4 - r) * 1.5 + .5, 0, 1)
    sh = np.clip(1 - np.hypot(x - 1, y - 1.4) / 7.8, 0, 1) * .85
    out = metal(H, col, EDGE * .85, warm=.6)
    save("f-rivet", out * al[..., None], np.maximum(al, sh), 86)


def dent():
    """What a finger leaves: a round hollow. Only shadow and shine, on a clear ground."""
    x, y, r, a = round_(64)
    q = r / 25
    H = -9 * np.clip(1 - q ** 2, 0, 1) ** 1.4 + .9 * np.exp(-((q - 1.06) / .1) ** 2)
    nx, ny, nz = normal(H)
    v = blur(-.58 * nx - .7 * ny, .5)
    deep = .34 * np.clip(1 - q ** 2, 0, 1)
    al = np.where(v > 0, np.clip(v * .9, 0, .55), np.clip(-v * 1.5, 0, .86))
    al = np.maximum(al, deep) * np.clip((1.3 - q) / .12, 0, 1)
    save("f-dent", mix(np.broadcast_to(rgb(8, 7, 9), v.shape + (3,)), rgb(214, 218, 226), np.clip(v * 4 - .6, 0, 1)), al, 84)


def gilt():
    """The edge of gold for the focus: a frame for `border-image`."""
    w, h = 120, 80
    x, y = grid(w, h)
    dx, dy = np.minimum(x, w - x), np.minimum(y, h - y)
    c = 9
    cx, cy = np.clip(c - dx, 0, None), np.clip(c - dy, 0, None)
    d = np.where((cx > 0) & (cy > 0), c - np.hypot(cx, cy), np.minimum(dx, dy)) - .8
    b = 4.4
    H = 2.6 * np.sqrt(np.clip(1 - (np.abs(d - b / 2) / (b / 2)) ** 2.2, 0, 1)) + .1 * noise(h, w, 4, 2)
    out = metal(H, np.broadcast_to(rgb(238, 178, 66), d.shape + (3,)), rgb(255, 246, 206), warm=.5)
    save("f-gilt", out, np.clip(d * 1.6 + .5, 0, 1) * np.clip((b - d) * 1.6 + .5, 0, 1), 84)


def slot():
    """The channel of the slider and the frame of a slot: an iron rim, open in the middle."""
    w, h = 110, 34
    x, y = grid(w, h)
    c = 15
    dx, dy = np.minimum(x, w - x), np.minimum(y, h - y)
    cx, cy = np.clip(c - dx, 0, None), np.clip(c - dy, 0, None)
    n = noise(h, w, 7, 77)
    d = np.where((cx > 0) & (cy > 0), c - np.hypot(cx, cy), np.minimum(dx, dy)) - 1 - .22 * n
    b = 5.2
    H = 2.8 * np.sqrt(np.clip(1 - (np.abs(d - b / 2) / (b / 2)) ** 2.6, 0, 1)) + .3 * noise(h, w, 5, 78)
    col = mix(np.broadcast_to(IRON * 1.1, d.shape + (3,)), EDGE, .5 + .35 * noise(h, w, 9, 79))
    out = metal(H, col, EDGE * .55, warm=.5)
    rim = np.clip(d * 1.6 + .5, 0, 1)
    inn = np.clip((b - d) * 1.6 + .5, 0, 1)
    sh = .8 * np.clip(1 - (d - b) / 5, 0, 1) * (d > b)
    al = rim * np.maximum(inn, sh)
    save("f-slot", out * inn[..., None], al, 82)


def pan():
    """The pan: hammered steel, a low dome, and nine dented fields."""
    s = 340
    x, y, r, a = round_(s)
    R = s / 2 - 2
    h0, cut = hammered(s, s, 91, 13, .75)
    H = 26 * np.sqrt(np.clip(1.02 - (r / R) ** 2, 0, 1)) + h0
    H = np.where(r > R - 9, H + 1.6 * np.sqrt(np.clip(1 - ((r - R + 4.5) / 4.5) ** 2, 0, 1)) - 1, H)
    for i in range(9):
        t = (i + .5) / 8 * TAU
        fx, fy, fr = (0, 0, .125 * s) if i == 8 else (.35 * s * np.sin(t), .35 * s * np.cos(t), .082 * s)
        q = np.hypot(x - fx, y - fy) / fr
        H = H - 3.4 * np.clip(1 - q ** 2.4, 0, 1) ** .8 + .7 * np.exp(-((q - 1.06) / .07) ** 2)
        if i == 8:
            H = H + 5 * np.clip(1 - (q / .55) ** 2, 0, 1)
    col = coat(s, s, 92, rgb(78, 78, 84), RUST, cut, EDGE, .7)
    col = mix(col, EDGE, .6 * np.exp(-((r - R + 4.5) / 2.6) ** 2))
    al = np.clip((R - r) * 1.4 + .5, 0, 1)
    save("f-pan", metal(H, col, EDGE * .5, warm=.55, spread=4, k=.09), al, 72)


def snake():
    from fantasy_carve import Block
    s = 340
    p, w, z, way, u = serpent(s, half=.0235)
    b = Block(s, s)

    def skin(at, t, wd):
        r = np.abs(t)
        g = at / 4.6 + r * 1.1
        f = np.abs(g - np.floor(g) - .5) * 2
        tip = np.clip((way[-1] - at - 46) / 12, 0, 1)  # the head has no scales
        return wd * .30 * tip * np.clip((f - .5) / .5, 0, 1) * np.clip((.92 - r) / .2, 0, 1)

    b.strand(p, w, z, lift=2.6, round_=1.0, gap=1.8, skin=skin, apart=30)
    H = nd.zoom(b.H, RS / 3, order=1)[:s * RS, :s * RS]
    on = nd.zoom(b.solid.astype(np.float32), RS / 3, order=1)[:s * RS, :s * RS]
    x, y, r, a = round_(s)
    i = int(np.argmin(np.abs(u - 3.4)))  # two eyes on the cheeks
    t = p[i] - p[i - 30]
    t = t / np.hypot(*t)
    col = np.broadcast_to(BRONZE, H.shape + (3,)).copy()
    n = noise(s, s, 12, 71)
    low = np.clip((blur(H, 1.4) - H) * 1.1, 0, 1)
    col = mix(col, GREEN * .85, low + .25 * np.clip(n - .3, 0, 1))
    col = mix(col, WORN, np.clip((H - blur(H, 3)) * .55, 0, 1) * .7)
    H = blur(H, .16)
    out = metal(H * 1.15, col, WORN * .8, warm=.7, spread=2, k=.13, reach=5, shadow=.35)
    for side in (1, -1):
        ex, ey = p[i] - s / 2 + side * np.array([-t[1], t[0]]) * w[i] * .5
        q = np.hypot(x - ex, y - ey)
        out = np.where((q < 2.5)[..., None], rgb(28, 12, 6), out)
        out = np.where((q < 1.7)[..., None], rgb(255, 176, 66), out)
    # the shadow that it throws on the pan
    sh = blur(np.roll(on, (int(3.2 * RS), int(2.2 * RS)), (0, 1)), 1.9) * .75
    save("f-serpent", out * (on > .5)[..., None], np.maximum(np.clip(on * 2 - .5, 0, 1), sh), 76)


def arches():
    """An iron plate with three open arches."""
    w, h = 153, 104
    x, y = grid(w, h)
    h0, cut = hammered(h, w, 101)
    n = noise(h, w, 9, 102)
    s = np.full(x.shape, 99.)
    for i in range(3):
        cx, half, top, foot = 29 + i * 47.5, 17.5, 31, h - 11
        d = np.where(y < top, np.hypot(x - cx, y - top) - half, np.maximum(np.abs(x - cx) - half, y - foot))
        s = np.minimum(s, d)
    d = np.minimum(np.minimum(x, w - x), np.minimum(y, h - y)) - 1.2 - .3 * n
    H = 3.2 * (1 - (1 - np.clip(d / 3.2, 0, 1)) ** 2) * np.clip(s / 2.4, 0, 1) ** .6 + h0 * .8 + 1.3 * np.exp(-((s - 4) / 1.2) ** 2)
    col = mix(coat(h, w, 103, IRON, RUST, cut, EDGE), EDGE, .7 * np.exp(-((d - 1.8) / 1.3) ** 2) + .75 * np.exp(-((s - 3.6) / 1.4) ** 2))
    save("f-arches", metal(H, col, EDGE * .6), np.clip(d * 1.6 + .5, 0, 1) * np.clip(s * 1.6 + .3, 0, 1), 78)


def links():
    """Chains of one, two and three links, that hang before the fire."""
    for k in (1, 2, 3):
        w, h = 32, 78
        x, y = grid(w, h)
        out, H = np.zeros(x.shape), np.zeros(x.shape)
        for i in range(k):  # each ring hangs in the one over it
            cy = 15.6 + i * 19.5
            q = np.hypot(np.clip(np.abs(x - 16) - 1.5, 0, None), np.clip(np.abs(y - cy) - 5.6, 0, None)) - 5.8
            e = np.abs(q) - 2.5
            v = 2.6 * np.sqrt(np.clip(-e / 2.5, 0, 1)) + (1.8 if i else 0) * (x > 16)
            H = np.where((e < 0) & (v > H - 1.2 * (x > 16)), v, H)
            out = np.maximum(out, np.clip(-e * 1.8 + .5, 0, 1))
        save(f"f-link{k}", metal(H, np.broadcast_to(IRON * .95, x.shape + (3,)), EDGE * .7, warm=.9), out, 82)


def moon():
    """The moon of bronze that the fire lights, with the dents of the hammer for its seas; and the iron lid that goes before it."""
    s = 112
    x, y, r, a = round_(s)
    R = s / 2 - 2
    n = clouds(s, s, 26, 121)
    H = 13 * np.sqrt(np.clip(1.03 - (r / R) ** 2, 0, 1))
    rng = np.random.default_rng(12)
    for _ in range(26):
        t, q, k = rng.random() * TAU, np.sqrt(rng.random()) * R * .86, rng.uniform(2.5, 9)
        e = np.hypot(x - q * np.cos(t), y - q * np.sin(t)) / k
        H = H - .24 * k * np.clip(1 - e ** 2, 0, 1) + .11 * k * np.exp(-((e - 1.05) / .16) ** 2)
    nx, ny, nz = normal(H)
    lit = np.clip(.55 + .75 * (-.5 * nx - .6 * ny) + .3 * nz, 0, 1.3)
    v = np.clip(.62 * lit + .10 - .11 * np.clip(n, -1, 2) + .12 * np.exp(-((r - R + 1) / 3) ** 2), 0, 1)
    al = np.clip((R - r) * 1.4 + .5, 0, 1)
    save("f-moon", ramp(v, (0, (120, 40, 8)), (.3, (212, 106, 26)), (.6, (252, 184, 84)), (.85, (255, 230, 160)), (1, (255, 248, 220))), al, 80)
    h0, cut = hammered(s, s, 131, 12, .9)
    H = 9 * np.sqrt(np.clip(1.03 - (r / R) ** 2, 0, 1)) + h0 - 1.3 * np.exp(-((r - R * .84) / .9) ** 2)
    col = mix(coat(s, s, 132, IRON * .9, RUST, cut, EDGE), EDGE, .7 * np.exp(-((r - R + 1.6) / 1.2) ** 2))
    save("f-lid", metal(H, col, EDGE * .55), al, 80)


def stitch():
    """The seam of a leather panel: a frame for `border-image`, clear in the middle."""
    w, h, st = 108, 108, 6.0
    x, y = grid(w, h)
    dx, dy = np.minimum(x, w - x), np.minimum(y, h - y)
    d = np.minimum(dx, dy)
    across = dy <= dx
    run = np.where(across, x, y)
    off = d - 7.5
    seg = (run % st) - st / 2
    e = np.hypot(np.clip(np.abs(seg) - 1.35, 0, None), off) - .75
    corner = (dx < 9) & (dy < 9)
    thread = np.clip(-e * 2 + .5, 0, 1) * ~((dx < 7.2) & (dy < 7.2))
    fold = np.exp(-(off / 1.7) ** 2)
    dark = np.maximum(.42 * fold, .55 * np.clip(1 - d / 3.4, 0, 1) ** 1.4)
    lightc = rgb(226, 190, 132) * (1 - .35 * np.clip(off + .2, -1, 1))[..., None]
    save("f-stitch", mix(np.zeros(x.shape + (3,), np.float32), lightc, thread), np.maximum(thread * .95, dark), 80)


JOBS = {
    "iron": lambda: plate("f-iron", 168, 112, 3, cham=9),
    "iron2": lambda: plate("f-iron2", 168, 112, 63, cham=9),
    "bronze": lambda: plate("f-bronze", 168, 112, 23, BRONZE, GREEN, WORN, cham=9, warm=.45, deep=.3, chips=.6, old=.22),
    "leather-day": lambda: leather("f-leather-day", rgb(206, 158, 108), 31, 0),
    "leather-night": lambda: leather("f-leather-night", rgb(54, 32, 23), 31, 1),
    "stone-day": lambda: stone("f-stone-day", rgb(206, 203, 196), 51, 0),
    "stone-night": lambda: stone("f-stone-night", rgb(34, 34, 40), 51, 1),
    "parchment": parchment, "fire": fire, "cold": coal, "ring": ring, "rivet": rivet, "dent": dent, "gilt": gilt, "slot": slot, "pan": pan, "serpent": snake,
    "arches": arches, "links": links, "moon": moon, "stitch": stitch,
    "knob": lambda: boss("f-knob", 92, 18), "stud": lambda: boss("f-stud", 34, 9, 6),
}

if __name__ == "__main__":
    names = sys.argv[1:] or list(JOBS)
    run_all(JOBS, names)
