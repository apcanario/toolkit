#!/usr/bin/env python3
"""Builds the site: catalog.toml, modules/, src/, public/ -> dist/. From the template: do not edit. src/draw.py draws the pages; it is yours.

    python3 tools/build.py                      the first edition of catalog.toml, in dist/
    python3 tools/build.py --edition <name>     that edition; not the first one: in out/<name>/
    python3 tools/build.py --check              each edition, and nothing is written: only the faults

Each page is a file of its own, and a page loads when a person opens it. A fault stops the build and names its file: a broken link, a missing
picture, a request to another host, an old address that is in use. Python 3.11+ and `markdown` (requirements.txt).
"""
import argparse
import hashlib
import html
import html.parser
import importlib.util
import json
import pathlib
import posixpath
import re
import shutil
import sys
import tomllib
import urllib.parse
from dataclasses import dataclass, field

try:
    import markdown
except ImportError:
    sys.exit("build: the package `markdown` is missing: pip install -r requirements.txt")

ROOT = pathlib.Path(__file__).resolve().parent.parent
NAME = re.compile(r"[a-z0-9][a-z0-9-]*")
OUTSIDE = re.compile(r"(?i)([a-z][a-z0-9+.-]*:|//)")                 # https://, mailto:, data: and the like
TAG = re.compile(r"(?s)<(?:a|area|img|source|video|audio|track)\b[^>]*>")
ATTRIBUTE = re.compile(r'\b(href|src|poster)="([^"]*)"')
FENCE = re.compile(r"(?s)\A\+\+\+[ \t]*\n(.*?)^\+\+\+[ \t]*\n(.*)", re.M)


@dataclass
class Page:
    module: "Module"
    slug: str
    source: str                              # modules/<module>/<file>, for a person to find it
    title: str
    line: str                                # one sentence, for the lists
    data: dict                               # each key of the head of the file, also your own ones
    text: object                             # Markdown, or the blocks of a .json
    body: str = ""                           # HTML

    @property
    def address(self):
        return f"{self.module.slug}/{self.slug}/"


@dataclass
class Module:
    slug: str
    title: str
    line: str
    data: dict                               # module.toml
    pages: list = field(default_factory=list)

    @property
    def address(self):
        return f"{self.slug}/"


@dataclass
class Site:
    edition: str
    title: str
    line: str
    language: str
    data: dict                               # catalog.toml, with the keys of the edition over it
    modules: list


class Faults(Exception):
    pass


# ---------- reading ----------

def toml(path, root):
    try:
        return tomllib.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        raise Faults(f"{path.relative_to(root).as_posix()}: missing") from None
    except (tomllib.TOMLDecodeError, UnicodeDecodeError) as e:
        raise Faults(f"{path.relative_to(root).as_posix()}: {e}") from None


def in_order(names, first, where):
    """`first`, then the others by name. A name in `first` that is not there is a fault."""
    lost = [n for n in first if n not in names]
    if lost:
        raise Faults(f"{where}: `order` names {', '.join(map(str, lost))}, and there is no such one")
    return [*first, *sorted(n for n in names if n not in first)]


def read_page(module, path, root):
    source, text = path.relative_to(root).as_posix(), path.read_text(encoding="utf-8")
    if path.suffix == ".json":
        try:
            data = json.loads(text)
        except json.JSONDecodeError as e:
            raise Faults(f"{source}: not valid JSON: {e}") from None
        if not isinstance(data, dict) or not isinstance(data.get("body"), list):
            raise Faults(f'{source}: a page in JSON is {{"title": "...", "body": [ ... ]}}')
        text = data["body"]
    else:
        data, head = {}, FENCE.match(text)
        if head:
            text = head[2]
            try:
                data = tomllib.loads(head[1])
            except tomllib.TOMLDecodeError as e:
                raise Faults(f"{source}: between the lines +++: {e}") from None
        elif re.match(r"\+\+\+[ \t]*\n", text):
            raise Faults(f"{source}: the first line is +++, and there is no second line +++ to end the head")
        first = re.match(r"\s*# +(.+?)[ \t#]*(?:\n|\Z)", text)
        if first:
            data.setdefault("title", first[1])
            text = text[first.end():]
    if not isinstance(data.get("title"), str) or not data["title"].strip():
        raise Faults(f"{source}: no title. " + ('Give it "title"' if path.suffix == ".json" else "Its first line is `# The title`"))
    return Page(module, path.stem, source, data["title"], data.get("line", ""), data, text)


