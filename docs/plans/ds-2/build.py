#!/usr/bin/env python3
"""The page of all guides: each beside its first example, live in two looks, with the table "which part do I need?" as the way in. One file and no request. It is not the site (step DS-3).

    python3 docs/plans/ds-2/build.py            writes docs/plans/ds-2/guides.html
    python3 docs/plans/ds-2/build.py --check    exit 1 when the file is not the one that the sources give

The builder of DS-1 (docs/plans/ds-1/build.py) reads a guide and makes its lines. New here: the way in from which.md, the dressing of any first example in the markup of a look, and each sheet of styles one time for all
places that need it. Needs Python 3.11, and Node for the tokens.
"""
import copy
import importlib.util
import json
import re
import sys
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("two_guides", HERE.parent / "ds-1" / "build.py")
one = importlib.util.module_from_spec(spec)
spec.loader.exec_module(one)
pan, board, still, UI, LIB, text, lines = one.pan, one.board, one.board.board_still, one.UI, one.LIB, one.text, one.lines

LOOKS = ["fronts/esc", "fronts/ram"]
ORDER = {"parts": ["button", "switch", "choice", "slider", "field", "select", "radio", "checkbox", "search", "link", "danger", "tabs", "pager", "disclosure", "sheet", "toast", "alert", "card", "tiles", "gallery", "row", "table", "tick-row", "grouped-list", "edit-list", "long-press", "fit", "hidden-controls",
                   "drawer", "reader", "contents", "continue", "wide", "copy", "theme", "questions"],
         "instruments": ["dial", "touch-pad", "handpan", "step-grid", "queued-switch", "meter", "sphere", "thread", "radar", "bloom", "strip", "task-cards", "role-rows", "facets", "ladder", "sphere-swap", "picked-card", "filter-rail", "glossary", "picture-dictionary", "film", "language", "trail-reader", "find-all", "cited-answer", "line-in-place", "work-steps", "bands", "breath-ring", "scenes"]}
# what a look calls the drawing of a first example, when that is not the name of the part
DRAWN = {"touch-pad": "harmony-pad", "meter": "fader"}
SHEET = {"fader": "dial"}
DATA = r'(?s)<script type="application/json" data-el="data">.*?</script>'


def sheet_of(drawing: str) -> str:
    """One file of a look can draw more than one part: the contract says so with drawn_in."""
    contract = LIB / "instruments" / f"{drawing}.json"
    return SHEET.get(drawing) or (json.loads(contract.read_text("utf-8")).get("drawn_in") if contract.exists() else None) or drawing


key = lambda name: name.replace("-", "_")


def is_el(node) -> bool:
    return not isinstance(node, str)


def name_of(node):
    return node[1].get("data-el") if is_el(node) else None


def has_el(node) -> bool:
    return is_el(node) and (bool(name_of(node)) or any(map(has_el, node[2])))


def dress(bare: str, look: str) -> tuple[str, str]:
    """(the example in the markup of a look, what of it the look has no place for). A place takes the element of its name: its classes, and what the look draws in it. As many as the example has: a place too many goes, and
    the last place serves for the rest. What only stands in for a look (its <i>, an arrow as a letter) goes too."""
    top, used = still.Tree(bare).top, set()

    def lives(scope, name):
        return [e for e in still.every(scope) if name_of(e) == name and id(e) not in used]

    def dressed(place, el):
        used.add(id(el))
        attrs = {k: v for k, v in el[1].items() if k != "class"}
        if place[1].get("class"):
            attrs["class"] = place[1]["class"]
        drawn = any(is_el(c) and not name_of(c) for c in place[2])
        own = [c for c in el[2] if (is_el(c) and not has_el(c) and c[0] != "i") or (not is_el(c) and c.strip() and not (drawn and "aria-label" in el[1] and len(c.strip()) == 1))]
        if any(map(is_el, own)):  # the space between two of them is a word space
            own = [c for c in el[2] if c in own or not is_el(c)]
        return [el[0], attrs, own + fill(place[2], el)]

    def fill(children, scope):
        out = []
        for i, child in enumerate(children):
            name = name_of(child)
            if not name:
                out.append(child if not is_el(child) else [child[0], child[1], fill(child[2], scope)])
                continue
            found, later = lives(scope, name), any(name_of(e) == name for e in still.every(["", {}, children[i + 1:]]))
            for el in found if not later else found[:1]:
                out.append(dressed(copy.deepcopy(child), el))
        return out

    tile = still.text_of(["", {}, fill(still.Tree(look).top[2], top)])
    rest = [c for c in top[2] if is_el(c) and id(c) not in used and not any(id(e) in used for e in still.every(c))]
    return tile, still.text_of(["", {}, rest])


