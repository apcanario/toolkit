#!/usr/bin/env python3
"""Is a built site whole, and does each form of it say the same? Reads files only; what a browser must show is ui/tests/lib-docs.spec.ts.

    python3 ui/docs/check.py [FOLDER]     exit 1, and a line for each fault

The sources are read again here, and not through build.py: a fault of the build is not a fault of the check too.
"""
import json
import re
import sys
from functools import lru_cache
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from words import changed, faults as other_words  # noqa: E402

# the sections of a page of a part, in this order. A page can be without some of them
ORDER = ("The component", "The markup", "Build with AI", "Install", "Why use it", "How to use it", "React", "Get the most out of it", "Keys and access", "What it is made of", "Themes")
INLINE = {"a", "small", "strong", "em", "mark", "span", "code"}
VOID = {"area", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "wbr", "path", "circle"}


class Page(HTMLParser):
    """The addresses, the ids and the words of a page. What stands in a <template> is of a look, and has no words of ours."""

    def __init__(self, text: str):
        super().__init__(convert_charrefs=True)
        self.links, self.loads, self.ids, self.words, self.codes, self.controls, self.open = [], [], [], [], [], [], []
        self.canonical = ""     # the address that the page says it has
        self.read = ""  # what a person reads or hears: the words and the names of things. A code in a line is "`"
        self.feed(text)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag not in VOID:
            self.open.append(tag)
        if "template" not in self.open:
            for name in ("aria-label", "title", "alt", "placeholder", "label"):
                self.read += f"\n{a[name]}\n" if a.get(name) else ""
            if a.get("name") == "description":
                self.read += f"\n{a['content']}\n"
        self.read += "" if tag in INLINE else "\n"
        if "id" in a and "template" not in self.open:
            self.ids.append(a["id"])
        if tag == "a" and "href" in a:
            if not ("template" in self.open and a["href"].startswith("#")):  # in a tile a link goes to a place of the tile
                self.links.append(a["href"])
        elif a.get("rel") == "canonical":
            self.canonical = a.get("href", "")
        elif "href" in a or "src" in a:
            self.loads.append(a.get("href") or a.get("src"))
        if tag == "a" and self.open[:-1].count("a"):
            self.controls.append("a link stands in a link")
        if "code" == tag and "pre" in self.open:
            self.codes.append("")

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.open or self.open[-1] != tag:
            self.controls.append(f"</{tag}> closes <{self.open[-1] if self.open else 'nothing'}>")
        if tag in self.open:
            while self.open.pop() != tag:
                pass
        self.read += "" if tag in INLINE else "\n"

    def handle_data(self, data):
        if self.open and self.open[-1] in ("script", "style"):
            return
        if "pre" in self.open and "code" in self.open:  # a pre alone is a text of an example, as the one that the copy part copies
            self.codes[-1] += data
        self.words.append(data)
        if "template" not in self.open and "pre" not in self.open:
            self.read += "`" if "code" in self.open else data.replace("\n", " ")


# A site has 500 pages, and who changes one file and asks again (test_docs.py, 50 times) has 499 that are the same text: each text is read one time.
# The key is the whole text, so a page with one letter changed is read anew. Nobody writes to a Page after it is made. Room for four sites
page_of = lru_cache(maxsize=2048)(Page)


@lru_cache(maxsize=65536)
def flat(text: str) -> str:
    """The letters alone: a page has code and links in a line, and a capital where the guide has none."""
    return re.sub(r"[\W_]+", " ", text).strip().lower()


@lru_cache(maxsize=2048)
def parts_in(text: str) -> frozenset:
    """The parts whose pages this text names, as `parts/<part>.html"`."""
    return frozenset(re.findall(r'parts/([\w-]+)\.html"', text))


@lru_cache(maxsize=2048)
def menu_of(text: str) -> tuple[str, dict, frozenset]:
    """The menu at the side of a page, read one time and not again for each part: (its HTML, { part: the groups that have it }, {(part, the sign behind its name)})."""
    nav = m[0] if (m := re.search(r'<nav class="side".*?</nav>', text, flags=re.S)) else ""
    groups = {}
    for head, _, piece in re.findall(r"<h2><button[^>]*>([^<]*) <small>(\d+)</small></button></h2>(.*?)</section>", nav, flags=re.S):
        for part in parts_in(piece):
            groups.setdefault(part, []).append(head)
    return nav, groups, frozenset(re.findall(r'parts/([\w-]+)\.html"[^>]*>[^<]*</a>(<span class="sign [^"]*">[^<]*</span>)', nav))


