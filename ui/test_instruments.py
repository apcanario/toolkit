"""The page of the handpan is the one that its sources give, and each look of it holds the files of an instrument."""
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
PLAN = UI.parent / "docs" / "plans" / "i1"
LOOKS = sorted(p.parent for p in UI.glob("*/*/instruments/handpan.css"))


class Instruments(unittest.TestCase):
    def test_the_page_is_current(self):
        done = subprocess.run([sys.executable, str(PLAN / "build.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stderr)

    def test_each_look_has_its_files_and_the_places_of_the_part(self):
        self.assertEqual([p.parent.name for p in LOOKS], ["minimal", "esc", "grv", "rstr"])
        for look in LOOKS:
            markup = (look / "handpan.html").read_text("utf-8")
            for place in json.loads((UI / "lib/instruments/handpan.json").read_text("utf-8"))["elements"]:
                for name in place.split(", "):
                    self.assertIn(f'data-el="{name}"', markup, look)
            self.assertIn("export const look", (look / "handpan.js").read_text("utf-8"))

    def test_the_library_has_no_look_and_no_sound(self):
        code = re.sub(r"^\s*//.*$|\s//.*$", "", (UI / "lib/instruments/handpan.js").read_text("utf-8"), flags=re.M)
        for word in ("Audio", "createElement", "className", "classList", "#", "rgb", "color"):
            self.assertNotIn(word, code)


if __name__ == "__main__":
    unittest.main()
