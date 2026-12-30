"""One look as a folder, for the design tools: what is wrong in its files, its page of parts, and its CSS for an app.

A look is a front folder (ui/lib/README.md): components.css, markup/<part>.html, design/tokens.json, roles.json, app.toml, fonts/.
The page of parts is the switchboard of ui/gallery/, built by its own functions.
"""
from __future__ import annotations

import json
import re
import shutil
import sys
import tempfile
import tomllib
from html import escape
from html.parser import HTMLParser
from pathlib import Path

HERE = Path(__file__).resolve().parent
TOOLKIT = HERE.parent
UI = TOOLKIT / "ui"
for folder in (TOOLKIT / "tokens", UI / "gallery"):
    sys.path.insert(0, str(folder))

import board_build  # noqa: E402
import contrast  # noqa: E402
from extract import NS, base_of, flat, resolve, validate  # noqa: E402

CONTRACT = json.loads((HERE / "contract.json").read_text(encoding="utf-8"))
PARTS = sorted(json.loads((UI / "gallery/board.json").read_text(encoding="utf-8"))["parts"])  # those of the switchboard. The parts beside it (ui/lib/README.md) a product draws when it needs one. Those of a form (select, checkbox, table ...) are drawn when the look is chosen, in plain.css
FACE = re.compile(r"@font-face\s*\{([^{}]*)\}")
GENERIC = {"serif", "sans-serif", "monospace", "system-ui", "ui-serif", "ui-sans-serif", "ui-monospace", "ui-rounded", "cursive", "fantasy", "math"}
NAMES = set("""aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue
cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue
darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green
greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey
lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple
mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid
palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell
sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen""".split())
PAINT = ("style", "fill", "stroke", "color", "stop-color", "flood-color", "lighting-color", "bgcolor")
SAME_DRAWING = 7      # parts of twelve: of the looks that exist, no two have the same elements in more than four
COLOUR = re.compile(r"(?<!url\()(?<!&)#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(")


def bare(css: str) -> str:
    return re.sub(r"/\*.*?\*/", "", css, flags=re.S)


# ---------- the files ----------

def targets(base: str) -> list[dict]:
    other = "dark" if base == "light" else "light"
    return [{"set": base, "at": [], "selector": ":host"}, {"set": other, "at": [], "selector": f':host([data-mode="{other}"])'}]


def token_findings(front: Path) -> list[str]:
    """What is wrong in design/tokens.json and roles.json, before a page is drawn."""
    docs = {}
    for name in ("design/tokens.json", "roles.json"):
        try:
            docs[name] = json.loads((front / name).read_text(encoding="utf-8"))
        except FileNotFoundError:
            return [f"{name} is not there"]
        except (OSError, ValueError) as e:
            return [f"{name}: {e}"]
    doc, roles = docs.values()
    if out := [f"design/tokens.json: {e}" for e in validate(doc)]:
        return out
    if missing := [m for m in CONTRACT["modes"] if m not in doc["sets"]]:
        return [f"design/tokens.json: no '{m}' set" for m in missing]
    ext, base = doc.get("$extensions", {}).get(NS, {}), base_of(doc)
    if ext.get("targets") != targets(base):
        out.append(f"design/tokens.json: the targets of a look are {json.dumps(targets(base))}")
    tokens = {k.split(".", 1)[1]: resolve(flat(doc["sets"], base, base), t) for k, t in flat(doc["sets"], base, base).items()}
    if not isinstance(roles, dict):
        return out + ["roles.json: must be one object"]
    for role, what in CONTRACT["roles"].items():
        if role not in roles:
            out.append(f"roles.json: {role} is missing ({what})")
        elif not isinstance(roles[role], str) or (tokens.get(roles[role]) or {}).get("$type") != "color":
            out.append(f"roles.json: {role} is {json.dumps(roles[role])}, which is no colour in design/tokens.json")
    out += [f"roles.json: {r} is no role; the roles are {', '.join(CONTRACT['roles'])}" for r in roles if r not in CONTRACT["roles"]]
    if (roles.get("text"), roles.get("ground")) not in {(p["fg"], p["bg"]) for p in ext.get("pairs", []) if p.get("min", 4.5) >= CONTRACT["text_contrast"]}:
        out.append(f"design/tokens.json: the pair --{roles.get('text')} on --{roles.get('ground')} is not declared")
    if any(l.startswith("roles.json") for l in out):
        return out
    return out + [f"contrast: {line}" for line in contrast.check(doc)[0] if line.startswith("FAIL")]


