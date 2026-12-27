"""The grid without a script: dress() of board.js in Python. Each live element takes the classes of its place in the markup of the
look and stands there; a dialog, a popover and a toast stay where they are. board.js finds these elements again and goes on with them."""
import html.parser
from html import escape

VOID = {"input", "br", "img", "hr"}


class Tree(html.parser.HTMLParser):
    """A fragment as [tag, {attribute: value}, [children]]; text is a str."""

    def __init__(self, text: str):
        super().__init__(convert_charrefs=True)
        self.top = ["", {}, []]
        self.path = [self.top]
        self.feed(text)
        self.close()
        if len(self.path) > 1:
            raise SystemExit(f"a part does not close <{self.path[-1][0]}>")

    def handle_starttag(self, tag, attrs):
        self.path[-1][2].append(node := [tag, dict(attrs), []])
        if tag not in VOID:
            self.path.append(node)

    def handle_startendtag(self, tag, attrs):
        self.path[-1][2].append([tag, dict(attrs), []])

    def handle_endtag(self, tag):
        if tag not in VOID:
            if self.path[-1][0] != tag:
                raise SystemExit(f"a part closes <{tag}> inside <{self.path[-1][0]}>")
            self.path.pop()

    def handle_data(self, data):
        self.path[-1][2].append(data)


def every(node: list):
    for child in node[2]:
        if not isinstance(child, str):
            yield child
            yield from every(child)


def text_of(node) -> str:
    if isinstance(node, str):
        return escape(node, quote=False)
    tag, attrs, children = node
    inner = "".join(map(text_of, children))
    if not tag:
        return inner
    head = tag + "".join(f" {k}" if v is None else f' {k}="{escape(v)}"' for k, v in attrs.items())
    return f"<{head}>" if tag in VOID else f"<{head}>{inner}</{tag}>"


def dress(bare: str, markup: str) -> str:
    top, stamp = Tree(bare).top, Tree(markup).top
    live, used = {}, {}
    for el in every(top):
        if name := el[1].get("data-el"):
            live.setdefault(name, []).append(el)
    places = [n for n in every(stamp) if n[1].get("data-el")]
    inner = [n for box in every(top) if "popover" in box[1] for n in every(box) if "popover" in n[1]]  # a box in a box (the level below in a menu) keeps its place among what is round it
    top[2].extend(stamp[2])

    def home(node):
        """(the children that hold the node, its place in them)"""
        return next((up[2], i) for up in [top, *every(top)] for i, c in enumerate(up[2]) if c is node)

    for place in places:
        name = place[1]["data-el"]
        used[name] = used.get(name, -1) + 1
        el = live[name][used[name]]
        el[1].pop("class", None)
        if place[1].get("class"):
            el[1]["class"] = place[1]["class"]
        if not (el[0] == "dialog" or "popover" in el[1] or el[1].get("data-part") == "toast") or any(el is n for n in inner):
            old, at = home(el)
            del old[at]
            new, at = home(place)
            new.insert(at, el)
        new, at = home(place)
        del new[at]
        el[2].extend(place[2])
    return text_of(top)
