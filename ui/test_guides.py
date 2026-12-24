"""The page of the first two guides is the one that its sources give, and it asks for nothing. The guides themselves: guide-check.test.mjs and tests/lib-guides.spec.ts."""
import re
import subprocess
import sys
import unittest
from pathlib import Path

PLAN = Path(__file__).resolve().parents[1] / "docs" / "plans" / "ds-1"


class Guides(unittest.TestCase):
    def test_the_page_is_current(self):
        done = subprocess.run([sys.executable, str(PLAN / "build.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stderr)

    def test_the_page_asks_for_nothing(self):
        # the code of an example is text on the page: its addresses are no request
        page = re.sub(r"<pre\b.*?</pre>|<a href=\"https://github\.com/[^\"]*\">", "", (PLAN / "guides.html").read_text("utf-8"), flags=re.S)
        self.assertNotRegex(page.replace("http://www.w3.org/2000/svg", ""), r"""(?:src|href)=["']?(?:https?:)?//|url\(["']?(?:https?:)?//|\bfetch\(|<link\b|@import""")

    def test_the_page_for_a_writer_is_short(self):
        self.assertLessEqual(len((PLAN.parents[2] / "ui" / "guide.md").read_text("utf-8").splitlines()), 80)


if __name__ == "__main__":
    unittest.main()
