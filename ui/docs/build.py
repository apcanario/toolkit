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
from functools import partial
from html import escape
from pathlib import Path
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from blocks import Box, Code, Fold, H, Link, List, Live, P, Pre, Quiet, Sign, Strong, Table, Terms, Views, begin, html, inline, markdown, plain, read, said, slug, words  # noqa: E402
from words import changed  # noqa: E402

REPO = "https://github.com/apcanario/toolkit"
KIT = "make-your-kit.html"      # the page of ui/make/: an app of its own in this frame
SITE = "https://armory-kit.com/"  # where it is public: what a person gives to an AI has the whole address
PRIVACY = "https://pedrocanario.info/privacy.html"
TITLE, CLAIM = "armory", "Free components for your website or app."
# what a search engine and a link that somebody sends say of the home
ABOUT = f"{CLAIM} The usual ones, such as buttons, tabs and tables, and uncommon ones: a handpan, a step grid, a sphere of linked things."
PICTURE, SEEN = "link.png", "A handpan in four themes"  # link.mjs makes it
ICONS = HERE / "icons"          # the icon in each size and the manifest: at the root of SITE
NO_ICON = '<link rel="icon" href="data:,">\n'  # a browser then asks for none
LOST = "404.html"               # GitHub Pages gives it for each address that is not there, in any folder: so its own addresses begin at the root
# the first words of the home, approved by the owner of the library: not to be changed here
IS = "armory has the usual ones, such as buttons, tabs and tables, and uncommon ones: a handpan, a step grid, a sphere of linked things. Many of them come in 15 themes, in light and dark, and you can make your own theme. It's free, and it will keep growing."
GIVE, ASK = "Give your AI this address and tell it what you want.", f"Read {SITE}llms.txt and use armory to build: [what you want]"
FOLDERS = ("instruments", "parts")  # of ui/lib/. Where a part stands is its `group`, a field of its contract; ui/lib/groups.json has the groups, their names and their order
BY_HAND = {"install": "Install", "first-component": "Your first component", "frameworks": "Use in a framework", "themes": "Themes", "make-a-look": "Make a theme", "foundations": "Foundations", "build-with-ai": "Build with AI"}  # pages/<name>.md; one that is missing says so
ALL = "components.html"          # the list of all components
# the menu: the sections that open and close, with their pages. After "Components" stand all of them, in their groups. Any other page by hand comes after the sections
MENU = {"Get started": ["install.html", "first-component.html", "frameworks.html"], "Components": [ALL, "which.html"], "Themes": ["themes.html", "make-a-look.html", KIT, "foundations.html"]}
MENU_SAYS = {ALL: "All components", "which.html": "Choose a component", "themes.html": "Take a theme", "first-component.html": "First component", KIT: "Make your kit"}
# a place of a page that stands on another page now. An old address goes on there
MOVED = {"which.html": {"native-input-type-date": "which.html#date"}, "install.html": {**{i: f"first-component.html#{i}" for i in ("make-it-yours", "an-instrument")}, "the-first-part-in-two-minutes": "first-component.html", "what-a-part-tells-you": "first-component.html#what-a-component-tells-you", "which-parts-there-are": "#which-components-there-are", "more-parts-an-update-a-check": "#more-components-an-update-a-check",
                          "in-an-app-with-vite-and-typescript": "frameworks.html#vite-and-typescript", "in-an-app-that-draws-its-own-state-react-preact": "frameworks.html#react-and-preact"},
         "make-a-look.html": {"level-2-a-look": "#level-2-a-theme"}, "index.html": {"begin": "install.html"}}
FRAME = ("tooltip", "side-nav", "top-bar")  # the components of the library that the frame itself is made of, but for those that the board has
# the keys of a contract, and what the page calls them. One that is not here comes with its own name, under Elements
NAMES = {"elements": "Elements", "opener": "What opens it", "layout": "Layout", "order": "Order", "states": "States", "events": "Events", "calls": "Calls", "gestures": "Gestures", "release": "When a finger goes up", "rule": "The rule", "browser": "What the browser does",
         "sets": "The library writes", "controlled": "When your app draws the state (data-controlled)", "front_draws": "A theme draws", "library_never": "The library never", "also": "It is also"}
# what other kits and people call a part, for the search alone: no page shows it
ALSO = {"text-editor": "rich text editor wysiwyg richtext formatted text markdown contenteditable word processor html editor text toolbar description field", "at-name": "mention mentions at mention user mention hashtag tag people autocomplete textarea chat", "doors": "horizontal accordion sliding panels expanding panels room steps", "file-preview": "file card thumbnail attachment document preview file tile pdf first page image", "handles": "crop cropper crop frame transform resize rotate move bounding box selection handles free transform place image signature stamp watermark drag resize", "page-strip": "page thumbnails pdf pages reorder pages organize pages sorter slide sorter thumbnail grid rotate page delete page document pages", "signature": "signature pad sign e-signature esign ink draw your name initials autograph canvas pen", "stage": "zoom pan viewer canvas viewport pdf viewer slide viewer document viewer artboard magnify pinch", "undo": "redo history stack ctrl z cmd z step back step forward revert command history undo manager", "compare": "before after image comparison slider juxtapose split view two images difference", "picture-row": "carousel slider slideshow card row product row image strip scroller related products recommendations", "chart": "graph plot line chart line graph bar chart bar graph column chart stacked bar horizontal bar histogram comparison scatter plot scatterplot scatter chart dot plot point chart bubble correlation outlier trend time series data visualization diagram axis sparkline", "plan": "gantt timeline schedule roadmap project plan task bars milestones calendar planner resource planning", "foot-bar": "bottom navigation navigation bar tab bar bottom nav mobile menu footer", "month": "calendar month view day picker inline calendar booking availability free days", "date": "date picker datepicker calendar day date field due date birthday", "any-colour": "color picker colour picker hex rgb hsl palette swatch eyedropper hue saturation", "stars": "rating rate star rating review score feedback votes", "machine-mark": "ai label ai badge generated by ai artificial intelligence slug disclosure transparency assistant explain", "old-notes": "notification center notification centre notifications panel inbox bell drawer past messages alerts list unread", "table-in-levels": "tree table treegrid tree grid nested rows expandable rows hierarchy rows in levels indent sub rows", "floating-button": "fab floating action button speed dial fab menu extended fab primary action compose", "two-lists": "transfer transfer list dual list dual listbox shuttle move between lists column picker available selected pick list side by side", "comments": "comment thread replies reply discussion feedback conversation notes annotations", "large-picture": "lightbox image viewer zoom rotate pan image preview picture viewer photo viewer full screen image", "filter-rules": "query builder rule builder advanced filter conditions and or segment builder filter groups", "act-on-many": "bulk actions batch actions selection bar contextual action bar action bar for selected", "alert": "banner callout notice", "breadcrumbs": "breadcrumb trail path you are here", "button": "cta", "checkbox": "tick box", "choice": "segmented control chips button group", "combobox": "autocomplete typeahead searchable select dropdown with search lookup suggestions", "count": "badge notification dot counter unread bubble indicator number of new", "person": "avatar initials profile picture user photo persona face pile avatar group", "several-notes": "toast stack snackbar queue notifications flags notification stack multiple toasts undo sonner toaster", "grey-forms": "skeleton skeleton screen placeholder shimmer loading placeholder ghost content loader", "message-to-close": "inline message inline alert notification dismissible closable callout message bar retry error message", "button-group": "buttons joined connected action group approve decline segmented buttons button bar", "pick-in-levels": "cascader cascading select cascade treeselect tree select nested dependent multi level hierarchy country city miller columns drill down", "product-menu": "app switcher app launcher waffle menu product switcher suite nine dots grid menu workspace switcher", "time-field": "time picker timepicker clock hours minutes slots time slot appointment booking schedule", "commands": "command palette command menu cmdk spotlight search quick actions quick open launcher keyboard shortcut ctrl k", "tour": "guided tour product tour onboarding walkthrough coach marks spotlight feature discovery intro hints", "error-page": "404 not found 403 forbidden access denied no permission unauthorized 500 server error result page something went wrong oops exception fallback error boundary", "used-space": "storage quota usage meter gauge disk space capacity limit plan usage bar allowance", "app-message": "banner system message global alert offline no network connection lost maintenance announcement strip", "cut-words": "truncate truncation ellipsis show more show less read more line clamp overflow text expandable", "contents": "toc table of contents scrollspy", "continue": "resume bookmark", "copy": "clipboard", "danger": "destructive confirm", "dialog": "modal popup window confirm alert dialog overlay", "date-range": "date range picker daterange calendar start end from to period datepicker", "dial": "knob rotary volume", "edit-in-place": "inline edit editable text click to edit rename quick edit",
        "disclosure": "accordion collapse expander", "drawer": "burger hamburger menu sidebar offcanvas", "field": "text input", "field-extras": "input group addon prefix suffix affix unit currency show password reveal eye", "form-steps": "wizard stepper steps multi step form multi-step progress tracker progress indicator checkout onboarding", "page-head": "page header title bar heading actions subheader hero", "small-question": "popconfirm popover confirm confirmation bubble are you sure delete confirm", "open-rows": "expandable rows row expansion row details nested row master detail accordion table collapsible", "own-columns": "column resize resizing reorder columns show hide columns column picker column chooser visibility table settings customize view", "cells-to-edit": "editable cells editable table inline edit grid spreadsheet data entry excel edit cell datagrid", "huge-table": "virtual table virtualized virtualised virtual scroll infinite scroll windowing large data big table thousands of rows data grid", "list-to-select": "listbox list box selectable list master detail list view inbox single select sidebar list", "move-by-hand": "drag and drop reorder sortable list sort by hand rearrange rank drag handle", "tree": "tree view treeview file explorer folders hierarchy nested list outline", "large-number": "statistic stat kpi metric figure number card big number trend dashboard tile", "history": "timeline activity log audit log audit trail activity feed changes events", "two-panes": "splitter split pane resizable panels resizer divider master detail", "form": "long form fieldset validation error summary two columns required", "glossary": "terms definitions vocabulary description list", "help-button": "toggletip infotip info button contextual help question mark more information", "ladder": "stepper wizard progress tracker steps of a process", "gallery": "lightbox carousel slideshow", "many-tabs": "overflow tabs scrollable tabs tab bar more tabs", "menu": "dropdown actions kebab", "multiselect": "multi select picker checkbox list pick many", "number-field": "stepper spinner spinbutton spin button quantity numeric input counter plus minus increment", "nothing-here": "empty state blank slate no results no data placeholder", "pager": "previous next", "pagination": "page numbers paging paginator pages of a table rows per page", "pick-rows": "row selection selectable rows select all bulk select multi select table checkbox column", "popover": "popup flyout dropdown panel hovercard", "progress": "loading bar progressbar percent upload determinate indeterminate", "questions": "faq quiz", "record-facts": "description list key value pairs descriptions details labeled value properties", "range-slider": "dual slider two thumbs double slider min max price range multi thumb", "right-click": "context menu contextmenu secondary click shortcut menu", "search": "searchbox", "select": "dropdown listbox",
        "side-nav": "side navigation side menu sidebar navigation rail app menu left nav", "sheet": "bottom sheet action sheet", "side-panel": "side sheet details pane inspector master detail aside split view", "slider": "range volume", "state": "status label lozenge status light status indicator health badge", "split-button": "combo button button with menu main action", "switch": "toggle", "switch-field": "toggle in a form checkbox boolean setting", "table": "comparison table", "table-bar": "table toolbar filter bar search bar active filters applied filters", "tag": "chip label pill badge token removable filter", "tag-field": "tag picker tags input chips input token field multi select with chips tokenizer", "theme": "dark mode light mode", "toast": "snackbar notification", "toolbar": "action bar command bar button group overflow", "tooltip": "hint hover bubble title", "upload": "file uploader dropzone drop zone drag and drop attachment attach files file input", "top-bar": "app bar header navbar navigation bar masthead", "waiting": "spinner loader loading indicator activity busy throbber", "work-table": "data grid data table datagrid row actions sticky columns fixed columns frozen columns sortable", "wide": "horizontal scroll"}
