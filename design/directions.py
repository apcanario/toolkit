#!/usr/bin/env python3
"""Three visual directions of one product, checked and drawn. Python 3.11+, Node 22.

    directions.py <folder> [--out <folder>/out]

Writes A.png, B.png, C.png (all screens, light then dark), overview.png, live.html (one page for a phone), report.json and
one folder per direction, which lock.py reads. The input is described in README.md. Exit 1 when a direction fails a check:
it is then not shown, and the output says which one and why. Exit 2 on an input that cannot be read.
"""
from __future__ import annotations

import argparse
import base64
import html
import json
import re
import shutil
import sys
import tempfile
import tomllib
from html.parser import HTMLParser
from pathlib import Path

from check import HERE, TOOLKIT, build_css, flat, resolve, run, stylelint, token_findings, tool

LETTERS = ("A", "B", "C")
GENERIC = {"serif", "sans-serif", "monospace", "system-ui", "ui-serif", "ui-sans-serif", "ui-monospace", "ui-rounded"}
KIT = (TOOLKIT / "ui/kit.css").read_text(encoding="utf-8")
BASE = (TOOLKIT / "ui/tokens/base.css").read_text(encoding="utf-8")
SCRIPT = (TOOLKIT / "ui/kit.js").read_text(encoding="utf-8")
PAGE = (HERE / "page.css").read_text(encoding="utf-8")
KIT_CLASSES = set(re.findall(r"\.(k-[\w-]+)", KIT)) | {"k-accent"}


class Bad(Exception):
    """The input as a whole cannot be used."""


# ---------- input ----------

def read_config(folder: Path) -> dict:
    try:
        conf = tomllib.loads((folder / "directions.toml").read_text(encoding="utf-8"))
    except (OSError, tomllib.TOMLDecodeError) as e:
        raise Bad(f"directions.toml: {e}")
    if not conf.get("product") or len(conf.get("screens", [])) != 3:
        raise Bad("directions.toml: needs product and three screens")
    missing = [l for l in LETTERS if not conf.get(l, {}).get("name") or not conf[l].get("idea")]
    if missing:
        raise Bad(f"directions.toml: [{'], ['.join(missing)}] needs name and idea")
    if [l for l in LETTERS if conf[l].get("control")] != ["C"]:
        raise Bad("directions.toml: C is the control (control = true), A and B are proposals")
    return conf


def read_screen(folder: Path, name: str) -> dict:
    try:
        text = (folder / "screens" / f"{name}.html").read_text(encoding="utf-8")
    except OSError as e:
        raise Bad(str(e))
    title = re.search(r"<!-- title: (.+?) -->", text)
    bits = re.split(r"<!-- block: ([\w-]+) -->\n", text)
    blocks = dict(zip(bits[1::2], (b.strip() for b in bits[2::2])))
    if not title or not blocks:
        raise Bad(f"screens/{name}.html: needs a title line and at least one block")
    if found := markup_findings(text):
        raise Bad(f"screens/{name}.html: {found[0]}")
    return {"name": name, "title": title[1], "blocks": blocks}


TAGS = set("main header footer section article nav aside div h1 h2 h3 h4 p span strong em ul ol li dl dt dd button a label input output select option textarea "
           "form fieldset legend details summary dialog time abbr".split())
ATTRIBUTES = set("class id type value name for href role lang tabindex hidden open disabled checked selected placeholder min max step rows datetime style".split())


class Markup(HTMLParser):
    """Reads the tags as a browser does: quotes, capitals and entities make no difference."""

    def __init__(self, text: str):
        super().__init__()
        self.out: list[str] = []
        self.feed(text)
        self.close()

    def handle_starttag(self, tag, attrs):
        if tag not in TAGS:
            self.out.append(f"<{tag}> is not allowed here")
        for name, value in attrs:
            if name not in ATTRIBUTES and not name.startswith(("aria-", "data-")):
                self.out.append(f"{name} is not allowed here")
            elif name == "style" and not re.fullmatch(r"\s*--k-accent:\s*var\(--[\w-]+\);?\s*", value or ""):
                self.out.append(f'style="{value}": only --k-accent with a token may stand here')
            elif name in ("class", "data-as"):
                self.out += class_findings(value or "")


def class_findings(classes: str) -> list[str]:
    return [f"class {c}: not in the kit" if c.startswith("k-") else f"class {c}: a class starts with k- (kit) or d- (direction)"
            for c in classes.split() if c not in KIT_CLASSES and not c.startswith("d-")]


def markup_findings(text: str) -> list[str]:
    """Markup holds structure and words. Every look comes from a token file."""
    found = Markup(text).out
    for look in re.findall(r"\{\{[\w-]+ ([^}]*)\}\}", text):
        found += class_findings(look)
    return sorted(set(found))


