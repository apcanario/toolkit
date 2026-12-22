#!/usr/bin/env python3
"""Wrapper around @capacitor/assets. It does not replace the app's drawing script.

    icons.py --config media.toml [--dry-run] [--skip-script]

`[icons]` in media.toml:
    script    = "python3 tools/make_icon.py"   # the app's own script; draws the source
    source    = "assets/icon-only.png"          # 1,024 x 1,024 PNG; name icon-only.png or icon.png
    background = "#0a0a0c"                      # --iconBackgroundColor
    platforms = ["android"]                     # any of android, ios, pwa
    cwd       = "."                             # where the script and the generator run

Steps: run the script, check the source is a 1,024 px PNG, run
`npx @capacitor/assets@<pinned> generate --assetPath <source folder> ...`, check
that each platform got files. The generator joins --assetPath to the project root,
so the path is relative to `cwd`; it exits 0 when it generates nothing, so the
files are checked here.
The generator writes into the project (for example `android/app/src/main/res`).
To compare with committed icons, run it on a copy of the project and hash both.
"""
from __future__ import annotations

import argparse
import os
import shlex
import subprocess
import sys

import common

CAPACITOR_ASSETS = "@capacitor/assets@4.0.0"
SOURCE_NAMES = {"icon-only.png", "icon.png"}
PLATFORMS = {"android", "ios", "pwa"}


def check_source(path) -> None:
    if not path.is_file():
        raise common.MediaError(f"icon source not found: {path}")
    if path.name not in SOURCE_NAMES:
        raise common.MediaError(f"icon source must be named one of {sorted(SOURCE_NAMES)}: {path.name}")
    import sheet  # local module: PNG header reader

    dim = sheet.png_size(path)
    if dim != (1024, 1024):
        raise common.MediaError(f"icon source must be a 1024x1024 PNG, got {dim}: {path}")


def build_commands(cfg: dict) -> tuple[list[str] | None, list[str], "Path", "Path"]:
    ic = cfg.get("icons")
    if not ic:
        raise common.MediaError("no [icons] in the config")
    for key in ("source",):
        if key not in ic:
            raise common.MediaError(f"[icons] needs `{key}`")
    cwd = common.root_path(cfg, ic.get("cwd", "."))
    source = (cwd / ic["source"]).resolve()
    platforms = ic.get("platforms", ["android"])
    bad = [p for p in platforms if p not in PLATFORMS]
    if bad:
        raise common.MediaError(f"[icons] unknown platform: {bad}")
    script = shlex.split(ic["script"]) if ic.get("script") else None
    gen = ["npx", "--yes", CAPACITOR_ASSETS, "generate", "--assetPath", os.path.relpath(source.parent, cwd)]
    if ic.get("background"):
        gen += ["--iconBackgroundColor", ic["background"]]
    gen += [f"--{p}" for p in platforms]
    return script, gen, cwd, source


def snapshot(cwd) -> dict[str, set]:
    """Per platform, every file with its write time: android/ and ios/ by folder, pwa is the rest."""
    found = {p: set() for p in PLATFORMS}
    for folder, dirs, files in os.walk(cwd):
        dirs[:] = [d for d in dirs if d not in ("node_modules", ".git")]
        top = os.path.relpath(folder, cwd).split(os.sep)[0]
        for name in files:
            path = os.path.join(folder, name)
            if not os.path.islink(path):
                found[top if top in ("android", "ios") else "pwa"].add((path, os.stat(path).st_mtime_ns))
    return found


def run(cfg: dict, dry_run: bool = False, skip_script: bool = False) -> None:
    script, gen, cwd, source = build_commands(cfg)
    if script and not skip_script:
        print("+", shlex.join(script))
        if not dry_run:
            subprocess.run(script, cwd=cwd, check=True)
    if dry_run:
        print("+", shlex.join(gen))
        return
    check_source(source)
    print("+", shlex.join(gen), flush=True)
    before = snapshot(cwd)
    subprocess.run(gen, cwd=cwd, check=True)
    after = snapshot(cwd)
    platforms = [g[2:] for g in gen if g[2:] in PLATFORMS]
    empty = [p for p in platforms if not after[p] - before[p]]
    if empty:
        raise common.MediaError(f"the generator wrote no file for: {', '.join(empty)}")
    print("generated:", ", ".join(f"{p} {len(after[p] - before[p])} files" for p in platforms))


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--config", default="media.toml")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--skip-script", action="store_true")
    a = ap.parse_args(argv)
    try:
        run(common.load_config(a.config), a.dry_run, a.skip_script)
    except common.MediaError as exc:
        print(f"icons: {exc}", file=sys.stderr)
        return 2
    except subprocess.CalledProcessError as exc:
        print(f"icons: command failed ({exc.returncode}): {exc.cmd}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
