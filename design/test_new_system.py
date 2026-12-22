import importlib.util
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import colour  # noqa: E402
from check import token_findings  # noqa: E402

spec = importlib.util.spec_from_file_location("new_system", HERE / "new-system.py")
new_system = importlib.util.module_from_spec(spec)
spec.loader.exec_module(new_system)

EXAMPLES = sorted((HERE / "fixtures/directions").glob("*.toml"))
JOURNAL = (HERE / "fixtures/directions/journal.toml").read_text(encoding="utf-8").replace("../../../ui", str(HERE.parent / "ui"))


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
                out = Path(tmp) / "tokens.json"
                out.write_text(json.dumps(doc))
                self.assertEqual(token_findings(out), [])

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

    def test_a_dark_look_is_the_same_in_both_sets(self):
        doc, _ = new_system.build(new_system.read_direction(HERE / "fixtures/directions/panel.toml"))
        self.assertEqual(doc["sets"]["dark"]["primitive"], {})

    def test_an_error_names_the_key(self):
        for old, new, key in (('radius = 4', 'radius = "round"', "shape.radius"), ('ground = "#f6efe2"', 'ground = "paper"', "colours.ground"),
                              ('accent = "#8c2f1b"', 'accnet = "#8c2f1b"', "colours.accnet"), ('ratio = 1.33', 'ratio = 3', "type.ratio"),
                              ('body = { family = "Newsreader" }', 'body = { family = "Inter" }', "type.body.family")):
            with self.subTest(key), self.assertRaisesRegex(new_system.Bad, key.replace(".", r"\.")):
                direction(JOURNAL.replace(old, new))


class Command(unittest.TestCase):
    def test_one_command_gives_tokens_gallery_and_screens_that_pass(self):
        with tempfile.TemporaryDirectory() as tmp:
            got = subprocess.run([sys.executable, str(HERE / "new-system.py"), str(HERE / "fixtures/directions/journal.toml"), "--out", f"{tmp}/out",
                                  "--into", f"{tmp}/into", "--letter", "B"], env={**os.environ}, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
            self.assertEqual(got.returncode, 0, got.stdout)
            for name in ("out/B/tokens.json", "out/gallery/gallery/marginalia.html", "out/screens/B.png", "into/B/tokens.json"):
                self.assertTrue((Path(tmp) / name).is_file(), name)

    def test_a_folder_of_someone_else_is_not_deleted(self):
        with tempfile.TemporaryDirectory() as tmp:
            (Path(tmp) / "keep.txt").write_text("x")
            self.assertEqual(new_system.main([str(EXAMPLES[0]), "--out", tmp]), 2)
            self.assertTrue((Path(tmp) / "keep.txt").exists())


if __name__ == "__main__":
    unittest.main()
