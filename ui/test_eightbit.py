"""The limits of the machine of the look `eightbit`, on its files. The pixels are read by ui/tests/board-eightbit.spec.ts.

Six colours; one dot of 2 px; a person, a door and a window are 8 dots by 20; what moves is two slots wide at most; three colours in each strip of 8 by 4 dots
of who lives there; twelve pictures a second."""
import json
import re
import sys
import unittest
from pathlib import Path

LOOK = Path(__file__).resolve().parent / "concepts" / "eightbit"
sys.path.insert(0, str(LOOK.parents[2] / "docs" / "plans" / "s16"))
import eightbit_sprites as sprites  # noqa: E402

CAST = ("PORTER", "DANCER", "DANCER2", "WRITER", "RUNNER", "SHUT", "AJAR")  # all of these fill the slot
LARGE = ("TUB",)  # it is of the house, not of the cast: it does not move
FRAME = 1000 / 12


class Machine(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.css = re.sub(r"/\*.*?\*/", "", (LOOK / "components.css").read_text("utf-8"), flags=re.S)
        cls.plain = re.sub(r'url\("[^"]*"\)', "", cls.css)
        cls.sets = json.loads((LOOK / "design" / "tokens.json").read_text("utf-8"))["sets"]
        cls.drawn = {n: v.strip("\n").split("\n") for n, v in vars(sprites).items() if n.isupper()}

    def test_six_colours_and_the_same_six_by_night(self):
        of = lambda mode: {t["$value"]["hex"] for t in self.sets[mode]["primitive"].values() if t["$type"] == "color"}
        self.assertEqual(len(of("light")), 6)
        self.assertEqual(of("light"), of("dark"))
        self.assertNotRegex(self.plain, r"#[0-9a-f]{3,8}\b|rgba?\(|color-mix|opacity: \.", "a colour comes from the six, with no half tone")

    def test_a_tile_has_one_of_the_three_walls(self):
        for page in (LOOK / "markup").glob("*.html"):
            for classes in re.findall(r'class="(lot [^"]*|[^"]*\b(?:lodge-of|note) [^"]*)"', page.read_text("utf-8")):
                self.assertEqual(sum(w in classes.split() for w in ("rust", "verdigris", "lilac")), 1, f"{page.name}: {classes}")

    def test_who_lives_here_fills_the_slot(self):
        for name in CAST:
            self.assertEqual({len(r) for r in self.drawn[name]} | {len(self.drawn[name])}, {8, 20}, name)

    def test_no_drawing_is_wider_than_two_slots(self):
        for name, rows in self.drawn.items():
            self.assertEqual(len({len(r) for r in rows}), 1, name)
            if name not in LARGE:
                self.assertLessEqual((len(rows[0]), len(rows)), (16, 20), name)
                self.assertLessEqual(len(rows), 20, name)

    def test_three_colours_in_a_strip(self):
        for name in self.drawn.keys() - set(LARGE):
            rows = self.drawn[name]
            for y in range(0, len(rows), 4):
                for x in range(0, len(rows[0]), 8):
                    colours = {c for r in rows[y:y + 4] for c in r[x:x + 8]} - {"."}
                    self.assertLessEqual(len(colours), 3, f"{name}: row {y}, dot {x}: {sorted(colours)}")

    def test_all_sizes_are_whole_dots(self):
        odd = [m[0] for m in re.finditer(r"(?<![\w.])-?(\d+(?:\.\d+)?)px", self.plain) if float(m[1]) % 2 and not re.search(r"(?:min|max)-(?:width|height): $", self.plain[:m.start()])]
        self.assertEqual(odd, [])
        self.assertNotRegex(self.plain, r"border-radius: [1-9]|rotate|skew|blur|scale: (?!-1 1)")

    def test_twelve_pictures_a_second(self):
        times = {n: t["$value"]["value"] for n, t in self.sets["light"]["primitive"].items() if t["$type"] == "duration"}
        for name, ms in times.items():
            self.assertAlmostEqual(ms / FRAME, round(ms / FRAME), delta=.02, msg=name)
        frames = {n: round(ms / FRAME) for n, ms in times.items()}
        for move in re.findall(r"transition: ([^;}]+)", self.plain):
            for one in move.split(","):
                if one.strip().startswith("none") or "allow-discrete" in one:
                    continue
                name, steps = re.search(r"var\(--(\w+)\) var\(--steps-(\d)\)", one).groups()
                self.assertEqual(frames[name], int(steps), f"one step for each picture: {one}")

    def test_one_thing_moves_by_itself_and_only_while_it_plays(self):
        self.assertEqual(re.findall(r"@keyframes (\w+)", self.plain), ["dance"])
        self.assertEqual(self.plain.count("infinite"), 1)
        self.assertRegex(self.plain, r'\.bell\[aria-pressed="true"\] \+ \.ground-floor \{[^@]*infinite')


if __name__ == "__main__":
    unittest.main()
