#!/usr/bin/env python3
"""The test page of the first two guides: each guide beside its first example, live in two looks, in one file and with no request. It is not the site (step DS-3).

    python3 docs/plans/ds-1/build.py            writes docs/plans/ds-1/guides.html
    python3 docs/plans/ds-1/build.py --check    exit 1 when the file is not the one that the sources give

What is live is the first example of the guide: its markup in the markup of the look, and its own script. Needs Python 3.11, and Node for the tokens.
"""
import importlib.util
import json
import re
import sys
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("handpan_page", HERE.parent / "i1" / "build.py")
pan = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pan)
board, UI = pan.board, pan.UI
LIB = UI / "lib"

GUIDES = [("parts", "tabs"), ("instruments", "handpan")]
LOOKS = ["fronts/esc", "fronts/ram"]


def text(line: str) -> str:
    return re.sub(r"`([^`]+)`", r"<code>\1</code>", escape(line))


def seen(line: str) -> str:
    """The source of a case; a file of an app is a link to it at that commit."""
    app = re.fullmatch(r"([\w.-]+) (\S+): (.+), at ([0-9a-f]{7,40})", line)
    if not app:
        return f"<cite>{text(line)}</cite>"
    repo, file, what, commit = app.groups()
    return f'<cite><a href="https://github.com/apcanario/{repo}/blob/{commit}/{file}">{escape(repo)} {escape(file)}</a>: {text(what)}</cite>'


def lines(title: str, items: list) -> str:
    return f"<h3>{title}</h3><ul>{''.join(f'<li>{i}</li>' for i in items)}</ul>" if items else ""


def example(folder: str, one: dict) -> tuple[str, str]:
    """(the markup, the script with no imports) of an example."""
    code = (LIB / folder / one["markup"]).read_text("utf-8")
    script = re.search(r'<script type="module">\n(.*)</script>', code, flags=re.S)[1]
    markup = re.sub(r"<link [^>]*>\n|<script.*</script>", "", code, flags=re.S).strip()
    held = re.fullmatch(r'<div style="height: \d+px">\n(.*)\n</div>', markup, flags=re.S)  # the page gives the height
    return held[1] if held else markup, re.sub(r"^import .*\n", "", script, flags=re.M).strip()


def live(folder: str, part: str, path: str, markup: str) -> tuple[str, str]:
    """(the part in a look, the script of its drawing or nothing)"""
    look = UI / path
    css, own = (look / "components.css").read_text("utf-8"), next(f for f in (look / "instruments", HERE.parent / "ar-22" / "by-hand" / look.name) if f.exists())
    sheets = [LIB / "lib.css"]
    base = ""      # what the base draws in this look
    if folder == "instruments":
        sheets += [LIB / folder / "instruments.css", LIB / folder / f"{part}.css"]
        drawn, dressed = (own / f"{part}.css").read_text("utf-8"), pan.dress(markup, re.sub(r"\s*\n\s*", "", (own / f"{part}.html").read_text("utf-8")))
    else:
        own_markup, base = board.drawn_by(look, [part])
        drawn, dressed = "", board.in_cell(part, board.board_still.dress(markup, own_markup[part]))
    lib = board.small("\n".join(s.read_text("utf-8") for s in sheets))
    styles = board.small(board.tokens_css(look, True) + board.for_document(css)[1] + drawn) + base
    host = "display:block" if folder == "instruments" else "display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr)"
    name = look.name
    script = pan.module(own / f"{part}.js", f"{name}_{part}") if drawn else ""
    return (f'<figure><figcaption>{name}</figcaption><div class="host" data-part-of="{part}" data-look="{name}"><template shadowrootmode="open"><style>:host{{all:initial;{host};height:100%}}\n{lib}\n{styles}</style>{dressed}</template></div></figure>', script)


def section(folder: str, part: str, script: list) -> str:
    g = json.loads((LIB / folder / f"{part}.guide.json").read_text("utf-8"))
    markup, own = example(folder, g["examples"][0])
    cells = []
    for path in LOOKS:
        cell, drawing = live(folder, part, path, markup)
        cells.append(cell)
        script.append(drawing)
    script.append(f"EXAMPLES['{part}'] = (document, mount) => {{\n{own}\n}};")
    instead = {"none": "nothing here"}
    ways = "".join(f'<li>{text(n["say"])}<p class="then">Then <b>{escape(instead.get(n["instead"], n["instead"].replace("native:", "native ")))}</b>: {text(n["why"])}.</p></li>' for n in g["not_when"])
    shown = "".join(f'<details><summary>{"Good" if e["good"] else "Not so"}: {text(e["name"])}</summary><p>{text(e["why"])}.</p><pre tabindex="0" aria-label="{escape(e["markup"])}">{escape((LIB / folder / e["markup"]).read_text("utf-8").strip())}</pre></details>' for e in g["examples"])
    status = g["status"]
    return (f'<section id="{part}" aria-labelledby="{part}-name"><h2 id="{part}-name">{part.capitalize()}</h2><p class="is">{text(g["is"])}</p>'
            f'<div class="live">{"".join(cells)}</div><div class="guide"><div>'
            + lines("Use it when", [f'{text(u["say"])}{seen(u["seen"])}' for u in g["use_when"]])
            + f"<h3>Not when</h3><ul>{ways}</ul></div><div>"
            + lines("Your app gives", [text(t) for t in g["app_gives"]]) + lines("Words", [text(t) for t in g["words"]])
            + lines("Access", [text(t) for t in g["access"]]) + lines("Limits", [text(t) for t in g["limits"]])
            + f'<p class="status">{status["state"].capitalize()}, since {status["since"]}. Tested by a person with a screen reader: {status["reviewed"] or "not yet"}. Related: {", ".join(g["related"])}.</p></div></div>'
            f"<h3>Examples</h3>{shown}</section>")


def page() -> str:
    script = [pan.module(LIB / "core.js", "core"), pan.module(LIB / "tabs.js", "tabs"), pan.module(LIB / "instruments" / "frames.js", "frames"), pan.module(LIB / "instruments" / "handpan.js", "handpan"), "const EXAMPLES = {};"]
    body = [section(folder, part, script) for folder, part in GUIDES]
    script.append(f"const LOOKS = {{ handpan: {{ {', '.join(f'{Path(p).name}: ${Path(p).name}_handpan.look' for p in LOOKS)} }} }};\n" + (HERE / "page.js").read_text("utf-8"))
    faces = [pan.faces(UI / p, (UI / p / "components.css").read_text("utf-8")) for p in LOOKS]
    fill = {"css": (HERE / "page.css").read_text("utf-8").strip(), "faces": "\n".join(faces), "body": "\n".join(body), "script": "'use strict';\n{\n" + "\n".join(filter(None, script)) + "\n}"}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out, now = HERE / "guides.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == now else f"{out.name} is not the one that the sources give: run docs/plans/ds-1/{Path(__file__).name}")
    out.write_text(now, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
