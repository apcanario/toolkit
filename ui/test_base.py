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

DRAW = UI / "lib" / "draw"
THEMES = sorted(f for folder in ("fronts", "concepts") for f in UI.glob(f"{folder}/*/theme.css"))      # not lib/draw/theme.css, the button for day and night
VALUES = sorted(UI.glob("*/*/values.css"))     # a look that gives names and no drawing
PARTS = [f.stem for f in sorted(DRAW.glob("*.css")) if f.stem != "names"]
FILES = {f"ui/{f.relative_to(UI).as_posix()}" for f in (UI / "lib").rglob("*.html")}
# where a thing stands and how large it is. A sign that a look draws in ::before or ::after is a drawing and is free
LAYOUT = re.compile(r"display|position|float|order|inset(-.+)?|top|right|bottom|left|z-index|flex(-.+)?|grid(-.+)?|gap|(row|column)-gap|(place|align|justify)-.+|(min-|max-)?(width|height|inline-size|block-size)|aspect-ratio|margin(-.+)?|padding(-.+)?|overflow(-[xy])?|box-sizing|contain(er)?(-.+)?|columns?|vertical-align|zoom|scale|translate|transform")
COLOUR = re.compile(r"#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\((?!from var\(--a-)")      # one that is made from a name is no colour of its own
bare = lambda css: re.sub(r"/\*.*?\*/", "", css, flags=re.S)


def flat(css: str, inside: str = ""):
    """(selector, what is in the braces, the comments before it) of each rule, those in @media too."""
    for head, body in take.rules(css):
        name = bare(head).strip()
        if body is None or name.startswith(("@keyframes", "@font-face", "@property")):
            continue
        if name.startswith("@"):
            yield from flat(body, head)
        else:
            yield name, body, inside + head


def pairs(body: str) -> list:
    return [(p.strip(), v.strip()) for p, _, v in (one.partition(":") for one in re.split(r";(?![^(]*\))", bare(body))) if v]


def laid_out(css: str) -> tuple[list, list]:
    """(what a theme lays out with no reason, what it lays out with one): `/* layout: <why> */` stands before the rule or in it."""
    wrong, said = [], []
    for name, body, before in flat(css):
        if "{" in bare(body):
            wrong.append(f"{name}: a rule in a rule: write each one alone")
            continue
        # --high of a count is its height: a theme gives the names of the base and those that a state changes, and no other
        wrong += [f"{name} {{ {p}: {v} }}" for p, v in pairs(body) if p.startswith("--") and not p.startswith("--a-") and p not in ("--fill", "--on-fill", "--tint", "--sign", "--sign-ink")]
        if name == ":root" or all(re.search(r"::(before|after|placeholder|marker|backdrop)$", s.strip()) for s in name.split(",")):
            continue
        for prop, value in pairs(body):
            if LAYOUT.fullmatch(prop):
                (said if re.search(r"/\*\s*layout: \S.{7,}?\*/", before + body, re.S) else wrong).append(f"{name} {{ {prop}: {value} }}")
    return wrong, said