def read_modules(root, order):
    folders = {p.name: p for p in (root / "modules").iterdir() if p.is_dir() and p.name[0] not in "._"} if (root / "modules").is_dir() else {}
    out = []
    for name in in_order(folders, order, "catalog.toml"):
        where = f"modules/{name}"
        if not NAME.fullmatch(name):
            raise Faults(f"{where}: a name has lower case letters, digits and hyphens")
        data = toml(folders[name] / "module.toml", root)
        if not isinstance(data.get("title"), str):
            raise Faults(f"{where}/module.toml: no title")
        module = Module(name, data["title"], data.get("line", ""), data)
        pages = {}
        for path in sorted(folders[name].glob("*")):
            if path.suffix not in (".md", ".json") or path.name[0] in "._" or not path.is_file():
                continue
            if not NAME.fullmatch(path.stem):
                raise Faults(f"{where}/{path.name}: a name has lower case letters, digits and hyphens")
            if path.stem in pages:
                raise Faults(f"{where}/{path.name}: there are two pages with the name {path.stem}")
            pages[path.stem] = read_page(module, path, root)
        for path in folders[name].glob("*/**/*.md"):
            raise Faults(f"{path.relative_to(root).as_posix()}: a page stands in {where}/ itself, not in a folder of it")
        module.pages = [pages[n] for n in in_order(pages, data.get("order", []), f"{where}/module.toml")]
        out.append(module)
    return out


def read_site(root, name=None):
    """One edition: the catalog, and the modules that it holds. Return it with all modules of the tree."""
    catalog = toml(root / "catalog.toml", root)
    editions = catalog.get("editions", {})
    if not editions:
        raise Faults("catalog.toml: no [editions.<name>]")
    name = name or next(iter(editions))
    if name not in editions or not NAME.fullmatch(name):
        raise Faults(f"catalog.toml: no edition {name}. There: {', '.join(editions)}")
    data = {**catalog, **editions[name]}
    modules = read_modules(root, catalog.get("order", []))
    held, slugs = data.get("modules", "all"), [m.slug for m in modules]
    if held != "all":
        if not isinstance(held, list) or (lost := [h for h in held if h not in slugs]):
            raise Faults(f'catalog.toml: [editions.{name}] `modules` is "all", or a list of folders in modules/'
                         + (f". Not there: {', '.join(map(str, lost))}" if isinstance(held, list) else ""))
        held = [m for m in modules if m.slug in held]
    else:
        held = modules
    if "title" not in data:
        raise Faults("catalog.toml: no title")
    return Site(name, data["title"], data.get("line", ""), data.get("language", "en"), data, held), modules


# ---------- the text of a page ----------

def relative(here, to):
    """The way from the address `here` to the address `to`: the site works in any folder of any host."""
    here = here if here.endswith("/") or not here else posixpath.dirname(here) + "/"
    way = posixpath.relpath("/" + to, "/" + here)
    return (way + "/" if to.endswith("/") or not to else way).replace("//", "/")


