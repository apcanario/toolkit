"""A page as blocks, with two printers: HTML for a person, Markdown for an agent. So a page and its twin say the same.

Inline text is a list of: a str, Code("x"), Link("words", "address"), Strong("x"), Quiet([...]).
A block is one of the classes below. `read(text)` makes blocks of a Markdown file: the pages that a person writes (ui/docs/README.md, "A page by hand").
"""
import re
from dataclasses import dataclass, field
from html import escape

from words import changed


@dataclass
class Code:
    text: str


@dataclass
class Strong:
    text: object


@dataclass
class Link:
    text: object
    to: str


@dataclass
class Quiet:
    text: object


@dataclass
class Sign:
    """How far a part is: a shape, a colour and a word (site.css, .sign). kind: the state, a key of ui/lib/states.json."""
    text: str
    kind: str


@dataclass
class H:
    level: int
    text: object
    id: str = ""


@dataclass
class P:
    text: object
    kind: str = ""


@dataclass
class List:
    items: list  # each: inline text, or a list of blocks
    ordered: bool = False
    kind: str = ""


@dataclass
class Terms:
    rows: list  # (inline, inline)


@dataclass
class Table:
    head: list
    rows: list


@dataclass
class Pre:
    code: str
    label: str = ""
    lang: str = ""


@dataclass
class Box:
    """Blocks with a class round them in the HTML. The twin has the blocks alone."""
    kind: str
    blocks: list
    tag: str = "div"
    more: str = ""  # attributes, ready to print


@dataclass
class Fold:
    """A disclosure of the library. The twin has all of it, open; `heard`: with the name over it."""
    name: object
    blocks: list
    heard: bool = True


@dataclass
class Views:
    """Tabs of the library: [(name, blocks)]. The twin has them after each other."""
    label: str
    views: list
    level: int = 3


@dataclass
class Live:
    """What only a browser can show. `words`: the blocks that the twin has in its place."""
    html: str
    words: list = field(default_factory=list)


def slug(text) -> str:
    return re.sub(r"[^a-z0-9]+", "-", plain(text).lower()).strip("-")


def pieces(text) -> list:
    return text if isinstance(text, list) else [text]


def plain(text) -> str:
    return "".join(t if isinstance(t, str) else plain(t.text) for t in pieces(text))


# what is code in a line of a guide or a contract, also when nobody wrote ` round it: an attribute, a selector, a property, an element, a call, a file
STATES = "hover|active|focus-visible|focus|disabled|read-only|placeholder-shown|popover-open|modal|checked"
CODE = re.compile(rf"""`([^`]+)`|((?:[a-z][\w-]*)?\[[a-z][\w-]*(?:="[^"]*")?\]|(?<![\w-])(?:aria|data)-[a-z][a-z-]*(?:="[^"]*")?|(?<![\w-])[a-z]+(?:-[a-z]+)*="[^"]*"|(?:(?<![\w-])[a-z][\w-]*)?:(?:(?:{STATES})\b|(?:not|is|has)\((?:[^()]|\([^()]*\))*\))|(?<![\w-])--[a-z][\w-]*
    |</?[a-z][^<>]*>|(?<![\w./])[A-Za-z_][\w.]*\([^()\s]*\)|(?<![\w.])e\.detail(?:\.\w+)*|(?<![\w./-])[\w./-]+\.(?:js|mjs|css|json|html|py)\b|(?<![\w-])partchange\b)""", re.X)


def said(text: str) -> list:
    """A line of a guide, a contract or the changelog, with its code as code, and in the words of a reader: a component and a theme (words.py)."""
    text, out, at = changed(text), [], 0
    for m in CODE.finditer(text):
        out += [text[at:m.start()], Code(m[1] or m[2])]
        at = m.end()
    return [t for t in [*out, text[at:]] if t != ""]


def begin(text: str) -> str:
    """A line that begins with a word begins with a capital. The name of an attribute or a file stays as it is."""
    return text[:1].upper() + text[1:] if re.match(r"[a-z]+(?:[ ,:;'’]|$)", text) and not CODE.match(text) else text


