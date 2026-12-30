#!/usr/bin/env python3
"""An app takes files of the behaviour library (ui/lib/) or engines (engines/) by copy, with a lock that says which commit they come from.

With no clone: this one file, a tag, and Python 3.9 or newer.
    python3 take.py tabs slider --tag ui-v0.1.0 --into lib                    core.js, these parts, each with its types, its contract and its guide, lib.css, LICENSE, and lock.json
    python3 take.py tabs slider --look minimal --tag ui-v0.1.0 --into lib     and a look for these parts, in lib/look/: its CSS, its markup, its fonts with their licences
    python3 take.py sheet --into lib                                          one more, at the tag of the lock
    python3 take.py tabs --react --tag ui-v0.2.0 --into src/lib               and each part as components for React, in lib/react/. It stays so for the parts that come later; --no-react takes them away
    python3 take.py --tag ui-v0.2.0 --into lib                                an update: what the lock names, at another tag
    python3 take.py --check lib                                               exit 1, and the name of each file that is not the one of the lock

With the folder of a version, unpacked: the same words with no --tag, and no network. The files are those of the folder, each compared with ui/files.json.
    python3 <folder>/ui/take.py tabs slider --look minimal --into <app>/lib

With a clone of the toolkit: the same words with no --tag. The files are those of a commit (HEAD of the clone, or --at), not of the folder.
    python3 <toolkit>/ui/take.py choice sheet slider --into <app>/lib
    python3 <toolkit>/ui/take.py tabs --look ./my-look --into <app>/lib       a look of your own, in a folder anywhere. An unpacked version can do this too
    python3 <toolkit>/ui/take.py handpan --into <app>/lib                     an instrument too: it comes in lib/instruments/, with its layout, instruments.css and the parts that it is made of
    python3 <toolkit>/ui/take.py --engines random --into <app>/engines        an engine, in a folder of its own with its own lock.json. The engines that are there already come too

What it does on the network: it asks one host, over HTTPS, for ui/files.json of the tag, and then for the files that you named. That list has a sha256 for each file.
All files are read and compared before the first one is written; when one is wrong, nothing is written. It follows no redirect and sends nothing about you.
A file that was edited by hand is not written over, and the call says its name. --check reads only the folder: it needs no clone and no network.
"""
from __future__ import annotations

import argparse
import copy
import hashlib
import html
import html.parser
import http.client
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

REPO, PATH, ENGINES, LIST = "apcanario/toolkit", "ui/lib", "engines", "ui/files.json"
HOST = f"https://raw.githubusercontent.com/{REPO}"
TAG = r"ui-v\d+\.\d+\.\d+"
SAFE = re.compile(r"(?:[A-Za-z0-9_-][A-Za-z0-9_.-]*/)*[A-Za-z0-9_-][A-Za-z0-9_.-]*")       # no "..", no "/" at the start, no "\", no ":"
MOST = 5_000_000                                                                             # bytes: no file of the library is near it
CLONE = Path(__file__).resolve().parent.parent


def stop(why: str):
    raise SystemExit(f"take.py: {why}")


def sha(body: bytes) -> str:
    return hashlib.sha256(body).hexdigest()


def locked(into: Path) -> dict:
    lock = into / "lock.json"
    return json.loads(lock.read_text("utf-8")) if lock.exists() else {"files": {}}


def check(into: Path) -> list[str]:
    """What is wrong with the copy, a line for each file."""
    lock = locked(into)
    if not lock["files"]:
        return [f"{into}: no lock.json that names a file"]
    bad = [] if re.fullmatch(r"[0-9a-f]{40}", lock.get("commit", "")) else ["lock.json: `commit` is not a whole commit id"]
    for name, want in lock["files"].items():
        file = into / name
        if not file.is_file():
            bad.append(f"{name}: missing")
        elif sha(file.read_bytes()) != want:
            bad.append(f"{name}: edited by hand. To have it back, delete it and take again; a change for good is made in {REPO}")
    found = sorted(p.relative_to(into).as_posix() for p in into.rglob("*") if p.is_file())
    return bad + [f"{name}: not in the lock" for name in found if name not in {*lock["files"], "lock.json"}]


# ---- Where the files come from: a clone, the folder of a version, or a tag over HTTPS. Each has `commit`, `there` (the names of all files) and `read(name)`.

def git(clone: Path, *args: str) -> bytes:
    got = subprocess.run(["git", "-C", str(clone), *args], capture_output=True)
    if got.returncode:
        stop(f"git {' '.join(args)}: {got.stderr.decode().strip()}")
    return got.stdout


class Clone:
    def __init__(self, folder: Path, at: str):
        self.folder, self.tag = folder, None
        self.commit = git(folder, "rev-parse", "--verify", f"{at}^{{commit}}").decode().strip()
        self.name = self.commit[:7]
        self.there = set(git(folder, "ls-tree", "-r", "--name-only", self.commit).decode().splitlines())

    def read(self, name: str) -> bytes:
        return git(self.folder, "show", f"{self.commit}:{name}")


