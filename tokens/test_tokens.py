import copy
import io
import json
import re
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE / "trial")]

import compare  # noqa: E402
import contrast  # noqa: E402
import extract  # noqa: E402
import showcase  # noqa: E402

CSS = (HERE / "fixtures" / "theme.css").read_text(encoding="utf-8")


def quiet(fn, argv):
    out = io.StringIO()
    with redirect_stdout(out), redirect_stderr(out):
        code = fn(argv)
    return code, out.getvalue()


def token(doc, set_name, name):
    return doc["sets"][set_name]["primitive"][name]


class Extract(unittest.TestCase):
    def setUp(self):
        self.doc = extract.build_document(CSS)

    def test_sets_and_targets(self):
        self.assertEqual(list(self.doc["sets"]), ["light", "dark", "min-width-768px", "topo-g20"])
        targets = self.doc["$extensions"][extract.NS]["targets"]
        self.assertEqual([t["set"] for t in targets].count("dark"), 2)
        self.assertEqual(set(self.doc["sets"]["dark"]["primitive"]), {"ground", "ink"})

    def test_values_are_in_the_format(self):
        self.assertEqual(token(self.doc, "light", "ink")["$value"]["colorSpace"], "srgb")
        self.assertEqual(token(self.doc, "light", "s4")["$value"], {"value": 16, "unit": "px"})
        self.assertEqual(token(self.doc, "light", "breath")["$value"], {"value": 8, "unit": "s"})
        self.assertEqual(token(self.doc, "light", "sans")["$value"][1], "Arial Narrow")
        self.assertEqual(token(self.doc, "light", "lift")["$type"], "shadow")
        self.assertEqual(token(self.doc, "light", "gap"), {"$type": "dimension", "$value": "{primitive.s4}"})
        self.assertEqual(token(self.doc, "light", "pad")["$type"], "string")

    def test_only_primitive_and_pairs_as_declared(self):
        self.assertEqual({tier for t in self.doc["sets"].values() for tier in t}, {"primitive"})
        self.assertEqual(self.doc["$extensions"][extract.NS]["pairs"],
                         [{"fg": "ink", "bg": "ground"}, {"fg": "hi", "bg": "hi-bg"}])

    def test_hard_coded_value_with_no_token_is_listed(self):
        planted = CSS + ".x { color: #123456; margin: 13px; padding: 16px; border-color: #FF5A1F; }\n"
        found = {r["value"] for r in extract.audit(planted, extract.build_document(planted))}
        self.assertEqual(found, {"#123456", "13px"})

    def test_report_proposes_a_semantic_name(self):
        text = extract.report(CSS, self.doc, "theme.css")
        self.assertIn("color.text.ink", text)
        self.assertIn("0 distinct values.", text)

    def test_cli_does_not_overwrite(self):
        with tempfile.TemporaryDirectory() as d:
            argv = [str(HERE / "fixtures" / "theme.css"), "--out", d]
            self.assertEqual(quiet(extract.main, argv)[0], 0)
            self.assertEqual(quiet(extract.main, argv)[0], 2)
            self.assertEqual(quiet(extract.main, argv + ["--force"])[0], 0)
            self.assertEqual(quiet(extract.main, ["--check", f"{d}/tokens.json"]), (0, "PASS\n"))


class Validate(unittest.TestCase):
    def setUp(self):
        self.doc = extract.build_document(CSS)

    def assert_error(self, part):
        errors = extract.validate(self.doc)
        self.assertTrue(any(part in e for e in errors), errors)

    def test_clean(self):
        self.assertEqual(extract.validate(self.doc), [])

    def test_component_points_at_primitive(self):
        self.doc["sets"]["light"]["component"] = {"card": {"$type": "color", "$value": "{primitive.ink}"}}
        self.assert_error("never points at a primitive")

    def test_component_points_at_semantic(self):
        self.doc["sets"]["light"]["semantic"] = {"text": {"$type": "color", "$value": "{primitive.ink}"}}
        self.doc["sets"]["light"]["component"] = {"card": {"$type": "color", "$value": "{semantic.text}"}}
        self.assertEqual(extract.validate(self.doc), [])

    def test_edited_value_with_old_spelling(self):
        token(self.doc, "light", "ink")["$value"] = extract.parse_color("#000000")
        self.assert_error("does not match $value")

    def test_override_without_spelling(self):
        del token(self.doc, "dark", "ink")["$extensions"]
        self.assert_error("must store one too")

    def test_theme_with_a_new_name(self):
        self.doc["sets"]["dark"]["primitive"]["new"] = {"$type": "string", "$value": "x"}
        self.assert_error("same names")

    def test_type_outside_the_subset(self):
        token(self.doc, "light", "pad")["$type"] = "typography"
        self.assert_error("not in the subset")


