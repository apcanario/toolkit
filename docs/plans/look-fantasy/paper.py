#!/usr/bin/env python3
"""The surfaces of direction 3, cut paper: python3 docs/plans/look-fantasy/paper.py [name ...]   writes img/p-*.webp
A sheet has fibres and a pale edge where the knife went. A hole shows the tissue behind the sheet: -off is the tissue in the shade, -on the same tissue with the lamp behind it."""
from light import *

CREAM, SPRUCE, MIST = rgb(246, 239, 224), rgb(32, 74, 70), rgb(134, 170, 160)
NIGHT, DUSK, BONE = rgb(35, 44, 78), rgb(66, 82, 128), rgb(236, 223, 192)


def fibres(h, w, seed):
    a = scratches(h, w, int(h * w / 34), seed, (2, 9))
    b = scratches(h, w, int(h * w / 50), seed + 1, (2, 8))
    return blur(a - b, .16, True) * .8 + .10 * noise(h, w, 1.1, seed + 2) + .12 * noise(h, w, 9, seed + 3)


def ground(name, colour, seed, k=1., q=58):
    w = h = 200
    f = fibres(h, w, seed)
    col = np.broadcast_to(colour, f.shape + (3,)) * (1 + .055 * k * f)[..., None]
    save(name, matt(.24 * f, col, True, ambient=.6), q=q)


def sheet(name, w, h, colour, d, seed, core=.5, q=78, holes=None):
    """A piece of paper. d: how far a point is inside its edge, in CSS px. The knife is not quite straight."""
    f = fibres(h, w, seed)
    d = d + .34 * noise(h, w, 11, seed + 7)
    if holes is not None:
        d = np.minimum(d, -holes)
    col = np.broadcast_to(colour, f.shape + (3,)) * (1 + .055 * f)[..., None]
    gx, gy = np.gradient(blur(np.clip(d, -3, 3), .5))[::-1]
    lit = np.clip(-(gx * -.6 + gy * -.8) * RS * -1, -1, 1)  # the edge that looks to the light is pale
    e = np.exp(-(np.clip(d, 0, None) / .8) ** 2)
    col = mix(col, rgb(255, 252, 244), e * core * (.62 + .38 * lit))
    col = mix(col, colour * .55, e * .5 * np.clip(-lit, 0, 1))
    save(name, matt(.2 * f, col, ambient=.6), np.clip(d * 1.8 + .5, 0, 1), q)


def box(x, y, w, h, c=0.):
    dx, dy = np.minimum(x, w - x), np.minimum(y, h - y)
    return (np.minimum(np.minimum(dx, dy), (dx + dy - c) / np.sqrt(2)) if c else np.minimum(dx, dy)) - 1.2


def tissue(h, w, seed):
    """Thin paper with its fibres and some folds. About 1 in the middle."""
    fold = blur(scratches(h, w, max(3, int(h * w / 1500)), seed, (30, 90)), .22)
    return 1 + .035 * noise(h, w, 16, seed + 3) - .16 * np.clip(fold * 2, 0, 1) + .06 * fibres(h, w, seed + 4)


GLOW = ((0, (128, 44, 10)), (.35, (222, 112, 28)), (.62, (252, 178, 72)), (.85, (255, 222, 142)), (1.05, (255, 246, 212)))


