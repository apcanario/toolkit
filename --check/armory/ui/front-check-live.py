#!/usr/bin/env python3
"""See a look and press it: one page with all parts and instruments, live, in one or more looks. The folder can be anywhere on the disk.

    python3 ui/front-check-live.py <folder>... [--out look.html]

It is the switchboard with your folders in the place of the looks of this repo. One file, no request. Needs Python 3.11 and Node 22.
"""
import argparse
import base64
import json
import re
import shutil
import sys
import tempfile
from pathlib import Path

UI = Path(__file__).resolve().parent
sys.path[:0] = [str(UI), str(UI / "gallery")]
import board_build  # noqa: E402
import take  # noqa: E402


def long(colour: str) -> str:
    return json.dumps({"colorSpace": "srgb", "components": [round(int(colour[i:i + 2], 16) / 255, 4) for i in (1, 3, 5)], "hex": colour})


def page(folders: list) -> str:
    """The board of these looks alone."""
    with tempfile.TemporaryDirectory() as tmp:
        ui = Path(tmp) / "ui"
        (ui / "fronts").mkdir(parents=True)
        shutil.copytree(UI / "lib", ui / "lib")
        shutil.copytree(UI.parent / "tokens", ui.parent / "tokens", ignore=shutil.ignore_patterns("trial", "fixtures"))
        shutil.copytree(UI / "gallery", ui / "gallery", ignore=shutil.ignore_patterns("out", "shots", "fonts"))
        if (UI / "each").is_dir():  # what each component says of itself
            shutil.copytree(UI / "each", ui / "each")
        for folder in folders:
            shutil.copytree(folder, ui / "concepts" / folder.name)
        order = json.loads((UI / "gallery" / "board.json").read_text("utf-8")) | {"looks": [], "concepts": [f.name for f in folders], "starters": []}
        (ui / "gallery" / "board.json").write_text(json.dumps(order), "utf-8")
        for look in (ui / "concepts").iterdir():
            # a colour may be written short, "#rrggbb"; the list of the foundations reads the long form
            tokens = look / "design" / "tokens.json"
            tokens.write_text(re.sub(r'("\$value":\s*)"(#[0-9a-fA-F]{6})"', lambda m: m[1] + long(m[2]), tokens.read_text("utf-8")), "utf-8")
            # what only this repo asks for
            app = look / "app.toml"
            if not re.search(r"^\[new\]", app.read_text("utf-8"), flags=re.M):
                app.write_text(app.read_text("utf-8") + "\n[new]\nmodes = []\nparts = []\n", "utf-8")
        text = board_build.one_file(board_build.read(ui))
    # what a look draws in the place for art (draw.js) goes into the one file too. It is one module that imports nothing
    drawings = [f / "draw.js" for f in folders if (f / "draw.js").exists()]
    if drawings:
        if len(folders) > 1:
            print(f"{', '.join(f.parent.name for f in drawings)}: a draw.js is shown only on a page of one look")
        else:
            text = take.drawing(text.encode(), f"data:text/javascript;base64,{base64.b64encode(drawings[0].read_bytes()).decode()}").decode()
    return text


def main() -> None:
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("folder", nargs="+", type=Path)
    args.add_argument("--out", type=Path)
    a = args.parse_args()
    folders = [f.resolve() for f in a.folder]
    for f in folders:
        if not (f / "app.toml").exists():
            args.error(f"{f} is not a look: it has no app.toml")
    out = a.out or Path(f"{folders[0].name}-live.html")
    out.write_text(page(folders), "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
