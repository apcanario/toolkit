import contextlib
import io
import json
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE / "md"))

import make  # noqa: E402
import styles  # noqa: E402

ORDER = ["Overview", "Colors", "Typography", "Layout", "Elevation & Depth", "Shapes", "Motion & Micro-interaction", "Voice & Content Strategy", "Components", "Do's and Don'ts"]
FILES = {f.parent.name: f for f in sorted((HERE / "md").glob("*/DESIGN.md"))}


def linted(*files) -> tuple[int, dict]:
    run = subprocess.run(["node", str(HERE / "md/lint.mjs"), *map(str, files)], capture_output=True, text=True, cwd=HERE.parent)
    if not run.stdout:
        raise AssertionError(f"the linter did not run (npm ci?): {run.stderr}")
    return run.returncode, json.loads(run.stdout)


class Files(unittest.TestCase):
    def test_each_look_has_one_that_says_what_the_look_says_now(self):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = make.main(["--check"])
        self.assertEqual(code, 0, out.getvalue())
        self.assertEqual(set(FILES), {f.name for f in make.fronts()})

    def test_the_linter_of_google_finds_no_error(self):
        code, found = linted(*FILES.values())
        self.assertEqual(len(found), len(FILES))
        for file, said in found.items():
            with self.subTest(look=Path(file).parent.name):
                self.assertEqual([f for f in said if f["severity"] == "error"], [])
                # a token that no part takes at rest, and a contrast under 4.5: both are so in the look. Any other warning is a fault of make.py
                self.assertLessEqual({f["rule"] for f in said if f["severity"] == "warning"}, {"orphaned-tokens", "contrast-ratio"})
        self.assertEqual(code, 0)

    def test_the_linter_finds_a_planted_fault(self):
        with tempfile.TemporaryDirectory() as tmp:
            bad = Path(tmp) / "DESIGN.md"
            bad.write_text(FILES["minimal"].read_text("utf-8").replace('"{colors.light.ink}"\n    textColor', '"{colors.light.foot}"\n    textColor'), "utf-8")
            code, found = linted(bad)
        self.assertEqual(code, 1)
        self.assertIn("error", {f["severity"] for f in found[str(bad)]})

    def test_each_reference_names_a_token(self):
        # the linter says nothing of a second name in `colors` that leads nowhere (0.5.0)
        for name, file in FILES.items():
            look = make.Look(make.UI / ("fronts" if (make.UI / "fronts" / name).exists() else "concepts") / name)
            there = {f"colors.{mode}.{n}" for mode, own in look.colours.items() for n in own}
            for of, own in (("typography", look.typography()), ("rounded", look.radii), ("spacing", look.spaces)):
                there |= {f"{of}.{n}" for n in own}
            with self.subTest(look=name):
                self.assertEqual({r for r in re.findall(r'"\{([\w.-]+)\}"', file.read_text("utf-8"))} - there, set())

    def test_the_ten_sections_stand_in_their_order(self):
        for name, file in FILES.items():
            with self.subTest(look=name):
                self.assertEqual(re.findall(r"^## (.+)$", file.read_text("utf-8"), re.M), ORDER)

    def test_no_token_is_lost(self):
        for front in make.fronts():
            look, text = make.Look(front), FILES[front.name].read_text("utf-8")
            head, body = text.split("\n---\n", 1)
            for name in look.names:
                with self.subTest(look=front.name, token=name):
                    self.assertTrue(re.search(rf'^ +"?{re.escape(name)}"?:', head, re.M) or f"- `{name}`: " in body)

    def test_a_changed_token_changes_the_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            front = Path(tmp) / "concepts/minimal"
            shutil.copytree(make.UI / "concepts/minimal", front)
            before = make.Look(front).text()
            tokens = front / "design/tokens.json"
            doc = json.loads(tokens.read_text("utf-8"))
            doc["sets"]["dark"]["primitive"]["hand"]["$value"].update(components=[0, 0, 1], hex="#0000ff")
            tokens.write_text(json.dumps(doc), "utf-8")
            after = make.Look(front).text()
        self.assertEqual(before, FILES["minimal"].read_text("utf-8"))
        self.assertIn('hand: "#0000ff"', after)
        self.assertNotIn('hand: "#0000ff"', before)

    def test_the_page_for_a_stranger_names_each_look(self):
        page = (HERE / "md/README.md").read_text("utf-8")
        for name in FILES:
            self.assertIn(f"]({name}/DESIGN.md)", page)


class Styles(unittest.TestCase):
    """What make.py believes of a style sheet. Each case is one that a look has."""

    def one(self, css: str, markup: str = '<div class="tile"><button data-el="button" class="btn main"></button></div>', state=None) -> dict:
        node = next(n for n in styles.tree(markup) if n.attrs.get("data-el"))
        return styles.computed(styles.rules(css), node, state or {})

    def test_the_heavier_rule_wins_and_then_the_later_one(self):
        self.assertEqual(self.one(".tile .btn { color: var(--a) } .btn { color: var(--b); background: var(--c) } .btn { background: var(--d) }"), {"color": "a", "background-color": "d"})

    def test_a_value_that_is_no_token_wins_too(self):
        self.assertEqual(self.one(".btn { padding: var(--a) } .main { padding: 0 4px }"), {})

    def test_a_state_is_not_rest(self):
        css = '.btn { color: var(--a) } .btn:hover, .btn[aria-pressed="true"] { color: var(--b) } .btn:not(:disabled) { background: var(--c) }'
        self.assertEqual(self.one(css), {"color": "a", "background-color": "c"})
        self.assertEqual(self.one(css, state={"aria-pressed": "true"})["color"], "b")

    def test_it_says_nothing_where_it_cannot_know(self):
        self.assertEqual(self.one(".btn { color: var(--a) } .tile:has(i) .btn { color: var(--b) }"), {})
        self.assertEqual(self.one(".btn { color: var(--a) } @container (min-width: 230px) { .btn { color: var(--b) } }"), {})
        self.assertEqual(self.one(".tile { --a: red } .btn { color: var(--a) }"), {})

    def test_a_mouse_and_less_motion_are_no_rest(self):
        self.assertEqual(self.one(".btn { color: var(--a) } @media (hover: hover) { .btn { color: var(--b) } }"), {"color": "a"})


if __name__ == "__main__":
    unittest.main()