def lines_of(value, skip=("examples", "status", "part", "seen", "instead", "related", "source")):
    if isinstance(value, str):
        yield value
    elif isinstance(value, dict):
        for k, v in value.items():
            if k not in skip:
                yield from lines_of(v)
    elif isinstance(value, list):
        for v in value:
            yield from lines_of(v)


def sources(ui: Path) -> dict:
    """{ part: (folder, contract, guide or None) }"""
    out = {}
    for folder in ("instruments", "parts"):
        for f in sorted((ui / "lib" / folder).glob("*.json")):
            if not f.name.endswith(".guide.json"):
                guide = f.with_name(f"{f.stem}.guide.json")
                out[f.stem] = (f.parent, json.loads(f.read_text("utf-8")), json.loads(guide.read_text("utf-8")) if guide.exists() else None)
    return out


def at_home(out: Path, at: str, text: dict, ours: dict, pages: dict, repo: str):
    """(file, what is wrong) of a site with a domain of its own: what a search engine, a robot and a link that somebody sends read there."""
    whole = {n: at + ("" if n == "index.html" else n) for n in ours}
    listed = re.findall(r"<loc>([^<]*)</loc>", (out / "sitemap.xml").read_text("utf-8")) if (out / "sitemap.xml").is_file() else []
    if sorted(listed) != sorted(whole.values()):
        yield "sitemap.xml", "does not list each page one time, at its own address"
    if f"\nSitemap: {at}sitemap.xml\n" not in text.get("robots.txt", "") or "Disallow" in text["robots.txt"]:
        yield "robots.txt", "does not lead to the sitemap, or keeps somebody out"
    if "404.html" not in pages:
        yield "404.html", "is not there"
    elif pages["404.html"].canonical or '<meta name="robots" content="noindex">' not in text["404.html"]:
        yield "404.html", "a search engine may list it"
    for name in pages:
        if '<meta name="tdm-reservation" content="1">' not in text[name]:
            yield name, "does not keep text and data mining out"
    for file in sorted((HERE / "icons").iterdir()):
        if not (out / file.name).is_file() or (out / file.name).read_bytes() != file.read_bytes():
            yield file.name, "is not the file of ui/docs/icons"
    for name in [*ours, *(n for n in pages if n == "404.html")]:
        up = "/" if name == "404.html" else "../" * name.count("/") or "./"
        asked = f"""<link rel="icon" href="{up}favicon.ico" sizes="32x32">
<link rel="icon" href="{up}icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{up}apple-touch-icon.png">
<link rel="manifest" href="{up}manifest.webmanifest">"""
        head = text[name].split("</head>")[0]
        if asked not in head or len(re.findall(r'<link rel="(?:icon|apple-touch-icon|manifest)"', head)) != 4:
            yield name, "does not ask for the icon at the root, in each of its sizes"
    for name in pages:
        told = re.findall(r'<script type="application/ld\+json">(.*?)</script>', text[name], flags=re.S)
        if name != "index.html" and told:
            yield name, "tells a search engine of the whole site, and only the home does"
        elif name == "index.html":
            about = re.search(r'<meta name="description" content="([^"]*)">', text[name])
            about, called = unescape(about[1]) if about else "", repo.split("/")[-1].replace("toolkit", "armory")
            want = {"@context": "https://schema.org", "@graph": [
                {"@type": "WebSite", "url": at, "name": called, "description": about, "inLanguage": "en"},
                {"@type": "SoftwareSourceCode", "name": called, "url": at, "description": about.split(". ")[0] + ".", "codeRepository": f"https://github.com/{repo}", "license": "https://opensource.org/license/mit"}]}
            try:
                same = len(told) == 1 and told[0] in text[name].split("</head>")[0] and json.loads(told[0]) == want
            except ValueError:
                same = False
            if not same:
                yield name, "does not tell a search engine what it tells a person: its name, its description, its address, its licence and where the code is"
    for name, page in ours.items():
        if page.canonical != whole[name]:
            yield name, f"says that its address is {page.canonical!r}"
        said = dict(re.findall(r'<meta property="og:([\w:]+)" content="([^"]*)">', text[name]))
        title, about = re.search(r"<title>([^<]*)</title>", text[name]), re.search(r'<meta name="description" content="([^"]*)">', text[name])
        if not title or not about or [unescape(said.get(k, "")) for k in ("title", "description", "url")] != [unescape(title[1]), unescape(about[1]), whole[name]]:
            yield name, "a link to it does not show its title, its description and its address"
        picture = said.get("image", "")
        if not picture.startswith(at) or not (out / picture[len(at):]).is_file() or not said.get("image:alt"):
            yield name, "a link to it has no picture, or no words for the picture"
    for name in [*ours, *(n for n in pages if n == "404.html")]:
        if "https://pedrocanario.info/privacy.html" not in pages[name].links:
            yield name, "does not lead to the privacy page"