def unboxed(markup: str) -> str:
    """The example without the box that only gives it a height."""
    box = re.search(r'<div style="height: \d+px">\n', markup)
    if not box:
        return markup
    deep, at = 1, box.end()
    for tag in re.finditer(r"<(/?)div\b", markup[at:]):
        deep += -1 if tag[1] else 1
        if not deep:
            return markup[:box.start()] + markup[at:at + tag.start()].rstrip("\n") + markup[at + tag.start() + len("</div>"):]
    raise ValueError("a box that is not closed")


def with_data(markup: str, line: str) -> tuple[str, str]:
    """dress(), and the data of a part that draws data: it stands in the part itself, and no look has a place for it, so it goes back in as it is."""
    markup, data = re.sub(DATA, "", markup), "".join(re.findall(DATA, markup))
    tile, rest = dress(markup, line)
    return (re.sub(r'(<\w+[^>]*data-part="[^>]*>)', lambda m: m[1] + data, tile, count=1) if data else tile), rest


def example(folder: str, guide: dict) -> tuple[str, str, list]:
    """(the markup, the script with its imports from the modules of this page, the sheets of the library) of the first example."""
    code = (LIB / folder / guide["examples"][0]["markup"]).read_text("utf-8")
    sheets = re.findall(r'<link rel="stylesheet" href="\./lib/([^"]+)">', code)
    script = re.search(r'<script type="module">\n(.*)</script>', code, flags=re.S)
    markup = re.sub(r"<link [^>]*>\n|<style>.*?</style>|<script type=\"module\">.*?</script>", "", code, flags=re.S)
    markup = unboxed(markup)  # the page gives the height
    # a switch in the bar of a page: here the page is the place that the part has for one, or all of guides.html would change
    markup = re.sub(r'<header>\n(<div data-part="language".*?)</div>\n</header>\s*<main>(.*?)</main>', r'\1<div data-el="page">\2</div>\n</div>', markup, flags=re.S)
    own = script[1] if script else ""
    own = re.sub(r"^import (\{[^}]*\}) from '\./lib/(?:instruments/)?([\w-]+)\.js';\n", lambda m: "" if m[2] == "core" else f"const {m[1]} = ${key(m[2])};\n", own, flags=re.M)
    return markup.strip(), re.sub(r"^import .*\n", "", own, flags=re.M).strip(), sheets


