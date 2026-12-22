#!/usr/bin/env python3
"""The markup of the look `rlx`: python3 docs/plans/s8/rlx.py

Pixel art as rows of dots, one unit to a dot (--u in components.css). The gull, the boat, the crab and the clouds are the app's own rows (hub/life.js,
shared/pixel.js), the disc, the sun and the moon its own sums (hub/cards.js disc, pixel.js sunRuns); the two cards are its hub cards, one dot for one dot.
"""
from math import floor, hypot, sqrt
from pathlib import Path

OUT = Path(__file__).resolve().parents[3] / "ui" / "fronts" / "rlx" / "markup"

GULL = ["#.....#", ".#...#.", "..###.."]
SAIL = ["...#.....", "...##....", "...###...", "...####.."]
MAST = ["...#.....", "...#.....", "...#.....", "...#.....", "...#....."]
HULL = [".#######.", "..#####.."]
CRAB = ["#.....#", ".#####.", "..###..", ".#.#.#."]
CLOUD = ["........####........", "......########......", "..##############....", ".##################.", "####################", ".##################."]
SMALL = ["......###.....", "....#######...", ".############.", "##############", ".############."]
ARROW = ["#...", "##..", "###.", "####", "###.", "##..", "#..."]
CHEV = ["##...##", ".##.##.", "..###..", "...#..."]
STAR = [".#.", "###", ".#."]
FISH = ["..#..", "..#..", "#####", ".###.", ".#.#."]  # a starfish of the sand
CROSS = ["#...#", ".#.#.", "..#..", ".#.#.", "#...#"]
BARS = ["##.##"] * 7
CASTLE = [
    "..........#####.................", "..........####..................", "..........#.....................", "..........#.....................",
    "........#.#.#.#.................", "........#######.................", "........#######.................", "#.#.#...#######..#.#.#.#........",
    "#####...#######..#######........", "#####...#######..#######...#.#.#", "#####...#######..#######...#####", "#####.#.#######.##..####...#####",
    "################..#..###.#.#####", "########.#..####..#..#####.#####", "########.....###.....###########", "################################", "################################"]
PARASOL = ["............##............", "........##########........", ".....################.....", "...####################...", "..######################..", ".########################.", "##########################", "##..####..######..####..##"]
STRIPES = ["", "..........######..........", ".......##..####..##.......", "......###..####..###......", ".....####..####..####.....", "....####...####...####....", "....####...####...####....", "....####...####...####...."]


def dots(rows, x=0, y=0):
    """One path from rows of #: a run of dots is one box."""
    out = ""
    for r, row in enumerate(rows):
        c = 0
        while c < len(row):
            if row[c] == "#":
                n = len(row[c:]) - len(row[c:].lstrip("#"))
                out += f"M{x + c} {y + r}h{n}v1h-{n}z"
                c += n
            else:
                c += 1
    return out


def disc(cx, cy, r):
    out = ""
    for dy in range(-r, r + 1):
        half = floor(sqrt((r + .5) ** 2 - dy * dy))
        out += f"M{cx - half} {cy + dy}h{half * 2 + 1}v1h-{half * 2 + 1}z"
    return out


def ring(cx, cy, r, step=1):
    seen = []
    for dy in range(-r, r + 1):
        half, inner = floor(sqrt((r + .5) ** 2 - dy * dy)), (floor(sqrt((r - .5) ** 2 - dy * dy)) if abs(dy) < r else -1)
        seen += [(cx + dx, cy + dy) for dx in range(-half, half + 1) if abs(dx) > inner]
    return "".join(f"M{x} {y}h1v1h-1z" for x, y in seen if step == 1 or (x + y) % step == 0)


def box(x, y, w, h, cut=1):
    """A body with stepped corners."""
    return "".join(f"M{x + n} {y + cut - n}h{w - 2 * n}v{h - 2 * (cut - n)}h-{w - 2 * n}z" for n in range(cut + 1))


def svg(name, w, h, *layers, more=""):
    return f'<svg class="{name}" style="--w:{w}" viewBox="0 0 {w} {h}" aria-hidden="true"{more}>' + "".join(f'<path class="{c}" d="{d}"/>' for c, d in layers) + "</svg>"


def sun(r):
    full = ""
    for dy in range(1, r + 1):
        half = round(sqrt(r * r - (dy - .5) ** 2))
        full += f"M{r - half} {r - dy}h{half * 2}v1h-{half * 2}z"
    return full