# ---- HTML ----

def inline(text) -> str:
    out = ""
    for t in pieces(text):
        if isinstance(t, str):
            out += escape(t, quote=False)
        elif isinstance(t, Code):
            out += f"<code>{escape(t.text, quote=False)}</code>"
        elif isinstance(t, Strong):
            out += f"<strong>{inline(t.text)}</strong>"
        elif isinstance(t, Quiet):
            out += f"<small>{inline(t.text)}</small>"
        elif isinstance(t, Sign):
            out += f'<span class="sign {t.kind}">{t.text}</span>'
        else:
            out += f'<a href="{escape(t.to)}">{inline(t.text)}</a>'
    return out


LONG = 24  # lines: a longer code shows its first ones, and a button for all


def pre(b: Pre, nth: int = 1) -> str:
    """`nth`: how many of this name the page has now. Each one is a place with a name of its own for a screen reader."""
    name, many = (b.label or "The code") + (f", {nth}" if nth > 1 else ""), b.code.count("\n") + 1
    more = f'<button type="button" class="more" aria-expanded="false">Show all, {many} lines</button>' if many > LONG else ""
    return (f'<figure class="code{" long" if more else ""}"><figcaption><span>{escape(b.label)}</span><button type="button" data-part="button" class="copy" aria-label="Copy: {escape(name)}">Copy</button></figcaption>'
            f'<pre tabindex="0" role="region" aria-label="{escape(name)}"><code>{escape(b.code, quote=False)}</code></pre>{more}</figure>')


def html(blocks: list, ids: dict | None = None) -> str:
    """`ids`: the ids that are given on this page already."""
    ids, out = {} if ids is None else ids, []

    def once(name):
        ids[name] = ids.get(name, 0) + 1
        return name if ids[name] == 1 else f"{name}-{ids[name]}"

    for b in blocks:
        kind = f' class="{b.kind}"' if getattr(b, "kind", "") else ""
        if isinstance(b, H):
            out.append(f'<h{b.level} id="{once(b.id or slug(b.text))}">{inline(b.text)}</h{b.level}>')
        elif isinstance(b, P):
            out.append(f"<p{kind}>{inline(b.text)}</p>")
        elif isinstance(b, List):
            tag = "ol" if b.ordered else "ul"
            out.append(f"<{tag}{kind}>" + "".join(f"<li>{html(i, ids) if i and is_block(i) else inline(i)}</li>" for i in b.items) + f"</{tag}>")
        elif isinstance(b, Terms):
            out.append("<dl>" + "".join(f"<div><dt>{inline(a)}</dt><dd>{inline(d)}</dd></div>" for a, d in b.rows) + "</dl>")
        elif isinstance(b, Table):
            row = lambda cells, tag: "<tr>" + "".join(f"<{tag if c else 'td'}>{inline(c)}</{tag if c else 'td'}>" for c in cells) + "</tr>"
            out.append(f'<div class="table{" pairs" if len(b.head) == 2 else ""}" tabindex="0" role="region" aria-label="{escape(", ".join(filter(None, map(plain, b.head))) or "Table")}"><table><thead>{row(b.head, "th")}</thead><tbody>{"".join(row(r, "td") for r in b.rows)}</tbody></table></div>')
        elif isinstance(b, Pre):
            key = f"code {b.label}"
            ids[key] = ids.get(key, 0) + 1
            out.append(pre(b, ids[key]))
        elif isinstance(b, Box):
            out.append(f"<{b.tag}{kind}{b.more}>{html(b.blocks, ids)}</{b.tag}>")
        elif isinstance(b, Fold):
            out.append(f'<details data-part="disclosure" data-el="disclosure"><summary data-el="summary">{inline(b.name)}</summary><div data-el="body">{html(b.blocks, ids)}</div></details>')
        elif isinstance(b, Views):
            names = [once(f"{slug(b.label)}-{slug(name)}") for name, _ in b.views]
            out.append(f'<div class="views"><div data-part="tabs" data-el="tabs" aria-label="{escape(b.label)}">'
                       + "".join(f'<button type="button" data-el="tab" value="{i}" aria-controls="{i}" aria-selected="{str(n == 0).lower()}">{escape(name)}</button>' for n, (i, (name, _)) in enumerate(zip(names, b.views)))
                       + "</div>" + "".join(f'<div data-el="panel" id="{i}"{" hidden" if n else ""}><h{b.level} class="view-name">{escape(name)}</h{b.level}>{html(inside, ids)}</div>' for n, (i, (name, inside)) in enumerate(zip(names, b.views))) + "</div>")
        elif isinstance(b, Live):
            out.append(b.html)
        else:
            raise TypeError(b)
    return "\n".join(out)