FORMS = (1, 2, 3)    # of a list. 2: a version with the base, for which a take.py that knows 1 alone would take markup away and bring none. 3: the instruments ask for draw/, and one that knows 2 would not bring it


class Folder:
    """A version that was unpacked: no git, no network. A file that is not the one of its list does not go on into an app."""
    def __init__(self, folder: Path):
        try:
            told = json.loads((folder / LIST).read_text("utf-8"))
            self.folder, self.files, self.commit, self.tag = folder, told["files"], told["commit"], told["tag"]
            whole = told["form"] in FORMS and isinstance(self.files, dict) and re.fullmatch(TAG, self.tag) and re.fullmatch(r"[0-9a-f]{40}", self.commit) and all(SAFE.fullmatch(n) for n in self.files)
        except (OSError, ValueError, KeyError, TypeError, AttributeError):
            whole = False
        if not whole:
            stop(f"{folder / LIST} is not a list of files. Nothing was written")
        self.name, self.there = self.tag, set(self.files)

    def read(self, name: str) -> bytes:
        file = self.folder / name
        if not file.is_file() or sha(body := file.read_bytes()) != self.files[name]:
            stop(f"{file} is {'not the file of' if file.is_file() else 'missing in'} {self.tag}. Nothing was written. Unpack the version again")
        return body


class Beside:
    """The library of one source, and a look in a folder of the person: its files have the names that a look of the library has."""
    def __init__(self, source, folder: Path):
        self.source, self.commit, self.tag, self.name = source, source.commit, source.tag, source.name
        self.own = {f"ui/concepts/{folder.name}/{f.relative_to(folder).as_posix()}": f for f in sorted(folder.rglob("*")) if f.is_file()}
        self.there = {n for n in source.there if not re.match(rf"ui/(concepts|fronts)/{re.escape(folder.name)}/", n)} | {*self.own}

    def read(self, name: str) -> bytes:
        return self.own[name].read_bytes() if name in self.own else self.source.read(name)


def beside(look: str, source, home: Path | None = None):
    """(the name of the look, the source with it in it), where the look is a folder: ./my-look. home: the folder that the words of a lock begin at."""
    folder = ((home or Path()) / look).resolve()
    if not re.search(r"[/\\]", look):
        return look, source
    if not SAFE.fullmatch(folder.name) or not (folder / "app.toml").is_file():
        stop(f"{look} is not a look: it has no app.toml.{f' {home}/lock.json names it: is it another folder now? Say --look again' if home else ' A look of the library has a name with no /'}")
    if not (folder / "design/tokens.css").is_file():
        stop(f"{look} has no design/tokens.css. It is made of tokens.json: node <toolkit>/tokens/build.mjs {look}/design/tokens.json {look}/design/tokens.css")
    return folder.name, Beside(source, folder)


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def http_error_302(self, req, fp, code, msg, headers):
        stop(f"{req.full_url} sends on to {headers.get('Location')}. This file follows no redirect. Nothing was written")

    http_error_301 = http_error_303 = http_error_307 = http_error_308 = http_error_302


class Tag:
    def __init__(self, tag: str, base: str):
        if not re.fullmatch(TAG, tag):
            stop(f"{tag} is not a tag of the library: it looks like ui-v0.1.0")
        if not base.startswith("https://"):
            stop(f"{base}: only https://")
        self.tag = self.name = tag
        self.base, self.host = f"{base.rstrip('/')}/{tag}/", base.split("/")[2]
        self.open = urllib.request.build_opener(NoRedirect).open
        try:
            told = json.loads(self.get(LIST))
            form, self.files, self.commit = told["form"], told["files"], told["commit"]
            whole = told["tag"] == tag and re.fullmatch(r"[0-9a-f]{40}", self.commit) and all(re.fullmatch(r"[0-9a-f]{64}", h) for h in self.files.values())
        except (ValueError, KeyError, TypeError, AttributeError):
            stop(f"{self.base}{LIST} is not a list of files. Nothing was written")
        if form not in FORMS:
            stop(f"the list of {tag} has another form: take the take.py of that tag, {self.base}ui/take.py")
        if not whole:
            stop(f"{self.base}{LIST} is not the list of {tag}. Nothing was written")
        if out := [n for n in self.files if not SAFE.fullmatch(n)]:
            stop(f"the list of {tag} names a file outside its folder: {out[0]!r}. Nothing was written")
        self.there = set(self.files)

    def get(self, name: str) -> bytes:
        try:
            with self.open(urllib.request.Request(self.base + name, headers={"User-Agent": "take.py"}), timeout=30) as got:
                body = got.read(MOST + 1)
                if len(body) <= MOST and got.length:                                       # what is still to come of the length that the server said
                    raise http.client.IncompleteRead(body, got.length)
        except urllib.error.HTTPError as e:
            stop(f"no {name} at {self.base} ({e.code}). Is {self.tag} a tag of the library? Nothing was written")
        except http.client.IncompleteRead:
            stop(f"{name}: the download was cut. Nothing was written. Try again")
        except (OSError, http.client.HTTPException) as e:            # no network, no such host, a certificate that is not right, too slow
            why = getattr(e, "reason", e)
            more = " On a Mac with the Python of python.org: run its \"Install Certificates.command\" one time." if "CERTIFICATE" in str(why) else ""
            stop(f"no answer from {self.host} ({why}). Nothing was written. This needs the network; --check does not.{more}")
        if len(body) > MOST:
            stop(f"{name}: larger than any file of the library. Nothing was written")
        return body

    def read(self, name: str) -> bytes:
        body = self.get(name)
        if sha(body) != self.files[name]:
            stop(f"{name}: not the file that the list of {self.tag} names (sha256). Nothing was written")
        return body