def font_findings(front: Path, own: str) -> list[str]:
    """Each face is in the folder, has the name of the look before its own ("A/Inter": three looks stand in one page), and each first font of a token is there."""
    css, out, have = bare((front / "components.css").read_text(encoding="utf-8")), [], set()
    for body in FACE.findall(css):
        family = re.search(r"font-family:\s*[\"']?([^\"';]+)", body)
        have.add(name := family[1].strip() if family else "")
        if not name.startswith(f"{own}/"):
            out.append(f"components.css: the font-family \"{name}\" needs the name of the look before it: \"{own}/{name.rsplit('/', 1)[-1]}\"")
        out += [f"components.css: {f}: no such file" for f in re.findall(r"url\([\"']?([^\"')]+)", body) if not f.startswith("data:") and not (front / f).is_file()]
    doc = json.loads((front / "design/tokens.json").read_text(encoding="utf-8"))
    for mode in CONTRACT["modes"]:
        merged = flat(doc["sets"], mode, base_of(doc))
        for key, token in merged.items():
            end = resolve(merged, token)
            if end and end["$type"] == "fontFamily":
                first = end["$value"] if isinstance(end["$value"], str) else end["$value"][0]
                if first not in have | GENERIC:
                    out.append(f'design/tokens.json: --{key.split(".", 1)[1]}: no @font-face has the family "{first}", so another font would show')
    for name in re.findall(r"[\"'](%s/[^\"']+)[\"']" % re.escape(own), FACE.sub("", css)):
        if name not in have:
            out.append(f'components.css: no @font-face has the family "{name}", so another font would show')
    plain = lambda text: re.sub(r"[^a-z0-9]", "", text.lower())
    licences = [plain(p.stem) for p in (front / "fonts").glob("*.txt")]
    for name in sorted(have - {""}):
        if not any(plain(name.rsplit("/", 1)[-1]) in l for l in licences):
            out.append(f"fonts/ has no licence of {name.rsplit('/', 1)[-1]}: put it beside the font as OFL-{re.sub(r'[^A-Za-z0-9]', '', name.rsplit('/', 1)[-1])}.txt")
    return list(dict.fromkeys(out))


class Tags(HTMLParser):
    """The start tags of a markup file as a browser reads them: quotes, capitals and entities make no difference."""

    def __init__(self, text: str):
        super().__init__()
        self.tags, self.masks = [], 0      # (tag, attributes, inside a mask)
        self.feed(text)
        self.close()

    def handle_starttag(self, tag, attrs):
        self.masks += tag == "mask"
        self.tags.append((tag, {k: v or "" for k, v in attrs}, self.masks > 0))

    def handle_endtag(self, tag):
        self.masks -= tag == "mask"
        self.tags.append(("/" + tag, {}, False))


def markup_findings(front: Path, defined: set[str] | None = None) -> list[str]:
    """What front-check.mjs does not read: a colour in an attribute, a name that nothing defines, and a style on a place. `defined`: the custom properties of the look's CSS."""
    out = []
    for file in sorted((front / "markup").glob("*.html")):
        tags = Tags(file.read_text(encoding="utf-8")).tags
        own = {n for _, a, _ in tags for n in re.findall(r"(--[\w-]+)\s*:", a.get("style", ""))}
        for tag, attributes, in_mask in tags:
            if tag == "style":
                out.append(f"markup/{file.name}: <style>: every rule of the look is in components.css")
            if "data-el" in attributes and "style" in attributes:
                out.append(f"markup/{file.name}: data-el=\"{attributes['data-el']}\" has a style: only the classes of a place reach the live element")
            for name in PAINT:
                value = re.sub(r"url\([^)]*\)", "", attributes.get(name, ""))
                words = re.sub(r"(?:^|;)\s*[\w-]+\s*:", ";", value) if name == "style" else value      # "tan: 1px" is a name of a property, not a colour
                bad = COLOUR.search(words) or next((m for m in re.finditer(r"(?<![\w-])[a-z]+(?![\w(-])", words.lower()) if m[0] in NAMES), None)
                if bad and not in_mask:   # in a mask a colour is an amount of light
                    out.append(f"markup/{file.name}: {name}=\"{attributes[name][:40]}\": {bad[0]} is a colour that is not in design/tokens.json")
                for used in re.findall(r"var\(\s*(--[\w-]+)\s*\)", value) if defined is not None else []:
                    if used not in defined | own:
                        out.append(f"markup/{file.name}: {name}=\"{attributes[name][:40]}\": nothing defines {used}")
    return list(dict.fromkeys(out))


def same_drawing(a: Path, b: Path) -> list[str]:
    """The parts whose markup has the same elements in the same order in two looks: classes and attributes do not count, and neither do colours, sizes and faces."""
    bones = lambda file: [(t, x.get("data-el")) for t, x, _ in Tags(file.read_text(encoding="utf-8")).tags]
    return [p for p in PARTS if (a / "markup" / f"{p}.html").is_file() and (b / "markup" / f"{p}.html").is_file() and bones(a / "markup" / f"{p}.html") == bones(b / "markup" / f"{p}.html")]


# ---------- the page of parts ----------

