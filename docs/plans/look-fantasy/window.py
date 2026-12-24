#!/usr/bin/env python3
"""The surfaces of direction 2, glass and lead: python3 docs/plans/look-fantasy/window.py [name ...]   writes img/w-*.webp
The glass is one picture with no colour: the CSS gives each pane its colour (`background-blend-mode`)."""
from light import *

LEAD, TIN = rgb(74, 78, 84), rgb(196, 202, 206)


def plaster(name, colour, seed, dark):
    w = h = 220
    H = .9 * clouds(h, w, 60, seed) + .05 * noise(h, w, 1.1, seed + 1)
    H = H + .22 * blur(scratches(h, w, 120, seed + 2, (24, 70), .3), .7, True)  # the way of the trowel
    col = np.broadcast_to(colour, H.shape + (3,)) * (1 + .025 * clouds(h, w, 90, seed + 3))[..., None]
    save(name, matt(H, col, True, ambient=.5, k=.1), q=62)


def glass():
    """Old glass, blown and rolled: long streaks, waves, small bubbles. Grey round 128, for hard-light."""
    w = h = 200
    s = 201
    a = clouds(h, w, 46, s)
    st = nd.gaussian_filter1d(noise(h, w, 2.2, s + 1), 34, axis=1, mode="wrap")
    st = st / st.std()
    v = 128 + 17 * a + 8 * st + 5 * noise(h, w, 7, s + 2)
    rng = np.random.default_rng(s)
    x, y = grid(w, h)
    for _ in range(46):
        cx, cy, r = rng.random() * w, rng.random() * h, rng.uniform(.5, 1.7)
        dx, dy = np.abs(x - cx), np.abs(y - cy)
        q = np.hypot(np.minimum(dx, w - dx) * .8, np.minimum(dy, h - dy)) / r
        v = v + 24 * np.exp(-((q - .8) / .3) ** 2) * np.sign(y - cy + .01) * np.sign(.5) - 6 * (q < .7)
    save("w-glass", np.repeat(v[..., None], 3, -1), q=62)


def cameprofile(e, half, n):
    """A came: the lead between two panes. A round ridge, a little uneven, tinned where the panes meet."""
    return 2.3 * np.sqrt(np.clip(1 - (np.abs(e) / half) ** 2.3, 0, 1)) + .10 * n


def lead(H, on, n, bright=0.):
    col = mix(np.broadcast_to(LEAD, H.shape + (3,)), TIN, np.clip(.12 + .14 * n + bright, 0, 1))
    return metal(H, col, TIN * .62, warm=.18, spread=1.4)


def came(name, w, h, corner, half=2.6, shape="round"):
    """The frame of a pane for `border-image`, open in the middle."""
    x, y = grid(w, h)
    dx, dy = np.minimum(x, w - x), np.minimum(y, h - y)
    cx, cy = np.clip(corner - dx, 0, None), np.clip(corner - dy, 0, None)
    d = np.where((cx > 0) & (cy > 0), corner - np.hypot(cx, cy), np.minimum(dx, dy)) - half - .5
    n = noise(h, w, 5, 211)
    d = d + .16 * noise(h, w, 14, 212)
    sold = np.exp(-(np.hypot(dx - corner * .45, dy - corner * .45) / 5) ** 2)
    out = lead(cameprofile(d, half + .5 * sold, n) + .7 * sold, None, n, .4 * sold)
    al = np.clip((half + .5 * sold - np.abs(d)) * 1.8 + .4, 0, 1)
    inner = .5 * np.clip(1 - (d - half) / 3.4, 0, 1) * (d > 0)  # the lead throws a small shadow on the glass
    save(name, out * al[..., None], np.maximum(al, inner), 82)