# ---- Which files.

def made_of(parts: list[str], source) -> list[str]:
    """The parts, and those that they import: the task cards are made of the disclosure and of the role rows."""
    found, ask = [], list(parts)
    while ask:
        if (name := ask.pop(0)) in found:
            continue
        found.append(name)
        if at := next((f for f in (f"{PATH}/{name}.js", f"{PATH}/instruments/{name}.js") if f in source.there), None):
            ask += [n for n in re.findall(r"""^import (?:[^'"]* from )?['"]\.{1,2}/([\w-]+)\.js['"];""", source.read(at).decode("utf-8"), re.M) if n not in ("core", "frames")]
    return sorted(found)


def files_of(parts: list[str], source) -> dict[str, str]:
    """The files of the parts: name in the app -> name in the toolkit. An instrument is in instruments/, for its import is ../core.js."""
    there, out = source.there, {}
    has = lambda folder, end: {p[len(folder) + 1:-len(end)] for p in there if p.startswith(folder + "/") and p.endswith(end) and "/" not in p[len(folder) + 1:]}
    plain = has(PATH, ".js") - {"core", "art"} | {n for n in has(f"{PATH}/parts", ".json") if "." not in n}
    played = has(f"{PATH}/instruments", ".js") - {"frames"}
    if lost := [p for p in parts if p not in plain | played]:
        stop(f"no part {', '.join(lost)} ({lost[0]}.js) at {source.name}. There: {', '.join(sorted(plain))}; instruments: {', '.join(sorted(played - {'place'})) or 'none'}. A file that is not committed does not come")
    more = (".json", ".guide.json")                                   # the contract and the guide: all there is of a part that the browser does alone, as a radio
    want = ["core.js", "core.d.ts", "art.js", "art.d.ts", *(p + end for p in parts if p in plain for end in (".js", ".d.ts")), "lib.css", *(p + ".css" for p in parts if p in plain)]
    out = {n: f"{PATH}/{n}" for n in want}
    for p in parts:
        ends = more if p in plain else (".js", ".d.ts", ".css", *more)
        out.update({(f"{p}{end}" if p in plain else f"instruments/{p}{end}"): f"{PATH}/{'parts' if p in plain else 'instruments'}/{p}{end}" for end in ends})
    if not plain.issuperset(parts):
        out.update({f"instruments/{n}": f"{PATH}/instruments/{n}" for n in ("frames.js", "instruments.css")})
    # what the base draws on a canvas, for the instruments that ask for it
    if any("/draw/ink.js'" in source.read(f"{PATH}/instruments/{p}.js").decode("utf-8") for p in parts if f"{PATH}/instruments/{p}.js" in there):
        out.update({f"draw/{n}.js": f"{DRAW}/{n}.js" for n in ("ink", *(f"{p}-ink" for p in parts))})
    out["LICENSE"] = "LICENSE"
    return {n: p for n, p in out.items() if p in there}


def engines_of(names: list[str], source) -> dict[str, str]:
    """The files of the engines. The interface file and the test stay in the toolkit."""
    there = source.there
    if lost := [n for n in names if f"{ENGINES}/{n}/{n}.js" not in there]:
        has = sorted(p.split("/")[1] for p in there if re.fullmatch(rf"{ENGINES}/([^/]+)/\1\.js", p))
        stop(f"no engine {', '.join(lost)} at {source.name}. There: {', '.join(has) or 'none'}. A file that is not committed does not come")
    out = {f"{n}{end}": f"{ENGINES}/{n}/{n}{end}" for n in names for end in (".js", "-native.js")} | {"LICENSE": "LICENSE"}
    return {n: p for n, p in out.items() if p in there}