def hole(name, w, h, d, seed, lamp=None, off=rgb(196, 182, 154), q=74, front=None, reach=None):
    """d: how far a point is inside the hole. lamp: where the lamp is (x, y, how far it reaches), or more of them. front: dark paper that stands before the light."""
    x, y = grid(w, h)
    t = tissue(h, w, seed)
    d = d + .22 * noise(h, w, 9, seed + 7)
    al = np.clip(d * 1.8 + .5, 0, 1)
    # the sheet round the hole throws its shadow on the tissue
    m = (d < 0).astype(np.float32)
    sh = np.maximum(blur(np.roll(m, (int(3.0 * RS), int(2.0 * RS)), (0, 1)), 1.4), .55 * blur(m, 2))
    dark = off * (t * (1 - .58 * sh))[..., None]
    lamp = lamp or [(w / 2, h * .62, max(w, h) * .62)]
    v = np.max([1.04 * np.exp(-((np.hypot(x - a, y - b) / c) ** 2) * .85) for a, b, c in lamp], 0)
    lit = ramp(np.clip(v * t * (1 - .20 * sh) + .04, 0, 1.1), *GLOW)
    burnt = np.exp(-(np.clip(d, 0, None) / 1.1) ** 2)  # the edge of the cut stands dark before the light
    if front is not None:
        for f, tone in front:  # (f: over 0 where the paper stands, tone: how much light it lets through)
            on = np.clip(f * 1.8 + .5, 0, 1)
            thr = np.clip(blur(np.roll((f > 0).astype(np.float32), (int(2 * RS), int(1.4 * RS)), (0, 1)), 1), 0, 1)
            dark = mix(dark * (1 - .35 * thr)[..., None], off * .62 * (1.12 - .5 * tone), on)
            lit = mix(lit, ramp(v * tone * t, *GLOW) * (.45 + .55 * tone), on)
            lit = mix(lit, rgb(255, 214, 140), on * .55 * np.exp(-(np.clip(f, 0, None) / .9) ** 2) * v)  # the light takes its edge
    lit = mix(lit, rgb(122, 58, 18), .62 * burnt)
    if name not in ("p-tab", "p-sea"):  # their other state is a sheet with no hole
        save(name + "-off", dark, al, q)
    save(name + "-on", lit, al, q)


def switch():
    w, h = 60, 34
    x, y = grid(w, h)
    hole("p-slot", w, h, box(x, y, w, h, 9), 311, [(w * .28, h / 2, 26), (w * .72, h / 2, 26)])
    sheet("p-lid-day", 32, 38, SPRUCE, box(*grid(32, 38), 32, 38, 8), 312)
    sheet("p-lid-night", 32, 38, BONE, box(*grid(32, 38), 32, 38, 8), 312, .2)


def leaves():
    """The cuts of the slider: ten leaves, one for each ten, small at low and tall at high."""
    w, h = 153, 40
    x, y = grid(w, h)
    step = w / 10
    i = np.clip(np.floor(x / step), 0, 9)
    long = 5.5 + i * 1.35  # half of its height; all stand on one line
    ly = (y - (h - 2.5 - long)) / long
    half = 5.6 * np.sqrt(np.clip(1 - ly ** 2, 0, 1)) * (1 + .22 * ly)
    d = np.where(np.abs(ly) < 1, half - np.abs(x - (i + .5) * step), -3)
    hole("p-leaves", w, h, d, 321, [((k + .5) * step, h - 6 - k, 14 + 2 * k) for k in range(10)])


def ring(size=148, n=20):
    """The windows round the dial, a leaf for each step."""
    x, y = grid(size, size)
    x, y = x - size / 2, y - size / 2
    r = np.hypot(x, y)
    t = (np.arctan2(x, -y) / TAU * 360 + 135) % 360
    step = 270 / n
    i = np.floor(t / step)
    a = np.deg2rad(t - (i + .5) * step)
    lx, ly = r * np.sin(a), r * np.cos(a) - (size / 2 - 14)
    half = 4.7 * np.sqrt(np.clip(1 - (ly / 11.5) ** 2, 0, 1)) * (1 - .22 * ly / 11.5)
    d = np.where((i < n) & (np.abs(ly) < 11.5), half - np.abs(lx), -3)
    lamps = [((size / 2) + (size / 2 - 17) * np.sin(q), (size / 2) - (size / 2 - 17) * np.cos(q), 15) for q in np.deg2rad(np.arange(n) * step + step / 2 - 135)]
    hole("p-ring", size, size, d, 331, lamps)
    # the wheel that turns: teeth for the fingers, and an arrow
    q = np.arctan2(y, x)
    for name, c, k in (("day", SPRUCE, .5), ("night", BONE, .2)):
        R = 37.5 + 4.2 * np.abs(np.cos(q * 6)) ** .7
        point = (50 + y - np.abs(x) * 1.7) * .5  # the arrow at the top
        d = np.maximum(R - r, np.where((y < -30) & (r > 30), point, -9))
        s = np.minimum(d, r - 9)
        sheet(f"p-wheel-{name}", size, size, c, s, 332, k)