class Contrast(unittest.TestCase):
    def setUp(self):
        self.doc = extract.build_document(CSS)
        self.pairs = self.doc["$extensions"][extract.NS]["pairs"]
        self.pairs[:] = [{"fg": "ink", "bg": "ground"}]

    def test_pass_in_both_themes(self):
        lines, failed = contrast.check(self.doc)
        self.assertEqual((len(lines), failed), (2, 0), lines)

    def test_planted_pair_under_4_5_fails(self):
        self.pairs.append({"fg": "hi", "bg": "ground"})
        lines, failed = contrast.check(self.doc)
        self.assertEqual(failed, 1, lines)  # orange passes on the dark ground, not on the light one
        self.assertIn("FAIL light --hi on --ground: 2.64", "\n".join(lines))
        with tempfile.TemporaryDirectory() as d:
            path = Path(d, "t.json")
            path.write_text(json.dumps(self.doc))
            self.assertEqual(quiet(contrast.main, [str(path)])[0], 1)

    def test_known_ratio(self):
        self.assertAlmostEqual(contrast.ratio([0, 0, 0], [1, 1, 1]), 21.0)

    def test_transparent_ground_must_be_declared(self):
        self.pairs[:] = [{"fg": "ink", "bg": "hi-bg"}]
        self.assertEqual(contrast.check(self.doc)[1], 2)
        self.pairs[0]["under"] = "ground"
        self.assertEqual(contrast.check(self.doc)[1], 0)

    def test_no_pairs_and_unknown_name_fail(self):
        self.pairs[:] = []
        self.assertEqual(contrast.check(self.doc)[1], 1)
        self.pairs.append({"fg": "nope", "bg": "ground"})
        self.assertEqual(contrast.check(self.doc)[1], 2)


class Themes(unittest.TestCase):
    CSS = (HERE / "fixtures" / "dark-first.css").read_text(encoding="utf-8")

    def assert_dark_first(self, css, evidence):
        doc = extract.build_document(css)
        self.assertEqual(extract.base_of(doc), "dark")
        self.assertEqual(list(doc["sets"])[:2], ["dark", "light"])
        self.assertEqual(token(doc, "dark", "bg")["$value"]["hex"], "#0a0a0c")
        self.assertEqual(token(doc, "light", "bg")["$value"]["hex"], "#f6f6f8")
        self.assertEqual(extract.validate(doc), [])
        self.assertEqual(extract.warnings(doc), [])
        self.assertIn(evidence, extract.report(css, doc, "theme.css"))
        return doc

    def test_dark_first_by_color_scheme(self):
        doc = self.assert_dark_first(self.CSS, "set `dark`: color-scheme: dark")
        self.assertEqual([t["set"] for t in doc["$extensions"][extract.NS]["targets"]], ["dark", "light", "light"])
        lines, failed = contrast.check(doc)
        self.assertEqual(([line.split()[1] for line in lines], failed), (["light", "dark"], 0))

    def test_dark_first_by_the_light_query_alone(self):
        self.assert_dark_first(self.CSS.replace("color-scheme: dark;", ""), "prefers-color-scheme block")

    def test_dark_first_by_the_switch_alone(self):
        css = self.CSS.replace("color-scheme: dark;", "")
        start = css.index("@media")
        self.assert_dark_first(css[:start] + css[css.index(':root[data-theme="light"]'):], "data-theme block")

    def test_one_dark_theme_by_luminance(self):
        doc = extract.build_document(":root{--bg:#111;--text:#eee}")
        self.assertEqual(list(doc["sets"]), ["dark"])
        self.assertEqual(extract.base_of(doc), "dark")

    def test_body_says_which_token_is_the_ground(self):
        css = ":root{--a:#fff;--b:#000} body{background:var(--b);color:var(--a)}"
        self.assertEqual(extract.base_of(extract.build_document(css)), "dark")

    def test_unknown_theme_has_a_neutral_name(self):
        css = ":root{--a:#111;--b:4px} .light{--a:#eee}"
        doc = extract.build_document(css)
        self.assertEqual(extract.base_of(doc), "base")
        self.assertEqual(list(doc["sets"]), ["base", "light"])
        self.assertIn("Unknown which theme", extract.report(css, doc, "theme.css"))
        self.assertEqual(extract.validate(doc), [])

    def test_a_block_named_like_the_base_stays_apart(self):
        doc = extract.build_document(":root{--bg:#fff;--ink:#000} .light{--ink:#222}")
        self.assertEqual(list(doc["sets"]), ["light", "light-2"])
        self.assertEqual(token(doc, "light", "ink")["$value"]["hex"], "#000000")

    def test_light_first_file_has_no_base_key(self):
        self.assertNotIn("base", extract.build_document(CSS)["$extensions"][extract.NS])

    def test_check_warns_on_a_file_made_before_and_does_not_fail(self):
        doc = self.assert_dark_first(self.CSS, "color-scheme")
        old = {"sets": {"light": doc["sets"]["dark"], "dark": doc["sets"]["light"]},
               "$extensions": {extract.NS: {"targets": [], "pairs": []}}}
        with tempfile.TemporaryDirectory() as d:
            path = Path(d, "t.json")
            path.write_text(json.dumps(old))
            code, out = quiet(extract.main, ["--check", str(path)])
        self.assertEqual(code, 0, out)
        self.assertIn("warning: set 'light' holds a dark theme (--bg is darker than --fg)", out)