# ---- A look, for the parts that were taken. The gallery shows a look in shadow roots (`:host`); here it stands in a page, on each element with `data-cell`.

CELL = """/* The box of a part. Your own CSS says another height, and data-mode="dark" or "light" on <html>, or on any box round it, picks the mode. */
:where([data-cell]) { all: initial; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); height: 230px; }
:where([data-cell][data-played]) { height: 380px; }
:where([data-cell]) > [data-part="toast"] { order: 1; }
"""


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


def look_of(look: str, parts: list[str], source, by_hand: bool = False) -> dict[str, bytes]:
    """by_hand: a look of names alone gives what it drew itself, for a page that does not know such names yet ("Make your kit")."""
    homes = {p.split("/")[2]: "/".join(p.split("/")[:3]) for p in sorted(source.there) if re.fullmatch(r"ui/(concepts|fronts)/[^/]+/design/tokens\.css", p)}      # a folder with no tokens.css is a starter: a new look begins from it
    if look not in homes:
        stop(f"no look {look} at {source.name}. There: {', '.join(sorted(homes)) or 'none'}")
    home, text = homes[look], lambda name: source.read(name).decode("utf-8").replace("\r\n", "\n")
    out, sheets, words, new = {}, [], "", []
    theme = over(home, source.there)
    all_based = set(based(source.there))
    moved = all_based if theme else set()
    for name in sorted(source.there):
        kind = re.fullmatch(rf"{PATH}/(parts|instruments)/([\w-]+)\.html", name)
        if not kind:
            continue
        played, form = kind[1] == "instruments", kind[2]
        drawn = f"{home}/{'instruments' if played else 'markup'}/{form}.html"
        # a look of names alone gives the one markup of a shared part too, so an app goes from one look to another and stays as it is. What such a look drew by hand comes with it, for an older page has it in a [data-cell]
        if form in moved and (drawn not in source.there or theme == "values.css" and form in SHARED and not by_hand):
            first = re.findall(r'data-part="([\w-]+)"', text(name))
            if form in parts or f"{PATH}/{kind[1]}/{form}.json" not in source.there and first[0] in parts:      # the one markup: that of the library, with no class and no box round it. A form of a part comes with the part
                out[f"look/markup/{form}.html"] = (text(name).strip() + "\n").encode()
                new += [form, *(p for p in first if p in all_based)]
        if drawn not in source.there:
            continue
        bare = text(name)
        own = re.findall(r'data-part="([\w-]+)"', bare)                # a layout comes when all its parts were taken: a fader is a dial with a meter
        if played and not set(own) <= set(parts):
            continue
        # a form of a part has no contract of its own: the slider with ticks comes with the slider
        if not played and form not in parts and (f"{PATH}/parts/{form}.json" in source.there or not set(own[:1]) & set(parts)):
            continue
        line = lambda name: re.sub(r"\s*\n\s*", "", text(name))
        # a part that holds another one (the two spheres of sphere-swap) has an empty place for it: the drawing of that one goes there, and its CSS comes first
        stamp, held = line(drawn), [p for p in dict.fromkeys(own[1:]) if f'<div data-el="{p}"></div>' in line(drawn) and f"{home}/instruments/{p}.html" in source.there]
        for p in held:
            stamp = stamp.replace(f'<div data-el="{p}"></div>', line(f"{home}/instruments/{p}.html"))
        dressed = dress(bare.strip(), stamp)
        cell = f'<div data-cell="{form}"{" data-played" if played else ""}>{by_line(Tree(dressed).top)}\n</div>\n'
        out.setdefault(f"look/markup/{form}.html", cell.encode())
        words += cell
        if played:
            contract = f"{PATH}/instruments/{form}.json"
            shared = json.loads(text(contract)).get("drawn_in", form) if contract in source.there else form      # four parts that stand together in an app have one file in a look
            sheet = next((s for s in (f"{home}/instruments/{n}.css" for n in (form, own[0], shared)) if s in source.there), None)
            sheets += [(form, text(f"{home}/instruments/{p}.css")) for p in held] + ([(form, text(sheet))] if sheet else [])
            if (script := f"{home}/instruments/{form}.js") in source.there:
                out[f"look/{form}.js"] = source.read(script)
                if (types := f"{PATH}/instruments/{own[0]}.look.d.ts") in source.there:
                    out[f"look/{form}.d.ts"] = source.read(types)
                words += text(script)
    if not out:
        stop(f"{look} draws none of {', '.join(parts)}")
    # each rule begins at a cell: the look touches nothing outside one, and a class of one instrument does not reach another.
    # `div` gives each rule the weight of one element more, so `button { ... }` of the page does not win over the look
    # what the look stands on comes with it: a page has one style sheet to link
    under = ["lib.css", *(["instruments/instruments.css"] if any(f"{PATH}/instruments/{p}.js" in source.there for p in parts) else []), *(f"{folder}{p}.css" for folder in ("", "instruments/") for p in parts)]
    tokens = text(f"{home}/design/tokens.css")
    css = "".join(f'@import "../{n}";\n' for n in under if f"{PATH}/{n}" in source.there)
    if new:
        # the tokens of the look stand on the page now, and a page has a --bg of its own: theirs are --theme-bg. What a page changes is a name of the base: :root, [data-mode], [data-size] { --a-accent: ... }, for each such box begins again
        own = "|".join(sorted(set(re.findall(r"--([\w-]+):", tokens)), key=len, reverse=True))
        its = re.compile(rf"--({own})(?![\w-])")
        mine = lambda name: "" if name not in source.there else its.sub(r"--theme-\1", text(name)) if name == f"{home}/{theme}" else text(name)      # an older version has no art.css
        css += its.sub(r"--theme-\1", re.sub(r":host\((\[[^\]]*\])\)", r":where(\1)", tokens).replace(":host", ":where(:root, [data-mode])")) + base_of(home, sorted({*new}), mine, sheet=theme)
    if not words:                                                       # no part in a cell: the faces are all that comes from the drawing by hand
        out["look/look.css"] = (css + "".join(re.findall(r"@font-face\s*\{[^}]*\}\s*", text(f"{home}/components.css"))) + forced(source)).encode()
        return out | fonts_of(home, source)
    css += CELL + re.sub(r"(\[data-(?:cell|mode=\"\w+\")\])", r":where(\1)", in_page(tokens))      # no weight: the page can give a colour another value
    known = set(re.findall(r"[\w-]+", words))
    for sheet in ("components.css", "extra.css", "plain.css", "reader.css", "desk.css", "forced.css"):          # extra.css: the parts beside the switchboard; plain.css: the plain set of a form; reader.css: the reading parts; desk.css: those of a desktop app; forced.css: the signs of this theme with forced colours, and the board does not take it. They come only with one of their parts
        if f"{home}/{sheet}" not in source.there or sheet != "components.css" and not known & set(re.findall(r"\.(-?[A-Za-z_][\w-]*)", re.sub(r"/\*.*?\*/|url\([^)]*\)", "", text(f"{home}/{sheet}"), flags=re.S))):
            continue
        pages, rest = apart(in_page(text(f"{home}/{sheet}")))
        css += pages + begun(rest, "div:where([data-cell])", known).strip() + "\n"
    for form, sheet in sheets:
        pages, rest = apart(in_page(sheet))
        css += pages + begun(rest, f'div:where([data-cell="{form}"])').strip() + "\n"
    out["look/look.css"] = (css + forced(source)).encode()
    return out | fonts_of(home, source)


