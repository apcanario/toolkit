"""The base (ui/lib/draw/) and the themes over it (ui/fronts/*/theme.css): what each of the two may say. docs/plans/ar-21/README.md has the plan."""
import json
import re
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
sys.path[:0] = [str(UI), str(UI / "gallery")]
import board_each  # noqa: E402
import take  # noqa: E402
from theme_check import CUT, ORDER, REACH, bare, broken, flat, pairs  # noqa: E402

DRAW = UI / "lib" / "draw"
THEMES = sorted(f for folder in ("fronts", "concepts") for f in UI.glob(f"{folder}/*/theme.css"))      # not lib/draw/theme.css, the button for day and night
VALUES = sorted(UI.glob("*/*/values.css"))     # a look that gives names and no drawing, and still draws by hand on the board
NAMES_ALONE = [f for f in THEMES if f.parent.name in {"academy", "fantasy", "tube"}]      # AR-24.8: the board draws them from their names too
PARTS = [f.stem for f in sorted(DRAW.glob("*.css")) if f.stem != "names"]
FILES = {f"ui/{f.relative_to(UI).as_posix()}" for f in (UI / "lib").rglob("*.html")}
COLOUR = re.compile(r"#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\((?!from var\(--a-)")      # one that is made from a name is no colour of its own


class Themes(unittest.TestCase):
    def test_a_theme_breaks_no_component(self):
        """Reach, the order of reading, and words that are cut. All else is free since AR-30: before it a size, a place or a space in a theme was red."""
        for f in THEMES:
            wrong, said = broken(f.read_text("utf-8"))
            with self.subTest(theme=f.parent.name):
                self.assertEqual(wrong, [], "ui/theme_check.py says why. A theme that must: /* layout: why */ before the rule")
            if said:
                print(f"{f.parent.name}: {len(said)} with a reason")

    def test_a_name_of_the_base_is_given_one_time(self):
        # two rows that take one name: the later value wins, and the part of the first one is drawn wrong (AR-31: the QR code and the coloured code)
        names = [p for head, body, before in flat((DRAW / "names.css").read_text("utf-8")) if head == ":root" and "@media" not in bare(before) for p, _ in pairs(body)]
        self.assertEqual(sorted({p for p in names if names.count(p) > 1}), [])

    def test_the_check_says_what_breaks_and_why(self):
        for css, why in (('[data-part="tag"] { pointer-events: none; }', REACH), ('@media (hover: hover) { [data-part="tag"]:hover { display: none !important; } }', REACH), ('[data-part="tag"] { opacity: 0; }', REACH),
                         ('[data-part="sheet"] > [data-el="body"] { order: -1; }', ORDER), ('/* layout: no */ [data-part="tag"] { flex-direction: row-reverse; }', ORDER),
                         ('[data-part="tag"]::before, [data-part="tag"] { overflow: hidden; }', CUT), ('[data-part="tag"] { max-height: 40px; }', CUT), ('[data-part="tag"] { text-overflow: ellipsis; }', CUT), ('[data-part="tag"] { -webkit-line-clamp: 2; }', CUT), ('[data-part="tag"] { height: calc(2em + 4px); }', CUT),
                         ('[data-part="sheet"] > :not([data-art]) { display: none; }', REACH), ('[data-part="sheet"]:has(> [data-art]) { overflow: hidden; }', CUT), ('[data-part="sheet"]:not(:has([data-art])) > [data-el="close"] { pointer-events: none; }', REACH),
                         ('[data-part="tag"] { inline-size: 0; }', REACH), ('[data-part="tag"] { scale: 0; }', REACH), ('[data-part="tag"] { font-size: 0; }', REACH), (':root { --a-sheet-plan: "body body" 1fr "title close" auto "last last" auto / 1fr auto; }', ORDER),
                         ('[data-part="count"] { --high: 40px; }', "a name inside a component"), ('[data-part="tag"] { & > [data-el="words"] { padding: 9px; } }', "a rule in a rule")):
            wrong = broken(css)[0]
            self.assertEqual(len(wrong), 1, css)
            self.assertIn(why, wrong[0])
        for css in ('/* layout: the row turns, and its two keys do the same */ [data-part="tag"] { flex-direction: row-reverse; }', '[data-part="tag"]::before { height: 4px; overflow: hidden; }', '[data-part="sheet"] > [data-art] { opacity: 0; height: 40px; }', '[data-part="sheet"] > [data-art] svg { display: none; }', '[data-part="tag"] { color: red; }', ":root { --a-hit: 48px; }",
                    '@starting-style { [data-part="tag"] { opacity: 0; } }', '@media print { [data-part="tag"] { display: none; } }', '[data-part="slider"]::-webkit-slider-thumb { height: 24px; }',
                    '[data-part="tag"] { display: grid; position: relative; width: 100%; min-height: 96px; margin: -8px; padding: 4px; gap: 1px; height: 100%; max-height: calc(100vh - 8px); }'):
            self.assertEqual(broken(css)[0], [], css)

    def test_a_theme_gives_names_that_are_there(self):
        there = {p for _, body, _ in flat((DRAW / "names.css").read_text("utf-8")) for p, _ in pairs(body)}
        for f in THEMES:
            css = f.read_text("utf-8")
            given = {p for _, body, _ in flat(css) for p, _ in pairs(body) if p.startswith("--a-")}
            with self.subTest(theme=f.parent.name):
                self.assertEqual(sorted(given - there), [])
                self.assertEqual(COLOUR.findall(bare(css)), [], "a colour is a token of the look")
                own = set(re.findall(r"(--[\w-]+):", (f.parent / "design/tokens.css").read_text("utf-8")))
                self.assertEqual(sorted(set(re.findall(r"var\((--[\w-]+)", bare(css))) - own - there - WRITTEN), [], "a name that nobody gives")

    def test_a_part_of_the_base_has_no_markup_in_a_look(self):
        for f in THEMES:
            for part in PARTS:
                if part != "field":         # the board has its own tile of it
                    self.assertFalse((f.parent / "markup" / f"{part}.html").exists() or (f.parent / "instruments" / f"{part}.html").exists(), f"{f.parent.name}/{part}")

    def test_a_look_with_a_theme_draws_each_part_of_the_base(self):
        waits = board_each.undrawn(UI)
        for f in THEMES:
            self.assertEqual(sorted(set(PARTS) & set(waits.get(f.parent.name, []))), [], f.parent.name)


