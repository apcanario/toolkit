import importlib.util
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import colour  # noqa: E402
from check import build_css  # noqa: E402
from front import NS, token_findings  # noqa: E402

spec = importlib.util.spec_from_file_location("new_system", HERE / "new-system.py")
new_system = importlib.util.module_from_spec(spec)
spec.loader.exec_module(new_system)

EXAMPLES = sorted((HERE / "fixtures/directions").glob("*.toml"))
JOURNAL = (HERE / "fixtures/directions/journal.toml").read_text(encoding="utf-8").replace("../../../ui", (HERE.parent / "ui").as_posix())


def direction(text: str) -> dict:
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "d.toml"
        path.write_text(text, encoding="utf-8")
        return new_system.read_direction(path)


class Colour(unittest.TestCase):
    def test_oklch_goes_there_and_back(self):
        for value in ("#000000", "#ffffff", "#6a55c2", "#ffd400", "#3ee08f", "#8c2f1b"):
            self.assertEqual(colour.hex_of(*colour.oklch(value)), value)

    def test_the_nearest_colour_passes_and_stops_close_to_the_need(self):
        got = colour.nearest("#999999", [("#ffffff", 4.5)])
        self.assertGreaterEqual(colour.ratio(got, "#ffffff"), 4.5)
        self.assertLess(colour.ratio(got, "#ffffff"), 4.65)

    def test_no_colour_reaches_an_impossible_need(self):
        self.assertIsNone(colour.nearest("#777777", [("#000000", 7.0), ("#ffffff", 7.0)]))


class Tokens(unittest.TestCase):
    def test_each_example_gives_a_token_file_with_no_finding(self):
        self.assertEqual(len(EXAMPLES), 4)
        for path in EXAMPLES:
            with self.subTest(path.stem), tempfile.TemporaryDirectory() as tmp:
                conf = new_system.read_direction(path)
                doc, _ = new_system.build(conf)
                self.assertEqual(doc, new_system.build(new_system.read_direction(path))[0])  # deterministic
                self.assertEqual(new_system.main([str(path), "--into", tmp, "--letter", "B"]), 0)
                self.assertEqual(json.loads((Path(tmp) / "B/design/tokens.json").read_text()), new_system.build(conf, "B")[0])
                self.assertEqual(token_findings(Path(tmp) / "B"), [])
                css = Path(tmp) / "tokens.css"
                self.assertEqual(build_css(Path(tmp) / "B/design/tokens.json", css), [])
                self.assertNotRegex(css.read_text(), r"[^\"]B/")   # with no quotes the browser drops the name

    def test_a_named_colour_that_fails_stops_with_the_pair_the_ratio_and_the_nearest(self):
        with self.assertRaises(new_system.Fails) as e:
            new_system.build(direction(JOURNAL.replace('text = "#2b211a"', 'text = "#999999"')))
        self.assertRegex(str(e.exception), r"light\.text #999999 on \w+ #\w{6}: \d\.\d\d, needs 4\.5; nearest that passes: #\w{6}")

    def test_accept_takes_the_nearest_colour_and_says_so(self):
        text = JOURNAL.replace('text = "#2b211a"', 'text = "#999999"').replace("[colours]", 'accept = ["light.text"]\n[colours]')
        doc, said = new_system.build(direction(text))
        self.assertTrue(any(line.startswith("accepted light.text: #999999 -> ") for line in said), said)

    def test_dark_can_be_overridden(self):
        doc, _ = new_system.build(direction(JOURNAL + '\n[dark]\nground = "#000000"\n'))
        self.assertEqual(doc["sets"]["dark"]["primitive"]["ground"]["$value"]["hex"], "#000000")

    def test_a_dark_ground_is_the_base_and_the_light_mode_is_worked_out(self):
        doc, _ = new_system.build(new_system.read_direction(HERE / "fixtures/directions/panel.toml"))
        self.assertEqual((doc["$extensions"][NS]["base"], list(doc["sets"])), ("dark", ["dark", "light"]))
        self.assertEqual(doc["sets"]["dark"]["primitive"]["ground"]["$value"]["hex"], "#0b0f0e")
        self.assertGreater(colour.oklch(doc["sets"]["light"]["primitive"]["ground"]["$value"]["hex"])[0], .9)

    def test_the_mode_of_the_ground_cannot_be_named_again(self):
        with self.assertRaisesRegex(new_system.Bad, r"light: colours\.ground is light already"):
            direction(JOURNAL + '\n[light]\nground = "#ffffff"\n')

    def test_a_colour_of_its_own_stands_in_both_modes(self):
        doc, _ = new_system.build(direction(JOURNAL + '\n[own]\nribbon = ["#aa0000", "#ff8080"]\nseal = "#123456"\n'))
        hexes = lambda mode: {n: t["$value"]["hex"] for n, t in doc["sets"][mode]["primitive"].items() if n in ("ribbon", "seal")}
        self.assertEqual((hexes("light"), hexes("dark")), ({"ribbon": "#aa0000", "seal": "#123456"}, {"ribbon": "#ff8080"}))
        for bad in ('accent = "#aa0000"', 'ribbon = "red"', 'ribbon = ["#aa0000"]'):
            with self.subTest(bad), self.assertRaisesRegex(new_system.Bad, r"own\."):
                direction(JOURNAL + f"\n[own]\n{bad}\n")

    def test_the_shape_can_be_left_out(self):
        doc, _ = new_system.build(direction(JOURNAL[:JOURNAL.index("[shape]")]))
        self.assertEqual(doc["sets"]["light"]["semantic"]["border"]["$value"]["value"], 1)

    def test_an_error_names_the_key(self):
        for old, new, key in (('radius = 4', 'radius = "round"', "shape.radius"), ('ground = "#f6efe2"', 'ground = "paper"', "colours.ground"),
                              ('accent = "#8c2f1b"', 'accnet = "#8c2f1b"', "colours.accnet"), ('ratio = 1.33', 'ratio = 3', "type.ratio"),
                              ('body = { family = "Newsreader" }', 'body = { family = "Inter" }', "type.body.family")):
            with self.subTest(key), self.assertRaisesRegex(new_system.Bad, key.replace(".", r"\.")):
                direction(JOURNAL.replace(old, new))