TABS = [("Elements", None), ("States", ["states"]), ("Events", ["events", "calls"]), ("Rules", ["library_never", "sets", "controlled", "front_draws"])]
ELSEWHERE = {"part", "group", "tile", "source", "keys", "gestures", "types"}  # shown in another place of the page; `types` says for tsc what `events` and `calls` say for a person (ui/types.mjs)
# the parts beside the board that a page shows live, by the file of a look that draws them, and the height of each tile. In the order in which their scripts need each other
SHEETS = {"reader": {"contents": 210, "reader": 300, "drawer": 360, "continue": 104, "wide": 150, "copy": 176, "theme": 104, "questions": 270}, "extra": {"tiles": 288, "gallery": 404}}
NOT_WRITTEN = "The guide of this component is in work. What it does is complete below: it comes from its contract."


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
        js += [f for n in dict.fromkeys(m for f in js if (lib / f).exists() for m in re.findall(r"^import [^\n]*'\.\./draw/([\w-]+)\.js';", (lib / f).read_text("utf-8"), flags=re.M)) if (f := f"draw/{n}.js") not in js]
    css = ["lib.css"] + (["instruments/instruments.css"] if any(f.startswith("instruments/") for f in js) else []) + sorted({f"{n}.css" for n in [*(f[:-3] for f in js), *names] if (lib / f"{n}.css").exists()})
    js += [f for f in ("art.js",) if "core.js" in js and (lib / f).exists()]  # core.js asks for it when a theme draws in the place for art. art.css is in look.css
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
            out.append({"date": m[1], "title": re.sub(r"^(?:(?:Steps?|After step) [^:]*|[A-Z]{2,}[\w.-]*\d[\w.]*): *", "", title), "lines": lines})
    return [{**e, "title": e["title"][:1].upper() + e["title"][1:]} for e in out]


def named_in(entry: dict, part: Part) -> bool:
    """A standard part has the name of a common word: then only its file, or its name as code, counts."""
    text, name = " ".join([entry["title"], *entry["lines"]]), re.escape(part.name)
    return bool(re.search(rf"`{name}`|\b{name}\.(?:js|json|html|css)\b", text) or part.instrument and re.search(rf"\b{name.replace(chr(92) + '-', '[ -]')}s?\b", text, flags=re.I))


class Library:
    """All that the pages are made of."""

    def __init__(self, ui: Path, found: bool = False, commit: str | None = None, at_root: bool = False):
        self.ui, self.lib, self.kit = ui, ui / "lib", board_of(ui)
        self.lacking = {}  # of lacks(): { look: the parts }
        self.commit = commit_of(ui) if commit is None else commit
        self.at_root = at_root
        # as the portfolio says it: nobody takes the pages for text and data mining. The components stay under MIT
        self.reserve = '<meta name="tdm-reservation" content="1">\n' if at_root else ""
        self.robots = "" if found else '<meta name="robots" content="noindex, nofollow">\n'
        board = self.kit.read(ui, check=False)
        # a look that a person can take comes first: the pages are dressed in it, and the board begins with the first one
        self.first = next((k for k in board.looks.values() if k.invented), next(iter(board.looks.values())))
        self.board = replace(board, looks={self.first.name: self.first, **board.looks})
        line = lambda f: re.sub(r"\s*\n\s*", "", f.read_text("utf-8"))
        # what has no data-el there is of the app (a text, a picture): board.js leaves it when the look changes
        own = lambda html: re.sub(r"<(?!/)(?![^>]* data-el=)([a-z][a-z0-9]*)", r"<\1 data-own", html)
        asked = [n for parts in SHEETS.values() for n in parts if (self.lib / "parts" / f"{n}.html").exists()]
        base = {k.name: self.kit.based(k.folder, asked)[0] for k in self.board.looks.values()}
        self.beside = {n: own(line(self.lib / "parts" / f"{n}.html")) for n in asked if all((k.folder / "markup" / f"{n}.html").exists() or n in base[k.name] for k in self.board.looks.values())}
        for k in self.board.looks.values():
            k.markup.update({n: base[k.name].get(n) or line(k.folder / "markup" / f"{n}.html") for n in self.beside})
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
        self.each = {f.stem: json.loads(f.read_text("utf-8")) for f in (ui / "each").glob("*.json")}  # what a component says of itself
        self.engines = [json.loads(f.read_text("utf-8")) for f in sorted(engines.glob("*/*.json")) if f.stem == f.parent.name] if engines else []
        self.changes = changelog(ui)
        by_hand = next(f for f in (ui / "docs" / "pages", HERE / "pages") if f.is_dir())
        pages = {f.stem: f.read_text("utf-8") for f in sorted(by_hand.glob("*.md"))}
        self.skill, self.steps = pages.pop("skill"), pages.pop("steps")
        self.pages = {n: pages.pop(n, None) for n in BY_HAND} | pages
        self.ready = (ui / "take.py").is_file()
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
                    blocks.append(H(4, NAMES.get(k, pretty(k.replace("_", "-"))), "a-look-draws" if k == "front_draws" else ""))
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


