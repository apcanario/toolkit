"""The land of the look `portfolio`, drawn by the site's own tools/topo.py: the same field, levels and lines, at the shape of a tile.

    python3 docs/plans/s7/terrain.py <clone of portfolio>    prints each drawing as SVG for ui/fronts/portfolio/markup/

Two paths for each core (thin lines, each fourth line), so that a tile has few elements.
"""
import random
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(sys.argv[1]) / "tools"))
import topo  # noqa: E402

# name: (width, height, seed, grid step, [(x, y, height, sigma)])
LANDS = {
    "slider": (600, 258, 11, 6, [(96, 176, .62, 44), (250, 92, .82, 50), (420, 150, 1.0, 62), (560, 60, .7, 46), (330, 236, .5, 40), (30, 40, .5, 40)]),
    "sheet": (276, 438, 5, 6, [(84, 96, .72, 44), (196, 214, 1.0, 58), (70, 330, .8, 46), (236, 392, .6, 40), (236, 40, .5, 36)]),
    "low": (100, 100, 2, 4, [(50, 54, .36, 27)]),
    "mid": (100, 100, 3, 4, [(50, 54, .62, 28)]),
    "high": (100, 100, 8, 4, [(50, 52, 1.0, 27)]),
}


def drawing(name: str) -> str:
    w, h, seed, step, peaks = LANDS[name]
    rng = random.Random(seed)
    peaks = [(*p, rng.uniform(0, 6.283), rng.uniform(0, 6.283)) for p in peaks]
    _, _, svg = topo._lines(peaks, w, h, rng, step, .5 if w > 100 else .35)
    out = []
    for origin, body in re.findall(r'<g class="sw \w+" transform-origin="([^"]+)">(.*?)</g>', svg):
        thin = "".join(re.findall(r'<path class="c" d="([^"]+)"', body))
        idx = "".join(re.findall(r'<path class="c idx" d="([^"]+)"', body))
        paths = (f'<path d="{thin}"/>' if thin else "") + (f'<path class="idx" d="{idx}"/>' if idx else "")
        out.append(f'<g style="transform-origin:{" ".join(f"{float(v):.0f}px" for v in origin.split())}">{paths}</g>')
    return f'<svg class="land" viewBox="0 0 {w} {h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{"".join(out)}</svg>'


for name in LANDS:
    print(f"== {name}\n{drawing(name)}")
