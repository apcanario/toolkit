#!/usr/bin/env python3
"""The page of the steps: a beat of three rows and the switches of its three instruments in all looks, and one week plan, each in a shadow root, one file and no request.

    python3 docs/plans/i6/build.py            writes docs/plans/i6/steps.html
    python3 docs/plans/i6/build.py --check    exit 1 when the file is not the one that the sources give

It reads what the switchboard reads of a look (tokens, components.css, fonts) and <look>/instruments/{step-grid,queued-switch}.{html,css}. The small tree, the modules in one script and the dressing are those of the pages
before (docs/plans/i1/build.py, i3/build.py). Needs Python 3.11, and Node for the tokens.
"""
import importlib.util
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
# a file of the drawing of a look. The four have theirs from the base since AR-22.3, so this page keeps the one by hand
of = lambda folder, f: own if (own := folder / "instruments" / f).exists() else HERE.parent / "ar-22" / "by-hand" / folder.name / f


def other(step: str):
    spec = importlib.util.spec_from_file_location(f"page_{step}", HERE.parent / step / "build.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


pads = other("i3")
pan, board, UI, LIB = pads.pan, pads.board, pads.UI, pads.LIB
pads.MANY |= {"row", "step", "channel"}  # as many as the app has
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
LOOKS = [("Apps", [f"fronts/{n}" for n in ORDER["looks"]]), ("Playground systems", [f"concepts/{n}" for n in ORDER["concepts"]])]
WEEK = ["fronts/ram", "fronts/portfolio", "concepts/minimal"]  # the looks that show the same grid as a week plan
WORDS = {"grv": "groovebox", "wado": "wado-ryu"}
PARTS = ("step-grid", "queued-switch")

BEAT = {"Kick": (0, 4, 7), "Snare": (2, 6), "Hats": (0, 1, 3, 4, 5, 7)}
DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
PLAN = {"Run": (1, 3, 6), "Read": (0, 1, 2, 3, 4), "Cook": (5, 6)}
SWITCHES = [("Drums", True), ("Bass", False), ("Keys", False)]


def step(on: bool, text: str = "", more: str = "") -> str:
    return f'<button data-el="step" type="button"{more} aria-pressed="{str(on).lower()}">{text}</button>'


def beat() -> str:
    rows = "".join(f'<div data-el="row"><span data-el="name">{n}</span>{"".join(step(i in on, "" if i % 2 else str(i // 2 + 1)) for i in range(8))}</div>' for n, on in BEAT.items())
    return f'<div data-part="step-grid" data-el="step-grid" data-beat="2" data-text="{{row}}, step {{step}}" aria-label="Beat" style="--steps:8;--rows:3">{rows}</div>'


def week() -> str:
    rows = "".join(f'<div data-el="row"><span data-el="name">{n}</span>{"".join(step(i in on, d[0], f""" data-name="{d}" """.rstrip()) for i, d in enumerate(DAYS))}</div>' for n, on in PLAN.items())
    return f'<div data-part="step-grid" data-el="step-grid" data-beat="5" data-names="over" data-text="{{row}} on {{step}}" aria-label="Week" style="--steps:7;--rows:3">{rows}</div>'


def switches() -> str:
    items = "".join(f'<div data-el="channel"><button data-el="switch" type="button" aria-checked="{str(on).lower()}"><i data-lamp></i></button><p data-el="words"><span data-el="label">{n}</span><span data-el="state">{"On" if on else "Off"}</span></p></div>' for n, on in SWITCHES)
    return f'<div data-part="queued-switch" data-el="queued-switch" data-words="Off|On|Next bar" aria-label="Instruments" style="--items:3">{items}</div>'


def cell(path: str, lib: str, desk: str, bare: list, kind: str) -> str:
    folder = UI / path
    name = folder.name
    line = lambda f: re.sub(r"\s*\n\s*", "", of(folder, f).read_text("utf-8"))
    styles = board.small(board.tokens_css(folder, True) + board.for_document((folder / "components.css").read_text("utf-8"))[1] + "".join(of(folder, f"{p}.css").read_text("utf-8") for p in PARTS))
    ground, drawn, parts = "", "", []
    for part, markup in bare:
        look = line(f"{part}.html")
        ground, mark = re.match(r'<div data-el="[\w-]+" class="([^"]*) (\w+)"', look).groups()
        # the ground of the look stands one time under both, and so does what it draws on it
        if extra := re.match(r'<div [^>]*>((?:<i class="[^"]*"></i>)*)', look)[1]:
            look, drawn = look.replace(extra, "", 1), extra
        parts.append(pads.dress(markup, look.replace(f'class="{ground} {mark}"', f'class="{mark}"', 1)))
    return f'<figure><figcaption>{WORDS.get(name, name)}</figcaption><div class="host" data-look="{name}" data-kind="{kind}"><template shadowrootmode="open"><style>:host{{all:initial;display:block;height:100%;container-type:size}}[hidden]{{display:none!important}}\n{lib}\n{styles}\n{desk}</style><div class="{ground} desk-of">{drawn}{"".join(parts)}</div></template></div></figure>'


def page() -> str:
    lib = board.small("".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", *(f"instruments/{p}.css" for p in PARTS))))
    desk, head, sections = board.small((HERE / "desk.css").read_text("utf-8")), [], []
    for group, folders in LOOKS:
        head += [pan.faces(UI / f, (UI / f / "components.css").read_text("utf-8")) for f in folders]
        cells = [cell(f, lib, desk, [("step-grid", beat()), ("queued-switch", switches())], "beat") for f in folders]
        sections.append(f'<section aria-label="{group}"><h2>{group}</h2><div class="row">{"".join(cells)}</div></section>')
    weeks = "".join(cell(f, lib, desk, [("step-grid", week())], "week") for f in WEEK)
    sections.append(f'<section aria-label="A week plan"><h2>A week plan</h2><div class="row">{weeks}</div></section>')
    script = [pan.module(UI / "lib" / "core.js", "core"), pan.module(LIB / "step-grid.js", "grid"), pan.module(LIB / "queued-switch.js", "queue"), (HERE / "page.js").read_text("utf-8") + board.page_fronts(UI)]
    fill = {"css": (HERE / "page.css").read_text("utf-8").strip(), "faces": "\n".join(head), "body": "\n".join(sections), "script": "'use strict';\n{\n" + "\n".join(script) + "\n}"}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out, text = HERE / "steps.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == text else f"{out.name} is not the one that the sources give: run {Path(__file__).name}")
    out.write_text(text, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
