"""The page of the reading parts is the one that its sources give; each look draws the trail reader, find-all, the cited answer, the line in place and the work steps in one file, with a place for each element and the lines of its model. The guides: guide-check.test.mjs and tests/lib-guides.spec.ts."""
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
PLAN = UI.parent / "docs" / "plans" / "i11"
LIB = UI / "lib" / "instruments"
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
OWN = ("rcl", "rlx")  # no public repo with a drawing of its own to name: the parts of the look are the model
PARTS = ("trail-reader", "find-all", "cited-answer", "line-in-place", "work-steps")
els = lambda text: set(re.findall(r'data-el="([\w-]+)"', text))


def code(name: str) -> str:
    return re.sub(r"^\s*//.*$|\s//.*$|/\*.*?\*/", "", (LIB / name).read_text("utf-8"), flags=re.M | re.S)


class Reading(unittest.TestCase):
    def test_the_page_is_current(self):
        done = subprocess.run([sys.executable, str(PLAN / "build.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stderr)

    def test_each_look_has_its_files_the_places_of_the_parts_and_its_model(self):
        looks = sorted(p.parent for p in UI.glob("*/*/instruments/reading.css"))
        self.assertEqual([p.parent.name for p in looks], sorted(ORDER["concepts"]) + sorted(ORDER["looks"]))
        for look in looks:
            for part in PARTS:
                self.assertEqual(els((look / f"{part}.html").read_text("utf-8")), els((LIB / f"{part}.html").read_text("utf-8")), f"{look} {part}")
            text = (look / "reading.css").read_text("utf-8")
            css = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
            # the places are of the parts, and the colours are those of the tokens
            self.assertNotRegex(css, r"--(?:reader-high|reader-wide|find-in|mark-ink|answer-in|line-side|steps-in|steps-side|place-room)\s*:|url\(|#[0-9a-fA-F]{3,8}\b(?<!#000)", look)
            first = re.match(r"(?s)/\*.*?\*/", text)[0]
            self.assertRegex(first, r"github\.com/apcanario/[\w-]+ at [0-9a-f]{7}[\s\S]*:\d+" if look.parent.name in ORDER["looks"] and look.parent.name not in OWN else r"components\.css", look)

    def test_the_contracts_have_each_element_that_the_part_has_or_writes(self):
        for part in PARTS:
            said = json.loads((LIB / f"{part}.json").read_text("utf-8"))["elements"]
            written = set(re.findall(r"\bel: '([\w-]+)'", code(f"{part}.js")))
            for name in els((LIB / f"{part}.html").read_text("utf-8")) | written:
                self.assertIn(name, said, part)

    def test_the_library_has_no_look_no_markup_from_data_and_no_chance(self):
        for name in ("make", *PARTS):
            for word in ("innerHTML", "insertAdjacent", "className", "classList", "'#", "rgb(", "setInterval", "Math.random", "fetch("):
                self.assertNotIn(word, code(f"{name}.js").replace("split('#')", ""), name)

    def test_the_page_says_what_it_may_and_asks_for_nothing(self):
        page = (PLAN / "library.html").read_text("utf-8")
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
