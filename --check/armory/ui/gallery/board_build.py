#!/usr/bin/env python3
"""The switchboard: one page with the parts of ui/lib/ in the look of each folder of ui/fronts/ (an app)
and of ui/concepts/ (invented: no app has it).

    python3 ui/gallery/board_build.py --one-file          out/switchboard.html: fonts, styles and script inside, no request
    python3 ui/gallery/board_build.py --files [FOLDER]    the same as files (out/site): a look loads when its switch is touched, and a page
                                                          for each look that needs no script

Needs Python 3.11 and Node (tokens/build.mjs prints the tokens). A new folder in one of the two appears with no change here;
board.json says the order of the looks, of the concepts and of the parts. Both forms write records.json: the sizes of the files, and the last swap test (out/swap.json).

A site with a frame of its own calls the functions: `read()`, then `write_files()`, `groups()` (all parts, by their groups) or, as before there were groups, `grid()`, `form()` and `instruments()`; `switches()`, `captions()`, `dots()`, `data()`.
"""
import argparse
import base64
import json
import re
import shutil
import sys
import tomllib
from dataclasses import dataclass, field, replace
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
if str(HERE) not in sys.path:  # a site loads this file by its path
    sys.path.insert(0, str(HERE))
import board_foundations  # noqa: E402
import board_still  # noqa: E402
import board_base  # noqa: E402
import board_each  # noqa: E402

UI = HERE.parent
OUT = HERE / "out"
MODES = ["light", "dark"]
NEEDS = "needs JavaScript"
SHEETS = ("components.css", "plain.css")  # what a look draws: its parts, and the parts of a form
DESK = "desk.css"  # the parts of a desktop app: a look can be without one, and then ui/lib/undrawn.json says so
FORM_FROM = "/*form*/"  # in the CSS of a look: from here on only the group "Form" needs it, and board.js gives it to no other root
PIECE = re.compile(r"(/\*part:[\w -]*\*/)")  # in the CSS of the base, of the library, of a theme and of the instruments: from here on it is for these parts, or for all. In the frame of a change of look board.js wears what is in view alone (needed)
FINGER, HANDS = '<i data-el="finger"></i>', 4  # how many fingers a pad of the board takes: the part leaves it to the app
BOOK = "book"  # the file in which a look draws the glossary, the picture dictionary, the film and the language switch: it can have a typeface of its own
SOUNDS = {"handpan", "touch-pad", "dial", "step-grid", "radar", "bloom", "strip"}  # the parts that the board gives a sound (board_instruments.js): their groups have the switch
PLAYGROUND = "Playground"  # the name of the second group of switches is this and " systems"; a phone shows this alone
PUSHED = "A playground system: the same library, pushed further."  # under the grid of a concept


@dataclass
class Look:
    name: str       # the folder, and the name in the address
    word: str       # on the switch
    folder: Path
    app: dict       # app.toml
    css: str        # tokens and components, for the shadow root
    faces: str      # @font-face and @property, for the document, with url(fonts/…)
    markup: dict    # part -> the look's markup
    dots: dict      # mode -> three colours
    invented: bool = False  # from ui/concepts/
    played: dict = field(default_factory=dict)  # instrument -> { html, css, js }: what the look draws of it
    front: str = ""  # front.js and the files that it imports, as one classic expression: what CSS cannot draw

    @property
    def own(self) -> str:
        """The one mode that the app has; "" when it has both."""
        has = [m for m in MODES if m not in self.app["new"]["modes"]]
        return has[0] if len(has) == 1 else ""

    @property
    def mode(self) -> str:
        """The mode of a page that cannot ask the system."""
        return self.own or "light"


@dataclass
class Board:
    ui: Path
    looks: dict     # name -> Look, in the order of the switches
    bare: dict      # part -> the markup of the library
    lib: str
    frame: str
    records: dict = field(default_factory=dict)
    played: dict = field(default_factory=dict)  # instrument -> the markup of the library
    played_css: str = ""
    undrawn: dict = field(default_factory=dict)  # look -> what it does not draw yet (ui/lib/undrawn.json)
    form: dict = field(default_factory=dict)    # tile of the group "Form" -> { bare, word, part }: the library's fields and buttons as an app has them, and the parts of a form (part: it has a contract)
    scripts: list = field(default_factory=list)  # whose scripts the page has, when these are more than it shows (fewer())
    wide: set = None  # the small tiles that have a whole row of a phone, when a board with more tiles says it (fewer()); else alone() does


# ---- reading ---------------------------------------------------------------------------------------------------------------------------

def small(css: str) -> str:
    """No comments and no line indents: the page carries them for nobody."""
    return re.sub(r"\n\s*", "\n", re.sub(r"/\*.*?\*/", "", css, flags=re.S)).strip()


def small_pieces(css: str) -> str:
    """The same, with the marks of the pieces."""
    return "".join(s if PIECE.fullmatch(s) else f"\n{small(s)}\n" for s in PIECE.split(css)).strip()


def tokens_css(front: Path, check: bool) -> str:
    if check:
        import front_tokens
        if why := front_tokens.stale(front):
            raise SystemExit(f"{front.name}: {why}")
        if not (front / "design" / "gallery.json").exists():
            return front_tokens.printed(front)
    return (front / "design" / "tokens.css").read_text("utf-8")


def for_document(css: str) -> tuple[str, str]:
    """(rules that only work at document level, the rest). @font-face and @property do nothing in a shadow tree."""
    rule = re.compile(r"@(?:font-face|property)\b[^{]*\{[^{}]*\}\s*")
    return "".join(rule.findall(css)), rule.sub("", css)


SANS, SERIF = ("Arial", "Liberation Sans", "Roboto"), ("Times New Roman", "Liberation Serif")
# family -> (weight and style, letters of the reader's machine, width, ascent, descent in % of the size): measured over the words that the look draws on the board
STAND_INS = {
    "esc/Inter": [("font-weight: 400", SANS, 106.3, 96.9, 24.1), ("font-weight: 500", SANS, 107.2, 96.9, 24.1)],
    "esc/Instrument Serif": [("font-weight: 400", SERIF, 80.4, 99, 31), ("font-style: italic; font-weight: 400", tuple(f"{n} Italic" for n in SERIF), 88.1, 99, 31)],
}


def with_stand_ins(css: str, faces: str) -> tuple[str, str]:
    """The look that is there first is drawn before its letters come, and a part that measures its words (button-group, toolbar) would take another form for the system font and change back.
    So letters as wide as its own stand behind each family here. A look that comes later waits for its letters (board.js, `faces`). Only for signs that the look's own files have: any other one comes from where it came before."""
    for family, all_of_it in STAND_INS.items():
        if f'"{family}"' in faces:
            css = css.replace(f'"{family}",', f'"{family}", "stand-in {family}",')
            faces += "".join(f'\n@font-face {{ font-family: "stand-in {family}"; {kind}; src: {", ".join(f"local({chr(34)}{n}{chr(34)})" for n in names)}; size-adjust: {wide}%; ascent-override: {up / wide:.1%}; descent-override: {down / wide:.1%}; line-gap-override: 0%; unicode-range: U+20-7E, U+A0, U+B7, U+C0-FF, U+2013-2014, U+2018-2019, U+201C-201D, U+2026; }}'
                             for kind, names, wide, up, down in all_of_it)
    return css, faces


