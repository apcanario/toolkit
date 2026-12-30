"""The reading parts (ui/lib/README.md): each of the looks has all of them, in its own tokens, and their page is the one that its sources give. What they do: tests/lib-learn.spec.ts."""
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
PLAN = UI.parent / "docs" / "plans" / "lib-learn"
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
LOOKS = [UI / "fronts" / n for n in ORDER["looks"]] + [UI / "concepts" / n for n in ORDER["concepts"]]
BASED = {f.stem for f in (UI / "lib" / "draw").glob("*.css")}
HAND = [look for look in LOOKS if not (look / "theme.css").is_file()]      # the others have a theme over the base, which draws all eight: ui/test_base.py looks at that
PARTS = ["drawer", "reader", "contents", "continue", "wide", "copy", "theme", "questions"]
bare = lambda text: re.sub(r"/\*.*?\*/", "", text, flags=re.S)


class Learn(unittest.TestCase):
    def test_the_page_is_current(self):
        done = subprocess.run([sys.executable, str(PLAN / "build.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stderr)

    def test_the_page_asks_for_nothing(self):
        page = (PLAN / "reading.html").read_text("utf-8")
        self.assertNotRegex(re.sub(r"http://www\\?.w3\\?.org/2000/svg|https://github\.com\S*", "", page), r"""(?:src|href)=["']?(?:https?:)?//|url\(["']?(?:https?:)?//|\bfetch\(|@import""")

    def test_each_look_and_the_starter_have_each_part(self):
        self.assertEqual((len(LOOKS) - len(HAND), {*PARTS} - BASED), (7, set()))
        for look in [*HAND, UI / "concepts" / "starter"]:
            for file in [*(look / "markup" / f"{n}.html" for n in PARTS), look / "reader.css"]:
                self.assertTrue(file.is_file(), file)

    def test_a_drawing_has_the_colours_of_its_look(self):
        """A literal colour would stay when the mode or the token changes. Black and white are a light or a shade."""
        for look in HAND:
            tokens = set(re.findall(r"(--[\w-]+):", (look / "design" / "tokens.css").read_text("utf-8") + (look / "components.css").read_text("utf-8")))
            css = bare((look / "reader.css").read_text("utf-8"))
            self.assertNotRegex(css, r":[^;{}]*#(?!(?:000|fff)\b)[0-9a-fA-F]{3,8}\b|rgba?\(", look)
            own = set(re.findall(r"(--[\w-]+):", css)) | {"--at"}
            # one with a second value, as in var(--more, 4px), is a number that a look can change
            self.assertEqual(sorted(set(re.findall(r"var\((--[\w-]+)\)", css)) - tokens - own), [], look)

    def test_a_look_says_the_mode_in_one_way(self):
        """`:host(:not(...))` would be true for each box round it when take.py puts the look into a page."""
        for look in HAND:
            self.assertNotIn(":host(:not", (look / "reader.css").read_text("utf-8"), look)

    def test_the_layout_is_of_the_library_and_has_no_colour(self):
        for name in ("drawer", "reader", "wide", "copy"):
            css = bare((UI / "lib" / f"{name}.css").read_text("utf-8"))
            self.assertNotRegex(css, r"(?:^|[\s;{])(?:color|background[\w-]*|border[\w-]*|box-shadow|font[\w-]*|transition|animation)\s*:", name)

    def test_the_contracts_have_each_element_of_the_bare_markup(self):
        for part in PARTS:
            said = ", ".join(json.loads((UI / "lib" / "parts" / f"{part}.json").read_text("utf-8"))["elements"]).split(", ")
            for el in set(re.findall(r'data-el="([\w-]+)"', (UI / "lib" / "parts" / f"{part}.html").read_text("utf-8"))):
                self.assertIn(el, said, part)

    def test_the_library_has_no_look_and_stores_nothing(self):
        for part in PARTS[:-1]:
            code = re.sub(r"^\s*//.*$|\s//.*$|/\*\*.*?\*/", "", (UI / "lib" / f"{part}.js").read_text("utf-8"), flags=re.M | re.S)
            for word in ("createElement", "className", "classList", "rgb", "Storage", "setInterval", "history."):
                self.assertNotIn(word, code, part)
        self.assertFalse((UI / "lib" / "questions.js").exists(), "a contract with no code, as card and row")

    def test_no_name_that_the_look_has_already(self):
        """An app can take all of a look: a class of reader.css that another part uses would draw over it. The first drawing had `r`, and ten parts of eightbit have that one."""
        for look in HAND:
            names, others = set(re.findall(r"\.([a-z][\w-]*)", bare((look / "reader.css").read_text("utf-8")))), set()
            for file in [*look.rglob("*.css"), *look.rglob("*.html")]:
                text = file.read_text("utf-8")
                if file.name != "reader.css" and not (file.suffix == ".html" and file.stem in PARTS):
                    others |= set(re.findall(r"\.([a-z][\w-]*)", bare(text))) if file.suffix == ".css" else {name for m in re.findall(r'class="([^"]*)"', text) for name in m.split()}
            self.assertEqual(names & others, set(), look.name)

    def test_no_has_that_looks_deep(self):
        """In a shadow root WebKit does not see a change of something deep in :has(): there a group stayed folded. Children only, or the whole page (html:has(...), which is no shadow root)."""
        files = [UI / "lib" / f"{p}.css" for p in ("drawer", "reader", "wide", "copy")] + [UI / "lib" / "draw" / f"{p}.css" for p in PARTS] + [look / "reader.css" for look in HAND]
        deep = lambda css: [m for m in re.findall(r"(?<!html):has\((?!>)[^)]*", bare(css))]
        self.assertTrue(deep('.group:has([aria-expanded="false"]) .body {}'), "the test finds one")
        for file in files:
            self.assertEqual(deep(file.read_text("utf-8")), [], file)


if __name__ == "__main__":
    unittest.main()
