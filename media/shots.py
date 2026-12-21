#!/usr/bin/env python3
"""Capture each configured screen at each configured size.

    shots.py --config media.toml [--only <screen>]

Serves the built app (or opens `app.url`), loads each screen in a fresh context
(fixed viewport, fixed Date, device scale 2, reduced motion, animations off,
fonts loaded) and writes `<screen>-<size>.png` into the folders named by the
size (`to = ["shots", "store"]`; folders come from `[out]`).
"""
from __future__ import annotations

import argparse
import contextlib
import sys
from pathlib import Path

import common


def capture_screen(browser, base: str, screen: dict, size: dict, fixed: str) -> bytes:
    ctx = browser.new_context(
        viewport={"width": size["width"], "height": size["height"]},
        device_scale_factor=size.get("scale", 2),
        reduced_motion="reduce",
        color_scheme="dark" if screen.get("dark") else "light",
        locale="en-US",
        timezone_id="UTC",
        service_workers="block",
    )
    try:
        page = ctx.new_page()
        common.prepare_page(page, fixed)
        page.goto(base + screen.get("route", "/"), wait_until="load")
        for sel in screen.get("clicks", []):
            page.click(sel)
        common.settle(page, screen.get("wait"))
        return page.screenshot(type="png", animations="disabled", full_page=bool(screen.get("full_page")))
    finally:
        ctx.close()


def run(cfg: dict, only: str | None = None) -> list[Path]:
    screens = cfg.get("screens", [])
    if not screens:
        raise common.MediaError("no [[screens]] in the config")
    names = [s["name"] for s in screens]
    if len(set(names)) != len(names):
        raise common.MediaError("duplicate screen names in the config")
    if only and only not in names:
        raise common.MediaError(f"unknown screen: {only}")
    app = cfg.get("app", {})
    szs = common.sizes(cfg)
    fixed = cfg["time"]["fixed"]
    written: list[Path] = []
    with contextlib.ExitStack() as stack:
        if app.get("url"):
            base = app["url"].rstrip("/")
        elif app.get("dir"):
            base = stack.enter_context(common.serve(common.root_path(cfg, app["dir"])))
        else:
            raise common.MediaError("[app] needs `dir` (built folder) or `url`")
        b = stack.enter_context(common.browser())
        for screen in screens:
            if only and screen["name"] != only:
                continue
            for sname in screen.get("sizes", list(szs)):
                if sname not in szs:
                    raise common.MediaError(f"screen {screen['name']}: unknown size {sname}")
                size = szs[sname]
                png = capture_screen(b, base, screen, size, fixed)
                for dest in size.get("to", ["shots"]):
                    if dest not in ("shots", "store"):
                        raise common.MediaError(f"size {sname}: `to` must be shots or store")
                    folder = common.root_path(cfg, cfg["out"][dest])
                    folder.mkdir(parents=True, exist_ok=True)
                    target = folder / f"{screen['name']}-{sname}.png"
                    target.write_bytes(png)
                    written.append(target)
    return written


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--config", default="media.toml")
    ap.add_argument("--only")
    a = ap.parse_args(argv)
    try:
        files = run(common.load_config(a.config), a.only)
    except common.MediaError as exc:
        print(f"shots: {exc}", file=sys.stderr)
        return 2
    for f in files:
        print(f)
    return 0


if __name__ == "__main__":
    sys.exit(main())