# what the script of a part writes on it, for a drawing to read: how far a slider is (slider.js), how large a ball is and how much of it is there (sphere.js)
WRITTEN = {"--at", "--sphere-grip", "--sphere-in"}
# names for the art of a theme: the base keeps them empty and draws nothing with them, so a theme must
ART = {"--a-art-1", "--a-art-2", "--a-art-room"}


class Values(unittest.TestCase):
    """A theme from values alone: names of the base, by day and by night, each from the tokens of the look."""
    @staticmethod
    def wrong(css: str, own: set[str]) -> list[str]:
        there, out = {p for _, body, _ in flat((DRAW / "names.css").read_text("utf-8")) for p, _ in pairs(body)}, []
        for head, body in take.rules(css):
            if (name := bare(head).strip()) not in (":root", '[data-mode="dark"]', '[data-mode="light"]') or body is None:
                out.append(f"a rule for {name}")
            else:
                out += [f"no name: {p}" for p, _ in pairs(body) if p not in there] + [f"no token: {n}" for n in re.findall(r"var\((--[\w-]+)", body) if n not in own | there]
        return out + [f"a colour of its own: {c}" for c in COLOUR.findall(bare(css))]

    def test_ten_themes_are_values_and_nothing_else(self):
        self.assertEqual(len(VALUES) + len(NAMES_ALONE), 10)
        for f in [*VALUES, *NAMES_ALONE]:
            with self.subTest(theme=f.parent.name):
                self.assertEqual(self.wrong(f.read_text("utf-8"), set(re.findall(r"(--[\w-]+):", (f.parent / "design/tokens.css").read_text("utf-8")))), [])
                self.assertNotEqual((f.parent / "theme.css").exists(), (f.parent / "values.css").exists(), "one of the two")

    def test_the_check_finds_a_drawing(self):
        for css in ('[data-part="tag"] { color: red; }', ":root { --a-inc: 1; }", ":root { --a-ink: var(--none); }", ":root { --a-ink: #123456; }", ":root { padding: 0; }", '@media print { :root { --a-ink: var(--fg); } }'):
            self.assertEqual(len(self.wrong(css, {"--fg"})), 1, css)
        self.assertEqual(self.wrong(':root { --a-ink: var(--fg); } [data-mode="dark"] { --a-line: var(--a-ink); }', {"--fg"}), [])

    def test_take_gives_such_a_look_the_parts_of_the_base_and_leaves_its_own(self):
        class Here:
            name, there = "here", {f"ui/{p.relative_to(UI).as_posix()}" for d in ("lib", "concepts", "fronts") for p in (UI / d).rglob("*") if p.is_file()}
            read = staticmethod(lambda n: (UI.parent / n).read_bytes())
        for f in VALUES:
            got = take.look_of(f.parent.name, ["radar", "dial", "form", "pager"], Here)          # an instrument that draws on a canvas, one that does not, a component of the base alone, one that the look drew by hand
            css = got["look/look.css"].decode()
            with self.subTest(theme=f.parent.name):
                self.assertNotIn(b"data-cell", got["look/markup/form.html"])
                for part in ("radar", "dial", "pager"):
                    self.assertNotIn(b"data-cell", got[f"look/markup/{part}.html"])
                # an older page has them in a cell, so what the look drew itself comes too
                self.assertIn('div:where([data-cell="radar"])', css)
                self.assertIn(b"export const look", got["look/radar.js"])
                self.assertIn(take.weighed(re.sub(r"var\(--(?!a-)", "var(--theme-", f.read_text("utf-8")), theme=True), css)


