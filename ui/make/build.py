#!/usr/bin/env python3
"""The page "Make your kit": a person changes how the parts look, sees the real parts change, and takes a kit home.

    python3 ui/make/build.py                  ui/make/out/make-your-kit.html: one file, no request, and out/data.json for make.mjs and the tests
    python3 ui/make/build.py --to <file>      the page in another place
    python3 ui/make/build.py --at <commit>    the parts of this commit. Without it: HEAD. What is not committed does not come, for the lock of a kit names a commit

The parts, their markup and the CSS come through ui/take.py, so a kit has the files that take.py gives. The model is kit.js, the zip is pack.js, the page is page.{html,css,js}. Python 3.11 and Git.
"""
from __future__ import annotations

import argparse
import base64
import importlib.util
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
UI = HERE.parent
ROOT = UI.parent
sys.path.insert(0, str(UI))
sys.path.insert(1, str(UI / "gallery"))
import take  # noqa: E402

HOME = "ui/concepts/starter"
WORDS = {  # the demo of the sheet speaks of the switchboard, and a kit has none
    "This sheet stays open when the look changes. So do the words and the focus.": "Escape, a tap beside the sheet or Done closes it.", ">Next look<": ">Keep it<"}
PLAIN = "div:where([data-cell]:not([data-played]))"
SHOWN = ["button", "choice", "card", "slider", "tabs", "switch", "field", "checkbox", "sheet", "dial"]            # live on the page, in this order
FACES = {  # id -> (word, folder, licence, [(weight in the CSS, file)]): the typefaces that are in the library. The page knows how each is used (kit.js)
    "inter": ("starter", "OFL-Inter.txt", [("400", "inter-latin-400-normal.woff2"), ("600", "inter-latin-600-normal.woff2")]),
    "tight": ("minimal", "OFL-InterTight.txt", [("400 600", "inter-tight-latin-500-normal.woff2")]),
    "saira": ("scifi", "OFL-Saira.txt", [("250 600", "saira-latin-250-600.woff2")]),
    "garamond": ("fantasy", "OFL-EBGaramond.txt", [("400 600", "eb-garamond-latin-500-normal.woff2")]),
    "beam": ("tube", "LICENSE-Beam.txt", [("400", "beam-300.woff2"), ("600", "beam-500.woff2")]),
    "eightbit": ("eightbit", "LICENSE-eightbit.txt", [("400 600", "eightbit-block.woff2")]),
}


class Drawn:
    """The source with one file more: take.py asks a look for its tokens.css, and the starter has none. A kit writes its own, so here it is empty."""
    def __init__(self, source):
        self.source, self.name, self.commit, self.there = source, source.name, source.commit, source.there | {f"{HOME}/design/tokens.css"}

    def read(self, name: str) -> bytes:
        return b"" if name == f"{HOME}/design/tokens.css" else self.source.read(name)


def ruled(css: str, cell: str) -> list:
    """The CSS as take.begun() writes it, in pieces: [text, the classes that it needs, one list for each selector], or [head, "in", pieces] for a @media. The browser leaves out what a kit does not need."""
    out = []
    for head, body in take.rules(css):
        lead, name = re.fullmatch(r"((?:\s|/\*.*?\*/)*)(.*)", head, re.S).groups()
        if body is None:
            out.append([head, None])
        elif re.match(r"@(media|container|supports|starting-style|layer)\b", name):
            out.append([head, "in", ruled(body, cell)])
        elif name.startswith("@"):
            out.append([f"{head}{{{body}}}", None])
        else:
            bare = name
            while bare != (bare := re.sub(r"\([^()]*\)|\[[^\]]*\]", "", bare)):
                pass
            out.append([take.begun(f"{head}{{{body}}}", cell), [sorted(set(re.findall(r"\.(-?[A-Za-z_][\w-]*)", one))) for one in bare.split(",")]])
    return out


def sheet(css: str, cell: str) -> dict:
    pages, rest = take.apart(take.in_page(css))
    return {"pages": pages, "rules": ruled(rest, cell)}


def classes(css: str) -> list[str]:
    return sorted(set(re.findall(r"\.(-?[A-Za-z_][\w-]*)", re.sub(r"/\*.*?\*/|url\([^)]*\)", "", css, flags=re.S))))


def demo(html: str) -> str:
    for old, new in WORDS.items():
        html = html.replace(old, new)
    return html


