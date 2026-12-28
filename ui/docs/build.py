#!/usr/bin/env python3
"""The documentation site of the library, made from what is there: contracts, guides, examples, looks, engines and the changelog.

    python3 ui/docs/build.py [FOLDER]        writes the site (ui/docs/out/site when no folder is named)
    python3 ui/docs/build.py --ui <ui>       from another copy of ui/: a pinned one, or a test

A new part, guide, look, engine or page in pages/ comes in with no change here. How it works, and the form of a page by hand: README.md.
Python 3.11 and the standard library, no Node. A site with a frame of its own calls `write_site(ui, out)`: every address in it is relative.
"""
import argparse
import importlib.util
import inspect
import json
import re
import shutil
import subprocess
import sys
from dataclasses import replace
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from blocks import Box, Code, Fold, H, Link, List, Live, P, Pre, Quiet, Sign, Strong, Table, Terms, Views, begin, html, inline, markdown, plain, read, said, slug, words  # noqa: E402

REPO = "https://github.com/apcanario/toolkit"
KIT = "make-your-kit.html"      # the page of ui/make/: an app of its own in this frame
TITLE, CLAIM = "armory", "Parts that no standard kit has, each in many looks."
FOLDERS = ("instruments", "parts")  # of ui/lib/. Where a part stands is its `group`, a field of its contract; ui/lib/groups.json has the groups, their names and their order
BY_HAND = {"foundations": "Foundations", "install": "Install", "make-a-look": "Make a look"}  # pages/<name>.md; one that is missing says so
# the keys of a contract, and what the page calls them. One that is not here comes with its own name, under Elements
NAMES = {"elements": "Elements", "opener": "What opens it", "layout": "Layout", "order": "Order", "states": "States", "events": "Events", "calls": "Calls", "gestures": "Gestures", "release": "When a finger goes up", "rule": "The rule", "browser": "What the browser does",
         "sets": "The library writes", "controlled": "When your app draws the state (data-controlled)", "front_draws": "A look draws", "library_never": "The library never", "also": "It is also"}
# what other kits and people call a part, for the search alone: no page shows it
ALSO = {"act-on-many": "bulk actions batch actions selection bar contextual action bar action bar for selected", "alert": "banner callout notice", "breadcrumbs": "breadcrumb trail path you are here", "button": "cta", "checkbox": "tick box", "choice": "segmented control chips button group", "combobox": "autocomplete typeahead searchable select dropdown with search lookup suggestions", "count": "badge notification dot counter unread bubble indicator number of new", "person": "avatar initials profile picture user photo persona face pile avatar group", "cut-words": "truncate truncation ellipsis show more show less read more line clamp overflow text expandable", "contents": "toc table of contents scrollspy", "continue": "resume bookmark", "copy": "clipboard", "danger": "destructive confirm", "dialog": "modal popup window confirm alert dialog overlay", "date-range": "date range picker daterange calendar start end from to period datepicker", "dial": "knob rotary volume", "edit-in-place": "inline edit editable text click to edit rename quick edit",
        "disclosure": "accordion collapse expander", "drawer": "burger hamburger menu sidebar offcanvas", "field": "text input", "field-extras": "input group addon prefix suffix affix unit currency show password reveal eye", "form-steps": "wizard stepper steps multi step form multi-step progress tracker progress indicator checkout onboarding", "page-head": "page header title bar heading actions subheader hero", "small-question": "popconfirm popover confirm confirmation bubble are you sure delete confirm", "open-rows": "expandable rows row expansion row details nested row master detail accordion table collapsible", "own-columns": "column resize resizing reorder columns show hide columns column picker column chooser visibility table settings customize view", "cells-to-edit": "editable cells editable table inline edit grid spreadsheet data entry excel edit cell datagrid", "huge-table": "virtual table virtualized virtualised virtual scroll infinite scroll windowing large data big table thousands of rows data grid", "list-to-select": "listbox list box selectable list master detail list view inbox single select sidebar list", "move-by-hand": "drag and drop reorder sortable list sort by hand rearrange rank drag handle", "tree": "tree view treeview file explorer folders hierarchy nested list outline", "large-number": "statistic stat kpi metric figure number card big number trend dashboard tile", "history": "timeline activity log audit log audit trail activity feed changes events", "two-panes": "splitter split pane resizable panels resizer divider master detail", "form": "long form fieldset validation error summary two columns required", "glossary": "terms definitions vocabulary description list", "help-button": "toggletip infotip info button contextual help question mark more information", "ladder": "stepper wizard progress tracker steps of a process", "gallery": "lightbox carousel slideshow", "many-tabs": "overflow tabs scrollable tabs tab bar more tabs", "menu": "dropdown actions kebab", "multiselect": "multi select picker checkbox list pick many", "number-field": "stepper spinner spinbutton spin button quantity numeric input counter plus minus increment", "nothing-here": "empty state blank slate no results no data placeholder", "pager": "previous next", "pagination": "page numbers paging paginator pages of a table rows per page", "pick-rows": "row selection selectable rows select all bulk select multi select table checkbox column", "popover": "popup flyout dropdown panel hovercard", "progress": "loading bar progressbar percent upload determinate indeterminate", "questions": "faq quiz", "record-facts": "description list key value pairs descriptions details labeled value properties", "range-slider": "dual slider two thumbs double slider min max price range multi thumb", "right-click": "context menu contextmenu secondary click shortcut menu", "search": "searchbox", "select": "dropdown listbox",
        "side-nav": "side navigation side menu sidebar navigation rail app menu left nav", "sheet": "bottom sheet action sheet", "side-panel": "side sheet details pane inspector master detail aside split view", "slider": "range volume", "state": "status label lozenge status light status indicator health badge", "split-button": "combo button button with menu main action", "switch": "toggle", "switch-field": "toggle in a form checkbox boolean setting", "table": "comparison table", "table-bar": "table toolbar filter bar search bar active filters applied filters", "tag": "chip label pill badge token removable filter", "tag-field": "tag picker tags input chips input token field multi select with chips tokenizer", "theme": "dark mode light mode", "toast": "snackbar notification", "toolbar": "action bar command bar button group overflow", "tooltip": "hint hover bubble title", "upload": "file uploader dropzone drop zone drag and drop attachment attach files file input", "top-bar": "app bar header navbar navigation bar masthead", "waiting": "spinner loader loading indicator activity busy throbber", "work-table": "data grid data table datagrid row actions sticky columns fixed columns frozen columns sortable", "wide": "horizontal scroll"}
TABS = [("Elements", None), ("States", ["states"]), ("Events", ["events", "calls"]), ("Rules", ["library_never", "sets", "controlled", "front_draws"])]
ELSEWHERE = {"part", "group", "tile", "source", "keys", "gestures"}  # shown in another place of the page
# the parts beside the board that a page shows live, by the file of a look that draws them, and the height of each tile. In the order in which their scripts need each other
SHEETS = {"reader": {"contents": 210, "reader": 300, "drawer": 360, "continue": 104, "wide": 150, "copy": 176, "theme": 104, "questions": 270}, "extra": {"tiles": 288, "gallery": 404}}
NOT_WRITTEN = "The guide of this part is in work. What it does is complete below: it comes from its contract."


def board_of(ui: Path):
    """ui/gallery/board_build.py of that copy, with the two files that it loads by their names. It leaves no name behind, so another copy can be loaded after it."""
    names, path = ("board_build", "board_still", "board_foundations"), list(sys.path)
    was = {n: sys.modules.pop(n) for n in names if n in sys.modules}
    try:
        spec = importlib.util.spec_from_file_location(names[0], ui / "gallery" / "board_build.py")
        module = sys.modules[names[0]] = importlib.util.module_from_spec(spec)
        sys.path.insert(0, str(ui / "gallery"))
        spec.loader.exec_module(module)
    finally:
        sys.path[:] = path
        for n in names:
            sys.modules.pop(n, None)
        sys.modules.update(was)
    return module


def pretty(name: str) -> str:
    return name.replace("-", " ").capitalize()


# ---- reading ---------------------------------------------------------------------------------------------------------------------------