def ask(word: str = "") -> Box:
    """The sentence that a person gives to an AI; on the page of a component with its name."""
    return Box("ask-ai", [Pre(ASK.replace("use armory", f"use {word} from armory") if word else ASK, "", "")])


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
    copied = [" “Copy a whole page”, over the live component, has this page round the example already."] if part and any(e["good"] for e in part.examples) else []
    if not names:
        return [P(["This component has no script: it is markup, and a theme draws it. It needs one file, ", Link("lib.css", "../try/lib/lib.css"), "."]),
                *([P(["Then put an example into an empty page beside ", Code("lib/"), ".", *copied]), Pre(EMPTY, "index.html", "html")] if copied else [])]
    also = [lib.by[n].word if n in lib.by else pretty(n) for n in names if part and n != part.name]
    out = [P(["In the folder of your app, with Git and Python 3.9 or newer. The files come into ", Code("lib/"), " with a lock that names their commit."]
             + ([f" {' and '.join(also)} {'comes' if len(also) == 1 else 'come'} too: the examples have {'it' if len(also) == 1 else 'them'}."] if also else []) + [" Name all components of your app in one call. With ", Code("--look minimal"), ", or another theme to take, its drawing comes too, into ", Code("lib/look/"), "."]),
           Pre(f"git clone {REPO} ../toolkit\npython3 ../toolkit/ui/take.py {' '.join(names)} --into lib", "Install", "sh")]
    if part is None:
        return [*out, P(["Or copy the files by hand from ", Code("try/lib/"), " beside this file. The page of the component names them, under “Install”."])]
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
    bar = lib.kit.switches(lib.board).replace('aria-label="Look"', 'aria-label="Theme"', 1)
    return f'<div id="bar">{bar}</div><div class="look-foot">{copy}<p id="look-line"></p><button type="button" id="all-looks" aria-expanded="false" aria-controls="themes">All {len(lib.board.looks)} themes</button></div>'


def stage(lib: Library, part: Part, first, up: str = "../", name: str = "Live") -> str:
    """The part, live in a look, with the switches of the board. The dressed markup of a standard part is in the page: it is there with no script."""
    kit, board = lib.kit, lib.board
    link = lambda href, more="": f'<link rel="stylesheet" href="{href}"{more}>'
    look = f'{up}looks/{first.name}/{part.sheet}.css'
    one = replace(board, bare={part.name: {**board.bare, **lib.beside}[part.name]} if part.in_grid else {}, played={n: board.played[n] for n in part.played})
    grid = re.sub(r'<h2 class="cap".*?</h2>', "", kit.grid(one, first, link(f"{up}looks/stage.css") + link(look, f' data-look="{first.name}"') + kit.BEGIN, "div"), flags=re.S)
    if part.beside:
        grid = grid.replace('<div id="grid"', f'<div id="grid" style="height: {part.high}px"', 1)
    if not part.in_grid:
        grid = grid.replace('<div id="grid"', '<div id="grid" hidden', 1)
    of = lambda n: f' data-of="{found[1]["markup"]}" data-from="{found[0].name}"' if (found := example_of(lib, part, n)) else ""
    forms = "" if len(part.played) < 2 else (f'<div class="forms" data-part="choice" data-el="choice" aria-label="Form">' + "".join(f'<button type="button" data-el="item" value="{n}"{" aria-checked=true" if not i else ""}{of(n)}>{pretty(n)}</button>' for i, n in enumerate(part.played)) + "</div>")
    play = "" if part.in_grid else re.sub(r'(<h2 id="instruments-name">).*?(</h2>)', rf"\1{name}\2", kit.instruments(one))
    alone = ' class="alone"' if len(part.played) < 2 and part.name in (*part.played, *one.bare) else ""  # one tile needs no name, but for a part that is seen in another one
    return (f'<section id="live"{alone} data-page="{part.name}" data-css="{part.sheet}" aria-label="{escape(part.word)}, live">{grid}{play.replace("</header>", f"</header>{forms}", 1)}<p class="note no-script">'
            f'{"With no script it is a picture: it does not move." if part.in_grid else "This component plays with JavaScript only. All words of this page are here without it."}</p>'
            f'{switch_bar(lib, part)}</section>')


def made(name: str, *blocks: list) -> list:
    """A section of the page: its heading and what it has. With nothing in it there is no heading."""
    inside = [b for some in blocks for b in some]
    return [H(2, name), *inside] if inside else []


def part_page(lib: Library, part: Part, first) -> list:
    """One order for each part: the part with no look, how to install it, why, how, how to get the most out of it, its keys, what it is made of. The looks come last."""
    g, c, up = part.guide or {}, part.contract, "../"
    keys, good = c.get("keys", {}), [e for e in part.examples if e["good"]]
    out = [P([Link(lib.groups[part.group], f"../{ALL}#{slug(lib.groups[part.group])}")], "in"), Box("title", [H(1, part.word), P([lib.sign(part.state)])]), P(said(part.one) if g else NOT_WRITTEN, "is" if g else "note")]
    if part.state in lib.states:
        before, word, after = lib.states[part.state]["means"].partition("limits")
        out.append(P([before, *([Link(word, "#limits"), after] if word else [])], "means"))
    bare = Pre(part.bare, f"{part.name}.html", "html")
    if good:
        out += [H(2, "The component", "the-part"), *example(part, good[0], up, True)]
    elif part.bare:
        out += [H(2, "The markup"), P("The bare markup of the component. It does nothing until its script is there: see “Install”."), bare]
    out += [H(2, "Build with AI"), P(GIVE), ask(part.word), H(2, "Install"), *take_line(lib, part)]

    sent = lib.sent.get(part.name)
    out += made("Why use it",
                [Box("two", [Box("use", [H(3, "Use it when"), List([[*said(begin(u["say"])), " ", Quiet(seen(u["seen"]))] for u in g["use_when"]])]),
                             Box("not", [H(3, "Not when"), List([[P(said(begin(n["say"]))), P([Strong(["Then: ", *instead(lib, n["instead"], up)]), ". ", *said(begin(n["why"])), "."], "then")] for n in g["not_when"]])])])] if g else [],
                [Fold("Other components send you here when", [List([[*said(begin(n["say"])), " ", Quiet(["Rather than ", Link(p.word, f"{p.name}.html"), ": ", *said(n["why"])])] for p, n in sent])])] if sent else [])

    # an example of another page can be the one that has a form
    there = {n: found for n in part.played if (found := example_of(lib, part, n)) and found[0] is not part}
    forms = [H(3, "Forms"), Terms([(f["name"], said(f["is"])) for f in g["forms"]]),
             *(P([f"{pretty(n)}, with its code: ", Link(e["name"], f"../{p.page}#{example_id(e)}"), f", on the page of {p.word}."]) for n, (p, e) in there.items())] if g.get("forms") else []
    out += made("How to use it", forms, lines("Your app gives", g["app_gives"]) if g else [],
                [P(["Each example runs as you copy it: alone in an empty page, with ", Code("lib/"), " beside it and no theme."])] if good[1:] else [],
                [b for e in good[1:] for b in example(part, e, up)], [Fold("The markup alone, with no script", [bare])] if good and part.bare else [])
    if (jsx := lib.lib.parent / "react" / f"{part.name}.jsx").is_file():
        code = jsx.read_text("utf-8").split("\n", 1)[1]
        names = sorted(set(re.findall(r"'\./lib/react/([\w-]+)\.js'", code)))
        out += [H(2, "React"), P([Link("How to take it", "../frameworks.html#react"), ": ", Code(f"take.py {' '.join(names)} --react"), ".", *(x for e in re.findall(r"'\./engines/([\w-]+)\.js'", code) for x in (" The engine: ", Code(f"take.py {e} --engines --into src/engines"), "."))]), Pre(code.strip(), f"{part.name}.jsx", "jsx")]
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
    waits = [k.word for n, k in lib.board.looks.items() if part.name in lacks(lib, n)]
    given = [k.word for n, k in lib.board.looks.items() if part.name in lib.board.undrawn.get(n, []) and part.name not in lacks(lib, n)]
    drawn = [Terms([("Drawn in", ", ".join(k.word for n, k in lib.board.looks.items() if part.name not in lib.board.undrawn.get(n, []))), *([("From its values alone, with take.py and not on this page", ", ".join(given))] if given else []), *([("Not drawn yet in", ", ".join(waits))] if waits else [])])] if waits or given or not shown else []
    looks = made("Themes", drawn, [Live(stage(lib, part, first), [])] if shown else [])
    looks[0].id = "looks"  # the address of this section before the word was another one
    return out + looks


