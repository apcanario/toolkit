"""The page of the steps is the one that its sources give, and each look holds the files of the step grid and of the queued switch, with a place for each element and the lines of its model."""
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
sys.path.insert(0, str(UI))
import drawn  # noqa: E402

PLAN = UI.parent / "docs" / "plans" / "i6"
LIB = UI / "lib" / "instruments"
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
OWN = ("rcl", "rlx")  # no public repo with a drawing of its own to name: the parts of the look are the model
PARTS = {"step-grid": "sg-step", "queued-switch": "qs-lamp"}


class Steps(unittest.TestCase):
    def test_the_page_is_current(self):
        done = subprocess.run([sys.executable, str(PLAN / "build.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stderr)

    def test_each_look_has_its_files_the_places_of_the_part_and_its_model(self):
        for part in PARTS:
            looks = drawn.looks(part, [part])
            self.assertEqual(sorted(look.parent.name for look, *_ in looks), sorted(ORDER["concepts"] + ORDER["starters"] + ORDER["looks"]), part)
            for look, files, css, first in looks:
                markup = files[part]
                for name in set(re.findall(r'data-el="([\w-]+)"', (LIB / f"{part}.html").read_text("utf-8"))):
                    self.assertIn(f'data-el="{name}"', markup, f"{look} {part}")
                based = (look.parent / "theme.css").exists()
                if based:       # the base knows no class: it asks for the element that PARTS stands for
                    self.assertRegex(css, {"step-grid": r'\[data-el="step"\]::before', "queued-switch": r"\[data-lamp\]::before"}[part], look)
                elif look.parent.name not in ORDER["starters"]:  # a starter has plain names of its own
                    self.assertIn(PARTS[part], markup, look)
                # the colours of a look are those of its tokens, but for the black and the white of a light or a shade
                self.assertNotRegex(css, r":[^;{}]*#[0-9a-fA-F]{3,8}\b(?<!#000)|url\(", look)
                # the places and the sizes of what a finger holds are of the part
                self.assertNotRegex(css, r"--step-\w+:|--item-\w+:" + ("" if based else r'|data-el="(?:step|switch|row|channel)"'), look)
                self.assertEqual([r for name in ("step", "switch", "row", "channel") for r in drawn.held(css, name)], [], look)
                # what the drawing is made of: a file with a line of the app, or a part of this look by its name
                self.assertRegex(first, r"github\.com/apcanario/[\w-]+ at [0-9a-f]{7}[\s\S]*:\d+" if look.parent.name in ORDER["looks"] and look.parent.name not in OWN else r"components\.css", look)

    def test_the_lines_of_the_models_that_are_here_are_there(self):
        """Each line that a first comment names in this look's own components.css is a line of that file."""
        for part in PARTS:
            for look in UI.glob(f"*/*/instruments/{part}.css"):
                lines = len((look.parents[1] / "components.css").read_text("utf-8").splitlines())
                for a, b in re.findall(r"components\.css:(\d+)(?:-(\d+))?", re.match(r"(?s)/\*.*?\*/", look.read_text("utf-8"))[0]):
                    self.assertLessEqual(int(b or a), lines, look)

    def test_the_contracts_have_each_element_of_the_bare_markup(self):
        for part in PARTS:
            said = " ".join(json.loads((LIB / f"{part}.json").read_text("utf-8"))["elements"])
            for name in set(re.findall(r'data-el="([\w-]+)"', (LIB / f"{part}.html").read_text("utf-8"))):
                self.assertIn(name, said, part)

    def test_the_library_has_no_look_no_sound_and_no_clock(self):
        for part in PARTS:
            code = re.sub(r"^\s*//.*$|\s//.*$", "", (LIB / f"{part}.js").read_text("utf-8"), flags=re.M)
            for word in ("Audio", "createElement", "className", "classList", "#", "rgb", "color", "setInterval", "requestAnimationFrame"):
                self.assertNotIn(word, code)

    def test_the_page_says_what_it_may_and_asks_for_nothing(self):
        page = (PLAN / "steps.html").read_text("utf-8")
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
