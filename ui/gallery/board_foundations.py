#!/usr/bin/env python3
"""The foundations of a look as data: colour, type, space, shape and motion, from its design/tokens.json and roles.json.

    python3 ui/gallery/board_foundations.py ui/fronts/esc      prints the data as JSON

`foundations(front)` is for any page; `drawn(data)` is the plain form that the switchboard has under its grid. Needs tokens/ beside ui/.
"""
import importlib
import json
import re
import sys
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
LENGTHS = re.compile(r"\d+(?:\.\d+)?(?:px|rem|em|%)?(?: \d+(?:\.\d+)?(?:px|rem|em|%)?){0,3}")
FLUID = re.compile(r"(?:clamp|min|max)\([\w\s.,()+*/%-]+\)")
PAINT = re.compile(r"(?!.*(?:url|var)\()[\w\s.,()#%-]+")
BEZIER = re.compile(r"cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)")
TYPE = re.compile(r"^(t|fs|text|type)-")
READERS = {}
GROUPS = ["colour", "type", "space", "shape", "motion"]


def reader(ui: Path):
    """tokens/showcase.py: it knows an alias, a pair, and which name is a size of type. A site can have a contrast.py of its own,
    so the three files are loaded beside what is there, and leave no trace in it."""
    folder, names = str((ui.parent / "tokens").resolve()), ("contrast", "extract", "showcase")
    if folder not in READERS:
        was, keep = {n: sys.modules.pop(n) for n in names if n in sys.modules}, sys.dont_write_bytecode
        sys.path.insert(0, folder)
        sys.dont_write_bytecode = True
        try:
            READERS[folder] = importlib.import_module("showcase")
        finally:
            sys.path.remove(folder)
            sys.dont_write_bytecode = keep
            for n in names:
                sys.modules.pop(n, None)
            sys.modules.update(was)
    return READERS[folder]


def foundations(front: Path) -> dict:
    """{colour: [{names, role, light, dark, contrast}], type: {faces, sizes}, space, shape: {radii, shadows}, motion: {times, curves}}"""
    read = reader(front.parent.parent)
    doc, roles = (json.loads((front / f).read_text("utf-8")) for f in ("design/tokens.json", "roles.json"))
    themes = read.themes(doc, roles["ground"], roles["text"])
    base = next(t for t in themes if t.set == read.base_of(doc))
    said = lambda t: read._spelled(read.resolve(base.all, t) or t)
    own = [(n, t) for n, t in base.named.items() if not read.alias_target(t)]

    # two names of one value in each mode are one colour; the colours of the roles come first
    same = {}
    for name in dict.fromkeys([n for n in roles.values() if n in base.named] + [n for n, _ in own] + list(base.named)):
        values = {t.set: read._spelled(read.resolve(t.all, t.named[name]) or t.named[name]) for t in themes} if any(t.colour(name) for t in themes) else {}
        if values:
            same.setdefault(json.dumps(values), []).append(name)
    colour = [{
        "names": names, "role": next((r for r, n in roles.items() if n in names), ""), **json.loads(key),
        "contrast": {t.set: int(r * 100) / 100 for t in themes if (r := t.on_ground(names[0])) is not None},
    } for key, names in same.items()]

    # a family has the name of its look here ("esc/Inter"), which showcase.py does not take for a name
    faces = {}
    for name, t in own:
        css = str(said(t))
        if (t["$type"] == "fontFamily" or css.startswith('"')) and (m := re.match(r'"([\w -]+/)?([\w -]+)"', css)):
            faces.setdefault(m[0], {"name": name, "family": m[2], "css": css})
    sizes = [{"name": n, "css": said(t), "px": px} for n, t, px in read.type_sizes(base)]
    sizes += [{"name": n, "css": str(t["$value"]), "px": None} for n, t in own if t["$type"] == "string" and TYPE.search(n) and FLUID.fullmatch(str(t["$value"]))]

    known = {s["name"] for s in sizes}
    lengths = [{"name": n, "css": said(t), "px": px} for n, t in own if n not in known and (px := read._px(t, base.all)) is not None]
    radii = [r for r in lengths if read._RADIUS.search(r["name"])]
    radii += [{"name": n, "css": str(t["$value"]), "px": None} for n, t in own if t["$type"] == "string" and read._RADIUS.search(n) and LENGTHS.fullmatch(str(t["$value"]))]
    rest = [r for r in lengths if r not in radii]
    space = [r for r in rest if read._SPACE.search(r["name"])] or rest
    shadows = [{"name": n, "css": str(t["$value"])} for n, t in own
               if t["$type"] in ("string", "shadow") and re.search(r"(^|-)shadow($|-)", n) and PAINT.fullmatch(str(t["$value"]))]

    times = [{"name": n, "ms": round(t["$value"]["value"] * (1 if t["$value"]["unit"] == "ms" else 1000))} for n, t in own if t["$type"] == "duration"]
    curves = {}
    for n, t in own:
        if m := BEZIER.search(str(said(t))):
            curves.setdefault(m.groups(), {"name": n, "points": [float(x) for x in m.groups()]})
    return {
        "colour": colour, "type": {"faces": list(faces.values()), "sizes": sizes}, "space": sorted(space, key=lambda r: r["px"]),
        "shape": {"radii": radii, "shadows": shadows}, "motion": {"times": sorted(times, key=lambda r: r["ms"]), "curves": list(curves.values())},
    }


