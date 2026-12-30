"""The build of the switchboard: the order, the pieces for a site with its own frame, the foundations and the records."""
import json
import re
import shutil
import sys
import tempfile
import unittest
from dataclasses import replace
from pathlib import Path

UI = Path(__file__).resolve().parent
sys.path.insert(0, str(UI / "gallery"))
import board_base  # noqa: E402
import board_build  # noqa: E402
import board_each  # noqa: E402
import board_foundations  # noqa: E402
import board_still  # noqa: E402


class Board(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        """A pinned copy, as a site has it: no Node, no front_tokens.py, tokens/ beside ui/."""
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        cls.top = Path(tmp.name)
        cls.ui = cls.top / "ui"
        for folder in ("lib", "fronts", "concepts", "each"):
            if (UI / folder).is_dir():
                shutil.copytree(UI / folder, cls.ui / folder)
        (cls.ui / "gallery").mkdir()
        (cls.top / "tokens").mkdir()
        for name in ("showcase.py", "contrast.py", "extract.py"):
            shutil.copyfile(UI.parent / "tokens" / name, cls.top / "tokens" / name)
        for name in [*(UI / "gallery").glob("board*"), UI / "gallery" / "frame.css", UI / "gallery" / "page.css", UI / "gallery" / "records.json"]:
            shutil.copyfile(name, cls.ui / "gallery" / name.name)
        cls.board = board_build.read(cls.ui, check=False)

    def test_the_order_is_the_one_of_board_json_and_a_new_folder_is_last(self):
        order = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))["looks"]
        concepts = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))["concepts"]
        self.assertEqual(len(set(order)), 10)
        self.assertEqual(list(self.board.looks), order + concepts, "the apps come first")
        self.assertEqual([n for n, k in self.board.looks.items() if k.invented], concepts)
        for folder, last in (("fronts", order), ("concepts", order + concepts)):
            shutil.copytree(self.ui / folder / last[-1], self.ui / folder / "aaa")
            try:
                self.assertEqual(list(board_build.read(self.ui, check=False).looks)[len(last)], "aaa", "last in its group")
            finally:
                shutil.rmtree(self.ui / folder / "aaa")

    def test_a_starter_is_no_look_of_the_board(self):
        self.assertTrue((self.ui / "concepts" / "starter" / "app.toml").exists())
        self.assertNotIn("starter", self.board.looks)

    def test_a_look_has_one_folder(self):
        shutil.copytree(self.ui / "fronts" / "ram", self.ui / "concepts" / "ram")
        try:
            with self.assertRaisesRegex(SystemExit, "ram is in ui/fronts/ and in ui/concepts/"):
                board_build.read(self.ui, check=False)
        finally:
            shutil.rmtree(self.ui / "concepts" / "ram")

    def test_a_concept_has_no_app_and_says_so(self):
        for name, look in self.board.looks.items():
            self.assertEqual(board_build.PUSHED in board_build.under(self.board, look), look.invented, name)
            if look.invented:
                self.assertEqual(set(look.app) & {"live", "source", "case"}, set(), name)
                self.assertEqual(look.app["new"], {"modes": [], "parts": []}, name)

    def test_a_pinned_copy_with_no_concepts_has_one_group(self):
        few = board_build.Board(self.board.ui, {n: k for n, k in self.board.looks.items() if not k.invented}, self.board.bare, "", "")
        self.assertNotIn(board_build.PLAYGROUND, board_build.switches(few))
        self.assertIn("--m:0;", board_build.dots(few))
        own = replace(self.board, looks={n: k for n, k in self.board.looks.items() if k.invented})
        self.assertNotIn('aria-label="Apps"', board_build.switches(own), "no group with nothing in it")

    def test_the_group_form_stays_away_in_a_look_that_does_not_draw_it(self):
        for name, look in self.board.looks.items():
            for tile, form in self.board.form.items():
                if form["desk"] and tile not in look.markup:  # a part of a desktop app that waits for its drawing
                    self.assertIn(tile, self.board.undrawn[name], name)
                    continue
                names = lambda text: sorted(board_build.re.findall(r'data-el="(\w+)"', text))
                self.assertEqual(names(board_still.dress(form["bare"], look.markup[tile])), names(form["bare"]), f"{name} {tile}")
        esc, ram = self.board.looks["esc"], self.board.looks["ram"]
        self.assertNotIn(" hidden>", board_build.form(self.board, ram, ""))
        plain = replace(ram, markup={p: m for p, m in ram.markup.items() if p not in self.board.form})
        self.assertIn('aria-labelledby="forms-name" hidden>', board_build.form(replace(self.board, looks={"esc": esc, "ram": plain}), plain, ""))
        self.assertEqual(board_build.form(replace(self.board, looks={"ram": plain}), plain, ""), "")

    def test_each_part_of_the_board_stands_one_time_in_the_group_of_its_contract(self):
        groups = json.loads((UI / "lib" / "groups.json").read_text("utf-8"))
        all_ = board_build.standing(self.board)
        self.assertEqual([(g, name) for g, name, _, _ in all_], list(groups.items()))
        self.assertEqual(sorted(n for _, _, tiles, _ in all_ for n in tiles), sorted([*self.board.bare, *self.board.form]))
        self.assertEqual(sorted(n for *_, played in all_ for n in played), sorted(self.board.played))
        at = {n: g for g, _, tiles, played in all_ for n in (*tiles, *played)}
        for name, want in {"dial": "inputs", "fader": "inputs", "number-drag": "inputs", "slider": "inputs", "text-field": "inputs", "form-buttons": "actions", "harmony-pad": "music", "handpan": "music", "toast": "feedback"}.items():
            self.assertEqual(at[name], want, name)
        esc = self.board.looks["esc"]
        page, still = board_build.groups(self.board, esc, ""), board_build.groups(self.board, esc, "", play=False)
        self.assertEqual(page.count('class="sound"'), 2, "the inputs and the music sound")
        for gone in ('class="sound"', 'class="played"', 'id="group-music"'):
            self.assertNotIn(gone, still, "a page with no script for them")
        self.assertIn('id="group-inputs"', still)

    def test_no_part_and_no_look_has_a_name_that_the_frame_styles_for_itself(self):
        """frame.css is in the root of each instrument too: a rule for [data-name] once moved seven of them."""
        shared = {"data-cell", "data-item", "data-grid", "data-form", "data-part", "data-mode"}
        own = set(board_build.re.findall(r"\[(data-[\w-]+)", board_build.small((UI / "gallery" / "frame.css").read_text("utf-8")))) - shared
        self.assertTrue(own)
        self.assertEqual({n for n in own if not n.startswith("data-board")}, set())
        for folder in ("lib", "fronts", "concepts"):
            for f in (UI / folder).rglob("*"):
                if f.suffix in (".html", ".js", ".css", ".json"):
                    self.assertNotIn("data-board", f.read_text("utf-8"), f)

    def test_a_tile_that_a_look_does_not_draw_stays_away(self):
        esc = self.board.looks["esc"]
        few = replace(esc, markup={p: m for p, m in esc.markup.items() if p != "table"})
        self.assertIn('<div data-item="table" data-board-plain style="display:none">', board_build.groups(self.board, few, ""))
        self.assertNotIn("display:none", board_build.groups(self.board, esc, "").split("<div data-board>")[1].split("data-cell")[0])

    def test_a_part_that_waits_for_its_drawing_keeps_its_tile_and_says_so(self):
        ram, rcl = self.board.looks["ram"], self.board.looks["rcl"]      # ram has no theme.css, so it draws none of these
        for look, off in ((ram, True), (rcl, False)):
            page = board_build.groups(self.board, look, "")
            for n in ("menu", "popover", "tooltip", "toolbar", "form", "combobox", "tag", "multiselect", "top-bar", "side-nav", "breadcrumbs", "many-tabs", "pagination", "dialog", "side-panel", "progress", "waiting", "nothing-here", "work-table", "pick-rows", "act-on-many", "table-bar", "record-facts", "state", "help-button", "split-button", "right-click", "field-extras", "number-field", "switch-field", "tag-field", "date-range", "range-slider", "edit-in-place", "upload", "page-head", "form-steps", "tree", "two-panes", "small-question", "open-rows", "own-columns", "cells-to-edit", "huge-table", "list-to-select", "move-by-hand", "count", "large-number", "history", "person", "cut-words", "message-to-close", "app-message", "several-notes", "grey-forms", "button-group", "time-field", "commands", "tour", "pick-in-levels", "product-menu", "error-page", "used-space"):
                hidden = ' style="display:none"'
                self.assertIn(f'<div data-item="{n}" data-board-plain><div data-board-undrawn{"" if off else hidden}><slot name="undrawn-{n}"></slot></div><div data-cell="{n}"{" data-board-waits" if off else ""}>', page)
                self.assertIn(f'<p class="undrawn" slot="undrawn-{n}">Not drawn yet in this look.</p>', page)
        self.assertIn("Not drawn yet</dt><dd>the dense size, act-on-many, any-colour, app-message, at-name, breadcrumbs, button-group, ", board_build.under(self.board, ram))
        self.assertNotIn("Not drawn yet", board_build.under(self.board, rcl))
        self.assertNotIn('data-cell="menu"', board_build.form(self.board, rcl, ""), "a page with the old calls shows the old order")

    def test_the_files_of_a_site(self):
        out = self.top / "site"
        board_build.write_files(self.board, out, {"esc": "<p>below</p>"})
        self.assertEqual(list(out.rglob("*.html")), [], "a page is the site's")
        self.assertEqual(json.loads((out / "esc" / "look.json").read_text("utf-8"))["under"], "<p>below</p>")
        for name, look in self.board.looks.items():
            page = (out / name / "page.css").read_text("utf-8")
            self.assertNotIn("data:", page)
            self.assertIn(f'"{name}/', page)
            for font in board_build.re.findall(r"url\((fonts/[^)]+)\)", page):
                self.assertTrue((out / name / font).is_file(), font)
            self.assertNotIn("@font-face", (out / name / "look.css").read_text("utf-8"))
        self.assertNotIn("$board", (out / "parts.js").read_text("utf-8").replace("$board_parts", ""))

    def test_no_piece_carries_css_of_its_own(self):
        look = self.board.looks["ram"]
        for text in (board_build.grid(self.board, look, ""), board_build.switches(self.board, "ram", lambda n: f"{n}/")):
            self.assertNotRegex(text, r"\sstyle=|<style|<script")

    def test_each_live_element_is_dressed_once(self):
        for name, look in self.board.looks.items():
            for part, bare in self.board.bare.items():
                names = lambda text: sorted(board_build.re.findall(r'data-el="(\w+)"', text))
                self.assertEqual(names(board_still.dress(bare, look.markup[part])), names(bare), f"{name} {part}")

    def test_the_foundations_say_both_modes_and_leave_nothing_out(self):
        for name, look in self.board.looks.items():
            data = board_foundations.foundations(look.folder)
            self.assertEqual(list(data), board_foundations.GROUPS)
            said = {n for c in data["colour"] for n in c["names"]}
            sets = json.loads((look.folder / "design" / "tokens.json").read_text("utf-8"))["sets"]
            colours = {n for tiers in sets.values() for group in tiers.values() for n, t in group.items() if not n.startswith("$") and t["$type"] == "color"}
            self.assertEqual(colours - said, set(), name)
            self.assertEqual(data["colour"][0]["role"], "ground")
            self.assertTrue(all(c["light"] and c["dark"] for c in data["colour"]), name)
            self.assertTrue(data["type"]["faces"], name)
        ram = board_foundations.foundations(self.board.looks["ram"].folder)
        self.assertEqual(ram["colour"][0], {"names": ["cream", "ground", "on-fill"], "role": "ground", "light": "#F1E9DA", "dark": "#0b0b0b", "contrast": {"light": 1.0, "dark": 1.0}})
        self.assertIn({"name": "text-focus", "css": "76px", "px": 76}, ram["type"]["sizes"])

    def test_an_instrument_wears_the_drawing_of_each_part_that_its_script_makes(self):
        kept = set(re.findall(r"'([\w-]+)'", re.search(r"const BY_SCRIPT = \[(.*?)\];", (UI / "gallery/board.js").read_text("utf-8"))[1]))
        made = {p for n in board_base.SHARED if (f := UI / f"lib/instruments/{n}.js").exists() for p in re.findall(r"\bpart: '([\w-]+)'", f.read_text("utf-8"))}
        self.assertEqual(kept, made)

    def test_the_records_are_the_sizes_of_the_files(self):
        kept, now = json.loads((UI / "gallery" / "records.json").read_text("utf-8")), self.board.records
        self.assertEqual({k: v for k, v in kept.items()}, now, "run python3 ui/gallery/board_build.py --one-file")
        self.assertEqual(now["library"]["lines"], sum(len(p.read_text("utf-8").splitlines()) for p in (UI / "lib").glob("*") if p.suffix in (".js", ".css") and p.stem in ("core", "lib", *self.board.bare)))


