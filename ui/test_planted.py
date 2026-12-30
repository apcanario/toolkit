"""The faults that are planted for ui/front-check.mjs, one run of the check for each: ui/tests/planted.spec.ts.

It stands here for the time: this job has room, and the jobs `ui`, `board` and `design` have none for what each new component brings (docs/plans/tk-57/README.md).
"""
import subprocess
import unittest
from pathlib import Path


class Planted(unittest.TestCase):
    def test_each_planted_fault_is_found(self):
        run = subprocess.run(["npx", "playwright", "test", "-c", "planted.config.ts"], cwd=Path(__file__).resolve().parent, timeout=1500)  # it writes into the log itself, so a run that hangs is seen there
        self.assertEqual(run.returncode, 0, "the lines above say which fault was not found")


if __name__ == "__main__":
    unittest.main()