def drawing(art: bytes, draw: str) -> bytes:
    """art.js of the library, with the draw.js of a look in it: one line of it says where that is."""
    out = art.replace(b"const load = async () => ({});", f"const load = () => import('{draw}');".encode())
    if out == art:
        stop("art.js has no line that says where the drawings are: ui/take.py and ui/lib/ are of two versions")
    return out


def forced(source) -> str:
    """The states with forced colours, one file for all components and themes: last in the sheet of a look. A tag from before it has none."""
    return source.read(f"{PATH}/forced.css").decode("utf-8").replace("\r\n", "\n") if f"{PATH}/forced.css" in source.there else ""


def fonts_of(home: str, source) -> dict[str, bytes]:
    # front.js draws what CSS cannot (the posters of rstr), and imports the other two. The markup has one drawing already, so a page works without it
    return {f"look/{n[len(home) + 1:]}": source.read(n) for n in sorted(source.there) if n.startswith((f"{home}/fonts/", f"{home}/LICENSE")) or n in {f"{home}/{f}.js" for f in ("front", "random", "letters", "draw")} | {f"{home}/front.d.ts"}}


def in_page(css: str) -> str:
    """`:host(X)` is the box round the cells that has X, `:host` is the cell. The weight of a selector stays."""
    return re.sub(r":host\(((?:[^()]|\([^()]*\))*)\)", r"\1 [data-cell]", css).replace(":host", "[data-cell]")


def apart(css: str) -> tuple[str, str]:
    """(what is for the whole page: faces and registered properties, the rest)"""
    rule = re.compile(r"@(?:font-face|property)\b[^{]*\{[^{}]*\}\s*")
    return "".join(rule.findall(css)), rule.sub("", css)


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


