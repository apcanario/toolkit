#!/usr/bin/env python3
"""The tokens of the look `scifi`, and the two drawings of it that are counted out: python3 docs/plans/look-scifi/look.py   (needs Node, which prints tokens.css)

Direction 1 of page.html, "Three sheets": glass in three depths. Change a colour, the rain of the card or the fins of the dial here; the CSS and the other markup are written by hand.
"""
import json
import subprocess
from math import cos, pi, sin
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
LOOK = ROOT / "ui" / "concepts" / "scifi"
NS = "com.apcanario.toolkit"

# name -> (light, dark), "#rrggbb/.4" with an opacity
COLOURS = {
    "air": ("#a6b9b1", "#060a09"), "haze": ("#c9d7d1", "#13302a"),              # the ground, and the light in it
    "words": ("#0a1c17", "#eafbf5"), "faint": ("#28413a", "#9ab6ad"),           # what one reads; what is less
    "cut": ("#ffffff", "#f3fffa"), "cut-far": ("#edf6f2", "#c6efe2"), "on-cut": ("#0a1c17", "#06231b"),  # the front sheet, where the light leaves; the words on it
    "second": ("#14463a/.46", "#a5f0d8/.26"), "third": ("#14463a/.22", "#a5f0d8/.12"),  # the sheet behind it, and the last one
    "clear": ("#ffffff/.36", "#d6fff3/.2"),                                    # the glass round a cut
    "sheet": ("#ffffff/.4", "#a5f0d8/.15"), "pool": ("#ffffff/.75", "#cffff0/.5"),   # a front sheet with no cut in it: clear glass; the light in it
    "back": ("#14463a/.17", "#a5f0d8/.09"), "well": ("#14463a/.34", "#000000/.5"),  # a mark that is off, in the last sheet; an opening in the front one
    "rim": ("#ffffff/.97", "#dffcf2/.62"),                                      # the light comes in here
    "beam": ("#0f4a3b", "#bdf0e0"), "trace": ("#14463a/.5", "#a5f0d8/.36"),     # a small mark; an edge that is quiet
    "cast": ("#0a2c24/.36", "#96ffdc/.3"), "dip": ("#0a2c24/.36", "#000000/.6"),                                       # by day a shadow, by night a glow
    "knob": ("#d64c00", "#d64c00"), "hand": ("#8f2f00", "#ff9d4f"), "beat": ("#ff9a4d", "#ff9a4d"),  # the warm light: the mark on a grip, the ring of a hand, the sheet that sounds
    "wrong": ("#86063f", "#ff93b8"), "solid": ("#d3dfda", "#0e1a17"), "shade": ("#5d736a/.72", "#010303/.76"),
}
PAIRS = [("words", "air"), ("faint", "air"), ("words", "solid"), ("on-cut", "cut"), ("on-cut", "cut-far"), ("on-cut", "beat"), ("beam", "air", 3), ("hand", "air", 3), ("knob", "cut", 3), ("wrong", "air")]
STRINGS = {  # where the light stands, and how a sheet throws its shadow
    "light-at": ("30% -12%", "50% 112%"), "cast-at": ("5px 7px 7px", "0 0 13px"), "rim-at": ("0 2px", "0 -2px"), "pool-at": ("165deg", "0deg"),
}


def colour(value):
    hexa, _, alpha = value.partition("/")
    v = {"colorSpace": "srgb", "components": [round(int(hexa[i:i + 2], 16) / 255, 4) for i in (1, 3, 5)], "hex": hexa}
    return {"$type": "color", "$value": {**v, **({"alpha": float(alpha)} if alpha else {})}}


