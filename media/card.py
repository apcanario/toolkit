#!/usr/bin/env python3
"""Render the share card (1200x630) and the Play feature graphic (1024x500).

    card.py --config media.toml [--only share|feature]

`[cards.<name>]` in media.toml: `template` (an HTML file), optional `width`,
`height`, `out` (file name), and `vars` (extra `{{name}}` values). The template
gets the tokens as `{{color-bg}}`-style placeholders (the flattened token name)
and as CSS custom properties in a `<style>` block in `<head>` (`--color-bg`).
Cards are written at device scale 1 so the pixel size is exact; the Play
graphic must be exactly 1024x500.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import common


def render_card(browser, html: str, width: int, height: int, fixed: str, base_dir: Path) -> bytes:
    ctx = browser.new_context(
        viewport={"width": width, "height": height},
        device_scale_factor=1,
        reduced_motion="reduce",
        locale="en-US",
        timezone_id="UTC",
    )
    try:
        page = ctx.new_page()
        common.prepare_page(page, fixed)
        # Write beside the template so relative paths in it (fonts, images) work.
        tmp = base_dir / ".card-render.html"
        tmp.write_text(html, encoding="utf-8")
        try:
            page.goto(tmp.as_uri(), wait_until="load")
            common.settle(page)
            return page.screenshot(type="png", animations="disabled", clip={"x": 0, "y": 0, "width": width, "height": height})
        finally:
            tmp.unlink(missing_ok=True)
    finally:
        ctx.close()


def run(cfg: dict, only: str | None = None) -> list[Path]:
    specs = common.cards(cfg)
    tokens = common.load_tokens(cfg)
    css = common.tokens_css(tokens)
    out_dir = common.root_path(cfg, cfg["out"]["cards"])
    out_dir.mkdir(parents=True, exist_ok=True)
    written: list[Path] = []
    with common.browser() as b:
        for name, spec in specs.items():
            if only and name != only:
                continue
            if "template" not in spec:
                if only:
                    raise common.MediaError(f"card {name}: no `template`")
                continue  # a default size with no template is not requested
            tpl = common.root_path(cfg, spec["template"])
            if not tpl.is_file():
                raise common.MediaError(f"card {name}: template not found: {tpl}")
            values = {**tokens, **{k: str(v) for k, v in spec.get("vars", {}).items()}}
            html = common.render_template(tpl.read_text(encoding="utf-8"), values)
            html = html.replace("</head>", f"<style>{css}</style></head>", 1) if "</head>" in html else f"<style>{css}</style>{html}"
            png = render_card(b, html, spec["width"], spec["height"], cfg["time"]["fixed"], tpl.parent)
            target = out_dir / spec.get("out", f"{name}.png")
            target.write_bytes(png)
            written.append(target)
    if only and not written:
        raise common.MediaError(f"unknown card: {only}")
    return written


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--config", default="media.toml")
    ap.add_argument("--only")
    a = ap.parse_args(argv)
    try:
        files = run(common.load_config(a.config), a.only)
    except common.MediaError as exc:
        print(f"card: {exc}", file=sys.stderr)
        return 2
    for f in files:
        print(f)
    return 0


if __name__ == "__main__":
    sys.exit(main())