def arches():
    """Three windows with the sea in them: one wave, two waves, three waves stand before the light."""
    w, h = 153, 112
    x, y = grid(w, h)
    s = np.full(x.shape, -9.)
    for i in range(3):
        cx, half, top = 25.5 + i * 51, 21, 28
        s = np.maximum(s, np.where(y < top, half - np.hypot((x - cx), (y - top) * .92), np.minimum(half - np.abs(x - cx), h - 5 - y)))
    front = []
    for j in range(3):  # the far wave first
        lvl = np.full(x.shape, 999.)
        for i in range(3):
            cx = 25.5 + i * 51
            if j >= 2 - i:
                lvl = np.where(np.abs(x - cx) < 25.5, h - 22 - (2 - j) * 21 - 5 * np.abs(np.sin((x + 9 * j) / 15 * np.pi / 2)), lvl)
        front.append(((y - lvl), (.56, .36, .18)[j]))
    hole("p-arches", w, h, s, 341, [(25.5 + i * 51, 40, 58) for i in range(3)], front=front)


def pan():
    s = 340
    x, y = grid(s, s)
    c = s / 2
    r, a = np.hypot(x - c, y - c), np.arctan2(x - c, y - c)
    f = np.maximum.reduce([.083 * s - np.hypot(x - c - .35 * s * np.sin((i + .5) / 8 * TAU), y - c - .35 * s * np.cos((i + .5) / 8 * TAU)) for i in range(8)] + [.115 * s - r])
    # leaves cut in the rim and round the middle: the sheet stays whole
    def leaves(n, at, long, wide, turn=0.):
        t = (a / TAU * n + turn) % 1 - .5
        lx, ly = t / n * TAU * r, r - at
        return np.where(np.abs(ly) < long, wide * np.sqrt(np.clip(1 - (ly / long) ** 2, 0, 1)) - np.abs(lx), -3)
    cut = np.maximum.reduce([leaves(8, .438 * s, 7.5, 5, .5), leaves(8, .185 * s, 14, 4.6, .5), leaves(8, .185 * s, 8, 2.6, 0)])
    rim = c - 4 + 2.2 * np.abs(np.sin(a * 32)) - 2 - r
    for name, col, k in (("day", rgb(222, 212, 188), .5), ("night", rgb(48, 60, 100), .32)):
        sheet(f"p-pan-{name}", s, s, col, rim, 351, k, 70, holes=np.maximum(f, cut))


def field():
    x, y = grid(80, 80)
    hole("p-field", 80, 80, 38 - np.hypot(x - 40, y - 40), 361, [(40, 42, 34)])


