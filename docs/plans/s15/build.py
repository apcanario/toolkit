#!/usr/bin/env python3
"""The page of rcl alone: the 12 parts and all instruments, live, both modes, one file and no request.

    python3 docs/plans/s15/build.py            writes docs/plans/s15/rcl.html
    python3 docs/plans/s15/build.py --check    exit 1 when the file is not the one that the sources give

It is the switchboard with one look, so what one touches here is what the board shows. Needs Python 3.11, and Node for the tokens.
"""
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[2] / "ui" / "gallery"))
import board_build  # noqa: E402

# there is one look, so there is no switch for it: the mode stands in the head, which stays in view
OWN = """:root{--foot:0px}#themes{display:none}#bar{position:static;order:-1;padding:0;border:0;background:none}#bar>#mode{position:fixed;z-index:3;top:calc(8px + env(safe-area-inset-top));right:16px;left:auto;width:48px;height:48px;margin:0;background:var(--bar)}
body>header{position:sticky;top:0;z-index:2;grid-column:1/-1;justify-content:flex-start;align-items:center;min-height:64px;padding:0 60px 0 0;background:var(--ground)}body{padding-bottom:32px}.name{pointer-events:none;text-decoration:none}.name::before{display:none}"""


def page() -> str:
    whole = board_build.read()
    one = board_build.Board(whole.ui, {"rcl": whole.looks["rcl"]}, whole.bare, whole.lib, whole.frame, {**whole.records, "looks": 1}, whole.played, whole.played_css)
    one.records.pop("swap", None)  # a time of change is of a page with more than one look
    text = board_build.one_file(one).replace("<title>Systems switchboard<", "<title>rcl<").replace("<h1>Systems<", "<h1>rcl<").replace("1 looks, 12 parts, 1 library", f"12 parts, {len(whole.played)} instruments")
    return re.sub(r"</style>\n</head>", lambda _: OWN + "\n</style>\n</head>", text, count=1)


if __name__ == "__main__":
    out, text = HERE / "rcl.html", page()
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text("utf-8") == text else f"{out.name} is not the one that the sources give: run {Path(__file__).name}")
    out.write_text(text, "utf-8")
    print(f"{out}: {out.stat().st_size:,} bytes")
