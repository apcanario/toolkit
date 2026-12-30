#!/usr/bin/env python3
"""The page "Make your kit": a person changes how the parts look, sees the real parts change, and takes a kit home.

    python3 ui/make/build.py                  ui/make/out/make-your-kit.html: one file, no request, and out/data.json for make.mjs and the tests
    python3 ui/make/build.py --to <file>      the page in another place
    python3 ui/make/build.py --at <commit>    the parts of this commit. Without it: HEAD. What is not committed does not come, for the lock of a kit names a commit

The parts, their markup and the CSS come through ui/take.py, so a kit has the files that take.py gives. The model is kit.js, the zip is pack.js, the page is app.html, maker.css and maker.js, in page.html as one file and in ui/docs as a page of the documentation. Python 3.11 and Git.
"""
from __future__ import annotations

import argparse
import base64
import importlib.util
import io
import json
import re
import shutil
import sys
import tarfile
import tempfile
import tomllib
import zlib
from pathlib import Path

HERE = Path(__file__).resolve().parent
UI = HERE.parent
ROOT = UI.parent


def load(path: Path, name: str):
    """A script by its path: three of them are named build.py. What it puts on the path of Python goes away again."""
    before = list(sys.path)
    spec = importlib.util.spec_from_file_location(name, path)
    made = sys.modules[name] = importlib.util.module_from_spec(spec)
    try:
        spec.loader.exec_module(made)
    finally:
        sys.path[:] = before
    return made


take = load(UI / "take.py", "kit_take")
board_each = load(UI / "gallery/board_each.py", "kit_each")

STARTER = "ui/concepts/starter"
WORDS = {  # the demo of the sheet speaks of the switchboard, and a kit has none
    "This sheet stays open when the look changes. So do the words and the focus.": "Escape, a tap beside the sheet or Done closes it.", ">Next look<": ">Keep it<"}
ORDER = ["starter", "minimal", "fantasy", "scifi", "tube", "eightbit"]          # then the looks of the apps, by their name
NOT_GIVEN = {("glossary", "choose"), ("step-grid", "now"), ("stage", "place")}        # these change what is shown already
THEN = {"feed": "; $.draw(el)", "scenes": "?.run(true)", ("trail-reader", "fill"): "; $.open(el, 'flour', { quiet: true })"}        # what an app does after it: a canvas is drawn, a page is opened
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
    """The files as a stranger may have them: ui/product/looks.json says what a look has otherwise there (an emblem and names that are not ours to give), and build.py of the product does it.
    From a commit of this repo; or with `folder`, the ui/ of a build that is no clone: then `commit` says which one it is, and `clean` that the product has done its work already.
    take.py asks a look for its tokens.css, and the starter has none: a kit writes its own, so here it is empty."""
    def __init__(self, at: str = "HEAD", folder: Path | None = None, clean: bool = False):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        if folder:
            self.commit = at
            for name in ("lib", "concepts", "fronts", "product"):
                shutil.copytree(folder / name, self.root / "ui" / name, ignore=shutil.ignore_patterns("__pycache__"))
            for name in ("design/md", "engines"):
                if (folder.parent / name).is_dir():
                    shutil.copytree(folder.parent / name, self.root / name)
            shutil.copyfile(folder.parent / "LICENSE", self.root / "LICENSE")
        else:
            self.commit = take.git(ROOT, "rev-parse", "--verify", f"{at}^{{commit}}").decode().strip()
            with tarfile.open(fileobj=io.BytesIO(take.git(ROOT, "archive", "--format=tar", self.commit, "ui", "engines", "LICENSE", "design/md"))) as tar:
                tar.extractall(self.root, filter="data")
        if not clean:
            load(UI / "product/build.py", "kit_product").own_words(self.root)
        self.name = self.commit[:7]
        self.there = {p.relative_to(self.root).as_posix() for p in self.root.rglob("*") if p.is_file()} | {f"{STARTER}/design/tokens.css"}

    def read(self, name: str) -> bytes:
        return b"" if name == f"{STARTER}/design/tokens.css" else (self.root / name).read_bytes()


