"""Height fields, noise that repeats, and the light on them. Used by forged.py, window.py and paper.py.  (needs numpy, scipy, Pillow)

A surface is a map of heights in CSS pixels, drawn at RS samples for each CSS pixel; a picture is saved at OUT samples.
"""
import multiprocessing
import multiprocessing.connection
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import cKDTree

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "s16"))  # the chisel of the look of today: a strand that goes over and under itself
RS, OUT, TAU = 4, 2, 2 * np.pi


def noise(h, w, size, seed, power=1.0):
    """Soft noise that repeats at its edges. size: how large its spots are, in CSS px. Middle 0, spread 1."""
    H, W = int(h * RS), int(w * RS)
    f = np.fft.rfft2(np.random.default_rng(seed).standard_normal((H, W)))
    r = np.hypot(np.fft.fftfreq(H)[:, None], np.fft.rfftfreq(W)[None]) * size * RS
    n = np.fft.irfft2(f * np.exp(-(r * 1.6) ** 2) * r ** (power - 1 if power > 1 else 0), (H, W))
    return ((n - n.mean()) / n.std()).astype(np.float32)


def clouds(h, w, size, seed, steps=4):
    n = sum(noise(h, w, size / 2 ** i, seed + i) / 1.7 ** i for i in range(steps))
    return n / n.std()


def cells(h, w, across, seed, jitter=.8):
    """Places on a loose grid that repeats: the distance to the nearest and to the second, in CSS px, and which one."""
    rng = np.random.default_rng(seed)
    ny, nx = max(2, round(h / across)), max(2, round(w / across))
    gy, gx = np.mgrid[0:ny, 0:nx]
    p = np.c_[((gx + .5 + (gy % 2) * .5 + (rng.random(gx.shape) - .5) * jitter) * w / nx).ravel() % w, ((gy + .5 + (rng.random(gx.shape) - .5) * jitter) * h / ny).ravel() % h]
    yy, xx = np.mgrid[0:int(h * RS), 0:int(w * RS)] / RS
    d, i = cKDTree(p, boxsize=[w, h]).query(np.c_[xx.ravel(), yy.ravel()], k=2)
    s = xx.shape
    return d[:, 0].reshape(s).astype(np.float32), d[:, 1].reshape(s).astype(np.float32), i[:, 0].reshape(s)


def scratches(h, w, n, seed, long=(8, 46), lean=None):
    """Fine lines, 0 to 1, that repeat at the edges."""
    rng = np.random.default_rng(seed)
    im = Image.new("L", (int(w * RS), int(h * RS)), 0)
    d = ImageDraw.Draw(im)
    for _ in range(n):
        x, y, a, l = rng.random() * w, rng.random() * h, (rng.random() * TAU if lean is None else lean + rng.normal() * .35), rng.uniform(*long)
        for ox in (-w, 0, w):
            for oy in (-h, 0, h):
                d.line([((x + ox) * RS, (y + oy) * RS), ((x + ox + l * np.cos(a)) * RS, (y + oy + l * np.sin(a)) * RS)], fill=int(rng.uniform(90, 255)), width=1)
    return np.asarray(im, np.float32) / 255


def blur(a, px, wrap=False):
    return nd.gaussian_filter(a, px * RS, mode="wrap" if wrap else "nearest")


def grid(w, h):
    yy, xx = np.mgrid[0:int(h * RS), 0:int(w * RS)].astype(np.float32)
    return (xx + .5) / RS, (yy + .5) / RS


def ramp(x, *stops):
    """A colour for each value: (at, (r, g, b)), ..."""
    at = [s[0] for s in stops]
    return np.stack([np.interp(x, at, [s[1][i] for s in stops]) for i in range(3)], -1).astype(np.float32)


def mix(a, b, t):
    t = np.clip(t, 0, 1)[..., None]
    return a * (1 - t) + b * t


def rgb(*c):
    return np.array(c, np.float32)


def normal(H, wrap=False):
    mode = "wrap" if wrap else "nearest"
    gx, gy = nd.sobel(H, 1, mode=mode) * RS / 8, nd.sobel(H, 0, mode=mode) * RS / 8
    n = np.sqrt(gx ** 2 + gy ** 2 + 1)
    return -gx / n, -gy / n, 1 / n


