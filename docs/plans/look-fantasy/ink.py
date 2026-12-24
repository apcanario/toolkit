#!/usr/bin/env python3
"""The look `fantasy`, ink and bone: python3 docs/plans/look-fantasy/ink.py   (needs numpy, scipy, Pillow; Node prints tokens.css)

Writes design/, roles.json, and what a hand cannot draw at the foot of components.css and of instruments/handpan.css: the paper, the moon and its five phases, the serpent. All other rules and the markup are written by hand.
"""
import base64
import io
import json
import subprocess

from grave import *

ROOT = HERE.parents[2]
LOOK = ROOT / "ui" / "concepts" / "fantasy"
NS = "com.apcanario.toolkit"

# name -> (day, night). `line` is the pigment in an incised line: it holds 3 to 1 on the paper, by day and by night
COLOURS = {
    "paper": ("#cfc6b2", "#1e1e22"), "raised": ("#ddd5c3", "#37363b"), "sunk": ("#c4bba6", "#141417"), "line": ("#6a604f", "#8f8877"), "faint": ("#a2977f", "#4d4a46"),
    "text": ("#26252a", "#d8d0be"), "quiet": ("#4f4841", "#aca593"),
    "ink": ("#232226", "#cfc6b2"), "on-ink": ("#e4dcca", "#232226"),
    "shine": ("#fffdf4/.85", "#d6d8de/.16"), "shade": ("#3a2e24/.5", "#000000/.8"),
    "lit": ("#d99a4e", "#dca45c"), "lit-high": ("#f6dca6", "#f6dca6"), "lit-low": ("#a5622a", "#a66f36"), "slot": ("#2a2018", "#0a0806"), "on-lit": ("#1c1008", "#1c1008"),
    "brass": ("#7b5f33", "#b08d52"), "wrong": ("#86281f", "#e09a88"), "veil": ("#26252a/.5", "#000000/.66"),
}
PAIRS = [("text", "paper"), ("text", "raised"), ("text", "sunk"), ("quiet", "paper"), ("on-ink", "ink"), ("on-lit", "lit"), ("on-lit", "lit-high"), ("wrong", "paper"), ("wrong", "raised"), ("line", "paper", 3), ("line", "sunk", 3), ("line", "raised", 2.9), ("brass", "paper", 3), ("slot", "paper", 1), ("lit", "slot", 3)]


def tokens():
    def colour(v):
        hexa, _, alpha = v.partition("/")
        return {"$type": "color", "$value": {"colorSpace": "srgb", "components": [round(int(hexa[i:i + 2], 16) / 255, 4) for i in (1, 3, 5)], "hex": hexa, **({"alpha": float(alpha)} if alpha else {})}}
    px = lambda n: {"$type": "dimension", "$value": {"value": n, "unit": "px"}}
    ms = lambda n: {"$type": "duration", "$value": {"value": n, "unit": "ms"}}
    ease = lambda s: {"$type": "string", "$value": s}
    plain = {
        "face": {"$type": "fontFamily", "$value": ["fantasy/EB Garamond", "Garamond", "serif"], "$extensions": {NS: {"css": '"fantasy/EB Garamond", Garamond, serif'}}},
        "t-s": px(16), "t-m": px(18), "t-l": px(24), "pad": px(14), "cut": px(4),
        "touch": ms(90), "open": ms(260), "slide": ms(320), "even": ease("cubic-bezier(.4, 0, .2, 1)"),
    }
    one = lambda i: {k: colour(v[i]) for k, v in COLOURS.items()}
    doc = {"$extensions": {NS: {"format": "2025.10 subset",
                                "targets": [{"set": "light", "at": [], "selector": ":host"}, {"set": "dark", "at": [], "selector": ':host([data-mode="dark"])'}],
                                "pairs": [{"fg": p[0], "bg": p[1], **({"min": p[2]} if len(p) > 2 else {})} for p in PAIRS]}},
           "sets": {"light": {"primitive": {**one(0), **plain}}, "dark": {"primitive": one(1)}}}
    (LOOK / "design" / "tokens.json").write_text(json.dumps(doc, indent=1) + "\n", "utf-8")
    subprocess.run(["node", str(ROOT / "tokens" / "build.mjs"), str(LOOK / "design" / "tokens.json"), str(LOOK / "design" / "tokens.css")], check=True)
    (LOOK / "roles.json").write_text('{ "ground": "paper", "text": "text", "accent": "lit", "line": "line" }\n', "utf-8")