class Part:
    def __init__(self, name: str, folder: Path, kit, board):
        self.name, self.word, self.folder, self.instrument = name, pretty(name), folder, folder.name == "instruments"
        self.contract = json.loads((folder / f"{name}.json").read_text("utf-8"))
        self.group = self.contract["group"]
        guide = folder / f"{name}.guide.json"
        self.guide = json.loads(guide.read_text("utf-8")) if guide.exists() else None
        self.bare = (folder / f"{name}.html").read_text("utf-8").strip() if (folder / f"{name}.html").exists() else ""
        self.examples = [{**e, "code": (folder / e["markup"]).read_text("utf-8").strip()} for e in (self.guide or {}).get("examples", [])]
        # what the page shows live: the part itself, or each instrument that is made of it; a meter is seen in the fader
        played = {n: kit.parts_of(board.ui, n) for n in board.played}
        self.played = [n for n, of in played.items() if of[0] == name] or [n for n, of in played.items() if name in of]
        self.elsewhere = []  # the examples of its forms that stand on the page of another part (Library)
        self.sheet, self.high = next(((sheet, parts[name]) for sheet, parts in SHEETS.items() if name in parts), ("look", 0))
        self.beside = self.sheet != "look"
        self.in_grid = name in board.bare or self.beside

    @property
    def page(self) -> str:
        return f"parts/{self.name}.html"

    @property
    def one(self) -> str:
        return (self.guide or {}).get("is", "")

    @property
    def state(self) -> str:
        """A key of ui/lib/states.json. The one field is `status.state` of the guide; a part whose guide is not written is in progress."""
        return self.guide["status"].get("state", "") if self.guide else "progress"


def imported(lib: Path, wait: list) -> list:
    """These scripts of ui/lib/ with all that they import."""
    found = []
    while wait:
        file, *wait = wait
        if file not in found:
            found.append(file)
            wait += [(lib / file).parent.joinpath(m).resolve().relative_to(lib.resolve()).as_posix() for m in re.findall(r"^(?:import|export)\b[^'\n]*'(\.[^']+\.js)'", (lib / file).read_text("utf-8"), flags=re.M)]
    return found


def script_of(lib: Path, name: str) -> str:
    return next((f for f in (f"{name}.js", f"instruments/{name}.js") if (lib / f).exists()), "")


def taken(lib: Path, part) -> list:
    """The names for ui/take.py: the part, and the parts that its examples have beside it, those too that show a form of it on another page."""
    also = [m for e in [*part.examples, *part.elsewhere] for m in re.findall(r"^import\b[^'\n]*'\./lib/(?:instruments/)?([\w-]+)\.js'", e["code"], flags=re.M)]
    return [n for n in dict.fromkeys([part.name, *also]) if n != "core" and (script_of(lib, n) or (lib / f"{n}.css").exists())]  # a part with no script can have a layout


def files_of(lib: Path, names: list) -> list:
    """The scripts and the styles that ui/take.py brings for these names: a test holds the two equal. take.py adds the contract, the guide and the licence."""
    js = imported(lib, [s for n in names if (s := script_of(lib, n))] or (["core.js"] if names else []))
    if any(f.startswith("instruments/") for f in js):  # it brings this one with each instrument
        js += [f for f in ("instruments/frames.js",) if f not in js and (lib / f).exists()]
    css = ["lib.css"] + (["instruments/instruments.css"] if any(f.startswith("instruments/") for f in js) else []) + sorted({f"{n}.css" for n in [*(f[:-3] for f in js), *names] if (lib / f"{n}.css").exists()})
    return sorted(js, key=lambda f: (f != "core.js", f)) + css


def calls_of(lib: Path, part) -> str:
    """The line that brings the functions that the contract names under `calls`."""
    file = script_of(lib, part.name)
    if not file or not part.contract.get("calls"):
        return ""
    named, out = set(re.findall(r"\b(\w+)\(", " ".join(part.contract["calls"]))), []
    for source in dict.fromkeys((file, "core.js")):
        code = (lib / source).read_text("utf-8")
        has = [n for n in re.findall(r"^export (?:async )?(?:const|let|function) (\w+)", code, flags=re.M) if n in named]
        if has:
            out.append(f"import {{ {', '.join(has)} }} from './lib/{source}';")
            named -= set(has)
    return "\n".join(out)


def changelog(ui: Path) -> list:
    """The entries that speak of the library: [{ date, title, lines }], the newest first. ui/CHANGELOG.md when the library has one of its own."""
    file = next((f for f in (ui / "CHANGELOG.md", ui.parent / "CHANGELOG.md") if f.exists()), None)
    out = []
    for text in re.split(r"^## ", file.read_text("utf-8"), flags=re.M)[1:] if file else []:
        head, _, body = text.partition("\n")
        m = re.match(r"(?:\[?v?[\d.]+\]? *[—-] *)?(\d{4}-\d\d-\d\d)(?: *[—-] *(.*))?$", head.strip())
        lines = [re.sub(r"\s*\n\s*", " ", x).strip() for x in re.split(r"^- ", body, flags=re.M)[1:]]
        if m and (file.parent == ui or re.search(r"\bui/(?:lib|fronts|concepts|gallery|take|docs|guide)", body)):
            title = re.sub(r"\s*\(no version\)$", "", m[2] or head.strip())
            out.append({"date": m[1], "title": re.sub(r"^(?:Steps?|After step) [^:]*: *", "", title), "lines": lines})
    return [{**e, "title": e["title"][:1].upper() + e["title"][1:]} for e in out]


def named_in(entry: dict, part: Part) -> bool:
    """A standard part has the name of a common word: then only its file, or its name as code, counts."""
    text, name = " ".join([entry["title"], *entry["lines"]]), re.escape(part.name)
    return bool(re.search(rf"`{name}`|\b{name}\.(?:js|json|html|css)\b", text) or part.instrument and re.search(rf"\b{name.replace(chr(92) + '-', '[ -]')}s?\b", text, flags=re.I))


class Library:
    """All that the pages are made of."""

    def __init__(self, ui: Path, found: bool = False, commit: str | None = None):
        self.ui, self.lib, self.kit = ui, ui / "lib", board_of(ui)
        self.commit = commit_of(ui) if commit is None else commit
        self.robots = "" if found else '<meta name="robots" content="noindex, nofollow">\n'
        board = self.kit.read(ui, check=False)
        # a look that a person can take comes first: the pages are dressed in it, and the board begins with the first one
        self.first = next((k for k in board.looks.values() if k.invented), next(iter(board.looks.values())))
        self.board = replace(board, looks={self.first.name: self.first, **board.looks})
        line = lambda f: re.sub(r"\s*\n\s*", "", f.read_text("utf-8"))
        # what has no data-el there is of the app (a text, a picture): board.js leaves it when the look changes
        own = lambda html: re.sub(r"<(?!/)(?![^>]* data-el=)([a-z][a-z0-9]*)", r"<\1 data-own", html)
        self.beside = {n: own(line(self.lib / "parts" / f"{n}.html")) for parts in SHEETS.values() for n in parts if (self.lib / "parts" / f"{n}.html").exists() and all((k.folder / "markup" / f"{n}.html").exists() for k in self.board.looks.values())}
        for k in self.board.looks.values():
            k.markup.update({n: line(k.folder / "markup" / f"{n}.html") for n in self.beside})
        self.groups = json.loads((self.lib / "groups.json").read_text("utf-8"))
        self.parts = sorted((Part(f.stem, self.lib / g, self.kit, self.board) for g in FOLDERS for f in sorted((self.lib / g).glob("*.json")) if not f.name.endswith(".guide.json")),
                            key=lambda p: (list(self.groups).index(p.group), p.word))
        self.by = {p.name: p for p in self.parts}
        for p in self.parts:
            if p.beside and p.name not in self.beside:  # a look does not draw it yet
                p.beside = p.in_grid = False
        far = json.loads((self.lib / "states.json").read_text("utf-8"))
        self.states, self.coming = far["states"], [c for c in far["coming"] if c["part"] not in self.by]  # one that is built has its contract, and its line counts no more
        engines = next((f for f in (ui / "engines", ui.parent / "engines") if f.is_dir()), None)
        self.engines = [json.loads(f.read_text("utf-8")) for f in sorted(engines.glob("*/*.json")) if f.stem == f.parent.name] if engines else []
        self.changes = changelog(ui)
        by_hand = next(f for f in (ui / "docs" / "pages", HERE / "pages") if f.is_dir())
        pages = {f.stem: f.read_text("utf-8") for f in sorted(by_hand.glob("*.md"))}
        self.skill = pages.pop("skill")
        self.pages = {n: pages.pop(n, None) for n in BY_HAND} | pages
        # a pinned copy without ui/make or ui/product has no such page: a kit goes out, and only the product knows what may not go with it
        self.kits = (ui / "make" / "build.py").is_file() and (ui / "product" / "looks.json").is_file() and (ui / "take.py").is_file()
        # who sends a person to a part: { part: [(from, the line of not_when)] }
        self.sent = {}
        for p in self.parts:
            for line in (p.guide or {}).get("not_when", []):
                self.sent.setdefault(line["instead"].split(":")[0], []).append((p, line))

        for p in self.parts:
            if len(p.played) > 1:
                p.elsewhere = [found[1] for n in p.played if (found := example_of(self, p, n)) and found[0] is not p]

    def stand(self, twin: bool = False) -> str:
        """The line at the foot of each page and of its twin: how far this is, and which commit it shows."""
        if not self.commit:
            return "Version 0, in work."
        short, to = self.commit[:7], f"{REPO}/commit/{self.commit}"
        return f"Version 0, in work. Commit [{short}]({to})." if twin else f'Version 0, in work. Commit <a href="{to}">{short}</a>.'

    def sign(self, state: str) -> Sign:
        """The mark of a state, the same in the menu, in the list and on the page. A state that states.json does not have is seen, and check.py is red."""
        return Sign(self.states[state]["name"], state) if state in self.states else Sign("No state", "none")

    def of(self, group: str) -> list:
        return [p for p in self.parts if p.group == group]