def tokens():
    ms = lambda n: {"$type": "duration", "$value": {"value": n, "unit": "ms"}}
    px = lambda n: {"$type": "dimension", "$value": {"value": n, "unit": "px"}}
    text = lambda s: {"$type": "string", "$value": s}
    names = ["scifi/Encode Sans Semi Expanded", "Segoe UI", "sans-serif"]
    plain = {
        "face": {"$type": "fontFamily", "$value": names, "$extensions": {NS: {"css": '"scifi/Encode Sans Semi Expanded", "Segoe UI", sans-serif'}}},
        "t-m": px(14), "t-l": px(17), "side": px(12), "step": px(4),  # step: how far one sheet stands from the next
        "near": ms(120), "jump": ms(200), "fold": ms(320),
        "glide": text("cubic-bezier(.3, 0, .1, 1)"),
        # from sheet to sheet: too far, back, there. Three places and nothing between them
        "glitch": text("linear(0, 0 20%, 2.4 20%, 2.4 45%, -.8 45%, -.8 72%, 1 72%, 1)"),
    }
    sets = [{**{k: colour(v[i]) for k, v in COLOURS.items()}, **{k: text(v[i]) for k, v in STRINGS.items()}} for i in (0, 1)]
    doc = {
        "$extensions": {NS: {
            "format": "2025.10 subset",
            "targets": [{"set": "light", "at": [], "selector": ":host"}, {"set": "dark", "at": [], "selector": ':host([data-mode="dark"])'}],
            "pairs": [{"fg": p[0], "bg": p[1], **({"min": p[2]} if len(p) > 2 else {})} for p in PAIRS]}},
        "sets": {"light": {"primitive": {**sets[0], **plain}}, "dark": {"primitive": sets[1]}},
    }
    path = LOOK / "design" / "tokens.json"
    path.write_text(json.dumps(doc, indent=1) + "\n", "utf-8")
    subprocess.run(["node", str(ROOT / "tokens" / "build.mjs"), str(path), str(path.with_suffix(".css"))], check=True)
    (LOOK / "roles.json").write_text('{ "ground": "air", "text": "words", "accent": "beam", "line": "trace" }\n', "utf-8")


def rain():
    """Three depths of rain: short and many in the last sheet, long and few in the front one."""
    out = []
    for name, count, long, step, lift in (("far", 34, 14, 61, 37), ("mid", 15, 26, 97, 53), ("near", 6, 44, 74, 41)):
        out.append(f'<path class="{name}" d="' + "".join(f"M{(i * step + 23) % 356 + 2} {(i * lift + 7) % (150 - long)}v{long}" for i in range(count)) + '"/>')
    return "".join(out)


def fins(inner=33, outer=46.5, half=2.5):
    """20 fins from the foot at the left over the top: one is 5 of 100. Centre 0,0; a square of 96."""
    out = []
    for i in range(20):
        a = (-135 + 13.5 * (i + .5)) * pi / 180
        at = lambda r, s: f"{r * sin(a) + s * cos(a):.1f} {-r * cos(a) + s * sin(a):.1f}"
        out.append(f"M{at(inner, -half * .72)}L{at(outer, -half)}L{at(outer, half)}L{at(inner, half * .72)}Z")
    return "".join(out)


if __name__ == "__main__":
    tokens()
    (LOOK / "markup" / "card.html").write_text(f'<div class="air scene">\n  <article data-el="card" class="story"><svg class="rain" viewBox="0 0 360 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">{rain()}</svg><h3 data-el="title" class="title"></h3><p data-el="text"></p><p data-el="meta" class="time"></p></article>\n</div>\n', "utf-8")
    (LOOK / "instruments" / "dial.html").write_text(f'<div data-el="dial" class="air v">\n  <span data-el="label" class="v-name"></span><output data-el="value" class="v-val"></output>\n  <div data-el="surface" class="v-dial"><svg class="v-fins" viewBox="-48 -48 96 96" aria-hidden="true"><path d="{fins()}"/></svg><svg class="v-fins v-lit" viewBox="-48 -48 96 96" aria-hidden="true"><path d="{fins()}"/></svg><i class="v-disc"></i><i class="v-hand" data-turn></i><input data-el="input"></div>\n</div>\n', "utf-8")
