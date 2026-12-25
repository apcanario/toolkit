#!/usr/bin/env python3
"""The two pages, each one file and no request: page.html (three directions) and paper.html (three grave versions of the third).

    python3 docs/plans/look-fantasy/build.py            writes page.html and paper.html
    python3 docs/plans/look-fantasy/build.py --check    exit 1 when one of them is not the one that the sources give

The surfaces in img/ come from forged.py, window.py, paper.py and grave.py; the small pictures at the top from shots.mjs. Needs Python 3.11."""
import base64
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
KIND = {".webp": "image/webp", ".woff2": "font/woff2", ".jpg": "image/jpeg"}
DIRECTIONS = [
    ("1", "Worn iron", "A door of hammered iron on leather, with a fire behind it: each plate shows the hands and the years, and each gap shows the fire.", {
        "The rule": "Iron you press. Bronze you press first, or turn. Parchment you read and write on. Leather holds it all.",
        "The light": "It stays amber. It is a fire now, behind the iron: it comes out of slots, and it falls on the leather. Three slots under a word say that it is chosen.",
        "The carving": "It becomes smith's work: dents, scratches, rivets, chipped edges. The serpent is cast in bronze.",
        "What stays": "Moon: a bronze disc behind an iron lid, and at 5 of 5 it is full. Dial: bronze in an iron collar, the slots light up. Serpent: one, with eight loops. Arches: open iron, a chain of one, two or three links hangs before the fire.",
        "Cost": "Large. Each new form needs metal of its own. This page has {n} pictures for it, {kb} kB.",
    }),
    ("2", "Leaded glass", "A plaster wall with windows in it: lead draws each line, and what is on has the light behind it and throws its colour on the wall.", {
        "The rule": "Glass you press and slide. Brass you turn. Lead is each edge and each line. Plaster is quiet, for words.",
        "The light": "It gets a second job. By night a candle stands behind the pane, by day the sun, and a patch of colour lies on the wall.",
        "The carving": "It goes. The lead line takes its place, and drops of tin where lines meet.",
        "What stays": "Moon: white glass, a blue pane goes before it. Dial: brass in a rose window, one pane for each step. Serpent: one, of green panes, with eight loops. Arches: pointed windows with one, two or three panes.",
        "Cost": "Medium. The colour of a pane is one line of CSS, only its lead is a picture. This page has {n} pictures for it, {kb} kB.",
    }),
    ("3", "Cut paper", "A paper theatre with one lamp at the back: sheets lie on sheets, a knife has cut the holes, and what is on glows through thin tissue.", {
        "The rule": "Card you press or pull. Tissue shows the light. The sheet holds the words. Brass is only the pin of a wheel.",
        "The light": "It stays amber and gets soft. The tissue spreads it, and the edge of the cut stands dark before it.",
        "The carving": "It becomes cutting. No relief: only an edge, a hole and a shadow.",
        "What stays": "Moon: a water mark in tissue, a sheet with stars goes before it. Dial: a paper wheel on a brass pin. The brass gets small and dull: this is the one thing that loses. Serpent: one long strip with eight loops. Arches: one, two or three waves before the lamp.",
        "Cost": "Medium. The most pictures, but small and flat: {n} on this page, {kb} kB. One short script cuts them, and a new hole is a few lines in it.",
    }),
]
PICK = "3.</b> On is a hole with a lamp behind it, so the light is part of the material, and words stay the easiest to read."
VERSIONS = [
    ("A", "Ink and bone", "One heavy sheet, and a press with no ink: the forms are only relief, and what is on is a slit that a knife has cut.", {
        "The rule": "What stands up you press. What lies deep you write in or read. Only the first button has ink.",
        "The light": "Hardly any. A lamp far behind the sheet, seen through cuts of 3 px. What is off is only a line in the relief, with no ink.",
        "The carving": "All of it is there, but blind: no colour, only shadow and shine.",
        "What stays": "Moon: a pale sheet, its seas are fine lines, an inked sheet covers it. Dial: a ring of old brass on paper, one cut for each step. Serpent: in relief, with eight loops. Arches: one, two or three arches stand in each other, and their lines are the cuts.",
        "Cost": "Small to medium. {n} pictures on this page, {kb} kB, and most are only edges.",
        "Weak": "It is pressed more than it is cut. By night the relief is faint, and a hurried eye needs the slit.",
    }),
    ("B", "Boards and vellum", "Boards of an old binding, in slate and oxblood, with narrow windows cut in them: behind the windows is a skin of vellum, and behind the skin is the lamp.", {
        "The rule": "Boards you press. Oxblood is only for the first button. On vellum you read and write. Brass you turn and slide.",
        "The light": "Low, from the left, through the skin: one sees its clouds. It fades to the right.",
        "The carving": "It becomes knife work: narrow windows, each with a job. In the slider and the dial one window is one step.",
        "What stays": "Moon: vellum, and a board with rings goes before it. Dial: a whole disc of plain turned brass. Serpent: a strip of vellum with eight loops, its scales are drawn. Arches: one, two or three narrow windows, each of the same width, under one line.",
        "Cost": "Medium. {n} pictures on this page, {kb} kB. A new part is mostly boards and windows that are there.",
        "Weak": "One of two art directors saw the menu of a game in it, before the last repair. The leather look is flatter now, but the risk stays.",
    }),
    ("C", "Bark and moss", "Dark sheets of card, one on the other, and each window is cut in steps: one looks down through moss and bark to the light.", {
        "The rule": "One flat card you press. A window that goes down in steps shows a state. Bark is first, moss is second.",
        "The light": "It lies deep, at the lowest sheet. The edges of the steps that look to the lamp catch a little of it.",
        "The carving": "It becomes depth: three sheets, exact edges, a real shadow at each step. A plant is there only where it counts: one pair of leaves in the slider, one needle in the dial.",
        "What stays": "Moon: pale, a sheet of moss covers it. Dial: plain turned brass in a deep ring. Serpent: a strip of bark with eight loops. Arches: the window opens one third, two thirds, or all.",
        "Cost": "Medium. {n} pictures on this page, {kb} kB. One script cuts each window, whatever its form.",
        "Weak": "Dark in both modes. The frond in the slider is the last bit of illustration.",
    }),
]
PICK_PAPER = "A.</b> It is the only one that two art directors both called grave, and it costs the least."
FOOT_PAPER = "Fonts: EB Garamond, Ibarra Real Nova, Libre Caslon Text, DM Sans, Space Mono, all with the Open Font License. The handpan makes no sound here."
FOOT = "Fonts: Grenze, Amarante, Alegreya, DM Sans, Space Mono, all with the Open Font License. The handpan makes no sound here."