def leads(name, w, h, lines, frame=None, half=1.9, circles=(), solder=True, outer=2.6, clip=None, q=80):
    """A net of leads: straight or bent lines, circles, and a drop of tin where they meet. lines: each a list of points."""
    x, y = grid(w, h)
    H, al, tin = np.zeros(x.shape), np.zeros(x.shape), np.zeros(x.shape)
    n = noise(h, w, 5, 221)
    shade = np.zeros(x.shape)

    def add(e, hw):
        nonlocal H, al, shade
        H = np.maximum(H, cameprofile(e, hw, n) * (np.abs(e) < hw + .4))
        al = np.maximum(al, np.clip((hw - np.abs(e)) * 1.8 + .4, 0, 1))
        shade = np.maximum(shade, .42 * np.clip(1 - (np.abs(e) - hw) / 2.6, 0, 1))
    ends = []
    for ln in lines:
        p = np.asarray(ln, np.float32)
        e = np.full(x.shape, 1e9, np.float32)
        for a, b in zip(p[:-1], p[1:]):
            d = b - a
            u = np.clip(((x - a[0]) * d[0] + (y - a[1]) * d[1]) / max(float(d @ d), 1e-6), 0, 1)
            e = np.minimum(e, np.hypot(x - a[0] - u * d[0], y - a[1] - u * d[1]))
        add(e + .12 * n, half)
        ends += [p[0], p[-1]]
    for cx, cy, r in circles:
        add(np.hypot(x - cx, y - cy) - r + .12 * n, outer)
    if solder:
        for ex, ey in ends:
            tin = np.maximum(tin, np.exp(-(np.hypot(x - ex, y - ey) / 2.6) ** 2))
    H = H + .9 * tin * (al > .2)
    out = lead(H, None, n, .55 * tin)
    if clip is not None:
        al, shade = al * clip(x, y), shade * clip(x, y)
    save(name, out * al[..., None], np.maximum(al, shade), q)


def rose(size=148, petals=20):
    """The rose window of the dial: a pane for each step of the light, in two rings."""
    c, lines = size / 2, []
    a0, step = 135, 270 / petals
    R, m, r = c - 3.5, c - 13, c - 27
    pt = lambda a, q: (c + q * np.cos(np.deg2rad(a)), c + q * np.sin(np.deg2rad(a)))
    for i in range(petals + 1):
        lines.append([pt(a0 + i * step, r), pt(a0 + i * step, R)])
    for i in range(petals):  # the points of the petals
        a = a0 + i * step
        bow = [pt(a + step * u, m + 6.2 * np.sin(np.pi * u) ** .8) for u in np.linspace(0, 1, 9)]
        lines.append(bow)
    leads("w-rose", size, size, lines, circles=[(c, c, R), (c, c, r)], half=1.15, outer=2.5)


def arch(cx, half, top, foot, k=15, pointed=1.28):
    """The line of a pointed arch, from its left foot to its right one."""
    r = half * 2 * pointed / 1.28
    y0 = top + np.sqrt(max(r ** 2 - (r - half) ** 2, 1))
    left = [(cx - half + r - r * np.cos(t), y0 - r * np.sin(t)) for t in np.linspace(0, np.arccos((r - half) / r), k)]
    return [(cx - half, foot)] + left + [(2 * cx - px, py) for px, py in left[::-1]] + [(cx + half, foot)]


def lancets():
    """Three windows with pointed arches. One, two or three panes stand in them: low, mid, high."""
    w, h = 153, 112
    lines = []
    for i in range(3):
        cx, half = 25.5 + i * 51, 21.5
        a = arch(cx, half, 5, h - 5)
        lines.append(a + [a[0]])
        for j in range(1, i + 1):  # the leads between the panes
            yy = h - 5 - j * (h - 10) / (i + 1)
            lines.append([(cx - half, yy), (cx + half, yy)])
    leads("w-lancets", w, h, lines, half=2.0, solder=True)


def tabs():
    """One window with a pointed arch, for a tab: it stretches in its lower half only."""
    w, h = 104, 58
    a = [(3.5, h - 3), (3.5, 25), (4.5, 19), (8, 14), (14, 10.5), (24, 8), (38, 5.6), (52, 3), (66, 5.6), (80, 8), (90, 10.5), (96, 14), (99.5, 19), (100.5, 25), (100.5, h - 3)]
    leads("w-tab", w, h, [a + [a[0]]], half=2.4)