class Showcase(unittest.TestCase):
    CSS = (HERE / "fixtures" / "dark-first.css").read_text(encoding="utf-8")

    def setUp(self):
        self.doc = extract.build_document(self.CSS)

    def test_both_themes_declared_pair_and_no_script(self):
        out = showcase.page(self.doc, "Demo")
        self.assertNotIn("<script", out)
        self.assertNotIn(" style=", out)
        self.assertIn("light and dark side by side", out)
        self.assertIn("#0a0a0c", out)
        self.assertIn("passes 4.5", out)
        self.assertIn("prefers-color-scheme:dark", out)

    def test_captions_over_the_two_columns_and_type_before_colour(self):
        body = showcase.render(self.doc, "Demo")[0]
        self.assertIn('<p class="sx-caption">Light</p>', body)
        self.assertIn('<p class="sx-caption">Dark</p>', body)
        self.assertLess(body.index("<h2>Type</h2>"), body.index("<h2>Colour</h2>"))

    def test_one_value_applies_and_a_pair_has_single_spaces(self):
        css = ":root{--bg:#fff;--fg:#000} .a{--x:1px} /* @pairs --fg/--bg */"
        body = showcase.render(extract.build_document(css), "Demo")[0]
        self.assertIn("1 more value applies to one component or one screen size. It is in the file", body)
        self.assertIn('<ul class="sx-plain"><li><code>fg</code> on <code>bg</code>', body)
        two = showcase.render(extract.build_document(css + " .b{--y:2px}"), "Demo")[0]
        self.assertIn("2 more values apply to", two)

    def test_sizes_that_say_type_are_the_scale_largest_first(self):
        css = (":root{--bg:#fff;--fg:#000;--text-xs:.65rem;--text-3xl:3rem;--font-size-m:16px;--heading:32px;"
               "--sp-1:4px;--text-gap:8px;--body-pad:2px;--space-2:6px}")
        body, own = showcase.render(extract.build_document(css), "Demo")
        scale = body[body.index('class="sx-scale"'):body.index("<h2>Colour</h2>")]
        self.assertEqual(re.findall(r'<p class="sx-name">([\w-]+) ', scale), ["text-3xl", "heading", "font-size-m", "text-xs"])
        self.assertIn("(10.4px). Shown at 11px.", scale)
        self.assertIn(".sx-ts-0{font-size:48px;}", own)
        self.assertIn(".sx-ts-3{font-size:11px;}", own)
        self.assertNotIn("names no type sizes", body)
        spacing = body[body.index("<h3>Spacing</h3>"):body.index("<h3>Radius</h3>")]
        self.assertEqual(re.findall(r"<li><code>([\w-]+)</code>", spacing), ["sp-1", "text-gap", "body-pad", "space-2"])

    def test_a_ground_of_a_declared_pair_is_not_called_not_for_text(self):
        css = ":root{--bg:#fff;--fg:#000;--work:#cf0} /* @pairs --fg/--bg --fg/--work */"
        body = showcase.render(extract.build_document(css), "Demo")[0]
        self.assertNotIn("not for text", body)
        self.assertIn(">surface</span>", body)

    def test_a_long_list_of_pairs_shows_the_count_and_the_failures(self):
        css = ":root{--bg:#fff;--faint:#ccc;" + "".join(f"--c{i}:#000;" for i in range(13)) + "} /* @pairs --faint/--bg "
        css += " ".join(f"--c{i}/--bg" for i in range(13)) + " */"
        body = showcase.render(extract.build_document(css), "Demo")[0]
        self.assertIn("14 checks of the file&#x27;s pairs: 13 pass, 1 fails.", body)
        self.assertLess(body.index("<code>faint</code> on"), body.index("<summary>All 14 checks</summary>"))

    def test_colours_that_pairs_name_are_the_main_ones(self):
        css = (":root{--bg:#fff;--fg:#000;" + "".join(f"--old{i}:#123;" for i in range(8)) +
               "--accent-red:#900;--accent-blue:#009;--accent-teal:#066} /* @pairs --fg/--bg --accent-teal/--bg --fg/--accent-red */")
        doc = extract.build_document(css)
        base = showcase.themes(doc)[0]
        found = showcase.main_colours(doc, base, list(base.named))
        self.assertEqual(found[:2], ["accent-teal", "accent-red"])
        self.assertEqual(len(found), 6)
        self.assertIn("accent: 1 colour", showcase.render(doc, "Demo")[0])

    def test_the_sample_needs_font_and_accent(self):
        self.assertNotIn("sx-sample", showcase.render(self.doc, "Demo")[0])
        css = ':root{--bg:#fff;--fg:#000;--accent:#900;--card:#eee;--line:#ddd;--faint:#eee;--r:6px;--sans:"A B",serif}'
        body, own = showcase.render(extract.build_document(css), "Demo")
        self.assertIn("sx-sample", body)
        self.assertIn("own bg, fg and accent, and its font", body)
        self.assertIn("--sx-r:6px", own)
        self.assertIn(">surface</span>", body)
        self.assertIn(">line</span>", body)
        self.assertEqual(body.count(">not for text</span>"), 1)   # --faint alone: its name says nothing

    def test_only_surfaces_and_main_colours_are_open(self):
        css = ":root{--bg:#fff;--fg:#000;" + "".join(f"--c{i}:#{i}{i}{i};" for i in range(9)) + "}"
        body = showcase.render(extract.build_document(css), "Demo")[0]
        self.assertIn("<summary>3 more colours</summary>", body)

    def test_a_failing_pair_is_shown_as_failing(self):
        doc = extract.build_document(":root{--bg:#fff;--fg:#000;--faint:#ccc} /* @pairs --faint/--bg */")
        body = showcase.render(doc, "Demo")[0]
        self.assertIn("1.60:1, fails 4.5", body)

    def test_no_pair_and_no_ground_are_said(self):
        doc = extract.build_document(":root{--a:#111;--b:#eee}")
        body, css = showcase.render(doc, "Demo")
        self.assertIn("declares no pair", body)
        self.assertIn("does not say which colour is the ground", body)
        self.assertIn("not measured", body)
        self.assertEqual(css, "")
        chosen = showcase.render(doc, "Demo", ground="b", text="a")[0]
        self.assertIn("For this page it is b, with a as text.", chosen)
        self.assertNotIn("not measured", chosen)

    def test_a_file_made_before_is_labelled_by_its_colours(self):
        old = {"sets": {"light": self.doc["sets"]["dark"], "dark": self.doc["sets"]["light"]},
               "$extensions": {extract.NS: {"targets": [], "pairs": []}}}
        self.assertEqual([(t.label, t.set) for t in showcase.themes(old)], [("Light", "dark"), ("Dark", "light")])

    def test_nothing_from_the_file_reaches_css_or_html_raw(self):
        css = ':root{--bg:#fff;--fg:#000;--x:"</style><script>a()</script>";--f:"a;}body{x:1", serif}'
        out = showcase.page(extract.build_document(css), "<b>")
        self.assertNotIn("<script", out)
        self.assertNotIn("<b>", out)
        self.assertEqual(out.count("</style>"), 1)
        self.assertNotIn("body{x:1", out.split("</style>")[0])

    def test_a_file_that_check_refuses_is_refused(self):
        self.doc["sets"]["dark"]["primitive"]["bg"]["$type"] = "typography"
        with self.assertRaises(ValueError):
            showcase.render(self.doc, "Demo")


class Compare(unittest.TestCase):
    def test_order_and_spaces_do_not_count(self):
        self.assertEqual(compare.compare(":root{--a: f(1px, 2px);--b:1px}",
                                         ":root {\n --b: 1px;\n --a: f( 1px,2px );\n}"), [])

    def test_a_changed_or_missing_value_counts(self):
        self.assertEqual(len(compare.compare(":root{--a:.5;--b:1px}", ":root{--a:0.5}")), 2)
        self.assertEqual(compare.compare(":root{--a:.5}", ":root{--a:0.5}", by_value=True), [])


if __name__ == "__main__":
    unittest.main()