def begun(css: str, cell: str, words: set[str] | None = None) -> str:
    """The CSS with `cell` before each selector, the same weight for each, so the look stays as it was drawn. With `words`, the words of the markup: a rule that needs a class
    which is not one of them is left out. A class in brackets, as in :is(.a, .b), is not looked at: then the rule stays."""
    out = ""
    for head, body in rules(css):
        lead, name = re.fullmatch(r"((?:\s|/\*.*?\*/)*)(.*)", head, re.S).groups()
        if body is not None and re.match(r"@(media|container|supports|starting-style|layer)\b", name):
            body = begun(body, cell, words)
            if not body.strip():
                continue
        elif body is not None and not name.startswith("@"):
            each = [one.strip() for one in re.findall(r"(?:[^,()\[\]]|\[[^\]]*\]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))+", name)]
            bare = name
            while bare != (bare := re.sub(r"\([^()]*\)|\[[^\]]*\]", "", bare)):
                pass
            if words is not None and not any(set(re.findall(r"\.(-?[A-Za-z_][\w-]*)", one)) <= words for one in bare.split(",")):
                continue
            head = lead + ", ".join(one if "[data-cell]" in one else f"{cell} {one}" for one in each) + " "
        out += head if body is None else f"{head}{{{body}}}"
    return out


class Tree(html.parser.HTMLParser):
    """A piece of HTML as [tag, {attribute: value}, [children]]; text is a str."""
    VOID = {"input", "br", "img", "hr"}

    def __init__(self, text: str):
        super().__init__(convert_charrefs=True)
        self.top = ["", {}, []]
        self.path = [self.top]
        self.feed(text)
        self.close()

    def node(self, tag, attrs):
        """Python writes all names in small letters: viewBox and clipPath get theirs back, for a page forgives it and JSX does not."""
        names = {n.lower(): n for n in re.findall(r"[<\s]([A-Za-z][\w:-]*)", re.sub(r"=\s*(\"[^\"]*\"|'[^']*')", " ", self.get_starttag_text()))}
        return [names.get(tag, tag), {names.get(k, k): v for k, v in attrs}, []]

    def handle_starttag(self, tag, attrs):
        self.path[-1][2].append(node := self.node(tag, attrs))
        if tag not in self.VOID:
            self.path.append(node)

    def handle_startendtag(self, tag, attrs):
        self.path[-1][2].append(self.node(tag, attrs))

    def handle_endtag(self, tag):
        if tag not in self.VOID:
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
        return html.escape(node, quote=False)
    tag, attrs, children = node
    inner = "".join(map(text_of, children))
    head = tag + "".join(f" {k}" if v is None else f' {k}="{html.escape(v)}"' for k, v in attrs.items())
    return inner if not tag else f"<{head}>" if tag in Tree.VOID else f"<{head}>{inner}</{tag}>"


def spread(bare: list, stamp: list) -> None:
    """A look has the place of a field one time, and the part has nine: the place is there as often as the part has it. The place of a step: for each step of a row, then the row for each row."""
    named = lambda top, name: [n for n in every(top) if n[1].get("data-el") == name and "data-centre" not in n[1]]
    names = [n[1]["data-el"] for n in every(bare) if n[1].get("data-el")]
    for name in dict.fromkeys(reversed(names)):                        # what is inside comes first
        first = next(iter(named(bare, name)), None)
        boxes = [b for b in every(bare) if names.count(b[1].get("data-el")) > 1 and any(n is first for n in every(b))]
        homes = named(stamp, boxes[-1][1]["data-el"]) if boxes else [stamp]
        have = named(homes[0], name) if homes else []
        for _ in range(len(named(boxes[-1] if boxes else bare, name)) - len(have) if have else 0):
            row, at = next((up[2], i) for up in [stamp, *every(stamp)] for i, c in enumerate(up[2]) if c is have[-1])
            row.insert(at, copy.deepcopy(have[-1]))
    for n in every(stamp):
        if n[1].get("data-el") not in names:
            n[1].pop("data-el", None)                                  # the look's own: a canvas


def by_line(node, deep: int = 1) -> str:
    """One element on a line, so a person can read it and see what an update changed. Where words are, no space comes in: it could be seen."""
    out = ""
    for child in node[2]:
        if isinstance(child, str):
            out += html.escape(child, quote=False) if child.strip() else ""
            continue
        words = child[0] not in ("div", "dialog", "ul", "ol", "li", "svg", "g", "defs", "details") or any(isinstance(c, str) and c.strip() for c in child[2])
        out += "\n" + "  " * deep
        if words:
            out += text_of(child)
        else:
            head = text_of([child[0], child[1], []]).rpartition("</")[0]
            out += f"{head}{by_line(child, deep + 1)}" + ("\n" + "  " * deep if child[2] else "") + f"</{child[0]}>"
    return out


def dress(bare: str, markup: str) -> str:
    """The markup of a part in the drawing of a look: each element with `data-el` takes the classes of its place and stands there; a dialog and a toast stay where they are.
    The gallery does the same (ui/gallery/board_still.py); a test holds the two equal."""
    top, stamp = Tree(bare).top, Tree(markup).top
    spread(top, stamp)
    live, used = {}, {}
    for el in every(top):
        if name := el[1].get("data-el"):
            live.setdefault(name, []).append(el)
    places = [n for n in every(stamp) if n[1].get("data-el")]
    inner = [n for box in every(top) if "popover" in box[1] for n in every(box) if "popover" in n[1]]      # a box in a box (the level below in a menu) keeps its place among what is round it
    top[2].extend(stamp[2])
    home = lambda node: next((up[2], i) for up in [top, *every(top)] for i, c in enumerate(up[2]) if c is node)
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