def heads(blocks: list) -> list:
    """[(id, words)] of the headings of a page."""
    found = [h for b in blocks for h in ([b] if isinstance(b, H) else [x for y in b.blocks if isinstance(y, Box) for x in y.blocks] if isinstance(b, Box) else []) if isinstance(h, H) and h.level == 2]
    return [(h.id or slug(h.text), plain(h.text)) for h in found]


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


def shown_here(lib: Library, path: str) -> Part | None:
    """The one component that a page of the site, and not of a component, shows live."""
    return next((p for n in {"index.html": ("handpan",), "themes.html": ("tabs",)}.get(path, ()) if (p := lib.by.get(n)) and (p.in_grid or p.played)), None)


def home(lib: Library, first) -> list:
    """What armory is, one component to touch in one theme, and the ways on. An old address of the first page led to a list: the way to that list has its id, and page.js goes on there."""
    way = lambda id, to, name: f'<li><a id="{id}" href="{to}" data-moved>{escape(name)}</a></li>'
    groups = [(slug(name), f"{ALL}#{slug(name)}", name) for name in lib.groups.values()]
    part = shown_here(lib, "index.html")
    themes = [[Link("Take a theme", "themes.html"), ": change the theme of your page"], *([[Link("Make your kit", KIT), ": change a theme until it is yours, and download it"]] if lib.kits else []), [Link("Make a theme", "make-a-look.html"), ": draw your own"]]
    hero = [Box("", [H(1, CLAIM, "armory"), P(IS, "is"), P([Link("Browse components", ALL), " ", Link("Get started", "install.html"), " ", Link("Build with AI", "build-with-ai.html")], "keys")]),
            *([Live(stage(lib, part, first, "", f'<a href="{part.page}">{part.word}</a>'), [])] if part else [])]
    return [Box("hero", hero),
            H(2, "Build with AI", "for-agents"), P(GIVE), ask(),
            H(2, "Components", "parts"), Live(f'<ul class="groups">{"".join(way(*g) for g in groups)}</ul><a id="states" href="{ALL}#states" data-moved hidden></a>', [List([[Link(name, to)] for _, to, name in groups])]),
            P(["Not sure which one? ", Link("Choose a component", "which.html"), " starts from what the person does."]),
            H(2, "Themes", "looks"), List(themes),
            H(2, "What is new"), List([[*said(e["title"]), " ", Quiet(e["date"])] for e in lib.changes[:3]]), P([f"Version {lib.version}: ", Link("the changelog", "changes.html"), "."])]


def components(lib: Library) -> list:
    return [H(1, "Components"), P([Link("Choose a component", "which.html"), " starts from what the person does. Here are all of them."], "is"), Box("lists", listed(lib), "div", ' id="parts"')]


def drawn_in(lib: Library) -> list:
    """{{themes}}: each look with its line, and its DESIGN.md. A pinned copy does not have those files: there each look has its link."""
    described = lib.ui.parent / "design" / "md"
    has = lambda k: not described.is_dir() or (described / k.name / "DESIGN.md").exists()
    return [P("A theme that is made for armory is yours to take. The theme of an app is an example. DESIGN.md says a theme in one file, for an AI."),
            List([[Strong(k.word), " ", Quiet("made for armory" if k.invented else "of an app"), ": ", changed(k.app.get("line", "")), *([" ", Link("DESIGN.md", f"{REPO}/blob/main/design/md/{k.name}/DESIGN.md")] if has(k) else [])] for k in sorted(lib.board.looks.values(), key=lambda k: not k.invented)])]


def elsewhere(lib: Library) -> list:
    """[(native:<element> or none, [(the part, its line of not_when)])]: the needs that no part of the library answers."""
    native = {}
    for p in lib.parts:
        for n in (p.guide or {}).get("not_when", []):
            if n["instead"].startswith("native:") or n["instead"] == "none":
                native.setdefault(n["instead"], []).append((p, n))
    return sorted(native.items(), key=lambda x: (x[0] == "none", x[0]))


def which(lib: Library) -> list:
    out = [H(1, "Choose a component", "which-part-do-i-need"),
           Live('<div class="ask" data-part="field" data-el="field" hidden><label data-el="label" for="need">What does the person do?</label><input data-el="input" id="need" type="search" autocomplete="off" enterkeyhint="search"><p data-el="hint" id="found" role="status">Some words, such as: notes, settings, one value</p></div>', [])]
    out.append(jumps(lib))
    for g, name in lib.groups.items():
        out.append(H(2, name))
        for p in lib.of(g):
            needs = [said(begin(u["say"])) for u in (p.guide or {}).get("use_when", [])] + [[*said(begin(n["say"])), " ", Quiet(["Rather than ", Link(q.word, q.page), ": ", *said(n["why"])])] for q, n in lib.sent.get(p.name, [])]
            out.append(Box("needs", [H(3, tag(p), p.name), P(said(p.one) if p.guide else NOT_WRITTEN)] + ([List(needs)] if needs else []), "section"))
    native = elsewhere(lib)
    if native:
        out.append(H(2, "No component of the library", "no-part-of-the-library"))
        for name, all_ in native:
            out.append(Box("needs", [H(3, instead(lib, name, "") if name != "none" else "The library has nothing for it", slug(name)), List([[*said(begin(n["say"])), " ", Quiet(["Rather than ", Link(p.word, p.page), ": ", *said(n["why"])])] for p, n in all_])], "section"))
    return out


def changes(lib: Library) -> list:
    out, day = [H(1, "Changelog", "changes"), P("What came into the library, the newest first.", "is")], ""
    for e in lib.changes:
        if e["date"] != day:
            day = e["date"]
            out.append(H(2, day, f"day-{day}"))
        out.append(Fold(said(e["title"]), [List([read(x)[0].text if read(x) else x for x in map(changed, e["lines"])])]))
    return out


def by_hand(lib: Library, name: str, text: str | None) -> list:
    if text is None:
        return [H(1, BY_HAND[name]), P("This page is in work.", "is"), P(["Until it is here, the way that works today is in ", Link("ui/lib/README.md", f"{REPO}/blob/main/ui/lib/README.md"), ". Each component also has its own lines under “Install”: see ", Link("all components", ALL), "."], "note")]
    before, there, after = filled(lib, text).partition("{{stage}}")  # the place of the live component
    part = shown_here(lib, f"{name}.html")
    blocks = [*read(before), *([Live(stage(lib, part, lib.first, ""), [])] if there and part else []), *read(after)]
    for b in blocks:
        if isinstance(b, H) and b.level == 1:
            b.id = name if name != "themes" else "all"  # the name of the file: the words of a title can change. "themes" is the switch of the live component
    fix = lambda t: t if re.match(r"\w+:|#|//", t) else re.sub(r"\.md(?=$|#)", ".html", t) if re.fullmatch(r"(?:parts/)?[\w-]+\.(?:md|html)(?:#[\w-]*)?|(?:llms\.txt|parts\.json|SKILL\.md)", t) and t != "SKILL.md" else t if t == "SKILL.md" else f"{REPO}/blob/main/{place(t)}"
    links(blocks, fix)
    blocks = [ask() if isinstance(b, Pre) and b.code == ASK else b for b in blocks]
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


def to_take(lib: Library) -> list:
    """The names of the looks that a person can take. ui/product/build.py writes over this line: there all of them."""
    return sorted(k.name for k in lib.board.looks.values() if k.invented)


def steps(lib: Library) -> str:
    """pages/steps.md: what an agent does, first in llms.txt and in SKILL.md. A pinned copy without ui/take.py has no ready/, and does not speak of it."""
    text = lib.steps if lib.ready else re.sub(r"^<!-- ready -->$.*?^<!-- /ready -->$\n", "", lib.steps, flags=re.M | re.S)
    return filled(lib, re.sub(r"^<!-- /?ready -->\n", "", text, flags=re.M)).strip()