# ---- the pieces of a page ----------------------------------------------------------------------------------------------------------------

def instead(lib: Library, name: str, up: str) -> list:
    """Where `instead` sends a person: words, and a link when it is a part."""
    if name == "none":
        return ["Nothing here"]
    if name.startswith("native:"):
        return ["The native ", Code("<" + name[7:].replace("[", " ").rstrip("]") + ">")]
    part, _, form = name.partition(":")
    if part not in lib.by:
        return [pretty(part)]
    return [Link(f"{lib.by[part].word}: {form}" if form else lib.by[part].word, f"{up}parts/{part}.html" + ("#forms" if form else ""))]


def seen(line: str) -> list:
    """The source of a case. A file of an app is a link to it at that commit."""
    app, plan, aria = re.fullmatch(r"([\w.-]+) (\S+): (.+), at ([0-9a-f]{7,40})", line), re.fullmatch(r"(docs/plans/\S+\.md), (.+)", line), re.fullmatch(r"WAI-ARIA pattern (\S+)", line)
    if app:
        return ["Seen in ", Link(f"{app[1]} {app[2]}", f"https://github.com/apcanario/{app[1]}/blob/{app[4]}/{app[2]}"), ": ", *said(app[3])]
    if plan:
        return ["Seen in ", Link(plan[1].split("/")[-1], f"{REPO}/blob/main/{plan[1]}"), ", ", *said(plan[2])]
    if aria:
        return ["A pattern of ", Link(f"WAI-ARIA: {aria[1]}", f"https://www.w3.org/WAI/ARIA/apg/patterns/{aria[1]}/")]
    return ["Seen in ", *said(line)]


def of_contract(value) -> list:
    """A value of a contract as blocks, whatever its form is."""
    if isinstance(value, dict):
        return [Terms([(said(k), said(v if isinstance(v, str) else json.dumps(v, ensure_ascii=False)) if v else "as it is") for k, v in value.items()])] if value else [P("None.")]
    if isinstance(value, list):
        return [List([said(v if isinstance(v, str) else json.dumps(v, ensure_ascii=False)) for v in value])]
    return [P(said(str(value)))]


def contract(part: Part, line: str) -> Views:
    """line: how a script gets the functions of `calls`."""
    c, views = part.contract, []
    known = {k for _, keys in TABS if keys for k in keys} | ELSEWHERE
    for name, keys in TABS:
        blocks = []
        for k in keys or ["elements", *(k for k in c if k not in known and k != "elements")]:
            if k in c and (c[k] or k == "events"):
                if NAMES.get(k) != name:
                    blocks.append(H(4, NAMES.get(k, pretty(k.replace("_", "-")))))
                blocks += of_contract(c[k])
                if k == "calls" and line:
                    blocks.append(Pre(line, "", "js"))
        if blocks:
            views.append((name, blocks))
    return Views("Contract", views)


def lines(title: str, items: list, name: str = "", kind: str = "") -> list:
    return [H(3, title, name), List([said(begin(i)) for i in items], kind=kind)] if items else []


def example_id(e: dict) -> str:
    """The place of an example: its heading, so that it is the same in the twin."""
    return slug(said(begin(e["name"])))


def example(part: Part, e: dict, up: str, first: bool = False) -> list:
    """first: the part at the head of its page, with the button that copies the whole page round it."""
    tall = 380 if part.instrument else 170  # until the example says how high it is (try.js)
    copy = f'<button type="button" data-part="button" class="copy first" data-of="{e["markup"]}">Copy a whole page</button>' if first else ""
    live = (f'<figure class="live"><figcaption><span>Live</span>{copy}<a href="{up}try/{e["markup"]}">Open it alone</a></figcaption>'
            f'<iframe src="{up}try/{e["markup"]}" title="Live: {escape(e["name"])}"{"" if first else " loading=" + chr(34) + "lazy" + chr(34)} height="{tall}"></iframe><p class="left" role="status"></p></figure>')
    code = Pre(e["code"], e["markup"], "html")
    mark = [Strong("Good. " if e["good"] else "Not so. "), *said(begin(e["why"])), "."]
    return [Box("example" if e["good"] else "example bad", [H(3, said(begin(e["name"])), example_id(e)), P(mark, "mark"),
                Box("beside", [Live(live), code if e["good"] else Fold("Show the code", [code], False)])], "section")]