def subject(selector: str) -> tuple[set[str], str]:
    """The classes of the thing that a selector paints, and its pseudo element: `.keys > .act:hover::before` paints ({act}, "::before")."""
    bare = selector.strip()
    while bare != (bare := re.sub(r"\([^()]*\)|\[[^\]]*\]", "", bare)):
        pass
    last = re.split(r"[\s>+~]+", bare.strip())[-1]
    pseudo = re.search(r"::[\w-]+", last)
    return set(re.findall(r"\.(-?[A-Za-z_][\w-]*)", last)), pseudo[0] if pseudo else ""


def marked(names: str, body: str, plates: dict) -> str:
    """The body with a mark in each layer of a plate, where an effect can go in under the words: «bi» a picture on a button, «bs» its shadow, «ti» and «ts» the same of a tile. With no effect the marks go away and the look is as it was drawn."""
    painted = [subject(one) for one in re.findall(r"(?:[^,()\[\]]|\[[^\]]*\]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))+", names)]
    kind = next((k for k in ("button", "tile") for c, pseudo in painted if c for plate, at, _ in plates[k] if pseudo == at and c <= set(plate)), None)
    if not kind:
        return body
    k, own, nested = kind[0], *(body.partition("{")[::2])
    def layer(m):
        lead, name, value = m[1], m[2], m[3]
        if name == "box-shadow":
            return f"{lead}{name}:«{k}s:none»" if value.strip() == "none" else m[0] if "important" in value or value.strip() in ("inherit", "initial") else f"{lead}{name}: «{k}s»{value.strip()}"
        return m[0] if re.fullmatch(r"\s*(none|0|transparent|inherit|0 0|initial)?\s*(!important)?\s*", value) or "important" in value else f"{lead}{name}: «{k}i»{value.strip()}"
    own = re.sub(r"(^|;\s*|\*/\s*|\s)(background|background-image|box-shadow)\s*:((?:[^;()\"]|\"[^\"]*\"|\((?:[^()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))*\))+)", layer, own)
    return own + ("{" + nested if "{" in body else "")


def ruled(css: str, cell: str, plates: dict) -> list:
    """The CSS as take.begun() writes it, in pieces: [text, the classes that it needs, one list for each selector], or [head, "in", pieces] for a @media. The browser leaves out what a kit does not need."""
    out = []
    for head, body in take.rules(css):
        lead, name = re.fullmatch(r"((?:\s|/\*.*?\*/)*)(.*)", head, re.S).groups()
        if body is None:
            out.append([head, None])
        elif re.match(r"@(media|container|supports|starting-style|layer)\b", name):
            out.append([head, "in", ruled(body, cell, plates)])
        elif name.startswith("@"):
            out.append([f"{head}{{{body}}}", None])
        else:
            bare = name
            while bare != (bare := re.sub(r"\([^()]*\)|\[[^\]]*\]", "", bare)):
                pass
            text = take.begun(f"{head}{{{body}}}", cell)
            text = text[:-len(body) - 1] + marked(name, body, plates) + "}" if text.endswith(body + "}") else text
            out.append([text, [sorted(set(re.findall(r"\.(-?[A-Za-z_][\w-]*)", one))) for one in bare.split(",")]])
    return out


def sheet(css: str, cell: str, plates: dict | None = None) -> dict:
    pages, rest = take.apart(take.in_page(css))
    return {"pages": pages, "rules": ruled(rest, cell, plates or {"button": [], "tile": []})}


def classes(css: str) -> list[str]:
    return sorted(set(re.findall(r"\.(-?[A-Za-z_][\w-]*)", re.sub(r"/\*.*?\*/|url\([^)]*\)", "", css, flags=re.S))))


def demo(html: str) -> str:
    for old, new in WORDS.items():
        html = html.replace(old, new)
    return html


