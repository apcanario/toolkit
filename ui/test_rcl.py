"""rcl: its drawings and tokens are the ones of its script, its page is current, and its words are 14 px or more."""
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

    def test_no_word_is_under_14_px_and_none_under_18_px_is_thin(self):
        """The files; what the browser makes of them: tests/board-rcl.spec.ts. The least of a size that grows counts, and a token by its value, dense too."""
        self.assertEqual(re.findall(r"--w-text: (\d+)", (RCL / "design" / "tokens.css").read_text("utf-8")), ["400"])
        sizes = {}
        for name, px in re.findall(r"--(t-\w+): ([\d.]+)px", (RCL / "design" / "tokens.css").read_text("utf-8") + (RCL / "components.css").read_text("utf-8")):
            sizes[name] = min(float(px), sizes.get(name, 99))
        self.assertGreaterEqual(min(sizes.values()), 14, sizes)
        seen = 0
        for file in [*RCL.glob("*.css"), *(RCL / "instruments").glob("*.css")]:
            css = re.sub(r"/\*.*?\*/", "", file.read_text("utf-8"), flags=re.S)
            css = re.sub(r"var\(--(t-\w+)\)", lambda m: f"{sizes[m[1]]}px", css)
            for size in re.findall(r"font(?:-size)?:[^;}]*?(?<![\w.])(\d+(?:\.\d+)?)px", css):
                self.assertGreaterEqual(float(size), 14, file.name)
                seen += 1
            for weight, size in re.findall(r"font: ([23]00) [^;}/]*?(?<![\w.])(\d+(?:\.\d+)?)px", css):
                self.assertGreaterEqual(float(size), 18, f"{file.name}: {weight}")
            for rule in re.findall(r"\{([^{}]*)\}", css):  # the two apart: a thin weight says its size beside it
                thin, size = re.search(r"font-weight: ([23]00)", rule), re.search(r"font-size: [^;]*?(?<![\w.])(\d+(?:\.\d+)?)px", rule)
                if thin and "src:" not in rule:
                    self.assertTrue(size or "font-size: calc(var(--pan) * .15)" in rule, f"{file.name}: {rule}")  # the middle of the handpan is always large
                    self.assertGreaterEqual(float(size[1]) if size else 18, 18, f"{file.name}: {rule}")
        # what the base draws has its size from a name: each one that a drawing uses, with the value of rcl or of the base. A name that one part alone gets counts too
        given = lambda css: re.findall(r"(--a-size[\w-]*): ([^;}]+)", re.sub(r"/\*.*?\*/", "", css, flags=re.S))
        theme, base = (given(f.read_text("utf-8")) for f in (RCL / "theme.css", UI / "lib" / "draw" / "names.css"))
        names = dict(base) | {n: v for n, v in theme if n not in dict(base)}

        def least(value: str) -> float:
            if m := re.fullmatch(r"var\(--(t-\w+)\)", value):
                return sizes[m[1]]
            if m := re.fullmatch(r"var\((--a-size[\w-]*)\)", value):
                return min(least(v) for n, v in [*theme, (m[1], names[m[1]])] if n == m[1])
            m = re.fullmatch(r"(?:calc\()?([\d.]+)px(?: - ([\d.]+)px \* var\(--a-dense\)\))?", value)
            self.assertIsNotNone(m, value)
            return float(m[1]) - float(m[2] or 0)
        for name, value in theme:
            self.assertGreaterEqual(least(value), 14, f"theme.css: {name}")
        for file in sorted((UI / "lib" / "draw").glob("*.css")):
            for name in re.findall(r"font(?:-size)?:[^;}]*?var\((--a-size[\w-]*)\)", file.read_text("utf-8")):
                self.assertGreaterEqual(least(f"var({name})"), 14, f"{file.name}: {name}")
                seen += 1
        self.assertGreater(seen, 100)

    def test_the_two_tones_have_no_shading(self):
        css = re.sub(r"/\*.*?\*/", "", (RCL / "components.css").read_text("utf-8"), flags=re.S)
        self.assertNotRegex(css, r"\bblur\(|drop-shadow|text-shadow|box-shadow:(?! inset)(?! 0 1px 0 var)")


if __name__ == "__main__":
    unittest.main()