class Page:
    def __init__(self):
        self.sheets, self.wear, self.modules = {}, [], []

    def sheet(self, name: str, css) -> str:
        if name not in self.sheets:
            self.sheets[name] = board.small(css())
        return name

    def live(self, folder: str, part: str, path: str, markup: str, lib: list) -> str:
        look = UI / path
        drawing = DRAWN.get(part, part)
        own = look / ("instruments" if folder == "instruments" else "markup")
        line, base = (got := board.drawn_by(look, [drawing]))[0][drawing], got[1]
        names = [self.sheet(s, lambda s=s: (LIB / s).read_text("utf-8")) for s in lib]
        names.append(self.sheet(look.name, lambda: board.tokens_css(look, True) + board.for_document("".join(f.read_text("utf-8") for n in ("components.css", "extra.css", "plain.css", "reader.css") if (f := look / n).exists()))[1]))
        held = next((h for h in re.findall(r'<div data-el="([\w-]+)"></div>', line) if (own / f"{h}.html").exists()), None)
        if held:
            names.append(self.sheet(f"{look.name}/{held}", lambda: (own / f"{held}.css").read_text("utf-8")))
            self.wear.append(f'"{look.name} {part}": [${key(held)}.wear, ${look.name}_{key(held)}.look, "{held}"]')
        if base:
            names.append(self.sheet(f"{look.name}/base/{part}", lambda: base))
        elif folder == "instruments":
            css = own / f"{sheet_of(drawing)}.css"
            names.append(self.sheet(f"{look.name}/{css.stem}", lambda: css.read_text("utf-8")))
            if (own / f"{drawing}.js").exists():
                self.modules.append(pan.module(own / f"{drawing}.js", f"{look.name}_{key(part)}"))
                self.wear.append(f'"{look.name} {part}": [${key(part)}.wear, ${look.name}_{key(part)}.look]')
        # the handpan has a place for the middle and one for the ring: the page of I1 knows them
        if held:  # each of the parts that it holds is dressed alone, and stands in the empty place that is left for it
            each = re.compile(rf'<div data-part="{held}".*?</script>\n</div>', re.S)
            inner = re.sub(r"\s*\n\s*", "", (own / f"{held}.html").read_text("utf-8"))
            tile, rest = dress(each.sub(lambda m: re.match("<[^>]*>", m[0])[0] + "</div>", markup), line)
            for one_held in each.findall(markup):
                empty = re.search(rf'<div data-part="{held}"[^>]*></div>', tile)
                tile = tile[:empty.start()] + with_data(one_held, inner)[0] + tile[empty.end():]
        else:
            tile, rest = (pan.dress(markup, line), "") if part == "handpan" else with_data(markup, line)
        return (f'<figure><figcaption>{look.name}</figcaption><div class="host" data-part-of="{part}" data-look="{look.name}" data-sheets="{" ".join(names)}"><template shadowrootmode="open">'
                f'<div class="tile-of">{tile}</div>{f"""<div class="rest">{rest}</div>""" if rest else ""}</template></div></figure>')

    def section(self, folder: str, part: str) -> tuple[str, str]:
        g = json.loads((LIB / folder / f"{part}.guide.json").read_text("utf-8"))
        markup, own, lib = example(folder, g)
        cells = "".join(self.live(folder, part, path, markup, lib) for path in LOOKS)
        ways = "".join(f'<li>{text(n["say"])}<p class="then">Then {way(n["instead"])}: {text(n["why"])}.</p></li>' for n in g["not_when"])
        shown = "".join(f'<details><summary>{"Good" if e["good"] else "Not so"}: {text(e["name"])}</summary><p>{text(e["why"])}.</p><pre tabindex="0" aria-label="{escape(e["markup"])}">{escape((LIB / folder / e["markup"]).read_text("utf-8").strip())}</pre></details>' for e in g["examples"])
        status = g["status"]
        forms = lines("Its forms", [f'<b>{f["name"]}</b>: {text(f["is"])}' for f in g.get("forms", [])])
        more = lines("Your app gives", [text(t) for t in g["app_gives"]]) + lines("Words", [text(t) for t in g["words"]]) + lines("Access", [text(t) for t in g["access"]]) + lines("Limits", [text(t) for t in g["limits"]])
        return (f'<section id="{part}" aria-labelledby="{part}-name"><h2 id="{part}-name">{part.replace("-", " ").capitalize()}</h2><p class="is">{text(g["is"])}</p>'
                f'<div class="live">{cells}</div>{forms}<div class="guide"><div>'
                + lines("Use it when", [f'{text(u["say"])}{one.seen(u["seen"])}' for u in g["use_when"]]) + f"</div><div><h3>Not when</h3><ul>{ways}</ul></div></div>"
                f'<details><summary>What your app gives, words, access, limits</summary><div class="more">{more}</div></details>{shown}'
                f'<p class="status">{status["state"].capitalize()}, since {status["since"]}. Tested by a person with a screen reader: {status["reviewed"] or "not yet"}. Related: {", ".join(way(r) for r in g["related"])}.</p></section>',
                f"EXAMPLES['{part}'] = (document, mount) => {{\n{own}\n}};" if own else "")