class Text:
    """Markdown and blocks to HTML, each link of a file to its address."""

    def __init__(self, root, site, modules, draw):
        self.root, self.draw, self.bad, self.wrote = root, draw, [], {}
        self.pages = {p.source: p for m in modules for p in m.pages}
        self.held = {m.slug for m in site.modules}
        self.reader = markdown.Markdown(extensions=["extra", "sane_lists", "toc"], output_format="html")

    def markdown(self, text):
        self.reader.reset()
        return self.reader.convert(text)

    def body(self, page):
        if isinstance(page.text, str):
            out = self.markdown(page.text)
        else:
            out = "\n".join(self.block(page, i, b) for i, b in enumerate(page.text, 1))
        out = TAG.sub(lambda m: self.look(page, m[0]), out)
        return re.sub(r"(?s)<a data-gone>(.*?)</a>", r"\1", out)

    def block(self, page, at, block):
        kinds = {"text": self.markdown, **self.draw.BLOCKS}
        if not isinstance(block, dict) or len(block) != 1 or next(iter(block)) not in kinds:
            raise Faults(f"{page.source}: block {at} of `body` has one key, and it is one of: {', '.join(kinds)}")
        (kind, value), = block.items()
        try:
            return kinds[kind](value)
        except KeyError as e:
            raise Faults(f"{page.source}: block {at} of `body` ({kind}): the key {e} is missing") from None
        except (TypeError, AttributeError, ValueError) as e:
            raise Faults(f"{page.source}: block {at} of `body` ({kind}): {type(e).__name__}: {e}") from None

    def look(self, page, tag):
        """Each fault of a page is named in one run."""
        try:
            return self.tag(page, tag)
        except Faults as e:
            self.bad.append(str(e))
            return "<a data-gone>" if tag.startswith("<a ") else ""

    def tag(self, page, tag):
        if tag.startswith("<img") and not re.search(r'\balt="\s*[^"\s]', tag):
            raise Faults(f"{page.source}: a picture with no words for a person who cannot see it: {tag}")
        gone = False

        def one(m):
            nonlocal gone
            to = self.to(page, html.unescape(m[2]), m[1] == "href")
            gone = gone or to is None
            return f'{m[1]}="{html.escape(to or "")}"'
        out = ATTRIBUTE.sub(one, tag)
        return "<a data-gone>" if gone else out

    def to(self, page, url, link):
        """The address of a link, seen from the page. None: this edition does not hold it, so only the words stay."""
        if OUTSIDE.match(url):
            if link or url.startswith("data:"):
                return url
            raise Faults(f"{page.source}: a request to another host: {url}. Put the file in the module")
        path, hash_, part = url.partition("#")
        if not path:
            return url
        target = posixpath.normpath(posixpath.join(posixpath.dirname(page.source), urllib.parse.unquote(path)))
        file = self.root / target
        if target.startswith("modules/") and not path.startswith("/") and file.exists() and target != "modules":
            slug = target.split("/")[1]
            other = self.pages.get(target)
            if other:
                to = other.address
            elif link and target in (f"modules/{slug}", f"modules/{slug}/module.toml"):
                to = f"{slug}/"
            elif file.is_file() and not any(p[0] in "._" for p in target.split("/")[1:]):
                to = target.removeprefix("modules/")
            else:
                to = ""
            if to and slug in self.held:
                built = urllib.parse.quote(relative(page.address, to)) + hash_ + part
                self.wrote[page.source, built] = url
                return built
            if to and link:
                return None
            if to:
                raise Faults(f"{page.source}: {url} is in the module {slug}, which this edition does not hold. Put the file in this module")
        raise Faults(f"{page.source}: " + (f"broken link: {url}. A link names the file, seen from this one: <page>.md, or ../<module>/<page>.md" if link else
                                            f"missing picture or file: {url}. It stands in the folder of the module, modules/{page.module.slug}/"))


# ---------- the built files ----------

def file_of(address):
    return address if address and not address.endswith("/") else address + "index.html"