def tokens(css: str) -> dict:
    """The values of a look: {light: {name: value}, dark: {...}}. Light is the first block and what the block of light says over it; dark is what differs."""
    sets = {"": {}, "light": {}, "dark": {}}
    for mode, body in re.findall(r':host(?:\(\[data-mode="(\w+)"\]\))? \{([^}]*)\}', css):
        sets[mode] |= dict(re.findall(r"--([\w-]+): ([^;]+);", body))
    light = sets[""] | sets["light"]
    return {"light": light, "dark": {n: v for n, v in (sets[""] | sets["dark"]).items() if light.get(n) != v}}


def look(name: str, home: str, names: list[str], made: dict, source) -> dict:
    """One look, as a kit needs it: its markup, its CSS in pieces, its scripts, its files, its values."""
    text = lambda n: source.read(n).decode("utf-8").replace("\r\n", "\n")
    plain = {n for n in names if f"{take.PATH}/parts/{n}.json" in source.there}
    everything = take.look_of(name, sorted({q for p in names for q in made[p]}), source, by_hand=True)
    forms, scripts, types, own, files = {}, {}, {}, {}, {}
    plates = json.loads((HERE / "plates.json").read_text("utf-8")).get(name, {"button": [], "tile": [], "round": 0})
    for path, body in everything.items():
        if m := re.fullmatch(r"look/markup/([\w-]+)\.html", path):
            form, played = m[1], f"{take.PATH}/instruments/{m[1]}.html" in source.there
            parts = list(dict.fromkeys(re.findall(r'data-part="([\w-]+)"', text(f"{take.PATH}/{'instruments' if played else 'parts'}/{form}.html"))))
            forms[form] = {"html": demo(body.decode()), "played": played, "of": sorted(parts) if played else form if form in plain else parts[0]}
            if played:
                sheets = [n for n in (form, parts[0]) if f"{home}/instruments/{n}.css" in source.there]
                own[form] = sheet(text(f"{home}/instruments/{sheets[0]}.css"), f'div:where([data-cell="{form}"])', plates) if sheets else None
        elif path.endswith(".js"):
            scripts[path[5:-3]] = body.decode()
        elif path.endswith(".d.ts"):
            types[path[5:-5]] = body.decode().replace("'../instruments/", "'../lib/instruments/")      # in a kit look/ stands beside lib/
        elif path != "look/look.css":
            files[path[5:]] = [1, body.decode()] if path.endswith(".txt") else [0, base64.b64encode(body).decode()]
    sheets, faces = [], ""
    for n in ("components", "extra", "plain", "reader", "forced"):
        if f"{home}/{n}.css" not in source.there:
            continue
        css = text(f"{home}/{n}.css")
        # the three sheets beside components.css are for the standard parts: their .box is another one than the .box of a number, so they do not reach an instrument
        one = sheet(css, "div:where([data-cell])" if n in ("components", "forced") else PLAIN, plates)
        faces += one.pop("pages")
        sheets.append({"classes": classes(css), "always": n == "components", **one})
    # what the base draws in this look: its markup is that of the library, and a kit puts it in a box as each other part, with the ground of the look as its place
    moved = set(take.based(source.there)) & {*forms} if f"{home}/theme.css" in source.there else set()
    base = {}
    if moved := {f for f in moved if not {f"{home}/markup/{f}.html", f"{home}/instruments/{f}.html"} & {*source.there}}:
        weighed = lambda css, theme=False: take.in_page(take.weighed(css, theme=theme, page=False))
        draws = {f: [d for d in take.drawings(re.findall(r'data-part="([\w-]+)"', text(take.bare_of(f, source.there))) + [f]) if d in take.based(source.there)] for f in sorted(moved)}
        places = board_each.places(UI).replace("background: var(--a-page)", "background: «ti»var(--a-page)")
        base = {"names": weighed(text(f"{take.DRAW}/names.css") + text(f"{take.PATH}/art.css")), "draw": {d: weighed(text(f"{take.DRAW}/{d}.css")) for d in take.drawings({d for f in moved for d in draws[f]})},
                "of": draws, "theme": weighed(text(f"{home}/theme.css"), True) + weighed(places)}
        for f in sorted(moved):
            forms[f]["html"] = f'<div data-cell="{f}"><div data-place="{f}">\n{forms[f]["html"].strip()}\n</div></div>\n'
    toml = tomllib.loads(text(f"{home}/app.toml"))
    return {"name": name, "base": base, "line": toml.get("line", ""), "forms": forms, "scripts": scripts, "types": types, "own": own, "files": files, "faces": faces, "sheets": sheets,
            "tokens": tokens(text(f"{home}/design/tokens.css")), "roles": json.loads(text(f"{home}/roles.json")), "plates": plates}


