#!/usr/bin/env python3
"""Lock one direction into a product's repo. Python 3.11+, standard library only.

    lock.py <out of directions.py> <A|B|C> --repo <product repo> [--force]

Writes, under design/: tokens.json, tokens.css, layout.css, fonts.css and fonts/, DESIGN.md, approved/ (three live screens and their
pictures, light and dark), screens.config.mjs and screens.spec.mjs. It refuses a direction that failed a check, and a repo
that has a look already (--force replaces it). Exit 1 when it refuses.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "tokens"))

from extract import flat, resolve  # noqa: E402

CONTRACT = json.loads((HERE / "contract.json").read_text(encoding="utf-8"))["names"]
SEMANTIC = json.loads((HERE.parent / "ui/contract.json").read_text(encoding="utf-8"))["semantic"]["names"]
OURS = ("tokens.json", "tokens.css", "layout.css", "fonts.css", "fonts", "DESIGN.md", "approved", "screens.config.mjs", "screens.spec.mjs")
CONFIG = """// Pictures of the app against design/approved/. They are compared and made in GitHub Actions only.
import { screensConfig } from 'toolkit/design/screens';

export default screensConfig();
"""
SPEC = """// On day one each path is the approved page itself, so the check is green before the app exists.
// When a screen is built, change its path to the app's own, and base to the built folder. Then the app must look like the picture.
import {{ fileURLToPath }} from 'node:url';
import {{ compareScreens }} from 'toolkit/design/screens';

compareScreens({{
  base: fileURLToPath(new URL('..', import.meta.url)),
  screens: {{ {screens} }},
}});
"""


def lines(items, empty: str) -> str:
    return "\n".join(f"- {i}" for i in items) or f"- {empty}"


def design_md(report: dict, letter: str, doc: dict) -> str:
    """The reasons and the rules. No value stands here: a value in two places is wrong in one of them."""
    d, words = report["directions"][letter], report["words"][letter]
    merged = flat(doc["sets"], "light")
    semantic = [n for n, s in SEMANTIC.items() if s["kind"] in ("colour", "ground")]
    named = [k.split(".", 1)[1] for k, t in merged.items() if k.startswith("primitive.") and (resolve(merged, t) or {}).get("$type") == "color"]
    types = "\n".join(f"- `--d-{r}-*`: {CONTRACT[f'd-{r}-font']['what'].removeprefix('font of ')}" for r in ("display", "title", "body", "label"))
    spaces = "\n".join(f"- `--{n}`: {CONTRACT[n]['what']}" for n in CONTRACT if n.startswith(("d-space", "d-gutter")))
    screens = ", ".join(f"{t} (`@approved/{n}.html`)" for n, t in report["screens"])
    omitted = "\n".join(f"  - section: {s}\n    reason: the values are in tokens.json" for s in ("colors", "typography", "spacing", "rounded", "motion", "components"))
    return f"""---
version: alpha
name: {json.dumps(report['product'])}
description: {json.dumps(d['idea'], ensure_ascii=False)}
omitted:
{omitted}
---

# {report['product']}: {d['name']}

The values are in `@tokens.json`, light and dark. This file gives reasons and rules and repeats no value.
Lines that start with TODO are for a person or an agent of the product to fill in or delete.

## Overview

{report['about']}

{d['idea']}

TODO: why this look is right for the people who use it, in two sentences.

## Colors

Named colours of this look: {', '.join(f'`--{n}`' for n in named)}. A component does not read them; it reads the roles:

{chr(10).join(f"- `--ks-{n}`: {SEMANTIC[n]['what']}" for n in semantic)}

{lines(words['roles'], 'TODO: what each named colour is for')}

## Typography

{types}

Fonts in `fonts/`: {', '.join(dict.fromkeys(f['family'] for f in words['fonts'])) or 'none; the font of the system'}.

## Layout

{spaces}

The order and the size of the blocks on each screen are part of the look: {screens}. The rules are in `@layout.css`.

## Shapes

`--ks-radius`, `--ks-border` and `--ks-shadow` set every component. A `--k-` name in `@tokens.json` changes one part of one component.

## Components

The kit of apcanario/toolkit, `ui/`. A look changes tokens; it makes no component.

## Do's and Don'ts

Always:

{lines(words['rules'], 'TODO: two or three rules')}