# an empty page for an example. The pages of try/ are this one too
EMPTY = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>A page</title>
</head>
<body>
<!-- the example -->
</body>
</html>"""


def take_line(lib: Library, part: Part | None = None) -> list:
    """How an app takes a part. The one place of these words: the pages and the skill have them from here."""
    names = taken(lib.lib, part) if part else ["<part>", "<part>"]
    copied = [" “Copy a whole page”, over the live part, has this page round the example already."] if part and any(e["good"] for e in part.examples) else []
    if not names:
        return [P(["This part has no script: it is markup, and a look draws it. It needs one file, ", Link("lib.css", "../try/lib/lib.css"), "."]),
                *([P(["Then put an example into an empty page beside ", Code("lib/"), ".", *copied]), Pre(EMPTY, "index.html", "html")] if copied else [])]
    also = [lib.by[n].word if n in lib.by else pretty(n) for n in names if part and n != part.name]
    out = [P(["In the folder of your app, with Git and Python 3.11. The files come into ", Code("lib/"), " with a lock that names their commit."]
             + ([f" {' and '.join(also)} {'comes' if len(also) == 1 else 'come'} too: the examples have {'it' if len(also) == 1 else 'them'}."] if also else []) + [" Name all parts of your app in one call. With ", Code("--look minimal"), ", or another look to take, its drawing comes too, into ", Code("lib/look/"), "."]),
           Pre(f"git clone {REPO} ../toolkit\npython3 ../toolkit/ui/take.py {' '.join(names)} --into lib", "Install", "sh")]
    if part is None:
        return [*out, P(["Or copy the files by hand from ", Code("try/lib/"), " beside this file. The page of the part names them, under “Install”."])]
    return [*out, P(["Or copy these files by hand into ", Code("lib/"), ", those of instruments/ into ", Code("lib/instruments/"), ". Then you have no lock."]), List([[Link(Code(f), f"../try/lib/{f}")] for f in files_of(lib.lib, names)], kind="files"),
            P(["Then put an example into an empty page beside ", Code("lib/"), ", and serve the folder: ", Code("python3 -m http.server"), ". A browser loads no module from a file that is opened by itself.", *copied]), Pre(EMPTY, "index.html", "html")]


def shape(markup: str, name: str) -> tuple:
    """(data-form, the elements) of a part in some markup: two of one form have the first, and most of the others."""
    root = re.search(rf'<[^>]*data-part="{re.escape(name)}"[^>]*>', markup)
    form = root and re.search(r'data-form="([\w-]+)"', root[0])
    return form[1] if form else "", set(re.findall(r'data-el="([\w-]+)"', markup))


def example_of(lib: Library, part: Part, played: str):
    """(part, example): the good example that has this form of the part, on its own page or on that of another part; or None."""
    form, els = shape(lib.board.played[played], part.name)
    best = (0.5, None)
    for p in [part, *(p for p in lib.parts if p is not part)]:
        for e in p.examples:
            own = shape(e["code"], part.name)
            if e["good"] and f'data-part="{part.name}"' in e["code"] and own[0] == form and (near := len(els & own[1]) / len(els | own[1])) > best[0]:
                best = (near, (p, e))
    return best[1]


def switch_bar(lib: Library, part: Part | None = None) -> str:
    # a part with some forms: this one copies the form that is on the screen
    good = next((e for e in part.examples if e["good"]), None) if part and len(part.played) > 1 else None
    copy = f'<button type="button" data-part="button" class="copy form" data-of="{good["markup"]}">Copy a whole page</button>' if good else ""
    return f'<div id="bar">{lib.kit.switches(lib.board)}</div><div class="look-foot">{copy}<p id="look-line"></p><button type="button" id="all-looks" aria-expanded="false" aria-controls="themes">All {len(lib.board.looks)} looks</button></div>'


def stage(lib: Library, part: Part, first) -> str:
    """The part, live in a look, with the switches of the board. The dressed markup of a standard part is in the page: it is there with no script."""
    kit, board = lib.kit, lib.board
    link = lambda href, more="": f'<link rel="stylesheet" href="{href}"{more}>'
    look = f'../looks/{first.name}/{part.sheet}.css'
    one = replace(board, bare={part.name: {**board.bare, **lib.beside}[part.name]} if part.in_grid else {}, played={n: board.played[n] for n in part.played})
    grid = re.sub(r'<h2 class="cap".*?</h2>', "", kit.grid(one, first, link("../looks/stage.css") + link(look, f' data-look="{first.name}"') + kit.BEGIN, "div"), flags=re.S)
    if part.beside:
        grid = grid.replace('<div id="grid"', f'<div id="grid" style="height: {part.high}px"', 1)
    if not part.in_grid:
        grid = grid.replace('<div id="grid"', '<div id="grid" hidden', 1)
    of = lambda n: f' data-of="{found[1]["markup"]}" data-from="{found[0].name}"' if (found := example_of(lib, part, n)) else ""
    forms = "" if len(part.played) < 2 else (f'<div class="forms" data-part="choice" data-el="choice" aria-label="Form">' + "".join(f'<button type="button" data-el="item" value="{n}"{" aria-checked=true" if not i else ""}{of(n)}>{pretty(n)}</button>' for i, n in enumerate(part.played)) + "</div>")
    play = "" if part.in_grid else re.sub(r'(<h2 id="instruments-name">).*?(</h2>)', r"\1Live\2", kit.instruments(one))
    alone = ' class="alone"' if len(part.played) < 2 and part.name in (*part.played, *one.bare) else ""  # one tile needs no name, but for a part that is seen in another one
    return (f'<section id="live"{alone} data-page="{part.name}" data-css="{part.sheet}" aria-label="{escape(part.word)}, live">{grid}{play.replace("</header>", f"</header>{forms}", 1)}<p class="note no-script">'
            f'{"With no script it is a picture: it does not move." if part.in_grid else "This part plays with JavaScript only. All words of this page are here without it."}</p>'
            f'{switch_bar(lib, part)}</section>')


def made(name: str, *blocks: list) -> list:
    """A section of the page: its heading and what it has. With nothing in it there is no heading."""
    inside = [b for some in blocks for b in some]
    return [H(2, name), *inside] if inside else []


def part_page(lib: Library, part: Part, first) -> list:
    """One order for each part: the part with no look, how to install it, why, how, how to get the most out of it, its keys, what it is made of. The looks come last."""
    g, c, up = part.guide or {}, part.contract, "../"
    keys, good = c.get("keys", {}), [e for e in part.examples if e["good"]]
    out = [P([Link(lib.groups[part.group], f"../index.html#{slug(lib.groups[part.group])}")], "in"), Box("title", [H(1, part.word), P([lib.sign(part.state)])]), P(said(part.one) if g else NOT_WRITTEN, "is" if g else "note")]
    if part.state in lib.states:
        before, word, after = lib.states[part.state]["means"].partition("limits")
        out.append(P([before, *([Link(word, "#limits"), after] if word else [])], "means"))
    bare = Pre(part.bare, f"{part.name}.html", "html")
    if good:
        out += [H(2, "The part"), *example(part, good[0], up, True)]
    elif part.bare:
        out += [H(2, "The markup"), P("The bare markup of the part. It does nothing until its script is there: see “Install”."), bare]
    out += [H(2, "Install"), *take_line(lib, part)]

    sent = lib.sent.get(part.name)
    out += made("Why use it",
                [Box("two", [Box("use", [H(3, "Use it when"), List([[*said(begin(u["say"])), " ", Quiet(seen(u["seen"]))] for u in g["use_when"]])]),
                             Box("not", [H(3, "Not when"), List([[P(said(begin(n["say"]))), P([Strong(["Then: ", *instead(lib, n["instead"], up)]), ". ", *said(begin(n["why"])), "."], "then")] for n in g["not_when"]])])])] if g else [],
                [Fold("Other parts send you here when", [List([[*said(begin(n["say"])), " ", Quiet(["Rather than ", Link(p.word, f"{p.name}.html"), ": ", *said(n["why"])])] for p, n in sent])])] if sent else [])

    # an example of another page can be the one that has a form
    there = {n: found for n in part.played if (found := example_of(lib, part, n)) and found[0] is not part}
    forms = [H(3, "Forms"), Terms([(f["name"], said(f["is"])) for f in g["forms"]]),
             *(P([f"{pretty(n)}, with its code: ", Link(e["name"], f"../{p.page}#{example_id(e)}"), f", on the page of {p.word}."]) for n, (p, e) in there.items())] if g.get("forms") else []
    out += made("How to use it", forms, lines("Your app gives", g["app_gives"]) if g else [],
                [P(["Each example runs as you copy it: alone in an empty page, with ", Code("lib/"), " beside it and no look."])] if good[1:] else [],
                [b for e in good[1:] for b in example(part, e, up)], [Fold("The markup alone, with no script", [bare])] if good and part.bare else [])
    out += made("Get the most out of it", [Box("two", [Box("", lines("Words", g["words"])), Box("", lines("Limits", g["limits"]))])] if g else [], [b for e in part.examples if not e["good"] for b in example(part, e, up)],
                [H(3, "Beside it"), P([x for r in g["related"] for x in (*instead(lib, r, up), ", ")][:-1])] if g.get("related") else [])
    out += made("Keys and access", [Table(["Key", "What it does"], [[[Code(k)], said(v)] for k, v in keys.items()])] if keys else [],
                [Table(["Gesture", "What it does"], [[said(k), said(v)] for k, v in c["gestures"].items()])] if c.get("gestures") else [], [List([said(begin(a)) for a in g["access"]])] if g.get("access") else [])

    out += [H(2, "What it is made of", "contract"), contract(part, calls_of(lib.lib, part))]
    if g:
        s, first_time = g["status"], next((e for e in reversed(lib.changes) if named_in(e, part)), None)
        out += [H(3, "Status"), Terms([("State", [lib.sign(part.state)]), ("Since", [Link(Code(s["since"]), f"{REPO}/commit/{s['since']}"), *([f", {first_time['date']}"] if first_time else [])]), ("Tested by a person with a screen reader", s["reviewed"] or "Not yet")])]
    if news := [e for e in lib.changes if named_in(e, part)]:
        out.append(Fold("In the changelog", [List([[*said(e["title"]), " ", Quiet(e["date"])] for e in news])]))
    if c.get("source"):
        out.append(Fold("Where it comes from", [P(said(c["source"]))]))

    shown = part.in_grid or part.played
    waits = [k.word for n, k in lib.board.looks.items() if part.name in lib.board.undrawn.get(n, [])]
    drawn = [Terms([("Drawn in", ", ".join(k.word for n, k in lib.board.looks.items() if part.name not in lib.board.undrawn.get(n, []))), *([("Not drawn yet in", ", ".join(waits))] if waits else [])])] if waits or not shown else []
    return out + made("Looks", drawn, [Live(stage(lib, part, first), [])] if shown else [])


def heads(blocks: list) -> list:
    """[(id, words)] of the headings of a page."""
    found = [h for b in blocks for h in ([b] if isinstance(b, H) else [x for y in b.blocks if isinstance(y, Box) for x in y.blocks] if isinstance(b, Box) else []) if isinstance(h, H) and h.level == 2]
    return [(h.id or slug(h.text), plain(h.text)) for h in found]


def sections(blocks: list) -> str:
    """The headings of the page, in the foot of a phone. On a wide screen they are in the list of parts."""
    return ('<details class="here" data-part="disclosure" data-el="disclosure"><summary data-el="summary">Sections</summary><div data-el="body">'
            + "".join(f'<a href="#{i}">{escape(name)}</a>' for i, name in heads(blocks)) + "</div></details>")


def tag(p: Part) -> list:
    return [Link(p.word, p.page)]


def jumps(lib: Library) -> P:
    """The groups of this page, each with the number of its parts: on a phone a list of 66 names is long."""
    return P([x for g, name in lib.groups.items() for x in (Link([name, " ", Quiet(str(len(lib.of(g))))], f"#{slug(name)}"), " ")][:-1], "jumps")


def listed(lib: Library) -> list:
    """All parts in their groups, each with its state; after them those that are planned, which have no page. First, what each state means."""
    out = [Box("states", [List([[lib.sign(s), " ", one["means"]] for s, one in lib.states.items()])], "section", ' id="states" aria-label="What the marks mean"'), jumps(lib)]
    for g, name in lib.groups.items():
        rows = [[P([*tag(p), " ", lib.sign(p.state)], "name"), P(said(p.one) if p.guide else "Its guide is in work.")] for p in lib.of(g)]
        rows += [[P([Strong(pretty(c["part"])), " ", lib.sign(c["state"])], "name"), P(c["is"])] for c in lib.coming if c["group"] == g]
        out.append(Box("listed", [H(2, name), List(rows, kind="parts")], "section"))
    return out


def home(lib: Library, first) -> list:
    kit, board = lib.kit, lib.board
    names = {n: lib.kit.parts_of(lib.ui, n)[0] for n in board.played}
    row = re.sub(r'(<h3 class="played-cap" slot="([\w-]+)">)(.*?)(</h3>)', lambda m: f'{m[1]}<a href="parts/{names[m[2]]}.html">{m[3]}</a>{m[4]}' if names[m[2]] in lib.by else m[0], kit.instruments(board))
    row = re.sub(r'(<h2 id="instruments-name">).*?(</h2>)', r"\1Look at them\2", row).replace('<div id="played"', '<div id="played" data-links')
    make = [[P([Link("Make your kit", KIT)], "name"), P("Take a look, change it until it is yours, and download it.")]] if lib.kits else []
    link = f'<link rel="stylesheet" href="looks/stage.css"><link rel="stylesheet" href="looks/{first.name}/look.css" data-look="{first.name}">'
    grid = kit.grid(replace(board, bare={}, played={}), first, link, "div").replace('<div id="grid"', '<div id="grid" hidden', 1)
    live = f'<section id="live" class="row" data-page="index" aria-label="Some parts, in a look">{grid}{row}{switch_bar(lib)}</section>'
    ways = [*make, [P([Link("Which part do I need?", "which.html")], "name"), P("Say what the person does, and get the part.")], [P([Link("Install", "install.html")], "name"), P("Take a part into your app.")],
            [P([Link("Make a look", "make-a-look.html")], "name"), P("Draw all parts your way.")], [P([Link("Foundations", "foundations.html")], "name"), P("How the library, a look and an app fit together.")]]
    looks, described = len(board.looks), lib.ui.parent / "design" / "md"  # a pinned copy does not have them: there each look has its link
    return [H(1, TITLE), P(CLAIM, "is"), Live(live, []), P(f"Version {lib.version}: {len(lib.parts)} parts in {len(lib.groups)} groups, {looks} looks, light and dark. Behaviour on native HTML, for a finger, a key and a screen reader.", "about"),
            Box("lists", listed(lib), "div", ' id="parts"'), H(2, "Begin"), List(ways, kind="ways"),
            H(2, "Looks"), P("A playground look is drawn for the library, and yours to take. The look of an app is an example. DESIGN.md says a look in one file, for an agent."),
            List([[P([k.word, " ", Quiet("playground" if k.invented else "an app")], "name"), P([k.app.get("line", ""), *([" ", Link("DESIGN.md", f"{REPO}/blob/main/design/md/{k.name}/DESIGN.md")] if not described.is_dir() or (described / k.name / "DESIGN.md").exists() else [])])] for k in sorted(board.looks.values(), key=lambda k: not k.invented)], kind="parts looks-list"),
            H(2, "For agents"), List([[Link("llms.txt", "llms.txt"), ": the list of all pages"], [Link("parts.json", "parts.json"), ": each contract and guide"], [Link("SKILL.md", "SKILL.md"), ": how to choose, take, draw and check"], ["Each page as Markdown: the same address with ", Code(".md")]])]


def elsewhere(lib: Library) -> list:
    """[(native:<element> or none, [(the part, its line of not_when)])]: the needs that no part of the library answers."""
    native = {}
    for p in lib.parts:
        for n in (p.guide or {}).get("not_when", []):
            if n["instead"].startswith("native:") or n["instead"] == "none":
                native.setdefault(n["instead"], []).append((p, n))
    return sorted(native.items(), key=lambda x: (x[0] == "none", x[0]))


def which(lib: Library) -> list:
    out = [H(1, "Which part do I need?"),
           Live('<div class="ask" data-part="field" data-el="field" hidden><label data-el="label" for="need">What does the person do?</label><input data-el="input" id="need" type="search" autocomplete="off" enterkeyhint="search"><p data-el="hint" id="found" role="status">Some words, such as: notes, settings, one value</p></div>', [])]
    out.append(jumps(lib))
    for g, name in lib.groups.items():
        out.append(H(2, name))
        for p in lib.of(g):
            needs = [said(begin(u["say"])) for u in (p.guide or {}).get("use_when", [])] + [[*said(begin(n["say"])), " ", Quiet(["Rather than ", Link(q.word, q.page), ": ", *said(n["why"])])] for q, n in lib.sent.get(p.name, [])]
            out.append(Box("needs", [H(3, tag(p), p.name), P(said(p.one) if p.guide else NOT_WRITTEN)] + ([List(needs)] if needs else []), "section"))
    native = elsewhere(lib)
    if native:
        out.append(H(2, "No part of the library"))
        for name, all_ in native:
            out.append(Box("needs", [H(3, instead(lib, name, "") if name != "none" else "The library has nothing for it", slug(name)), List([[*said(begin(n["say"])), " ", Quiet(["Rather than ", Link(p.word, p.page), ": ", *said(n["why"])])] for p, n in all_])], "section"))
    return out


def changes(lib: Library) -> list:
    out, day = [H(1, "Changes"), P("What came into the library, the newest first.", "is")], ""
    for e in lib.changes:
        if e["date"] != day:
            day = e["date"]
            out.append(H(2, day, f"day-{day}"))
        out.append(Fold(said(e["title"]), [List([read(x)[0].text if read(x) else x for x in e["lines"]])]))
    return out


def by_hand(lib: Library, name: str, text: str | None) -> list:
    if text is None:
        return [H(1, BY_HAND[name]), P("This page is in work.", "is"), P(["Until it is here, the way that works today is in ", Link("ui/lib/README.md", f"{REPO}/blob/main/ui/lib/README.md"), ". Each part also has its own lines under “Install”: see ", Link("all parts", "index.html"), "."], "note")]
    blocks = read(filled(lib, text))
    fix = lambda t: t if re.match(r"\w+:|#|//", t) else re.sub(r"\.md(?=$|#)", ".html", t) if re.fullmatch(r"(?:parts/)?[\w-]+\.(?:md|html)(?:#[\w-]*)?|(?:llms\.txt|parts\.json|SKILL\.md)", t) and t != "SKILL.md" else t if t == "SKILL.md" else f"{REPO}/blob/main/{place(t)}"
    links(blocks, fix)
    return blocks if any(isinstance(b, H) and b.level == 1 for b in blocks) else [H(1, BY_HAND.get(name, pretty(name))), *blocks]


def place(to: str) -> str:
    """A file of the repo that a page by hand names from its own folder, ui/docs/pages/."""
    path = ["ui", "docs", "pages"]
    for step in to.split("/"):
        if step == "..":
            path = path[:-1]
        elif step != ".":
            path.append(step)
    return "/".join(path)


def links(value, fix) -> None:
    """Runs fix() on the address of each link in the blocks."""
    if isinstance(value, Link):
        value.to = fix(value.to)
        links(value.text, fix)
    elif isinstance(value, (list, tuple)):
        for v in value:
            links(v, fix)
    elif hasattr(value, "__dict__"):
        for v in vars(value).values():
            links(v, fix)


def filled(lib: Library, text: str) -> str:
    """What a page by hand takes from the data: {{names}}, {{engines}}, {{choose}}, {{take}}."""
    def choose():
        rows, out = [], []
        for p in lib.parts:
            if not rows or rows[-1][0] != p.group:
                rows.append((p.group, []))
            no = [[*said(begin(n["say"])), ": ", Strong([*instead(lib, n["instead"], "")])] for n in (p.guide or {}).get("not_when", [])]
            rows[-1][1].append([P([Strong(tag(p)), ": ", *(said(p.one) if p.guide else ["its guide is in work"])]), *([P("Not when:"), List(no)] if no else [])])
        for g, of in rows:
            out += [H(3, lib.groups[g]), List(of)]
        return out
    def names():
        code = lambda list_: [x for n in list_ for x in (Code(n), ", ")][:-1]
        still = code(sorted(p.name for p in lib.parts if not script_of(lib.lib, p.name)))
        return [List([[Strong(name), ": ", *code(p.name for p in lib.of(g)), "."] for g, name in lib.groups.items()]), P([*still[:-2], " and ", still[-1], " have no script."]),
                P(["Looks to take: ", *code(sorted(k.name for k in lib.board.looks.values() if k.invented)), "."])]
    fill = {"names": names, "engines": lambda: [List([[Link(e["name"], f"{REPO}/tree/main/engines/{e['name']}"), ": ", *said(e["what"])] for e in lib.engines])] if lib.engines else [P("None yet.")],
            "choose": choose, "take": lambda: take_line(lib)}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: markdown(fill[m[1]]()).strip() if m[1] in fill else m[0], text)


# ---- the frame of the site -----------------------------------------------------------------------------------------------------------------

def commit_of(ui: Path) -> str:
    """The commit that the site is made from: of a pinned copy the one of its PIN.toml, else of the clone. "" when nobody can say."""
    if (pin := ui / "PIN.toml").exists() and (m := re.search(r'^commit = "([0-9a-f]{7,40})"', pin.read_text("utf-8"), flags=re.M)):
        return m[1]
    try:
        got = subprocess.run(["git", "-C", str(ui), "log", "-1", "--format=%H", "--", "."], capture_output=True, text=True)
    except OSError:
        return ""
    return got.stdout.strip() if not got.returncode else ""


def frame(lib: Library, path: str, title: str, blocks: list, script: str, head: str = "", about: str = "") -> str:
    marks = "<ul>" + "".join(f'<li><a href="#{i}">{escape(name)}</a></li>' for i, name in heads(blocks)) + "</ul>"
    up = "../" * path.count("/")
    here = lambda to: ' aria-current="page"' if to.split("#")[0] == path else ' aria-current="true"' if to.startswith("index.html") and path.startswith("parts/") else ""
    site = [("index.html", "Parts"), ("which.html", "Which part?"), *([(KIT, "Make your kit")] if lib.kits else []), *((f"{n}.html", BY_HAND.get(n, pretty(n))) for n in lib.pages), ("changes.html", "Changes")]
    side = "".join(f'<h2>{name}</h2><ul>{"".join(f"""<li><a href="{up}{p.page}"{here(p.page)}>{p.word}</a>{inline([lib.sign(p.state)])}{marks if p.page == path else ""}</li>""" for p in lib.of(g))}</ul>' for g, name in lib.groups.items())
    link = lambda to, name, more="": f'<a href="{up}{to}"{here(to)}{more}>{name}</a>'
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="{escape(about or CLAIM)}">
<meta name="theme-color" content="#f4f4f4">
{lib.robots}<title>{escape(title)}</title>
<link rel="icon" href="data:,">
<link rel="alternate" type="text/markdown" href="{path.split('/')[-1][:-5]}.md">
<link rel="stylesheet" href="{up}site.css">
{head}<script src="{up}{script}" defer></script>
</head>
<body{' class="first"' if path == "index.html" else ' class="making"' if path == KIT else ""}>
<a class="skip" href="#main">To the text</a>
<header class="top"><a class="home" href="{up}index.html">{TITLE}</a><nav aria-label="Site">{"".join(link(to, name) for to, name in site)}</nav>{link("which.html", "Search", ' class="find" data-opens="find"')}</header>
<div class="page">
<nav class="side" aria-label="Parts"><p><a href="{up}index.html#states">What the marks mean</a></p>{side}</nav>
<main id="main" tabindex="-1">
{html(blocks)}
</main>
</div>
<footer><nav aria-label="Foot">{"".join(link(to, name) for to, name in site)}</nav><p>{lib.stand()}</p><p>MIT licence. <a href="{REPO}">The code</a>. <a href="{path.split('/')[-1][:-5]}.md">This page as Markdown</a>.</p></footer>
<nav class="thumb" aria-label="Site, short">{link("index.html#parts", "Parts")}{link("which.html", "Which part?")}{link("which.html", "Search", ' data-opens="find"').replace(' aria-current="page"', "")}{sections(blocks) if path.startswith("parts/") else ""}</nav>
<dialog id="find" data-part="sheet" data-el="sheet" data-from="{up}">
<header><h2 data-el="heading">Search</h2><button type="button" data-part="button" data-el="close">Done</button></header>
<div data-el="body"><div data-part="field" data-el="field"><label data-el="label" for="query">A name, a need or a word</label><input data-el="input" id="query" type="search" autocomplete="off" enterkeyhint="go" autofocus></div><p id="found-now" role="status"></p><ul id="results" class="results"></ul></div>
</dialog>
</body>
</html>
"""