def data(path):
    path = Path(path)
    return f"data:{KIND[path.suffix]};base64,{base64.b64encode(path.read_bytes()).decode()}"


def inline(css):
    """Each picture goes in one time: one that is there more often is a custom property."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    urls = re.findall(r"url\(([^)]+)\)", css)
    many = sorted({u for u in urls if urls.count(u) > 1})
    names = {u: "--" + Path(u).stem for u in many}
    css = re.sub(r"url\(([^)]+)\)", lambda m: f"var({names[m[1]]})" if m[1] in names else f"url({data(HERE / m[1])})", css)
    return ".look { " + " ".join(f"{names[u]}: url({data(HERE / u)});" for u in many) + " }\n" + re.sub(r"\n\s*\n+", "\n", css)


def look(n, kind=""):
    notes = [("D", 3), ("A", 3), ("B♭", 3), ("C", 4), ("D", 4), ("E", 4), ("F", 4), ("G", 4), ("A", 4)]
    fields = "".join(
        f'<button class="f{" mid" if i == 0 else ""}" style="--turn:{0 if i == 0 else ((i - 1) // 2 + .5) / 8 * (1 if i % 2 == 0 else -1)}"><i class="off"></i><i class="spill"></i><i class="on"></i><span>{a}<sub>{b}</sub></span></button>' for i, (a, b) in enumerate(notes))
    lamp = '<i class="lamp"><i class="spill"></i><i class="off"></i><i class="on"></i><i class="rim"></i><i class="lid"></i></i>'
    queue = "\n  ".join(
        f'<button class="q" role="switch" aria-checked="{on}"{extra}><span><b>{name}</b><small aria-live="polite">{word}</small></span>{lamp}</button>'
        for name, on, word, extra in (("Drums", "true", "On", ""), ("Bass", "false", "Off", ""), ("Keys", "false", "Next bar", ' data-wait data-next="true"')))
    parts = re.sub(r"<!--.*?-->\n", "", (HERE / "parts.html").read_text("utf-8")).replace("@FIELDS@", fields).replace("@QUEUE@", queue).replace("@", n)
    return f'<div class="look{kind} d{n}"><div class="grid">\n{parts}</div></div>'


def facts_of(css, facts):
    used = {u for u in re.findall(r"url\((img/[^)]+)\)", (HERE / css).read_text("utf-8"))}
    size = {"{n}": str(len(used)), "{kb}": str(round(sum((HERE / u).stat().st_size for u in used) / 1000))}
    return "".join(f"<div><dt>{k}</dt><dd>{re.sub(r'{n}|{kb}', lambda m: size[m[0]], v)}</dd></div>" for k, v in facts.items())


def make(template, sheets, items, pick, foot, kind=""):
    css = "\n".join((HERE / f).read_text("utf-8") for f in ("page.css", "base.css", *sheets))
    body = ""
    for n, name, idea, facts in items:
        own = next(f for f in sheets if f.startswith(n.lower() + "-"))
        body += f'<section id="d{n.lower()}"><h2><b>{n}</b> {name}</h2><p class="idea">{idea}</p>\n{look(n.lower(), kind)}\n<dl class="facts">{facts_of(own, facts)}</dl></section>\n'
    out = (HERE / template).read_text("utf-8")
    values = {"CSS": inline(css), "DIRECTIONS": body, "JS": (HERE / "look.js").read_text("utf-8"), "PICK": pick, "FOOT": foot}
    for p in ("1", "2", "3", "a", "b", "c"):
        values["SHOT" + p.upper()] = data(HERE / f"pick-{p}.jpg") if (HERE / f"pick-{p}.jpg").exists() else "data:,"
    for key, value in values.items():
        out = out.replace(f"@@{key}@@", value)
    return out


def pages():
    return {
        "page.html": make("page.template", ("1-forged.css", "2-window.css", "3-paper.css"), DIRECTIONS, PICK, FOOT),
        "paper.html": make("paper.template", ("grave.css", "a-blind.css", "b-vellum.css", "c-bark.css"), VERSIONS, PICK_PAPER, FOOT_PAPER, " gr"),
    }


if __name__ == "__main__":
    for name, html in pages().items():
        file = HERE / name
        if "--check" in sys.argv:
            if not file.exists() or file.read_text("utf-8") != html:
                sys.exit(f"{name} is old: run build.py")
            continue
        file.write_text(html, "utf-8")
        print(f"{name} {len(html.encode()) / 1e6:.2f} MB")
