"""The faults that are planted for ui/front-check.mjs, one run of the check for each: ui/tests/planted.spec.ts. Its tests are cut in six parts; these are the parts 3, 5 and 6 of 6.

They stand in four jobs for the time, divided by their seconds: no job has room for all of them (docs/plans/tk-64/README.md).
"""
import subprocess
import unittest
from pathlib import Path


class Planted(unittest.TestCase):
    def test_each_planted_fault_is_found(self):
        for part in (3, 5, 6):
            run = subprocess.run(["npx", "playwright", "test", "-c", "planted.config.ts", f"--shard={part}/6"], cwd=Path(__file__).resolve().parent.parent / "ui", timeout=1500)  # it writes into the log itself, so a run that hangs is seen there
            self.assertEqual(run.returncode, 0, "the lines above say which fault was not found")


if __name__ == "__main__":
    unittest.main()
