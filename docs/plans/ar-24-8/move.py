"""A theme that draws by hand on the board goes over to the base: python3 docs/plans/ar-24-8/move.py <theme> [<theme> ...]

It needs a values.css. After it: one theme.css (that file, under the name that the board, the front check and "Make your kit" read), no markup/, no instruments/, and a components.css with its faces and what each element begins with.
Then by hand: the names of AR-22 and later that values.css did not say, its pictures, `node ui/front-check.mjs <folder>`. The steps: README.md beside this file.
"""
import json
import re
import shutil
import sys
from pathlib import Path

UI = Path(__file__).resolve().parents[3] / "ui"
sys.path.insert(0, str(UI / "gallery"))
import board_base  # noqa: E402

BEGINS = re.compile(r"(?:\*|i|button|summary|h[1-6]|p|ul|ol)(?:::[\w-]+)?(?:, (?:\*|i|button|summary|h[1-6]|p|ul|ol)(?:::[\w-]+)?)*")      # a rule for each element of a kind, and for no class


def bases(css: str) -> str:
    """The first comment, the faces, and the rules that a cell begins with."""
    first = re.match(r"(?s)/\*.*?\*/", css)[0]
    kept = []
    for head, body in board_base.rules(css):
        name = re.sub(r"/\*.*?\*/", "", head, flags=re.S).strip()
        if body is not None and (name.startswith("@font-face") or BEGINS.fullmatch(name)):
            kept.append(f"{name} {{{body}}}")
    return first + "\n" + "\n".join(kept) + "\n"


for theme in sys.argv[1:]:
    home = next(p for p in (UI / "fronts" / theme, UI / "concepts" / theme) if p.is_dir())
    (home / "values.css").rename(home / "theme.css")
    kept = UI.parent / "docs" / "plans" / "ar-22" / "by-hand" / theme
    kept.mkdir(parents=True, exist_ok=True)
    shutil.copy(home / "components.css", kept / "components.css")      # the pages of older plans draw by hand with it: sheet() of docs/plans/i1/build.py
    (home / "components.css").write_text(bases((home / "components.css").read_text("utf-8")), "utf-8")
    # the instruments, and the three that AR-22.4 kept, stay for who wants the ornament again, and their first comments say what each is made after (ui/drawn.py)
    for file in [*(home / "instruments").iterdir(), *(home / "markup" / f"{p}.html" for p in ("card", "pager", "slider"))]:
        shutil.move(file, kept / file.name)
    for folder in ("markup", "instruments"):
        shutil.rmtree(home / folder)
    (home / "reader.css").unlink(missing_ok=True)
    # the builders of docs/plans/ read these two
    for sheet, what in (("plain.css", "The plain set of a form"), ("extra.css", "The parts beside the switchboard")):
        (home / sheet).write_text(f"/* {what}: the base draws all of it (ui/lib/draw/), with the names of theme.css. */\n", "utf-8")
    # the lists of what is not drawn: one line of undrawn.json, and a name in the file of a component. The size "dense" of a theme is a number in the base, and the list says so as for esc
    listed = UI / "lib" / "undrawn.json"
    listed.write_text(re.sub(rf'(\n    "{theme}": )\[[^\]]*\]', r'\1["*.dense"]', listed.read_text("utf-8")), "utf-8")
    for each in (UI / "each").glob("*.json"):
        text = each.read_text("utf-8")
        new = re.sub(r'("undrawn": \[)([^\]]*)(\])', lambda m: m[1] + re.sub(rf',(\s*)"{theme}"|"{theme}",\s*', "", m[2]) + m[3], text)
        json.loads(new)
        each.write_text(new, "utf-8")
    print(theme, "->", ", ".join(sorted(p.name for p in home.iterdir())))
