"""The page of the handbook parts is the one that its sources give; each look draws the task cards, the role rows, the full filter and the ladder in one file, with a place for each element and the lines of its model. The guides: guide-check.test.mjs and tests/lib-guides.spec.ts."""
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
PLAN = UI.parent / "docs" / "plans" / "i9"
LIB = UI / "lib" / "instruments"
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
OWN = ("rcl", "rlx")  # no public repo with a drawing of its own to name: the parts of the look are the model
PARTS = ("task-cards", "role-rows", "facets", "ladder")


def code(name: str) -> str:
    return re.sub(r"^\s*//.*$|\s//.*$|/\*.*?\*/", "", (LIB / name).read_text("utf-8"), flags=re.M | re.S)


class Tasks(unittest.TestCase):
    def test_the_page_is_current(self):
        done = subprocess.run([sys.executable, str(PLAN / "build.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stderr)

    def test_each_look_has_its_files_the_places_of_the_parts_and_its_model(self):
        looks = sorted(p.parent for p in UI.glob("*/*/instruments/tasks.css"))
        self.assertEqual([p.parent.name for p in looks], sorted(ORDER["concepts"]) + sorted(ORDER["looks"]))
        for look in looks:
            for part in PARTS:
                markup = (look / f"{part}.html").read_text("utf-8")
                for name in set(re.findall(r'data-el="([\w-]+)"', (LIB / f"{part}.html").read_text("utf-8"))):
                    self.assertIn(f'data-el="{name}"', markup, f"{look} {part}")
            text = (look / "tasks.css").read_text("utf-8")
            css = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
            # the places are of the parts, and the colours are those of the tokens
            self.assertNotRegex(css, r"--(?:card-in|cards-wide|facets-side|rung-line|place-room)\s*:|url\(|#[0-9a-fA-F]{3,8}\b(?<!#000)", look)
            first = re.match(r"(?s)/\*.*?\*/", text)[0]
            self.assertRegex(first, r"github\.com/apcanario/[\w-]+ at [0-9a-f]{7}[\s\S]*:\d+" if look.parent.name in ORDER["looks"] and look.parent.name not in OWN else r"components\.css", look)

    def test_the_contracts_have_each_element_of_the_bare_markup(self):
        for part in PARTS:
            said = json.loads((LIB / f"{part}.json").read_text("utf-8"))["elements"]
            for name in set(re.findall(r'data-el="([\w-]+)"', (LIB / f"{part}.html").read_text("utf-8"))):
                self.assertIn(name, said, part)

    def test_the_library_has_no_look_no_markup_from_data_and_no_chance(self):
        for name in ("place", *PARTS):
            for word in ("innerHTML", "insertAdjacent", "className", "classList", "'#", "rgb(", "setInterval", "Math.random", "fetch("):
                self.assertNotIn(word, code(f"{name}.js").replace("`#${", ""), name)

    def test_the_page_says_what_it_may_and_asks_for_nothing(self):
        page = (PLAN / "handbook.html").read_text("utf-8")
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