class Themes(unittest.TestCase):
    def test_a_theme_leaves_the_layout_to_the_base(self):
        for f in THEMES:
            wrong, said = laid_out(f.read_text("utf-8"))
            with self.subTest(theme=f.parent.name):
                self.assertEqual(wrong, [], "the layout stands one time, in the base. A theme that must: /* layout: why */ before the rule")
            if said:
                print(f"{f.parent.name}: {len(said)} with a reason")

    def test_a_name_of_the_base_is_given_one_time(self):
        # two rows that take one name: the later value wins, and the part of the first one is drawn wrong (AR-31: the QR code and the coloured code)
        names = [p for head, body, _ in flat((DRAW / "names.css").read_text("utf-8")) if head == ":root" for p, _ in pairs(body)]
        self.assertEqual(sorted({p for p in names if names.count(p) > 1}), [])

    def test_the_check_finds_a_layout(self):
        for css in ('[data-part="tag"] { padding: 4px; }', '@media (hover: hover) { [data-part="tag"]:hover { display: block; } }', '/* layout: no */ [data-part="tag"] { gap: 1px; }', '[data-part="tag"]::before, [data-part="tag"] { width: 1px; }', '[data-part="count"] { --high: 40px; }', '[data-part="tag"] { & > [data-el="words"] { padding: 9px; } }'):
            self.assertEqual(len(laid_out(css)[0]), 1, css)
        for css in ('/* layout: the band of this look goes to the edge */ [data-part="tag"] { margin: 0; }', '[data-part="tag"]::before { width: 4px; }', '[data-part="tag"] { color: red; }', ":root { --a-hit: 48px; }"):
            self.assertEqual(laid_out(css)[0], [], css)

    def test_a_theme_gives_names_that_are_there(self):
        there = {p for _, body, _ in flat((DRAW / "names.css").read_text("utf-8")) for p, _ in pairs(body)}
        for f in THEMES:
            css = f.read_text("utf-8")
            given = {p for _, body, _ in flat(css) for p, _ in pairs(body) if p.startswith("--a-")}
            with self.subTest(theme=f.parent.name):
                self.assertEqual(sorted(given - there), [])
                self.assertEqual(COLOUR.findall(bare(css)), [], "a colour is a token of the look")
                own = set(re.findall(r"(--[\w-]+):", (f.parent / "design/tokens.css").read_text("utf-8")))
                self.assertEqual(sorted(set(re.findall(r"var\((--[\w-]+)", bare(css))) - own - there), [], "a name that nobody gives")

    def test_a_part_of_the_base_has_no_markup_in_a_look(self):
        for f in THEMES:
            for part in PARTS:
                if part != "field":         # the board has its own tile of it
                    self.assertFalse((f.parent / "markup" / f"{part}.html").exists() or (f.parent / "instruments" / f"{part}.html").exists(), f"{f.parent.name}/{part}")

    def test_a_look_with_a_theme_draws_each_part_of_the_base(self):
        waits = board_each.undrawn(UI)
        for f in THEMES:
            self.assertEqual(sorted(set(PARTS) & set(waits.get(f.parent.name, []))), [], f.parent.name)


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
        self.assertEqual(len(VALUES), 10)
        for f in VALUES:
            with self.subTest(theme=f.parent.name):
                self.assertEqual(self.wrong(f.read_text("utf-8"), set(re.findall(r"(--[\w-]+):", (f.parent / "design/tokens.css").read_text("utf-8")))), [])
                self.assertFalse((f.parent / "theme.css").exists(), "one of the two")

    def test_the_check_finds_a_drawing(self):
        for css in ('[data-part="tag"] { color: red; }', ":root { --a-inc: 1; }", ":root { --a-ink: var(--none); }", ":root { --a-ink: #123456; }", ":root { padding: 0; }", '@media print { :root { --a-ink: var(--fg); } }'):
            self.assertEqual(len(self.wrong(css, {"--fg"})), 1, css)
        self.assertEqual(self.wrong(':root { --a-ink: var(--fg); } [data-mode="dark"] { --a-line: var(--a-ink); }', {"--fg"}), [])

    def test_take_gives_such_a_look_the_parts_of_the_base_and_leaves_its_own(self):
        class Here:
            name, there = "here", {f"ui/{p.relative_to(UI).as_posix()}" for d in ("lib", "concepts", "fronts") for p in (UI / d).rglob("*") if p.is_file()}
            read = staticmethod(lambda n: (UI.parent / n).read_bytes())
        for f in VALUES:
            got = take.look_of(f.parent.name, ["dial", "form", "pager"], Here)          # an instrument, one of the base, one that the look draws by hand
            css = got["look/look.css"].decode()
            with self.subTest(theme=f.parent.name):
                self.assertNotIn(b"data-cell", got["look/markup/form.html"])
                self.assertIn(b'data-cell="pager"', got["look/markup/pager.html"])
                self.assertIn(b'data-cell="dial"', got["look/markup/dial.html"])
                self.assertIn(take.weighed(re.sub(r"var\(--(?!a-)", "var(--theme-", f.read_text("utf-8")), theme=True), css)


class Base(unittest.TestCase):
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
        self.assertEqual(sorted(n for n in names if f"var({n})" not in used and f"var({n}," not in used), [])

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