def compose(screen: dict, template: str | None, where: str) -> tuple[str, list[str]]:
    """The body of one screen: the blocks in the order and the wrappers of the direction. Each block is used once."""
    used: list[str] = []
    dress = lambda text, look: re.sub(r'data-as="([^"]*)"', lambda m: f'class="{look or m[1]}"', text)
    if template is None:
        return "\n".join(dress(b, None) for b in screen["blocks"].values()), []

    def put(m):
        used.append(m[1])
        return dress(screen["blocks"].get(m[1], ""), m[2])

    body = re.sub(r"\{\{([\w-]+)(?: ([^}]+))?\}\}", put, template).strip()
    out = [f"{where}: {f}" for f in markup_findings(template)]
    out += [f"{where}: there is no block {b}" for b in sorted(set(used) - set(screen["blocks"]))]
    out += [f"{where}: block {b} is used {used.count(b)} times, not once" for b in screen["blocks"] if used.count(b) != 1]
    if words := re.sub(r"\{\{[^}]*\}\}|<!--.*?-->|<[^>]*>", " ", template, flags=re.S).split():
        out.append(f"{where}: words of its own ({' '.join(words[:5])}); the content is the same in each direction")
    return body, out


def font_findings(folder: Path, letter: str, conf: dict, tokens: Path) -> tuple[str, list[str]]:
    faces, out, have = [], [], set()
    for f in conf.get("fonts", []):
        path = folder / f["file"]
        have.add(f["family"])
        if not path.is_file():
            out.append(f"font {f['file']}: no such file")
            continue
        data = base64.b64encode(path.read_bytes()).decode()
        faces.append(f'@font-face {{ font-family: "{f["family"]}"; font-weight: {f.get("weight", 400)}; font-display: block; src: url(data:font/woff2;base64,{data}) format("woff2"); }}')
    doc = json.loads(tokens.read_text(encoding="utf-8"))
    for name in doc["sets"]:
        merged = flat(doc["sets"], name)
        for key, token in merged.items():
            end = resolve(merged, token)
            if end and end["$type"] == "fontFamily" and end["$value"][0] not in have | GENERIC:
                out.append(f'--{key.split(".", 1)[1]}: the font "{end["$value"][0]}" is not in [{letter}] fonts, so the picture would show another one')
    return "\n".join(faces), sorted(set(out))


# ---------- pages ----------

def style_of(look: dict) -> str:
    return "\n".join((look["faces"], KIT, BASE, look["css"], PAGE, look["layout"]))