class Command(unittest.TestCase):
    def run_it(self, *args):
        got = subprocess.run([sys.executable, str(HERE / "new-system.py"), *map(str, args)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        return got.returncode, got.stdout

    def test_it_writes_tokens_and_roles_and_draws_nothing(self):
        with tempfile.TemporaryDirectory() as tmp:
            code, text = self.run_it(HERE / "fixtures/directions/journal.toml", "--into", tmp, "--letter", "B")
            self.assertEqual(code, 0, text)
            self.assertEqual(sorted(p.relative_to(tmp).as_posix() for p in Path(tmp).rglob("*") if p.is_file()), ["B/design/tokens.json", "B/roles.json"])
            self.assertIn('font-family: "B/Newsreader"', text)

    def test_it_does_not_write_over_names_of_a_person(self):
        with tempfile.TemporaryDirectory() as tmp:
            mine = Path(tmp) / "A/design/tokens.json"
            mine.parent.mkdir(parents=True)
            mine.write_text("mine")
            code, text = self.run_it(EXAMPLES[0], "--into", tmp)
            self.assertEqual((code, "--force" in text, mine.read_text()), (2, True, "mine"))
            self.assertEqual(self.run_it(EXAMPLES[0], "--into", tmp, "--force")[0], 0)

    def test_an_older_file_with_a_card_is_read_and_the_card_is_not(self):
        with tempfile.TemporaryDirectory() as tmp:
            (Path(tmp) / "look.toml").write_text(JOURNAL.replace("radius = 4", 'radius = 4\ncard = "raised"'))
            code, text = self.run_it(Path(tmp) / "look.toml", "--into", tmp)
            self.assertEqual((code, "a card is drawn by hand" in text), (0, True), text)


if __name__ == "__main__":
    unittest.main()
