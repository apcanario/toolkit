"""The page of the radar, the bloom and the strip is the one that its sources give, each look holds the files of the three with the lines of its model, and the behaviour files are those of rdr, byte for byte."""
import hashlib
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
sys.path.insert(0, str(UI))
import drawn  # noqa: E402

PLAN = UI.parent / "docs" / "plans" / "lib-r"
LIB = UI / "lib" / "instruments"
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
PARTS = ("radar", "bloom", "strip")
OWN = ("rcl", "rlx")  # no public repo with a drawing of its own to name: the parts of the look are the model
# github.com/apcanario/rdr at e4bb2af, docs/plans/rdr-2/lib/instruments/. A change here is a change that rdr must take: then say so in the pull request.
# radar.js and bloom.js have one line more than rdr: noThrow() (step FIX-AB), or a quick stroke takes the next tap away
# and all four have data-swipe="page" (step LIB-SWIPE). Without it they do what they did: docs/plans/lib-swipe/equal.mjs plays the same input to the files from before it and to these
# with no wear() the base draws them (step AR-22.4): the lines of draw(). What a hand and a key do is as it was
# noThrow() comes from strokes.js, beside core.js (step TRAIN-9): the import is another line, and ui/take.py brings the file
# ask() is given the part, so that it can say its size; and bloom takes a value that the app wrote into one of its ranges (step AR-24.3). What a hand and a key do is as it was
RDR = {
    "radar.js": "256a4058070fb2884101d5f7a264b17f6fb127bcda0724bb5f7d9c3636ed90db", "radar.css": "69c4486bd96e143533cf18cb82bc065c0649ce9f4ce7585252592d7c3e866942",
    "bloom.js": "b86e92bf1540665c7472cd68c7cfca38cb62699d30925f4acefdb42f81f49c46", "bloom.css": "350113050f022b26014939882efb0f07ad3446dc133b99848f78065532f4b9b7",
    "strip.js": "7cf999875b1688a23b1cbad27a963774bce690ba89ef4a8d3b818946077af659", "strip.css": "9297af8c1bf295bd0c1fb52bff083b76507e23eec7b6cbd30cf903a8fe7c5ebf",
}


class Radar(unittest.TestCase):
    def test_the_page_is_current(self):
        done = subprocess.run([sys.executable, str(PLAN / "build.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stderr)

    def test_the_behaviour_and_the_layout_are_those_of_rdr(self):
        for name, sha in RDR.items():
            self.assertEqual(hashlib.sha256((LIB / name).read_bytes()).hexdigest(), sha, name)

    def test_each_look_has_its_files_the_places_of_the_part_and_its_model(self):
        for part in PARTS:
            looks = drawn.looks(part, [part])
            self.assertEqual(sorted(look.parent.name for look, *_ in looks), sorted(ORDER["concepts"] + ORDER["looks"]), part)
            for look, files, css, first in looks:
                name, markup = look.parent.name, files[part]
                based = (look.parent / "theme.css").exists()
                for place in set(re.findall(r'data-el="([\w-]+)"', (LIB / f"{part}.html").read_text("utf-8"))):
                    self.assertIn(f'data-el="{place}"', markup, f"{name} {part}")
                script = (UI / "lib" / "draw" / f"{part}-ink.js" if based else look / f"{part}.js").read_text("utf-8")
                if based:      # the base makes the canvas itself (ink.js), and the markup has none
                    self.assertIn(f'[data-part="{part}"] > [data-ink]', css, name)
                    self.assertRegex(script, r"(?m)^import [^\n]* from './ink\.js';")
                else:
                    self.assertRegex(markup, r'<canvas [^>]*aria-hidden="true"', name)
                self.assertIn("export const plain" if based else "export const look", script, name)
                self.assertNotRegex(script, ("" if based else r"^import|") + r"requestAnimationFrame|setInterval|setTimeout|Audio", f"{name} {part}: a look only draws")
                # the colours of a look are those of its tokens, but for the black of a shade
                self.assertNotRegex(css + script, r"#(?!000\b)[0-9a-fA-F]{3,8}\b(?![^{};]*\{)|url\(", f"{name} {part}")
                # the places of what a finger holds are of the part
                self.assertNotRegex(css, r'\.mk \{[^}]*(?:left|top|width|height|margin|translate|scale):' + ("" if based else r'|data-el="(?:mark|surface|stage|line)"'), f"{name} {part}")
                self.assertEqual([r for one in ("mark", "surface", "stage", "line") for r in drawn.held(css, one)], [], f"{name} {part}")
                self.assertRegex(first, r"github\.com/apcanario/[\w-]+ at [0-9a-f]{7}[\s\S]*:\d+" if name in ORDER["looks"] and name not in OWN else r"components\.css", f"{name} {part}")

    def test_the_contracts_have_each_element_of_the_bare_markup(self):
        for part in PARTS:
            said = " ".join(json.loads((LIB / f"{part}.json").read_text("utf-8"))["elements"])
            for name in set(re.findall(r'data-el="([\w-]+)"', (LIB / f"{part}.html").read_text("utf-8"))):
                self.assertIn(name, said, part)

    def test_the_page_says_what_it_may_and_asks_for_nothing(self):
        page = (PLAN / "parts.html").read_text("utf-8")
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