def document(title: str, style: str, body: str) -> str:
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<title>{html.escape(title)}</title>
<style>
{style}
</style>
</head>
<body>
{body}
<script type="module">
{SCRIPT}
</script>
</body>
</html>
"""


def live(conf: dict, screens: list[dict], looks: dict, report: dict) -> str:
    """One page with every live screen. It swaps the style and the markup, so it needs no frame and no other file."""
    data = {"screens": [[s["name"], s["title"]] for s in screens], "looks": {
        l: {"name": conf[l]["name"], "idea": conf[l]["idea"], "missed": sum(n["cases"] for n in report[l]["not_measured"]),
            "style": "\n".join((look["css"], PAGE, look["layout"])), "main": {n: look["screens"][n] for n in look["screens"]}} for l, look in looks.items()}}
    gone = "".join(f"<p><b>{l} is not shown.</b> It failed {len(report[l]['failures'])} check(s).</p>" for l in LETTERS if l not in looks)
    shell = (HERE / "live.html").read_text(encoding="utf-8")
    faces = "\n".join(look["faces"] for look in looks.values())
    for key, value in {"product": html.escape(conf["product"]), "faces": faces, "kit": KIT + BASE, "gone": gone, "script": SCRIPT,
                       "data": json.dumps(data, ensure_ascii=False).replace("</", "<\\/")}.items():
        shell = shell.replace("{{" + key + "}}", value)
    return shell


# ---------- the run ----------

def prepare(folder: Path, letter: str, conf: dict, screens: list[dict], out: Path) -> tuple[dict | None, list[str]]:
    """The look and its pages, or why there is none."""
    src, to = folder / letter, out / letter
    found = token_findings(src / "tokens.json")
    if found:
        return None, found
    to.mkdir(parents=True)
    shutil.copy(src / "tokens.json", to / "tokens.json")
    found += build_css(to / "tokens.json", to / "tokens.css")
    layout = src / "layout.css"
    text = layout.read_text(encoding="utf-8") if layout.exists() else ""
    if text.strip():
        code, said = stylelint("layout.stylelint.mjs", layout, reference=[to / "tokens.css", layout])
        found += [f"layout.css: {l.strip()}" for l in said.splitlines() if re.match(r"\s*\d+:\d+", l)] or ([f"layout.css: {said}"] if code else [])
    faces, bad = font_findings(folder, letter, conf[letter], src / "tokens.json")
    found += bad
    bodies = {}
    for s in screens:
        template = src / f"{s['name']}.html"
        body, bad = compose(s, template.read_text(encoding="utf-8") if template.exists() else None, template.name)
        bodies[s["name"]] = f'<main class="d-{s["name"]}">\n{body}\n</main>'
        # again on the whole page: a tag that a file leaves open would take what follows into it
        found += bad or [f"{template.name}: {f}" for f in markup_findings(bodies[s["name"]])]
    if found:
        return None, found
    look = {"faces": faces, "css": (to / "tokens.css").read_text(encoding="utf-8"), "layout": text, "screens": bodies}
    (to / "layout.css").write_text(PAGE + (f"\n/* {conf[letter]['name']} */\n{text}" if text else ""), encoding="utf-8")
    for f in conf[letter].get("fonts", []):
        (to / "fonts").mkdir(exist_ok=True)
        shutil.copy(folder / f["file"], to / "fonts")
    for s in screens:
        (to / f"{s['name']}.html").write_text(document(f"{s['title']} - {conf['product']}", style_of(look), bodies[s["name"]]), encoding="utf-8")
    return look, []


def rule_pack(out: Path, letters: list[str], screens: list[dict], report: dict) -> None:
    """The rules of verify/ on every page. A page test that did not finish counts as a failure of its direction."""
    pages = [f"/{l}/{s['name']}.html" for l in letters for s in screens]
    with tempfile.TemporaryDirectory() as tmp:
        result = Path(tmp) / "report.json"
        code, text = run("node", tool("@playwright/test", "playwright"), "test", "-c", HERE / "rules.config.mjs",
                         env={"DESIGN_BASE": str(out), "DESIGN_PAGES": ",".join(pages), "DESIGN_REPORT": str(result)})
        got = json.loads(result.read_text(encoding="utf-8")) if result.exists() else None
    # no page at all was read: that is a broken run (no browser), not three bad directions
    if got is None or bool(code) == got["ok"] or not got["pages"]:
        raise Bad(f"the rule pack did not run (exit {code}):\n{text[:1500]}")
    print("\n".join(l for l in text.splitlines() if l.startswith("verify:")))
    for l in letters:
        mine = lambda page: page == "*" or page.startswith(f"/{l}/")
        report[l]["failures"] += [f"{f['page']} {f.get('theme', '')} {f['rule']}: {f['detail']}" for f in got["failures"] if mine(f["page"])]
        report[l]["failures"] += [f"{u['test']}: did not finish ({u['status']})" for u in got["unfinished"] if mine(u["test"])]
        report[l]["not_measured"] = [n for n in got["not_measured"] if mine(n["page"])]


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("folder", type=Path)
    ap.add_argument("--out", type=Path)
    args = ap.parse_args(argv)
    folder, out = args.folder.resolve(), (args.out or args.folder / "out").resolve()
    try:
        if out.exists() and any(out.iterdir()) and not any((out / n).exists() for n in (".directions", "report.json")):
            raise Bad(f"{out}: not empty, and not a folder of this tool; nothing was deleted")
        conf = read_config(folder)
        screens = [read_screen(folder, n) for n in conf["screens"]]
        # a picture of an older run must never stand beside a new report
        shutil.rmtree(out, ignore_errors=True)
        out.mkdir(parents=True)
        (out / ".directions").touch()      # says whose folder this is, also when the run breaks
        report = {l: {"name": conf[l]["name"], "idea": conf[l]["idea"], "ok": False, "failures": [], "not_measured": []} for l in LETTERS}
        looks = {}
        for l in LETTERS:
            look, report[l]["failures"] = prepare(folder, l, conf, screens, out)
            if look:
                looks[l] = look
        if looks:
            rule_pack(out, list(looks), screens, report)
        for l in LETTERS:
            report[l]["ok"] = not report[l]["failures"]
            if not report[l]["ok"]:
                looks.pop(l, None)
                shutil.rmtree(out / l, ignore_errors=True)
        whole = {"product": conf["product"], "about": conf.get("about", ""), "screens": [[s["name"], s["title"]] for s in screens], "directions": report,
                 "words": {l: {k: conf[l].get(k, []) for k in ("roles", "rules", "never", "fonts")} for l in LETTERS}}
        (out / "report.json").write_text(json.dumps(whole, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        if looks:
            (out / "live.html").write_text(live(conf, screens, looks, report), encoding="utf-8")
            code, text = run("node", HERE / "shots.mjs", out)
            if code:
                raise Bad(f"the pictures were not made:\n{text[-1500:]}")
    except Bad as e:
        print(f"directions: {e}", file=sys.stderr)
        return 2
    for l in LETTERS:
        r = report[l]
        print(f"{l} {r['name']}: {'shown' if r['ok'] else 'NOT SHOWN, ' + str(len(r['failures'])) + ' failure(s)'}; not measured: {sum(n['cases'] for n in r['not_measured'])} case(s)")
        for line in r["failures"] + [f"not measured: {n['page']} {n['detail']} ({n['cases']})" for n in r["not_measured"]]:
            print(f"  {line}")
    print(f"directions: {len(looks)} of 3 shown; {out}")
    return 0 if len(looks) == 3 else 1


if __name__ == "__main__":
    sys.exit(main())
