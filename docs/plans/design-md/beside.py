#!/usr/bin/env python3
"""Is each value under `components` of the 15 DESIGN.md files what Chromium computes for that element, at rest and chosen? Run it from anywhere:

    python3 docs/plans/design-md/beside.py       some seconds; exit 1 when one differs
"""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[2] / "design/md"))
import make  # noqa: E402

jobs = []
for front in make.fronts():
    look = make.Look(front)
    drawn = look.components()
    for part in make.looks.PARTS:
        contract = json.loads((make.UI / "lib/parts" / f"{part}.json").read_text("utf-8"))
        jobs.append({"look": front.name, "dir": str(front), "part": part, "mode": look.base.set, "chosen": make.styles.chosen(contract),
                     "want": {k: v for k, v in drawn.items() if k == part or k.startswith(part + "-")},
                     "tokens": {"colors": look.colours[look.base.set], "spacing": look.spaces, "rounded": look.radii, "typography": look.sizes}})
sys.exit(subprocess.run(["node", str(HERE / "beside.mjs")], input=json.dumps(jobs), text=True).returncode)