def snake():
    """The serpent, one long strip that the knife cut: it goes over and under itself. On its back one small cut after the other."""
    s = 340
    p, w, z, way, u = serpent(s, half=.026)
    at, t, k, on = strand(p, w, z, way, s, .4, 34)
    x, y = grid(s, s)
    ww = np.where(on, w[k], 1)
    g = way[-1] - at
    d = np.where(on, ww - np.abs(t), -1)
    f = fibres(s, s, 371)
    q = (g % 9.5) - 4.75
    lean = q + .75 * np.abs(t)
    cut = np.where((g > 48) & (ww > 3.4), .95 - np.maximum(np.abs(lean) * .9, (np.abs(t) - ww * .52) * .8), -1)
    i = int(np.argmin(np.abs(u - 3.3)))
    v = p[i] - p[i - 30]
    v = v / np.hypot(*v)
    for side in (1, -1):
        ex, ey = p[i] + side * np.array([-v[1], v[0]]) * w[i] * .45
        cut = np.maximum(cut, 1.8 - np.hypot(x - ex, y - ey))
    # where a strip lies over another one it throws a shadow on it
    order = z[k] * on
    over = np.zeros(x.shape, np.float32)
    for q in range(1, 13):
        m = (np.roll(on, (q, int(q * .7)), (0, 1))) & (np.roll(order, (q, int(q * .7)), (0, 1)) > order + .5) & (np.abs(np.roll(at, (q, int(q * .7)), (0, 1)) - at) > 30)
        over = np.maximum(over, m * (1 - q / 15))
    over = blur(over, .5)
    seam = np.zeros(x.shape, bool)
    for ax in (0, 1):
        seam |= on & np.roll(on, 1, ax) & (np.abs(at - np.roll(at, 1, ax)) > 30)
    seam = blur(seam.astype(np.float32), .3)
    e = np.exp(-(np.clip(d, 0, None) / .75) ** 2)
    sh = blur(np.roll(on.astype(np.float32), (int(3 * RS), int(2 * RS)), (0, 1)), 1.8) * .5
    a = np.clip(blur(on.astype(np.float32), .2) * 2 - .6, 0, 1)
    for name, c, core, hole_ in (("day", SPRUCE, .55, rgb(240, 196, 120)), ("night", BONE, .2, rgb(120, 76, 32))):
        col = np.broadcast_to(c, f.shape + (3,)) * (1 + .055 * f)[..., None]
        col = mix(col, rgb(255, 252, 244), e * core)
        col = mix(col, hole_, np.clip(cut * 1.8 + .5, 0, 1))
        col = matt(.2 * f, col, ambient=.6) * (1 - .62 * over - .4 * np.clip(seam * 2, 0, 1))[..., None]
        save(f"p-serpent-{name}", col * on[..., None], np.maximum(a, sh), 74)


def moon():
    s = 112
    x, y = grid(s, s)
    r = np.hypot(x - s / 2, y - s / 2)
    rng = np.random.default_rng(4)
    front = []
    m = np.full(x.shape, -9.)
    for _ in range(8):  # its seas are a water mark: there the paper is thicker
        a, q, k = rng.random() * TAU, np.sqrt(rng.random()) * 36, rng.uniform(6, 13)
        m = np.maximum(m, k - np.hypot(x - s / 2 - q * np.cos(a), y - s / 2 - q * np.sin(a)) + 1.4 * noise(s, s, 6, 381))
    hole("p-moon", s, s, 52 - r, 382, [(s / 2, s / 2, 74)], front=[(m, .84)])
    st = np.full(x.shape, -9.)
    for _ in range(22):  # the sheet that goes before it: a needle has made the stars
        a, q, k = rng.random() * TAU, np.sqrt(rng.random()) * 46, rng.uniform(.7, 1.7)
        dx, dy = np.abs(x - s / 2 - q * np.cos(a)), np.abs(y - s / 2 - q * np.sin(a))
        st = np.maximum(st, k - (dx ** .7 + dy ** .7) ** (1 / .7) * .55)
    for name, c, k in (("day", rgb(58, 78, 112), .5), ("night", rgb(70, 88, 140), .35)):
        sheet(f"p-cover-{name}", s, s, c, 53 - r, 383, k, holes=st)


