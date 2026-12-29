"""The front check of the looks that the job `front` leaves out: every part, state, mode and rule of ui/front-check.mjs, and each look beside each other one.

It stands here for the time: this job had room, and the jobs `board`, which had it before, did not (docs/plans/tk-53/README.md). Python runs it alone, before the tests of Node that measure in a browser.
"""
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class Looks(unittest.TestCase):
    def test_no_look_has_a_fault_that_is_not_known(self):
        run = subprocess.run(["node", "ui/front-check.mjs", "--apart", "--known", "ui/front-known.json"], cwd=ROOT, capture_output=True, text=True, timeout=1500)
        print(run.stderr + run.stdout)
        self.assertEqual(run.returncode, 0, "the lines above say which part of which look, and why")


if __name__ == "__main__":
    unittest.main()
