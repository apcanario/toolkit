"""The parts beside the switchboard (ui/lib/README.md): each of the looks has all of them, in its own tokens, and their page is the one that its sources give. What they do: tests/lib-beside.spec.ts."""
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
PLANS = UI.parent / "docs" / "plans"
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
LOOKS = [UI / "fronts" / n for n in ORDER["looks"]] + [UI / "concepts" / n for n in ORDER["concepts"]]
MARKUP = ["slider-ticks", "tick-row", "grouped-list", "edit-list", "long-press", "fit", "tiles", "gallery", "hidden-controls"]
PLAYED = {"bands": "bands", "breath-ring": "breath-ring", "halo": "breath-ring", "scenes": "scenes"}  # the bare markup -> its contract

BASED = {f.stem for f in (UI / "lib" / "draw").glob("*.css")}


class Beside(unittest.TestCase):
    def test_the_page_is_current(self):
        done = subprocess.run([sys.executable, str(PLANS / "lib-em" / "build.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stderr)

    def test_the_page_asks_for_nothing(self):
        page = (PLANS / "lib-em" / "ten.html").read_text("utf-8")
        self.assertNotRegex(re.sub(r"http://www\\?.w3\\?.org/2000/svg|https://github\.com\S*", "", page), r"""(?:src|href)=["']?(?:https?:)?//|url\(["']?(?:https?:)?//|\bfetch\(|@import""")

    def test_the_page_of_the_shop_is_current_and_asks_for_nothing(self):
        done = subprocess.run([sys.executable, str(PLANS / "lib-shop" / "build.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stderr)
        page = (PLANS / "lib-shop" / "shop.html").read_text("utf-8")
        self.assertNotRegex(re.sub(r"http://www\\?.w3\\?.org/2000/svg|https://github\.com\S*", "", page), r"""(?:src|href)=["']?(?:https?:)?//|url\(["']?(?:https?:)?//|\bfetch\(|@import""")

    def test_each_look_has_each_part(self):
        for look in LOOKS:
            here = (look / "theme.css").is_file()      # then the base can draw it: ui/lib/draw/
            files = [look / "markup" / f"{n}.html" for n in MARKUP if not (here and n in BASED)] + [look / "instruments" / f"{n}.html" for n in PLAYED if not (here and n in BASED)] + [look / "instruments" / f"{n}.css" for n in set(PLAYED.values()) if not (here and n in BASED)]
            for file in [*files, look / "extra.css", *([] if here else [look / "instruments" / "scenes.js"])]:
                self.assertTrue(file.is_file(), file)

    def test_a_drawing_has_the_colours_of_its_look(self):
        """A literal colour would stay when the mode or the token changes. Black and white are a light or a shade."""
        for look in LOOKS:
            tokens = set(re.findall(r"(--[\w-]+):", (look / "design" / "tokens.css").read_text("utf-8") + (look / "components.css").read_text("utf-8")))
            for file in [look / "extra.css", *(look / "instruments" / f"{n}.css" for n in set(PLAYED.values()) if (look / "theme.css").is_file() < (look / "instruments" / f"{n}.css").is_file() or n not in BASED)]:
                css = re.sub(r"/\*.*?\*/", "", file.read_text("utf-8"), flags=re.S)
                self.assertNotRegex(css, r":[^;{}]*#(?!(?:000|fff)\b)[0-9a-fA-F]{3,8}\b|rgba?\(", file)
                own = set(re.findall(r"(--[\w-]+):", css)) | {"--at", "--strength"}
                self.assertEqual(sorted(set(re.findall(r"var\((--[\w-]+)", css)) - tokens - own), [], file)
            if (look / "theme.css").is_file():      # its scenes take the inks of the canvas: coloursOf() of scenes.js
                continue
            code = (look / "instruments" / "scenes.js").read_text("utf-8")
            named = json.loads(re.search(r"^export const colours = (\[.*?\]);$", code, flags=re.M)[1])
            self.assertLessEqual(set(named), tokens, look)
            self.assertNotRegex(re.sub(r"//.*", "", code), r"""['"]#|rgb|\blet \w+ = .*\n(?=export)""", look)  # no colour, and no memory from one frame to the next

    def test_the_contracts_have_each_element_of_the_bare_markup(self):
        for folder, names in (("parts", {n: n.replace("slider-ticks", "slider") for n in MARKUP}), ("instruments", PLAYED)):
            for name, contract in names.items():
                said = ", ".join(json.loads((UI / "lib" / folder / f"{contract}.json").read_text("utf-8"))["elements"]).split(", ")
                for el in set(re.findall(r'data-el="([\w-]+)"', (UI / "lib" / folder / f"{name}.html").read_text("utf-8"))):
                    self.assertIn(el, said, name)

    def test_the_library_has_no_look_and_no_sound(self):
        for file in [UI / "lib" / f"{n}.js" for n in ("slider", *MARKUP[1:])] + [UI / "lib" / "instruments" / f"{n}.js" for n in ("bands", "breath-ring", "scenes")]:
            code = re.sub(r"^\s*//.*$|\s//.*$|/\*\*.*?\*/", "", file.read_text("utf-8"), flags=re.M | re.S)
            for word in ("Audio", "createElement", "className", "classList", "rgb", "vibrate", "setInterval"):
                self.assertNotIn(word, code, file)


if __name__ == "__main__":
    unittest.main()
