#!/usr/bin/env python3
"""The page of the three directions, one file and no request.

    python3 docs/plans/look-fantasy/build.py            writes page.html
    python3 docs/plans/look-fantasy/build.py --check    exit 1 when page.html is not the one that the sources give

The surfaces in img/ come from forged.py, window.py and paper.py; the small pictures at the top from shots.mjs. Needs Python 3.11."""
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


def look(n):
    notes = [("D", 3), ("A", 3), ("B♭", 3), ("C", 4), ("D", 4), ("E", 4), ("F", 4), ("G", 4), ("A", 4)]
    fields = "".join(
        f'<button class="f{" mid" if i == 0 else ""}" style="--turn:{0 if i == 0 else ((i - 1) // 2 + .5) / 8 * (1 if i % 2 == 0 else -1)}"><i class="off"></i><i class="spill"></i><i class="on"></i><span>{a}<sub>{b}</sub></span></button>' for i, (a, b) in enumerate(notes))
    lamp = '<i class="lamp"><i class="spill"></i><i class="off"></i><i class="on"></i><i class="rim"></i><i class="lid"></i></i>'
    queue = "\n  ".join(
        f'<button class="q" role="switch" aria-checked="{on}"{extra}><span><b>{name}</b><small aria-live="polite">{word}</small></span>{lamp}</button>'
        for name, on, word, extra in (("Drums", "true", "On", ""), ("Bass", "false", "Off", ""), ("Keys", "false", "Next bar", ' data-wait data-next="true"')))
    parts = re.sub(r"<!--.*?-->\n", "", (HERE / "parts.html").read_text("utf-8")).replace("@FIELDS@", fields).replace("@QUEUE@", queue).replace("@", n)
    return f'<div class="look d{n}"><div class="grid">\n{parts}</div></div>'


def page():
    css = "\n".join((HERE / f).read_text("utf-8") for f in ("page.css", "base.css", "1-forged.css", "2-window.css", "3-paper.css"))
    body = ""
    for n, name, idea, facts in DIRECTIONS:
        used = {u for u in re.findall(r"url\((img/[^)]+)\)", (HERE / next(HERE.glob(f"{n}-*.css"))).read_text("utf-8"))}
        size = {"{n}": str(len(used)), "{kb}": str(round(sum((HERE / u).stat().st_size for u in used) / 1000))}
        dl = "".join(f"<div><dt>{k}</dt><dd>{re.sub(r'{n}|{kb}', lambda m: size[m[0]], v)}</dd></div>" for k, v in facts.items())
        body += f'<section id="d{n}"><h2><b>{n}</b> {name}</h2><p class="idea">{idea}</p>\n{look(n)}\n<dl class="facts">{dl}</dl></section>\n'
    out = (HERE / "page.template").read_text("utf-8")
    for key, value in {"CSS": inline(css), "DIRECTIONS": body, "JS": (HERE / "look.js").read_text("utf-8"), "PICK": PICK, "FOOT": FOOT, **{f"SHOT{n}": data(p) if (p := HERE / f"pick-{n}.jpg").exists() else "data:," for n in "123"}}.items():
        out = out.replace(f"@@{key}@@", value)
    return out


if __name__ == "__main__":
    html, file = page(), HERE / "page.html"
    if "--check" in sys.argv:
        sys.exit(0 if file.exists() and file.read_text("utf-8") == html else "page.html is old: run build.py")
    file.write_text(html, "utf-8")
    print(f"page.html {len(html.encode()) / 1e6:.2f} MB")