BLOCKS = (H, P, List, Terms, Table, Pre, Box, Fold, Views, Live)


def is_block(item) -> bool:
    return isinstance(item, list) and isinstance(item[0], BLOCKS)


# ---- Markdown ----

def words(text) -> str:
    out = ""
    for t in pieces(text):
        if isinstance(t, str):
            out += re.sub(r"([<*])", r"\\\1", t)
        elif isinstance(t, Code):
            out += f"`{t.text}`"
        elif isinstance(t, Strong):
            own = words(t.text)
            out += f"**{own.strip()}**" + " " * (len(own) - len(own.rstrip()))
        elif isinstance(t, (Quiet, Sign)):
            out += f"({words(t.text)})"  # beside the line, on the page smaller
        else:
            out += f"[{words(t.text)}]({twin(t.to)})"
    return out


def twin(to: str) -> str:
    """The address of a page, in the twin: the twin of that page. The words of a live example have no twin."""
    return to if re.match(r"\w+:|(?:\.\./)?try/", to) else re.sub(r"\.html(?=$|#)", ".md", to)


def markdown(blocks: list) -> str:
    out = []
    for b in blocks:
        if isinstance(b, H):
            out.append(f"{'#' * b.level} {words(b.text)}")
        elif isinstance(b, P):
            out.append(words(b.text))
        elif isinstance(b, List):
            rows = []
            for n, i in enumerate(b.items, 1):
                body = markdown(i).strip() if i and is_block(i) else words(i)
                rows.append(f"{f'{n}.' if b.ordered else '-'} " + body.replace("\n", "\n   " if b.ordered else "\n  "))
            out.append("\n".join(rows))
        elif isinstance(b, Terms):
            out.append("\n".join(f"- **{words(a)}**: {words(d)}" for a, d in b.rows))
        elif isinstance(b, Table):
            row = lambda cells: "| " + " | ".join(words(c).replace("|", "\\|") for c in cells) + " |"
            out.append("\n".join([row(b.head), "|" + "---|" * len(b.head), *map(row, b.rows)]))
        elif isinstance(b, Pre):
            fence = "`" * max(3, 1 + max(map(len, re.findall(r"`+", b.code)), default=0))
            out.append((f"{words(b.label)}:\n\n" if b.label else "") + f"{fence}{b.lang}\n{b.code.rstrip()}\n{fence}")
        elif isinstance(b, Box):
            out.append(markdown(b.blocks).strip())
        elif isinstance(b, Fold):
            out.append((f"**{words(b.name)}**\n\n" if b.heard else "") + markdown(b.blocks).strip())
        elif isinstance(b, Views):
            out.append("\n\n".join(f"{'#' * b.level} {name}\n\n{markdown(inside).strip()}" for name, inside in b.views))
        elif isinstance(b, Live):
            out.append(markdown(b.words).strip())
        else:
            raise TypeError(b)
    return "\n\n".join(filter(None, out)) + "\n"


# ---- a page by hand: Markdown to blocks ----

INLINE = re.compile(r"(?P<ticks>`+)(?P<code>.+?)(?P=ticks)|\*\*(?P<strong>.+?)\*\*|\[(?P<text>[^\]]+)\]\((?P<to>[^)\s]+)\)|<(?P<auto>https?://[^>\s]+)>|\\(?P<free>[\\`*_<\[\]|#])", re.S)