def own(names: list[str], known: set[str], source) -> dict:
    """The theme of a person, from values alone: each component that the base draws, with the one markup. No drawing by hand is in it, so all of them come.
    `names`: the parts that the page has already; what is in `parts` and `lib` here comes with this theme only, so the other themes load as before."""
    text = lambda n: source.read(n).decode("utf-8").replace("\r\n", "\n")
    there = {n[len(take.DRAW) + 1:-4] for n in source.there if re.fullmatch(rf"{take.DRAW}/[\w-]+\.css", n)}
    contracts = {m[2]: m[1] for n in sorted(source.there) if (m := re.fullmatch(rf"{take.PATH}/(parts|instruments)/([\w-]+)\.json", n))}
    markup = {m[2]: m[1] for n in sorted(source.there) if (m := re.fullmatch(rf"{take.PATH}/(parts|instruments)/([\w-]+)\.html", n))}
    forms, parts, lib, group = {}, {}, {}, {}
    for form, folder in markup.items():
        html = text(f"{take.PATH}/{folder}/{form}.html")
        inside = list(dict.fromkeys(re.findall(r'data-part="([\w-]+)"', html)))
        if form not in contracts and not set(inside) <= set(contracts):
            continue
        draw = [d for d in take.drawings([*inside, form]) if d in there]
        if not draw:
            continue
        forms[form] = {"html": demo(html).strip() + "\n", "played": folder == "instruments", "of": form if form in contracts else sorted(inside), "draw": draw}
    for p in [p for p in contracts if p not in names and any(p == f or p in f["of"] for f in forms.values())]:
        made = take.made_of([p], source)
        files = take.files_of(made, source)
        guide = f"{take.PATH}/{contracts[p]}/{p}.guide.json"
        parts[p] = {"made": made, "files": sorted(files), "played": contracts[p] == "instruments", "what": json.loads(text(guide)).get("is", "") if guide in source.there else ""}
        lib |= {to: text(path) for to, path in files.items() if to not in known}
    for f, form in forms.items():
        first = f if f in contracts else form["of"][0]
        group.setdefault(json.loads(text(f"{take.PATH}/{contracts[first]}/{first}.json"))["group"], []).append(f)
    said = json.loads(text(f"{take.PATH}/groups.json"))
    # an instrument has nothing to show before its app gives it something: the small example of its contract
    given = {p: [f"$.{name}(el, {code}){THEN.get((p, name), THEN.get(name, ''))};" for name, code in g.items() if (p, name) not in NOT_GIVEN] for p in sorted(contracts) if (g := json.loads(text(f"{take.PATH}/{contracts[p]}/{p}.json")).get("types", {}).get("given"))}
    drawn = take.drawings({d for f in forms.values() for d in f["draw"]})
    names_css = text(f"{take.DRAW}/names.css")          # `sizes` and `times`: the letters and the movement of the base, for a person who wants them larger or slower
    return {"name": "own", "line": "Your colours and your typeface, on each component of the library.", "forms": forms, "parts": parts, "given": {p: g for p, g in given.items() if g}, "stage": text("engines/stage/stage.js"), "lib": lib, "scripts": {}, "types": {}, "own": {}, "files": {}, "faces": "", "sheets": [], "base": {},
            "names": take.weighed(names_css + text(f"{take.PATH}/art.css")), "apart": take.APART, "draw": {d: take.weighed(text(f"{take.DRAW}/{d}.css"), apart="¤") for d in drawn},          # ¤: `apart`, that stands in each selector
            "sizes": dict(re.findall(r"--(a-size[\w-]*): ((?:calc\()?\d+px(?: - \d+px \* var\(--a-dense\)\))?);", names_css)), "times": dict(re.findall(r"--(a-[\w-]+): (\d+ms);", names_css)),
            "groups": [[name, group[g]] for g, name in said.items() if g in group],
            "tokens": {"light": {}, "dark": {}}, "roles": {}, "plates": {"button": [], "tile": [], "round": 0}}