class Each(unittest.TestCase):
    """A component with a file of its own (ui/each/), and the board with few tiles."""
    @classmethod
    def setUpClass(cls):
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        cls.ui = Path(tmp.name) / "ui"
        for folder in ("lib", "fronts", "concepts", "gallery"):
            shutil.copytree(UI / folder, cls.ui / folder, ignore=shutil.ignore_patterns("out", "shots"))
        (cls.ui.parent / "tokens").mkdir()
        for name in ("showcase.py", "contrast.py", "extract.py"):
            shutil.copyfile(UI.parent / "tokens" / name, cls.ui.parent / "tokens" / name)
        name, lib = "night-light", cls.ui / "lib"
        for f in ("parts/tag.html", "parts/tag.json", "draw/tag.css", "tag.js"):  # as another component, with another name
            (lib / f.replace("tag", name)).write_text((lib / f).read_text("utf-8").replace('"tag"', f'"{name}"'), "utf-8")
        (lib / "sun.js").write_text("export const sun = 1;\n", "utf-8")
        (lib / f"{name}.js").write_text("import { sun } from './sun.js';\n" + (lib / f"{name}.js").read_text("utf-8"), "utf-8")
        (cls.ui / "each").mkdir()
        cls.own = cls.ui / "each" / f"{name}.json"
        cls.own.write_text(json.dumps({"word": "Night light", "height": 210, "states": "rest", "undrawn": ["ram"], "tile": 240, "place": "align-content: start;"}), "utf-8")
        cls.before, cls.board = board_build.read(check=False), board_build.read(cls.ui, check=False)

    def test_a_component_is_on_the_board_by_its_own_file_alone(self):
        new = set(self.board.form) - set(self.before.form)
        self.assertEqual(new, {"night-light"})
        self.assertEqual({k: self.board.form["night-light"][k] for k in ("word", "part", "desk")}, {"word": "Night light", "part": True, "desk": True})
        self.assertEqual({n for n, k in self.board.looks.items() if "night-light" in k.markup}, {f.parent.name for home in ("fronts", "concepts") for f in UI.glob(f"{home}/*/theme.css")})
        self.assertEqual({look for look, names in self.board.undrawn.items() if "night-light" in names}, {"ram"})
        self.assertIn('[data-board-tiles] > [data-item="night-light"] { min-height: 240px; }', self.board.frame)
        self.assertIn('[data-compare][data-compare="night-light"]', board_build.page_css(self.board))
        self.assertRegex(self.board.looks["rcl"].css, r'\[data-place="night-light"\][^{}]*\{ align-content: start; \}')
        script = board_build.script(self.board)
        self.assertLess(script.index("const $sun ="), script.index("const $night_light ="), "what it takes comes first")
        self.assertNotIn("$sun", board_build.script(self.before))
        # a component that a file takes comes with the page and in its order, or not at all: board.js names them all, and a page of the site has some of them, after the board
        board, lib = (self.ui / "gallery" / "board.js").read_text("utf-8"), self.ui / "lib"
        self.assertIn("import './sheet.js';", board)
        self.assertEqual(board_build.beside_core(lib / "core.js", [board], []), [])
        self.assertEqual([f.name for f in board_build.beside_core(lib / "core.js", [(lib / "night-light.js").read_text("utf-8")], [])], ["sun.js"])

    def test_a_component_stands_in_its_file_or_in_the_list(self):
        path = self.ui / "gallery" / "board.json"
        was = path.read_text("utf-8")
        self.addCleanup(path.write_text, was, "utf-8")
        path.write_text(was.replace('"desk": {', '"desk": {"night-light": "Night light", '), "utf-8")
        with self.assertRaisesRegex(SystemExit, "night-light: it has a file in ui/each/"):
            board_each.order(self.ui)

    def test_the_board_with_few_tiles_has_all_the_code_and_only_fewer_tiles(self):
        few = board_build.few(self.ui)
        less = board_build.fewer(self.board, few)
        self.assertEqual(set(self.board.form) - set(less.form), {n for n, f in self.board.form.items() if f["desk"]} - set(few))
        self.assertGreater(len(self.board.form) - len(less.form), 60)
        self.assertEqual((less.lib, less.frame, less.bare, less.played, less.records, less.undrawn), (self.board.lib, self.board.frame, self.board.bare, self.board.played, self.board.records, self.board.undrawn))
        self.assertEqual(board_build.script(less), board_build.script(self.board))
        for name, look in less.looks.items():
            self.assertEqual((look.css, look.faces), (self.board.looks[name].css, self.board.looks[name].faces))
            self.assertEqual(look.markup, {n: html for n, html in self.board.looks[name].markup.items() if n in less.bare or n in less.form})
        # so a new component makes this page no longer by a tile
        self.assertNotIn('<div data-item="night-light"', board_build.one_file(less))
        self.assertIn('<div data-item="night-light"', board_build.one_file(self.board))
        with self.assertRaisesRegex(SystemExit, "no such tile: button, nobody"):
            board_build.fewer(self.board, ["nobody", "button"])

    def test_a_tile_is_as_wide_with_fewer_tiles_as_with_all(self):
        """On a phone a small tile is half of a row beside another small one. What stood between them is left out with fewer tiles, and that makes no tile narrower (TK-58)."""
        wide = lambda board: re.findall(r'<div data-item="([\w-]+)" data-board-wide', board_build.groups(board, next(iter(board.looks.values())), ""))
        desk = [n for n, f in self.board.form.items() if f["desk"]]
        self.assertTrue(wide(self.board))
        for some in ([], board_build.few(self.ui), ["stars"], desk[::2], desk):
            self.assertEqual(wide(board_build.fewer(self.board, some)), wide(self.board), some)
        # and two times fewer is as wide as all
        self.assertEqual(wide(board_build.fewer(board_build.fewer(self.board, desk[::2]), [])), wide(self.board))