def thrown(H, wrap=False, reach=9, rise=.75, soft=.8, sun=(-.62, -.78)):
    """The shadow that a high place throws, 0 to 1."""
    out = np.zeros_like(H)
    for k in range(1, int(reach * 2) + 1):
        px = k / 2
        s = (round(-sun[1] * px * RS), round(-sun[0] * px * RS))
        m = np.roll(H, s, (0, 1)) if wrap else nd.shift(H, s, order=0, mode="nearest")
        out = np.maximum(out, np.clip((m - H - px * rise) / (soft + px * .1), 0, 1))
    return blur(out, .3, wrap)


def hollow(H, px, k, wrap=False, low=.45):
    """A low place gets less light."""
    return np.clip(1 - k * np.clip(blur(H, px, wrap) - H, 0, None), low, 1)


def matt(H, colour, wrap=False, sun=(-.5, -.62, .6), ambient=.42, k=.10, spread=3, shadow=.5, reach=0, shine=0., tight=24):
    """Leather, stone, plaster, paper: a dull surface."""
    n = normal(H, wrap)
    L = np.array(sun) / np.linalg.norm(sun)
    lit = np.clip(n[0] * L[0] + n[1] * L[1] + n[2] * L[2], 0, None) / L[2]
    a = (ambient + (1 - ambient) * lit) * hollow(H, spread, k, wrap)
    if reach:
        a = a * (1 - shadow * thrown(H, wrap, reach))
    out = colour * a[..., None]
    if shine:
        hx, hy, hz = L[0], L[1], L[2] + 1
        m = np.sqrt(hx * hx + hy * hy + hz * hz)
        out = out + 255 * shine * np.clip((n[0] * hx + n[1] * hy + n[2] * hz) / m, 0, 1)[..., None] ** tight
    return out


def metal(H, colour, gleam, wrap=False, warm=.55, k=.13, spread=2.5, shadow=.55, reach=0, key=1., tight=.34):
    """A metal shows what is round it: a cold window at the upper left, a dark room, and a fire at the lower right."""
    x, y, z = normal(H, wrap)
    rx, ry = 2 * z * x, 2 * z * y
    lit = np.clip(-.5 * x - .62 * y + .6 * z, 0, None) / .6
    window = np.exp(-((rx + .5) ** 2 + (ry + .62) ** 2) / tight ** 2)
    fire = np.exp(-((rx - .62) ** 2 + (ry - .6) ** 2) / (tight * 1.05) ** 2)
    room = .5 - .42 * ry
    a = hollow(H, spread, k, wrap)
    if reach:
        a = a * (1 - shadow * thrown(H, wrap, reach))
    out = colour * ((.30 + .42 * room + .50 * lit) * a)[..., None]
    out = out + gleam * (key * window * a)[..., None] + rgb(255, 138, 52) * (warm * fire * np.sqrt(a))[..., None]
    return out


