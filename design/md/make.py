#!/usr/bin/env python3
"""One DESIGN.md for each look of the library, in the open format of https://github.com/google-labs-code/design.md (version alpha).

    python3 design/md/make.py            writes design/md/<look>/DESIGN.md for each look
    python3 design/md/make.py --check    writes nothing; exit 1 when a file is not what the look says now

Nobody edits these files. A value comes from design/tokens.json of the look, a pair of values from its components.css, a sentence from the look,
from the guides of the parts or from design/contract.json. The sentences that were written for these files alone are in NEW. Python 3.11, no package.
"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
sys.path.insert(1, str(HERE))
import front as looks  # noqa: E402
import styles  # noqa: E402
from board_foundations import BEZIER, FLUID, LENGTHS, reader  # noqa: E402  front.py puts ui/gallery on the path

UI = looks.UI
REPO = "https://github.com/apcanario/toolkit/tree/main"
SIZE = re.compile(r"^(t|fs|text|type)(-|\d)")
LINE = re.compile(r"(^|-)(line|rule|stroke|hair|border|thick|edge-width)($|-)")
COLOUR = re.compile(r"#[0-9a-fA-F]{3,8}|(?:rgba?|hsla?|oklch)\([^()]*\)")
DIMENSION = re.compile(r"-?\d*\.?\d+(px|rem|em)")
EASE = re.compile(r"linear|ease(-in|-out|-in-out)?|steps\([^()]*\)|cubic-bezier\([^()]*\)")
SHEETS = ("components.css", "plain.css", "extra.css", "reader.css", "desk.css")
DENSE = re.compile(r'(?:^|(?<=\}))\s*:host\(\[data-size="dense"\]\)[^{}]*\{[^{}]*\}')     # the second size of a control, for a mouse: this file says the first one
AS = {"accent": "primary", "ground": "surface", "text": "on-surface", "line": "outline"}   # our role: the name that the format recommends

# Written for these files, one short fact each. No text of a person: say so where they are shown.
NEW = {
    "made": "Made by `design/md/make.py` from the files of the look. Do not edit it here: change the look, then make it again.",
    "modes": "Each colour has a value by day (`light`) and one by night (`dark`), under the same name. The roles have a second name here, the one that the format recommends.",
    "own_name": "is a colour of the look itself here, and no second name of a role.",
    "contrast": "Contrast of the pairs that the look names:",
    "under": "too low, do not pair them there",
    "large": "Parts whose words have less than 4.5:1 on their ground. Only for large words, from 24 px, or 18.7 px bold:",
    "faces": "The font files and their licences are in the folder `fonts` of the look.",
    "drawn": "Set most often in the parts as",
    "no_sizes": "The look has no token for a size of type. The sizes above are drawn in its parts.",
    "fluid": "Sizes that grow with the window, which the tokens of this format cannot hold:",
    "layout": "A part takes the width of the place that your page gives it. The order of the parts on a page is yours.",
    "lengths": "Other lengths:",
    "no_spacing": "The look has no token for a space.",
    "shadows": "Shadows:",
    "no_shadow": "The look has no token for a shadow.",
    "no_field": "The corners of the look have more than one value, which this format cannot hold. They are under Shapes.",
    "corners": "Corners:",
    "no_corner": "The look has no token for a corner.",
    "curves": "Curves:",
    "voice": "A look has no words: they are the words of your product. These rules are the same in each look.",
    "parts": "Each part is native HTML with a small script that has no look. This look draws the parts below.",
    "yaml": "The tokens under `components` are only what the CSS of a part takes from a token at rest or when chosen. The rest is in the CSS. They name the colours of one mode; the other mode has the same names.",
    "others": "Tokens that this format has no place for:",
}


def key(name: str) -> str:
    """A name as a key of YAML. `on` and `off` are words of YAML 1.1, and 12 is a number."""
    return name if re.fullmatch(r"[A-Za-z_][\w-]*", name) and name.lower() not in ("on", "off", "yes", "no", "y", "n", "true", "false", "null") else json.dumps(name)


def yaml(value, depth: int = 0) -> str:
    out = ""
    for k, v in value.items():
        if isinstance(v, dict):
            out += f"{'  ' * depth}{key(k)}:\n{yaml(v, depth + 1)}"
        else:
            out += f"{'  ' * depth}{key(k)}: {json.dumps(v, ensure_ascii=False)}\n"
    return out


def listed(items) -> str:
    return "\n".join(f"- {i}" for i in items)


def sentences(front: Path) -> list[str]:
    """What the look says of itself in the first lines of components.css, without the sentences that say where its files come from."""
    css = (front / "components.css").read_text("utf-8")
    first = re.match(r"\s*/\*(.*?)\*/", css, re.S)
    text = re.sub(r"\s+", " ", first[1]).strip() if first else ""
    text = re.sub(rf"^{re.escape(front.name)}(: |, )", "", text)
    said = re.split(r"(?<=\.) (?=[A-Z])", text)
    ours = re.compile(r"docs/|design/|\.(?:py|js|css|html|md)\b|class names?|^From ")
    return [s[0].upper() + s[1:] for s in said if s and not ours.search(s)]


class Look:
    def __init__(self, front: Path):
        self.front, self.name = front, front.name
        self.app = looks.app_toml(front)
        self.roles = json.loads((front / "roles.json").read_text("utf-8"))
        doc = json.loads((front / "design/tokens.json").read_text("utf-8"))
        self.read = reader(UI)
        self.themes = self.read.themes(doc, self.roles["ground"], self.roles["text"])      # light first
        self.base = next(t for t in self.themes if t.set == self.read.base_of(doc))
        self.pairs = doc.get("$extensions", {}).get(self.read.NS, {}).get("pairs", [])
        self.css = {n: DENSE.sub("", looks.bare((front / n).read_text("utf-8"))) for n in SHEETS if (front / n).exists()}
        self.all_css = "\n".join(self.css.values())
        self.said = sentences(front)
        self.sort()

    def value(self, name: str, theme=None) -> str:
        theme = theme or self.base
        token = theme.named[name]
        text = self.read._spelled(self.read.resolve(theme.all, token) or token)
        for _ in range(4):                      # a string can name another token inside it
            text = re.sub(r"\{([\w.-]+)\}", lambda m: self.value(m[1].split(".", 1)[1], theme), text)
        return text.replace(f'"{self.name}/', '"')

    def kind(self, name: str) -> str:
        token = self.base.named[name]
        return (self.read.resolve(self.base.all, token) or token)["$type"]

    def used_for(self, name: str, *properties: str) -> bool:
        return bool(re.search(rf"(?:^|[;{{\s])(?:{'|'.join(properties)})(?:-[\w-]+)?\s*:[^;{{}}]*var\(--{re.escape(name)}\)", self.all_css))

    # ---- where each token goes ----
    def sort(self) -> None:
        self.names = list(self.base.named)
        self.colours = {t.set: {n: v for n in self.names if COLOUR.fullmatch(v := self.value(n, t))} for t in self.themes}
        painted = {n for c in self.colours.values() for n in c}
        rest = [n for n in self.names if n not in painted]
        lengths = {n: v for n in rest if DIMENSION.fullmatch(v := self.value(n))}
        self.faces = [n for n in rest if self.kind(n) == "fontFamily" or self.value(n).startswith('"')]
        self.weights = [n for n in rest if self.kind(n) == "fontWeight"]
        self.sizes = {n: v for n, v in lengths.items() if SIZE.search(n) and not self.read._BOX.search(n)}
        self.fluid = [n for n in rest if SIZE.search(n) and FLUID.fullmatch(self.value(n))]
        corner = self.read._RADIUS
        self.radii = {n: v for n, v in lengths.items() if corner.search(n)}
        self.corners = [n for n in rest if corner.search(n) and n not in self.radii and LENGTHS.fullmatch(self.value(n))]
        left = {n: v for n, v in lengths.items() if n not in self.sizes and n not in self.radii}
        self.spaces = {n: v for n, v in left.items() if n.startswith("space-") or not LINE.search(n) and (self.read._SPACE.search(n) or self.used_for(n, "gap", "padding", "margin", "inset"))}
        self.lengths = [n for n in left if n not in self.spaces]
        self.shadows = [n for n in rest if re.search(r"(^|-)(shadow|glow|lift)($|-)", n) and self.kind(n) in ("string", "shadow") and not self.value(n).endswith("%")]
        self.times = [n for n in rest if self.kind(n) == "duration" or re.match(r"[\d.]+m?s ", self.value(n))]
        self.curves = [n for n in rest if n not in self.times and (BEZIER.fullmatch(self.value(n)) or re.match(r"(steps|linear)\(", self.value(n)))]
        always = {n for n in painted if all(n in c for c in self.colours.values())}    # one that is a gradient by night is told in the text too
        known = {*always, *self.faces, *self.weights, *lengths, *self.fluid, *self.corners, *self.shadows, *self.times, *self.curves}
        self.others = [n for n in self.names if n not in known]

    def shown(self, name: str) -> str:
        """`name` and its value; both values when day and night differ."""
        both = list(dict.fromkeys(self.value(name, t) for t in self.themes))
        return f"`{name}`: " + (f"`{both[0]}`" if len(both) == 1 else ", ".join(f"`{self.value(name, t)}` ({t.set})" for t in self.themes))

    # ---- the YAML ----
    def colors(self) -> dict:
        out = {}
        for t in self.themes:
            own = self.colours[t.set]
            roles = {there: f"{{colors.{t.set}.{self.roles[ours]}}}" for ours, there in AS.items() if self.roles[ours] in own and there not in self.names}
            out[t.set] = roles | own
        return out

    def fonts(self) -> list[tuple[str, str, str, str]]:
        """(weight, size, line height, face) of each `font:` in the parts, with the names of tokens where the look has them."""
        form = re.compile(r"(?<![\w-])font\s*:\s*(?:italic )?(?:(var\(--[\w-]+\)|\d+) )?(var\(--[\w-]+\)|[\d.]+px)(?:/(var\(--[\w-]+\)|[\d.]+(?:px)?))? var\(--([\w-]+)\)")
        return [tuple(re.sub(r"var\(--([\w-]+)\)", r"\1", part) for part in m) for m in form.findall(self.all_css) if m[3] in self.faces]

    def typography(self) -> dict:
        out, fonts = {}, self.fonts()
        for size, value in self.sizes.items():
            used = Counter(f[3] for f in fonts if f[1] == size)
            face = used.most_common(1)[0][0] if used else self.faces[0] if len(self.faces) == 1 else None
            weight = Counter(f[0] for f in fonts if f[1] == size and f[3] == face and f[0] in self.weights).most_common(1)
            out[size] = {**({"fontFamily": self.value(face)} if face else {}), "fontSize": value, **({"fontWeight": int(self.value(weight[0][0]))} if weight else {})}
        for face in self.faces:                 # a face with no size of its own still has its place
            if not any(level.get("fontFamily") == self.value(face) for level in out.values()):
                out[face] = {"fontFamily": self.value(face), **({"fontWeight": int(self.value(self.weights[0]))} if len(self.weights) == 1 else {})}
        return out

    def motion(self) -> dict:
        out = {}
        for name in self.times:
            value = self.value(name)
            time, _, curve = value.partition(" ")
            if not curve:
                after = Counter(re.findall(rf"var\(--{re.escape(name)}\) (?:var\(--([\w-]+)\)|((?:cubic-bezier|steps)\([^()]*\)|(?:ease[\w-]*|linear)\b))", self.all_css)).most_common(1)
                token, word = after[0][0] if after else ("", "")
                curve = self.value(token) if token in self.curves else word
            ms = float(re.match(r"[\d.]+", time)[0]) * (1 if time.endswith("ms") else 1000)
            out[name] = {"duration": f"{ms:g}ms", **({"timingFunction": curve} if EASE.fullmatch(curve) and not curve.startswith("linear(") else {})}
        return out

    def based(self, part: str) -> str:
        """The drawing of a part that the base draws in this look (ui/lib/draw/), with the token of the look in the place of each name `--a-...`."""
        read = lambda path: looks.bare(path.read_text("utf-8"))
        theme, names = read(self.front / "theme.css"), {}
        for sheet in (read(UI / "lib/draw/names.css"), theme):
            for body in re.findall(r"(?m)^:root \{([^}]*)\}", sheet):
                names |= dict(re.findall(r"(--a-[\w-]+):\s*([^;]+);", body))
        text = read(UI / "lib/draw" / f"{part}.css") + theme
        one = lambda m: names.get(m[1], m[0])
        # a name whose value is `initial` says nothing, and then what stands beside it counts: var(--a-corner-main, var(--a-corner-control))
        other = lambda m: m[2] if names.get(m[1], "initial") == "initial" else names[m[1]]
        while (more := re.sub(r"var\((--a-[\w-]+), ((?:[^()]|\([^()]*\))*)\)", other, re.sub(r"var\((--a-[\w-]+)\)", one, text))) != text:
            text = more
        return text

    def components(self) -> dict:
        """What the CSS gives the elements of each part, when it is the value of a token and nothing else."""
        out, mode = {}, self.base.set
        drawn = styles.rules(self.css["components.css"])
        colour = lambda n: f"{{colors.{mode}.{n}}}" if n in self.colours[mode] else None
        length = lambda n: f"{{spacing.{n}}}" if n in self.spaces else self.value(n) if n in self.lengths else None
        takes = {"backgroundColor": ("background-color", colour), "textColor": ("color", colour), "rounded": ("border-radius", lambda n: f"{{rounded.{n}}}" if n in self.radii else None),
                 "padding": ("padding", length), "height": ("min-height", length), "typography": ("font-size", lambda n: f"{{typography.{n}}}" if n in self.sizes else None)}
        for part in looks.PARTS:
            own = self.front / "markup" / f"{part}.html"
            tree = styles.tree((own if own.exists() else UI / "lib/parts" / f"{part}.html").read_text("utf-8"))
            sheet = drawn if own.exists() else styles.rules(self.based(part))
            chosen = styles.chosen(json.loads((UI / "lib/parts" / f"{part}.json").read_text("utf-8")))
            first = {}
            for node in tree:
                first.setdefault(node.attrs.get("data-el"), node)
            for el, node in first.items():
                if not el:
                    continue
                name, rest = part if el == part else f"{part}-{el}", None
                for suffix, state in (("", {}), *((f"-{c}", a) for of, c, a in chosen if of == el)):
                    found = styles.computed(sheet, node, state)
                    got = {there: made for there, (prop, make) in takes.items() if (token := found.get(prop)) in self.names and (made := make(token))}
                    if got and got != rest:
                        out[name + suffix] = got
                    rest = got if rest is None else rest
        return out

    # ---- the text ----
    def quotes(self, words: str) -> str:
        """The sentences of the look about this; nothing when it has none."""
        return " ".join(s for s in self.said if re.search(rf"\b(?:{words})", s, re.I))

    def ratio(self, fg: str, bg: str, theme) -> float:
        (front, thin), (back, clear) = theme.colour(fg), theme.colour(bg)
        ground = self.read.over(back, clear, theme.ground) if theme.ground else back
        return int(self.read.ratio(self.read.over(front, thin, ground), ground) * 100) / 100

    def contrast(self) -> list[str]:
        out = []
        for p in self.pairs:
            least, said = p.get("min", 4.5), []
            for t in self.themes:
                r = self.ratio(p["fg"], p["bg"], t)
                said.append(f"{r:g}:1 ({t.set}{'' if r >= least else ', ' + NEW['under']})")
            out.append(f"`{p['fg']}` on `{p['bg']}`: {', '.join(said)}" + (f"; {least:g}:1 is enough" if "min" in p else ""))
        return out

    def low(self, components: dict) -> list[str]:
        out = []
        for name, has in components.items():
            if {"textColor", "backgroundColor"} <= set(has):
                fg, bg = (has[k].strip("{}").split(".", 2)[2] for k in ("textColor", "backgroundColor"))
                out += [f"`{name}`: `{fg}` on `{bg}`, {r:g}:1 ({t.set})" for t in self.themes if t.colour(fg) and t.colour(bg) and (r := self.ratio(fg, bg, t)) < 4.5]
        return out

    def text(self) -> str:
        tokens = {"colors": self.colors(), "typography": self.typography(), "rounded": self.radii, "spacing": self.spaces, "motion": self.motion(), "components": self.components()}
        gone = {"rounded": NEW["no_field"] if self.corners else NEW["no_corner"], "spacing": NEW["no_spacing"]}
        omitted = [f"  - section: {k}\n    reason: {json.dumps(gone[k])}\n" for k, v in tokens.items() if not v and k in gone]
        head = yaml({"version": "alpha", "name": self.name, "description": self.app["line"]})
        head += ("omitted:\n" + "".join(omitted) if omitted else "") + yaml({k: v for k, v in tokens.items() if v})
        where = "concepts" if self.front.parent.name == "concepts" else "fronts"
        folder = f"{REPO}/ui/{where}/{self.name}"
        blocks = lambda *parts: "\n\n".join(p for p in parts if p)
        fact = lambda title, names: f"{title}\n\n{listed(map(self.shown, names))}" if names else ""

        roles = [f"**{there}** is `{self.roles[ours]}`, the {ours}: {looks.CONTRACT['roles'][ours]}." if there not in self.names else
                 f"`{self.roles[ours]}` is the {ours}: {looks.CONTRACT['roles'][ours]}. `{there}` {NEW['own_name']}" for ours, there in AS.items()]
        faces, fonts = [], self.fonts()
        for face in self.faces:
            top = Counter(" ".join(filter(None, (w, s + (f"/{h}" if h else "")))) for w, s, h, f in fonts if f == face).most_common(3)
            faces.append(f"`{face}`: {self.value(face)}." + (f" {NEW['drawn']} {', '.join(f'`{t}`' for t, _ in top)}." if top else ""))
        low = self.low(tokens["components"])
        rules = [s for s in self.said if re.search(r"^(?:No|There are no) |, no |\bnever\b|\bhas no ", s)]
        why = [f"{w[0].upper()}{w[1:]}." for w in self.app.get("same_on_purpose", {}).values()]
        guides = {g["part"]: g for f in sorted((UI / "lib").glob("*/*.guide.json")) if (g := json.loads(f.read_text("utf-8")))}
        drawn = {kind: [n for n in guides if (self.front / kind / f"{n}.html").exists()] for kind in ("markup", "instruments")}
        based = {f.stem for f in (UI / "lib" / "draw").glob("*.css")} if (self.front / "theme.css").exists() else set()      # drawn by the base, with one markup for all looks
        drawn["markup"] = [n for n in guides if n in drawn["markup"] or n in based]
        said = lambda names: listed(f"**{n}**: {guides[n]['is']}" for n in names)

        sections = {
            "Overview": blocks(self.app["line"], " ".join(self.said), f"The look: {folder}" + (f"\nThe app that it comes from: {self.app['live']}" if self.app.get("live") else ""), NEW["made"]),
            "Colors": blocks(listed(roles), NEW["modes"], f"{NEW['contrast']}\n\n{listed(self.contrast())}" if self.pairs else "", f"{NEW['large']}\n\n{listed(low)}" if low else ""),
            "Typography": blocks(listed(faces), NEW["no_sizes"] if not self.sizes and not self.fluid else "", fact(NEW["fluid"], self.fluid), fact("Weights:", self.weights), NEW["faces"]),
            "Layout": blocks(NEW["layout"], "" if self.spaces else NEW["no_spacing"], fact(NEW["lengths"], self.lengths)),
            "Elevation & Depth": blocks(self.quotes(r"shadow|depth|relief|raised|sunk|far is|is far|glow"), fact(NEW["shadows"], self.shadows) or NEW["no_shadow"]),
            "Shapes": blocks(self.quotes(r"corner|radius|square|round\b|circle|rings?\b|arcs?\b|hairline"), fact(NEW["corners"], [*self.radii, *self.corners]) or NEW["no_corner"]),
            "Motion & Micro-interaction": blocks(self.quotes(r"motion|moves?\b|A press|spring|slow\b|beat\b"), fact(NEW["curves"], self.curves), "With `prefers-reduced-motion` no motion other than opacity."),
            "Voice & Content Strategy": blocks(NEW["voice"], listed(f"**{p}**: {'; '.join(guides[p]['words'])}." for p in (*looks.PARTS, "alert", "danger", "select") if guides[p].get("words"))),
            "Components": blocks(NEW["parts"], NEW["yaml"], f"### Standard parts\n\nMarkup: {folder}/markup\n\n{said(drawn['markup'])}", f"### Instruments\n\nMarkup: {folder}/instruments\n\n{said(drawn['instruments'])}",
                                 f"### Other tokens\n\n{NEW['others']}\n\n{listed(map(self.shown, self.others))}" if self.others else ""),
            "Do's and Don'ts": blocks("Each part of the look has:", listed(RULES), f"The look says of itself:\n\n{listed([*rules, *why])}" if rules or why else "", "Don't use a colour that is not a token."),
        }
        return f"---\n{head}---\n\n# {self.name}\n\n" + "\n\n".join(f"## {title}\n\n{text}" for title, text in sections.items()) + "\n"


def common_rules() -> list[str]:
    """What the contracts of the twelve parts ask of each look, when at least half of them ask it."""
    asked = Counter(r for p in looks.PARTS for r in json.loads((UI / "lib/parts" / f"{p}.json").read_text("utf-8")).get("front_draws", []))
    return [r for r, n in asked.items() if n >= len(looks.PARTS) / 2]


RULES = common_rules()


def fronts() -> list[Path]:
    board = json.loads((UI / "gallery/board.json").read_text("utf-8"))
    named = [*(UI / "fronts" / n for n in board["looks"]), *(UI / "concepts" / n for n in board["concepts"])]
    there = sorted(f.parent for kind in ("fronts", "concepts") for f in (UI / kind).glob("*/roles.json") if f.parent.name not in board["starters"])
    return [*named, *(f for f in there if f not in named)]      # one that the board does not name yet too


def main(argv: list[str]) -> int:
    if argv not in ([], ["--check"]):
        print(__doc__)
        return 2
    old = []
    for front in fronts():
        file, text = HERE / front.name / "DESIGN.md", Look(front).text()
        if file.exists() and file.read_text("utf-8") == text:
            continue
        old.append(front.name)
        if not argv:
            file.parent.mkdir(exist_ok=True)
            file.write_text(text, "utf-8")
    old += [f"{f.parent.name} (no such look)" for f in HERE.glob("*/DESIGN.md") if f.parent.name not in {x.name for x in fronts()}]
    print(f"design.md: {'not up to date' if argv else 'written'}: {', '.join(old)}" if old else "design.md: up to date")
    if argv and old:
        print("design.md: run python3 design/md/make.py and commit")
    return int(bool(argv and old))


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
