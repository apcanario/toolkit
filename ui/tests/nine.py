#!/usr/bin/env python3
"""A copy of ui/ that has every look of board.json: a look that is not drawn yet is ram under its name. For the tests of the switch bar.

    python3 ui/tests/nine.py     writes ui/gallery/out/nine/switchboard.html and ui/gallery/out/nine/site/
"""
import json
import re
import shutil
import sys
from pathlib import Path

UI = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

OUT = UI / "gallery" / "out" / "nine"
shutil.rmtree(OUT, ignore_errors=True)
copy = OUT / "ui"
for folder in ("lib", "fronts", "gallery"):
    shutil.copytree(UI / folder, copy / folder, ignore=shutil.ignore_patterns("out", "__pycache__", "shots"))
shutil.copytree(UI.parent / "tokens", OUT / "tokens", ignore=shutil.ignore_patterns("__pycache__", "node_modules"))
for name in json.loads((UI / "gallery" / "board.json").read_text("utf-8"))["looks"]:
    folder = copy / "fronts" / name
    if not folder.exists():
        shutil.copytree(copy / "fronts" / "ram", folder)
        app = folder / "app.toml"
        app.write_text(re.sub(r"(?m)^name = .*", f'name = "{name}"', app.read_text("utf-8")), "utf-8")
board = board_build.read(copy, check=False)
(OUT / "switchboard.html").write_text(board_build.one_file(board), "utf-8")
board_build.write_site(board, OUT / "site")
print(f"{OUT}: {len(board.looks)} looks")
