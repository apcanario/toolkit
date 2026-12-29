#!/usr/bin/env python3
"""What one component more costs the tests of the documentation: a copy of ui/ as it is, and one with 80 components more, each built one time and checked five times.

    python3 docs/plans/tk-54/growth.py        about a minute

A check again is what a planted fault costs, the fastest of four: 52 of them were in ui/test_docs.py when this was written, with 9 builds and 7 first checks. Seconds of one processor, on a machine that does nothing else.
"""
import sys
import tempfile
import time
from pathlib import Path

UI = Path(__file__).resolve().parents[3] / "ui"
sys.path.insert(0, str(UI))
import side_by_side  # noqa: E402
import test_docs  # noqa: E402

MORE, FAULTS = 80, 52  # the planted faults of this row's day
BUILDS, FIRST = len(test_docs.COPIES) + 2, len(test_docs.COPIES)  # and the site itself, two times


def costs(more: int) -> list:
    with tempfile.TemporaryDirectory() as tmp:
        ui = test_docs.copy_of(Path(tmp) / "ui")
        for n in range(more):
            for f in (ui / "lib" / "parts").glob("fit.*"):
                f.with_name(f.name.replace("fit", f"more-{n}", 1)).write_text(f.read_text("utf-8").replace('"fit"', f'"more-{n}"').replace("fit.", f"more-{n}."), "utf-8")
            (ui / "lib" / f"more-{n}.js").write_text((ui / "lib" / "fit.js").read_text("utf-8"), "utf-8")
        def seconds(work) -> float:
            at = time.process_time()
            work()
            return time.process_time() - at
        check = lambda: test_docs.check.faults(Path(tmp) / "site", ui)
        return [seconds(lambda: test_docs.build.write_site(ui, Path(tmp) / "site")), seconds(check), min(seconds(check) for _ in range(4))]


if __name__ == "__main__":
    now, then = side_by_side.done([lambda: costs(0), lambda: costs(MORE)], at_once=1)
    for name, a, b in zip(("a build", "a first check", "a check again"), now, then):
        print(f"{name}: {a:.2f} s now, {b:.2f} s with {MORE} components more")
    each = [(b - a) / MORE for a, b in zip(now, then)]
    print(f"each component more: {each[0] * BUILDS + each[1] * FIRST + each[2] * FAULTS:.2f} s of one processor in all of test_docs.py")