def inside(text: str) -> list:
    out, at = [], 0
    for m in INLINE.finditer(text):
        out.append(text[at:m.start()])
        if m["code"]:
            out.append(Code(m["code"].strip() if len(m["ticks"]) > 1 else m["code"]))
        elif m["strong"]:
            out.append(Strong(inside(m["strong"])))
        elif m["to"]:
            out.append(Link(inside(m["text"]), m["to"]))
        elif m["auto"]:
            out.append(Link(m["auto"], m["auto"]))
        else:
            out.append(m["free"])
        at = m.end()
    return [t for t in [*out, text[at:]] if t != ""]


ITEM = re.compile(r"( *)([-*]|\d+[.)]) +(.*)")


def read(text: str) -> list:
    """Headings, paragraphs, lists in lists, tables, code between ``` fences, a quote as a note. Anything else is a paragraph."""
    lines, blocks, i = text.replace("\r\n", "\n").split("\n"), [], 0
    while i < len(lines):
        line = lines[i]
        if not line.strip() or re.fullmatch(r"<!--.*-->", line.strip()) or re.fullmatch(r"(?:-{3,}|\*{3,})", line.strip()):
            i += 1
        elif m := re.match(r" {0,3}(`{3,}|~{3,}) *([\w-]*)", line):
            end = next((n for n in range(i + 1, len(lines)) if lines[n].strip().startswith(m[1])), len(lines))
            lead = len(line) - len(line.lstrip())
            blocks.append(Pre("\n".join(x[min(lead, len(x) - len(x.lstrip())):] for x in lines[i + 1:end]), "", m[2]))
            i = end + 1
        elif m := re.match(r"(#{1,6}) +(.*?) *#*$", line):
            blocks.append(H(len(m[1]), inside(m[2])))
            i += 1
        elif "|" in line and i + 1 < len(lines) and re.fullmatch(r"\s*\|?[\s:|-]*-[\s:|-]*\|[\s:|-]*", lines[i + 1]):
            cells = lambda row: [inside(c.strip().replace("\\|", "|")) for c in re.split(r"(?<!\\)\|", re.sub(r"^\||(?<!\\)\|$", "", row.strip()))]
            head, i, rows = cells(line), i + 2, []
            while i < len(lines) and "|" in lines[i]:
                rows.append((cells(lines[i]) + [[]] * len(head))[:len(head)])
                i += 1
            blocks.append(Table(head, rows))
        elif ITEM.fullmatch(line):
            m, items = ITEM.fullmatch(line), []
            lead, ordered = len(m[1]), m[2][0].isdigit()
            while i < len(lines) and (m := ITEM.fullmatch(lines[i])) and len(m[1]) == lead and m[2][0].isdigit() == ordered:
                own, deep, i = [m[3]], len(lines[i]) - len(m[3]), i + 1
                while i < len(lines):  # what stands deeper than the mark is of this item; a line that goes on needs no spaces
                    nxt = next((x for x in lines[i:] if x.strip()), None)
                    gap = not lines[i].strip()
                    if nxt is None or (gap or ITEM.fullmatch(lines[i]) or re.match(r"\s*(?:`{3}|#|\|)", lines[i])) and len(nxt) - len(nxt.lstrip()) <= lead:
                        break
                    own.append(lines[i][min(deep, len(lines[i]) - len(lines[i].lstrip())):])
                    i += 1
                items.append(read("\n".join(own)))
                while i + 1 < len(lines) and not lines[i].strip() and (m2 := ITEM.fullmatch(lines[i + 1])) and len(m2[1]) == lead:
                    i += 1
            blocks.append(List([it[0].text if len(it) == 1 and isinstance(it[0], P) else it for it in items], ordered))
        else:
            quote, own = line.lstrip().startswith(">"), []
            while i < len(lines) and lines[i].strip() and not (own and (ITEM.fullmatch(lines[i]) or re.match(r"#{1,6} |\s*`{3}", lines[i]))):
                own.append(re.sub(r"^\s*> ?", "", lines[i]) if quote else lines[i].strip())
                i += 1
            blocks.append(P(inside(" ".join(own)), "note" if quote else ""))
    return blocks
