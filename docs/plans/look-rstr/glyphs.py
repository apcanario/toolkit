#!/usr/bin/env python3
"""The letters of the posters as outlines, so that a poster has the same shape in each browser: writes src/glyphs.json.

    pip install fonttools brotli
    python3 docs/plans/look-rstr/glyphs.py

Six voices of type, all with a free licence (OFL), from files of this repo. Only build.py needs the result, not this program.
"""
import json
import re
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
UI = HERE.parents[2] / "ui" / "fronts"
VOICES = {
    "swiss": UI / "rstr/fonts/inter-tight-latin-800-normal.woff2",
    "block": UI / "rstr/fonts/archivo-black-latin-400-normal.woff2",
    "mono": UI / "rstr/fonts/dm-mono-latin-400-normal.woff2",
    "tall": UI / "ram/fonts/anton-latin-400-normal.woff2",
    "serif": UI / "esc/fonts/instrument-serif-latin-400-italic.woff2",
    "wide": HERE / "fonts/unbounded-latin-800-normal.woff2",
}
CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,%×&-':/#+!?"


def main():
    out = {}
    for name, file in VOICES.items():
        font = TTFont(file)
        glyphs, names, k = font.getGlyphSet(), font.getBestCmap(), 1000 / font["head"].unitsPerEm
        voice = out[name] = {}
        for ch in CHARS:
            glyph = glyphs[names[ord(ch)]]
            flip = (k, 0, 0, -k, 0, 0)
            box = BoundsPen(glyphs)
            glyph.draw(TransformPen(box, flip))
            pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v)))
            glyph.draw(TransformPen(pen, flip))
            voice[ch] = [round(glyph.width * k), *map(round, box.bounds or (0, 0, 0, 0)), re.sub(r"\s+", " ", pen.getCommands())]
    file = HERE / "src" / "glyphs.json"
    file.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(file.stat().st_size, "bytes")


main()
