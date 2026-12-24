"""The page of the dials is the one that its sources give, and each look holds the files of the dial, the number, the fader and the meter, with a place for each element."""
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
PLAN = UI.parent / "docs" / "plans" / "i5"
LIB = UI / "lib" / "instruments"
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
PARTS = ("dial", "number-drag", "fader")


class Dials(unittest.TestCase):
    def test_the_page_is_current(self):
        done = subprocess.run([sys.executable, str(PLAN / "build.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stderr)

    def test_each_look_has_its_files_and_the_places_of_the_part(self):
        looks = sorted(p.parent for p in UI.glob("*/*/instruments/dial.css"))
        self.assertEqual([p.parent.name for p in looks], sorted(ORDER["concepts"] + ORDER["starters"]) + sorted(ORDER["looks"]))
        for look in looks:
            for part in PARTS:
                markup = (look / f"{part}.html").read_text("utf-8")
                for name in set(re.findall(r'data-el="([\w-]+)"', (LIB / f"{part}.html").read_text("utf-8"))):
                    self.assertIn(f'data-el="{name}"', markup, f"{look} {part}")
                self.assertRegex(markup, {"dial": "data-turn|data-point", "number-drag": "data-mark", "fader": "data-thumb"}[part], look)
            # the colours of a look are those of its tokens
            css = re.sub(r"/\*.*?\*/", "", (look / "dial.css").read_text("utf-8"), flags=re.S)
            self.assertNotRegex(css, r"#[0-9a-fA-F]{3,8}\b(?![^{]*\{)(?<!#000)", look)
            # the places and the sizes of what a finger holds are of the part
            self.assertNotRegex(css, r'\[data-el="surface"\]|--size:|--inset:|--at:', look)

    def test_the_contracts_have_each_element_of_the_bare_markup(self):
        said = " ".join(k for part in ("dial", "meter") for k in json.loads((LIB / f"{part}.json").read_text("utf-8"))["elements"])
        for part in (*PARTS, "meter"):
            for name in set(re.findall(r'data-el="([\w-]+)"', (LIB / f"{part}.html").read_text("utf-8"))):
                self.assertIn(name, said, part)

    def test_the_library_has_no_look_and_no_sound(self):
        for part in ("dial", "meter"):
            code = re.sub(r"^\s*//.*$|\s//.*$", "", (LIB / f"{part}.js").read_text("utf-8"), flags=re.M)
            for word in ("Audio", "createElement", "className", "classList", "#", "rgb", "color"):
                self.assertNotIn(word, code)

    def test_the_page_says_what_it_may_and_asks_for_nothing(self):
        page = (PLAN / "dials.html").read_text("utf-8")
        body = re.sub(r"<(style|script)\b.*?</\1>", "", page[page.index("<body>"):], flags=re.S)
        words = re.sub(r"<[^>]*>", " ", body) + " ".join(re.findall(r'(?:aria-label|title)="([^"]*)"', body))
        self.assertIn("Playground systems", words)
        self.assertNotRegex(words, r"(?i)invented|missing|not yet|is new|no app")
        self.assertNotRegex(re.sub(r"http://www\.w3\.org/2000/svg|https://github\.com\S*", "", page), r"""(?:src|href)=["']?(?:https?:)?//|url\(["']?(?:https?:)?//|\bfetch\(""")
        pictures = list(PLAN.glob("*.jpg"))
        self.assertLessEqual(len(pictures), 12)
        for picture in pictures:
            self.assertLess(picture.stat().st_size, 300_000, picture.name)


if __name__ == "__main__":
    unittest.main()
