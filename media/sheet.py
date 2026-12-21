#!/usr/bin/env python3
"""Contact sheet of a folder of images, with names.

    sheet.py <folder> --out sheet.png [--cols 4] [--thumb 240] [--tokens tokens.json]

Lays out the images (PNG, JPEG, WebP, GIF, SVG) in name order as a grid, each
under its file name and pixel size, and renders the page with Chromium. The
sheet is a plain HTML page, so the same folder gives the same sheet.
"""
from __future__ import annotations

import argparse
import html
import json
import struct
import sys
from pathlib import Path

import common

EXT = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"}


def png_size(path: Path) -> tuple[int, int] | None:
    with path.open("rb") as fh:
        head = fh.read(24)
    if head[:8] != b"\x89PNG\r\n\x1a\n" or head[12:16] != b"IHDR":
        return None
    return struct.unpack(">II", head[16:24])


def build_html(folder: Path, cols: int, thumb: int, tokens: dict[str, str]) -> str:
    files = sorted(p for p in folder.iterdir() if p.suffix.lower() in EXT)
    if not files:
        raise common.MediaError(f"no images in {folder}")
    bg = tokens.get("color-bg", "#0a0a0c")
    fg = tokens.get("color-text", "#f2f2f2")
    card = tokens.get("color-surface", "#131316")
    cells = []
    for p in files:
        dim = png_size(p)
        label = f"{dim[0]}\u00d7{dim[1]}" if dim else p.suffix.lstrip(".")
        cells.append(
            f'<figure><div class="im"><img src="{html.escape(p.as_uri())}" alt=""></div>'
            f"<figcaption>{html.escape(p.name)}<br><small>{label}</small></figcaption></figure>"
        )
    return (
        "<!doctype html><meta charset=utf-8><style>"
        f"body{{margin:0;padding:16px;background:{bg};color:{fg};font:13px/1.35 system-ui,sans-serif}}"
        f".g{{display:grid;grid-template-columns:repeat({cols},{thumb}px);gap:12px}}"
        f"figure{{margin:0;background:{card};padding:8px;border-radius:6px}}"
        f".im{{height:{thumb}px;display:flex;align-items:center;justify-content:center}}"
        f"img{{max-width:100%;max-height:100%;object-fit:contain}}"
        "figcaption{margin-top:6px;word-break:break-all}small{opacity:.7}"
        f"</style><div class=g>{''.join(cells)}</div>"
    )


def make_sheet(folder: Path, out: Path, cols: int = 4, thumb: int = 240, tokens: dict | None = None, fixed: str = common.FIXED_TIME) -> Path:
    page_html = build_html(folder, cols, thumb, tokens or {})
    width = 32 + cols * thumb + (cols - 1) * 12 + 16 * 0
    tmp = out.parent / f".{out.stem}.sheet.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp.write_text(page_html, encoding="utf-8")
    try:
        with common.browser() as b:
            ctx = b.new_context(viewport={"width": width, "height": 100}, device_scale_factor=1, reduced_motion="reduce")
            page = ctx.new_page()
            common.prepare_page(page, fixed)
            page.goto(tmp.as_uri(), wait_until="load")
            common.settle(page)
            out.write_bytes(page.screenshot(type="png", full_page=True, animations="disabled"))
            ctx.close()
    finally:
        tmp.unlink(missing_ok=True)
    return out


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("folder")
    ap.add_argument("--out", required=True)
    ap.add_argument("--cols", type=int, default=4)
    ap.add_argument("--thumb", type=int, default=240)
    ap.add_argument("--tokens", help="tokens JSON file (optional)")
    a = ap.parse_args(argv)
    try:
        tokens = common.flatten_tokens(json.loads(Path(a.tokens).read_text())) if a.tokens else {}
        print(make_sheet(Path(a.folder).resolve(), Path(a.out).resolve(), a.cols, a.thumb, tokens))
    except (common.MediaError, OSError) as exc:
        print(f"sheet: {exc}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
