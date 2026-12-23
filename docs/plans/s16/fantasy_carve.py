"""The chisel of the look `fantasy`: a height field for each carving, and two lights on it.  (needs numpy, scipy, Pillow)

A carving is a map of heights in CSS pixels, drawn at SS times the size. `day()` lights it from the upper left, with the shadow that it throws: the picture has
only shadow and shine, with a clear ground, so one file lies on the stone by day and by night. `against()` is the same stone with a flame behind it: thick stone is dark.
"""
import io

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

SS = 3  # samples for each CSS pixel


class Block:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.H = np.zeros((h * SS, w * SS), np.float32)
        self.S = np.full_like(self.H, -1e9)  # which place of which strand is on top
        self.solid = np.zeros_like(self.H, bool)

    # ---- a round strand that goes over and under itself
    def strand(self, pts, width, z, lift=2.2, round_=1.0, gap=1.6, tag=0.0, skin=None, apart=30.0, loop=False):
        """pts: (n, 2) in CSS px. width, z: arrays for each point; z goes from -1 (under) to 1 (over). skin(s, t, w): what is cut in the back, s along, t across (-1..1)."""
        pts, width, z = np.asarray(pts, np.float32), np.asarray(width, np.float32), np.asarray(z, np.float32)
        step = np.hypot(*np.diff(pts, axis=0).T)
        along = np.concatenate([[0], np.cumsum(step)])
        chunk = max(4, len(pts) // 160)
        spans = [(i, min(i + chunk + 2, len(pts))) for i in range(0, len(pts) - 2, chunk)]
        for a, b in sorted(spans, key=lambda q: z[q[0]:q[1]].mean()):
            p, wide = pts[a:b], width[a:b]
            pad = wide.max() + gap + 2
            x0, y0 = np.maximum(((p.min(0) - pad) * SS).astype(int), 0)
            x1, y1 = np.minimum(((p.max(0) + pad) * SS).astype(int) + 1, [self.w * SS, self.h * SS])
            if x1 <= x0 or y1 <= y0:
                continue
            yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32) / SS
            best, side, at, w, zz = np.full(xx.shape, 1e9, np.float32), np.zeros(xx.shape, np.float32), np.zeros(xx.shape, np.float32), np.ones(xx.shape, np.float32), np.zeros(xx.shape, np.float32)
            for i in range(len(p) - 1):
                d = p[i + 1] - p[i]
                n2 = float(d @ d) or 1e-6
                u = np.clip(((xx - p[i, 0]) * d[0] + (yy - p[i, 1]) * d[1]) / n2, 0, 1)
                ex, ey = xx - p[i, 0] - u * d[0], yy - p[i, 1] - u * d[1]
                dist = np.hypot(ex, ey)
                near = dist < best
                best = np.where(near, dist, best)
                side = np.where(near, np.sign(d[0] * ey - d[1] * ex), side)
                at = np.where(near, along[a + i] + u * step[a + i], at)
                w = np.where(near, wide[i] + u * (wide[i + 1] - wide[i]), w)
                zz = np.where(near, z[a + i] + u * (z[a + i + 1] - z[a + i]), zz)
            view, S, solid = self.H[y0:y1, x0:x1], self.S[y0:y1, x0:x1], self.solid[y0:y1, x0:x1]
            far = np.abs(S - (at + tag))
            other = (np.minimum(far, np.abs(along[-1] - far)) if loop else far) > apart
            view[:] = np.where((best < w + gap) & other & (best >= w), np.minimum(view, .4), view)
            t = np.clip(best / np.maximum(w, .05), 0, 1)
            # a chisel leaves planes: a flat back, and a slope to each side
            own = lift * (1 + zz) + round_ * w * (np.clip((1 - t) / .52, 0, 1) * .86 + .14 * np.sqrt(1 - t ** 2 * .985))
            if skin:
                own = own - skin(at, t * side, w)
            on = best < w
            view[:] = np.where(on, np.where(other, own, np.maximum(view, own)), view)
            S[:] = np.where(on, at + tag, S)
            solid |= on
        return along[-1]

    # ---- a flat form with round edges
    def form(self, polygon, high=5.0, soft=5.0, base=0.0, power=.6, cut=False, moat=0.0):
        """A polygon that stands `high` over the ground, its edge round over `soft` px. cut: a hollow of that form."""
        m = self.mask(polygon)
        d = nd.distance_transform_edt(m) / SS
        own = base + high * np.clip(d / soft, 0, 1) ** power
        if moat:
            self.H = np.where(~m & (nd.distance_transform_edt(~m) / SS < moat), np.minimum(self.H, .4), self.H)
        self.H = np.where(m, self.H - high * np.clip(d / soft, 0, 1) ** power, self.H) if cut else np.where(m, np.maximum(own, 0), self.H)
        self.solid |= m
        self.S[m] = -1e9
        return m

    def mask(self, polygon):
        im = Image.new("L", (self.w * SS, self.h * SS))
        d = ImageDraw.Draw(im)
        for ring in ([polygon] if np.ndim(polygon[0][0]) == 0 else polygon):
            d.polygon([(float(x) * SS, float(y) * SS) for x, y in ring], fill=255)
        return np.asarray(im) > 127

    def line(self, pts, wide=1.2, deep=1.4):
        """A line cut with the corner of the chisel: a V."""
        im = Image.new("L", (self.w * SS, self.h * SS), 0)
        ImageDraw.Draw(im).line([(float(x) * SS, float(y) * SS) for x, y in pts], fill=255, width=1)
        d = nd.distance_transform_edt(np.asarray(im) == 0) / SS
        self.H -= deep * np.clip(1 - d / wide, 0, 1)

    # ---- the two lights
    def smooth(self, by=.34):
        return nd.gaussian_filter(self.H, by * SS)

    def shade(self, sun=(-.55, -.62, .56), depth=1.0, throw=.85, rough=.18, seed=3):
        H = self.smooth() * depth
        rng = np.random.default_rng(seed)
        H = H + rough * nd.gaussian_filter(rng.standard_normal(H.shape), 1.6 * SS) * 6 * (H > .3)
        gy, gx = np.gradient(H, 1 / SS)
        n = np.sqrt(gx ** 2 + gy ** 2 + 1)
        L = np.array(sun) / np.linalg.norm(sun)
        lit = np.clip((-gx * L[0] - gy * L[1] + L[2]) / n, 0, None) / L[2]
        # the shadow that it throws
        run, rise = np.hypot(L[0], L[1]), L[2]
        shadow = np.zeros_like(H)
        for k in range(1, 46):
            px = k * .5
            off = (L[1] / run * px * SS * -1, L[0] / run * px * SS * -1)
            over = nd.shift(H, off, order=1, mode="nearest") - (H + px * rise / run / throw)
            shadow = np.maximum(shadow, np.clip(over / (.7 + px * .12), 0, 1))
        around = nd.gaussian_filter(H, 3.2 * SS) - H
        dark = np.clip(1 - .085 * np.clip(around, 0, None), .55, 1)
        warm = nd.gaussian_filter(lit, .8 * SS) * .35 + lit * .65  # the light goes a little way into the stone
        return warm * (1 - .62 * nd.gaussian_filter(shadow, .5 * SS)) * dark

    def day(self, ink=(46, 34, 48), shine=(255, 251, 240), body=(203, 197, 188), coat=.46, scale=1.6, **k):
        """Shadow and shine on a clear ground. The strand itself has a thin coat of the colour of the stone by day: by day nobody sees it, by night it lifts the form out of the dark."""
        r = small(self.shade(**k), scale)
        fill = coat * np.clip(small(nd.gaussian_filter((self.H > .9).astype(np.float32), .5 * SS), scale), 0, 1)
        a = np.where(r < 1, np.clip((1 - r) * .92, 0, .74), np.clip((r - 1) * 1.3, 0, .86))
        a[a < .012] = 0
        m = np.clip((nd.gaussian_filter(r, 1.1) - .98) / .05, 0, 1)[..., None]  # ink or shine: a soft change, or the file is heavy
        top = np.array(ink) * (1 - m) + np.array(shine) * m
        out = a + fill * (1 - a)
        rgb = (top * a[..., None] + np.array(body) * (fill * (1 - a))[..., None]) / np.maximum(out, 1e-3)[..., None]
        rgb = np.where(out[..., None] > .01, rgb, np.array(body))
        return Image.fromarray(np.dstack([rgb, out * 255]).astype(np.uint8), "RGBA")

    def against(self, thick=.13, ink=(58, 17, 8), scale=1.0, most=.86):
        """The stone before a flame: the thicker, the darker. A clear picture too, so the flame behind it can move."""
        H = self.smooth(.62)
        a = small(1 - np.exp(-thick * np.clip(H - .25, 0, None)), scale) * most
        a[a < .015] = 0
        return Image.fromarray(np.dstack([np.broadcast_to(np.array(ink), a.shape + (3,)), a * 255]).astype(np.uint8), "RGBA")