def quarry():
    """Diamonds in lead: the net repeats."""
    w, h = 38, 50
    x, y = grid(w, h)
    n = noise(h, w, 5, 231)
    e = np.full(x.shape, 1e9)
    l = np.hypot(w, h)
    for s in (1, -1):
        for o in (-1, 0, 1, 2):
            t = (h * x - s * w * y) / l  # the distance from a line through a corner
            e = np.minimum(e, np.abs(t - o * w * h / l))
    k = np.minimum.reduce([np.hypot(x - a, y - b) for a in (0, w) for b in (0, h)] + [np.hypot(x - w / 2, y - h / 2)])
    tin = np.exp(-(k / 2.6) ** 2)
    H = cameprofile(e, 1.5 + .4 * tin, n) + .8 * tin
    al = np.clip((1.5 + .5 * tin - e) * 1.8 + .4, 0, 1)
    out = lead(H, None, n, .55 * tin)
    save("w-quarry", out * al[..., None], np.maximum(al, .3 * np.clip(1 - (e - 1.5) / 2.4, 0, 1)), 84)


def snake():
    """The serpent as a glazier makes it: green panes between two leads, a lead across at each hand's breadth."""
    s = 340
    p, w, z, way, u = serpent(s, half=.0285)
    at, t, k, on = strand(p, w, z, way, s, .6, 34)
    x, y = grid(s, s)
    ww, t = np.where(on, w[k], 1), np.abs(t)
    body = 12.  # how long a pane is
    g = way[-1] - at + .55 * np.where(on, t, 0)  # a lead across leans back at the sides
    headlen = 5.0 * s * .0285
    cross = np.where(g > headlen, np.abs((g - headlen + body / 2) % body - body / 2), np.abs(g - headlen))
    cross = np.where((ww > 3) | (g < headlen), cross, 9) * .88
    n = noise(s, s, 5, 241)
    edge = np.abs(t - ww + 1.3)
    half = np.where(ww < 4, 1.0, 1.45)
    near = np.minimum(edge, np.where(on, cross + .35, 9))
    H = np.where(on, cameprofile(near, half, n), 0)
    al = np.where(on, np.clip((half - near) * 1.8 + .4, 0, 1), 0)
    pane = np.floor((g - headlen) / body).astype(int)
    tone = np.array([rgb(34, 128, 96), rgb(58, 156, 108), rgb(24, 108, 104), rgb(92, 170, 96)])[(pane * 7 % 4)]
    tone = np.where((g < headlen)[..., None], rgb(196, 158, 52), tone)
    round_ = 1.15 - .55 * np.clip(t / np.maximum(ww, 1), 0, 1) ** 2 + .16 * clouds(s, s, 20, 243)
    col = tone * round_[..., None]
    i = int(np.argmin(np.abs(u - 3.4)))
    d = p[i] - p[i - 30]
    d = d / np.hypot(*d)
    for side in (1, -1):
        ex, ey = p[i] + side * np.array([-d[1], d[0]]) * w[i] * .42
        q = np.hypot(x - ex, y - ey)
        col = np.where((q < 2)[..., None], rgb(20, 16, 12), col)
    out = np.where((al > .5)[..., None], lead(H, None, n), col)
    sh = blur(np.roll(on.astype(np.float32), (int(2.4 * RS), int(1.6 * RS)), (0, 1)), 1.5) * .45
    a = blur(on.astype(np.float32), .22)
    save("w-serpent", out * on[..., None], np.maximum(np.clip(a * 2 - .6, 0, 1), sh), 74)


