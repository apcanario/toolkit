"""The base for a board: the CSS of the parts that have one markup for all looks (ui/lib/draw/), with the weight of its rules. The same code is in ui/take.py, for that file must stand alone, and a site that takes
the board can be without it. Change it there and here: ui/test_base.py holds the two equal."""
import re

from board_still import Tree

PATH = "ui/lib"


def rules(css: str):
    """(what stands before the brace, what is in it) of each rule; None in it for a statement with no braces."""
    start = depth = brace = 0
    for m in re.finditer(r"""/\*.*?\*/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^"')][^)]*\)|[{};]""", css, re.S):
        if m[0] == "{":
            depth += 1
            brace = m.start() if depth == 1 else brace
        elif m[0] == "}":
            depth -= 1
            if not depth:
                yield css[start:brace], css[brace + 1:m.start()]
                start = m.end()
        elif m[0] == ";" and not depth:
            yield css[start:m.end()], None
            start = m.end()


# ---- the base: one markup for each part, a default drawing made of names (ui/lib/draw/), and a look that is one file: theme.css, or values.css ----

DRAW = f"{PATH}/draw"
# a part of an old page stands in a [data-cell], and no rule of the base reaches into one. The board marks the cell of a part that the base draws with [data-place]
# the one <p data-place> that a script of the library writes ("1 of 4" in the large view of a picture dictionary) is no such mark, or a rule of the base would reach into old markup
APART = ":where(:not([data-cell] *), [data-place] *, [data-place]:not([data-el='about'] > p))"
# in a shadow root: the cell of a part of the base. Not its place alone, for a box that opens stands beside the place
CELLED = "[data-cell]:has(> [data-place])"
BARE = ":where(:not([class]))"      # for a page whose old markup stands in no cell (template/): it has a class on each element, and the one markup has none. So there an element of a new part gets no class of the app: that goes on a box round it

# these stand in other parts, so their drawing comes first; and message-to-close draws the strip of app-message too
INNER = ["button", "field", "menu", "message-to-close", "nothing-here", "popover", "progress", "tag", "toolbar", "waiting", "work-table"]


# these ask for something as a field does, and have its rows: the drawing of the field comes with them
ASKS = {"select", "search", "combobox", "multiselect"}
# the base draws these in some looks, and the other looks draw them by hand. A row of AR-22 that moves some of them adds them here
SHARED = {"field", "select", "search", "checkbox", "radio",
          "contents", "continue", "copy", "drawer", "edit-list", "fit", "grouped-list", "hidden-controls", "link", "long-press", "questions", "reader", "slider-ticks", "table", "theme", "tick-row", "wide", "bands", "breath-ring", "halo",
          "alert", "button", "choice", "danger", "disclosure", "gallery", "row", "sheet", "switch", "tabs", "tiles", "toast",
          "cited-answer", "dial", "facets", "fader", "film", "filter-rail", "find-all", "glossary", "ladder", "language", "line-in-place", "number-drag", "picked-card", "picture-dictionary", "queued-switch", "role-rows", "step-grid", "task-cards", "thread", "trail-reader", "work-steps",
          "bloom", "card", "handpan", "harmony-pad", "pager", "radar", "scenes", "slider", "sphere", "sphere-swap", "strip", "touch-pad"}


def based(there) -> list[str]:
    """The parts that the base draws, in a look that has a theme.css or a values.css."""
    return sorted(n[len(DRAW) + 1:-4] for n in there if re.fullmatch(rf"{DRAW}/[\w-]+\.css", n) and n != f"{DRAW}/names.css")


def bare_of(part: str, there) -> str:
    """The file with the one markup of a part that the base draws: a standard part, or an instrument."""
    return next((f for f in (f"{PATH}/parts/{part}.html", f"{PATH}/instruments/{part}.html") if f in there), f"{PATH}/parts/{part}.html")