def save(name, colour, alpha=None, q=80, size=None):
    """Brings the picture to OUT samples and writes img/<name>.webp."""
    h, w = colour.shape[:2]
    a = np.ones((h, w), np.float32) if alpha is None else np.clip(alpha, 0, 1)
    c = np.clip(colour, 0, 255)
    f = RS // OUT
    pa = a.reshape(h // f, f, w // f, f).mean((1, 3))
    pc = (c * a[..., None]).reshape(h // f, f, w // f, f, 3).mean((1, 3)) / np.maximum(pa, 1e-4)[..., None]
    if alpha is None:
        im = Image.fromarray(np.uint8(pc + .5))
    else:
        im = Image.fromarray(np.dstack([np.uint8(np.clip(pc, 0, 255) + .5), np.uint8(pa * 255 + .5)]), "RGBA")
    if size:
        im = im.resize(size, Image.LANCZOS)
    p = HERE / "img" / f"{name}.webp"
    im.save(p, "WEBP", quality=q, method=6, alpha_quality=88)
    print(f"{name:18} {im.size[0]:4} x {im.size[1]:<4} {p.stat().st_size / 1000:6.1f} kB")


HEAD = ([0, .35, 1.2, 2.4, 3.6, 5.2, 7.5, 12], [.42, .74, 1.02, 1.42, 1.46, .98, .88, 1])  # neck, cheeks and nose: how wide, from the nose on


def serpent(size, R=.360, A=.106, half=.0235, node=.018, twist=1., head=HEAD, past=.13, tuck=False):
    """One serpent that makes eight loops, one round each field of the pan (the circle of ui/lib/instruments/handpan.css). It goes round two times. At the top it does
    not cross itself: there the head comes to the tail; with tuck the tail goes in under the body, and the head lies free. Gives the line, its half width and how high it lies (-1 to 1), in CSS px."""
    n = 5200
    k = np.linspace(0, 1, n)
    lead = .10 if tuck else .02  # past: how far the head goes over the top
    th = np.pi - lead + (TAU * 2 + past + lead) * k  # from the top, 0 is the foot
    first = th < np.pi + TAU
    s = np.sin(4 * th)
    r = np.where(first, R + A * np.where(th < np.pi, 0, s), R - A * s)
    near = np.abs(th - np.pi - TAU)  # the inner bow at the top, half way
    join = np.exp(-(near / .16) ** 2)
    r = r - join * node
    ends = np.minimum(np.abs(th - np.pi), np.abs(th - np.pi - 2 * TAU))
    r = np.where(th > np.pi + 2 * TAU, R, r) + np.exp(-(ends / .16) ** 2) * node * np.where(k > .5, 3.3 if tuck else 2.5, -4.6 if tuck else 1.7)
    r = nd.gaussian_filter1d(r, 26, mode="nearest")
    z = np.where(first, 1, -1) * np.cos(4 * th) * (1 - join) * (1 - np.exp(-(ends / .1) ** 2)) + np.exp(-(ends / .1) ** 2) * np.where(k > .5, 1.3, -.6)
    z = nd.gaussian_filter1d(z, 20, mode="nearest") * twist
    p = np.c_[size / 2 + size * r * np.sin(th), size / 2 + size * r * np.cos(th)]
    p = nd.gaussian_filter1d(p, 75, axis=0, mode="nearest")
    w = size * half * (.30 + .70 * np.clip(k / .22, 0, 1) ** .7)
    way = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    u = (way[-1] - way) / (size * half)
    w = w * np.interp(u, *head)
    return p, w, z, way, u


def run_all(jobs, names):
    """Each picture in a process of its own, four at a time."""
    ctx = multiprocessing.get_context("fork")
    wait, busy, bad = list(names), [], 0
    while wait or busy:
        while wait and len(busy) < 4:
            p = ctx.Process(target=jobs[wait.pop(0)])
            p.start()
            busy.append(p)
        multiprocessing.connection.wait([p.sentinel for p in busy])
        bad += sum(bool(p.exitcode) for p in busy if p.exitcode is not None)
        busy = [p for p in busy if p.exitcode is None]
    sys.exit(bool(bad))


def refine(at, on, p, way, reach=46):
    """The strand is drawn in short pieces, and each ends round. For each point of it: the place on the line that is really the nearest, near the one that was found."""
    y, x = np.nonzero(on)
    i0 = np.searchsorted(way, at[on]).clip(0, len(p) - 1)
    best, dist = i0.copy(), np.full(len(x), 1e9, np.float32)
    px, py = (x + .5) / RS, (y + .5) / RS
    for o in range(-reach, reach + 1, 2):
        i = (i0 + o).clip(0, len(p) - 1)
        d = np.hypot(px - p[i, 0], py - p[i, 1])
        m = d < dist
        best[m], dist[m] = i[m], d[m]
    i = best.clip(1, len(p) - 2)
    t = p[i + 1] - p[i - 1]
    side = np.sign(t[:, 0] * (py - p[i, 1]) - t[:, 1] * (px - p[i, 0]))
    a, e, k = np.zeros(on.shape, np.float32), np.full(on.shape, 99, np.float32), np.zeros(on.shape, int)
    a[on], e[on], k[on] = way[best], dist * side, best
    return a, e, k


def strand(p, w, z, way, s, gap, apart=32):
    """Which place of the serpent is on top at each point: the place, the distance from its middle line, its number, and where it is at all."""
    from fantasy_carve import Block
    b = Block(s, s)
    b.strand(p, w, z, lift=2, round_=1, gap=gap, apart=apart)
    f, c = RS / 3, slice(0, s * RS)
    S = nd.zoom(b.S, f, order=0)[c, c]
    on = nd.zoom(b.solid.astype(np.uint8), f, order=0)[c, c] > 0
    return *refine(np.where(on, S, 0), on, p, way), on
