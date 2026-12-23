#!/usr/bin/env python3
"""The carving of the handpan in fantasy, two strands that make eight eyes: python3 docs/plans/i2/forms.py
It writes the last line of ui/concepts/fantasy/instruments/handpan.css. It needs numpy, scipy and Pillow. All else of the 13 looks is written by hand."""
import base64
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
UI = HERE.parents[2] / "ui"


def fantasy():
    sys.path.insert(0, str(HERE.parent / "s16"))
    import numpy as np
    from fantasy_carve import Block, webp
    from fantasy_forms import skin
    size, tau = 330, 2 * np.pi
    b, m = Block(size, size), 1700
    k = np.linspace(0, 1, m, endpoint=False)
    # the eyes are where the fields are: the first is a sixteenth of a turn from the foot
    th = tau * k
    for side in (1, -1):
        r = size * .362 + side * size * .094 * np.cos(4 * (th - tau / 16))
        pts = np.c_[size / 2 + r * np.sin(th), size / 2 + r * np.cos(th)]
        z = side * np.sin(4 * (th - tau / 16))
        b.strand(np.vstack([pts, pts[:20]]), np.full(m + 20, size * .0235), np.concatenate([z, z[:20]]), lift=2.4, round_=.8, gap=1.5, skin=skin(), apart=26, tag=0 if side > 0 else 5e4, loop=True)
    data = webp(b.day(scale=1.3, rough=0), 22, 46)
    print("carving", len(data))
    css = UI / "concepts/fantasy/instruments/handpan.css"
    start = "/* the carving, written by docs/plans/i2/forms.py */"
    text = css.read_text("utf-8").split(start)[0] if css.exists() else ""
    css.write_text(f"{text}{start}\n.wreath {{ background-image: url(data:image/webp;base64,{base64.b64encode(data).decode()}); }}\n", "utf-8")


if __name__ == "__main__":
    fantasy()