def way(to: str) -> str:
    """The name of what to take, and the way to it."""
    if to == "none":
        return "<b>nothing here</b>"
    if to.startswith("native:"):
        return f"<b><code>{escape(to[7:])}</code></b> of the browser"
    part, _, form = to.partition(":")
    return f'<a href="#{part}"><b>{part.replace("-", " ")}</b>{f", as {form}" if form else ""}</a>'


def which() -> str:
    """The way in: which.md, with a link at each name of a part. Not as tables: four columns do not fit on a phone."""
    needs, pairs, none = [[[c.strip() for c in row.split("|")[1:-1]] for row in re.findall(r"^\|(?!---).*\|$", part, flags=re.M)][1:] for part in re.split(r"^## ", (HERE / "which.md").read_text("utf-8"), flags=re.M)[1:]]
    answer = lambda t: re.sub(r"^([\w-]+)", lambda m: f'<a href="#{m[1]}"><b>{m[1].replace("-", " ")}</b></a>', text(t))
    return ('<section id="which" aria-labelledby="which-name"><h2 id="which-name">Which part do I need?</h2><h3>A person …</h3>'
            + f'<ul class="needs">{"".join(f"<li><span>{text(n)}</span> <span>{way(t)}</span></li>" for n, t in needs)}</ul>'
            + "<h3>Two that look alike</h3>" + "".join(f'<details><summary>{" or ".join(p.replace("-", " ") for p in pair.split(", "))}?</summary><p class="ask">{text(ask)}</p><ul><li>Yes: {answer(yes)}</li><li>No: {answer(no)}</li></ul></details>' for pair, ask, yes, no in pairs)
            + f'<h3>Not in this library</h3><ul class="needs">{"".join(f"<li><span>{text(n)}</span> <span>{way(t)}{f"""<span class="then">{text(why)}</span>""" if why else ""}</span></li>" for n, t, why in none)}</ul></section>')


def in_order(files: list) -> list:
    """Each module after those that it takes from."""
    out = []

    def add(path):
        if path not in out:
            for name in re.findall(r"^import .*?'(\.[^']+)';", path.read_text("utf-8"), flags=re.M):
                add((path.parent / name).resolve())
            out.append(path)

    for path in files:
        add(path.resolve())
    return out


def page() -> str:
    p, body, runs = Page(), [which()], []
    for folder, parts in ORDER.items():
        there = {f.name.split(".")[0] for f in (LIB / folder).glob("*.guide.json")}
        for part in [*(x for x in parts if x in there), *sorted(there - set(parts))]:
            html, run = p.section(folder, part)
            body.append(html)
            runs.append(run)
    code = [board.joined(in_order([LIB / "core.js", LIB / "instruments" / "frames.js", *sorted(LIB.glob("*.js")), *sorted((LIB / "instruments").glob("*.js"))]))]
    sheets = json.dumps(p.sheets, ensure_ascii=False).replace("</", "<\\/")
    code += [*p.modules, "const EXAMPLES = {};", *runs, f"const SHEETS = {sheets};\nconst WEAR = {{ {', '.join(p.wear)} }};", (HERE / "page.js").read_text("utf-8")]
    fill = {"css": (HERE / "page.css").read_text("utf-8").strip(), "faces": "\n".join(pan.faces(UI / x, (UI / x / "components.css").read_text("utf-8")) for x in LOOKS),
            "body": "\n".join(body), "script": "'use strict';\n{\n" + "\n".join(filter(None, code)) + "\n}"}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out, now = HERE / "guides.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == now else f"{out.name} is not the one that the sources give: run docs/plans/ds-2/{Path(__file__).name}")
    out.write_text(now, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