def filled(lib: Library, text: str) -> str:
    """What a page by hand takes from the data: {{names}}, {{engines}}, {{choose}}, {{take}}, {{themes}}, {{kit}}. {{stage}} is of by_hand()."""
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
                P(["Themes to take: ", *code(to_take(lib)), "."])]
    def colours():
        rows = [lib.board.looks[n] for n in to_take(lib)]
        faces = lambda k: list(dict.fromkeys(re.findall(rf'"{k.name}/[^"]+"', (k.folder / "design" / "tokens.css").read_text("utf-8"))))
        return [Table(["Theme", "What it is", "Dark: ground, text", "Light: ground, text", "`font-family`"], [[[Code(k.name)], changed(k.app.get("line", "")), *([Code(k.dots[m][0]), " ", Code(k.dots[m][1])] for m in ("dark", "light")), [x for f in faces(k) for x in (Code(f), " ")][:-1]] for k in rows])]
    def undrawn():
        """Which parts not all of these looks draw: the parts with the same looks in one line."""
        groups = {}
        for p in lib.parts:
            groups.setdefault(tuple(n for n in to_take(lib) if p.name not in lacks(lib, n)), []).append(p.name)
        groups.pop(tuple(to_take(lib)), None)
        code = lambda list_: [x for n in list_ for x in (Code(n), ", ")][:-1]
        return [P("Each of these themes draws all components, but for these:"), List([[*(["Drawn in ", *code(of), " alone: "] if of else ["Drawn in none of them, so take them with no theme and write their CSS yourself: "]), *code(names), "."] for of, names in groups.items()])] if groups else []
    fill = {"names": names, "looks": colours, "undrawn": undrawn, "engines": lambda: [List([[Link(e["name"], f"{REPO}/tree/main/engines/{e['name']}"), ": ", *said(e["what"])] for e in lib.engines])] if lib.engines else [P("None yet.")],
            "choose": choose, "take": lambda: take_line(lib), "themes": lambda: drawn_in(lib),
            "kit": lambda: [P(["To change the colours, the corners or the typeface of a theme before you take it: ", Link("Make your kit", KIT), "."])] if lib.kits else []}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: markdown(fill[m[1]]()).strip() if m[1] in fill else m[0], text)


def lost() -> list:
    """The page for an address that is not there."""
    return [H(1, "There is no page at this address"), P("The address can be old, or have a mistake in it. The search at the top finds each component.", "is"),
            List([[Link("Home", "/index.html")], [Link("All components", f"/{ALL}")], [Link("Choose a component", "/which.html"), ": from what a person does to the component"]])]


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


# what a person opened and closed in the menu stays so on the next page (page.js keeps it). Here and not in page.js, so that nothing moves after the first picture. In a private window all is as it comes
KEPT = "<script>try { for (const [id, open] of Object.entries(JSON.parse(sessionStorage.getItem('library menu')) ?? {})) document.querySelector(`.side [aria-controls=\"${id}\"]`)?.setAttribute('aria-expanded', open); } catch {}</script>"


def to_top(path: str) -> str:
    """From a page to the folder of the site."""
    return "/" if path == LOST else "../" * path.count("/")


def menu(lib: Library, path: str, blocks: list) -> str:
    """The one menu of the site, a side-nav of the library: at the side of a wide screen, over the page on a phone. The section of the page is open, and under the page stand its headings. Sections, groups and the page itself open and close."""
    up = to_top(path)
    word = lambda to: MENU_SAYS.get(to) or BY_HAND.get(to[:-5], pretty(to[:-5]))
    has = lambda to: to != KIT or lib.kits
    own = [(i, name) for i, name in heads(blocks)] if path.startswith("parts/") or path[:-5] in lib.pages else []
    # what is on this page. The name of the page opens and closes it (page.js); with no script it is open
    places = f"places-{path.split('/')[-1][:-5]}"
    marks = f'<ul id="{places}">' + "".join(f'<li><a href="#{i}">{escape(name)}</a></li>' for i, name in own) + "</ul>" if own else ""

    def entry(to, name, after=""):
        here = (' aria-current="page"' + (f' aria-expanded="true" aria-controls="{places}"' if marks else "")) if to == path else ""
        return f'<li data-el="entry"><a data-el="link" href="{to if re.match("https:", to) else up + to}"{here}>{escape(name)}</a>{after}{marks if here else ""}</li>'

    def section(name, pages):
        inside = f'<ul data-el="list">{"".join(entry(to, word(to)) for to in pages if has(to))}</ul>'
        if name == "Components":
            inside += "".join(f'<section data-el="group"><h2><button type="button" data-el="head" aria-expanded="true" aria-controls="of-{g}">{title} <small>{len(lib.of(g))}</small></button></h2><ul data-el="body" id="of-{g}">{"".join(entry(p.page, p.word, inline([lib.sign(p.state)])) for p in lib.of(g))}</ul></section>' for g, title in lib.groups.items())
        is_open = path in pages or name == "Components" and path.startswith("parts/")
        return f'<li data-el="group"><button type="button" data-el="head" aria-expanded="{str(is_open).lower()}" aria-controls="of-{slug(name)}">{name}</button><div data-el="body" id="of-{slug(name)}">{inside}</div></li>'

    placed = {to for pages in MENU.values() for to in pages} | {"build-with-ai.html"}
    last = [entry("build-with-ai.html", "Build with AI"), *(entry(f"{n}.html", word(f"{n}.html")) for n in lib.pages if f"{n}.html" not in placed), entry("changes.html", "Changelog"), entry(REPO, "GitHub")]
    # it comes as a popover, so its button works with no script too. On a wide screen site.css shows it at the side at once, and the library makes it a part of the page
    wide = 1280 if path == KIT else 1000
    return (f'<nav class="side" id="menu-of-site" data-part="side-nav" data-el="side-nav" data-side="(min-width: {wide}px)" popover aria-label="Menu"><button type="button" data-el="close">Close</button>'
            f'<ul data-el="list">{"".join(section(name, pages) for name, pages in MENU.items())}{"".join(last)}</ul></nav>{KEPT}')


def moved(path: str, blocks: list) -> str:
    """The places that a page had before and that stand on another one now: page.js goes on to them. A page that is not written yet has none of its own."""
    own = {f"#{i}" for i, _ in heads(blocks)}
    return "".join(f'<a id="{old}" href="{to}" data-moved hidden></a>' for old, to in MOVED.get(path, {}).items() if to[0] != "#" or to in own)


def frame(lib: Library, path: str, title: str, blocks: list, script: str, head: str = "", about: str = "") -> str:
    up = to_top(path)
    of_file = path.split("/")[-1][:-5]
    twin, twin_link = ("", "") if path == LOST else (f'<link rel="alternate" type="text/markdown" href="{of_file}.md">\n', f' <a href="{of_file}.md">This page as Markdown</a>.')
    foot = [("index.html", "Home"), ("install.html", "Get started"), (ALL, "Components"), ("themes.html", "Themes"), ("build-with-ai.html", "Build with AI"), ("changes.html", "Changelog")]
    privacy = f'<a href="{PRIVACY}">Privacy</a>' if lib.at_root else ""
    here = lambda to: ' aria-current="page"' if to == path else ""
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
{lib.reserve}<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="{escape(about or CLAIM)}">
<meta name="theme-color" content="#f4f4f4">
{lib.robots}<title>{escape(title)}</title>
{shared(lib, path, title, about or CLAIM)}{icon(lib, path)}{twin}<link rel="stylesheet" href="{up}site.css">
{head}<script src="{up}{script}" defer></script>
</head>
<body{' class="first"' if path == "index.html" else ' class="making"' if path == KIT else ""}>
<header class="top" data-part="top-bar" data-el="top-bar"><a class="skip" data-el="skip" href="#main">To the text</a><button type="button" class="opener" data-el="opener" popovertarget="menu-of-site" aria-label="Menu"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M2 4.5h16M2 10h16M2 15.5h16" fill="none" stroke="currentColor" stroke-width="2"/></svg></button><a class="home" data-el="name" href="{up}index.html"{here("index.html")}>{TITLE}</a><form class="find" id="find" role="search" action="{up}which.html" data-from="{up}"><div data-part="field" data-el="field"><label data-el="label" for="query"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M13 13l5 5M2.5 8.5a6 6 0 1 0 12 0a6 6 0 1 0-12 0" fill="none" stroke="currentColor" stroke-width="2"/></svg><span>Search</span></label><input data-el="input" id="query" type="search" placeholder="A name, a need or a word" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" aria-keyshortcuts="/"></div><div class="answers"><p id="found-now" role="status"></p><ul id="results" class="results"></ul></div></form></header>
<div class="page">
{menu(lib, path, blocks)}
<main id="main" tabindex="-1">
{moved(path, blocks)}{html(blocks)}
</main>
<footer><nav aria-label="Foot">{"".join(f'<a href="{up}{to}"{here(to)}>{name}</a>' for to, name in foot)}{privacy}</nav><p>{lib.stand()}</p><p>MIT licence. <a href="{REPO}">The code</a>.{twin_link}</p></footer>
</div>
</body>
</html>
"""


def shared(lib: Library, path: str, title: str, about: str) -> str:
    """At its own address: which address a page has, and what a link to it shows when somebody sends it. The page for a wrong address has none, and no search lists it."""
    if not lib.at_root:
        return ""
    if path == LOST:
        return '<meta name="robots" content="noindex">\n'
    at = address(path)
    og = {"type": "website", "title": title, "description": about, "url": at, "image": SITE + PICTURE, "image:alt": SEEN}
    return f'<link rel="canonical" href="{at}">\n' + "".join(f'<meta property="og:{k}" content="{escape(v)}">\n' for k, v in og.items()) + '<meta name="twitter:card" content="summary_large_image">\n' + (told() if path == "index.html" else "")


def told() -> str:
    """What a search engine reads of the site and of the library, on the home alone. The words are those of the home."""
    of = [{"@type": "WebSite", "url": SITE, "name": TITLE, "description": ABOUT, "inLanguage": "en"},
          {"@type": "SoftwareSourceCode", "name": TITLE, "url": SITE, "description": CLAIM, "codeRepository": REPO, "license": "https://opensource.org/license/mit"}]
    return f'<script type="application/ld+json">{json.dumps({"@context": "https://schema.org", "@graph": of}, ensure_ascii=False)}</script>\n'


def icon(lib: Library, path: str) -> str:
    """The icon stands at the root of SITE. A copy in a folder of another site has no such files, and that site has an icon of its own."""
    if not lib.at_root:
        return NO_ICON
    up = "/" if path == LOST else to_top(path) or "./"
    return f"""<link rel="icon" href="{up}favicon.ico" sizes="32x32">