def inside(look: Look) -> str:
    """The faces of a look with the font files in them."""
    return re.sub(r"url\((fonts/[^)]+)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((look.folder / m[1]).read_bytes()).decode(), look.faces)


def colour(css: str, name: str) -> str:
    """The value of a colour token, for the dots of the switch."""
    found = re.search(rf"--{re.escape(name)}:\s*([^;]+);", css)
    if not found:
        raise SystemExit(f"roles.json names --{name}, which the tokens do not have")
    return found[1]


def three(css: str, roles: dict) -> dict:
    blocks = {m[1] or "": m[2] for m in re.finditer(r':host(?:\(\[data-mode="(\w+)"\]\))?\s*\{([^}]*)\}', css)}
    # the later declaration wins, so the block of the mode is read first
    return {mode: [colour(blocks.get(mode, "") + blocks[""], roles[r]) for r in ("ground", "text", "accent")] for mode in MODES}


def parts_of(ui: Path, name: str) -> list:
    """The parts that the markup of an instrument is made of, the one that holds it first: a fader is the part dial in another layout, with a meter in it."""
    return re.findall(r'data-part="([\w-]+)"', (ui / "lib" / "instruments" / f"{name}.html").read_text("utf-8"))


def drawn_in(ui: Path, name: str) -> str:
    """The file in which a look draws an instrument, when its contract says one: four parts that stand together in an app share one."""
    contract = ui / "lib" / "instruments" / f"{name}.json"
    return json.loads(contract.read_text("utf-8")).get("drawn_in", name) if contract.exists() else name


def made_of(ui: Path, name: str) -> list:
    """The modules of instruments/ that this one imports, each after its own, and then this one."""
    path = ui / "lib" / "instruments" / f"{name}.js"
    own = re.findall(r"^import (?:[^']* from )?'\./([\w-]+)\.js';", path.read_text("utf-8"), flags=re.M) if path.exists() else []
    return [*(m for n in own for m in made_of(ui, n)), name]


def read_played(front: Path, names: list) -> dict:
    """The instruments that a look draws. One that it does not draw stays away in that look. Its CSS has its name, or that of its part, when the look draws all layouts of the part in one file.
    An instrument that holds another one (the two spheres of sphere-swap) takes the drawing of that one: its CSS comes first, its script when there is no other, and its markup where the look says <div data-el="sphere"></div>."""
    own, sheets, line = front / "instruments", {}, lambda path: re.sub(r"\s*\n\s*", "", path.read_text("utf-8"))
    for n in names:
        sheets[n] = next((f for c in (n, parts_of(front.parents[1], n)[0], drawn_in(front.parents[1], n)) if (f := own / f"{c}.css").exists() and (own / f"{n}.html").exists()), None)
    held = {n: [c for c in dict.fromkeys(parts_of(front.parents[1], n)[1:]) if c != n and (own / f"{c}.css").exists()] for n in names if sheets[n]}
    def html(n):
        text = line(own / f"{n}.html")
        for c in held[n]:
            text = text.replace(f'<div data-el="{c}"></div>', line(own / f"{c}.html"))
        return text
    def js(n):
        return next((f.read_text("utf-8") for c in (n, *held[n]) if (f := own / f"{c}.js").exists()), "")
    return {n: {"html": html(n), "css": small("\n".join(for_document(f.read_text("utf-8"))[1] for f in [*(own / f"{c}.css" for c in held[n]), sheets[n]])), "js": js(n)} for n in held}


def keyed(css: str) -> str:
    """The rules of the base, sorted so that a browser finds them. Each ends in `:where(...)`, and WebKit has no key for that: it asked all 1,900 of each of the 3,500 elements, which took two thirds of the styles of the board.
    So a piece of the name of the last element stands outside, and one of the cell inside. The rule has the weight that it had, and the same elements."""
    marks = "|".join(re.escape(head) for head in ("[data-cell]" + board_base.CELLED, board_base.CELLED))

    def turned(m):
        cell, rule, depth, start = m[1], css[m.end():m.end() + 4000], 1, 0
        text = re.sub(r'"[^"]*"', lambda q: "x" * len(q[0]), rule)      # a bracket in a value is none
        for i, c in enumerate(text):
            depth += (c in "([") - (c in ")]")
            if depth == 0:
                break
            if depth == 1 and c in " >+~":
                start = i + 1
        flat = re.sub(r"\([^()]*(?:\([^()]*(?:\([^()]*(?:\([^()]*\)[^()]*)*\)[^()]*)*\)[^()]*)*\)", lambda q: "x" * len(q[0]), text[start:i])
        key = re.search(r"\[[^\]]*\]", flat)
        if not key:
            return m[0]
        cell = cell.removesuffix(board_base.CELLED)
        return f"{cell}[data-cell]:where(:has(> [data-place])) {rule[start + key.start():start + key.end()]}:where("

    return re.sub(rf"({marks}) :where\(", turned, css)


def serves(name: str, css: str) -> list:
    """The parts that a file of draw/ has a rule for: its own, and each one that a rule names which can match with the own one away. A rule that names no part is for all, and then there is no name."""
    def selectors(css):
        for head, body in board_base.rules(css):
            head = re.sub(r"/\*.*?\*/", "", head, flags=re.S).strip()
            if body is not None and head.startswith(("@media", "@container", "@supports")):
                yield from selectors(body)
            elif body is not None and not head.startswith("@"):
                yield from re.findall(r"(?:[^,()\[\]]|\[[^\]]*\]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))+", head)
    parts = {name}
    for one in selectors(css):
        outer = one
        while (less := re.sub(r"\([^()]*\)", "", outer)) != outer:  # what stands in :is(), :not() or :has() can be one of several, or away
            outer = less
        if f'[data-part="{name}"]' not in outer:
            named = re.findall(r'\[data-part="([\w-]+)"\]', one)
            if not named:
                return []
            parts.update(named)
    return sorted(parts)


def without(one: str) -> set | None:
    """The parts (and the tiles of the base) without which a selector matches nothing: one of them has to be there. None: it can match with none of them. Of :is(), :where() and :has() each choice has to ask for one;
    what stands in :not() asks for nothing. Of more than one that has to be there, the last is enough."""
    text, found, inner, deep, at = one, None, [], 0, 0
    for m in re.finditer(r"""\[data-(?:part|place)="([\w-]+)"\]|\[[^\]]*\]|"[^"]*"|[()]""", text):
        if m[0] == "(":
            at = m.end() if not deep else at
            head = re.search(r":(is|where|has)$", text[:m.start()]) if not deep else head
            deep += 1
        elif m[0] == ")":
            deep -= 1
            if not deep and head:
                inner.append(text[at:m.start()])
        elif m[1] and not deep:
            found = {m[1]}
    if found:
        return found
    for each in inner:
        asked = [without(o) for o in board_base.apiece(each)]
        if None not in asked and (found is None or len(set().union(*asked)) < len(found)):
            found = set().union(*asked)
    return found


def pieced(css: str) -> str:
    """CSS with a mark before each run of rules that the same parts need (PIECE). No rule moves, so each has the place and the weight that it had. A block (@media, @container) is one rule, for all that is in it.
    Keyframes go with the rule before them: in the frame of a change nothing moves."""
    def of(css):
        out = set()
        for head, body in board_base.rules(css):
            name = re.sub(r"/\*.*?\*/", "", head, flags=re.S).strip()
            if body is None:
                return None
            if name.startswith("@keyframes"):
                continue
            asked = [of(body)] if name.startswith(("@media", "@container", "@supports")) else [None] if name.startswith("@") else [without(o) for o in board_base.apiece(name)]
            if None in asked:
                return None
            out.update(*asked)
        return out
    out, last = "", False
    for head, body in board_base.rules(css):
        rule = head if body is None else f"{head}{{{body}}}"
        parts = of(rule)
        if parts != last and parts != set():
            out += f"/*part:{' '.join(sorted(parts or []))}*/"
            last = parts
        out += rule
    return out + css[len(PIECE.sub("", out)):]  # what stands after the last rule


def art_of(ui: Path) -> str:
    """The rules for the place for art, as a piece of the base."""
    path = ui / "lib" / "art.css"
    return f"/*part:*/{board_base.weighed(path.read_text('utf-8'), page=False)}" if path.exists() else ""


def less_art(ui: Path, css: str) -> str:
    """The base for a page that has these rules in its fixed sheet (Board.lib): in the sheet of a look they would be dressed and undressed with each change of look, and that was 9 % more work for styles."""
    art = keyed(art_of(ui))
    if css and art not in css:
        raise SystemExit("ui/gallery/board_build.py: the rules for the place for art are not where they were in the base")
    return css.replace(art, "", 1) if art else css


def based(front: Path, names=None) -> tuple[dict, str]:
    """({part: its markup}, the CSS) of the parts that the base draws in a look that has a theme.css: one markup for all looks, that of the library (ui/lib/draw/). names: those that are asked for."""
    if not (front / "theme.css").exists():
        return {}, ""
    ui = front.parents[1] if (front.parents[1] / "lib" / "draw").exists() else UI
    read = lambda name: (ui.parent / name).read_text("utf-8")      # an absolute name stays what it is: a look can stand outside
    there = board_base.based([f"{board_base.DRAW}/{f.name}" for f in (ui / "lib" / "draw").glob("*.css")])
    own = {f"{board_base.PATH}/{folder}/{f.name}" for folder in ("parts", "instruments") for f in (ui / "lib" / folder).glob("*.html")}
    bare = {p: read(board_base.bare_of(p, own)) for p in there}
    # the tiles of a form are parts too, in the states that an app has them in
    bare |= {n: html for n, html in tiles_of(ui).items() if {*re.findall(r'data-part="([\w-]+)"', html)} <= {*there}}
    parts = [p for p in bare if not any((front / folder / f"{p}.html").exists() for folder in ("markup", "instruments")) and (names is None or p in names)]
    if not parts:
        return {}, ""
    nested = [p for p in there if any(f'data-part="{p}"' in bare[q] for q in parts)]
    used, draw = sorted({*(p for p in parts if p in there), *nested}), lambda p: read(f"{board_base.DRAW}/{p}.css")
    # what base_of() of board_base.py puts together, with a mark before each piece
    drawn = [f"/*part:{' '.join(serves(p, draw(p)))}*/{board_base.weighed(draw(p), page=False)}" for p in ["names", *board_base.drawings(used)]]
    css = "".join([drawn[0], art_of(ui), *drawn[1:]])
    css += pieced(board_base.weighed(read(f"{front.resolve()}/theme.css"), theme=True, page=False) + board_base.weighed(board_each.places(ui if (ui / "gallery" / "board_places.css").exists() else UI), page=False))
    return {p: board_base.stamp(p, bare[p]) for p in parts}, keyed(css)


def played_by_base(front: Path, names: list, there: list) -> dict:
    """The instruments that the base draws in a look with a theme.css, as read_played() gives those by hand. The values and the rules of the theme are in the sheet of the look, so each brings its drawing alone.
    there: the parts whose drawing the sheet of the look has already."""
    drawn = based(front, list(names))[0]
    ui = front.parents[1] if (front.parents[1] / "lib" / "draw").exists() else UI
    has = lambda p: (ui / "lib" / "draw" / f"{p}.css").exists()
    def one(n):
        parts = [p for p in dict.fromkeys([*parts_of(ui if (ui / "lib" / "instruments" / f"{n}.html").exists() else UI, n), n]) if has(p) and p not in there]
        css = "".join(board_base.weighed((ui / "lib" / "draw" / f"{p}.css").read_text("utf-8"), page=False) for p in parts)
        return {"html": re.sub(r"\s*\n\s*", "", drawn[n]), "css": small(keyed(css)), "js": ""}
    return {n: one(n) for n in names if n in drawn}


def drawn_by(front: Path, names: list) -> tuple[dict, str]:
    """({part: its markup in this look}, the CSS of the base for them): drawn by hand, or by the base. For a page that has no board. The CSS of what is drawn by hand is in the sheets of the look."""
    new, css = based(front, names)
    by_hand = lambda n: next(f for folder in ("markup", "instruments") if (f := front / folder / f"{n}.html").exists())
    return {n: new[n] if n in new else re.sub(r"\s*\n\s*", "", by_hand(n).read_text("utf-8")) for n in names}, small(css)


def in_cell(part: str, html: str) -> str:
    """The dressed markup as it stands on a page with no board: what the base draws needs the cell round it, for its rules begin there."""
    return f'<div data-cell="{part}" style="display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr);height:100%">{html}</div>' if "data-place=" in html else html


def tiles_of(ui: Path) -> dict:
    """The tiles of the group "Form" that are no part of their own: board_form.html."""
    path = ui / "gallery" / "board_form.html"
    return dict(re.findall(r'<template data-tile="([\w-]+)">\n(.*?)\n</template>', path.read_text("utf-8"), re.S)) if path.exists() else {}


def read_front(front: Path) -> str:
    """The script of a look: front.js with the files of the folder that it imports. {start, draw}: ui/lib/README.md."""
    path = front / "front.js"
    if not path.exists():
        return ""
    files = [front / m for m in re.findall(r"^import [^\n]*from '\./([\w-]+\.js)';", path.read_text("utf-8"), flags=re.M)]
    return f"(() => {{\n{joined([*files, path])}\nreturn $front;\n}})()"


def read_look(front: Path, parts: list, check: bool = True, played: list = (), form: list = (), desk: list = ()) -> Look:
    tokens, app = tokens_css(front, check), tomllib.loads((front / "app.toml").read_text("utf-8"))
    faces, css = map(list, zip(*(for_document(f.read_text("utf-8")) for n in SHEETS if (f := front / n).exists())))
    if (more := front / DESK).exists() and desk:  # beside the parts of a form: a root that shows none of them does not get it
        own_faces, own = for_document(more.read_text("utf-8"))
        faces.append(own_faces)
        css[1:] = ["\n".join([*css[1:], own])]
    if (book := front / "instruments" / f"{BOOK}.css").exists() and any(played):  # a drawing can need a face of its own; it is of the document, as the others
        faces.append(for_document(book.read_text("utf-8"))[0])
    # a look that draws no tile of the group "Form" has no group; one that draws a tile draws all
    tiles = form if (front / "theme.css").exists() or any((front / "markup" / f"{n}.html").exists() for n in form) else []
    new, base = based(front, [*parts, *tiles, *desk])
    base = less_art(front.parents[1] if (front.parents[1] / "lib" / "draw").exists() else UI, base)
    markup = {p: re.sub(r"\s*\n\s*", "", (front / "markup" / f"{p}.html").read_text("utf-8")) for p in [*parts, *tiles, *(n for n in desk if (front / "markup" / f"{n}.html").exists())] if p not in new}
    markup |= new
    if base:
        css[1:] = ["\n".join([*css[1:], base])]
    styles, faces = with_stand_ins(f"\n{FORM_FROM}\n".join([small(tokens + css[0]), *map(small_pieces, css[1:])]), small("".join(faces)))
    return Look(front.name, app["name"], front, app, styles, faces, markup, three(tokens, json.loads((front / "roles.json").read_text("utf-8"))), front.parent.name == "concepts", {n: by[n] for by in [{**read_played(front, played), **played_by_base(front, played, [*parts, *tiles, *desk])}] for n in played if n in by}, read_front(front))


def read(ui: Path = UI, check: bool = True) -> Board:
    """Everything that the page is made of. check=False: a pinned copy, whose tokens.css is taken as it is, with no Node."""
    order = board_each.order(ui)
    looks = {}
    for folder, places in (("fronts", order["looks"]), ("concepts", order["concepts"])):  # the apps come first
        folders = {p.parent.name: p.parent for p in (ui / folder).glob("*/app.toml") if p.parent.name not in order.get("starters", [])}  # a starter is what a new look begins from: no switch has it
        if twice := set(folders) & set(looks):
            raise SystemExit(f"a look has one folder: {', '.join(sorted(twice))} is in ui/fronts/ and in ui/concepts/")
        for n in [n for n in places if n in folders] + sorted(set(folders) - set(places)):
            looks[n] = read_look(folders[n], order["parts"], check, order.get("instruments", []), order.get("form", {}), order.get("desk", {}))
    registered = re.findall(r"@property (--[\w-]+)", "".join(k.faces for k in looks.values()))
    if twice := {n for n in registered if registered.count(n) > 1}:
        raise SystemExit(f"@property is for the whole page: two front ends register {', '.join(sorted(twice))}")
    bare = {p: (ui / "lib" / "parts" / f"{p}.html").read_text("utf-8").strip() for p in order["parts"]}
    frame = small((ui / "gallery" / "frame.css").read_text("utf-8") + board_each.tiles(ui)) + "\n" + "".join(f'[data-item="{p}"]{{--item:{p}}}' for p in bare)
    if m := re.search(r'min="(\d+)" max="(\d+)" value="(\d+)"', bare.get("slider", "")):  # the library sets it on the part; before that, and with no script, it is here
        low, high, at = map(int, m.groups())
        frame += f':where([data-part="slider"]){{--at:{(at - low) / (high - low):g}}}'
    board = Board(ui, looks, bare, small("".join((ui / "lib" / f).read_text("utf-8") for f in ("art.css", "lib.css") if (ui / "lib" / f).exists())), frame)
    if board_each.each(ui) or (ui / "lib" / "undrawn.json").exists():
        board.undrawn = board_each.undrawn(ui)
        for n, k in looks.items():
            if silent := [p for p in order.get("desk", {}) if p not in k.markup and k.folder.parents[1] == ui and n in [*order["looks"], *order["concepts"]] and p not in board.undrawn.get(n, [])]:
                print(f"{n} does not draw {', '.join(silent)}, and ui/lib/undrawn.json does not say so", file=sys.stderr)
    if words := order.get("form", {}) | order.get("desk", {}):
        tiles = tiles_of(ui)
        # a tile with no template there is a part of the library, with a contract
        own = {n: ui / "lib" / "parts" / f"{n}.html" for n in words if n not in tiles}
        board.form = {n: {"bare": tiles.get(n) or own[n].read_text("utf-8").strip(), "word": word, "part": n in own, "desk": n in order.get("desk", {})} for n, word in words.items()}
        board.lib = small("\n".join([board.lib, *(f.read_text("utf-8") for n in [*own, *(["hang"] if order.get("desk") else [])] if (f := ui / "lib" / f"{n}.css").exists())]))
    if names := order.get("instruments"):
        lib = ui / "lib" / "instruments"
        board.played = {n: re.sub(r"\s*\n\s*", "", (lib / f"{n}.html").read_text("utf-8")).replace(FINGER, FINGER * HANDS) for n in names}
        board.played_css = small("\n".join(p.read_text("utf-8") for p in [lib / "instruments.css", lib / "finder.css", *(lib / f"{n}.css" for n in dict.fromkeys(m for name in names for m in (name, *parts_of(ui, name))))] if p.exists()))
    board.records = records(board)
    return board


def fewer(board: Board, desk: list) -> Board:
    """The same board with the tiles of these parts of a desktop app and no other of them. All the CSS and all the scripts stay, so what one part does to the page or to another part is still there.
    And each tile is as wide as there: two small ones that a tile left out stood between do not share a row of a phone, or a test here would look at a tile that the board does not have.
    The tests of the board itself open it: a tile costs time in each of them, and none of them looks at it (ui/tests/looks.ts)."""
    if lost := set(desk) - {n for n, f in board.form.items() if f["desk"]}:
        raise SystemExit(f"no such tile: {', '.join(sorted(lost))}")
    keep = lambda n: n not in board.form or not board.form[n]["desk"] or n in desk
    return replace(board, scripts=[*board.bare, *board.form], wide=alone(board), form={n: f for n, f in board.form.items() if keep(n)}, looks={n: replace(k, markup={p: html for p, html in k.markup.items() if keep(p)}) for n, k in board.looks.items()})


def records(board: Board) -> dict:
    """What the page says about itself: the sizes of the files now, and the swap test that ran last."""
    size = lambda paths: round(sum(p.stat().st_size for p in paths) / 1000, 1)
    lib = [p for p in (board.ui / "lib").glob("*") if p.suffix in (".js", ".css") and p.stem in ("core", "lib", *board.bare)]  # what the board shows, not the parts beside it
    kept, fresh = board.ui / "gallery" / "records.json", board.ui / "gallery" / "out" / "swap.json"
    swap = json.loads(fresh.read_text("utf-8")) if fresh.exists() else json.loads(kept.read_text("utf-8")).get("swap") if kept.exists() else None
    return {
        "looks": len(board.looks), "shown": len({*board.bare, *(p for n in board.played for p in parts_of(board.ui, n)), *(n for n, f in board.form.items() if f["part"])}), "parts": len(board.bare) + sum(f["part"] for f in board.form.values()), "libraries": 1,
        "library": {"lines": sum(len(p.read_text("utf-8").splitlines()) for p in lib), "kB": size(lib)},
        "fronts": {n: {"kB": size([*(f for n in (*SHEETS, DESK, "theme.css") if (f := k.folder / n).exists()), k.folder / "design" / "tokens.css", *(k.folder / "markup").glob("*.html")]),
                       "fonts_kB": size((k.folder / "fonts").glob("*.woff2"))} for n, k in board.looks.items() if (k.folder / "design" / "tokens.css").exists()},
        **({"swap": swap} if swap else {}),
    }


# ---- the pieces of a page ------------------------------------------------------------------------------------------------------------------

def captions(board: Board) -> str:
    """The name of each part. board.js makes it a button."""
    out = ""
    for part in board.bare:
        out += f'<h2 class="cap" slot="{part}">{part.capitalize()}' + (f"<noscript><b>{NEEDS}</b></noscript>" if part in ("sheet", "toast") else "") + "</h2>"
    return out


# a panel that is open from the start would play its entrance at the load (@starting-style): until the scripts have run and the page is there, nothing goes to its place. With no script it is a picture.
# It goes with the styles of a page that has board.js or board_parts.js, which end it: a page with a script of its own must do that itself
BEGIN = "<style data-begin>:host, *, *::before, *::after { transition: none !important; }</style>"


def grid(board: Board, look: Look, styles: str, tag: str = "main") -> str:
    """The grid dressed in one look, as a declarative shadow root: complete with no script. `styles`: the elements that hold or link
    the CSS; the one with the look has data-look="<name>"."""
    cells = "".join(f'<div data-item="{p}"><div data-cell="{p}">{board_still.dress(bare, look.markup[p])}</div><slot name="{p}"></slot></div>' for p, bare in board.bare.items())
    return f'<{tag} id="grid" data-mode="{look.mode}"><template shadowrootmode="open">{styles}<div data-grid>{cells}</div></template>{captions(board)}</{tag}>'


def form(board: Board, look: Look, styles: str) -> str:
    """The group "Form", after the parts: a normal field in each state, the other buttons, and the parts of a form. Complete with no script, as the grid. `styles` as in grid().
    With no look that draws it there is no group; in one that does not it is hidden."""
    tiles = {n: f for n, f in board.form.items() if not f["desk"]}  # the parts of a desktop app stand in groups() alone
    if not any(set(tiles) & set(k.markup) for k in board.looks.values()):
        return ""
    away = "" if set(tiles) <= set(look.markup) else " hidden"
    cells = "".join(f'<div data-item="{n}"><div data-cell="{n}">{board_still.dress(f["bare"], look.markup.get(n, ""))}</div><slot name="{n}"></slot></div>' for n, f in tiles.items())
    names = "".join(f'<h3 class="cap" slot="{n}">{escape(f["word"])}</h3>' for n, f in tiles.items())
    return (f'<section id="forms" aria-labelledby="forms-name"{away}><header><h2 id="forms-name">Form</h2></header><div id="form" data-mode="{look.mode}">'
            f'<template shadowrootmode="open">{styles}<div data-form>{cells}</div></template>{names}</div></section>')


def instruments(board: Board) -> str:
    """The group of the instruments, after the standard parts. board_instruments.js puts them in: with no script they do not play, and the group is not there.
    The sound is off until a person turns it on: one switch for the page."""
    if not board.played:
        return ""
    return ('<section id="instruments" aria-labelledby="instruments-name"><header><h2 id="instruments-name">Instruments</h2><button id="sound" type="button" aria-pressed="false">Sound</button></header>'
            f'<div id="played">{"".join(f"""<h3 class="played-cap" slot="{n}">{n.replace("-", " ").capitalize()}</h3>""" for n in board.played)}</div></section>')


def standing(board: Board) -> list:
    """[(group, its name, its tiles, its instruments)] in the order of lib/groups.json. In a group: the parts from A to Z, and the tiles of one part in the order of board.json."""
    names = json.loads((board.ui / "lib" / "groups.json").read_text("utf-8"))
    first = lambda html: re.search(r'data-part="([\w-]+)"', html)[1]
    group = lambda part: next(json.loads(f.read_text("utf-8"))["group"] for d in ("parts", "instruments") if (f := board.ui / "lib" / d / f"{part}.json").exists())
    of = {n: n if n in board.bare or board.form[n]["part"] else first(board.form[n]["bare"]) for n in (*board.bare, *board.form)} | {n: parts_of(board.ui, n)[0] for n in board.played}
    at = {n: group(part) for n, part in of.items()}
    some = lambda g, all_: sorted((n for n in all_ if at[n] == g), key=lambda n: of[n])  # sorted() keeps the order of equals
    return [(g, name, tiles, played) for g, name in names.items() if (tiles := some(g, [*board.bare, *board.form])) or some(g, board.played) for played in [some(g, board.played)]]


def alone(board: Board) -> set:
    """On a phone a small tile is half of a row: the last one of an odd number in a row has the whole of it."""
    if board.wide is not None:
        return board.wide
    wide = set()
    for _, _, tiles, _ in standing(board):
        run = []
        for n in [*tiles, None]:
            if n in board.bare:
                run.append(n)
            else:
                wide |= {run[-1]} if len(run) % 2 else set()
                run = []
    return wide


def jumps(board: Board, play: bool = True) -> str:
    """A way to each group of the page. play as in groups()."""
    return '<nav id="jumps" aria-label="Groups">' + "".join(f'<a href="#group-{g}"{"" if tiles else " data-board-play"}>{escape(name)}</a>' for g, name, tiles, _ in standing(board) if tiles or play) + "</nav>"


def sound() -> str:
    """The one sound of the page, in each place that has a switch for it."""
    return f'<button class="sound" type="button" aria-pressed="false">Sound</button>'


def groups(board: Board, look: Look, styles: str, tag: str = "main", play: bool = True) -> str:
    """All parts of the board, a section for each group: its tiles, dressed as in grid(), and then the parts that board_instruments.js puts in (.played). One shadow root holds the sections; the names stand in the page.
    play=False: a page with no script for those parts. A group with nothing else is not there then."""
    out, names, wide = "", "", alone(board)
    for g, name, tiles, played in standing(board):
        played = played if play else []
        if not tiles and not played:
            continue
        # the tile of a part that some look does not draw yet stays, and says so: the words stand in the page, as the names do
        hide, waits = ' style="display:none"', lambda n: n in board.form and board.form[n]["desk"]
        note = lambda n: f'<div data-board-undrawn{hide if n in look.markup else ""}><slot name="undrawn-{n}"></slot></div>' if waits(n) else ""
        cells = "".join(f'<div data-item="{n}"{" data-board-plain" if n in board.form else " data-board-wide" if n in wide else ""}{"" if n in look.markup or waits(n) else " style=" + chr(34) + "display:none" + chr(34)}>{note(n)}<div data-cell="{n}"{" data-board-waits" if waits(n) and n not in look.markup else ""}>'
                        f'{board_still.dress(board.bare[n] if n in board.bare else board.form[n]["bare"], look.markup.get(n, ""))}</div><slot name="{n}"></slot></div>' for n in tiles)
        out += f'<section data-board-group="{g}"{"" if tiles else " data-board-play"} ><div data-board-name><slot name="name-{g}"></slot></div>{f"<div data-board-tiles>{cells}</div>" if tiles else ""}{f"""<slot name="played-{g}"></slot>""" if played else ""}</section>'
        loud = any(SOUNDS & set(parts_of(board.ui, n)[:1]) for n in played)
        names += f'<div class="group" id="group-{g}" slot="name-{g}"{"" if tiles else " data-board-play"}><h2>{escape(name)}</h2>{sound() if loud else ""}</div>'
        for n in tiles:
            word = board.form[n]["word"] if n in board.form else n.capitalize()
            names += f'<p class="undrawn" slot="undrawn-{n}">Not drawn yet in this look.</p>' if waits(n) else ""
            names += f'<h3 class="cap" slot="{n}">{escape(word)}' + (f"<noscript><b>{NEEDS}</b></noscript>" if n in ("sheet", "toast") else "") + "</h3>"
        if played:
            names += f'<div class="played" slot="played-{g}">' + "".join(f'<h3 class="played-cap" slot="{n}">{n.replace("-", " ").capitalize()}</h3>' for n in played) + "</div>"
    return f'<{tag} id="grid" data-groups data-mode="{look.mode}"><template shadowrootmode="open">{styles}<div data-board>{out}</div></template>{names}</{tag}>'


def drawings(look: Look) -> str:
    """The scripts of a look, one for each instrument, as one classic script. board_instruments.js finds them at globalThis.switchboardLooks[look][instrument]."""
    own = ", ".join(f"{json.dumps(n)}: (() => {{\n{re.sub(r'^export ', '', p['js'], flags=re.M)}return look;\n}})()" for n, p in look.played.items() if p["js"])
    return f"(globalThis.switchboardLooks ??= {{}})[{json.dumps(look.name)}] = {{ {own} }};"


def front_script(look: Look) -> str:
    """The script of a look as a classic script. board.js finds it at globalThis.switchboardFronts[look]."""
    return f"(globalThis.switchboardFronts ??= {{}})[{json.dumps(look.name)}] = {look.front};"


def page_fronts(ui: Path) -> str:
    """For a page with its own frame (docs/plans/i1 to i6): the script of each look that has one, on each .host[data-look] of that look."""
    return "".join(f"{{ const front = {read_front(p.parent)}; for (const host of document.querySelectorAll('.host[data-look=\"{p.parent.name}\"]')) front.start(host.shadowRoot); }}\n" for p in sorted(ui.glob("*/*/front.js")))


def seed(board: Board) -> str:
    """The seed of the looks that throw by chance, with a new one and the way back. A page puts it where it has a place; board.js shows it while such a look is on. "" when no look has one."""
    if not any(k.front for k in board.looks.values()):
        return ""
    return ('<div id="seed" role="group" aria-label="Chance" hidden><button type="button" value="back" aria-label="Seed before"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6 4 11l5 5M4 11h10a5 5 0 0 1 0 10h-2"/></svg></button>'
            '<output aria-label="Seed"></output><button type="button" value="new">New seed</button></div>')


def drawn_as(look: Look) -> dict:
    """The markup and the CSS of the instruments of a look, for its data."""
    return {n: {"html": p["html"], "css": p["css"]} for n, p in look.played.items()}


def switches(board: Board, current: str = "", href=None) -> str:
    """The insides of #bar: one choice in two named groups. href(name): the page of a look; each switch is then a link, and board.js makes it a button."""
    def one(i, k):
        key = f'<kbd aria-hidden="true">{i}</kbd>' if i < 10 else ""  # a digit is one key
        inner = f'{key}<span class="word">{escape(k.word)}</span><span class="dots" data-of="{k.name}" aria-hidden="true"><i></i><i></i><i></i></span>'
        if href:
            return f'<a class="switch" href="{href(k.name)}" data-value="{k.name}"{" aria-current=" + chr(34) + "page" + chr(34) if k.name == current else ""}>{inner}</a>'
        return f'<button class="switch" type="button" data-el="item" value="{k.name}">{inner}</button>'
    each = [(k.invented, one(i, k)) for i, k in enumerate(board.looks.values(), 1)]
    apps = "".join(s for invented, s in each if not invented)
    groups = f'<div class="looks" role="group" aria-label="Apps">{apps}</div>' if apps else ""  # a copy can have the looks to take alone
    if any(k.invented for k in board.looks.values()):
        groups += f'<div class="looks" role="group" aria-label="{PLAYGROUND} systems"><span id="playground">{PLAYGROUND}<span> systems</span></span>{"".join(s for invented, s in each if invented)}</div>'
    return (f'<div id="themes"{"" if href else " data-part=" + chr(34) + "choice" + chr(34)} aria-label="Look">{groups}</div>'
            '<button id="mode" type="button" data-part="button" aria-pressed="false" aria-label="Dark"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/>'
            '<path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg></button><p id="said" role="status"></p>')


def dots(board: Board, dark: str = ':root[data-mode="dark"]') -> str:
    """The numbers of the switch bar, and the colours of the dots in both modes. On a phone the apps and the mode switch share two rows (--rows),
    and the concepts come under them, beside their name (--few in a row, --more: the rows of it)."""
    m = sum(k.invented for k in board.looks.values())
    n = len(board.looks) - m
    cols = 6 if m > 4 else min(5, max(3, (n + 2) // 2))  # with a fifth concept the mode switch stands beside the apps, so that three rows still hold all
    below = int(m > 0 and n % cols == 0)  # the apps fill their rows: the mode switch stands at the end of the row of the concepts
    few = cols - 1  # the concepts of one row: a name needs its width beside the name of the group
    return f":root{{--n:{n};--m:{m};--cols:{cols};--rows:{-(-(n + 1 - below) // cols)};--below:{below};--few:{few};--more:{-(-m // few)}}}\n" + "\n".join(
        "".join(f'{at}[data-of="{k.name}"] i:nth-child({i}){{background:{c}}}' for i, c in enumerate(k.dots[mode], 1)) for k in board.looks.values() for mode, at in (("light", ""), ("dark", dark + " ")))


def data(board: Board, inline: bool = False, under: dict | None = None) -> str:
    """The JSON for <script type="application/json" id="fronts">. inline: with the looks in it; the CSS of the first one is in the page already."""
    first = next(iter(board.looks))
    looks = {n: {"name": k.word, "new": k.app["new"], **({"invented": True} if k.invented else {}), **({"markup": k.markup, "under": (under or {}).get(n, ""), **({"instruments": drawn_as(k)} if k.played else {}), **({} if n == first else {"css": k.css})} if inline else {})} for n, k in board.looks.items()}
    return json.dumps({"lib": pieced(board.lib), "frame": board.frame, **({"played": {"css": pieced(board.played_css), "bare": board.played}} if board.played else {}), "fronts": looks}, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")


def inks_of(path: Path) -> list:
    """What an instrument takes of ui/lib/draw/: the scripts with which the base draws on its canvas. They come before it."""
    names = re.findall(r"^import [^\n]*'\.\./draw/([\w-]+)\.js';", path.read_text("utf-8"), flags=re.M) if path.parent.name == "instruments" else []
    return [path.parents[1] / "draw" / f"{n}.js" for n in dict.fromkeys((*(["ink"] if names else []), *names))]


def joined(paths: list) -> str:
    """Modules as one classic script: each file in a function of its own. After core.js comes what some of them share beside it (strokes.js, entry.js, hang.js, room.js, pick-list.js, said.js, calendar.js, letters.js, plural.js, scale.js, zoom.js, rich-text.js, message.js): no part, so no list names it. And long-press.js, a part that right-click.js takes its end of a hold from."""
    paths = list(dict.fromkeys(q for p in paths for q in (*inks_of(p), p)))
    out, texts = [], {p: p.read_text("utf-8") for p in paths}
    shared = [f for core in paths if core.name == "core.js" for n in ("strokes", "entry", "hang", "room", "pick-list", "said", "calendar", "long-press", "letters", "plural", "scale", "zoom", "rich-text", "message") if (f := core.with_name(f"{n}.js")) not in texts and any(re.search(rf"^import .*/{n}\.js';", t, flags=re.M) for t in (*texts.values(), *([core.with_name("message.js").read_text("utf-8")] if n == "said" and any("/message.js'" in t for t in texts.values()) else [])))]  # message.js takes said.js
    shared += [f for core in paths if core.name == "core.js" for f in beside_core(core, [*texts.values()], [*paths, *shared])]
    for path in [q for p in paths for q in ([p, *shared] if p.name == "core.js" else [p])]:
        code = path.read_text("utf-8")
        if path.name == "core.js" and any(p.name == "art.js" for p in paths):
            code = code.replace("import('./art.js')", "Promise.resolve($art)")
        if path.name == "ink.js":            # the board has no look with a draw.js of its own
            code = code.replace("import('../art.js')", "Promise.resolve($art)" if any(p.name == "art.js" for p in paths) else "Promise.resolve({ instruments: async () => ({}) })")
        code = re.sub(r"^import '[./]+(?:[\w-]+/)*[\w-]+\.js';\n", "", code, flags=re.M)
        code = re.sub(r"^import (\{[^}]*\}) from '[./]+(?:[\w-]+/)*([\w-]+)\.js';", lambda m: f"const {m[1].replace(' as ', ': ')} = ${m[2].replace('-', '_')};", code, flags=re.M)
        code = re.sub(r"^import \* as (\w+) from '[./]+(?:[\w-]+/)*([\w-]+)\.js';", lambda m: f"const {m[1]} = ${m[2].replace('-', '_')};", code, flags=re.M)
        names = re.findall(r"^export (?:const|let|function|async function) (\w+)", code, flags=re.M)
        code = re.sub(r"^export ", "", code, flags=re.M)
        if re.search(r"^\s*(?:import|export)\b", code, flags=re.M):
            raise SystemExit(f"{path.name}: an import or export that this build does not read")
        out.append(f"const ${path.stem.replace('-', '_')} = (() => {{\n{code}return {{ {', '.join(names)} }};\n}})();")
    return "\n".join(out)


def beside_core(core: Path, texts: list, known: list) -> list:
    """The files of the library that these import and that are no component: after `known`, whose order is written down, those of a new one. A file comes after what it takes. A component that another one takes is the matter of the page, which has its own order."""
    names, found = {k.stem for k in known}, []
    def take(text):
        for n in re.findall(r"^import .*'\./([\w-]+)\.js';", text, flags=re.M):
            if n not in names and n != "core" and (f := core.with_name(f"{n}.js")).exists() and not (core.parent / "parts" / f"{n}.json").exists():
                names.add(n)
                take(f.read_text("utf-8"))
                found.append(f)
    for text in texts:
        take(text)
    return found


def script(board: Board, own: tuple = ("board.js", "board_groups.js", "board_form.js", "board_sound.js", "board_data.js", "board_turns.js", "board_tasks.js", "board_reading.js", "board_book.js", "board_instruments.js", "board_compare.js"), art: bool = True) -> str:
    """The library and the board. art: with the file that makes the place for art in it. Without it core.js asks for art.js beside this script, when a look wants one."""
    lib = [*([f] if art and (f := board.ui / "lib" / "art.js").exists() else []), board.ui / "lib" / "core.js", *(f for p in board.scripts or [*board.bare, *board.form] if (f := board.ui / "lib" / f"{p}.js").exists())]
    if "board_instruments.js" in own:
        # an instrument can be another one with more in its markup: then it has no script of its own (the harmony pad is the touch pad with lanes)
        lib += [f for n in dict.fromkeys(("frames", *(m for name in board.played for part in (*parts_of(board.ui, name), name) for m in made_of(board.ui, part)))) if (f := board.ui / "lib" / "instruments" / f"{n}.js").exists()]
    return "'use strict';\n{\n" + joined([*lib, *(board.ui / "gallery" / f for f in own)]) + "\n}"


def still_script(board: Board) -> str:
    """The library alone, for a page of one look: its parts work, and there is no swap."""
    return script(board, ("board_parts.js",))


def foundations(look: Look) -> dict:
    return board_foundations.foundations(look.folder)


def under(board: Board, look: Look) -> str:
    """What the toolkit's own page has under the grid: the foundations of the look, and the records."""
    r = board.records
    rows = [("Library", f"{r['parts']} native parts, {r['library']['lines']} lines, {r['library']['kB']} kB")]
    if names := board.undrawn.get(look.name):
        rows.append(("Not drawn yet", ", ".join(f"the {n[2:]} size" if n == "*.dense" else n for n in names)))
    if own := r["fronts"].get(look.name):
        rows.append((look.word, f"{own['kB']} kB of styles and markup, {own['fonts_kB']} kB of fonts"))
    if swap := r.get("swap"):
        rows.append(("Swap", f"{swap['median']} ms median, {swap['worst']} ms worst, {swap['runs']} runs, CPU {swap['cpu']}x slower"))
    listed = "".join(f"<div><dt>{escape(a)}</dt><dd>{escape(b)}</dd></div>" for a, b in rows)
    return ((f"<p>{PUSHED}</p>" if look.invented else "") + f'<h2>Foundations <span>{escape(look.word)}</span></h2><div class="founds">{board_foundations.drawn(foundations(look))}</div>'
            f'<h2>Records</h2><dl class="records">{listed}</dl>')


# ---- the forms -------------------------------------------------------------------------------------------------------------------------------

def filled(board: Board, fill: dict) -> str:
    fill = {"looks": str(board.records["looks"]), "parts": str(board.records["shown"]), "libraries": str(board.records["libraries"]), **fill}
    return re.sub(r"\{(%s)\}" % "|".join(fill), lambda m: fill[m[1]], (board.ui / "gallery" / "board.template").read_text("utf-8"))


def page_css(board: Board) -> str:
    return small((board.ui / "gallery" / "page.css").read_text("utf-8") + board_each.compared(board.ui)) + "\n" + dots(board)


def one_file(board: Board) -> str:
    first, below = next(iter(board.looks.values())), {n: under(board, k) for n, k in board.looks.items()}
    styles = f'<style>{board.lib}\n{board.frame}</style><style data-look="{first.name}">{first.css}</style>'
    return filled(board, {
        "mode": first.mode, "title": "Systems switchboard", "back": "",
        "head": "<style>\n" + page_css(board) + "\n" + "\n".join(inside(k) for k in board.looks.values()) + "\n</style>",
        "bar": switches(board) + "<noscript>The switches need JavaScript.</noscript>",
        "jumps": jumps(board), "groups": groups(board, first, styles + BEGIN), "sound": sound(), "under": below[first.name], "seed": seed(board),
        "script": "".join(f"<script>\n{front_script(k)}\n</script>\n" for k in board.looks.values() if k.front) + "".join(f"<script>\n{drawings(k)}\n</script>\n" for k in board.looks.values() if k.played) + f'<script type="application/json" id="fronts">{data(board, True, below)}</script>\n<script>\n{script(board)}\n</script>',
    })


def write_files(board: Board, out: Path, below: dict | None = None) -> None:
    """The parts of a site, with no page of it.

        grid.css            the library's rules and the frame, for the shadow root
        board.js            the library and the board; it asks globalThis.switchboard for a look (files.js)
        files.js            that hook, for the files that are here
        parts.js            the library alone, for a page of one look
        <look>/look.css     for the shadow root      <look>/page.css, fonts/   its faces, for the document
        <look>/instruments.js   how it draws the instruments
        <look>/front.js     what CSS cannot draw of it, for a look that has one
        <look>/look.json    {markup, instruments, under}: under is `below[look]`, the HTML of the page's #under
        <look>/foundations.json
    """
    out.mkdir(parents=True, exist_ok=True)
    (out / "grid.css").write_text(f"{board.lib}\n{board.frame}\n", "utf-8")
    (out / "board.js").write_text(script(board) + "\n", "utf-8")
    (out / "parts.js").write_text(still_script(board) + "\n", "utf-8")
    shutil.copyfile(board.ui / "gallery" / "board_files.js", out / "files.js")
    for name, k in board.looks.items():
        folder = out / name
        (folder / "fonts").mkdir(parents=True, exist_ok=True)
        for font in sorted((k.folder / "fonts").glob("*")):
            shutil.copyfile(font, folder / "fonts" / font.name)
        (folder / "look.css").write_text(k.css + "\n", "utf-8")
        (folder / "page.css").write_text(k.faces + "\n", "utf-8")
        (folder / "look.json").write_text(json.dumps({"markup": k.markup, **({"instruments": drawn_as(k)} if k.played else {}), **({"front": True} if k.front else {}), "under": (below or {}).get(name, "")}, ensure_ascii=False, separators=(",", ":")), "utf-8")
        if k.front:
            (folder / "front.js").write_text(front_script(k) + "\n", "utf-8")
        if k.played:
            (folder / "instruments.js").write_text(drawings(k) + "\n", "utf-8")
        (folder / "foundations.json").write_text(json.dumps(foundations(k), ensure_ascii=False, separators=(",", ":")), "utf-8")


def write_site(board: Board, out: Path) -> None:
    """The parts, and the toolkit's own pages round them: the board, and one page for each look."""
    if out.exists():
        shutil.rmtree(out)
    below = {n: under(board, k) for n, k in board.looks.items()}
    write_files(board, out, below)
    (out / "page.css").write_text(page_css(board) + "\n", "utf-8")
    link = lambda href, more="": f'<link rel="stylesheet" href="{href}"{more}>'
    for name, k in [("", next(iter(board.looks.values()))), *board.looks.items()]:
        up, own = ("../", "") if name else ("", f"{k.name}/")
        styles = link(f"{up}grid.css") + link(f"{own}look.css", f' data-look="{k.name}"')
        (out / name / "index.html").write_text(filled(board, {
            "mode": k.mode, "title": f"{k.word} in the systems switchboard" if name else "Systems switchboard",
            "back": f'<a href="{up}?theme={name}">All looks</a>' if name else "",
            "head": link(f"{up}page.css") + link(f"{own}page.css"),
            "bar": switches(board, k.name if name else "", lambda n, up=up: f"{up}{n}/"),
            "jumps": jumps(board, not name), "groups": groups(board, k, styles + BEGIN, play=not name), "sound": "" if name else sound(), "under": below[k.name], "seed": "" if name else seed(board),
            "script": (f'<script src="front.js" defer></script>' if k.front else "") + f'<script src="{up}parts.js" defer></script>' if name else f'<script type="application/json" id="fronts">{data(board)}</script>\n<script src="files.js" defer></script>\n<script src="board.js" defer></script>',
        }), "utf-8")


def few(ui: Path) -> list:
    """The parts of a desktop app on the page with few tiles: one of each kind that the board treats in its own way."""
    return json.loads((ui / "gallery" / "board.json").read_text("utf-8")).get("few", [])


def write_fewer(board: Board, desk: list, out: Path) -> None:
    """Both forms with the tiles of these: <out>/switchboard.html and <out>/site."""
    less = fewer(board, desk)
    out.mkdir(parents=True, exist_ok=True)
    (out / "switchboard.html").write_text(one_file(less), "utf-8")
    write_site(less, out / "site")


def main() -> None:
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("--one-file", action="store_true")
    args.add_argument("--files", nargs="?", const=OUT / "site", type=Path, metavar="FOLDER")
    args.add_argument("--ui", type=Path, default=UI, help="another copy of ui/ (tests)")
    args.add_argument("--reached", metavar="PARTS", help="for the tests of a pull request: both forms in out/reached/, with the tiles of `few` in board.json and of these parts of a desktop app, and no other of them")
    a = args.parse_args()
    if a.reached is not None:
        board, out = read(a.ui.resolve()), a.ui / "gallery" / "out" / "reached"
        return write_fewer(board, [n for n, f in board.form.items() if f["desk"] and n in {*few(a.ui), *a.reached.split(",")}], out)
    if not a.one_file and not a.files:
        args.error("--one-file, --files, or both")
    board = read(a.ui.resolve())
    (a.ui / "gallery" / "records.json").write_text(json.dumps(board.records, indent=1) + "\n", "utf-8")
    if a.one_file:
        page = a.ui / "gallery" / "out" / "switchboard.html"
        page.parent.mkdir(exist_ok=True)
        page.write_text(one_file(board), "utf-8")
        print(f"{page}: {page.stat().st_size:,} bytes")
        write_fewer(board, few(a.ui), page.with_name("few"))
    if a.files:
        write_site(board, a.files)
        print(f"{a.files}: {sum(1 for p in a.files.rglob('*') if p.is_file())} files")


if __name__ == "__main__":
    main()