def data(source: Drawn | None = None, repo: str = take.REPO, tag: str | None = None) -> dict:
    """All that the page knows. repo, tag: what the lock of a kit says, for the folder of a version."""
    source = source or Drawn()
    text = lambda name: source.read(name).decode("utf-8")
    drawn = lambda folder: {n.split("/")[-1][:-5] for n in source.there if re.fullmatch(rf"{STARTER}/{folder}/[\w-]+\.html", n)}
    known = lambda folder: {n.split("/")[-1][:-5] for n in source.there if re.fullmatch(rf"{take.PATH}/{folder}/[\w-]+\.json", n) and not n.endswith(".guide.json")}
    plain, played = sorted(known("parts") & drawn("markup")), sorted(known("instruments") & (drawn("instruments") | {"meter"}))
    names = [*plain, *played]
    made = {p: take.made_of([p], source) for p in names}
    # a part that is drawn only with another one (the meter stands beside a fader) brings that one, or a kit of it alone would show nothing
    for p, more in {"meter": "dial"}.items():
        made[p] = take.made_of([p, more], source)
    where = {p: take.files_of(made[p], source) for p in names}
    lib = {to: text(path) for p in names for to, path in where[p].items()}
    homes = {p.split("/")[2]: "/".join(p.split("/")[:3]) for p in sorted(source.there) if re.fullmatch(r"ui/(concepts|fronts)/[^/]+/design/tokens\.css", p)}
    looks = {n: look(n, homes[n], names, made, source) for n in ORDER if n in homes} | {n: look(n, h, names, made, source) for n, h in homes.items() if n not in ORDER}
    looks = {"own": own(names, {*lib}, source)} | looks
    guide = lambda p: json.loads(lib.get(f"{p}.guide.json") or lib.get(f"instruments/{p}.guide.json") or "{}")
    faces = {}
    for name, (of, licence, files) in FACES.items():
        folder = f"ui/concepts/{of}/fonts"
        faces[name] = {"licence": [licence, text(f"{folder}/{licence}")], "files": [[weight, file, base64.b64encode(source.read(f"{folder}/{file}")).decode()] for weight, file in files]}
    told = {
        "repo": repo, **({"tag": tag} if tag else {}), "path": take.PATH, "commit": source.commit, "shown": SHOWN, "looks": looks, "faces": faces, "cell": take.CELL, "forced": take.forced(source), "lib": lib,
        "parts": {p: {"made": made[p], "files": sorted(where[p]), "played": p in played, "what": guide(p).get("is", "")} for p in names},
        "tilt": (HERE / "tilt.js").read_text("utf-8"),
        "more": sheet((HERE / "more.css").read_text("utf-8"), "div:where([data-cell])"),
    }
    source.tmp.cleanup()
    return told


def listed(look: dict) -> dict:
    """What the list of the looks shows of one, before it is loaded."""
    dots = [look["tokens"]["light"][look["roles"][r]] for r in ("ground", "accent", "text")] if look["tokens"]["light"] else ["#ffffff", "#1d57c4", "#242424"]
    return {"line": look["line"] if look["name"] != "starter" else "Plain on purpose: the one that changes the most.", "dots": dots}