def pan():
    """The leads of the pan: a rose with eight round panes, one for each note, and one in the middle."""
    s = 340
    c, R = s / 2, s / 2 - 4
    pt = lambda a, q: (c + q * np.sin(a), c + q * np.cos(a))
    lines = [[pt(i / 8 * TAU, .153 * s), pt(i / 8 * TAU, R)] for i in range(8)]
    x, y = grid(s, s)
    leads("w-pan", s, s, lines, circles=[(c, c, R), (c, c, .153 * s)], half=1.7, outer=3.0, q=74)


def moon():
    """The moon is of white glass in five panes; and the lead that goes round it."""
    s = 112
    x, y = grid(s, s)
    r = np.hypot(x - s / 2, y - s / 2)
    R = s / 2 - 3
    v = .72 + .09 * clouds(s, s, 24, 251) - .2 * (r / R) ** 3
    rng = np.random.default_rng(4)
    for _ in range(9):  # its seas, painted on the glass and burnt in
        a, q, k = rng.random() * TAU, np.sqrt(rng.random()) * R * .7, rng.uniform(5, 13)
        e = np.hypot(x - s / 2 - q * np.cos(a), y - s / 2 - q * np.sin(a)) / k + .10 * noise(s, s, 4, 252)
        v = v - .16 * np.clip((1.05 - e) / .35, 0, 1)
    save("w-moon", ramp(v, (0, (96, 84, 70)), (.4, (206, 180, 132)), (.62, (250, 236, 196)), (.85, (255, 252, 238))), np.clip((R - r) * 1.6 + .5, 0, 1), 80)
    leads("w-ringlead", s, s, [], circles=[(s / 2, s / 2, R)], outer=2.6, solder=False)


def knob():
    """The knob of the dial: brass from a lathe, fine rings, a milled edge."""
    size = 88
    x, y = grid(size, size)
    x, y = x - size / 2, y - size / 2
    r, a = np.hypot(x, y), np.arctan2(y, x)
    R = size / 2 - 1.5
    q = r / R
    H = 9 * np.clip(1 - np.clip((q - .84) / .16, 0, 1) ** 2, 0, 1) - .75 * (.5 + .5 * np.cos(a * 60)) * np.clip((q - .86) / .05, 0, 1)
    H = H - 1.5 * np.exp(-((q - .80) / .022) ** 2) - 3.2 * np.clip(1 - (q / .74) ** 6, 0, 1) + 4.4 * np.clip(1 - (q / .34) ** 2, 0, 1) ** .7
    H = H + .07 * np.cos(r * 5.2) * (q < .74) + .05 * noise(size, size, 5, 15)
    col = mix(np.broadcast_to(rgb(178, 128, 60), r.shape + (3,)), rgb(255, 224, 150), .5 * np.exp(-((q - .83) / .03) ** 2) + .35 * np.exp(-((q - .32) / .05) ** 2))
    save("w-knob", metal(H, col, rgb(255, 236, 184) * .8, warm=.3, spread=2.4, k=.14) * np.clip(.35 + (R - r) / 2.4, .35, 1)[..., None], np.clip((R - r) * 1.5 + .5, 0, 1), 84)


def rondel():
    """The bottom of a blown bottle, in a ring of lead: what one slides."""
    s = 36
    x, y = grid(s, s)
    x, y = x - s / 2, y - s / 2
    r = np.hypot(x, y)
    n = noise(s, s, 6, 261)
    lead_ = cameprofile(r - 15.2, 2.4, n)
    on = np.abs(r - 15.2) < 2.4
    w = .5 + .5 * np.cos((r + .5 * n) * 1.55)
    v = .50 + .22 * w + .30 * np.clip((-x * .55 - y * .8) / 13, -1, 1) + .55 * np.exp(-(np.hypot(x + 4.6, y + 5.4) / 2.6) ** 2) - .34 * np.exp(-((r - 3) / 1.1) ** 2)
    col = ramp(v, (0, (6, 26, 74)), (.4, (30, 86, 176)), (.75, (116, 176, 232)), (1.1, (240, 250, 255)))
    save("w-rondel", np.where(on[..., None], lead(lead_, None, n, .2), col), np.clip((17.4 - r) * 1.6 + .5, 0, 1), 86)


