"""The page of the two pads is the one that its sources give, and each look holds the files of both, with a place for each element that it must draw."""
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
PLAN = UI.parent / "docs" / "plans" / "i3"
LIB = UI / "lib" / "instruments"
MUST = {"touch-pad": ["touch-pad", "surface", "x", "y", "finger", "x-label", "y-label", "x-value", "y-value"], "harmony-pad": ["touch-pad", "surface", "x", "y", "finger", "lane", "name", "now", "next"]}


class Pads(unittest.TestCase):
    def test_the_page_is_current(self):
        done = subprocess.run([sys.executable, str(PLAN / "build.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stderr)

    def test_each_look_has_its_files_and_the_places_of_the_part(self):
        for part, places in MUST.items():
            looks = sorted(p.parent for p in UI.glob(f"*/*/instruments/{part}.css"))
            self.assertEqual([p.parent.name for p in looks], ["scifi", "grv", "ram", "rdr"], part)
            for look in looks:
                markup = (look / f"{part}.html").read_text("utf-8")
                for name in places:
                    self.assertIn(f'data-el="{name}"', markup, look)
                self.assertIn("export const look", (look / f"{part}.js").read_text("utf-8"))

    def test_the_contract_has_each_element_of_the_bare_markup(self):
        said = " ".join(json.loads((LIB / "touch-pad.json").read_text("utf-8"))["elements"])
        for part in MUST:
            for name in set(re.findall(r'data-el="([\w-]+)"', (LIB / f"{part}.html").read_text("utf-8"))):
                self.assertIn(name, said, part)

    def test_the_library_has_no_look_and_no_sound(self):
        code = re.sub(r"^\s*//.*$|\s//.*$", "", (LIB / "touch-pad.js").read_text("utf-8"), flags=re.M)
        for word in ("Audio", "createElement", "className", "classList", "#", "rgb", "color"):
            self.assertNotIn(word, code)

    def test_the_page_says_what_it_may(self):
        text = (PLAN / "pads.html").read_text("utf-8")
        body = text[text.index("<body>"):text.index("<script>")]
        self.assertIn("<h3>Playground systems</h3>", body)
        for word in ("invented", "missing", "not yet", ">new"):
            self.assertNotIn(word, body.lower())
        pictures = list(PLAN.glob("*.jpg"))
        self.assertLessEqual(len(pictures), 8)
        for picture in pictures:
            self.assertLess(picture.stat().st_size, 300_000, picture.name)


if __name__ == "__main__":
    unittest.main()
