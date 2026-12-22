#!/usr/bin/env python3
"""Lock one direction into a product's repo. Python 3.11+, Node 22.

    lock.py <out of directions.py> <A|B|C> --repo <product repo> [--name <word>] [--force]

Writes front/ (the whole look as it was drawn, plus design/tokens.css and app.css, which are made of it) and, under design/, DESIGN.md,
approved/ (each part at three widths, light and dark), screens.config.mjs and screens.spec.mjs. The word before the font families
("A/Inter") becomes the name of the product. It refuses a direction that failed a check, and a repo that has a look already
(--force replaces it; a file of a person stays). Exit 1 when it refuses.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from pathlib import Path

import front as looks
from check import build

DESIGN = ("DESIGN.md", "approved", "screens.config.mjs", "screens.spec.mjs")
CONFIG = """// Pictures of the look and of the app against design/approved/. They are compared and made in GitHub Actions only.
import { screensConfig } from 'toolkit/design/screens';

export default screensConfig();
"""
SPEC = """// `python3 node_modules/toolkit/design/check.py screens` makes a page of front/ as it is now and starts this file.
import { compareParts } from 'toolkit/design/screens';

compareParts();

// When a screen of the app is built, name it here. The workflow design-baselines makes its picture, a person looks at it, then it is compared.
//   import { fileURLToPath } from 'node:url';
//   import { compareScreens } from 'toolkit/design/screens';
//   compareScreens({ base: fileURLToPath(new URL('../dist', import.meta.url)), screens: { today: '/index.html' } });
"""


def lines(items, empty: str) -> str:
    return "\n".join(f"- {i}" for i in items) or f"- {empty}"


def design_md(report: dict, letter: str, front: Path) -> str:
    """The reasons and the rules. No value stands here: a value in two places is wrong in one of them."""
    d, words = report["directions"][letter], report["words"][letter]
    doc, roles = (json.loads((front / n).read_text(encoding="utf-8")) for n in ("design/tokens.json", "roles.json"))
    merged = looks.flat(doc["sets"], "light", looks.base_of(doc))
    kinds = {}
    for key, token in merged.items():
        kinds.setdefault((looks.resolve(merged, token) or {}).get("$type"), []).append(f"`--{key.split('.', 1)[1]}`")
    named = lambda *types: ", ".join(n for t in types for n in kinds.get(t, [])) or "none"
    faces = sorted({f.split("/", 1)[-1] for f in re.findall(r"font-family:\s*[\"']([^\"']+)", " ".join(looks.FACE.findall(looks.bare((front / "components.css").read_text(encoding="utf-8")))))})
    omitted = "\n".join(f"  - section: {s}\n    reason: the values are in front/design/tokens.json" for s in ("colors", "typography", "spacing", "rounded", "motion", "components"))
    return f"""---
version: alpha
name: {json.dumps(report['product'])}
description: {json.dumps(d['idea'], ensure_ascii=False)}
omitted:
{omitted}
---

# {report['product']}: {d['name']}

The look is the folder `@../front/`: `design/tokens.json` has the values, light and dark, and `components.css` draws each part. This file gives reasons and rules and repeats no value.
Lines that start with TODO are for a person or an agent of the product to fill in or delete.

## Overview

{report['about']}

{d['idea']}

TODO: why this look is right for the people who use it, in two sentences.

## Colors

{chr(10).join(f"- `--{roles[r]}` is the {r}: {what}" for r, what in looks.CONTRACT['roles'].items())}

All named colours: {named('color')}.

{lines(words['roles'], 'TODO: what each named colour is for')}

## Typography

Fonts in `front/fonts/`: {', '.join(faces) or 'none; the font of the system'}. Names: {named('fontFamily', 'fontWeight')}.

## Layout

Each part fills its tile in `approved/`: the pictures say how large its words and how tight its rows are. A screen of the app takes the parts as they are and puts them in an order.

## Shapes

In `front/components.css`, beside the part that has the shape. The comment at its top says what the look is made of.

## Components

{', '.join(looks.PARTS)}. The library (`ui/lib` of apcanario/toolkit) knows what each one does and has no look; `front/markup/<part>.html` and `front/components.css` are this product's own drawing. A new part gets a drawing of its own.

## Do's and Don'ts

Always:

{lines(words['rules'], 'TODO: two or three rules')}

Never:

{lines(words['never'], 'TODO: what this look never does')}
- A colour that is not a token.

## Change it

