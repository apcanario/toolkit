"""rcl: its drawings and tokens are the ones of its script, its page is current, and its words are 12.5 px or more."""
import re
import subprocess
import sys
import tomllib
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
PLAN = UI.parent / "docs" / "plans" / "s15"
RCL = UI / "fronts" / "rcl"


class Rcl(unittest.TestCase):
    def test_the_files_are_the_ones_of_the_script_and_the_page_is_current(self):
        for script in ("rcl.py", "build.py"):
            done = subprocess.run([sys.executable, str(PLAN / script), "--check"], capture_output=True, text=True)
            self.assertEqual(done.returncode, 0, done.stdout + done.stderr)

    def test_the_look_leads_to_the_case_of_its_own_app(self):
        """A site that shows the looks makes its link from `case`; nothing in this repo reads it."""
        self.assertEqual(tomllib.loads((RCL / "app.toml").read_text("utf-8"))["case"], "rcl")

    def test_the_page_asks_for_nothing(self):
        page = (PLAN / "rcl.html").read_text("utf-8")
        self.assertNotRegex(page, r"""(?:src|href)=["']?(?:https?:)?//|url\(["']?(?:https?:)?//""")

    def test_no_word_is_under_12_5_px(self):
        for file in [RCL / "components.css", *(RCL / "instruments").glob("*.css")]:
            css = re.sub(r"/\*.*?\*/", "", file.read_text("utf-8"), flags=re.S)
            for size in re.findall(r"font(?:-size)?:[^;}]*?(?<![\w.])(\d+(?:\.\d+)?)px", css):
                self.assertGreaterEqual(float(size), 12.5, file.name)

    def test_the_two_tones_have_no_shading(self):
        css = re.sub(r"/\*.*?\*/", "", (RCL / "components.css").read_text("utf-8"), flags=re.S)
        self.assertNotRegex(css, r"\bblur\(|drop-shadow|text-shadow|box-shadow:(?! inset)(?! 0 1px 0 var)")


if __name__ == "__main__":
    unittest.main()