def veins(size=320, seed=5):
    """The stone itself, a square that repeats: the soft bands of alabaster, brown and white, as the water laid them down."""
    rng = np.random.default_rng(seed)
    def cloud(by):
        c = nd.gaussian_filter(rng.standard_normal((size, size)), by, mode="wrap")
        return c / c.std()
    y, x = np.mgrid[0:size, 0:size]
    bend = cloud(44) * 26 + cloud(18) * 5
    at = (2 * y + x + bend) / size * 2 * np.pi  # whole turns in both ways, so that the square repeats
    wave = np.sin(at) * .5 + np.sin(at * 3 + 1.1) * .3 + np.sin(at * 7 + .4) * .24 + np.sin(at * 13 + 2) * .15
    down, up = np.clip(wave - .30, 0, 1) * .30, np.clip(-wave - .28, 0, 1) * .36
    m = nd.gaussian_filter((up > down).astype(float), 1.2)[..., None]
    rgb = np.array((122, 72, 40)) * (1 - m) + np.array((255, 252, 244)) * m
    return Image.fromarray(np.dstack([rgb, np.maximum(down, up) * 255]).astype(np.uint8), "RGBA")


def small(a, scale):
    h, w = a.shape
    im = Image.fromarray(a.astype(np.float32), "F").resize((round(w * scale / SS), round(h * scale / SS)), Image.LANCZOS)
    return np.asarray(im)


def webp(im, quality=62, alpha=60):
    f = io.BytesIO()
    im.save(f, "WEBP", quality=quality, method=6, alpha_quality=alpha)
    return f.getvalue()