def moved(site):
    """{old address: page or module}. `was` of a page: a name in its module, or an address from the root ("/old/place/")."""
    out = {}

    def add(old, thing, where):
        if old in out:
            raise Faults(f"{where}: the old address /{old} is also of {out[old].address}")
        out[old] = thing

    def address(old, inside, where):
        if not isinstance(old, str) or not re.fullmatch(r"/?[\w.~-]+(/[\w.~-]+)*/?", old) or ".." in old:
            raise Faults(f"{where}: `was` holds names or addresses, as [\"old-name\", \"/old/place/\"], not {old!r}")
        old = old.strip("/") if old.startswith("/") else inside + old.strip("/")
        return old if old.endswith(".html") else old + "/"

    def of(thing, where):
        was = thing.data.get("was", [])
        if not isinstance(was, list):
            raise Faults(f"{where}: `was` is a list")
        return was
    for m in site.modules:
        where = f"modules/{m.slug}/module.toml"
        olds = [address(o, "", where) for o in of(m, where)]
        for old in olds:
            add(old, m, where)
            for p in m.pages:
                add(f"{old}{p.slug}/", p, where)
        for p in m.pages:
            for old in of(p, p.source):
                for folder in [m.address, *olds] if isinstance(old, str) and not old.startswith("/") else [""]:
                    add(address(old, folder, p.source), p, p.source)
    return out


def leads_on(site, old, thing):
    to = html.escape(relative(old, thing.address))
    title = html.escape(thing.title)
    return (f'<!doctype html>\n<html lang="{html.escape(site.language)}">\n<head>\n<meta charset="utf-8">\n<meta name="tdm-reservation" content="1">\n<title>{title}</title>\n<link rel="canonical" href="{to}">\n'
            f'<script>location.replace({json.dumps(relative(old, thing.address))} + location.search + location.hash)</script>\n'
            f'<meta http-equiv="refresh" content="0; url={to}">\n</head>\n<p><a href="{to}">{title}</a></p>\n')


def under(folder, skip=lambda name: False):
    """{name in the folder: bytes}; no hidden file, no file that begins with `_`."""
    if not folder.is_dir():
        return {}
    names = {p.relative_to(folder).as_posix(): p for p in sorted(folder.rglob("*")) if p.is_file()}
    return {n: p.read_bytes() for n, p in names.items() if not any(s[0] in "._" for s in n.split("/")) and not skip(n)}