def drawn(data: dict) -> str:
    """The data in the plain dress of the switchboard (page.css, .found)."""
    esc = lambda v: escape(str(v), quote=True)
    line = lambda name, value: f'<span class="what">{esc(name)}</span><span class="value">{esc(value)}</span>'
    listed = lambda cls, items: f'<ul class="{cls}">{"".join(f"<li>{i}</li>" for i in items)}</ul>' if (items := list(items)) else ""

    def chip(c):
        both = [c[m] for m in ("light", "dark") if m in c]
        halves = "".join(f'<i style="background:{esc(v)}"></i>' for v in both)
        return f'<span class="chip">{halves}</span>' + line(", ".join(c["names"]), " / ".join(dict.fromkeys(both)))

    kind, shape, motion = data["type"], data["shape"], data["motion"]
    groups = {
        "colour": listed("chips", map(chip, data["colour"])),
        "type": listed("faces", (f'<span class="face" style="font-family:{esc(f["css"])}" aria-hidden="true">Aa</span>' + line(f["name"], f["family"]) for f in kind["faces"]))
        + listed("lines", (f'<span class="size" style="font-size:min({esc(s["css"])}, 44px)" aria-hidden="true">Aa</span>' + line(s["name"], s["css"]) for s in kind["sizes"])),
        "space": listed("lines", (f'<span class="gap" style="width:min({esc(s["css"])}, 100%)"></span>' + line(s["name"], s["css"]) for s in data["space"])),
        "shape": listed("tiles", [f'<span class="corner" style="border-radius:{esc(r["css"])}"></span>' + line(r["name"], r["css"]) for r in shape["radii"]]
                        + [f'<span class="corner raised" style="box-shadow:{esc(s["css"])}"></span>' + line(s["name"], "") for s in shape["shadows"]]),
        "motion": listed("lines", (f'<span class="gap" style="width:min({t["ms"] / 10:g}%, 100%)"></span>' + line(t["name"], f'{t["ms"]} ms') for t in motion["times"]))
        + listed("tiles", ('<svg class="curve" viewBox="-6 -40 112 180" aria-hidden="true"><path d="M0 100C{:g} {:g} {:g} {:g} 100 0"/></svg>'.format(*(100 * p if i % 2 == 0 else 100 - 100 * p for i, p in enumerate(c["points"])))
                           + line(c["name"], ", ".join(f"{p:g}" for p in c["points"])) for c in motion["curves"])),
    }
    return "".join(f'<section class="found {g}"><h3>{g.capitalize()}</h3>{groups[g]}</section>' for g in GROUPS if groups[g])


if __name__ == "__main__":
    print(json.dumps(foundations(Path(sys.argv[1]).resolve()), ensure_ascii=False, indent=1))