def stamp(part: str, bare: str) -> str:
    """The markup of a part that the base draws, as a look has one: a place, and in it each element that stands at the top of the markup. dress() puts the live ones there, with all that is in them.
    A part of SHARED has a place for each element in it, for a look that draws it by hand has boxes of its own round them: else such a box would go with what is in it."""
    deep = part in SHARED or set(re.findall(r'data-part="([\w-]+)"', bare)) <= SHARED
    # a drawer and what lies behind it stand after the place, or the place would cut them. A sheet and a note stand there too: when the look changes, what is open is not moved, or it would close
    over_page = lambda n: n[1].get("data-part") in ("drawer", "sheet", "toast") or "data-scrim" in n[1]
    place = lambda n: f'<i data-el="{n[1]["data-el"]}">' + ("".join(place(c) for c in n[2] if not isinstance(c, str) and "data-el" in c[1]) if deep else "") + "</i>"
    top = [n for n in Tree(bare).top[2] if not isinstance(n, str)]
    return f'<div data-place="{part}">' + "".join(place(n) for n in top if not over_page(n)) + "</div>" + "".join(place(n) for n in top if over_page(n))


def apiece(names: str) -> list[str]:
    """The selectors of a list, cut at the commas that stand in no bracket, as deep as they may go. A pattern that knew three brackets lost the head of a selector with four, and what was for `:active` was there at rest."""
    out, deep = [""], 0
    for part in re.findall(r"""\[[^\]]*\]|"[^"]*"|.""", names, re.S):
        deep += (part == "(") - (part == ")")
        if part == "," and not deep:
            out.append("")
        else:
            out[-1] += part
    return out


def weighed(css: str, theme: bool = False, page: bool = True, apart: str = APART) -> str:
    """One weight for each rule of the base, and one more for each of a look: so the later line wins in each of the two, a look wins over the base, and no `* { padding: 0 }` or `button { ... }` of a page wins over them.
    page=False: for a shadow root, as the board and the front check have it."""
    before = (":root" * (3 if theme else 2) if page else ("[data-cell]" if theme else "") + CELLED) + " "      # two, for `button:focus-visible { ... }` of a page weighs more than one
    out = ""
    for head, body in rules(css):
        name = re.sub(r"/\*.*?\*/", "", head, flags=re.S).strip()
        if body is None or name.startswith(("@font-face", "@property", "@keyframes")):
            out += name + ("" if body is None else f" {{{body}}}") + "\n"
        elif name.startswith("@"):
            out += f"{name} {{\n{weighed(body, theme, page, apart)}}}\n"
        elif name == ":root":            # the names: on each box that picks a mode or a size again, for a name is worked out where it is written. In a shadow root on the place of a part and not on the host: there each element of the board had them, and a change of look cost half as much again in styles
            out += f"{':where(:root, [data-mode], [data-size])' if page else CELLED} {{{body}}}\n"
        elif re.fullmatch(r"(?:(?:^|, )(?::root|\[data-(?:mode|size)(?:=\"\w+\")?\]))+", name):
            out += (f":where({name})" if page else ", ".join(CELLED if n == ":root" else f":host({n}) {CELLED}" for n in name.split(", "))) + f" {{{body}}}\n"
        else:
            each = []
            for one in apiece(name):
                sel, tail = re.fullmatch(r"(.*?)(::[\w-]+(?:\([\w-]+\))?)?", one.strip(), re.S).groups()
                each.append(f"{before}:where({sel}){apart if page else ''}{tail or ''}")
            out += f"{', '.join(each)} {{{body}}}\n"
    return out


def drawings(parts) -> list[str]:
    """The files of draw/ for these parts, in their order. What stands in other parts comes first, so the part round it has the last word."""
    return sorted({*parts, *(["field"] if ASKS & {*parts} else []), *(["message-to-close"] if "app-message" in parts else [])}, key=lambda p: (INNER.index(p) if p in INNER else len(INNER), p))


def over(home: str, there) -> str | None:
    """The file of a look over the base: theme.css, or values.css of a look that gives names alone. The board and the front check know the first one only."""
    return next((f for f in ("theme.css", "values.css") if f"{home}/{f}" in there), None)


def base_of(home: str, parts: list[str], read, page: bool = True, apart: str = APART, sheet: str = "theme.css") -> str:
    """The base for these parts in one look, as CSS. read(name): the text of a file of the toolkit. The tokens of the look are not in it."""
    return "".join(weighed(read(p), page=page, apart=apart) for p in [f"{DRAW}/names.css", f"{PATH}/art.css", *(f"{DRAW}/{p}.css" for p in drawings(parts))]) + weighed(read(f"{home}/{sheet}"), theme=True, page=page, apart=apart)
