"""Theme by component: who draws it on the board. Writes table.md beside this file, and prints the sums.

    python3 docs/plans/ar-24-8/table.py

base: ui/lib/draw/ with the values or the theme.css of the theme. hand: the theme has a markup or an instrument file of its own. missing: neither, as ui/lib/undrawn.json says.
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
UI = HERE.parents[2] / "ui"
sys.path.insert(0, str(UI / "gallery"))
import board_build  # noqa: E402

ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
HOMES = {n: UI / "fronts" / n for n in ORDER["looks"]} | {n: UI / "concepts" / n for n in ORDER["concepts"]}
NAMES = sorted({*ORDER["parts"], *ORDER["form"], *ORDER["desk"], *ORDER["instruments"]})


def who(theme: str) -> dict:
    home = HOMES[theme]
    by_base = board_build.based(home)[0]
    hand = lambda n: any((home / folder / f"{n}.html").exists() for folder in ("markup", "instruments"))
    return {n: "hand" if hand(n) else "base" if n in by_base else "missing" for n in NAMES}


if __name__ == "__main__":
    all_of = {t: who(t) for t in HOMES}
    kinds = ("base", "hand", "missing")
    kb = lambda t: sum(f.stat().st_size for f in HOMES[t].rglob("*") if f.suffix in (".css", ".html", ".js") and "design" not in f.parts) // 1000
    out = ["| Theme | " + " | ".join(kinds) + " | CSS, HTML and JS of its own |", "|---|---|---|---|---|"]
    out += [f"| `{t}` | " + " | ".join(str(sum(v == k for v in all_of[t].values())) for k in kinds) + f" | {kb(t)} kB |" for t in HOMES]
    sums = "\n".join(out)
    one = {"base": "b", "hand": "**h**", "missing": "–"}
    rows = [f"| `{n}` | " + " | ".join(one[all_of[t][n]] for t in HOMES) + " |" for n in NAMES]
    (HERE / "table.md").write_text(f"# Theme by component\n\nMade by `table.py`. b: the base draws it. h: the theme draws it by hand. –: it is missing.\n\n{sums}\n\n| | " + " | ".join(HOMES) + " |\n|" + "---|" * (len(HOMES) + 1) + "\n" + "\n".join(rows) + "\n", "utf-8")
    print(len(NAMES), "components\n" + sums)