def tried(lib: Library, e: dict, part: Part) -> str:
    """An example alone in the empty page, byte for byte as a person copies it, with lib/ beside it. More than that: light and dark, and what tells the page of the part how high it is."""
    more = f'{lib.robots}<link rel="icon" href="data:,">\n<style>:root {{ color-scheme: light dark; font: 16px/1.5 system-ui, sans-serif; }} body {{ margin: 16px; }}</style>\n<script src="../js/try.js"></script>\n'
    return EMPTY.replace("<title>A page</title>\n", f'<title>{escape(part.word)}: {escape(e["name"])}</title>\n{more}').replace("<!-- the example -->", e["code"]) + "\n"


# ---- what an agent and the search read -----------------------------------------------------------------------------------------------------

def parts_json(lib: Library) -> dict:
    return {"about": f"{TITLE}. {CLAIM} Each part has its contract (what it does) and its guide (when to take it, and in `status.state` how far it is: `states` says what each one means). `coming` are planned and have no page. A page is relative to this file. `files` are in try/lib/ here, and in lib/ of an app; `take` are the names for ui/take.py; `import` brings the functions of `calls`. One part alone: parts/<part>.json.", "repo": REPO,
            "groups": [{"group": g, "name": name, "parts": [p.name for p in lib.of(g)]} for g, name in lib.groups.items()],
            "states": lib.states, "coming": lib.coming,
            "looks": [{"name": n, "line": k.app.get("line", ""), "kind": "playground" if k.invented else "app"} for n, k in lib.board.looks.items()],
            "parts": [{"part": p.name, "group": p.group, "page": p.page[:-5] + ".md", "take": taken(lib.lib, p), "files": files_of(lib.lib, taken(lib.lib, p)), "import": calls_of(lib.lib, p), "contract": p.contract, "guide": p.guide,
                       "examples": [{"name": e["name"], "good": e["good"], "page": f"try/{e['markup']}", "code": e["code"]} for e in p.examples], "markup": p.bare} for p in lib.parts],
            "engines": lib.engines}


