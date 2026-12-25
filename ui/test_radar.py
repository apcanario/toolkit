"""The page of the radar, the bloom and the strip is the one that its sources give, each look holds the files of the three with the lines of its model, and the behaviour files are those of rdr, byte for byte."""
import hashlib
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
PLAN = UI.parent / "docs" / "plans" / "lib-r"
LIB = UI / "lib" / "instruments"
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
PARTS = ("radar", "bloom", "strip")
OWN = ("rcl", "rlx")  # no public repo with a drawing of its own to name: the parts of the look are the model
# github.com/apcanario/rdr at e4bb2af, docs/plans/rdr-2/lib/instruments/. A change here is a change that rdr must take: then say so in the pull request.
# radar.js and bloom.js have one line more than rdr: noThrow() (step FIX-AB), or a quick stroke takes the next tap away
# and all four have data-swipe="page" (step LIB-SWIPE). Without it they do what they did: docs/plans/lib-swipe/equal.mjs plays the same input to the files from before it and to these
RDR = {
    "radar.js": "ac952c4d8809e6a5b6a192ef53bfd6328af3e9f989502447bfc04799fe18b0a0", "radar.css": "1a1ea22bde96df3ca57a51e8ddc93c77e66fe67d1721f2fd65378d7d36006764",
    "bloom.js": "dd3193791ff26347391ee07831f454d7ce810a21803f6575be38f602bdca0487", "bloom.css": "a1ff3b0fb769483abdf89e916a2fb9f89520d854d31365ada6a5eaa10b1b4127",
    "strip.js": "11610fd994710df804b5fdcff16922d451292064139a1415edc4fb8556c34d76", "strip.css": "9297af8c1bf295bd0c1fb52bff083b76507e23eec7b6cbd30cf903a8fe7c5ebf",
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
            looks = sorted(p.parent for p in UI.glob(f"*/*/instruments/{part}.css"))
            self.assertEqual([p.parent.name for p in looks], sorted(ORDER["concepts"]) + sorted(ORDER["looks"]), part)
            for look in looks:
                name, markup, text = look.parent.name, (look / f"{part}.html").read_text("utf-8"), (look / f"{part}.css").read_text("utf-8")
                for place in set(re.findall(r'data-el="([\w-]+)"', (LIB / f"{part}.html").read_text("utf-8"))):
                    self.assertIn(f'data-el="{place}"', markup, f"{name} {part}")
                self.assertRegex(markup, r'<canvas [^>]*aria-hidden="true"', name)
                script = (look / f"{part}.js").read_text("utf-8")
                self.assertIn("export const look", script, name)
                self.assertNotRegex(script, r"^import|requestAnimationFrame|setInterval|setTimeout|Audio", f"{name} {part}: a look only draws")
                css = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
                # the colours of a look are those of its tokens, but for the black of a shade
                self.assertNotRegex(css + script, r"#(?!000\b)[0-9a-fA-F]{3,8}\b(?![^{};]*\{)|url\(", f"{name} {part}")
                # the places of what a finger holds are of the part
                self.assertNotRegex(css, r'\.mk \{[^}]*(?:left|top|width|height|margin|translate|scale):|data-el="(?:mark|surface|stage|line)"', f"{name} {part}")
                first = re.match(r"(?s)/\*.*?\*/", text)[0]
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
