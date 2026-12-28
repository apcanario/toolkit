"""Takes out of a style sheet of a look the rules whose classes are in no markup of that look any more, and touches no other line.
    python3 docs/plans/ar-21/dead.py ui/fronts/rcl desk.css"""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "ui"))
import take  # noqa: E402

front, sheet = Path(sys.argv[1]), Path(sys.argv[1]) / sys.argv[2]
used = set(re.findall(r"[\w-]+", " ".join(f.read_text("utf-8") for f in [*front.glob("markup/*.html"), *front.glob("instruments/*.html")])))
gone = set()


def alive(css: str) -> str:
    out = ""
    for head, body in take.rules(css):
        lead, name = re.fullmatch(r"((?:\s|/\*.*?\*/)*)(.*)", head, re.S).groups()
        if body is not None and re.match(r"@(media|container|supports|starting-style)", name):
            less = alive(body)
            if less.strip():
                out += f"{head}{{{less if less.strip() != body.strip() else body}}}"
                continue
            out += re.match(r"\n?", lead)[0]
            continue
        if body is not None and not name.startswith("@"):
            each = [x.strip() for x in re.findall(r"(?:[^,()\[\]]|\[[^\]]*\]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))+", name)]
            keep = []
            for one in each:
                bare = one
                while bare != (bare := re.sub(r":(?:not|is)\((?:[^()]|\([^()]*\))*\)", "", bare)):
                    pass
                lost = set(re.findall(r"\.(-?[A-Za-z_][\w-]*)", bare)) - used
                gone.update(lost)
                keep += [] if lost else [one]
            if not keep:
                out += re.match(r"\n*", lead)[0] if "/*" not in lead else lead.rstrip(" ")
                continue
            head = f"{lead}{', '.join(keep)} " if len(keep) < len(each) else head
        out += head if body is None else f"{head}{{{body}}}"
    return out


was = sheet.read_text("utf-8")
sheet.write_text(alive(was).rstrip("\n") + "\n", "utf-8")
print(len(was.splitlines()), "->", len(sheet.read_text("utf-8").splitlines()), "lines;", ", ".join(sorted(gone)))
