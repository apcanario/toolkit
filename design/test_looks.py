"""The front check of the looks that the job `front` leaves out: every part, state, mode and rule of ui/front-check.mjs. They are cut in three shares (APART in that file); this is the share `design`.

It stands here for the time: no job has room for all looks (docs/plans/tk-64/README.md). Python runs it alone.
"""
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class Looks(unittest.TestCase):
    def test_no_look_has_a_fault_that_is_not_known(self):
        run = subprocess.run(["node", "ui/front-check.mjs", "--apart", "--share", "design", "--known", "ui/front-known.json"], cwd=ROOT, timeout=1500)  # it writes into the log itself, so a run that hangs is seen there
        self.assertEqual(run.returncode, 0, "the lines above say which part of which look, and why")


if __name__ == "__main__":
    unittest.main()