def faults(out: Path, ui: Path = HERE.parent, found: bool = False, taken: dict | None = None) -> list:
    """found: the site was built for search engines too. taken: {repo, tag} of a version, when it is docs/ of ui/product/build.py: there each page says that version, and a folder in an example has the name of the product. A folder with a CNAME is served at the root of that domain."""
    far = f"Version {taken['tag'].removeprefix('ui-v')}." if taken else "Version 0, in work"
    named = (lambda code: re.sub(r"(?<![\w/-])toolkit(?=/ui/)", taken["repo"].split("/")[-1], code)) if taken else (lambda code: code)
    bad, parts = [], sources(ui)
    say = lambda file, what: bad.append(f"{file}: {what}")
    text = {p.relative_to(out).as_posix(): p.read_text("utf-8") for p in out.rglob("*") if p.suffix in (".html", ".md", ".txt", ".json", ".css", ".js") and "/fonts/" not in p.as_posix()}
    pages = {n: page_of(t) for n, t in text.items() if n.endswith(".html")}
    at = f"https://{(out / 'CNAME').read_text('utf-8').strip()}/" if (out / "CNAME").is_file() else ""
    lost = "404.html" if at else ""  # GitHub Pages gives it in any folder: its addresses begin at the root, and it is no page of the menu
    ours = {n: p for n, p in pages.items() if not n.startswith("try/") and n != lost}
    anchors = {n: {re.sub(r"[^a-z0-9]+", "-", h.lower()).strip("-") for h in re.findall(r"^#+ (.*)$", t, flags=re.M)} for n, t in text.items() if n.endswith(".md")}

    top, stands = out.resolve(), {}  # (folder of the page, path) -> the name of the file in the site, None when it is not there. For this one call

    def stands_at(folder, path):
        if (folder, path) not in stands:
            there = (out / folder).joinpath(path).resolve()
            stands[folder, path] = there.relative_to(top).as_posix() if there.is_file() else None
        return stands[folder, path]

    def leads(file, to):
        """null: it leads somewhere. Else what is wrong."""
        if re.match(r"(?:https?|mailto):", to):
            return None
        if file == lost and not to.startswith(("#", "data:")):
            if not re.match(r"/(?!/)", to):
                return "does not begin at the root: this page comes in any folder"
            to = to[1:]
        elif to.startswith("/"):
            return "begins at the root: the site can stand in any folder"
        path, _, mark = unquote(to).partition("#")
        name = stands_at(file.rpartition("/")[0], path.split("?")[0]) if path else file
        if name is None:
            return "is not there"
        if mark and (mark not in pages[name].ids if name in pages else mark not in anchors.get(name, ()) and name.endswith(".md")):
            return "names a place that the page does not have"
        return None

    for name, page in pages.items():
        for to in page.links + page.loads:
            if not to.startswith("data:") and (why := leads(name, to)) and not (name.startswith("try/") and to in page.links):  # the link of a bad example can be a bad one
                say(name, f'"{to}" {why}')
        for to in page.loads:
            if re.match(r"(?:https?:)?//", to):
                say(name, f'"{to}" is of another host')
        for i in {i for i in page.ids if page.ids.count(i) > 1}:
            say(name, f'the id "{i}" is there two times')
    for name in pages:
        if ('<meta name="robots" content="noindex, nofollow">' in text[name]) == found:
            say(name, "says noindex, and the site is to be found" if found else "a search engine may list it: it has no noindex")
    if at:
        for what in at_home(out, at, text, ours, pages, taken["repo"] if taken else "apcanario/toolkit"):
            say(*what)
    else:
        for name in ("robots.txt", *(p.name for p in out.glob("*sitemap*"))):
            if (out / name).exists():
                say(name, "names the address of a site that nothing links to")
    for name in [*ours, *(n[:-5] + ".md" for n in ours)]:
        if far not in text.get(name, far):
            say(name, "does not say how far the site is")
    for name, page in ours.items():
        for what in page.controls:
            say(name, what)
        if name[:-5] + ".md" not in text:
            say(name, "has no twin in Markdown")
        if len(re.findall(r"<h1\b", text[name])) != 1:
            say(name, "a page has one h1")
        if len(re.findall(r'<figure class="code(?: long)?">', text[name])) != text[name].count('class="copy" aria-label'):
            say(name, "a code with no button to copy it")
        if not re.search(r'<link rel="alternate" type="text/markdown"', text[name]):
            say(name, "does not name its twin")
        for line in {line for line in page.read.split("\n") for line in other_words(line)}:
            say(name, f'says "part" or "look" to a reader, and it is a component or a theme: "{line}"')
        up = "../" * name.count("/")
        nav, home = menu_of(text[name])[0], re.search(rf'<a class="home"[^>]* href="{re.escape(up)}index\.html"[^>]*>', text[name])
        if not home or ('aria-current="page"' in home[0]) != (name == "index.html"):
            say(name, "its name does not lead home, or does not say that this is the home")
        heads = re.findall(r'<button type="button" data-el="head" aria-expanded="(true|false)"[^>]*>([^<]*)</button>(.*?)</div>', nav, flags=re.S)
        if [h for _, h, _ in heads] != ["Get started", "Components", "Themes"] or any((is_open == "true") != ('aria-current="page"' in inside) for is_open, _, inside in heads):
            say(name, "the section of this page is not the one that is open in the menu")
        if nav.count('aria-current="page"') != (name != "index.html") or name != "index.html" and f'href="{up}{name}" aria-current="page"' not in nav:
            say(name, "is not marked in the menu")
    for name, t in text.items():
        if name.endswith((".css", ".js")) and not name.startswith("try/") and re.search(r"""(?:@import|url\()\s*["']?(?:https?:)?//|fetch\(\s*["'`]https?:""", t):
            say(name, "asks another host")
        if name.endswith(".md") or name == "llms.txt":
            prose = re.sub(r"^(`{3,}).*?^\1$", "", t, flags=re.M | re.S)
            for to in re.findall(r"(?<!`)\[[^\]]+\]\(([^)]+)\)", re.sub(r"`[^`\n]+`", "`", prose)):
                if why := leads(name, to):
                    say(name, f'"{to}" {why}')
            if re.search(r"\{\{\w+\}\}", prose):  # as build.py fills it; an object in JSX has two braces too
                say(name, "a place that nobody filled")
            for line in other_words(re.sub(r"\]\([^)]*\)", "]", prose)):
                say(name, f'says "part" or "look" to a reader, and it is a component or a theme: "{line}"')

    data = json.loads(text.get("parts.json", "{}") or "{}")
    listed = {p["part"]: p for p in data.get("parts", [])}
    search = json.loads(text.get("search.json", "[]"))
    groups = json.loads((ui / "lib" / "groups.json").read_text("utf-8"))
    far_as = json.loads((ui / "lib" / "states.json").read_text("utf-8"))
    signs, coming = {s: f'<span class="sign {s}">{one["name"]}</span>' for s, one in far_as["states"].items()}, [c for c in far_as["coming"] if c["part"] not in parts]
    for s, one in far_as["states"].items():
        for file, line in (("components.html", f'{signs[s]} {one["means"]}'), ("components.md", f'({one["name"]}) {one["means"]}')):
            if line not in text.get(file, ""):
                say(file, f"does not say what {one['name']} means")
    if data.get("states") != far_as["states"] or data.get("coming") != coming:
        say("parts.json", "has other states than states.json")
    for c in coming:
        word = c["part"].replace("-", " ").capitalize()
        if f'<strong>{word}</strong> {signs.get(c["state"])}</p>' not in text.get("components.html", "") or c["is"] not in text.get("components.md", ""):
            say("components.html", f"does not say how far {c['part']} is, which is planned")
    pieces = {file: [(piece.split("\n", 1)[0], piece) for piece in re.split(r"^#+ ", text.get(file, ""), flags=re.M)] for file in ("components.md", "llms.txt", "SKILL.md")}  # each heading with what stands under it
    under = lambda file, part, name: any(re.search(rf"^- (?:\*\*)?\[[^\]]+\]\(parts/{part}\.md\)", piece, flags=re.M) for head, piece in pieces[file] if head == name)
    if [(g["group"], g["name"]) for g in data.get("groups", [])] != list(groups.items()):
        say("parts.json", "has other groups than groups.json")
    menus = {name: menu_of(text[name]) for name in ours}
    many = {name: sum(contract.get("group") == g for _, contract, _ in parts.values()) for g, name in groups.items()}
    for name, (menu, _, _) in menus.items():
        if (said := re.findall(r"<h2><button[^>]*>([^<]*) <small>(\d+)</small>", menu)) != [(g, str(n)) for g, n in many.items()]:
            say(name, f"its menu does not say how many components each group has: {said}")
    for part, (folder, contract, guide) in parts.items():
        page, twin = f"parts/{part}.html", f"parts/{part}.md"
        if page not in ours or twin not in text:
            say(page, "is not there")
            continue
        for name, words in ((page, flat(" ".join(ours[page].words))), (twin, flat(re.sub(r"\]\([^)]*\)", "]", text[twin]).replace("\\", "")))):
            for value, of in (({k: v for k, v in contract.items() if k not in ("group", "tile", "types")}, "contract"), (guide, "guide")):
                for line in lines_of(value) if value else []:
                    if flat(changed(line)) not in words:
                        say(name, f'the line of the {of} is not there: "{line}"')
        if part not in listed or listed[part]["contract"] != contract or listed[part]["guide"] != guide:
            say("parts.json", f"{part} is not what the contract and the guide say")
        state = guide["status"].get("state") if guide else "progress"
        if state not in signs:
            say(page, f"has no state: `status.state` in {part}.guide.json is {state!r}, and not one of {', '.join(signs)} (ui/lib/states.json)")
        else:
            for name, at in [("components.html", rf'parts/{part}\.html">[^<]*</a> SIGN</p>'), (page, r"<h1[^>]*>[^<]*</h1>\s*<p>SIGN</p>")]:
                if not re.search(at.replace("SIGN", re.escape(signs[state])), text[name]):
                    say(name, f"does not say that {part} is {far_as['states'][state]['name']}")
            for name in ours:
                if (part, signs[state]) not in menus[name][2]:
                    say(name, f"does not say that {part} is {far_as['states'][state]['name']}")
        above = text[page].split('<main', 1)[1].split('</main>')[0].split('<section id="live"')[0]  # in a live part a heading is of the part
        for name, order in ((page, re.findall(r"<h2\b[^>]*>(.*?)</h2>", above, flags=re.S)), (twin, re.findall(r"^## (.*)$", re.sub(r"^(`{3,}).*?^\1$", "", text[twin], flags=re.M | re.S), flags=re.M))):
            if order != [h for h in ORDER if h in order] or not {"Install", "What it is made of", "Themes"} <= set(order):
                say(name, f"has another order than the other pages: {', '.join(order)}")
        if '<section id="live"' in text[page] and not text[page].index('id="contract"') < text[page].index('id="looks"') < text[page].index('<section id="live"'):
            say(page, "the looks do not come last")
        for file in ("components.html", "which.html", "components.md", "which.md", "llms.txt", "SKILL.md"):
            if f"parts/{part}.{'html' if file.endswith('.html') else 'md'}" not in text.get(file, ""):
                say(file, f"does not name {part}")
        for file in ("components.md", "llms.txt", "SKILL.md"):  # in its group, and in no other one
            if (at := [n for n in groups.values() if under(file, part, n)]) != [groups.get(contract.get("group"))]:
                say(file, f"has {part} in {', '.join(at) or 'no group'}")
        for name in ours:
            if menus[name][1].get(part, []) != [groups.get(contract.get("group"))]:
                say(name, f"its menu has {part} in another group")
        if not any(e["to"] == page and e["group"] == groups.get(contract.get("group")) for e in search if "group" in e):
            say("search.json", f"does not find {part}")
        if listed.get(part) != json.loads(text.get(f"parts/{part}.json", "null")):
            say(f"parts/{part}.json", "is not what parts.json says of it")
        for name in ours:
            if part not in parts_in(text[name]):
                say(name, f"its list of parts has no {part}")
        have = {"./lib/" + f for f in listed.get(part, {}).get("files", [])}
        for e in (guide or {}).get("examples", []):
            code, alone = named((folder / e["markup"]).read_text("utf-8").strip()), text.get(f"try/{e['markup']}", "")
            if code not in alone:
                say(f"try/{e['markup']}", "is not the example, byte for byte")
            if code not in [c.rstrip("\n") for c in ours[page].codes] or code not in text[twin] or code not in [x["code"] for x in listed.get(part, {}).get("examples", [])]:
                say(page, f"the code of {e['markup']} is another one")
            if (lost := set(re.findall(r"""["'](\./lib/[^"']+)["']""", code)) - have):
                say(page, f"“Install” does not bring {', '.join(sorted(lost))}, and {e['markup']} needs it")
            box = re.search(rf'<section class="example( bad)?">(?:(?!<section).)*?try/{re.escape(e["markup"])}"', text[page], flags=re.S)
            if not box or bool(box[1]) == e["good"] or f"<strong>{'Good.' if e['good'] else 'Not so.'}" not in box[0]:
                say(page, f"{e['markup']} is not marked as {'good' if e['good'] else 'bad'}")
        if not all(f'../try/lib/{f}"' in text[page] for f in listed.get(part, {}).get("files", [])):
            say(page, "“Install” does not name all files")
        for line in (guide or {}).get("not_when", []):
            to = line["instead"].split(":")[0]
            if to in parts and f'href="../parts/{to}.html' not in text[page]:
                say(page, f"does not lead to {to}")
    for f in sorted((ui / "lib").rglob("*")):
        if f.suffix in (".js", ".css"):
            copy = out / "try" / "lib" / f.relative_to(ui / "lib")
            if not copy.is_file() or copy.read_bytes() != f.read_bytes():
                say(f"try/lib/{f.relative_to(ui / 'lib').as_posix()}", "is not the file of the library")
    if (out / "ready").is_dir():  # what an agent copies that has no Python
        ready = json.loads((out / "ready" / "files.json").read_text("utf-8"))
        if set(ready["components"]) != set(parts):
            say("ready/files.json", "has not the components of the library")
        # what the base draws in a look has no script there: ui/lib/draw/ comes with the component
        by_hand = lambda look, one: any("data-cell=" in f.read_text("utf-8") for m in one["markup"] if (f := out / "ready" / look / "markup" / f"{m}.txt").is_file())
        for look, of in ready["themes"].items():
            wanted = [*(f"ready/{look}/{f}" for f in of["files"]), *(f"ready/{look}/{f}" for part, one in ready["components"].items() if part not in of["not_drawn"] for f in [*(one["look"] if by_hand(look, one) else []), *(f"markup/{m}.txt" for m in one["markup"])])]
            for file in [*wanted, *(f"try/lib/{f}" for one in ready["components"].values() for f in one["lib"])]:
                if not (out / file).is_file():
                    say(file, "is not there, and ready/files.json names it")
            sheet = text.get(f"ready/{look}/look.css", "")
            if "@import" in sheet:
                say(f"ready/{look}/look.css", "asks for a file that nobody copies")
            for file in set(re.findall(r"url\([\"']?((?!data:)[^)\"'#]+)", sheet)) - set(of["files"]):
                say(f"ready/{look}/look.css", f"needs {file}, and ready/files.json does not name it")
        for file in ("llms.txt", "SKILL.md"):
            if missing := [n for n in ready["themes"] if f"`{n}`" not in text.get(file, "")]:
                say(file, f"does not name the theme {', '.join(missing)}")
    starters = json.loads((ui / "gallery" / "board.json").read_text("utf-8")).get("starters", [])  # what a new look begins from: no switch has it
    for look in [p.parent for folder in ("fronts", "concepts") for p in (ui / folder).glob("*/app.toml") if p.parent.name not in starters]:
        for file in ("look.css", "page.css", "tabs.json"):
            if not (out / "looks" / look.name / file).is_file():
                say(f"looks/{look.name}/{file}", "is not there")
        if f'data-value="{look.name}"' not in text.get("index.html", "") and f'value="{look.name}"' not in text.get("index.html", ""):
            say("index.html", f"has no switch for the look {look.name}")
    return bad


if __name__ == "__main__":
    at = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "out" / "site"
    bad = faults(at, found=(at / "CNAME").is_file())
    print("\n".join(bad) or "each page is whole")
    sys.exit(1 if bad else 0)