def load_draw(root):
    sys.dont_write_bytecode = True
    spec = importlib.util.spec_from_file_location("draw", root / "src" / "draw.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules["draw"] = module
    spec.loader.exec_module(module)
    return module


def build(root, name=None):
    """{path: bytes} of one edition, all of it looked at. Raises Faults."""
    draw = load_draw(root)
    site, modules = read_site(root, name)
    text, bad, out, sources = Text(root, site, modules, draw), [], {}, {}

    def put(path, body, where):
        if path in out:
            raise Faults(f"{where}: the address /{path.removesuffix('index.html')} is there already")
        out[path], sources[path] = body, where
    # what each page needs, and what the phone keeps from the first visit
    for folder, skip in (("src", lambda n: n.endswith(".py")), ("public", lambda n: False)):
        for n, body in under(root / folder, skip).items():
            put(n, body, f"{folder}/{n}")
    for folder in ("lib", "look"):
        for n, body in under(root / folder, lambda n: n == "lock.json" or n.startswith("markup/")).items():
            put(f"{folder}/{n}", body, f"{folder}/{n}")
    shell = [n for n in out if not n.endswith(".txt")]
    for m in site.modules:
        for n, body in under(root / "modules" / m.slug, lambda n: n == "module.toml" or "/" not in n and n.endswith((".md", ".json"))).items():
            put(f"{m.slug}/{n}", body, f"modules/{m.slug}/{n}")
        for p in m.pages:
            try:
                p.body = text.body(p)
            except Faults as e:
                bad.append(str(e))
    if bad:
        raise Faults("\n".join(bad))
    drawn = draw.pages(site)
    for address, page in drawn.items():
        source = next((p.source for m in site.modules for p in m.pages if p.address == address), "src/draw.py")
        put(file_of(address), page(lambda to, here=address: relative(here, to)).encode(), source)
    for need in ["", "offline/", *(x.address for m in site.modules for x in (m, *m.pages))]:
        if need not in drawn:
            bad.append(f"src/draw.py: pages() gives no page for the address /{need}")
    for old, thing in moved(site).items():
        put(file_of(old), leads_on(site, old, thing).encode(), f"`was` of {thing.address}")
    bad += text.bad + look(out, sources, text.wrote)
    if bad:
        raise Faults("\n".join(bad))
    files = ["./", "./offline/", *(f"./{n}" for n in shell)]
    kept = hashlib.sha256(b"".join(n.encode() + out[file_of(n[2:])] for n in files)).hexdigest()[:12]
    worker = (root / "tools" / "shell.js").read_text(encoding="utf-8")
    put("sw.js", worker.replace("__VERSION__", kept).replace("__FILES__", json.dumps(files)).encode(), "tools/shell.js")
    return site, out


class Read(html.parser.HTMLParser):
    """The ids of a page, and each address in it: (address, does the browser load it by itself?)."""

    def __init__(self, text):
        super().__init__()
        self.ids, self.urls = set(), []
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        a = {k: v or "" for k, v in attrs}
        self.ids |= {a[k] for k in ("id", "name") if a.get(k)}
        for key in ("href", "src", "poster"):
            if key in a:
                self.urls.append((a[key], key != "href" or tag == "link" and a.get("rel") != "canonical"))
        self.urls += [(part.split()[0], True) for part in a.get("srcset", "").split(",") if part.strip()]


def look(out, sources, wrote):
    """Each address in the built pages and in the CSS leads to a built file, and nothing is loaded from another host."""
    read, bad = {n: Read(b.decode()) for n, b in out.items() if n.endswith(".html")}, []
    refs = [(n, url, loads) for n, r in read.items() for url, loads in r.urls]
    refs += [(n, url, True) for n, b in out.items() if n.endswith(".css")
             for pair in re.findall(r"""@import\s+["']([^"']+)|url\(\s*["']?([^"')]+)""", re.sub(rb"(?s)/\*.*?\*/", b"", b).decode()) for url in pair if url]
    for name, url, loads in refs:
        if OUTSIDE.match(url):
            if loads and not url.startswith("data:"):
                bad.append(f"{sources[name]}: a request to another host: {url}")
            continue
        path, _, part = url.partition("#")
        path = urllib.parse.unquote(path.partition("?")[0])
        target = posixpath.normpath(posixpath.join("/", posixpath.dirname(name), path))[1:] if path else name
        if path and (path.endswith(("/", ".")) or path == ".."):
            target = posixpath.join(target, "index.html").lstrip("/")
        if target not in out or path.startswith("/"):
            bad.append(f"{sources[name]}: broken link: {url} (in /{name})")
        elif part and target in read and urllib.parse.unquote(part) not in read[target].ids:
            bad.append(f"{sources[name]}: broken link: {wrote.get((sources[name], url), url)}: that page has no heading with this name")
    return bad


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--edition")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--root", type=pathlib.Path, default=ROOT, help=argparse.SUPPRESS)
    args = ap.parse_args(argv)
    root = args.root.resolve()
    try:
        editions = list(toml(root / "catalog.toml", root).get("editions", {}))
        for name in editions if args.check and not args.edition else [args.edition]:
            site, out = build(root, name)
            count = sum(len(m.pages) for m in site.modules)
            into = root / "dist" if site.edition == editions[0] else root / "out" / site.edition
            if not args.check:
                shutil.rmtree(into, ignore_errors=True)
                for path, body in out.items():
                    (into / path).parent.mkdir(parents=True, exist_ok=True)
                    (into / path).write_bytes(body)
            print(f"build: {site.edition}: {len(site.modules)} modules, {count} pages, {len(out)} files"
                  + (", no fault" if args.check else f" in {into.relative_to(root).as_posix()}/"))
    except Faults as e:
        print("\n".join(f"build: {line}" for line in str(e).splitlines()), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
