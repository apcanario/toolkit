#!/usr/bin/env python3
"""What a theme may still break, in plain words. All else in a theme.css is free: sizes, places, arrangements, spaces, and all that stands in [data-art], ::before and ::after.

    python3 ui/theme_check.py <folder of a theme>...        a line for each rule that can break a component, and why. Exit 1 when there is one

It reads the CSS alone. How large a target is, how strong the words are and what is really cut, node ui/front-check.mjs measures on the page.
A theme that must do it all the same says why: /* layout: the reason */ before the rule or in it.
"""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import take  # noqa: E402

REACH, ORDER, CUT = "reach: a person cannot press it or see it any more", "order of reading: one sees another order than one hears, and Tab jumps", "words that are cut: longer words, or larger letters, do not fit"
# (the property, the value, what it breaks). Contrast is no matter of a rule alone: the front check measures it
BREAKS = [
    (r"pointer-events", r"none", REACH), (r"display", r"none", REACH), (r"visibility", r"hidden|collapse", REACH), (r"opacity", r"0|0?\.0+|0%", REACH), (r"content-visibility", r"hidden", REACH),
    (r"order", r"(?!0$).+", ORDER), (r"flex-(direction|flow|wrap)", r".*-reverse\b.*", ORDER), (r"grid-auto-flow", r".*\bdense\b.*", ORDER), (r"direction", r"rtl|ltr", ORDER),
    (r"overflow(-[xy]|-block|-inline)?", r".*\b(hidden|clip)\b.*", CUT), (r"text-overflow", r"(?!clip$).+", CUT), (r"(-webkit-)?line-clamp", r"(?!none$).+", CUT),
    (r"(max-)?(height|block-size)", r"(?!0*(\.0*)?(px)?$)[\d.]+(px|r?em|ch|lh)|calc\((?!.*(%|v[hwib]|[sdl]vh|cq)).*\)", CUT),
]
bare = lambda css: re.sub(r"/\*.*?\*/", "", css, flags=re.S)
DRAWN = re.compile(r"::(before|after|placeholder|marker|backdrop)$|\[data-art[^\]]*\]")       # a drawing, and not an element of a component


def flat(css: str, inside: str = ""):
    """(selector, what is in the braces, the comments before it) of each rule, those in @media too."""
    for head, body in take.rules(css):
        name = bare(head).strip()
        if body is None or name.startswith(("@keyframes", "@font-face", "@property")):
            continue
        if name.startswith("@"):
            yield from flat(body, head)
        else:
            yield name, body, inside + head


def pairs(body: str) -> list:
    return [(p.strip(), v.strip()) for p, _, v in (one.partition(":") for one in re.split(r";(?![^(]*\))", bare(body))) if v]


def broken(css: str) -> tuple[list, list]:
    """(what a theme breaks with no reason, what it breaks with one): `/* layout: <why> */` stands before the rule or in it."""
    wrong, said = [], []
    for name, body, before in flat(css):
        if "{" in bare(body):
            wrong.append(f"{name}: a rule in a rule: write each one alone")
            continue
        # --high of a count is its height: a theme gives the names of the base and those that a state changes, and no other
        wrong += [f"{name} {{ {p}: {v} }}: a name inside a component, which can change" for p, v in pairs(body) if p.startswith("--") and not p.startswith("--a-") and p not in ("--fill", "--on-fill", "--tint", "--sign", "--sign-ink")]
        if name == ":root" or all(DRAWN.search(s.strip()) for s in take.apiece(name)):
            continue
        for prop, value in pairs(body):
            for breaks, how, why in BREAKS:
                if re.fullmatch(breaks, prop) and re.fullmatch(how, re.sub(r"\s*!important$", "", value)):
                    (said if re.search(r"/\*\s*layout: \S.{7,}?\*/", before + body, re.S) else wrong).append(f"{name} {{ {prop}: {value} }}: {why}")
    return wrong, said


def main(folders: list[str]) -> int:
    if not folders:
        raise SystemExit(__doc__)
    bad = 0
    for folder in folders:
        file = Path(folder) / "theme.css"
        if not file.is_file():
            raise SystemExit(f"{file} is not there")
        wrong, said = broken(file.read_text("utf-8"))
        bad += len(wrong)
        print("\n".join([*wrong, f"{Path(folder).resolve().name}: {len(wrong)} that can break a component, {len(said)} more with a reason"]))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
