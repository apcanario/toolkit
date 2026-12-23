#!/usr/bin/env python3
"""The token files of the two invented looks: python3 docs/plans/s14/tokens.py   (needs Node, which prints tokens.css)

A look with no app has no file to take its values from, so they are written here, light and dark side by side.
"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
NS = "com.apcanario.toolkit"


def colour(value):
    """"#rrggbb", or "#rrggbb/.4" with an opacity."""
    hexa, _, alpha = value.partition("/")
    v = {"colorSpace": "srgb", "components": [round(int(hexa[i:i + 2], 16) / 255, 4) for i in (1, 3, 5)], "hex": hexa}
    return {"$type": "color", "$value": {**v, **({"alpha": float(alpha)} if alpha else {})}}


def px(n): return {"$type": "dimension", "$value": {"value": n, "unit": "px"}}
def ms(n): return {"$type": "duration", "$value": {"value": n, "unit": "ms"}}
def text(css): return {"$type": "string", "$value": css}


def face(*names):
    return {"$type": "fontFamily", "$value": list(names), "$extensions": {NS: {"css": ", ".join(f'"{n}"' if "/" in n or " " in n else n for n in names)}}}


def write(look, colours, plain, pairs, roles):
    """colours: name -> (light, dark). pairs: (fg, bg[, min])."""
    def one(i): return {k: colour(v[i]) for k, v in colours.items()}
    doc = {
        "$extensions": {NS: {
            "format": "2025.10 subset",
            "targets": [{"set": "light", "at": [], "selector": ":host"}, {"set": "dark", "at": [], "selector": ':host([data-mode="dark"])'}],
            "pairs": [{"fg": p[0], "bg": p[1], **({"min": p[2]} if len(p) > 2 else {})} for p in pairs]}},
        "sets": {"light": {"primitive": {**one(0), **plain}}, "dark": {"primitive": one(1)}},
    }
    folder = ROOT / "ui" / "concepts" / look
    (folder / "design").mkdir(parents=True, exist_ok=True)
    (folder / "design" / "tokens.json").write_text(json.dumps(doc, indent=1) + "\n", "utf-8")
    subprocess.run(["node", str(ROOT / "tokens" / "build.mjs"), str(folder / "design" / "tokens.json"), str(folder / "design" / "tokens.css")], check=True)
    (folder / "roles.json").write_text("{ " + ", ".join(f'"{k}": "{v}"' for k, v in roles.items()) + " }\n", "utf-8")


# ---- scifi: the light is behind the wall by day, and in the oil by night
def scifi():
    write("scifi", {
        "wall": ("#cfe0d4", "#12211c"), "hollow": ("#b2c9ba", "#08130f"), "lip": ("#f4fff7", "#3d5c4e"), "cut": ("#91ab9b", "#030a07"), "deep": ("#6f8c7b", "#010503"),
        "ink": ("#0c1411", "#ecfff4"), "quiet": ("#43574c", "#a0bdae"), "brink": ("#5a7365", "#6f9182"),
        "oil": ("#0a0a10", "#ee4b26"), "heart": ("#08070e", "#ff9a3d"), "on-oil": ("#f2fff7", "#1c0608"), "gloss": ("#ffffff", "#fff0b8"), "film-a": ("#ff6a2a", "#ff2f5a"), "film-b": ("#6a4dff", "#ffc93c"),
        "cast": ("#0c2018/.35", "#ff5a2a/.5"), "focus": ("#4326d9", "#9fe8ff"), "ring": ("#a99bff", "#12211c"), "shade": ("#0c2018/.5", "#010503/.72"),
    }, {
        "face": face("scifi/Unbounded", "Trebuchet MS", "sans-serif"), "words": face("scifi/Gabarito", "Trebuchet MS", "sans-serif"),
        "t-m": px(14), "t-l": px(16),
        "rim": px(10), "corner": px(26),
        "run": ms(620), "grip": ms(180), "flow": text("cubic-bezier(.5, 0, .1, 1)"), "surge": text("cubic-bezier(.3, 1.5, .5, 1)"),
    }, [("ink", "wall"), ("quiet", "wall"), ("on-oil", "oil"), ("ink", "hollow"), ("focus", "wall", 3)],
        {"ground": "wall", "text": "ink", "accent": "oil", "line": "deep"})


# ---- eightbit: six colours, the same by day and by night; only two registers change places
def eightbit():
    ink, white, lamp = "#0e0e1c", "#ffffff", "#ffd21e"
    write("eightbit", {
        "ink": (ink, ink), "white": (white, white), "lamp": (lamp, lamp), "red": ("#e2352b", "#e2352b"), "blue": ("#3a6cff", "#3a6cff"), "green": ("#12a150", "#12a150"),
        "bg": (white, ink), "fg": (ink, white),
    }, {
        "slim": face("eightbit/Slim", "ui-monospace", "monospace"), "block": face("eightbit/Block", "ui-monospace", "monospace"), "tall": face("eightbit/Tall", "ui-monospace", "monospace"), "great": face("eightbit/Great", "ui-monospace", "monospace"),
        "t-1": px(16), "t-2": px(32), "t-4": px(64), "dot": px(2), "bold-line": px(4), "cell": px(16),
        "tick": ms(80), "walk": ms(480), "steps-2": text("steps(2, end)"), "steps-6": text("steps(6, end)"),
    }, [("fg", "bg"), ("ink", "lamp"), ("red", "ink", 3), ("blue", "ink", 3), ("green", "ink", 3)],
        {"ground": "bg", "text": "fg", "accent": "red", "line": "fg"})


for name in sys.argv[1:] or ["scifi", "eightbit"]:
    globals()[name]()