def webp(colour, alpha=None, size=None, q=60, aq=60):
    f = RS // OUT
    h, w = colour.shape[:2]
    a = np.ones((h, w), np.float32) if alpha is None else np.clip(alpha, 0, 1).astype(np.float32)
    pa = a.reshape(h // f, f, w // f, f).mean((1, 3))
    pc = (np.clip(colour, 0, 255) * a[..., None]).reshape(h // f, f, w // f, f, 3).mean((1, 3)) / np.maximum(pa, 1e-4)[..., None]
    im = Image.fromarray(np.uint8(np.clip(pc, 0, 255) + .5)) if alpha is None else Image.fromarray(np.dstack([np.uint8(np.clip(pc, 0, 255) + .5), np.uint8(pa * 255 + .5)]), "RGBA")
    if size:
        im = im.resize((size, size), Image.LANCZOS)
    out = io.BytesIO()
    im.save(out, "WEBP", quality=q, method=6, alpha_quality=aq)
    return out.getvalue()


def url(data):
    return f"url(data:image/webp;base64,{base64.b64encode(data).decode()})"


def paper():
    """The fibres of the sheet, dark and light on a clear ground: one file for both modes."""
    w = h = 128
    f = fibres(h, w, 501) * .6
    c = np.where((f > 0)[..., None], rgb(255, 253, 244), rgb(40, 30, 20))
    return webp(np.broadcast_to(c, f.shape + (3,)), np.clip(np.abs(f) * .045, 0, .12), 128, 30, 30)


def moon():
    """The seas of the moon, as an engraver cuts them. Only the lines: the paper is of the CSS."""
    s = 112
    r, R, sea = seas(s)
    return webp(np.broadcast_to(rgb(58, 44, 28), sea.shape + (3,)), np.clip(sea * 1.0, 0, 1) * (r < R), 224, 40, 60)


def phases(count=5, n=24):
    """The dark part of the moon at each page: its right limb, and the line where the light ends."""
    out = []
    for at in range(count):
        k = 2 * at / (count - 1) - 1
        t = np.linspace(-np.pi / 2, np.pi / 2, n)
        limb = [(50 + 50 * np.cos(a), 50 + 50 * np.sin(a)) for a in t]
        edge = [(50 + 50 * k * np.cos(a), 50 + 50 * np.sin(a)) for a in t[::-1]]
        out.append("polygon(" + ", ".join(f"{x:.1f}% {y:.1f}%" for x, y in limb + edge) + ")")
    return out


# its tail goes in under its body and its head lies free: a serpent that bites its tail is the mark of others
FREE = {'past': -.05, 'tuck': True, 'head': (ADDER[0], [v * 1.16 for v in ADDER[1][:7]] + [.9, 1])}


def serpent_():
    """In the colour of the paper by day; by night the CSS makes it darker."""
    s = 340
    p, w, z, way, u, at, t, k, on, ww = serpent_map(s, **FREE)
    r = np.clip(np.abs(t) / np.maximum(ww, .1), 0, 1)
    H = np.where(on, (1.5 + .75 * (z[k] + 1)) * step(ww - np.abs(t), 1.1) + 1.5 * np.sqrt(1 - r ** 2 * .98), 0) - .5 * scales(at, t, ww, way, 3.6) * on - 1.2 * eyes(p, w, u, s)
    out = matt(blur(H, .16), np.broadcast_to(rgb(221, 213, 195), H.shape + (3,)), sun=(-.62, -.66, .75), ambient=.30, k=.12)
    sh = blur(np.roll(on.astype(np.float32), (int(1.6 * RS), int(1.1 * RS)), (0, 1)), .9) * .45
    return webp(out * on[..., None], np.maximum(np.clip(blur(on.astype(np.float32), .16) * 2 - .6, 0, 1), sh), 560, 42, 50)


START = "/* ---- Written by docs/plans/look-fantasy/ink.py ---- */"


def serpent_line():
    """The two edges of the serpent as one path, broken where it goes under itself: the line with pigment that each form of this look has."""
    s = 340
    p, w, z, way, u, at, t, k, on, ww = serpent_map(s, **FREE)
    d = np.gradient(p, axis=0)
    n = np.stack([-d[:, 1], d[:, 0]], 1) / np.maximum(np.hypot(d[:, 0], d[:, 1]), 1e-6)[:, None]
    seen, out = lambda q, a: 0 <= int(q[1] * RS) < at.shape[0] and 0 <= int(q[0] * RS) < at.shape[1] and on[int(q[1] * RS), int(q[0] * RS)] and abs(at[int(q[1] * RS), int(q[0] * RS)] - a) < 12, []
    picks = np.searchsorted(way, np.arange(way[0], way[-1], 4.0))
    for side in (1, -1):
        run = []
        for i in picks:
            if seen(p[i] + side * n[i] * w[i] * .72, way[i]):
                run.append(p[i] + side * n[i] * (w[i] - .3))
            elif run:
                out.append(run)
                run = []
        out.append(run)
    path = "".join("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in r) for r in out if len(r) > 1)
    svg = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {s} {s}'><path d='{path}' fill='none' stroke='%23000' stroke-width='1.3' stroke-linejoin='round'/></svg>"
    return "url(\"data:image/svg+xml," + svg.replace("<", "%3C").replace(">", "%3E") + "\")"


def foot(file, rules):
    p = LOOK / file
    text = p.read_text("utf-8") if p.exists() else ""
    p.write_text(text.split(START)[0].rstrip("\n") + f"\n\n{START}\n" + "\n".join(rules) + "\n", "utf-8")


if __name__ == "__main__":
    tokens()
    a, b, c, edge = paper(), moon(), serpent_(), serpent_line()
    foot("components.css", [f".sheet-of {{ background-image: {url(a)}; background-size: 128px; }}", f".seas {{ background-image: {url(b)}; background-size: 100% 100%; }}"]
         + [f'.phases[data-at="{i + 1}"] > .moon > .shut {{ clip-path: {v}; }}' for i, v in enumerate(phases())])
    foot("instruments/handpan.css", [f".adder::before {{ background-image: {url(c)}; }}", f".adder::after {{ -webkit-mask-image: {edge}; mask-image: {edge}; }}"])
    print("paper", len(a), "moon", len(b), "serpent", len(c), "and its line", len(edge), "bytes")
