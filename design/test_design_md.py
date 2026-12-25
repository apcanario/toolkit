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
from unittest import mock

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE / "md"))

import make  # noqa: E402
import styles  # noqa: E402

ORDER = ["Overview", "Colors", "Typography", "Layout", "Elevation & Depth", "Shapes", "Motion & Micro-interaction", "Voice & Content Strategy", "Components", "Do's and Don'ts"]
FILES = {f.parent.name: f for f in sorted((HERE / "md").glob("*/DESIGN.md"))}
LOOKS = {front.name: make.Look(front) for front in make.fronts()}
TEXTS = {name: look.text() for name, look in LOOKS.items()}


def linted(*files) -> tuple[int, dict]:
    run = subprocess.run(["node", str(HERE / "md/lint.mjs"), *map(str, files)], capture_output=True, text=True, cwd=HERE.parent)
    if not run.stdout:
        raise AssertionError(f"the linter did not run (npm ci?): {run.stderr}")
    return run.returncode, json.loads(run.stdout)


class Files(unittest.TestCase):
    def test_each_look_has_one_that_says_what_the_look_says_now(self):
        old = [name for name, text in TEXTS.items() if name not in FILES or FILES[name].read_text("utf-8") != text]
        self.assertEqual(old, [], "run python3 design/md/make.py and commit")
        self.assertEqual(set(FILES), set(LOOKS))

    def test_check_writes_nothing_and_names_what_is_old(self):
        with tempfile.TemporaryDirectory() as tmp, mock.patch.object(make, "HERE", Path(tmp)), mock.patch.object(make, "fronts", lambda: [LOOKS["minimal"].front]):
            for argv, code in ((["--check"], 1), ([], 0), (["--check"], 0)):
                out = io.StringIO()
                with contextlib.redirect_stdout(out):
                    self.assertEqual(make.main(argv), code)
                self.assertEqual("minimal" in out.getvalue(), code == 1 or not argv)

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
            look = LOOKS[name]
            there = {f"colors.{mode}.{n}" for mode, own in look.colours.items() for n in own}
            for of, own in (("typography", look.typography()), ("rounded", look.radii), ("spacing", look.spaces)):
                there |= {f"{of}.{n}" for n in own}
            with self.subTest(look=name):
                self.assertEqual({r for r in re.findall(r'"\{([\w.-]+)\}"', file.read_text("utf-8"))} - there, set())

    def test_the_ten_sections_stand_in_their_order(self):
        for name, file in FILES.items():
            with self.subTest(look=name):
                self.assertEqual(re.findall(r"^## (.+)$", file.read_text("utf-8"), re.M), ORDER)

    def test_no_token_is_lost_by_day_or_by_night(self):
        for of, look in LOOKS.items():
            head, body = FILES[of].read_text("utf-8").split("\n---\n", 1)
            for name in look.names:
                told = next((line for line in body.splitlines() if line.startswith(f"- `{name}`: ")), "")
                for theme in look.themes:
                    with self.subTest(look=of, token=name, mode=theme.set):
                        value = look.value(name, theme)
                        if name not in look.colours[theme.set] or not told:
                            self.assertTrue(f"`{value}`" in told or told.startswith(f"- `{name}`: {value}.") or re.search(rf'^ +"?{re.escape(name)}"?:', head, re.M))
                        if name in look.colours[theme.set]:
                            part = head.split(f"\n  {theme.set}:\n", 1)[1]
                            self.assertRegex(part, rf'(?m)^    "?{re.escape(name)}"?: {re.escape(json.dumps(value))}$')

    def test_a_pair_that_nobody_can_read_is_marked(self):
        self.assertIn("`ink` on `foam`: 8.92:1 (light), 1:1 (dark, too low", TEXTS["rlx"])
        self.assertIn("`button`: `on-accent` on `accent`, 3.31:1 (dark)", TEXTS["wado"])

    def test_a_changed_token_changes_the_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            front = Path(tmp) / "concepts/minimal"
            shutil.copytree(make.UI / "concepts/minimal", front)
            tokens = front / "design/tokens.json"
            doc = json.loads(tokens.read_text("utf-8"))
            doc["sets"]["dark"]["primitive"]["hand"]["$value"].update(components=[0, 0, 1], hex="#0000ff")
            tokens.write_text(json.dumps(doc), "utf-8")
            after = make.Look(front).text()
        self.assertIn('hand: "#0000ff"', after)
        self.assertNotIn('hand: "#0000ff"', TEXTS["minimal"])

    def test_a_look_can_have_a_colour_with_the_name_of_a_role(self):
        with tempfile.TemporaryDirectory() as tmp:
            front = Path(tmp) / "concepts/minimal"
            shutil.copytree(make.UI / "concepts/minimal", front)
            for file in ("design/tokens.json", "components.css"):
                (front / file).write_text((front / file).read_text("utf-8").replace('"thin"', '"surface"').replace("--thin", "--surface"), "utf-8")
            text = make.Look(front).text()
        self.assertIn('    surface: "#999999"', text)
        self.assertIn("`paper` is the ground", text)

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