def board_of(looks: dict[str, Path]) -> tuple[board_build.Board, dict[str, str], str, str]:
    """The switchboard with these looks and no other: the board, name -> HTML of its foundations, the script, the CSS of the page."""
    with tempfile.TemporaryDirectory() as tmp:
        ui = Path(tmp) / "ui"
        shutil.copytree(UI / "lib", ui / "lib")
        if (UI / "each").is_dir():  # what each component says of itself
            shutil.copytree(UI / "each", ui / "each")
        (ui / "gallery").mkdir()
        for name in ("board.json", "frame.css", "page.css", "board.js", "board_groups.js", "board_form.js", "board_form.html", "board_sound.js", "board_data.js", "board_turns.js", "board_tasks.js", "board_reading.js", "board_book.js", "board_instruments.js", "board_compare.js", "board_parts.js"):
            shutil.copy(UI / "gallery" / name, ui / "gallery" / name)
        shutil.copytree(TOOLKIT / "tokens", Path(tmp) / "tokens", ignore=shutil.ignore_patterns("node_modules", "__pycache__", "fixtures", "trial"))
        for name, folder in looks.items():
            shutil.copytree(folder, ui / "fronts" / name, ignore=shutil.ignore_patterns("node_modules", "app.css", "tokens.css"))
        board = board_build.read(ui)
        board.looks = {n: board.looks[n] for n in looks}
        under = {}
        for name, look in board.looks.items():
            look.word = name
            look.app = {**look.app, "new": {"modes": [], "parts": []}}   # in a new product all is new, so no tile says it
            look.faces = board_build.inside(look)
            under[name] = board_build.board_foundations.drawn(board_build.foundations(look))
        return board, under, board_build.script(board), board_build.page_css(board)


def page(looks: dict[str, Path], title: str, about: str = "", said: dict[str, dict] | None = None, gone: str = "") -> str:
    """One HTML file with every part of these looks, live, in both modes: no request, no other file. `said`: name -> {name, idea, roles, rules, never}."""
    board, founds, script, css = board_of(looks)
    first, said = next(iter(board.looks.values())), said or {}
    listed = lambda head, items: f"<h3>{head}</h3><ul>{''.join(f'<li>{escape(i)}</li>' for i in items)}</ul>" if items else ""
    under = {n: (f'<h2>{escape(n)} <span>{escape(said[n]["name"])}</span></h2><p class="idea">{escape(said[n]["idea"])}</p><div class="words">'
                 + "".join(f"<div>{part}</div>" for k, head in (("roles", "What each colour is for"), ("rules", "Always"), ("never", "Never")) if (part := listed(head, said[n].get(k, [])))) + "</div>" if n in said else "")
             + f'<h2>Foundations</h2><div class="founds">{founds[n]}</div>' for n in board.looks}
    names = {n: f"{said[n]['name']}. {said[n]['idea']}" if n in said else about for n in board.looks}
    fill = {
        "title": escape(title), "about": escape(about), "gone": gone, "mode": first.mode, "faces": "\n".join(k.faces for k in board.looks.values()), "css": css,
        "bar": board_build.switches(board) + "<noscript>The switches need JavaScript.</noscript>",
        "grid": board_build.grid(board, first, f'<style>{board.lib}\n{board.frame}</style><style data-look="{first.name}">{first.css}</style>'),
        "under": under[first.name], "names": json.dumps(names, ensure_ascii=False).replace("<", "\\u003c"),
        "data": board_build.data(board, True, under), "script": script,
    }
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "board.html").read_text(encoding="utf-8"))


# ---------- the look in an app ----------

def for_app(css: str) -> str:
    """The rules of a look for a page with no shadow root: `:host` is the root of the page, and data-mode stands on <html>."""
    out, at = [], 0
    for m in re.finditer(r"/\*.*?\*/|\"[^\"\n]*\"|'[^'\n]*'|:host(?![\w-])", css, flags=re.S):
        if m[0] != ":host" or m.start() < at:
            continue
        out.append(css[at:m.start()] + ":root")
        at = m.end()
        if css[at:at + 1] == "(":
            depth, end = 0, at
            while True:
                depth += {"(": 1, ")": -1}.get(css[end], 0)
                end += 1
                if not depth:
                    break
            inner = css[at + 1:end - 1]
            out.append(inner if re.fullmatch(r"\[[^\[\]]+\]", inner) else f":is({inner})")
            at = end
    return "".join(out) + css[at:]


def app_css(front: Path, tokens_css: str) -> str:
    return ("/* The look for the page of the app: design/tokens.json and components.css with :root for :host. Made by toolkit/design; do not edit. */\n"
            + for_app(tokens_css + (front / "components.css").read_text(encoding="utf-8")))


def app_toml(front: Path) -> dict:
    return tomllib.loads((front / "app.toml").read_text(encoding="utf-8"))
