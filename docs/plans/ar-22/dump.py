"""What a checkout draws of the components of AR-22 in the four themes, as JSON: python3 docs/plans/ar-22/dump.py <folder of the checkout> <out.json> [1 to 4, the slice]. same.mjs and pictures.mjs read it."""
import json
import os
import re
import sys
from pathlib import Path

out = Path(sys.argv[2]).resolve()
os.chdir(sys.argv[1])
sys.path[:0] = ["ui/gallery", "ui"]
import board_build as board  # noqa: E402

SLICE = sys.argv[3] if len(sys.argv) > 3 else "1"
PARTS = [] if SLICE == "3" else "card pager slider".split() if SLICE == "4" else "alert button choice danger disclosure form-buttons gallery row sheet switch tabs tiles toast".split() if SLICE == "2" else "contents continue copy drawer edit-list fit grouped-list hidden-controls link long-press questions reader slider-ticks table theme tick-row wide".split()
PLAYED = {"4": "bloom handpan harmony-pad radar sphere sphere-swap strip touch-pad".split(), "1": ["bands", "breath-ring", "halo"], "2": [], "3": "cited-answer dial facets fader film filter-rail find-all glossary ladder language line-in-place number-drag picked-card picture-dictionary queued-switch role-rows step-grid task-cards thread trail-reader work-steps".split()}[SLICE]
UI, text = Path("ui"), lambda f: f.read_text("utf-8")
of_form = dict(re.findall(r'<template data-tile="([\w-]+)">\n(.*?)\n</template>', text(UI / "gallery" / "board_form.html"), re.S))      # a tile that is no part of its own
bare = {p: of_form.get(p) or text(UI / "lib" / ("instruments" if p in PLAYED else "parts") / f"{p}.html").strip() for p in [*PARTS, *PLAYED]}
INSTRUMENTS = [f"instruments/{n}.css" for n in ("finder", "meter", "sheet", *dict.fromkeys(m for p in PLAYED for m in board.parts_of(UI, p))) if (UI / "lib" / "instruments" / f"{n}.css").exists()] if SLICE in "34" else ["instruments/bands.css", "instruments/breath-ring.css"]
lib = "".join(text(UI / "lib" / f) for f in ("lib.css", *(f"{p}.css" for p in PARTS if (UI / "lib" / f"{p}.css").exists()), "instruments/instruments.css", *INSTRUMENTS))
looks = {}
for name in ("rcl", "esc", "portfolio", "grv"):
    folder = (UI / "fronts" / name).resolve()
    css, faces = board.tokens_css(folder, False), ""
    for sheet in ("components.css", "extra.css", "plain.css", "reader.css", *(["instruments/bands.css", "instruments/breath-ring.css"] if SLICE == "1" else [])):
        if (folder / sheet).exists():
            face, more = board.for_document(text(folder / sheet))
            faces, css = faces + face, css + more
    # the sheets of the instruments by hand share names, so each has its own cell
    own = {p: next((text(f) for n in (p, *board.parts_of(UI, p)[:1], json.loads(text(UI / "lib" / "instruments" / f"{board.parts_of(UI, p)[0]}.json")).get("drawn_in", p)) if (f := folder / "instruments" / f"{n}.css").exists()), "") for p in PLAYED if (folder / "instruments" / f"{p}.html").exists()} if SLICE == "3" else {}
    # the drawings of slice 4 have a script, and the two spheres hold that of the sphere
    hands = board.read_played(folder, PLAYED) if SLICE == "4" else {}
    own |= {p: h["css"] for p, h in hands.items()}
    new, base = board.based(folder, [*bare])
    hand = lambda p: hands[p]["html"] if p in hands else re.sub(r"\s*\n\s*", "", text(folder / ("instruments" if p in PLAYED else "markup") / f"{p}.html"))
    def spread(p, html):
        """The markup by hand has the place of a row and of a step one time, and the board repeats it (spread() of board.js)."""
        for el in ("step", "row", "channel") if p in ("step-grid", "queued-switch") else ("sphere", "lane", "mark", "entry", "field") if SLICE == "4" else ():
            # (the field in the middle of a handpan has a place of its own)
            middle = " data-centre" if el == "field" else "\0"
            one = re.search(rf'<(\w+) data-el="{el}"(?!{middle})[^>]*>', html)
            if not one or html.count(f'data-el="{el}"') - html.count(f'data-el="{el}"{middle}') > 1:
                continue
            depth, end = 0, one.start()
            for m in re.finditer(rf"<(/?){one[1]}\b[^>]*>", html[one.start():]):
                depth += -1 if m[1] else 1
                if not depth:
                    end = one.start() + m.end()
                    break
            many = (bare[p].count(f'data-el="{el}"') - bare[p].count(f'data-el="{el}"{middle}')) // (bare[p].count('data-el="row"') if el == "step" else 1)
            html = html[:one.start()] + html[one.start():end] * many + html[end:]
        return html
    looks[name] = {"own": own, "scripts": {p: re.sub(r"^export ", "", h["js"], flags=re.M) for p, h in hands.items() if h["js"]}, "css": css + base, "faces": board.inside(board.Look(name, "", folder, {}, "", faces, {}, {})), "cells": {p: board.board_still.dress(html, new.get(p) or spread(p, hand(p))) for p, html in bare.items()}}
out.write_text(json.dumps({"lib": lib, "frame": text(UI / "gallery" / "frame.css"), "looks": looks}), "utf-8")