Never:

{lines(words['never'], 'TODO: what this look never does')}
- A colour, a size or a font that is not a token.

## Change it

Change `@tokens.json`, build `tokens.css`, and have new pictures made in GitHub Actions. The pull request shows the old and the new picture.
"""


def old_files(design: Path, folder: str) -> list[Path]:
    """The files of the look that is there: the fonts that fonts.css names, the screens that screens.spec.mjs names."""
    read = lambda n: (design / n).read_text(encoding="utf-8") if (design / n).exists() else ""
    if folder == "fonts":
        return [design / "fonts" / f for f in re.findall(r'url\("fonts/([^"/]+)"\)', read("fonts.css"))]
    return [design / "approved" / f"{n}{end}" for n in re.findall(r"'([\w-]+)': '", read("screens.spec.mjs")) for end in (".html", "-light.png", "-dark.png")]


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("out", type=Path)
    ap.add_argument("letter", choices=["A", "B", "C"])
    ap.add_argument("--repo", type=Path, required=True)
    ap.add_argument("--force", action="store_true", help="replace the look that is there")
    args = ap.parse_args(argv)
    try:
        report = json.loads((args.out / "report.json").read_text(encoding="utf-8"))
    except (OSError, ValueError) as e:
        print(f"lock: {e}: run directions.py first", file=sys.stderr)
        return 1
    if not report["directions"][args.letter]["ok"]:
        print(f"lock: {args.letter} failed a check, so it cannot be locked: {report['directions'][args.letter]['failures'][0]}", file=sys.stderr)
        return 1
    if not args.repo.is_dir():
        print(f"lock: {args.repo}: no such folder", file=sys.stderr)
        return 1
    src, to = args.out / args.letter, args.repo / "design"
    names, fonts = [n for n, _ in report["screens"]], report["words"][args.letter]["fonts"]
    copies = {n: src / n for n in ("tokens.json", "tokens.css", "layout.css")}
    copies |= {f"fonts/{Path(f['file']).name}": src / "fonts" / Path(f["file"]).name for f in fonts}
    copies |= {f"approved/{n}{end}": src / f"{n}{end}" for n in names for end in (".html", "-light.png", "-dark.png")}
    if gone := [str(f) for f in copies.values() if not f.is_file()]:
        print(f"lock: not there: {', '.join(gone)}: run directions.py again; nothing was changed", file=sys.stderr)
        return 1
    there = [n for n in OURS if (to / n).exists()]
    if there and not args.force:
        print(f"lock: design/ has {', '.join(there)} already; --force replaces them", file=sys.stderr)
        return 1
    old = {n: old_files(to, n) for n in ("fonts", "approved")}
    for name in there:          # in the two folders only the files of a look go; a licence or a person's own file stays
        if (to / name).is_dir():
            for f in {*old[name], *(to / name / Path(c).name for c in copies if c.startswith(name + "/"))}:
                f.unlink(missing_ok=True)
        else:
            (to / name).unlink()
    for goal, source in copies.items():
        (to / goal).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(source, to / goal)
    if fonts:
        faces = "".join(f'@font-face {{ font-family: "{f["family"]}"; font-weight: {f.get("weight", 400)}; font-display: swap; src: url("fonts/{Path(f["file"]).name}") format("woff2"); }}\n' for f in fonts)
        (to / "fonts.css").write_text(faces, encoding="utf-8")
    (to / "DESIGN.md").write_text(design_md(report, args.letter, json.loads((src / "tokens.json").read_text(encoding="utf-8"))), encoding="utf-8")
    (to / "screens.config.mjs").write_text(CONFIG, encoding="utf-8")
    (to / "screens.spec.mjs").write_text(SPEC.format(screens=", ".join(f"'{n}': '/design/approved/{n}.html'" for n in names)), encoding="utf-8")
    print(f"lock: {args.letter} ({report['directions'][args.letter]['name']}) is the look of {args.repo.resolve().name}: {', '.join('design/' + n for n in OURS if (to / n).exists())}")
    print("lock: these pictures were not made in GitHub Actions. Run the workflow design-baselines once before you trust the comparison.")
    if fonts:
        print("lock: add the licence of each font in design/fonts/")
    return 0


if __name__ == "__main__":
    sys.exit(main())
