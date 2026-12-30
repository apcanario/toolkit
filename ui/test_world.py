"""The page of the world is the one that its sources give; each look holds the files of the data sphere and of the timeline thread, with a place for each element and the lines of its model. The guides: guide-check.test.mjs and tests/lib-guides.spec.ts."""
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
sys.path.insert(0, str(UI))
import drawn  # noqa: E402

PLAN = UI.parent / "docs" / "plans" / "i7"
LIB = UI / "lib" / "instruments"
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
OWN = ("rcl", "rlx")  # no public repo with a drawing of its own to name: the parts of the look are the model
PARTS = ("sphere", "thread")


class World(unittest.TestCase):
    def test_the_page_is_current(self):
        done = subprocess.run([sys.executable, str(PLAN / "build.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stderr)

    def test_each_look_has_its_files_the_places_of_the_part_and_its_model(self):
        for part in PARTS:
            looks = drawn.looks(part, [part])
            self.assertEqual(sorted(look.parent.name for look, *_ in looks), sorted(ORDER["concepts"] + ORDER["looks"]), part)
            for look, files, css, first in looks:
                markup = files[part]
                for name in set(re.findall(r'data-el="([\w-]+)"', (LIB / f"{part}.html").read_text("utf-8"))):
                    self.assertIn(f'data-el="{name}"', markup, f"{look} {part}")
                # the places and the sizes of what a finger holds are of the part. A theme over the base may draw the ground of the ball in ::before and ::after of its stage (AR-29); held() in the next line still finds a size or a place of the stage itself
                self.assertNotRegex(css, r"--sphere-\w+:|--thread-\w+:" + ("" if (look.parent / "theme.css").exists() and part == "thread" else r'|data-el="(?:%sgrip|list|years)"' % ("" if (look.parent / "theme.css").exists() else "stage|")), look)
                self.assertEqual([r for name in ("stage", "grip", "list", "years") for r in drawn.held(css, name)], [], look)
                self.assertNotRegex(css, r"url\(", look)
                self.assertRegex(first, r"github\.com/apcanario/[\w-]+ at [0-9a-f]{7}[\s\S]*:\d+" if look.parent.name in ORDER["looks"] and look.parent.name not in OWN else r"components\.css", look)
        for look in UI.glob("*/*/instruments/sphere.js"):
            self.assertIn("export const look", look.read_text("utf-8"), look)
            self.assertNotRegex(look.read_text("utf-8"), r"^import|Math\.random", look)

    def test_the_contracts_have_each_element_of_the_bare_markup(self):
        for part in PARTS:
            said = json.loads((LIB / f"{part}.json").read_text("utf-8"))["elements"]
            for name in set(re.findall(r'data-el="([\w-]+)"', (LIB / f"{part}.html").read_text("utf-8"))):
                self.assertIn(name, said, part)

    def test_the_library_has_no_look_no_sound_and_no_chance(self):
        for part in PARTS:
            code = re.sub(r"^\s*//.*$|\s//.*$|/\*.*?\*/", "", (LIB / f"{part}.js").read_text("utf-8"), flags=re.M | re.S)
            for word in ("Audio", "className", "classList", "'#", "rgb(", "setInterval", "Math.random", "fetch("):
                self.assertNotIn(word, code, part)

    def test_the_page_says_what_it_may_and_asks_for_nothing(self):
        page = (PLAN / "world.html").read_text("utf-8")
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