def waves():
    """The foot of the card: three sheets of sea. With no lamp they are the colours of the paper."""
    w, h = 173, 62
    x, y = grid(w, h)
    crest = [(y - (h - 40 + j * 13 - 6 * np.abs(np.sin((x + j * 17) / (38 + 6 * j) * np.pi)))) for j in range(3)]
    d = np.minimum(y - 3 - 3 * np.sin(x / 26), 99)
    hole("p-sea", w, h, d, 391, [(118, 22, 62)], front=list(zip(crest, (.60, .36, .16))))
    f = fibres(h, w, 392)
    for name, back, tones in (("day", rgb(206, 216, 206), (rgb(140, 176, 166), rgb(78, 124, 116), SPRUCE)), ("night", rgb(24, 31, 60), (rgb(82, 98, 146), rgb(62, 78, 126), rgb(44, 56, 98)))):
        col = np.broadcast_to(back, f.shape + (3,)).copy()
        for c, tone in zip(crest, tones):
            up = (c > 0).astype(np.float32)
            col = col * (1 - .45 * np.clip(blur(np.roll(up, (int(-2.5 * RS), int(1.5 * RS)), (0, 1)), 1.6) - up, 0, 1))[..., None]
            col = mix(col, tone * (1 + .055 * f)[..., None], np.clip(c * 1.8 + .5, 0, 1))
            col = mix(col, rgb(255, 252, 244), .45 * up * np.exp(-(np.clip(c, 0, None) / .8) ** 2))
        save(f"p-sea-{name}", matt(.2 * f, col, ambient=.6), np.clip(d * 1.8 + .5, 0, 1), 78)


def pin():
    """The pin of the wheel: a brass paper fastener, dull, with a slot."""
    s = 48
    x, y = grid(s, s)
    x, y = x - s / 2, y - s / 2
    r = np.hypot(x, y)
    q = r / (s / 2 - 1.5)
    n = noise(s, s, 5, 395)
    H = 6 * np.sqrt(np.clip(1.02 - q ** 2.6, 0, 1)) - 1.5 * np.clip(1.6 - np.abs(x * .8 + y * .6), 0, 1) * (r < 12) + .10 * n
    col = np.broadcast_to(rgb(196, 152, 82), r.shape + (3,)) * (1 + .05 * n)[..., None]
    save("p-pin", matt(H, col, ambient=.45, k=.08, shine=.22, tight=7), np.clip((s / 2 - 1.5 - r) * 1.6 + .5, 0, 1), 84)


def plates():
    for name, a, b in (("day", SPRUCE, MIST), ("night", BONE, DUSK)):
        w, h = 180, 52
        x, y = grid(w, h)
        d = np.minimum(np.minimum(y, h - y), np.minimum(x, w - x) - 11 * (1 - np.abs(y - h / 2) / (h / 2))) - 1.2  # a ribbon with a notch at each end
        sheet(f"p-main-{name}", w, h, a, d, 301, .5 if name == "day" else .2)
        sheet(f"p-card-{name}", w, 60, b, box(*grid(w, 60), w, 60, 7), 302, .55 if name == "day" else .35)
        sheet(f"p-chip-{name}", 60, 56, b, box(*grid(60, 56), 60, 56, 7), 305, .55 if name == "day" else .35)


def tab():
    """The cut of the chosen tab: a wide window with the word in it."""
    w, h = 104, 48
    x, y = grid(w, h)
    top = 15 - 9 * np.sin(np.clip(x / w, 0, 1) * np.pi) ** .7
    d = np.minimum(np.minimum(y - top, h - 4 - y), np.minimum(x - 4, w - 4 - x))
    hole("p-tab", w, h, d, 306, [(w / 2, h * .62, 62)])


def band():
    """A long cut: it stretches (the row that is now, the number)."""
    w, h = 153, 48
    x, y = grid(w, h)
    hole("p-band", w, h, box(x, y, w, h, 8), 307, [(24, h / 2, 74), (w * .72, h / 2, 74)])


JOBS = {
    "ground-day": lambda: ground("p-sheet-day", CREAM, 291), "ground-night": lambda: ground("p-sheet-night", NIGHT, 291, 1.5, 88),
    "back-day": lambda: ground("p-back-day", rgb(214, 202, 176), 295), "back-night": lambda: ground("p-back-night", rgb(18, 23, 44), 295, 1.5, 88),
    "plates": plates, "switch": switch, "leaves": leaves, "ring": ring, "arches": arches, "pan": pan, "field": field, "serpent": snake, "moon": moon, "waves": waves, "pin": pin,
    "tab": tab, "band": band,
}

if __name__ == "__main__":
    run_all(JOBS, sys.argv[1:] or list(JOBS))