<link rel="icon" href="{up}icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{up}apple-touch-icon.png">
<link rel="manifest" href="{up}manifest.webmanifest">
"""


def address(path: str) -> str:
    return SITE + ("" if path == "index.html" else path)


def tried(lib: Library, e: dict, part: Part) -> str:
    """An example alone in the empty page, byte for byte as a person copies it, with lib/ beside it. More than that: light and dark, and what tells the page of the part how high it is."""
    more = f'{lib.reserve}{lib.robots}{NO_ICON}<style>:root {{ color-scheme: light dark; font: 16px/1.5 system-ui, sans-serif; }} body {{ margin: 16px; }}</style>\n<script src="../js/try.js"></script>\n'
    return EMPTY.replace("<title>A page</title>\n", f'<title>{escape(part.word)}: {escape(e["name"])}</title>\n{more}').replace("<!-- the example -->", e["code"]) + "\n"


# ---- what an agent and the search read -----------------------------------------------------------------------------------------------------

def parts_json(lib: Library) -> dict:
    return {"about": f"{TITLE}. {CLAIM} In the data a component is a `part` and a theme is a `look`. Each part has its contract (what it does) and its guide (when to take it, and in `status.state` how far it is: `states` says what each one means). `coming` are planned and have no page. A page is relative to this file. `files` are in try/lib/ here, and in lib/ of an app; `take` are the names for ui/take.py; `import` brings the functions of `calls`. One part alone: parts/<part>.json.", "repo": REPO,
            "groups": [{"group": g, "name": name, "parts": [p.name for p in lib.of(g)]} for g, name in lib.groups.items()],
            "states": lib.states, "coming": lib.coming,
            "looks": [{"name": n, "line": k.app.get("line", ""), "kind": "playground" if k.invented else "app"} for n, k in lib.board.looks.items()],
            "parts": [{"part": p.name, "group": p.group, "page": p.page[:-5] + ".md", "take": taken(lib.lib, p), "files": files_of(lib.lib, taken(lib.lib, p)), "import": calls_of(lib.lib, p), "contract": p.contract, "guide": p.guide,
                       "examples": [{"name": e["name"], "good": e["good"], "page": f"try/{e['markup']}", "code": e["code"]} for e in p.examples], "markup": p.bare} for p in lib.parts],
            "engines": lib.engines}


def llms(lib: Library, titles: dict) -> str:
    row = lambda p: [Link(p.word, p.page), " ", lib.sign(p.state), ": ", *(said(p.one) if p.guide else ["its guide is in work; its contract is there"]), *([" Forms: ", ", ".join(f["name"] for f in p.guide["forms"]), "."] if p.guide and p.guide.get("forms") else [])]
    blocks = [H(1, TITLE), P([CLAIM, " Each component is behaviour on native HTML. A theme draws it, and your app gives the words, the values and the sound."], "note"), P("{{steps}}"),
              H(2, "The pages"), List([[Link("Choose a component", "which.html"), ": from what a person does to the component, with the cases where a component is wrong"], *([Link(t, n), ": ", about] for n, (t, about) in titles.items()),
                                   *([[Link("Make your kit", KIT), ": a page for a person; what an agent does in its place"]] if lib.kits else []), [Link("SKILL.md", "SKILL.md"), ": how to choose, take, draw and check, in one file"], [Link("parts.json", "parts.json"), f": all contracts, guides and examples as data, {(len(json.dumps(parts_json(lib), ensure_ascii=False, indent=1)) + 999) // 1000} kB. One component alone is ", Code("parts/<part>.json")]])]
    for g, name in lib.groups.items():
        blocks += [H(2, name), List([row(p) for p in lib.of(g)])]
    blocks += [H(2, "Optional"), List([[Link("Changelog", "changes.html"), ": what came into the library, the newest first"], [Link("The code", REPO), ": the repository"]])]
    return markdown(blocks).replace(f"\n{CLAIM}", f"\n> {CLAIM}", 1).replace("{{steps}}", steps(lib), 1)


def index_of(lib: Library, pages: dict) -> list:
    """For the search: what a person can say of a page, the best first. js/page.js gives each list its weight."""
    out = []
    for p in lib.parts:
        g, c = p.guide or {}, p.contract
        needs = [plain(said(u["say"])) for u in g.get("use_when", [])] + [plain(said(n["say"])) for _, n in lib.sent.get(p.name, [])]
        out.append({"name": p.word, "to": p.page, "group": lib.groups[p.group], "is": changed(p.one), "names": [f["name"] for f in g.get("forms", [])] + [pretty(n) for n in p.played if n != p.name] + [c.get("also", ""), ALSO.get(p.name, ""), lib.each.get(p.name, {}).get("search", "")], "needs": needs,
                    # each word of the guide and the contract one time: they count little
                    "words": " ".join(sorted(set(re.findall(r"[^\W\d_]{3,}", json.dumps([g, {k: v for k, v in c.items() if k != "source"}], ensure_ascii=False).lower()))))})
    for path, (title, blocks) in pages.items():
        for b in blocks:
            if isinstance(b, H) and b.level <= 2:
                out.append({"name": plain(b.text), "to": path + (f"#{b.id or slug(b.text)}" if b.level == 2 else ""), "is": title if b.level == 2 else "", "names": [], "needs": [], "words": ""})
    for name, needs in elsewhere(lib):
        out.append({"name": "Nothing in the library" if name == "none" else plain(instead(lib, name, "")), "to": f"which.html#{slug(name)}", "is": "The library has no component for it." if name == "none" else "No component of the library: the browser has it.", "names": [], "needs": [plain(said(n["say"])) for _, n in needs], "words": " ".join(n["why"] for _, n in needs)})
    out += [{"name": f"Engine: {e['name']}", "to": "foundations.html#engines", "is": e["what"], "names": [e["name"]], "needs": [], "words": " ".join(e.get("exports", {}))} for e in lib.engines]
    return out


# ---- writing -------------------------------------------------------------------------------------------------------------------------------

ONE_CELL = "[data-grid]{display:block!important}[data-grid]>[data-item]{display:block!important;height:100%;contain:none!important;content-visibility:visible!important}[data-cell]{height:100%}[data-cell=\"drawer\"]{contain:layout paint}"  # a drawer is fixed on its page: here that is the tile


def bare(js: str) -> str:
    """A script without empty lines and the room at the start of a line, without the comments that have lines of their own, without a type and the reason of an empty block in a line of code, and without those behind code whose end is sure: the quotes before them are in pairs. The others stay: to find their end needs a parser. Not known here: a `//` in a regular expression or behind an escaped quote, a type or an empty block with its reason in a text, a type with no space before it, and a comment, an empty line or room at the start of a line in a template of more than one line. A test reads each script with a parser, before and after, and is red at one of these (docs.test.mjs)."""
    js = re.sub(r"^[ \t]*(?://.*|/\*(?:(?!\*/)[^\0])*\*/[ \t]*)\n", "", js, flags=re.M)
    js = re.sub(r"\n{2,}", "\n", js)
    # in a line of code: the type of a name, and why a block is empty
    js = re.sub(r"/\*\* @(?:type|param) \{[^{}*`'\"\n]*\}(?: \w+)? \*/ |(?<=\{ )/\*[^*`'\"\n]*\*/ (?=\})", "", js)
    js = re.sub(r"^[ \t]+", "", js, flags=re.M)  # the room at the start of a line
    return re.sub(r"^(.*[;{},)\]]) +// .*$", lambda m: m[0] if any(m[1].count(q) % 2 for q in "'\"`") or "/*" in m[1] else m[1], js, flags=re.M)


def no_desk(lib: Library) -> str:
    """The layouts that the board joins, without those of the parts of a desktop app: no page shows one live yet, so none carries them."""
    board, small, css = lib.board, lib.kit.small, lib.board.lib
    for name in ("hang", *(n for n, f in board.form.items() if f["desk"])):
        if (sheet := lib.lib / f"{name}.css").is_file():
            css = css.replace(small(sheet.read_text("utf-8")), "")
    if board.form and css == board.lib:
        raise SystemExit("ui/docs/build.py: the layouts of the parts of a desktop app are not where they were: see board.lib in ui/gallery/board_build.py")
    return re.sub(r"\n\s*\n", "\n", css)     # the sheets that went out leave empty lines, and a page carries them for nobody


def scripts(lib: Library, out: Path) -> None:
    """js/page.js: the library's own parts for the frame. js/find.js: the search, when a person goes to its field. js/which.js: with both, and the list of needs. js/part-<part>.js: with the board, for a standard part. js/reader.js and js/extra.js: for the parts that no board has (SHEETS). js/play.js: with the instruments. try.js: in the page of an example."""
    kit, board, small = lib.kit, lib.board, lib.kit.small
    code = partial(kit.script, art=False)  # no theme of the site asks for art: the file comes when one does
    (out / "js").mkdir()
    (out / "js" / "art.js").write_text(bare((lib.lib / "art.js").read_text("utf-8")), "utf-8")
    data = json.loads(kit.data(replace(board, frame=board.frame + ONE_CELL)))
    data["lib"] = no_desk(lib)
    hook = (HERE / "live.js").read_text("utf-8")
    alone = json.dumps({k: v for k, v in data.items() if k != "played"}, ensure_ascii=False, separators=(",", ":"))
    # the pieces of the board, as it is: board.py names them. The view of one part in all looks has no place here
    own = tuple(n for n in inspect.signature(kit.script).parameters["own"].default if n not in ("board_compare.js", "board_groups.js"))  # what the page of the board alone has
    page = "../docs/page.js"
    # no page shows a part of a desktop app live yet: its examples have pages of their own (try/), with their own files. So no script of the site has them
    words_alone = replace(board, form={n: f for n, f in board.form.items() if not f["desk"] or n in FRAME})
    # a page with one standard part has no part of the group "Form" live, and a page with nothing live has the frame alone, and what its words use: tabs, disclosures, the search
    grid_alone = replace(board, form={n: f for n, f in board.form.items() if n in FRAME})
    small_frame = replace(grid_alone, bare={n: b for n, b in board.bare.items() if n in ("button", "disclosure", "field", "tabs")})
    (out / "js" / "page.js").write_text(bare(code(small_frame, (page,)) + "\n"), "utf-8")
    (out / "js" / "find.js").write_text(bare("'use strict';\n{\n" + kit.joined([HERE / "find.js"]) + "\n}\n"), "utf-8")
    (out / "js" / "which.js").write_text(bare(code(small_frame, ("../docs/find.js", page, "../docs/which.js")) + "\n"), "utf-8")
    # one for each standard part: its own script, and those of the frame and of the switch of the look
    for name in board.bare:
        few = replace(grid_alone, bare={n: b for n, b in board.bare.items() if n in (*small_frame.bare, "choice", name)})
        (out / "js" / f"part-{name}.js").write_text(bare(hook.replace("{/* DATA */}", alone) + code(few, ("board.js", page)) + "\n"), "utf-8")
    for sheet, parts in SHEETS.items():
        more = replace(grid_alone, bare={**board.bare, **{n: lib.beside[n] for n in parts if n in lib.beside}})
        (out / "js" / f"{sheet}.js").write_text(bare(hook.replace("{/* DATA */}", alone) + code(more, ("board.js", "../docs/beside.js", page)) + "\n"), "utf-8")
    (out / "js" / "play.js").write_text(bare(hook.replace("{/* DATA */}", json.dumps(data, ensure_ascii=False, separators=(",", ":"))) + code(words_alone, (*own, page)) + "\n"), "utf-8")
    (out / "js" / "try.js").write_text(bare((HERE / "try.js").read_text("utf-8")), "utf-8")
    sheet = "\n".join(small(f.read_text("utf-8")) for f in (*(lib.lib / f"{n}.css" for n in FRAME if (lib.lib / f"{n}.css").exists()), HERE / "site.css")) + "\n" + kit.dots(board).split("\n", 1)[1] + "\n"
    (out / "site.css").write_text(re.sub(r""""[^"\n]*"|'[^'\n]*'| (?=[{}])|(?<=[{;:]) |; ?(?=\n?\})""", lambda m: m[0] if m[0][0] in "\"'" else "", sheet), "utf-8")  # each page has it: no room beside a brace, a colon or a semicolon, and no last semicolon. A text in quotes stays