class Begin(unittest.TestCase):
    def test_a_page_with_a_frame_and_a_script_of_its_own_can_move(self):
        """Who calls grid() and form() alone has no script that ends the stop of the load."""
        got = board_build.read()
        look = next(iter(got.looks.values()))
        self.assertNotIn("data-begin", board_build.grid(got, look, "") + board_build.form(got, look, ""))


class Pieces(unittest.TestCase):
    """The base of a look is cut into the drawings of its parts, for the frame of a change (board.js, inFrame)."""

    def test_the_pieces_together_are_the_base(self):
        read = lambda name: (UI.parent / name).read_text("utf-8")
        for name in ("esc", "rcl", "grv", "portfolio"):
            css = board_build.based(UI / "fronts" / name)[1]
            drawn = board_base.based([f"{board_base.DRAW}/{f.name}" for f in (UI / "lib" / "draw").glob("*.css")])
            whole = board_build.keyed(board_base.base_of(f"ui/fronts/{name}", drawn, read, page=False) + board_base.weighed(board_each.places(UI), page=False))
            self.assertEqual(board_build.PIECE.sub("", css), whole)
            self.assertGreater(len(board_build.PIECE.findall(css)), 70)
            self.assertEqual(board_build.PIECE.sub("", board_build.small_pieces(css)).split(), board_build.small(whole).split())

    def test_a_key_outside_changes_no_weight(self):
        """[data-cell] and its :has() weigh two. With a key outside the :has() weighs nothing, and the key one."""
        cell, keyed = board_base.CELLED, board_build.keyed
        self.assertEqual(keyed(f'{cell} :where([data-part="a"] > [data-el="b"]:hover)::before, {cell} :where(i) {{ }}'), f'[data-cell]:where(:has(> [data-place])) [data-el="b"]:where([data-part="a"] > [data-el="b"]:hover)::before, {cell} :where(i) {{ }}')
        self.assertEqual(keyed(f'[data-cell]{cell} :where([data-el="b"]) {{ }}'), '[data-cell][data-cell]:where(:has(> [data-place])) [data-el="b"]:where([data-el="b"]) { }', "a look weighs one more")
        for none in (":is([a], b)", "[a] > b", "b:not([a])", '[a]:has(> [c="d > e)"]) ~ svg'):
            self.assertEqual(keyed(f"{cell} :where({none}) {{ }}"), f"{cell} :where({none}) {{ }}", "no name that the last element has in each case")

    def test_whom_a_drawing_serves(self):
        serves = board_build.serves
        self.assertEqual(serves("tag", '[data-part="tag"] { a: b } @media (x) { [data-part="field"] > [data-part="tag"]:not([data-part="menu"] *) { a: b } }'), ["tag"])
        self.assertEqual(serves("tag", ':is([data-part="tag"], [data-part="field"]) > b { a: b }'), ["field", "tag"], "one of several")
        self.assertEqual(serves("tag", '[data-part="field"]:has(> [data-part="tag"]) { a: b }'), ["field", "tag"])
        self.assertEqual(serves("tag", '[data-part="tag"] { a: b } @container (x) { b, [data-part="tag"] i { a: b } }'), [], "a rule that names no part is for all")
        self.assertEqual(serves("tag", '/* [data-part="menu"] b { } */ [data-part="tag"] { a: b } @keyframes k { from { a: b } }'), ["tag"])


    def test_without_which_parts_a_selector_is_nothing(self):
        for selector, want in {
            '[data-part="tag"] > b': {"tag"},
            ':where([data-part="tag"]:not([data-part="menu"] *))': {"tag"},
            ':is([data-part="tag"] i, [data-part="menu"]) > b': {"tag", "menu"},
            'div:has(> [data-part="tag"])': {"tag"},
            '[data-place="tiles"]::before': {"tiles"},
            '[data-cell]:where(:has(> [data-place])) [data-el="a"]:where([data-part="tag"] [data-el="a"])': {"tag"},
            ':is([data-part="tag"], [data-part="menu"]) :where([data-part="row"])': {"row"},
            ':is([data-part="tag"], [data-el="a"])': None, 'b:not([data-part="tag"])': None, ":host": None, '[title="[data-part=x]"]': None, "[hidden]": None,
            ':is(b, :is([data-part="tag"], i))': None,
        }.items():
            self.assertEqual(board_build.without(selector), want, selector)

    def test_the_rules_in_runs_of_the_same_parts(self):
        css = '[data-part="a"] { x: y } [data-part="a"] b { x: y }\n@keyframes k { to { x: y } } @media (x) { [data-part="a"] { x: y } [data-part="b"] { x: y } } i, [data-part="a"] { x: y } @media (x) { i { x: y } [data-part="b"] { x: y } } [data-part="b"] { x: y }'
        got = board_build.pieced(css)
        self.assertEqual(re.findall(r"/\*part:([\w -]*)\*/", got), ["a", "a b", "", "b"])
        self.assertEqual(board_build.PIECE.sub("", got).split(), css.split(), "no rule moves, and none goes")
        self.assertEqual(got.index("@keyframes"), len("/*part:a*/") + css.index("@keyframes"), "keyframes stay with the rule before them")

    def test_the_library_in_pieces_is_the_library(self):
        got = board_build.read(check=False)
        for css in (got.lib, got.played_css):
            pieces = board_build.pieced(css)
            self.assertEqual(board_build.PIECE.sub("", pieces).split(), css.split())
            for_all = re.findall(r"/\*part:\*/(.*?)(?=/\*part:|\Z)", pieces, re.S)
            self.assertLess(sum(len([*board_base.rules(one)]) for one in for_all), 40, "the rules that each change of look pays for: a new part has none")


if __name__ == "__main__":
    unittest.main()
