"""The page of the world is the one that its sources give; each look holds the files of the data sphere and of the timeline thread, with a place for each element and the lines of its model; and each of the two parts has a guide."""
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
PLAN = UI.parent / "docs" / "plans" / "i7"
LIB = UI / "lib" / "instruments"
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
OWN = ("rcl", "rlx")  # no public repo with a drawing of its own to name: the parts of the look are the model
PARTS = ("sphere", "thread")
FIELDS = {"part": str, "is": str, "use_when": list, "not_when": list, "app_gives": list, "words": list, "examples": list, "access": list, "limits": list, "related": list, "status": dict}  # docs/plans: the plan of the design system, part 2


class World(unittest.TestCase):
    def test_the_page_is_current(self):
        done = subprocess.run([sys.executable, str(PLAN / "build.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stderr)

    def test_each_look_has_its_files_the_places_of_the_part_and_its_model(self):
        for part in PARTS:
            looks = sorted(p.parent for p in UI.glob(f"*/*/instruments/{part}.css"))
            self.assertEqual([p.parent.name for p in looks], sorted(ORDER["concepts"]) + sorted(ORDER["looks"]), part)
            for look in looks:
                markup, text = (look / f"{part}.html").read_text("utf-8"), (look / f"{part}.css").read_text("utf-8")
                for name in set(re.findall(r'data-el="([\w-]+)"', (LIB / f"{part}.html").read_text("utf-8"))):
                    self.assertIn(f'data-el="{name}"', markup, f"{look} {part}")
                css = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
                # the places and the sizes of what a finger holds are of the part
                self.assertNotRegex(css, r'--sphere-\w+:|--thread-\w+:|data-el="(?:stage|grip|list|years)"', look)
                self.assertNotRegex(css, r"url\(", look)
                first = re.match(r"(?s)/\*.*?\*/", text)[0]
                self.assertRegex(first, r"github\.com/apcanario/[\w-]+ at [0-9a-f]{7}[\s\S]*:\d+" if look.parent.name in ORDER["looks"] and look.parent.name not in OWN else r"components\.css", look)
        for look in UI.glob("*/*/instruments/sphere.js"):
            self.assertIn("export const look", look.read_text("utf-8"), look)
            self.assertNotRegex(look.read_text("utf-8"), r"^import|Math\.random", look)

    def test_the_contracts_have_each_element_of_the_bare_markup(self):
        for part in PARTS:
            said = json.loads((LIB / f"{part}.json").read_text("utf-8"))["elements"]
            for name in set(re.findall(r'data-el="([\w-]+)"', (LIB / f"{part}.html").read_text("utf-8"))):
                self.assertIn(name, said, part)

    def test_the_two_parts_have_a_guide_with_all_fields_and_the_older_ones_none_yet(self):
        guides = {p.name.removesuffix(".guide.json") for p in LIB.glob("*.guide.json")}
        self.assertLessEqual(set(PARTS), guides)
        for part in PARTS:
            text = (LIB / f"{part}.guide.json").read_text("utf-8")
            guide = json.loads(text)
            self.assertLessEqual(len(text.splitlines()), 60, part)
            self.assertEqual({k: type(v) for k, v in guide.items()}, FIELDS, part)
            self.assertEqual(guide["part"], part)
            self.assertTrue(all(guide.values()), part)
            self.assertLessEqual(len(guide["is"]), 140, part)
            for one in guide["use_when"]:
                self.assertEqual(set(one), {"say", "seen"}, part)
                self.assertTrue((UI.parent / one["seen"].split(",")[0]).exists(), one["seen"])  # a line of a plan in this repo
            there = {p.name.split(".")[0] for folder in ("instruments", "parts") for p in (UI / "lib" / folder).glob("*.json")}
            for one in guide["not_when"]:
                self.assertEqual(set(one), {"say", "instead", "why"}, part)
                self.assertIn(one["instead"], there | {"none"}, part)
            self.assertLessEqual(set(guide["related"]), there)
            self.assertEqual([e["good"] for e in guide["examples"]][:1], [True], f"{part}: the first example is a good one")
            for one in guide["examples"]:
                self.assertEqual(set(one), {"name", "good", "markup", "why"}, part)
                markup = (LIB / one["markup"]).read_text("utf-8")
                for name in set(re.findall(r'data-el="([\w-]+)"', (LIB / f"{part}.html").read_text("utf-8"))):
                    self.assertIn(f'data-el="{name}"', markup, one["markup"])
            # what the contract owns is not said a second time
            self.assertNotRegex(text, r"Arrow|Enter|Space|Tab\b|Home|End\b|\"(?:keys|states|events)\"", part)
        # the list of what is still to write: a new part does not get on it
        older = {p.stem for p in LIB.glob("*.json") if not p.name.endswith(".guide.json")} - guides
        self.assertEqual(older, {"dial", "handpan", "meter", "queued-switch", "step-grid", "touch-pad"}, "none yet: these older parts, and the twelve in lib/parts/. A new part comes with its guide")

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