def looks(lib: Library, out: Path) -> None:
    """looks/<look>/: its files as the board writes them; and for each page the markup of that page alone."""
    kit, board = lib.kit, lib.board
    kit.write_files(board, out / "looks")
    for sheet in (out / "looks").glob("*/look.css"):      # no page shows the plain set of a form live, and it is a quarter of the CSS of a look. A standard part that the base draws, as the field, brings its own
        base = kit.based(board.looks[sheet.parent.name].folder, [*board.bare])[1]
        base = kit.less_art(lib.ui, base)  # stage.css has them
        sheet.write_text("\n".join(filter(None, [sheet.read_text("utf-8").split(kit.FORM_FROM)[0].rstrip(), kit.small(base)])) + "\n", "utf-8")
    (out / "looks" / "stage.css").write_text(f"{no_desk(lib)}\n{board.frame}\n{ONE_CELL}\n", "utf-8")
    for name in ("grid.css", "board.js", "parts.js", "files.js"):
        (out / "looks" / name).unlink()
    dump = lambda file, value: file.write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")), "utf-8")
    css = lambda f: kit.small(kit.for_document(f.read_text("utf-8"))[1]) if f.exists() else ""
    for name, k in board.looks.items():
        for sheet, parts in SHEETS.items():
            (out / "looks" / name / f"{sheet}.css").write_text("\n".join([*(css(lib.lib / f"{n}.css") for n in parts), (out / "looks" / name / "look.css").read_text("utf-8"), css(k.folder / f"{sheet}.css"), kit.small(kit.less_art(lib.ui, kit.based(k.folder, [*parts])[1]))]), "utf-8")
        folder, drawn = out / "looks" / name, kit.drawn_as(k)
        for old in ("look.json", "foundations.json"):
            (folder / old).unlink()
        for p in lib.parts:
            if p.in_grid or p.played:
                dump(folder / f"{p.name}.json", {"markup": {p.name: k.markup[p.name]} if p.in_grid else {}, **({"instruments": {n: drawn[n] for n in p.played if n in drawn}} if p.played else {})})


def kit_page(lib: Library, out: Path, taken: dict | None) -> list:
    """The page of ui/make/, with its files. taken: what the lock of a kit says of a version ({repo, tag}); then the product has cleaned the looks already."""
    make = script_module(lib.ui / "make" / "build.py", "docs_make")
    told = make.data(make.Drawn(lib.commit or "0" * 40, lib.ui, clean=bool(taken)), **(taken or {}))
    app = make.in_site(out, told, lib.kit, (HERE / "page.js",), lib.kit.small, tuple(lib.lib / f"{n}.js" for n in FRAME))
    return [Live(app, [H(1, "Make your kit"), P("On this page a person starts from one of the themes, changes its colours, corners, lines, spaces, typeface and effects, sees the components change by day and by night, and downloads a kit: the components with their lock, the theme, a page that opens, and a DESIGN.md. It needs a browser: here is what an agent can do without one.", "is"),
                       List([["Take components and a theme with ", Code("ui/take.py"), ": see ", Link("Install", "install.html"), "."], ["Draw a theme: see ", Link("Make a theme", "make-a-look.html"), "."],
                             ["Send a person to a kit: the address of the page holds it, as in ", Code("make-your-kit.html#look=ram&main=1f6feb&corner=12&shadow=hard"), "."]])])]


def lacks(lib: Library, look: str) -> frozenset[str]:
    """What nobody gets drawn in this look. A look with a values.css has the parts of the base from its values alone, when take.py brings them; the board does not show them yet."""
    if look not in lib.lacking:  # asked for each component on each page: the folder is read one time
        waits = frozenset(lib.board.undrawn.get(look, []))
        lib.lacking[look] = waits - {f.stem for f in (lib.lib / "draw").glob("*.css")} if (lib.board.looks[look].folder / "values.css").is_file() else waits
    return lib.lacking[look]


