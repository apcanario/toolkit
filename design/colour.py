"""OKLCH colour maths for new-system.py. Standard library only, deterministic. A colour is a "#rrggbb" string."""
from __future__ import annotations

import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "tokens"))

import contrast  # noqa: E402

STEP = 0.005  # the smallest step of lightness that a fix moves


def parts(hex_: str) -> list[float]:
    return [int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)]


def ratio(a: str, b: str) -> float:
    return contrast.ratio(parts(a), parts(b))


def oklch(hex_: str) -> tuple[float, float, float]:
    r, g, b = (c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in parts(hex_))
    l, m, s = (math.cbrt(x) for x in (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b,
                                       0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b,
                                       0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b))
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
    A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
    B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    return L, math.hypot(A, B), math.atan2(B, A)


def _linear(L: float, C: float, h: float) -> tuple[float, float, float]:
    A, B = C * math.cos(h), C * math.sin(h)
    l, m, s = ((L + x * A + y * B) ** 3 for x, y in ((0.3963377774, 0.2158037573), (-0.1055613458, -0.0638541728), (-0.0894841775, -1.2914855480)))
    return (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
            -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
            -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)


def hex_of(L: float, C: float, h: float) -> str:
    """The sRGB colour of an OKLCH one. Out of gamut: the chroma goes down until it fits; lightness and hue stay."""
    L = min(1.0, max(0.0, L))
    fits = lambda c: all(-1e-4 <= v <= 1 + 1e-4 for v in _linear(L, c, h))
    if not fits(C):
        low, high = 0.0, C
        for _ in range(30):
            mid = (low + high) / 2
            low, high = (mid, high) if fits(mid) else (low, mid)
        C = low
    out = []
    for v in _linear(L, C, h):
        v = min(1.0, max(0.0, v))
        out.append(round(255 * (12.92 * v if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055)))
    return "#" + "".join(f"{v:02x}" for v in out)


def shift(hex_: str, by: float = 0.0, chroma: float = 1.0) -> str:
    L, C, h = oklch(hex_)
    return hex_of(L + by, C * chroma, h)


def mix(a: str, b: str, t: float) -> str:
    """Lightness t of the way from a to b; the hue and chroma of a, the chroma a little down."""
    L, C, h = oklch(a)
    return hex_of(L + (oklch(b)[0] - L) * t, C * (1 - t / 2), h)


def nearest(colour: str, needs: list[tuple[str, float]]) -> str | None:
    """The colour with the least change of lightness that reaches each ratio against each ground; None when there is none."""
    ok = lambda c: all(ratio(c, ground) >= want for ground, want in needs)
    if ok(colour):
        return colour
    L, C, h = oklch(colour)
    for i in range(1, int(1 / STEP) + 2):
        found = [c for c in (hex_of(L - i * STEP, C, h), hex_of(L + i * STEP, C, h)) if ok(c)]
        if found:
            return max(found, key=lambda c: min(ratio(c, g) / w for g, w in needs))
    return None
