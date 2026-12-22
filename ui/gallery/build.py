#!/usr/bin/env python3
"""Writes the gallery and the test fixtures from gallery/parts/ and tokens/. Standard library only.

  python3 ui/gallery/build.py          write
  python3 ui/gallery/build.py --check  exit 1 when a written file is not current
"""
import html
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
UI = HERE.parent
ACCENT = {"rdr": "#5d95b8", "ram": "#5AA7F2", "esc": "#ffd9a0"}  # rdr --blue, ram --sports, esc: an example
PLAIN_ACCENT = "light-dark(#7a3fb5, #cfa8ff)"
NOTE = "<!-- written by ui/gallery/build.py; do not edit -->"


def no_comments(css):
    return re.sub(r"/\*.*?\*/", "", css, flags=re.S)


def parts():
    out = []
    for f in sorted((HERE / "parts").glob("*.html")):
        text = f.read_text(encoding="utf-8")
        title = re.search(r"<!-- title: (.+?) -->", text)[1]
        about = re.search(r"<!-- about: (.+?) -->", text)[1]
        bits = re.split(r"<!-- state: (.+?) -->\n", text)[1:]
        states = [(n.replace("; compare", ""), "; compare" in n, m.rstrip()) for n, m in zip(bits[::2], bits[1::2])]
        out.append({"key": f.stem.split("-", 1)[1], "title": title, "about": about, "states": states})
    return out


def systems():
    out = []
    for f in sorted((UI / "tokens").glob("*.css")):
        css = f.read_text(encoding="utf-8")
        name = re.search(r"@system (\S+)", css)
        if not name:
            continue
        out.append({"name": name[1], "css": css, "about": re.search(r"@about (.+?)(?: \*/)?$", css, re.M)[1],
                    "source": (re.search(r"@source (.+)", css) or [0, ""])[1],
                    "gaps": [g.replace(" */", "") for g in re.findall(r"@gap (.+)", css)],
                    "themes": "data-theme" in css})
    order = {"rdr": 0, "ram": 1, "esc": 2}
    return sorted(out, key=lambda s: (order.get(s["name"], 3), s["name"]))


def fill(markup, prefix, system):
    return markup.replace("{p}", prefix).replace("{accent}", ACCENT.get(system, PLAIN_ACCENT))


def state(name, markup, prefix, system):
    body = "\n".join("      " + line for line in fill(markup, prefix, system).split("\n"))
    # a textarea keeps its text on one line in the parts, so the indent never lands in a value
    return f'    <div class="g-state">\n      <p class="g-cap">{html.escape(name)}</p>\n{body}\n    </div>'


def head(title, depth, links, system=""):
    css = "\n".join(f'<link rel="stylesheet" href="{depth}{x}">' for x in links)
    attr = f' data-system="{system}"' if system else ""
    return (f'<!doctype html>\n{NOTE}\n<html lang="en"{attr}>\n<head>\n<meta charset="utf-8">\n'
            f'<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>{title}</title>\n'
            f'<link rel="icon" href="data:,">\n{css}\n<script type="module" src="{depth}kit.js"></script>\n')


def nav(all_systems, here):
    pages = [("index.html", "Overview")] + [(f'{s["name"]}.html', s["name"]) for s in all_systems] + [("compare.html", "Compare")]
    items = "".join(f'<a href="{u}"{" aria-current=page" if u == here else ""}>{t}</a>' for u, t in pages)
    return f'<nav class="g-nav" aria-label="Gallery">{items}</nav>'


SWITCH = """<button class="k-button theme-switch" type="button">Light or dark</button>
<script>
document.querySelector('.theme-switch').addEventListener('click', () => {
  const root = document.documentElement, dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
});
</script>"""


def system_page(s, ps, all_systems):
    links = ["kit.css", "tokens/base.css", f'tokens/{s["name"]}.css', "gallery/fonts.css", "gallery/gallery.css", "gallery/states.css"]
    out = [head(f'{s["name"]}: component kit', "../", links, s["name"]), "</head>\n<body>", nav(all_systems, f'{s["name"]}.html'),
           f'<main>\n<header class="g-head">\n<h1>{s["name"]}</h1>\n<p>{html.escape(s["about"])}</p>']
    if s["themes"]:
        out.append(SWITCH)
    out.append("</header>")
    for p in ps:
        out.append(f'<section id="{p["key"]}">\n  <h2>{p["title"]}</h2>\n  <p class="g-about">{html.escape(p["about"])}</p>\n  <div class="g-states">')
        out += [state(n, m, f'{p["key"]}-', s["name"]) for n, _, m in p["states"]]
        out.append("  </div>\n</section>")
    if s["gaps"]:
        items = "\n".join(f"  <li>{html.escape(g)}</li>" for g in s["gaps"])
        out.append(f'<section id="gaps">\n<h2>Not reached with tokens</h2>\n<ul class="g-gaps">\n{items}\n</ul>\n</section>')
    out.append("</main>\n</body>\n</html>\n")
    return "\n".join(out)