class Files:
    """The files of this copy of ui/, as ui/take.py reads them."""
    name = "this copy"

    def __init__(self, ui: Path):
        self.ui = ui
        self.there = {f"ui/{p.relative_to(ui).as_posix()}" for folder in ("lib", "concepts", "fronts") for p in (ui / folder).rglob("*") if p.is_file()}

    def read(self, name: str) -> bytes:
        return (self.ui / name[3:]).read_bytes()


def ready(lib: Library, out: Path) -> None:
    """ready/<look>/: each look to take, for an agent with no Python: what take.py writes into lib/look/ for all parts, in one style sheet that has the layouts in it. ready/files.json: which files go with which part."""
    take, source = script_module(lib.ui / "take.py", "docs_take"), Files(lib.ui)
    names = sorted(p.name for p in lib.parts)
    files = {"about": "For each component: `lib`, from try/lib/ to lib/; `look`, from ready/<theme>/ to lib/look/, when it is there; `markup`, ready/<theme>/markup/<name>.txt, for your page. For each theme: `files`, from ready/<theme>/ to lib/look/; `not_drawn`, the components that it does not draw.",
             "components": {n: {"lib": [t for f in files_of(lib.lib, [n]) if f.endswith(".js") for t in (f, f"{f[:-3]}.d.ts") if (lib.lib / t).is_file()], "look": [], "markup": []} for n in names}, "themes": {}}
    for look in to_take(lib):
        drawn = {n.removeprefix("look/"): body for n, body in take.look_of(look, names, source).items()}
        flat = re.sub(r'^@import "\.\./([^"]+)";$', lambda m: (lib.lib / m[1]).read_text("utf-8"), drawn["look.css"].decode("utf-8"), flags=re.M)
        drawn["look.css"] = f"{lib.kit.small(flat)}\n".encode()
        own = []
        for name, body in drawn.items():
            to = out / "ready" / look / re.sub(r"^(markup/.+)\.html$", r"\1.txt", name)  # as a text: what fetches a page for an agent often gives it the words of an HTML file alone
            to.parent.mkdir(parents=True, exist_ok=True)
            to.write_bytes(body)
            form = Path(name.replace(".d.ts", ".js")).stem  # the types of a script go where it goes
            of = [form] if form in names else list(dict.fromkeys(re.findall(r'data-part="([\w-]+)"', drawn[f"markup/{form}.html"].decode()))) if f"markup/{form}.html" in drawn else []
            for part in (p for p in of if p in names):  # a form of a part stands with the part, and a fader with the dial and the meter
                has = files["components"][part]["markup" if name.startswith("markup/") else "look"]
                has += [x for x in [form if name.startswith("markup/") else name] if x not in has]
            own += [name] if not of else []
        files["themes"][look] = {"files": sorted(own, key=lambda n: (n != "look.css", n)), "not_drawn": [n for n in names if n in lacks(lib, look)]}
    (out / "ready" / "files.json").write_text(json.dumps(files, ensure_ascii=False, separators=(",", ":")).replace('},"', '},\n"') + "\n", "utf-8")
    if (licence := next((f for f in (lib.ui / "LICENSE", lib.ui.parent / "LICENSE") if f.is_file()), None)):
        shutil.copyfile(licence, out / "ready" / "LICENSE")


def script_module(path: Path, name: str):
    spec = importlib.util.spec_from_file_location(name, path)
    made = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(made)
    return made


def write_site(ui: Path, out: Path, found: bool = False, commit: str | None = None, taken: dict | None = None, at_root: bool = False) -> dict:
    """The whole site in one folder. Gives back { path: blocks } of its pages. found: a search engine may list it; else each page says noindex.
    commit: for the line at the foot, when neither PIN.toml nor git can say it. taken: {repo, tag} of a version, for the lock of a kit that a person makes on the page.
    at_root: the folder is the root of SITE. It names that domain (CNAME), each page its address there, and it has a sitemap, robots.txt, an icon, a picture for a link and a page for an address that is not there. A search engine may list it."""
    lib = Library(Path(ui).resolve(), found or at_root, commit, at_root)
    lib.version = taken["tag"].removeprefix("ui-v") if taken else "0"
    if out.exists():
        shutil.rmtree(out)
    (out / "parts").mkdir(parents=True)
    (out / "try").mkdir()
    first = lib.first
    scripts(lib, out)
    looks(lib, out)
    for f in sorted(lib.lib.rglob("*")):
        if f.suffix in (".js", ".css") or f.name.endswith(".d.ts"):
            (out / "try" / "lib" / f.relative_to(lib.lib)).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(f, out / "try" / "lib" / f.relative_to(lib.lib))

    if lib.ready:
        ready(lib, out)
    pages = {"index.html": (TITLE, home(lib, first)), ALL: ("Components", components(lib)), "which.html": ("Choose a component", which(lib))}
    for name, text in lib.pages.items():
        blocks = by_hand(lib, name, text)
        pages[f"{name}.html"] = (plain(next(b.text for b in blocks if isinstance(b, H))), blocks)
    pages["changes.html"] = ("Changelog", changes(lib))
    site = dict(pages)
    if lib.kits:
        pages[KIT] = ("Make your kit", kit_page(lib, out, taken))
        site[KIT] = ("Make your kit", [H(1, "Make your kit")])
    for p in lib.parts:
        pages[p.page] = (p.word, part_page(lib, p, first))
        for e in p.examples:
            (out / "try" / e["markup"]).write_text(tried(lib, e, p), "utf-8")
    for path, (title, blocks) in pages.items():
        part = lib.by.get(path[6:-5]) if path.startswith("parts/") else shown_here(lib, path)
        live = part and (part.in_grid or part.played)
        head = f'<link rel="stylesheet" href="{"../" * path.count("/")}looks/{first.name}/page.css">\n' if live else ""
        if path == KIT:
            head = '<link rel="stylesheet" href="make/maker.css">\n<script src="make/data.js" defer></script>\n'
        script = "js/make.js" if path == KIT else "js/which.js" if path == "which.html" else "js/page.js" if not live else f"js/{part.sheet}.js" if part and part.beside else f"js/part-{part.name}.js" if part and part.in_grid else "js/play.js"
        (out / path).write_text(frame(lib, path, f"{TITLE}: {CLAIM[0].lower()}{CLAIM[1:-1]}" if path == "index.html" else f"{title} · {TITLE}", blocks, script, head, changed(part.one) if path.startswith("parts/") else ABOUT if path == "index.html" else ""), "utf-8")
        (out / path[:-5]).with_suffix(".md").write_text(f"{markdown(blocks)}\n{lib.stand(True)}\n", "utf-8")
    if at_root:
        at_home(lib, out, pages)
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


def at_home(lib: Library, out: Path, pages: dict) -> None:
    """What a site has at an address of its own. With no CNAME in the folder, GitHub Pages takes the domain away."""
    (out / "CNAME").write_text(urlsplit(SITE).hostname + "\n", "utf-8")
    (out / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n", "utf-8")
    (out / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{escape(address(p))}</loc></url>\n" for p in sorted(pages)) + "</urlset>\n", "utf-8")
    (out / LOST).write_text(frame(lib, LOST, f"No page here · {TITLE}", lost(), "js/page.js"), "utf-8")
    for file in (HERE / PICTURE, *ICONS.iterdir()):
        shutil.copyfile(file, out / file.name)


def first_line(blocks: list) -> str:
    """What a page by hand is about: its headings."""
    return ", ".join(plain(b.text).lower() for b in blocks if isinstance(b, H) and b.level == 2) or "one page"


def by_skill(lib: Library) -> str:
    return filled(lib, lib.skill.replace("{{steps}}", steps(lib), 1))


def main() -> None:
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("out", nargs="?", type=Path, default=HERE / "out" / "site")
    args.add_argument("--ui", type=Path, default=HERE.parent, help="another copy of ui/")
    args.add_argument("--found", action="store_true", help="search engines may list it: no page says noindex")
    args.add_argument("--at-root", action="store_true", help=f"as it stands at {SITE}: with its domain, sitemap, page for a wrong address, icon and picture for a link")
    a = args.parse_args()
    pages = write_site(a.ui, a.out, a.found, at_root=a.at_root)
    files = [p for p in a.out.rglob("*") if p.is_file()]
    print(f"{a.out}: {len(pages)} pages, {len(files)} files, {sum(p.stat().st_size for p in files) / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
