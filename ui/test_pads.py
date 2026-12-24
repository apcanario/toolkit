"""The page of the two pads is the one that its sources give, and each look holds the files of both, with a place for each element that it must draw."""
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
PLANS = UI.parent / "docs" / "plans"
PLAN = PLANS / "i4"
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
LIB = UI / "lib" / "instruments"
MUST = {"touch-pad": ["touch-pad", "surface", "x", "y", "finger", "x-label", "y-label", "x-value", "y-value"], "harmony-pad": ["touch-pad", "surface", "x", "y", "finger", "lane", "name", "now", "next"]}


class Pads(unittest.TestCase):
    def test_the_page_is_current(self):
        for plan in ("i3", "i4"):
            done = subprocess.run([sys.executable, str(PLANS / plan / "build.py"), "--check"], capture_output=True, text=True)
            self.assertEqual(done.returncode, 0, done.stderr)

    def test_each_look_has_its_files_and_the_places_of_the_part(self):
        for part, places in MUST.items():
            looks = sorted(p.parent for p in UI.glob(f"*/*/instruments/{part}.css"))
            self.assertEqual([p.parent.name for p in looks], sorted(ORDER["concepts"] + ORDER["starters"]) + sorted(ORDER["looks"]), part)
            for look in looks:
                markup = (look / f"{part}.html").read_text("utf-8")
                for name in places:
                    self.assertIn(f'data-el="{name}"', markup, look)
                self.assertIn("export const look", (look / f"{part}.js").read_text("utf-8"))
                css = re.sub(r"/\*.*?\*/|\bmask: [^;]*;", "", (look / f"{part}.css").read_text("utf-8"), flags=re.S)
                # (the black of a mask is no colour) a colour is of the tokens of the look, and what fetches something is a file of the repo that the build must know
                self.assertNotRegex(css, r":[^;{}]*#[0-9a-fA-F]{3,8}\b|url\(", look)
                first = re.match(r"(?s)/\*.*?\*/", (look / f"{part}.css").read_text("utf-8"))
                self.assertTrue(first and re.search(r"github\.com/apcanario|components\.css", first[0]), f"{look}: the first comment does not name the model")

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
        for word in ("invented", "missing", "not yet", ">new", "no app"):
            self.assertNotIn(word, body.lower())
        pictures = list(PLAN.glob("*.jpg"))
        self.assertLessEqual(len(pictures), 12)
        for picture in pictures:
            self.assertLess(picture.stat().st_size, 300_000, picture.name)


if __name__ == "__main__":
    unittest.main()
