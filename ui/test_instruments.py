"""The pages of the handpan are the ones that its sources give, and each look of it holds the files of an instrument."""
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
PLANS = UI.parent / "docs" / "plans"
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
LOOKS = sorted(p.parent for p in UI.glob("*/*/instruments/handpan.css"))


class Instruments(unittest.TestCase):
    def test_the_page_is_current(self):
        for plan in ("i1", "i2"):
            done = subprocess.run([sys.executable, str(PLANS / plan / "build.py"), "--check"], capture_output=True, text=True)
            self.assertEqual(done.returncode, 0, done.stderr)

    def test_the_page_says_no_word_that_it_must_not_say_and_asks_for_nothing(self):
        page = (PLANS / "i2" / "handpans.html").read_text("utf-8")
        body = re.sub(r"<(style|script)\b.*?</\1>", "", page[page.index("<body>"):], flags=re.S)
        words = re.sub(r"<[^>]*>", " ", body) + " ".join(re.findall(r'(?:aria-label|title)="([^"]*)"', body))
        self.assertNotRegex(words, r"(?i)invented|missing|is new|no app")
        self.assertIn("Playground systems", words)
        self.assertNotRegex(re.sub(r"http://www\.w3\.org/2000/svg|https://github\.com\S*", "", page), r"""(?:src|href)=["']?(?:https?:)?//|url\(["']?(?:https?:)?//|\bfetch\(""")

    def test_each_look_has_its_files_and_the_places_of_the_part(self):
        self.assertEqual([p.parent.name for p in LOOKS], sorted(ORDER["concepts"] + ORDER["starters"]) + sorted(ORDER["looks"]))
        for look in LOOKS:
            markup = (look / "handpan.html").read_text("utf-8")
            for place in json.loads((UI / "lib/instruments/handpan.json").read_text("utf-8"))["elements"]:
                for name in place.split(", "):
                    self.assertIn(f'data-el="{name}"', markup, look)
            self.assertIn("export const look", (look / "handpan.js").read_text("utf-8"))
            # what the look has of its own is a colour of its tokens: no other look may give it one
            css = re.sub(r"/\*.*?\*/|url\([^)]*\)", "", (look / "handpan.css").read_text("utf-8"), flags=re.S)
            if look.parent.name not in ("esc",):  # its four literals are those of the app, and its first comment says so
                self.assertNotRegex(css, r"#[0-9a-fA-F]{3,8}\b(?![^{]*\{)", look)

    def test_the_library_has_no_look_and_no_sound(self):
        code = re.sub(r"^\s*//.*$|\s//.*$", "", (UI / "lib/instruments/handpan.js").read_text("utf-8"), flags=re.M)
        for word in ("Audio", "createElement", "className", "classList", "#", "rgb", "color"):
            self.assertNotIn(word, code)


if __name__ == "__main__":
    unittest.main()
