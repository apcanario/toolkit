"""The look scifi: its warm light has three tones, and each one has one job (the first comment of concepts/scifi/components.css). What moves on the page: tests/board-scifi.spec.ts."""
import re
import unittest
from pathlib import Path

LOOK = Path(__file__).resolve().parent / "concepts" / "scifi"
# tone -> what a selector (or a property) that uses it must have. A new use is a new job: change the drawing, not this list
JOBS = {
    "knob": r"\.grip\b|\.v-hand|\.v-thumb|\.v-mark|\.rest-of",  # the mark on what a hand moves
    "beat": r"\[data-now\]|\[data-waiting\]",  # what sounds now, and what waits for the bar
    "hand": r":active|\[data-down\]|:focus-visible|\[data-focus|\[data-chosen\]|\.lock\b|\.sp-mark|\.aim\b|\.bead\b|caret-color",  # your finger, your key
}
DRAWN = {"knob": {"bloom.js"}, "beat": {"radar.js", "bloom.js"}, "hand": {"handpan.js"}}


class Warm(unittest.TestCase):
    def test_each_warm_tone_has_one_job(self):
        seen = set()
        for path in [LOOK / "components.css", *sorted((LOOK / "instruments").glob("*.css"))]:
            css = re.sub(r"/\*.*?\*/", "", path.read_text("utf-8"), flags=re.S)
            for selector, body in re.findall(r"([^{};]+)\{([^{}]*)\}", css):
                for prop, tone in re.findall(r"([\w-]+)\s*:[^;]*?var\(--(knob|beat|hand)\)", body):
                    seen.add(tone)
                    self.assertRegex(f"{selector} {prop}", JOBS[tone], f"{path.name}: --{tone} on {selector.strip()}")
        self.assertEqual(seen, set(JOBS))

    def test_a_drawing_on_a_canvas_keeps_the_jobs_too(self):
        for path in (LOOK / "instruments").glob("*.js"):
            for tone in re.findall(r"'(knob|beat|hand)'|--(knob|beat|hand)\)", path.read_text("utf-8")):
                self.assertIn(path.name, DRAWN["".join(tone)], tone)

    def test_no_blur_and_no_filter(self):
        for path in LOOK.rglob("*.css"):
            self.assertNotRegex(path.read_text("utf-8"), r"(?:backdrop-)?filter\s*:", path.name)


if __name__ == "__main__":
    unittest.main()
