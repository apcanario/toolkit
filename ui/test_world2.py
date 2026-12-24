"""The page of the second world is the one that its sources give; each look holds the files of the swap, the picked card and the filter rail, with a place for each element, the lines of its model and the same colours for the groups as on its ball."""
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
PLAN = UI.parent / "docs" / "plans" / "i8"
LIB = UI / "lib" / "instruments"
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
OWN = ("rcl", "rlx")  # no public repo with a drawing of its own to name: the parts of the look are the model
PARTS = ("sphere-swap", "picked-card", "filter-rail")
HUES = re.compile(r"""((?::host\(\[data-mode="\w+"\]\) )?)\.(sp|pk|fr) \{([^}]*)\}""")


def hues(css: str) -> dict:
    """The colours of the groups (--r1 to --r6) for each mode that the CSS names."""
    found = {}
    for mode, _, body in HUES.findall(css):
        for name, value in re.findall(r"(--r[1-6]): ([^;]+);", body):
            found[(mode.strip(), name)] = value
    return found


class World2(unittest.TestCase):
    def test_the_page_is_current(self):
        done = subprocess.run([sys.executable, str(PLAN / "build.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stderr)

    def test_each_look_has_its_files_the_places_of_the_part_and_its_model(self):
        for part in PARTS:
            looks = sorted(p.parent for p in UI.glob(f"*/*/instruments/{part}.css"))
            self.assertEqual([p.parent.name for p in looks], sorted(ORDER["concepts"]) + sorted(ORDER["looks"]), part)
            for look in looks:
                markup, text = (look / f"{part}.html").read_text("utf-8"), (look / f"{part}.css").read_text("utf-8")
                # what is in a sphere is drawn by sphere.html of the look
                bare = re.sub(r'(?s)<div data-part="sphere".*?</div>\n</div>', '<div data-el="sphere"></div>', (LIB / f"{part}.html").read_text("utf-8"))
                for name in re.findall(r'data-el="([\w-]+)"', bare):
                    if name not in ("title", "note", "stage", "ball", "grip", "names", "mark", "list", "groups") or part == "filter-rail":
                        self.assertIn(f'data-el="{name}"', markup, f"{look} {part}")
                for name in ("tag", "action"):
                    self.assertEqual(markup.count(f'data-el="{name}"'), bare.count(f'data-el="{name}"'), f"{look} {part} {name}")
                css = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
                # the places and the sizes of the parts are of the library
                self.assertNotRegex(css, r"--swap-\w+:|--sphere-\w+:|(?<![-\w])(?:z-index|position: fixed)", f"{look} {part}")
                self.assertNotRegex(css, r"url\(", look)
                first = re.match(r"(?s)/\*.*?\*/", text)[0]
                self.assertRegex(first, r"github\.com/apcanario/[\w-]+ at [0-9a-f]{7}[\s\S]*:\d+" if look.parent.name in ORDER["looks"] and look.parent.name not in OWN else r"components\.css", look)

    def test_a_group_has_one_colour_on_the_ball_the_card_and_the_rail(self):
        for look in sorted(p.parent for p in UI.glob("*/*/instruments/sphere-swap.css")):
            ball = hues((look / "sphere.css").read_text("utf-8"))
            for part in ("picked-card", "filter-rail"):
                self.assertEqual(hues((look / f"{part}.css").read_text("utf-8")), ball, f"{look} {part}")

    def test_the_contracts_have_each_element_of_the_bare_markup(self):
        for part in PARTS:
            said = json.loads((LIB / f"{part}.json").read_text("utf-8"))["elements"] | json.loads((LIB / "sphere.json").read_text("utf-8"))["elements"]
            for name in set(re.findall(r'data-el="([\w-]+)"', (LIB / f"{part}.html").read_text("utf-8"))):
                self.assertIn(name, said, part)

    def test_the_library_has_no_look_no_sound_and_no_chance(self):
        for part in PARTS:
            code = re.sub(r"^\s*//.*$|\s//.*$|/\*.*?\*/", "", (LIB / f"{part}.js").read_text("utf-8"), flags=re.M | re.S)
            for word in ("Audio", "className", "classList", "'#", "rgb(", "setInterval", "Math.random", "fetch(", "localStorage", "history."):
                self.assertNotIn(word, code, part)

    def test_the_page_says_what_it_may_and_asks_for_nothing(self):
        page = (PLAN / "world2.html").read_text("utf-8")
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