def moon(r):
    """The app's crescent. There it stands half in the sea; here it has risen and is whole, so that a small one is read as a moon."""
    bx, by, br, out = r - round(r * .45), r - round(r * .3), r * .95, ""
    for y in range(2 * r):
        half, run = round(sqrt(max(0, r * r - (y + .5 - r) ** 2))), None
        for x in range(r - half, r + half + 1):
            lit = x < r + half and hypot(x + .5 - bx, y + .5 - by) > br
            if lit:
                run = run or [x, 0]
                run[1] += 1
            elif run:
                out += f"M{run[0]} {y}h{run[1]}v1h-{run[1]}z"
                run = None
    return out


def star_of_day(r):
    """The sun of the light mode and the moon of the dark one stand at the same place."""
    return svg("sun day", 2 * r, r, ("f-sun", sun(r))) + risen(round(r * .6))


def risen(r):
    return svg("sun night", 2 * r, 2 * r, ("f-sun", moon(r)))


def ball(name, r=5, sign=()):
    c = r
    return svg(f"ball {name}", 2 * r + 2, 2 * r + 2, ("f-drop", disc(c + 1, c + 1, r)), ("f-rim", disc(c, c, r)), ("f-ball", disc(c, c, r - 1)), ("f-hi", f"M{c - r // 2} {c - r // 2}h{max(2, r // 3)}v1h-{max(2, r // 3)}z"), *sign)


def pool(name, r):
    return svg(f"pool {name}", 2 * r + 1, 2 * r + 1, ("f-ring", disc(r, r, r)), ("f-sea2", disc(r, r, r - 1)), ("f-hole", disc(r, r, r - 2)))


def sprite(name, rows, fill):
    return svg(name, max(map(len, rows)), len(rows), (fill, dots(rows)))


BOAT = svg("boat", 9, 7, ("f-keel mast", dots(MAST)), ("f-coral sail", dots(SAIL)), ("f-keel", dots(HULL, 0, 5)))


def castle():
    flag, rest = [row if n < 3 else "" for n, row in enumerate(CASTLE)], CASTLE[3:]
    return svg("castle", 32, 17, ("f-wall", dots(rest, 0, 3)), ("f-coral", dots(flag)), ("f-gate", "M12 11h1v-1h1v1h1v4h-3zM19 11h1v-1h1v1h1v4h-3z"), ("f-shade", "M0 16h32v1h-32zM4 8h1v8h-1zM14 5h1v5h-1zM23 8h1v7h-1zM31 10h1v6h-1z"))


def parasol():
    return svg("parasol", 26, 26, ("f-keel", "M13 0h1v26h-1z"), ("f-coral", dots(PARASOL)), ("f-foam", dots(STRIPES)), ("f-shade", "M4 25h20v1h-20z"))


def brick(x, y, w, h, n):
    """The app's brick: its colour, a light line under its top edge, a dark one at its foot."""
    return [(f"b{n}", box(x, y, w, h)), ("f-lit", f"M{x + 2} {y + 1}h{w - 4}v1h-{w - 4}z"), ("f-dark", f"M{x + 1} {y + h - 1}h{w - 2}v1h-{w - 2}z")]


def small_ball(cx, cy, fill, rim="f-line"):
    return [("f-drop", disc(cx + 1, cy + 1, 4)), (rim, disc(cx, cy, 4)), (fill, disc(cx, cy, 3)), ("f-lit", f"M{cx - 2} {cy - 2}h2v1h-2z")]


def joined(layers, last=("f-lit", "f-dark")):
    """One path for each ink: a hub card has 40 pieces, and each element costs time in a swap."""
    inks = {}
    for ink, d in layers:
        inks[ink] = inks.get(ink, "") + d
    return [(i, d) for i, d in inks.items() if i not in last] + [(i, inks[i]) for i in last if i in inks]


def frame(w, h):
    return [("f-keel", box(0, 0, w, h, 3)), ("f-coral", box(1, 1, w - 2, h - 2, 2)), ("f-lit", f"M4 2h{w - 8}v1h-{w - 8}z"), ("f-dark", f"M3 {h - 2}h{w - 6}v1h-{w - 6}z"), ("f-edge", box(3, 3, w - 6, h - 7, 2))]


def bricks_card():
    w, h, rows = 41, 57, []
    for r, n in enumerate((1, 3, 5, 8)):
        for c in range(3):
            if (r, c) != (3, 1):
                rows += brick(5 + c * 11, 7 + r * 7, 9, 5, n)
    return svg("game", w, h, *frame(w, h), ("sky1", "M4 4h33v45h-33z"), ("sky2", "M4 19h33v30h-33z"), ("sky3", "M4 34h33v19h-33z"), *joined(rows),
               ("f-trail", "M19 38h3v3h-3zM17 41h1v1h-1zM19 42h1v1h-1zM15 44h1v1h-1z"), ("f-blue", box(23, 34, 5, 5)), ("f-edge", box(12, 46, 20, 5, 2)), ("f-coral", box(13, 47, 18, 3)), ("f-lit", "M15 47h14v1h-14z"))