Change the files in `@../front/`, run `check.py build`, and have new pictures made in GitHub Actions. The pull request shows the old and the new picture.
"""


def files_of(front: Path) -> list[Path]:
    """The files of the look that is there. What is not in this list is a person's own."""
    css = (front / "components.css").read_text(encoding="utf-8") if (front / "components.css").exists() else ""
    named = [front / f for f in re.findall(r"url\([\"']?([^\"')]+)", css) if not f.startswith(("data:", "#", "/", ".."))]
    return [f for f in (*(front / n for n in ("components.css", "app.css", "front.js", "roles.json", "app.toml", "design/tokens.json", "design/tokens.css")),
                        *(front / "markup" / f"{p}.html" for p in looks.PARTS), *named) if f.is_file()]


def rename(front: Path, old: str, new: str) -> None:
    """The word before each font family of the look: "A/Inter" is "tern/Inter" in the product."""
    css = front / "components.css"
    families = set(re.findall(r"font-family:\s*[\"']%s/([^\"']+)" % re.escape(old), " ".join(looks.FACE.findall(css.read_text(encoding="utf-8")))))
    for file in (css, front / "design/tokens.json", *(front / "markup").glob("*.html")):
        text = file.read_text(encoding="utf-8")
        for family in families:
            text = re.sub(r"(?<![\w/.-])%s/%s(?![\w-])" % (re.escape(old), re.escape(family)), f"{new}/{family}", text)
        file.write_text(text, encoding="utf-8")


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("out", type=Path)
    ap.add_argument("letter", choices=["A", "B", "C"])
    ap.add_argument("--repo", type=Path, required=True)
    ap.add_argument("--name", help="the short name of the product; with none, the product of directions.toml in small letters")
    ap.add_argument("--force", action="store_true", help="replace the look that is there")
    args = ap.parse_args(argv)
    no = lambda text: print(f"lock: {text}", file=sys.stderr) or 1
    try:
        report = json.loads((args.out / "report.json").read_text(encoding="utf-8"))
    except (OSError, ValueError) as e:
        return no(f"{e}: run directions.py first")
    if not report.get("whole"):
        return no("this is a run with --only: run directions.py on all three first")
    if not report["directions"][args.letter]["ok"]:
        return no(f"{args.letter} failed a check, so it cannot be locked: {report['directions'][args.letter]['failures'][0]}")
    if not args.repo.is_dir():
        return no(f"{args.repo}: no such folder")
    name = args.name or re.sub(r"[^a-z0-9]+", "-", report["product"].lower()).strip("-") or "front"
    src, pictures, front, design = args.out / args.letter, args.out / "pictures" / args.letter, args.repo / "front", args.repo / "design"
    wanted = [f"parts-{w}-{m}.png" for w in looks.CONTRACT["pictures"] for m in looks.CONTRACT["modes"]]
    needs = [*(src / n for n in ("components.css", "design/tokens.json", "roles.json", "app.toml")), *(src / "markup" / f"{p}.html" for p in looks.PARTS), *(pictures / n for n in wanted)]
    if gone := [str(f) for f in needs if not f.is_file()]:
        return no(f"not there: {', '.join(gone)}: run directions.py again; nothing was changed")
    there = [*(["front/"] if front.is_dir() and files_of(front) else []), *(f"design/{n}" for n in DESIGN if (design / n).exists())]
    if there and not args.force:
        return no(f"{', '.join(there)} is there already; --force replaces it")
    for old in files_of(front) + [design / "approved" / n for n in wanted] + [design / n for n in DESIGN if (design / n).is_file()]:
        old.unlink(missing_ok=True)
    shutil.copytree(src, front, dirs_exist_ok=True)
    rename(front, args.letter, name)
    app = front / "app.toml"
    app.write_text(re.sub(r"(?m)^name\s*=.*$", lambda _: f"name = {json.dumps(name)}", app.read_text(encoding="utf-8"), count=1), encoding="utf-8")
    if bad := build(front):
        return no(bad[0])
    (design / "approved").mkdir(parents=True, exist_ok=True)
    for n in wanted:
        shutil.copy(pictures / n, design / "approved" / n)
    (design / "DESIGN.md").write_text(design_md(report, args.letter, front), encoding="utf-8")
    (design / "screens.config.mjs").write_text(CONFIG, encoding="utf-8")
    (design / "screens.spec.mjs").write_text(SPEC, encoding="utf-8")
    print(f"lock: {args.letter} ({report['directions'][args.letter]['name']}) is the look of {args.repo.resolve().name}: front/, {', '.join('design/' + n for n in DESIGN)}")
    print("lock: these pictures were not made in GitHub Actions. Run the workflow design-baselines once before you trust the comparison.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