def llms(lib: Library, titles: dict) -> str:
    row = lambda p: [Link(p.word, p.page), " ", lib.sign(p.state), ": ", *(said(p.one) if p.guide else ["its guide is in work; its contract is there"]), *([" Forms: ", ", ".join(f["name"] for f in p.guide["forms"]), "."] if p.guide and p.guide.get("forms") else [])]
    blocks = [H(1, TITLE), P([CLAIM, " Behaviour on native HTML, with no look: a look draws it, and your app gives the words, the values and the sound."], "note"),
              P(["Begin with the need: “Which part do I need?”. Then open the page of the part. Its first good example works in an empty page when the files under “Install” are beside it, in ", Code("lib/"), "."]),
              H(2, "Start"), List([[Link("Which part do I need?", "which.html"), ": from what a person does to the part, with the cases where a part is wrong"], *([Link(t, n), ": ", about] for n, (t, about) in titles.items()),
                                   *([[Link("Make your kit", KIT), ": a page for a person; what an agent does in its place"]] if lib.kits else []), [Link("SKILL.md", "SKILL.md"), ": how to choose, take, draw and check, in one file"], [Link("parts.json", "parts.json"), f": all contracts, guides and examples as data, {(len(json.dumps(parts_json(lib), ensure_ascii=False, indent=1)) + 999) // 1000} kB. One part alone is ", Code("parts/<part>.json")]])]
    for g, name in lib.groups.items():
        blocks += [H(2, name), List([row(p) for p in lib.of(g)])]
    blocks += [H(2, "Optional"), List([[Link("Changes", "changes.html"), ": what came into the library, the newest first"], [Link("The code", REPO), ": the repository"]])]
    return markdown(blocks).replace(f"\n{CLAIM}", f"\n> {CLAIM}", 1)