class Base(unittest.TestCase):
    def test_each_component_has_moved(self):
        """AR-22: a client changes one line, and that is true for each component. Each markup of the library has a drawing in the base, and a theme with a theme.css has none by hand."""
        there = {f.name.split(".")[0] for folder in ("parts", "instruments") for f in (UI / "lib" / folder).glob("*.html")}
        drawn = {f.stem for f in DRAW.glob("*.css")}
        # the meter stands in the fader alone, and night-light is a part of the look of a page
        self.assertEqual(sorted(there - drawn - {"meter"}), [])
        tiles = set(re.findall(r'data-tile="([\w-]+)"', (UI / "gallery" / "board_form.html").read_text("utf-8"))) - drawn      # four tiles of a form are made of components that have moved
        self.assertEqual((len(take.SHARED), len(tiles)), (70, 4), tiles)
        self.assertEqual(sorted(take.SHARED - drawn), [])
        for theme in THEMES:
            for folder in ("markup", "instruments"):
                self.assertEqual([f.name for f in (theme.parent / folder).glob("*")], [], theme)

    def test_the_default_drawing_is_made_of_names(self):
        for part in PARTS:
            css = (DRAW / f"{part}.css").read_text("utf-8")
            with self.subTest(part=part):
                self.assertEqual(COLOUR.findall(bare(css)), [])
                for name, body, _ in flat(css):
                    self.assertNotRegex(name, r"(?<![\w-])\.[A-Za-z]", "the base knows no class")
                    for prop, value in pairs(body):
                        if prop in ("font", "font-family", "font-size"):
                            self.assertTrue("var(--a-" in value or value == "inherit", f"{name} {{ {prop}: {value} }}")

    def test_the_markup_has_no_class(self):
        for part in PARTS:
            self.assertNotIn(" class=", (UI.parent / take.bare_of(part, FILES)).read_text("utf-8"), part)

    def test_each_name_is_used(self):
        used = "".join(f.read_text("utf-8") for f in [*DRAW.glob("*.css"), *(UI / "lib").glob("*.css")]) + board_each.places(UI)
        names = {p for _, body, _ in flat((DRAW / "names.css").read_text("utf-8")) for p, _ in pairs(body)}
        # core.js reads --a-art, and a theme takes one of the arrangements: --a-sheet-plan: var(--a-plan-side)
        used += "".join(f"var({n})" for n in re.findall(r"getPropertyValue\('(--a-[\w-]+)'\)", (UI / "lib" / "core.js").read_text("utf-8"))) + "".join(f"var(--a-plan-{n})" for n in ("line", "stack", "side"))
        self.assertEqual(sorted(n for n in names if f"var({n})" not in used and f"var({n}," not in used), sorted(ART))
        for n in ART:
            self.assertTrue(any(f"var({n})" in f.read_text("utf-8") for f in THEMES), n)

    def test_a_rule_for_a_table_alone_reaches_no_work_table(self):
        """A work table has a table in it, and a drawing of its own. A rule for the table alone made the names of six others italic in one look (AR-22.1)."""
        loose = lambda css: [one for name, _, _ in flat(css) for one in take.apiece(name) if '[data-part="table"]' in one and "work-table" not in one]
        self.assertEqual(loose('[data-part="table"] caption { color: red; } [data-part="work-table"] > [data-part="table"] { color: red; }'), ['[data-part="table"] caption'])
        for f in [*DRAW.glob("*.css"), *THEMES]:
            self.assertEqual(loose(f.read_text("utf-8")), [], f)

    def test_the_board_has_the_code_of_take_py(self):
        ours, theirs = ((UI / f).read_text("utf-8") for f in ("take.py", "gallery/board_base.py"))
        for begins, ends in (("# ---- the base: one markup", "def look_of("), ("def rules(css: str):", "def begun(")):
            block = ours[ours.index(begins):ours.index(ends, ours.index(begins))].rstrip()
            self.assertGreater(len(block), 500)
            self.assertIn(block + "\n", theirs)

    def test_the_strip_over_the_app_brings_the_cells_of_a_message(self):
        self.assertEqual(take.drawings(["app-message"]), ["message-to-close", "app-message"])

    def test_the_weight(self):
        """A look wins over the base and a rule of a page with one element does not win, in a page and in a shadow root."""
        css = '[data-part="tag"]:hover::before, a:not(:is(b, i)) { color: var(--a-ink); } :root { --a-ink: red; } [data-size="dense"] { --a-dense: 1; }'
        self.assertEqual(take.weighed(css).split("\n")[0], f':root:root :where([data-part="tag"]:hover){take.APART}::before, :root:root :where(a:not(:is(b, i))){take.APART} {{ color: var(--a-ink); }}')
        self.assertIn(':root:root:root :where([data-part="tag"]', take.weighed(css, theme=True))
        self.assertIn(":where(:root, [data-mode], [data-size]) {", take.weighed(css))
        self.assertIn(":where(:root, [data-size]) { --x: 0; }", take.weighed(":root, [data-size] { --x: 0; }"))
        self.assertIn("[data-cell]:has(> [data-place]), :host([data-size]) [data-cell]:has(> [data-place]) { --x: 0; }", take.weighed(":root, [data-size] { --x: 0; }", page=False))
        inner = take.weighed(css, page=False)
        self.assertTrue(inner.startswith('[data-cell]:has(> [data-place]) :where([data-part="tag"]:hover)::before'), inner)
        self.assertIn(':host([data-size="dense"]) [data-cell]:has(> [data-place]) {', inner)
        self.assertNotRegex(inner, r"(?m)^:host(\([^)]*\))? \{", "a name on the host is a name on each element of the board")


if __name__ == "__main__":
    unittest.main()