def pool_card():
    w, h, rack = 41, 57, []
    for r, row in enumerate(((1,), (3, 0), (5, 6, 8))):
        for i, n in enumerate(row):
            rack += small_ball(round(20 + (i - (len(row) - 1) / 2) * 9), 39 - round(r * 7.8), f"b{n}" if n else "f-blue")
    return svg("game", w, h, *frame(w, h), ("f-wall", "M4 4h33v49h-33z"), ("f-sand", "M7 7h27v43h-27z"),
               ("f-ring", disc(12, 12, 4) + disc(29, 12, 4)), ("f-sea2", disc(12, 12, 3) + disc(29, 12, 3)), ("f-deep", disc(12, 12, 1) + disc(29, 12, 1)), *joined(sorted(rack, key=lambda p: (p[0] != "f-drop", p[0] != "f-line"))), *small_ball(25, 47, "f-foam", "f-keel"))


CLOUDS = sprite("cloud c1", CLOUD, "f-cloud") + sprite("cloud c2", SMALL, "f-cloud")
STARS = "".join(sprite(f"star s{n}", STAR, "f-star") for n in range(1, 5))
SKY, SEA, WAVE = '<i class="sky"></i>', '<i class="sea"></i>', '<i class="wave"></i>'
RIGHT, DOWN = sprite("tip", ARROW, "f-now"), sprite("tip", CHEV, "f-now")
PARTS = {
    "button": f'''<div class="tile scene deck">
  {SKY}<i class="sky late">{STARS}</i>{CLOUDS}{star_of_day(17)}{SEA}
  <button data-el="button" class="body coral start"></button>
  <button data-el="button" class="body blue"></button><button data-el="button" class="body blue"></button>
  <button data-el="button" class="float">{ball("cue", 9, (("f-on go", dots(ARROW, 8, 6)), ("f-on hold", dots(BARS, 7, 6))))}</button>
</div>''',
    "choice": f'''<div class="tile table">
  <div data-el="choice" class="pockets"><i class="aim"></i><button data-el="item" class="pocket low">{pool("", 7)}</button><button data-el="item" class="pocket mid">{pool("", 7)}</button><button data-el="item" class="pocket high">{pool("", 7)}</button><i class="roll">{ball("cue", 4)}</i></div>
  <div data-el="choice" class="wall"><button data-el="item" class="body b-7"></button><button data-el="item" class="body b-3"></button><button data-el="item" class="body b-8"></button></div>
</div>''',
    "switch": f'''<div class="tile lanes">
  <button data-el="switch" class="lane"><i class="water">{BOAT}</i></button>
  <button data-el="switch" class="lane"><i class="water">{BOAT}</i></button>
  <button data-el="switch" class="lane"><i class="water">{BOAT}</i></button>
</div>''',
    "slider": f'''<div class="tile scene game-on">{SKY}
  <div data-el="slider" class="play">
    <i class="field"><i></i><i></i><i></i><i></i></i>
    <label data-el="label" class="small"></label><output data-el="output" class="score"></output>
    <i class="hit">{ball("", 3)}<i class="tail"></i></i>
    <input data-el="input" class="paddle">
  </div>
</div>''',
    "tabs": f'''<div class="tile cabinet">
  <div data-el="panel" class="screen day-1">{SKY}{sprite("gull g1", GULL, "f-ink")}{svg("sun day noon", 19, 19, ("f-sun", disc(9, 9, 9)))}{risen(9).replace("night", "night noon")}{SEA}{BOAT}<h3 data-el="title" class="head"></h3><p data-el="text" class="say"></p></div>
  <div data-el="panel" class="screen day-2">{SKY}{CLOUDS}{star_of_day(20)}{SEA}<h3 data-el="title" class="head"></h3><p data-el="text" class="say"></p></div>
  <div data-el="panel" class="screen day-3">{SKY}{STARS}{SEA}{BOAT}{BOAT}{BOAT}<h3 data-el="title" class="head"></h3><p data-el="text" class="say"></p></div>
  <div data-el="tabs" class="keys"><button data-el="tab" class="body key b-1"></button><button data-el="tab" class="body key b-5"></button><button data-el="tab" class="body key b-8"></button></div>
</div>''',
    "sheet": f'''<div class="tile scene hub">{SKY}{CLOUDS}{sprite("gull g1", GULL, "f-ink")}{star_of_day(24)}{SEA}
  <i class="games">{bricks_card()}{pool_card()}</i>
  <button data-el="opener" class="body coral"></button>
</div>
<dialog data-el="sheet" class="sheet">  <h2 data-el="heading" class="head"></h2><button data-el="close" class="body blue"></button>
  <div data-el="body" class="within"><p data-el="text" class="say"></p><label data-el="label" class="small"></label><input data-el="field" class="slot"><button data-el="next" class="body coral"></button></div>
</dialog>''',
    "disclosure": f'''<div class="tile beach">
  <details data-el="disclosure" class="tide"><summary data-el="summary" class="crest">{DOWN}</summary>{WAVE}<div data-el="body" class="say dry"></div>{sprite("crab", CRAB, "f-coral")}{sprite("fish", FISH, "f-fish")}{parasol()}</details>
  <details data-el="disclosure" class="tide"><summary data-el="summary" class="crest">{DOWN}</summary>{WAVE}<div data-el="body" class="say dry"></div>{sprite("crab", CRAB, "f-coral")}{sprite("fish", FISH, "f-fish")}{parasol()}</details>
</div>''',
    "pager": f'''<div class="tile table">
  <div data-el="pager" class="rack"><i class="line-up"><i class="d"></i>{"".join(ball(f"o{n} b-{c}", 5) for n, c in enumerate((1, 8, 3, 6, 0), 1))}<i class="shot">{ball("cue", 5)}</i></i>
  <button data-el="step" class="body blue back">{RIGHT}</button><output data-el="output" class="score"></output><button data-el="step" class="body blue">{RIGHT}</button></div>
</div>''',
    "field": f'''<div class="tile scene shore">{SKY}{SEA}
  <div data-el="field" class="write">
    <label data-el="label" class="body tag b-5"></label><p data-el="hint" class="small"></p><p data-el="error" class="small wrong"></p>
    <i class="ground"><input data-el="input" class="slot big">{sprite("crab", CRAB, "f-coral")}{sprite("fish", FISH, "f-fish")}{castle()}</i>
  </div>
</div>''',
    "card": f'''<div class="tile cabinet"><i class="screen day-2 quiet">{SKY}{STARS}{SEA}{BOAT}<i class="mirror"></i></i>
  <article data-el="card" class="story"><h3 data-el="title" class="head"></h3><p data-el="text" class="say"></p><p data-el="meta" class="body tag b-8"></p></article></div>''',
    "row": f'''<div class="tile hours">
  <ul data-el="list" class="day-of"><li data-el="row">{svg("time", 13, 9, ("f-sun", dots(["......#......", "..#.......#..", ".............", "....#####....", "...#######...", "#..#######..#", "...#######..."], 0, 1)), ("f-ink", "M0 8h13v1h-13z"))}<span data-el="name"></span><span data-el="meta"></span></li><li data-el="row">{svg("time", 13, 11, ("f-sun", disc(6, 5, 3) + dots(["......#......", "..#.......#..", "", "", "", "#...........#", "", "", "", "..#.......#..", "......#......"])))}<span data-el="name"></span><span data-el="meta"></span></li><li data-el="row">{svg("time", 13, 9, ("f-sun", dots(["....###......", "..###........", ".####......#.", ".####........", ".#####.......", "..#######....", "....####....."], 0, 1)), ("f-star", "M9 1h1v1h-1z"))}<span data-el="name"></span><span data-el="meta"></span></li></ul>
</div>''',
    "toast": f'''<div class="tile table">
  <i class="shot-at"><i class="aim"></i>{svg("spot", 11, 11, ("f-now", ring(5, 5, 5)))}{pool("goal", 11)}{svg("splash", 33, 33, ("f-splash", ring(16, 16, 16, 2)))}<i class="sink">{ball("cue", 5)}</i></i>
  <button data-el="opener" class="body coral save"></button>
</div>
<div data-el="toast">
  <div data-el="note" class="toast">{BOAT}<span data-el="text" class="said"></span><button data-el="action" class="body coral"></button><button data-el="close" class="body blue shut">{sprite("tip", CROSS, "f-now")}</button></div>
</div>''',
}
for name, text in PARTS.items():
    (OUT / f"{name}.html").write_text(text + "\n", "utf-8")
print(sum(len(t) for t in PARTS.values()), "bytes of markup")