def data(at: str = "HEAD") -> dict:
    source = Drawn(take.Clone(ROOT, at))
    text = lambda name: source.read(name).decode("utf-8")
    drawn = lambda folder: {n.split("/")[-1][:-5] for n in source.there if re.fullmatch(rf"{HOME}/{folder}/[\w-]+\.html", n)}
    known = lambda folder: {n.split("/")[-1][:-5] for n in source.there if re.fullmatch(rf"{take.PATH}/{folder}/[\w-]+\.json", n) and not n.endswith(".guide.json")}
    plain, played = sorted(known("parts") & drawn("markup")), sorted(known("instruments") & (drawn("instruments") | {"meter"}))
    names = [*plain, *played]
    made = {p: take.made_of([p], source) for p in names}
    # a part that is drawn only with another one (the meter stands beside a fader) brings that one, or a kit of it alone would show nothing
    for p, more in {"meter": "dial"}.items():
        made[p] = take.made_of([p, more], source)
    where = {p: take.files_of(made[p], source) for p in names}
    lib = {to: text(path) for p in names for to, path in where[p].items()}
    everything = take.look_of("starter", sorted({q for p in names for q in made[p]}), source)
    forms, scripts, own_css = {}, {}, {}
    for name, body in everything.items():
        if m := re.fullmatch(r"look/markup/([\w-]+)\.html", name):
            form, is_played = m[1], f"{take.PATH}/instruments/{m[1]}.html" in source.there
            own = list(dict.fromkeys(re.findall(r'data-part="([\w-]+)"', text(f"{take.PATH}/{'instruments' if is_played else 'parts'}/{form}.html"))))
            forms[form] = {"html": demo(body.decode()), "played": is_played, "of": sorted(own) if is_played else form if form in plain else own[0]}
            if is_played:
                sheets = [n for n in (form, own[0]) if f"{HOME}/instruments/{n}.css" in source.there]
                own_css[form] = sheet(text(f"{HOME}/instruments/{sheets[0]}.css"), f'div:where([data-cell="{form}"])') if sheets else None
        elif m := re.fullmatch(r"look/([\w-]+)\.js", name):
            scripts[m[1]] = body.decode()
    if lost := [old for old in WORDS if old not in everything["look/markup/sheet.html"].decode()]:
        raise SystemExit(f"build.py: the demo of the sheet has no {lost[0]!r} now: look at WORDS")
    guide = lambda p: json.loads(lib.get(f"{p}.guide.json") or lib.get(f"instruments/{p}.guide.json") or "{}")
    shared = {n: text(f"{HOME}/{n}.css") for n in ("components", "extra", "plain", "reader")}
    faces = {}
    for name, (look, licence, files) in FACES.items():
        folder = f"ui/concepts/{look}/fonts"
        faces[name] = {"licence": [licence, text(f"{folder}/{licence}")], "files": [[weight, file, base64.b64encode(source.read(f"{folder}/{file}")).decode()] for weight, file in files]}
    return {
        "repo": take.REPO, "path": take.PATH, "commit": source.commit, "shown": SHOWN,
        "parts": {p: {"made": made[p], "files": sorted(where[p]), "played": p in played, "what": guide(p).get("is", "")} for p in names},
        "lib": lib, "forms": forms, "scripts": scripts, "own": own_css, "cell": take.CELL, "faces": faces,
        # the typefaces of the starter are those of the kit here, so the lines that name them stay out
        # the three sheets beside components.css are for the standard parts: their .box is another one than the .box of a number, so they do not reach an instrument
        "sheets": [{"classes": classes(css), "always": n == "components", **sheet(css, "div:where([data-cell])" if n == "components" else PLAIN), "pages": ""} for n, css in shared.items()],
        "more": sheet((HERE / "more.css").read_text("utf-8"), "div:where([data-cell])"),
    }


def page(told: dict) -> str:
    spec = importlib.util.spec_from_file_location("board_build", UI / "gallery/board_build.py")
    board = importlib.util.module_from_spec(spec)
    sys.modules["board_build"] = board
    spec.loader.exec_module(board)
    lib = UI / "lib"
    used = sorted({q for p in SHOWN for q in told["parts"][p]["made"]})
    code = [lib / "core.js", *(f for p in used if (f := lib / f"{p}.js").exists()), *(f for p in used if (f := lib / "instruments" / f"{p}.js").exists()), ROOT / "engines/random/random.js", HERE / "kit.js", HERE / "pack.js", HERE / "page.js"]
    fill = {
        "SITE": (UI / "docs/site.css").read_text("utf-8"), "STYLE": (HERE / "page.css").read_text("utf-8"),
        "DATA": json.dumps(told, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c"),
        "SCRIPT": "'use strict';\n{\n" + board.joined(code).replace("</script", "<\\/script") + "\n}",
    }
    return re.sub(r"/\*(SITE|STYLE|DATA|SCRIPT)\*/", lambda m: fill[m[1]], (HERE / "page.html").read_text("utf-8"))


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--to", type=Path, default=HERE / "out/make-your-kit.html", metavar="FILE")
    ap.add_argument("--at", default="HEAD", metavar="COMMIT")
    a = ap.parse_args()
    told = data(a.at)
    (HERE / "out").mkdir(exist_ok=True)
    (HERE / "out/data.json").write_text(json.dumps(told, ensure_ascii=False), "utf-8")
    a.to.parent.mkdir(parents=True, exist_ok=True)
    a.to.write_text(page(told), "utf-8")
    print(f"{a.to}: {len(told['parts'])} parts from {told['commit'][:7]}, {a.to.stat().st_size / 1e3:.0f} kB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