def index_of(lib: Library, pages: dict) -> list:
    """For the search: what a person can say of a page, the best first. js/page.js gives each list its weight."""
    out = []
    for p in lib.parts:
        g, c = p.guide or {}, p.contract
        needs = [plain(said(u["say"])) for u in g.get("use_when", [])] + [plain(said(n["say"])) for _, n in lib.sent.get(p.name, [])]
        out.append({"name": p.word, "to": p.page, "group": lib.groups[p.group], "is": p.one, "names": [f["name"] for f in g.get("forms", [])] + [pretty(n) for n in p.played if n != p.name] + [c.get("also", ""), ALSO.get(p.name, "")], "needs": needs,
                    # each word of the guide and the contract one time: they count little
                    "words": " ".join(sorted(set(re.findall(r"[^\W\d_]{3,}", json.dumps([g, {k: v for k, v in c.items() if k != "source"}], ensure_ascii=False).lower()))))})
    for path, (title, blocks) in pages.items():
        for b in blocks:
            if isinstance(b, H) and b.level <= 2:
                out.append({"name": plain(b.text), "to": path + (f"#{b.id or slug(b.text)}" if b.level == 2 else ""), "is": title if b.level == 2 else "", "names": [], "needs": [], "words": ""})
    for name, needs in elsewhere(lib):
        out.append({"name": "Nothing in the library" if name == "none" else plain(instead(lib, name, "")), "to": f"which.html#{slug(name)}", "is": "The library has no part for it." if name == "none" else "No part of the library: the browser has it.", "names": [], "needs": [plain(said(n["say"])) for _, n in needs], "words": " ".join(n["why"] for _, n in needs)})
    out += [{"name": f"Engine: {e['name']}", "to": "foundations.html#engines", "is": e["what"], "names": [e["name"]], "needs": [], "words": " ".join(e.get("exports", {}))} for e in lib.engines]
    return out


# ---- writing -------------------------------------------------------------------------------------------------------------------------------

ONE_CELL = "[data-grid]{display:block!important}[data-grid]>[data-item]{display:block!important;height:100%;contain:none!important;content-visibility:visible!important}[data-cell]{height:100%}[data-cell=\"drawer\"]{contain:layout paint}"  # a drawer is fixed on its page: here that is the tile


def bare(js: str) -> str:
    """A script without the comments that have lines of their own. One behind code stays: to find its end needs a parser. A test reads each script with one, before and after (docs.test.mjs)."""
    return re.sub(r"^[ \t]*(?://.*|/\*(?:(?!\*/)[^\0])*\*/[ \t]*)\n", "", js, flags=re.M)


def no_desk(lib: Library) -> str:
    """The layouts that the board joins, without those of the parts of a desktop app: no page shows one live yet, so none carries them."""
    board, small, css = lib.board, lib.kit.small, lib.board.lib
    for name in ("hang", *(n for n, f in board.form.items() if f["desk"])):
        if (sheet := lib.lib / f"{name}.css").is_file():
            css = css.replace(small(sheet.read_text("utf-8")), "")
    if board.form and css == board.lib:
        raise SystemExit("ui/docs/build.py: the layouts of the parts of a desktop app are not where they were: see board.lib in ui/gallery/board_build.py")
    return css


def scripts(lib: Library, out: Path) -> None:
    """js/page.js: the library's own parts for the frame. js/part.js: with the board, for a standard part. js/reader.js and js/extra.js: for the parts that no board has (SHEETS). js/play.js: with the instruments. try.js: in the page of an example."""
    kit, board, small = lib.kit, lib.board, lib.kit.small
    (out / "js").mkdir()
    data = json.loads(kit.data(replace(board, frame=board.frame + ONE_CELL)))
    data["lib"] = no_desk(lib)
    hook = (HERE / "live.js").read_text("utf-8")
    alone = json.dumps({k: v for k, v in data.items() if k != "played"}, ensure_ascii=False, separators=(",", ":"))
    # the pieces of the board, as it is: board.py names them. The view of one part in all looks has no place here
    own = tuple(n for n in inspect.signature(kit.script).parameters["own"].default if n != "board_compare.js")
    page = "../docs/page.js"
    # no page shows a part of a desktop app live yet: its examples have pages of their own (try/), with their own files. So no script of the site has them
    words_alone = replace(board, form={n: f for n, f in board.form.items() if not f["desk"]})
    (out / "js" / "page.js").write_text(bare(kit.script(words_alone, (page,)) + "\n"), "utf-8")
    (out / "js" / "part.js").write_text(bare(hook.replace("{/* DATA */}", alone) + kit.script(words_alone, ("board.js", page)) + "\n"), "utf-8")
    for sheet, parts in SHEETS.items():
        more = replace(words_alone, bare={**board.bare, **{n: lib.beside[n] for n in parts if n in lib.beside}})
        (out / "js" / f"{sheet}.js").write_text(bare(hook.replace("{/* DATA */}", alone) + kit.script(more, ("board.js", "../docs/beside.js", page)) + "\n"), "utf-8")
    (out / "js" / "play.js").write_text(bare(hook.replace("{/* DATA */}", json.dumps(data, ensure_ascii=False, separators=(",", ":"))) + kit.script(words_alone, (*own, page)) + "\n"), "utf-8")
    (out / "js" / "try.js").write_text(bare((HERE / "try.js").read_text("utf-8")), "utf-8")
    (out / "site.css").write_text(small((HERE / "site.css").read_text("utf-8")) + "\n" + kit.dots(board).split("\n", 1)[1] + "\n", "utf-8")


