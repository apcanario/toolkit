#!/usr/bin/env python3
"""The page of the dials: one small mixer (a number, three dials, three faders with their meters) in all looks, each in a shadow root, one file and no request.

    python3 docs/plans/i5/build.py            writes docs/plans/i5/dials.html
    python3 docs/plans/i5/build.py --check    exit 1 when the file is not the one that the sources give

It reads what the switchboard reads of a look (tokens, components.css, fonts) and <look>/instruments/{dial,number-drag,fader}.html and dial.css. The small tree and the modules in one
script are those of the page of the handpan (docs/plans/i1/build.py), the dressing is that of the pads (docs/plans/i3/build.py). Needs Python 3.11, and Node for the tokens.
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
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
LOOKS = [("Apps", [f"fronts/{n}" for n in ORDER["looks"]]), ("Playground systems", [f"concepts/{n}" for n in ORDER["concepts"]])]
WORDS = {"grv": "groovebox", "wado": "wado-ryu"}
# the mixer: the same names, limits, steps and values in each look
MIXER = [("number-drag", "tempo", "Tempo", 'min="60" max="180" value="96"'), ("dial", "tone", "Tone", 'min="0" max="100" value="62"'), ("dial", "echo", "Echo", 'min="0" max="100" value="30"'), ("dial", "space", "Space", 'min="0" max="100" value="18"'),
         ("fader", "drums", "Drums", 'min="0" max="100" value="74"'), ("fader", "bass", "Bass", 'min="0" max="100" value="66"'), ("fader", "keys", "Keys", 'min="0" max="100" value="48"')]



HUES = {"drums": 1, "bass": 2, "keys": 3, "tone": 4, "echo": 5, "space": 6}  # the number of a colour, for a look that has one for each voice


def mixer(folder: Path) -> tuple[str, str]:
    """The seven parts in the markup of a look, and the classes of the ground they stand on: those of the dial but for `v`, which is for what is drawn."""
    out, ground = [], ""
    for part, name, label, limits in MIXER:
        bare, look = (LIB / f"{part}.html").read_text("utf-8"), re.sub(r"\s*\n\s*", "", of(folder, f"{part}.html").read_text("utf-8"))
        bare = re.sub(r'min="\d+" max="\d+" value="\d+"', limits, bare)
        value = re.search(r'value="(\d+)"', limits)[1]
        bare = re.sub(r'(<span data-el="label">)[^<]*', rf"\g<1>{label}", bare)
        bare = re.sub(r'(<output data-el="value">)\d+', rf"\g<1>{value}", bare).replace("Level of bass", f"Level of {label.lower()}")
        root = re.match(r'<div data-el="dial" class="([^"]*)"', look)[1].split()
        ground = " ".join(c for c in root if c != "v")
        at = (int(value) - int(re.search(r'min="(\d+)"', limits)[1])) / (int(re.search(r'max="(\d+)"', limits)[1]) - int(re.search(r'min="(\d+)"', limits)[1]))
        markup = pads.dress(bare, look.replace(f'class="{" ".join(root)}"', 'class="v"', 1))
        out.append(markup.replace("<div ", f'<div data-name="{name}"{f' data-hue="{HUES[name]}"' if name in HUES else ""} style="--at:{at:.5g}" ', 1))
    return "".join(out), ground


def page() -> str:
    lib = board.small("".join((UI / "lib" / f).read_text("utf-8") for f in ("lib.css", "instruments/dial.css", "instruments/meter.css")))
    frame = board.small((HERE / "mixer.css").read_text("utf-8"))
    head, sections = [], []
    script = [pan.module(UI / "lib" / "core.js", "core"), pan.module(LIB / "frames.js", "frames"), pan.module(LIB / "dial.js", "dial"), pan.module(LIB / "meter.js", "meter")]
    for group, folders in LOOKS:
        cells = []
        for path in folders:
            folder = UI / path
            name = folder.name
            if not of(folder, "dial.css").exists():
                continue
            css = (folder / "components.css").read_text("utf-8")
            drawn = of(folder, "dial.css").read_text("utf-8")
            head.append(pan.faces(folder, css))
            styles = board.small(board.tokens_css(folder, True) + board.for_document(css)[1] + drawn)
            parts, ground = mixer(folder)
            cells.append(f'<figure><figcaption>{WORDS.get(name, name)}</figcaption><div class="host" data-look="{name}"><template shadowrootmode="open"><style>:host{{all:initial;display:block;height:100%;container-type:size}}[hidden]{{display:none!important}}\n{lib}\n{styles}\n{frame}</style><div class="{ground} mixer"><div class="desk v-desk">{parts}</div></div></template></div></figure>')
        if cells:
            sections.append(f'<section aria-label="{group}"><h2>{group}</h2><div class="row">{"".join(cells)}</div></section>')
    script.append((HERE / "page.js").read_text("utf-8") + board.page_fronts(UI))
    fill = {"css": (HERE / "page.css").read_text("utf-8").strip(), "faces": "\n".join(head), "body": "\n".join(sections), "script": "'use strict';\n{\n" + "\n".join(script) + "\n}"}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out, text = HERE / "dials.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == text else f"{out.name} is not the one that the sources give: run {Path(__file__).name}")
    out.write_text(text, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