def scoped(css, name):
    """A token file for :root, turned into one for .sys-<name>, so that several systems stand on one page."""
    def selector(m):
        text = m[1].strip()
        if text.startswith("@"):
            return m[0]
        def one(x):
            x = x.strip()
            r = re.match(r"(:root\S*)(.*)", x)
            if not r:
                return f".sys-{name} {x}"
            return (f".sys-{name}" if r[1] == ":root" else f"{r[1]} .sys-{name}") + r[2]
        return "\n" + ", ".join(one(x) for x in re.split(r",(?![^(]*\))", text)) + " {"
    return re.sub(r"(?<=[{};])([^{};]+)\{", selector, no_comments(css))


def compare_css(all_systems, base):
    # the :root of base.css works for the page's own chrome; each panel works the 90 names out again from its own 14
    return "\n".join(["/* written by ui/gallery/build.py; do not edit */"]
                     + [scoped(base, s["name"]) + scoped(s["css"], s["name"]) for s in all_systems])


def compare_page(ps, all_systems):
    links = ["kit.css", "tokens/base.css", "tokens/plain.css", "gallery/compare.css", "gallery/fonts.css", "gallery/gallery.css", "gallery/states.css"]
    out = [head("Compare: component kit", "../", links), "</head>\n<body>", nav(all_systems, "compare.html"),
           '<main class="g-wide">\n<header class="g-head">\n<h1>Compare</h1>\n<p>The same markup in each system. Only the token file differs.</p>', SWITCH, "</header>"]
    for p in ps:
        out.append(f'<section id="{p["key"]}">\n  <h2>{p["title"]}</h2>\n  <div class="g-systems">')
        for s in all_systems:
            out.append(f'  <div class="g-panel sys-{s["name"]}">\n    <h3>{s["name"]}</h3>')
            out += [state(n, m, f'{s["name"]}-{p["key"]}-', s["name"]) for n, c, m in p["states"] if c]
            out.append("  </div>")
        out.append("  </div>\n</section>")
    out.append("</main>\n</body>\n</html>\n")
    return "\n".join(out)


def index_page(ps, all_systems):
    links = ["kit.css", "tokens/base.css", "tokens/plain.css", "gallery/gallery.css"]
    rows = "\n".join(f'  <a class="k-row" href="{s["name"]}.html"><span><b>{s["name"]}</b> {html.escape(s["about"])}</span></a>' for s in all_systems)
    comps = "\n".join(f'  <a class="k-row" href="compare.html#{p["key"]}"><span>{p["title"]}</span></a>' for p in ps)
    return "\n".join([head("Component kit", "../", links), "</head>\n<body>", nav(all_systems, "index.html"),
                      '<main>\n<header class="g-head">\n<h1>Component kit</h1>\n<p>Ten components with no look of their own. Each system below is one token file.</p>\n</header>',
                      f'<section>\n<h2>One page for each system</h2>\n{rows}\n</section>',
                      f'<section>\n<h2>One component in every system</h2>\n{comps}\n</section>', "</main>\n</body>\n</html>\n"])


def states_css(kit):
    """The rules of kit.css for :focus-visible and :active, once more for .is-focus and .is-active, so that a still page can show them."""
    out = []
    for m in re.finditer(r"([^{};]*:(?:focus-visible|active)\b[^{};]*)\{([^{}]*)\}", no_comments(kit)):
        sel = re.sub(r":active\b", ".is-active", m[1].strip().replace(":focus-visible", ".is-focus"))
        rule = f"{' '.join(sel.split())} {{ {' '.join(m[2].split())} }}"
        out.append(f"@media (prefers-reduced-motion: no-preference) {{ {rule} }}" if ".is-active" in sel else rule)
    body = "\n".join("  " + r for r in out)
    return f"/* written by ui/gallery/build.py from kit.css; do not edit */\n@layer kit.components {{\n{body}\n}}\n"


def fixture(p):
    links = ["kit.css", "tokens/base.css", "tokens/plain.css", "gallery/gallery.css"]
    return "\n".join([head(f'{p["title"]}: fixture', "../../", links), f'</head>\n<body>\n<main>\n<h1>{p["title"]}</h1>\n<div class="g-states">']
                     + [state(n, m, "", "plain") for n, _, m in p["states"]] + ["</div>\n</main>\n</body>\n</html>\n"])


def build():
    ps, ss = parts(), systems()
    kit, base = (UI / "kit.css").read_text(encoding="utf-8"), (UI / "tokens/base.css").read_text(encoding="utf-8")
    files = {HERE / "index.html": index_page(ps, ss), HERE / "compare.html": compare_page(ps, ss),
             HERE / "compare.css": compare_css(ss, base), HERE / "states.css": states_css(kit)}
    files |= {HERE / f'{s["name"]}.html': system_page(s, ps, ss) for s in ss}
    files |= {UI / "tests/fixtures" / f'{p["key"]}.html': fixture(p) for p in ps}
    return files


def main():
    files = build()
    if "--check" in sys.argv[1:]:
        old = [str(f.relative_to(UI)) for f, t in files.items() if not f.exists() or f.read_text(encoding="utf-8") != t]
        print("\n".join(f"{f}: not current; run python3 ui/gallery/build.py" for f in old) or f"gallery: current ({len(files)} files)")
        return 1 if old else 0
    for f, t in files.items():
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(t, encoding="utf-8")
    print(f"gallery: {len(files)} files written")
    return 0


if __name__ == "__main__":
    sys.exit(main())
