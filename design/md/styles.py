"""What a plain style sheet gives one element of a markup, at rest or in one state: enough of CSS for make.py, and no browser.

It is careful: where it cannot say if a rule holds (`:has()`, `:nth-child()`, a mode of `:host`), or where the look gives a token another value
on that element, it says nothing of that property.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from functools import lru_cache
from html.parser import HTMLParser

VOID = {"input", "img", "br", "hr", "path", "circle", "rect", "line", "use", "ellipse", "polygon", "polyline"}
FALSE = {"hover", "active", "focus", "focus-visible", "focus-within", "disabled", "checked", "invalid", "user-invalid", "placeholder-shown", "read-only", "open", "modal", "popover-open", "target", "indeterminate"}
PIECE = re.compile(r"(?P<cls>\.[\w-]+)|(?P<id>#[\w-]+)|\[(?P<attr>[\w-]+)(?:(?P<op>[~^$*|]?=)[\"']?(?P<val>[^\"'\]]*)[\"']?)?\]|::(?P<el>[\w-]+)(?:\([^)]*\))?|:(?P<ps>[\w-]+)(?P<open>\()?|(?P<tag>[\w-]+|\*)")
LONG = {"background": "background-color", "font": "font-size"}      # a short form sets the long one too


@dataclass
class Node:
    tag: str
    attrs: dict
    up: "Node | None" = None
    down: list = field(default_factory=list)


class _Tree(HTMLParser):
    def __init__(self):
        super().__init__()
        self.at, self.all = None, []

    def handle_starttag(self, tag, attrs):
        node = Node(tag, {k: v or "" for k, v in attrs}, self.at)
        self.all.append(node)
        if self.at:
            self.at.down.append(node)
        if tag not in VOID:
            self.at = node

    def handle_startendtag(self, tag, attrs):
        at = self.at
        self.handle_starttag(tag, attrs)
        self.at = at

    def handle_endtag(self, tag):
        node = self.at
        while node and node.tag != tag:
            node = node.up
        if node:
            self.at = node.up


def tree(markup: str) -> list[Node]:
    parser = _Tree()
    parser.feed(markup)
    return parser.all


@lru_cache(None)
def split(text: str, marks: str) -> list[tuple[str, str]]:
    """[(mark before, piece)] at the marks that are in no bracket and no string."""
    out, depth, quote, last, start = [], 0, "", "", 0
    for i, c in enumerate(text):
        if quote:
            quote = "" if c == quote else quote
        elif c in "\"'":
            quote = c
        elif c in "([":
            depth += 1
        elif c in ")]":
            depth -= 1
        elif c in marks and not depth:
            out.append((last, text[start:i]))
            last, start = c, i + 1
    return [*out, (last, text[start:])]


def rules(css: str, sometimes: bool = False) -> list[tuple[list, dict, bool]]:
    """[(selectors, declarations, does it hold only sometimes)] in order. A rule in `@container` or `@media` holds at some sizes; the ones for a mouse
    and for less motion are left out, for they are no rest."""
    out, quote, depth, start, head = [], "", 0, 0, ""
    for i, c in enumerate(css):
        if quote:
            quote = "" if c == quote else quote
        elif c in "\"'":
            quote = c
        elif c == "{":
            depth += 1
            if depth == 1:
                head, start = css[start:i].strip().split(";")[-1].strip(), i + 1
        elif c == "}":
            depth -= 1
            if not depth:
                if re.match(r"@(media|container|supports|layer)\b", head):
                    if not re.search(r"hover|prefers-|forced-colors", head):
                        out += rules(css[start:i], True)
                elif not head.startswith("@"):
                    out += _nested([s.strip() for _, s in split(head, ",")], css[start:i], sometimes)
                start = i + 1
    return out


def _nested(over: list[str], body: str, sometimes: bool) -> list[tuple[list, dict, bool]]:
    """One rule, and the rules that stand in it."""
    plain, inside, at = "", [], 0
    while (open_at := body.find("{", at)) >= 0:
        first = max(body.rfind(";", at, open_at), at - 1) + 1
        end, depth = open_at + 1, 1
        while depth:
            depth += {"{": 1, "}": -1}.get(body[end], 0)
            end += 1
        plain += body[at:first] + ";"
        name, own = body[first:open_at].strip(), body[open_at + 1:end - 1]
        if name.startswith("@"):
            inside += _nested(over, own, True) if not re.search(r"hover|prefers-", name) else []
        else:
            inside += _nested([s.strip().replace("&", o) if "&" in s else f"{o} {s.strip()}" for o in over for _, s in split(name, ",")], own, sometimes)
        at = end
    said = [d.partition(":") for _, d in split(plain + body[at:], ";") if ":" in d]
    return [(over, {k.strip(): v.strip() for k, _, v in said}, sometimes), *inside]


def compound(text: str, node: Node, state: dict) -> tuple[bool | None, tuple]:
    """(does it hold, or None when nobody knows; its weight)"""
    holds, weight, at = True, [0, 0, 0], 0
    attrs = {**node.attrs, **state}
    while at < len(text):
        m = PIECE.match(text, at)
        if not m:
            return None, tuple(weight)
        at, now = m.end(), True
        if m["cls"]:
            now = m["cls"][1:] in attrs.get("class", "").split()
            weight[1] += 1
        elif m["id"]:
            now = attrs.get("id") == m["id"][1:]
            weight[0] += 1
        elif m["attr"]:
            has = attrs.get(m["attr"])
            now = has is not None and (not m["op"] or (has == m["val"] if m["op"] == "=" else None))
            weight[1] += 1
        elif m["el"]:
            now = False
        elif m["ps"]:
            inside = ""
            if m["open"]:
                depth, end = 1, at
                while depth:
                    depth += {"(": 1, ")": -1}.get(text[end], 0)
                    end += 1
                inside, at = text[at:end - 1], end
            if m["ps"] in ("is", "where", "not"):
                found = [matches(s.strip(), node, state) for _, s in split(inside, ",")]
                now = True if any(f[0] for f in found) else None if any(f[0] is None for f in found) else False
                now = now if m["ps"] != "not" or now is None else not now
                if m["ps"] != "where":
                    weight = [a + b for a, b in zip(weight, max(f[1] for f in found))]
            else:
                now = False if m["ps"] in FALSE or m["ps"] in ("before", "after") else None
                weight[1] += 1
        elif m["tag"] != "*":
            now = node.tag == m["tag"]
            weight[2] += 1
        if now is False:
            holds = False
        elif now is None and holds:
            holds = None
    return holds, tuple(weight)


@lru_cache(None)
def _steps(selector: str) -> list[tuple[str, str]]:
    return split(re.sub(r"\s*([>+~])\s*", r"\1", selector.strip()), " >+~")


def matches(selector: str, node: Node, state: dict) -> tuple[bool | None, tuple]:
    steps = _steps(selector)
    marks, pieces = [s[0] for s in steps], [s[1] for s in steps]
    host = pieces[0] == ":host"                 # it is over each element
    if host:
        pieces, marks = pieces[1:], ["", *marks[2:]]
        if not pieces:
            return False, (0, 0, 0)
    holds, weight = compound(pieces[-1], node, state)
    weight = list(weight)

    def over(i: int, at: Node):
        """Do the pieces before number i stand over this element?"""
        if i == 0:
            return True
        if marks[i] in "+~":
            return None
        best, up = False, at.up
        while up:
            here, _ = compound(pieces[i - 1], up, {})
            here = here and over(i - 1, up) if here is not None else None
            if here:
                return True
            best = None if here is None else best
            if marks[i] == ">":
                break
            up = up.up
        # over the outermost element of the markup is only the page
        return best

    if holds is False:
        return False, tuple(weight)
    for p in pieces[:-1]:
        weight = [a + b for a, b in zip(weight, compound(p, node, {})[1])]
    above = over(len(pieces) - 1, node)
    return False if above is False else True if holds and above else None, tuple(weight)


def computed(sheet: list, node: Node, state: dict) -> dict[str, str]:
    """{property: name of the token} for the properties of this element whose value is one token and nothing else."""
    won, changed = {}, set()
    at = node
    while at:                                   # a token that gets another value here, or over it, says nothing
        for selectors, said, _ in sheet:
            own = {k[2:] for k in said if k.startswith("--")}
            if own and any(matches(s, at, state if at is node else {})[0] is not False for s in selectors):
                changed |= own
        at = at.up
    for order, (selectors, said, sometimes) in enumerate(sheet):
        found = [f for s in selectors if (f := matches(s, node, state))[0] is not False]
        if not found:
            continue
        sure = [f[1] for f in found if f[0] and not sometimes]
        weight = (*max(sure or [f[1] for f in found]), order)
        for prop, value in said.items():
            prop = LONG.get(prop, prop)
            if prop == "font-size" and (m := re.search(r"(?:^| )(var\(--[\w-]+\))(?:/| (?=var|\"))", value)):
                value = m[1] if "/" in value else value
            if weight >= won.get(prop, ((-1,),))[0]:
                won[prop] = (weight, value if sure else None)
    out = {}
    for prop, (_, value) in won.items():
        if value and (m := re.fullmatch(r"var\(--([\w-]+)\)", value)) and m[1] not in changed:
            out[prop] = m[1]
    return out


def chosen(contract: dict) -> list[tuple[str, str, dict]]:
    """[(element, word, attributes)] of the state that the contract calls chosen, on or current."""
    out = []
    for word in ("chosen", "on", "current"):
        if m := re.match(r"([\w-]*)\[([\w-]+)=\"(\w+)\"\]", contract.get("states", {}).get(word, "")):
            out.append((m[1] or contract["part"] if m[1] or contract["part"] in contract["elements"] else word, word, {m[2]: m[3]}))
    return out
