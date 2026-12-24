#!/usr/bin/env python3
"""The page of step DS-4 for a phone: the starter and two invented looks, live; the recipe in short; faults as a person sees them. One file, no request.

    node docs/plans/ds-4/shots.mjs docs/plans/ds-4/offcut docs/plans/ds-4/punnet      the pictures and faults.json (a browser)
    python3 docs/plans/ds-4/build.py                                                  docs/plans/ds-4/theming.html

It is the record of one day: a later part of the library is not in it, and no test asks for that. Needs Python 3.11 and Node 22.
"""
import base64
import importlib.util
import json
from collections import Counter
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
UI = HERE.parents[2] / "ui"
FONTS = UI / "fronts" / "academy" / "fonts"
spec = importlib.util.spec_from_file_location("live", UI / "front-check-live.py")
live = importlib.util.module_from_spec(spec)
spec.loader.exec_module(live)

LOOKS = [("starter", UI / "concepts" / "starter", "The starter. Plain on purpose: a person copies it and leaves it."),
         ("offcut", HERE / "offcut", "Maker one, 15 minutes. A sheet of paper over a lamp: a flap opens on its fold, and the light comes through."),
         ("punnet", HERE / "punnet", "Maker two, {two}. {line}")]


def b64(path: Path) -> str:
    return base64.b64encode(path.read_bytes()).decode()


def picture(name: str, alt: str) -> str:
    return f'<img alt="{escape(alt)}" loading="lazy" src="data:image/jpeg;base64,{b64(HERE / name)}">'


def fault(f: dict) -> str:
    c, b = f["clip"], f.get("box") or {}
    part = lambda v, whole: f"{v / whole * 100:.2f}%"
    frame = f'<i style="left:{part(b["x"] - c["x"] - 3, c["width"])};top:{part(b["y"] - c["y"] - 3, c["height"])};width:{part(b["w"] + 6, c["width"])};height:{part(b["h"] + 6, c["height"])}"></i>' if b.get("w") else ""
    return (f'<article><h3>{escape(f["title"])}</h3><p class="mono">{escape(f["part"])}{" · " + escape(f["state"]) if f.get("state") else ""}</p><div class="shot" style="max-width:{c["width"]}px"><img alt="" src="data:image/jpeg;base64,{f["jpg"]}">{frame}</div>'
            f'<p>{escape(f["reason"])}</p><p class="repair"><b>Repair</b> {escape(f["repair"])}</p></article>')


def main() -> None:
    words = json.loads((HERE / "page.json").read_text("utf-8"))
    looks = [(n, f, t.format(**words) if n == "punnet" else t) for n, f, t in LOOKS]
    known = json.loads((UI / "front-known.json").read_text("utf-8"))["faults"]
    turn = Counter(k["look"] for k in known if k["fault"].endswith("| right to left"))
    faces = "".join(f'@font-face{{font-family:"{n}";font-weight:{w};src:url(data:font/woff2;base64,{b64(FONTS / f)}) format("woff2")}}' for n, w, f in (("DM Sans", 400, "dm-sans-latin-400-normal.woff2"), ("DM Sans", 600, "dm-sans-latin-600-normal.woff2"), ("Space Mono", 400, "space-mono-latin-400-normal.woff2")))
    fill = {
        "faces": faces, "live": escape(live.page([f for _, f, _ in looks]), quote=True),
        "looks": "".join(f'<section class="look"><h3>{n}</h3><p>{escape(t)}</p><div class="strip">{"".join(picture(f"{n}-{kind}.jpg", f"{n}, {kind}") for kind in ("light", "dark", "instruments-light", "instruments-dark"))}</div></section>' for n, _, t in looks),
        "faults": "".join(map(fault, json.loads((HERE / "faults.json").read_text("utf-8")))),
        "learned": "".join(f"<tr><td>{escape(a)}</td><td>{escape(b)}</td></tr>" for a, b in words["learned"]),
        "turn": "".join(f'<div style="--n:{c}"><dt>{n}</dt><dd>{c}</dd></div>' for n, c in sorted(turn.items(), key=lambda x: (-x[1], x[0]))), "turned": str(sum(turn.values())),
    }
    page = (HERE / "page.template").read_text("utf-8")
    for key, value in fill.items():
        page = page.replace("{" + key + "}", value)
    (HERE / "theming.html").write_text(page, "utf-8")
    print(f"theming.html: {len(page):,} letters")


if __name__ == "__main__":
    main()