def main_():
    """The leads of the first button: a pane between two small ones."""
    leads("w-main", 160, 52, [[(3, 3), (157, 3), (157, 49), (3, 49), (3, 3)], [(20, 3), (20, 49)], [(140, 3), (140, 49)], [(3, 26), (20, 26)], [(140, 26), (157, 26)]], half=2.5)


def picture():
    """The window of the card: the sea and a moon, all of it glass in lead."""
    w, h = 149, 46
    x, y = grid(w, h)
    sea = 29 + 2.4 * np.sin(x / 12.5)
    low = 38 + 2.2 * np.sin(x / 9 + 1)
    mx, my, mr = 108, 16, 8.5
    g = np.asarray(Image.open(HERE / "img/w-glass.webp").convert("L").resize((200 * RS, 200 * RS)), np.float32)[:h * RS, :w * RS] / 128
    t = np.floor((x + 9 * np.sin(y / 9)) / 37).astype(int)
    sky = np.array([rgb(62, 108, 168), rgb(84, 134, 186), rgb(112, 160, 198), rgb(76, 124, 180), rgb(56, 98, 160)])[np.clip(t, 0, 4)]
    col = np.where((y > sea)[..., None], rgb(26, 118, 124), sky)
    col = np.where((y > low)[..., None], rgb(14, 82, 100), col)
    q = np.hypot(x - mx, y - my)
    col = np.where((q < mr)[..., None], rgb(236, 236, 220), col) * (g ** 1.2)[..., None]
    X = np.linspace(2, w - 2, 60)
    lines = [[(2, 2), (w - 2, 2), (w - 2, h - 2), (2, h - 2), (2, 2)], list(zip(X, 29 + 2.4 * np.sin(X / 12.5))), list(zip(X, 38 + 2.2 * np.sin(X / 9 + 1)))]
    for a, b in (((mx - mr, my), (2, 13)), ((mx + mr, my), (w - 2, 11)), ((mx, my + mr), (mx + 1, 30)), ((60, 2), (64, 27)), ((30, 29), (34, 39)), ((82, 31), (78, 39)), ((122, 29), (126, 40))):
        lines.append([a, b])
    n = noise(h, w, 5, 221)
    H, al = np.zeros(x.shape), np.zeros(x.shape)
    for ln in lines + [[(mx + mr * np.cos(a), my + mr * np.sin(a)) for a in np.linspace(0, TAU, 30)]]:
        e = np.full(x.shape, 1e9, np.float32)
        for a, b in zip(np.asarray(ln[:-1], np.float32), np.asarray(ln[1:], np.float32)):
            d = b - a
            u = np.clip(((x - a[0]) * d[0] + (y - a[1]) * d[1]) / max(float(d @ d), 1e-6), 0, 1)
            e = np.minimum(e, np.hypot(x - a[0] - u * d[0], y - a[1] - u * d[1]))
        hw = 1.9 if ln is lines[0] else 1.15
        H, al = np.maximum(H, cameprofile(e, hw, n) * (e < hw)), np.maximum(al, np.clip((hw - e) * 1.8 + .4, 0, 1))
    save("w-card", col * (1 - al[..., None]) + lead(H, None, n, .15) * al[..., None], None, 82)


JOBS = {
    "plaster-day": lambda: plaster("w-plaster-day", rgb(240, 236, 226), 191, 0),
    "plaster-night": lambda: plaster("w-plaster-night", rgb(40, 44, 62), 191, 1),
    "glass": glass, "came": lambda: came("w-came", 84, 60, 8), "came-fine": lambda: came("w-came-round", 84, 40, 19, 2.3),
    "rose": rose, "lancets": lancets, "tab": tabs, "quarry": quarry, "serpent": snake, "pan": pan, "moon": moon,
    "knob": knob, "rondel": rondel, "main": main_, "card": picture,
}

if __name__ == "__main__":
    run_all(JOBS, sys.argv[1:] or list(JOBS))