def looks(lib: Library, out: Path) -> None:
    """looks/<look>/: its files as the board writes them; and for each page the markup of that page alone."""
    kit, board = lib.kit, lib.board
    kit.write_files(board, out / "looks")
    for sheet in (out / "looks").glob("*/look.css"):      # no page shows the plain set of a form live, and it is a quarter of the CSS of a look
        sheet.write_text(sheet.read_text("utf-8").split(kit.FORM_FROM)[0].rstrip() + "\n", "utf-8")
    (out / "looks" / "stage.css").write_text(f"{no_desk(lib)}\n{board.frame}\n{ONE_CELL}\n", "utf-8")
    for name in ("grid.css", "board.js", "parts.js", "files.js"):
        (out / "looks" / name).unlink()
    dump = lambda file, value: file.write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")), "utf-8")
    css = lambda f: kit.small(kit.for_document(f.read_text("utf-8"))[1]) if f.exists() else ""
    for name, k in board.looks.items():
        for sheet, parts in SHEETS.items():
            (out / "looks" / name / f"{sheet}.css").write_text("\n".join([*(css(lib.lib / f"{n}.css") for n in parts), (out / "looks" / name / "look.css").read_text("utf-8"), css(k.folder / f"{sheet}.css")]), "utf-8")
        folder, drawn = out / "looks" / name, kit.drawn_as(k)
        for old in ("look.json", "foundations.json"):
            (folder / old).unlink()
        dump(folder / "index.json", {"markup": {}, "instruments": drawn})
        for p in lib.parts:
            if p.in_grid or p.played:
                dump(folder / f"{p.name}.json", {"markup": {p.name: k.markup[p.name]} if p.in_grid else {}, **({"instruments": {n: drawn[n] for n in p.played if n in drawn}} if p.played else {})})


def kit_page(lib: Library, out: Path, taken: dict | None) -> list:
    """The page of ui/make/, with its files. taken: what the lock of a kit says of a version ({repo, tag}); then the product has cleaned the looks already."""
    make = script_module(lib.ui / "make" / "build.py", "docs_make")
    told = make.data(make.Drawn(lib.commit or "0" * 40, lib.ui, clean=bool(taken)), **(taken or {}))
    app = make.in_site(out, told, lib.kit, (HERE / "page.js",), lib.kit.small)
    return [Live(app, [H(1, "Make your kit"), P("On this page a person starts from one of the looks, changes its colours, corners, lines, spaces, typeface and effects, sees the parts change by day and by night, and downloads a kit: the parts with their lock, the look, a page that opens, and a DESIGN.md. It needs a browser: here is what an agent can do without one.", "is"),
                       List([["Take parts and a look with ", Code("ui/take.py"), ": see ", Link("Install", "install.html"), "."], ["Draw a look: see ", Link("Make a look", "make-a-look.html"), "."],
                             ["Send a person to a kit: the address of the page holds it, as in ", Code("make-your-kit.html#look=ram&main=1f6feb&corner=12&shadow=hard"), "."]])])]


def script_module(path: Path, name: str):
    spec = importlib.util.spec_from_file_location(name, path)
    made = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(made)
    return made


def write_site(ui: Path, out: Path, found: bool = False, commit: str | None = None, taken: dict | None = None) -> dict:
    """The whole site in one folder. Gives back { path: blocks } of its pages. found: a search engine may list it; else each page says noindex.
    commit: for the line at the foot, when neither PIN.toml nor git can say it. taken: {repo, tag} of a version, for the lock of a kit that a person makes on the page."""
    lib = Library(Path(ui).resolve(), found, commit)
    lib.version = taken["tag"].removeprefix("ui-v") if taken else "0"
    if out.exists():
        shutil.rmtree(out)
    (out / "parts").mkdir(parents=True)
    (out / "try").mkdir()
    first = lib.first
    scripts(lib, out)
    looks(lib, out)
    for f in sorted(lib.lib.rglob("*")):
        if f.suffix in (".js", ".css"):
            (out / "try" / "lib" / f.relative_to(lib.lib)).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(f, out / "try" / "lib" / f.relative_to(lib.lib))

    pages = {"index.html": (TITLE, home(lib, first)), "which.html": ("Which part do I need?", which(lib))}
    for name, text in lib.pages.items():
        blocks = by_hand(lib, name, text)
        pages[f"{name}.html"] = (plain(next(b.text for b in blocks if isinstance(b, H))), blocks)
    pages["changes.html"] = ("Changes", changes(lib))
    site = dict(pages)
    if lib.kits:
        pages[KIT] = ("Make your kit", kit_page(lib, out, taken))
        site[KIT] = ("Make your kit", [H(1, "Make your kit")])
    for p in lib.parts:
        pages[p.page] = (p.word, part_page(lib, p, first))
        for e in p.examples:
            (out / "try" / e["markup"]).write_text(tried(lib, e, p), "utf-8")
    for path, (title, blocks) in pages.items():
        part = lib.by.get(path[6:-5]) if path.startswith("parts/") else None
        live = path == "index.html" or part and (part.in_grid or part.played)
        head = f'<link rel="stylesheet" href="{"../" * path.count("/")}looks/{first.name}/page.css">\n' if live else ""
        if path == KIT:
            head = '<link rel="stylesheet" href="make/maker.css">\n<script src="make/data.js" defer></script>\n'
        script = "js/make.js" if path == KIT else "js/page.js" if not live else f"js/{part.sheet}.js" if part and part.beside else "js/part.js" if part and part.in_grid else "js/play.js"
        (out / path).write_text(frame(lib, path, title if title == TITLE else f"{title} · {TITLE}", blocks, script, head, part.one if part else ""), "utf-8")
        (out / path[:-5]).with_suffix(".md").write_text(f"{markdown(blocks)}\n{lib.stand(True)}\n", "utf-8")
    data = parts_json(lib)
    (out / "parts.json").write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", "utf-8")
    for p in data["parts"]:
        (out / "parts" / f"{p['part']}.json").write_text(json.dumps(p, ensure_ascii=False, indent=1) + "\n", "utf-8")
    about = {n: next((plain(b.text) for b in blocks if isinstance(b, P)), "") for n, (_, blocks) in site.items()}
    (out / "llms.txt").write_text(llms(lib, {f"{n}.html": (site[f"{n}.html"][0], "in work" if lib.pages[n] is None else first_line(site[f"{n}.html"][1])) for n in lib.pages}), "utf-8")
    skill = by_skill(lib)
    (out / "SKILL.md").write_text(skill, "utf-8")
    (out / "search.json").write_text(json.dumps(index_of(lib, site), ensure_ascii=False, separators=(",", ":")), "utf-8")
    return {path: blocks for path, (_, blocks) in pages.items()}


def first_line(blocks: list) -> str:
    """What a page by hand is about: its headings."""
    return ", ".join(plain(b.text).lower() for b in blocks if isinstance(b, H) and b.level == 2) or "one page"


def by_skill(lib: Library) -> str:
    return filled(lib, lib.skill)


def main() -> None:
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("out", nargs="?", type=Path, default=HERE / "out" / "site")
    args.add_argument("--ui", type=Path, default=HERE.parent, help="another copy of ui/")
    args.add_argument("--found", action="store_true", help="search engines may list it: no page says noindex")
    a = args.parse_args()
    pages = write_site(a.ui, a.out, a.found)
    files = [p for p in a.out.rglob("*") if p.is_file()]
    print(f"{a.out}: {len(pages)} pages, {len(files)} files, {sum(p.stat().st_size for p in files) / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