# ---- Take.

def unpacked(folder: Path) -> bool:
    """The folder of a version, and not a clone: it has the list and no git."""
    return (folder / LIST).is_file() and (folder / "ui" / "front-check.mjs").is_file() and not (folder / ".git").exists()


NONE = b"// The base draws this one now, in the colours of the look: lib/draw/. This file is here so that an app that imports it goes on. Copy the markup new, then take out the import and wear().\n"


def quiet(old: dict, drawn: dict, there) -> dict[str, bytes]:
    """The script that a look had for an instrument, when the app has it and the base draws it now: a drawing that is none. A file that is not there would stop the whole script of the app."""
    out = {}
    for name in old:
        form = re.fullmatch(r"look/([\w-]+)\.js", name)
        if form and name not in drawn and f"look/markup/{form[1]}.html" in drawn and f"{DRAW}/{form[1]}.css" in there:
            scene = form[1] == "scenes"
            out[name] = NONE + (b"export const colours = ['--a-ink'];\nexport const scene = () => {};\n" if scene else b"export const look = null;\n")
            out[name[:-3] + ".d.ts"] = NONE + (b"export declare const colours: string[];\nexport declare const scene: () => void;\n" if scene else b"export declare const look: null;\n")
    return out


def take(parts: list[str], into: Path, clone: Path = CLONE, at: str = "HEAD", engines: bool = False, look: str | None = None, drop: list[str] = (), tag: str | None = None, base: str = HOST, react: bool | None = None) -> dict:
    lock = locked(into)
    old = lock["files"]
    if not parts and not old:
        stop(f"{into} has no lock.json: name the parts")
    if engines and old and lock.get("path") != ENGINES:
        stop(f"{into} has files of {lock.get('path')}: the engines go to a folder of their own")
    path = ENGINES if engines else lock.get("path", PATH)
    if path not in (PATH, ENGINES):
        stop(f"{into} has files of {path}: this file did not write that lock")
    if path == ENGINES and look:
        stop("an engine has no look")
    if path == ENGINES and react:
        stop("an engine has no component for React")
    source = Tag(tag, base) if tag else Folder(clone) if unpacked(clone) else Clone(clone, at)
    tag = source.tag
    # one more comes beside those of the lock, all at one commit; with no name: those of the lock. A file that they need since then comes too (instruments/frames.js)
    if path == ENGINES:
        held = {Path(n).stem for n in old if n.endswith(".js") and not n.endswith("-native.js")}
        places, drawn = engines_of(sorted({*held, *parts} - {*drop}), source), {}
    else:
        asked = look
        look = said = None if look == "none" else look or lock.get("look")
        held = {Path(n).name.split(".")[0] for n in old if n.endswith((".js", ".json")) and not n.startswith(("look/", "draw/", "react/"))}
        parts = sorted({*held, *parts} - {"core", "frames", "art", *drop})
        if named := [p for p in parts if f"{ENGINES}/{p}/{p}.js" in source.there and f"{PATH}/parts/{p}.json" not in source.there]:  # `stage` is both: here it is the part
            stop(f"{', '.join(named)}: an engine, not a part. Say --engines, and a folder of its own")
        parts = made_of(parts, source)
        places, drawn = files_of(parts, source), {}
        react = any(n.startswith("react/") for n in old) if react is None else react
        if react:
            if f"{PATH}/react/part.js" not in source.there:
                stop(f"{source.name} has no components for React")
            places |= {n: there for name in ("part", *parts) for end in (".js", ".d.ts") if (there := f"{PATH}/{(n := f'react/{name}{end}')}") in source.there}
        if look:
            own = source
            if re.search(r"[/\\]", look):
                look, own = beside(look, source, None if asked else into)
                # from the library to the look, so the lock is right in each folder that one stands in, and names no folder of a machine
                said = Path(os.path.relpath((Path(said) if asked else into / said).resolve(), into.resolve())).as_posix()
                said = said if "/" in said else f"./{said}"
            drawn = look_of(look, parts, own)
            if "look/draw.js" in drawn and places.pop("art.js", None):         # an older version has no art.js
                drawn["art.js"] = drawing(source.read(f"{PATH}/art.js"), "./look/draw.js")
            drawn |= quiet(old, drawn, source.there)
    with ThreadPoolExecutor(8) as pool:
        bodies = dict(zip(places, pool.map(source.read, places.values()))) | drawn
    new = {n: sha(body) for n, body in bodies.items()}
    # all is read and looked at before one file is written
    if tag and tag == lock.get("tag") and (lock["commit"] != source.commit or any(old[n] != new[n] for n in places if n in old and n != "art.js")):
        stop(f"{tag} is not what it was when you took it: a tag must not move. Nothing was written. Ask at https://github.com/{REPO}/issues")
    root = into.resolve()
    if out := [n for n in {**old, **new} if not SAFE.fullmatch(n) or root not in (into / n).resolve().parents]:
        stop(f"{out[0]!r} is outside {into}. Nothing was written")
    gone = [n for n in old if n not in new and (into / n).is_file()]
    if mine := [n for n in [*new, *gone] if (into / n).exists() and sha((into / n).read_bytes()) not in (old.get(n), new.get(n))]:
        stop(f"edited by hand, nothing was written: {', '.join(mine)}. Delete {'it' if len(mine) == 1 else 'them'} and say this again, and you have the file of the library; keep your change in a file of your own")
    for name, body in bodies.items():
        (into / name).parent.mkdir(parents=True, exist_ok=True)
        (into / name).write_bytes(body)
    for name in gone:
        (into / name).unlink()
    lock = {"repo": REPO, "path": path, **({"tag": tag} if tag else {}), "commit": source.commit, **({"look": said} if drawn else {}), "files": new}
    (into / "lock.json").write_bytes((json.dumps(lock, indent=2) + "\n").encode())
    return lock


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("parts", nargs="*", help="names of parts, with no .js; none: those of the lock")
    where = ap.add_mutually_exclusive_group(required=True)
    where.add_argument("--into", type=Path, metavar="FOLDER")
    where.add_argument("--check", type=Path, metavar="FOLDER")
    ap.add_argument("--look", metavar="NAME", help="a look for the parts, in FOLDER/look/. A folder of your own: with a / in it, as ./my-look. It stays until you say another one, or none")
    ap.add_argument("--react", action=argparse.BooleanOptionalAction, help="with components for React, in FOLDER/react/. It stays until you say --no-react")
    ap.add_argument("--drop", nargs="+", default=[], metavar="PART", help="these go away again")
    ap.add_argument("--tag", help="from this tag, with no clone: ui-v0.1.0")
    ap.add_argument("--from", dest="base", default=HOST, metavar="URL", help=f"a mirror that has the files of a tag at URL/<tag>/ (default: {HOST})")
    ap.add_argument("--engines", action="store_true", help="the names are engines (engines/), not parts of the library")
    ap.add_argument("--at", metavar="COMMIT", help="with a clone: this commit, and not HEAD")
    args = ap.parse_args(argv)
    if args.into:
        clone = (CLONE / "ui" / "front-check.mjs").is_file() and (CLONE / ".git").exists()
        tag = args.tag or (None if clone or args.at or unpacked(CLONE) else locked(args.into).get("tag"))
        if args.tag and args.at:
            stop("--tag is for a copy with no clone, --at for a clone: say one of them")
        if args.at and unpacked(CLONE):
            stop("--at is for a clone, and this folder is one version")
        if not tag and not clone and not unpacked(CLONE):
            stop("say the version: --tag ui-v0.1.0")
        before = locked(args.into)["files"]
        lock = take(args.parts, args.into, at=args.at or "HEAD", engines=args.engines, look=args.look, drop=args.drop, tag=tag, base=args.base, react=args.react)
        print(f"{args.into} is {lock.get('tag') or lock['commit'][:7]}: {', '.join(lock['files'])}")
        drawn = {Path(n).stem for n in lock["files"] if n.startswith("look/markup/")}
        if any(n.startswith("react/") for n in lock["files"]) and (none := sorted(p for p in {Path(n).stem for n in lock["files"] if n.endswith(".json") and ".guide" not in n} if f"react/{p}.js" not in lock["files"])):
            print(f"no component for React yet: {', '.join(none)}")
        if drawn and (lacks := sorted(n[:-5] for n in lock["files"] if re.fullmatch(r"[\w-]+\.json", n) and n[:-5] not in drawn)):
            print(f"{lock['look']} does not draw {', '.join(lacks)}: {'it comes' if len(lacks) == 1 else 'they come'} with no look")
        if other := [n for n, h in lock["files"].items() if n.startswith("look/markup/") and before.get(n, h) != h]:
            print(f"another markup now, so your page needs what is new in it: {', '.join(other)}")
        if other := [n for n in lock["files"] if re.fullmatch(r"look/[\w-]+\.js", n) and (args.into / n).read_bytes().startswith(NONE)]:
            print(f"draws nothing any more, for the library draws it: {', '.join(other)}. Copy the markup new, then take out the import and wear()")
    bad = check(args.into or args.check)
    print("\n".join(bad) or "each file is the one of the lock")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
