#!/usr/bin/env python3
"""The page of step DS-5a for a phone: how to install, as a visitor reads it; what three readers did with it; the two tables. One file, no request. It is not the site (step DS-3).

    python3 docs/plans/ds-5a/build.py      writes docs/plans/ds-5a/install.html from ui/docs/pages/install.md, ui/docs/data/*.json and readers.md
"""
import base64
import json
import re
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
UI = HERE.parents[2] / "ui"
FACES = [("DM Sans", 500, "fronts/rstr/fonts/dm-sans-latin-500-normal.woff2"), ("DM Sans", 700, "fronts/rstr/fonts/dm-sans-latin-700-normal.woff2"), ("Space Mono", 400, "fronts/rdr/fonts/space-mono-400.woff2")]
MARK = {"held": "yes", "partly": "partly", "none": "not tested", "not needed": "not needed"}
SHORT = {"contrast": "Contrast", "focus": "Focus", "size": "Size", "motion": "Less motion", "keys": "Keys", "wcag": "WCAG by machine", "person": "Screen reader, by a person"}


def slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", re.sub(r"`|<[^>]+>", "", text).lower()).strip("-")


def line(text: str) -> str:
    """The words of a line: code, links, bold."""
    kept = []
    text = re.sub(r"`([^`]+)`", lambda m: kept.append(f"<code>{escape(m[1])}</code>") or f"\0{len(kept) - 1}\0", text)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', escape(text, quote=False))
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    return re.sub(r"\0(\d+)\0", lambda m: kept[int(m[1])], text)


def table(rows: list[str]) -> str:
    cells = [[c.strip() for c in re.split(r"(?<!\\)\|", r.strip().strip("|"))] for r in rows]
    head, body = cells[0], cells[2:]
    out = "".join(f'<th scope="col">{line(c)}</th>' if c else "<td></td>" for c in head)
    return f'<div class="wide" tabindex="0" role="region" aria-label="Table"><table><thead><tr>{out}</tr></thead><tbody>' + "".join("<tr>" + "".join(f'<th scope="row">{line(c)}</th>' if not i else f"<td>{line(c)}</td>" for i, c in enumerate(r)) + "</tr>" for r in body) + "</tbody></table></div>"


def markdown(text: str, down: int = 0) -> str:
    """What install.md and readers.md use of Markdown, and no more. `down`: how many levels lower the headings are."""
    out, lines, i = [], text.splitlines(), 0
    while i < len(lines):
        now = lines[i]
        if now.startswith("```"):
            end = next(j for j in range(i + 1, len(lines)) if lines[j].startswith("```"))
            out.append(f'<pre tabindex="0" aria-label="Code"><code>{escape(chr(10).join(lines[i + 1:end]))}</code></pre>')
            i = end + 1
            continue
        if m := re.match(r"(#+) (.*)", now):
            level = len(m[1]) + down
            out.append(f'<h{level} id="{slug(m[2])}">{line(m[2])}</h{level}>')
        elif now.startswith("|"):
            end = next((j for j in range(i, len(lines)) if not lines[j].startswith("|")), len(lines))
            out.append(table(lines[i:end]))
            i = end
            continue
        elif m := re.match(r"(- |\d+\. )", now):
            tag = "ul" if m[1] == "- " else "ol"
            items = []
            while i < len(lines) and re.match(r"- |\d+\. ", lines[i]):
                items.append(f"<li>{line(re.sub(r'^(- |[0-9]+[.] )', '', lines[i]))}</li>")
                i += 1
            out.append(f"<{tag}>{''.join(items)}</{tag}>")
            continue
        elif now.startswith("> "):
            out.append(f'<p class="note">{line(now[2:])}</p>')
        elif now.strip():
            out.append(f"<p>{line(now)}</p>")
        i += 1
    return "\n".join(out)


def access() -> str:
    data = json.loads((UI / "docs/data/access.json").read_text("utf-8"))
    head = "".join(f'<th scope="col"><span>{SHORT[c]}</span></th>' for c in data["columns"])
    rows, last = "", ""
    for p in data["parts"]:
        if p["kind"] != last:
            last = p["kind"]
            rows += f'<tr class="kind"><th colspan="{len(SHORT) + 1}">{"Standard parts" if last == "part" else "Instruments"}</th></tr>'
        rows += f'<tr><th scope="row">{p["part"]}</th>' + "".join(f'<td class="{c["state"].replace(" ", "-")}"><i></i><span class="said">{MARK[c["state"]]}</span></td>' for c in p["cells"].values()) + "</tr>"
    # what is missing, each reason one time
    why = {}
    for p in data["parts"]:
        for column, c in p["cells"].items():
            if c["state"] == "partly" or c["state"] == "none" and column != "person":
                why.setdefault((SHORT[column], c["say"]), []).append(p["part"])
    lost = "".join(f"<li><strong>{column}</strong>, {', '.join(parts)}: {escape(say)}.</li>" for (column, say), parts in why.items())
    key = " ".join(f'<span class="{s.replace(" ", "-")}"><i></i> {m}</span>' for s, m in MARK.items())
    return f'<p class="key">{key}</p><table class="marks"><thead><tr><td></td>{head}</tr></thead><tbody>{rows}</tbody></table><h3>What is missing</h3><ul>{lost}<li><strong>Screen reader, by a person</strong>, all parts: nobody has done it.</li><li><strong>All of it</strong>: {", ".join(data["not_seen"])} are not tested.</li></ul>'


def browsers() -> str:
    data = json.loads((UI / "docs/data/browsers.json").read_text("utf-8"))
    out = ""
    for g in data["groups"]:
        cells = ""
        for b in ("chrome", "firefox", "safari_ios"):
            v = g["least"][b]
            cells += f'<td><b>{v["version"]}</b><small>{v["date"][:7]}</small><small>{escape(", ".join(k.split(".")[-1].replace("_", " ") for k in v["for"][:1]))}</small></td>'
        out += f'<tr><th scope="row">{g["name"]}</th>{cells}</tr>'
    tested = "".join(f"<li><strong>{n.capitalize()}{' ' + t['version'] if t['version'] else ''}</strong>: {escape(t['say'])}.</li>" for n, t in data["tested"].items())
    extra = {e["key"]: e["without"] for g in data["groups"] for e in g["extra"]}
    s = data["source"]
    return (f'<table class="least"><thead><tr><td></td><th scope="col">Chrome</th><th scope="col">Firefox</th><th scope="col">Safari</th></tr></thead><tbody>{out}</tbody></table>'
            f'<p>Under each version: the month in which it came, and what asks for it. Source: {s["name"]} {s["version"]}, {s["date"]}.</p><h3>What was tested</h3><ul>{tested}</ul>'
            f'<details><summary>What an older browser leaves out</summary><ul>{"".join(f"<li><code>{escape(k.split(chr(46), 1)[1])}</code>: {escape(w)}.</li>" for k, w in sorted(extra.items()))}</ul></details>')


def page() -> str:
    faces = "\n".join(f'@font-face {{ font-family: "{n}"; font-weight: {w}; src: url(data:font/woff2;base64,{base64.b64encode((UI / f).read_bytes()).decode()}) format("woff2"); }}' for n, w, f in FACES)
    install = (UI / "docs/pages/install.md").read_text("utf-8")
    fill = {"css": (HERE / "page.css").read_text("utf-8").strip(), "faces": faces, "install": markdown(install, 1), "readers": markdown((HERE / "readers.md").read_text("utf-8"), 1), "browsers": browsers(), "access": access()}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], (HERE / "page.template").read_text("utf-8"))


if __name__ == "__main__":
    out = HERE / "install.html"
    out.write_text(page(), "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