def packed(look: dict) -> dict:
    body = zlib.compressobj(9, zlib.DEFLATED, -15)
    return {"pack": base64.b64encode(body.compress(json.dumps(look, ensure_ascii=False).encode()) + body.flush()).decode()}


def text_of(value) -> str:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def script(told: dict, board, more: tuple = (), frame: tuple = ()) -> str:
    """The library, the model and the page as one classic script. `board` is ui/gallery/board_build.py, `more` what the frame of a site brings, and `frame` the parts that it is made of: they come before maker.js, which mounts all."""
    lib = UI / "lib"
    used = sorted({q for p in SHOWN for q in told["parts"][p]["made"]} | {"field"})
    code = [*([f] if (f := lib / "art.js").exists() else []), lib / "core.js", *frame, *(f for p in used if (f := lib / f"{p}.js").exists()), *(f for p in used if (f := lib / "instruments" / f"{p}.js").exists()), next(f for f in (UI / "engines/random/random.js", ROOT / "engines/random/random.js") if f.is_file()), *(HERE / f"{n}.js" for n in ("colour", "kit", "effects", "pack", "maker")), *more]
    return "'use strict';\n{\n" + board.joined(code) + "\n}"


def app(told: dict) -> str:
    """app.html with the groups of the components."""
    return (HERE / "app.html").read_text("utf-8").replace("/*GROUPS*/", "".join(f"<option>{name}</option>" for name, _ in told["looks"]["own"]["groups"]))


def page(told: dict) -> str:
    """The page as one file, with no request: each look is packed until somebody chooses it."""
    fill = {
        "SITE": (UI / "docs/site.css").read_text("utf-8"), "STYLE": (HERE / "maker.css").read_text("utf-8"), "APP": app(told), "TILT": told["tilt"],
        "DATA": text_of(told | {"looks": {n: listed(l) | packed(l) for n, l in told["looks"].items()}}).replace("<", "\\u003c"),
        "SCRIPT": script(told, load(UI / "gallery/board_build.py", "kit_board")).replace("</script", "<\\/script"),
    }
    return re.sub(r"/\*(SITE|STYLE|APP|DATA|TILT|SCRIPT)\*/", lambda m: fill[m[1]], (HERE / "page.html").read_text("utf-8"))


def in_site(out: Path, told: dict, board, more: tuple, small, frame: tuple = ()) -> str:
    """The files of the page in the documentation: make/data.js, make/<look>.json, make/maker.css and js/make.js. Gives back what goes between <main> and </main>."""
    (out / "make").mkdir()
    write = lambda name, text: (out / name).write_text(text, "utf-8")
    for name, look in told["looks"].items():
        write(f"make/{name}.json", text_of(look) + "\n")
    write("make/data.js", f"window.kitData = {text_of(told | {'looks': {n: listed(l) for n, l in told['looks'].items()}})};\n")
    write("make/maker.css", small((HERE / "maker.css").read_text("utf-8")) + "\n")
    write("js/make.js", f"{told['tilt']}\n{script(told, board, more, frame)}\n")
    return app(told).strip()


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--to", type=Path, default=HERE / "out/make-your-kit.html", metavar="FILE")
    ap.add_argument("--at", default="HEAD", metavar="COMMIT")
    a = ap.parse_args()
    told = data(Drawn(a.at))
    (HERE / "out").mkdir(exist_ok=True)
    (HERE / "out/data.json").write_text(json.dumps(told, ensure_ascii=False), "utf-8")
    a.to.parent.mkdir(parents=True, exist_ok=True)
    a.to.write_text(page(told), "utf-8")
    print(f"{a.to}: {len(told['parts'])} parts from {told['commit'][:7]}, {a.to.stat().st_size / 1e3:.0f} kB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
