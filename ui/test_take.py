"""An app's copy of the library: the files of one commit, a lock, and a check that names a file edited by hand."""
import contextlib
import hashlib
import io
import json
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import take  # noqa: E402

LIB = Path(__file__).resolve().parent / "lib"


class Clone(unittest.TestCase):
    """A toolkit with a few parts in one commit, and an app with nothing."""

    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.clone, self.into = Path(tmp.name) / "toolkit", Path(tmp.name) / "app" / "lib"
        (self.clone / "ui" / "lib" / "instruments").mkdir(parents=True)
        self.git("init", "-q")
        self.commit = self.save({n: (LIB / n).read_bytes() for n in ("core.js", "choice.js", "sheet.js", "slider.js", "tabs.js", "lib.css", "strokes.js", "instruments/handpan.js", "instruments/handpan.css", "instruments/frames.js", "draw/ink.js", "draw/handpan-ink.js", "instruments/instruments.css")})

    def git(self, *args):
        return subprocess.run(["git", "-C", str(self.clone), "-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", "-c", "core.autocrlf=false", *args], check=True, capture_output=True, text=True).stdout.strip()

    def save(self, files):
        for name, body in files.items():
            (self.clone / "ui" / "lib" / name).parent.mkdir(parents=True, exist_ok=True)
            (self.clone / "ui" / "lib" / name).write_bytes(body)
        self.git("add", "-A")
        self.git("commit", "-qm", "x")
        return self.git("rev-parse", "HEAD")

    def take(self, *parts, **more):
        return take.take(list(parts), self.into, self.clone, **more)

    def refused(self, *parts, **more):
        with self.assertRaises(SystemExit) as stop:
            self.take(*parts, **more)
        return str(stop.exception)


class Take(Clone):
    def test_the_files_of_the_commit_and_the_form_of_the_lock(self):
        (self.clone / "ui" / "lib" / "core.js").write_text("not committed")
        self.take("slider", "choice", "sheet")
        names = ["core.js", "choice.js", "sheet.js", "slider.js", "lib.css"]
        want = {"repo": "apcanario/toolkit", "path": "ui/lib", "commit": self.commit, "files": {n: hashlib.sha256((LIB / n).read_bytes()).hexdigest() for n in names}}
        self.assertEqual((self.into / "lock.json").read_text("utf-8"), json.dumps(want, indent=2) + "\n")
        for n in names:
            self.assertEqual((self.into / n).read_bytes(), (LIB / n).read_bytes())
        self.assertEqual(take.check(self.into), [])

    def test_a_part_brings_the_parts_that_it_is_made_of(self):
        own = [f"instruments/{n}" for n in ("facets.js", "facets.css", "make.js", "role-rows.js")]  # the last one is no part of it
        self.save({n: (LIB / n).read_bytes() for n in ("disclosure.js", *own)})
        names = ["choice.js", "disclosure.js", "sheet.js", "core.js", "lib.css", *own[:-1], "instruments/frames.js", "instruments/instruments.css"]
        self.assertEqual(sorted(self.take("facets")["files"]), sorted(names))
        self.assertEqual(sorted(self.take()["files"]), sorted(names), "the same with the names of the lock")

    def test_a_part_brings_its_layout_and_one_with_no_code_its_contract(self):
        (self.clone / "ui" / "lib" / "parts").mkdir()
        self.save({n: (LIB / n).read_bytes() for n in ("select.js", "entry.js", "table.js", "table.css", "parts/link.json")})
        self.assertEqual(set(self.take("select", "table")["files"]), {"core.js", "entry.js", "select.js", "table.js", "lib.css", "table.css"})
        self.assertEqual(set(self.take()["files"]), {"core.js", "entry.js", "select.js", "table.js", "lib.css", "table.css"}, "the same again")
        self.assertEqual(set(self.take("select", "link")["files"]), {"core.js", "entry.js", "select.js", "table.js", "lib.css", "table.css", "link.json"})

    def test_it_runs_in_python_3_9(self):
        """Users have it, and CI has a newer one. Since 3.12 an f-string takes a backslash in its braces, and before that the whole file does not start."""
        import ast
        text = (LIB.parent / "take.py").read_text("utf-8")
        tree = ast.parse(text, feature_version=(3, 9))
        inner = [n.value for n in ast.walk(tree) if isinstance(n, ast.FormattedValue)]
        self.assertTrue(inner)
        self.assertEqual([s for n in inner if "\\" in (s := ast.get_source_segment(text, n) or "")], [])
        planted = ast.parse('f"{re.findall(r\'\\w\', x)}"')
        self.assertIn("\\", ast.get_source_segment('f"{re.findall(r\'\\w\', x)}"', next(n.value for n in ast.walk(planted) if isinstance(n, ast.FormattedValue))))

    def test_a_look_gives_the_one_markup_for_what_the_base_draws(self):
        """Only new parts, only old ones, both: with the files of this folder, as a clone would give them."""
        class Here:
            name, there = "here", {f.relative_to(LIB.parents[1]).as_posix() for f in (LIB.parent).rglob("*") if f.is_file() and "node_modules" not in f.parts}
            read = staticmethod(lambda n: (LIB.parents[1] / n).read_bytes())
        for look in ("rcl", "esc"):
            new, old, both = (take.look_of(look, ["tag"], Here), take.look_of("rstr", ["pager"], Here), take.look_of(look, ["pager", "tag"], Here))      # rstr alone has no base
            self.assertEqual(new["look/markup/tag.html"], (LIB / "parts/tag.html").read_bytes().strip() + b"\n")
            self.assertNotIn(b"[data-cell] {", new["look/look.css"])
            self.assertNotIn(b"@property", new["look/look.css"], "a name that is registered is registered for the page too")
            self.assertRegex(new["look/look.css"].decode(), r":where\(:root, \[data-mode\]\) \{\s*--theme-")
            self.assertNotRegex(new["look/look.css"].decode(), r"var\(--(?!theme-|a-|fill|on-fill|tint|sign|sign-ink|at\b|sphere-grip\b|sphere-in\b)", "a token of the look is --theme-..., for a page has a --bg of its own. What a script writes on its part keeps its name: --at, --sphere-grip, --sphere-in")
            self.assertNotIn(b"--a-ink", old["look/look.css"])
            self.assertIn(b'data-cell="pager"', old["look/markup/pager.html"])
            self.assertEqual(both["look/markup/pager.html"], (LIB / "parts/pager.html").read_bytes().strip() + b"\n")
            self.assertEqual(both["look/markup/tag.html"], new["look/markup/tag.html"])
            self.assertTrue({n for n in new if n.startswith("look/fonts/")})

    def test_the_check_names_a_file_edited_missing_or_not_in_the_lock(self):
        self.take("choice", "sheet")
        (self.into / "sheet.js").write_bytes((self.into / "sheet.js").read_bytes() + b"\n")
        (self.into / "choice.js").unlink()
        (self.into / "mine.js").write_text("")
        self.assertEqual([b.split(". ")[0] for b in take.check(self.into)], ["choice.js: missing", "sheet.js: edited by hand", "mine.js: not in the lock"])
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            self.assertEqual(take.main(["--check", str(self.into)]), 1)
        self.assertIn("sheet.js", out.getvalue())
        self.assertNotIn("core.js", out.getvalue())

    def test_a_folder_with_no_lock_is_not_right(self):
        self.into.mkdir(parents=True)
        self.assertTrue(take.check(self.into))
        self.assertIn("name the parts", self.refused())

    def test_again_takes_the_parts_of_the_lock_at_the_new_commit(self):
        self.take("tabs")
        new = self.save({"tabs.js": b"new\n"})
        lock = self.take()
        self.assertEqual((lock["commit"], list(lock["files"])), (new, ["core.js", "tabs.js", "lib.css"]))
        self.assertEqual((self.into / "tabs.js").read_bytes(), b"new\n")
        self.assertEqual(self.take(at=self.commit)["commit"], self.commit)
        self.assertEqual(take.check(self.into), [])

    def test_a_file_edited_by_hand_is_not_written_over(self):
        self.take("tabs")
        self.save({"core.js": b"new\n"})
        (self.into / "tabs.js").write_text("mine")
        before = {p.name: p.read_bytes() for p in self.into.iterdir()}
        self.assertIn("tabs.js", self.refused())
        self.assertEqual({p.name: p.read_bytes() for p in self.into.iterdir()}, before)

    def test_an_instrument_comes_in_its_folder_with_its_style_and_what_it_imports_is_there(self):
        self.take("tabs", "handpan")
        names = ["core.js", "strokes.js", "tabs.js", "lib.css", "instruments/handpan.js", "instruments/handpan.css", "instruments/frames.js", "instruments/instruments.css", "draw/ink.js", "draw/handpan-ink.js"]
        self.assertEqual(list(json.loads((self.into / "lock.json").read_text("utf-8"))["files"]), names)
        for n in names:
            self.assertEqual((self.into / n).read_bytes(), (LIB / n).read_bytes())
        for asked in re.findall(r"^import .* from '(.+?)'", (self.into / "instruments/handpan.js").read_text("utf-8"), re.M):
            self.assertTrue((self.into / "instruments" / asked).is_file(), asked)
        self.assertEqual(take.check(self.into), [])
        self.assertEqual(list(self.take()["files"]), names, "again, from the lock")

    def test_an_instrument_that_was_taken_before_its_loop_had_a_file_gets_that_file(self):
        new = (self.clone / "ui/lib/instruments/frames.js").read_bytes()
        (self.clone / "ui/lib/instruments/frames.js").unlink()
        self.save({})
        self.assertNotIn("instruments/frames.js", self.take("handpan")["files"])
        self.save({"instruments/frames.js": new})
        self.assertIn("instruments/frames.js", self.take()["files"])
        self.assertEqual(take.check(self.into), [])

    def test_the_check_sees_an_edit_and_a_strange_file_in_the_folder_of_the_instruments(self):
        self.take("handpan")
        (self.into / "instruments/handpan.js").write_text("mine")
        (self.into / "instruments/drum.js").write_text("")
        self.assertEqual([b.split(". ")[0] for b in take.check(self.into)], ["instruments/handpan.js: edited by hand", "instruments/drum.js: not in the lock"])
        self.assertIn("instruments/handpan.js", self.refused())

    def test_the_types_come_with_a_part_and_with_the_script_of_a_look(self):
        real = take.Clone(take.CLONE, "HEAD")
        files = take.files_of(["handpan", "radio", "tabs"], real)
        self.assertLessEqual({"core.d.ts", "tabs.d.ts", "radio.d.ts", "instruments/handpan.d.ts"}, set(files))
        for name in files:
            if name.endswith(".js") and not name.endswith("frames.js") and not name.startswith("draw/"):      # what the instruments share, and what the base draws: a page calls none of it
                self.assertIn(name[:-3] + ".d.ts", files)
        look = take.look_of("minimal", ["handpan", "touch-pad"], real)
        self.assertEqual({n for n in look if n.endswith(".d.ts")}, {n[:-3] + ".d.ts" for n in look if n.endswith(".js")})
        self.assertIn(b"from '../instruments/touch-pad.js'", look["look/harmony-pad.d.ts"])
        self.assertIn("look/front.d.ts", take.look_of("rstr", ["tabs"], real))

    def test_an_app_that_had_the_script_of_an_instrument_goes_on(self):
        """The base draws it now: the file stays, and draws nothing. One that never had it gets none."""
        drawn, there = {"look/markup/radar.html": b"", "look/markup/dial.html": b""}, {f"{take.DRAW}/radar.css"}
        got = take.quiet({"look/radar.js": "", "look/front.js": "", "core.js": ""}, drawn, there)
        self.assertEqual(sorted(got), ["look/radar.d.ts", "look/radar.js"])
        self.assertTrue(got["look/radar.js"].endswith(b"export const look = null;\n"))
        self.assertEqual(take.quiet({}, drawn, there), {})
        self.assertEqual(take.quiet({"look/radar.js": ""}, drawn | {"look/radar.js": b"own"}, there), {}, "a look that brings its own keeps it")

    def test_a_look_in_a_folder_of_a_person(self):
        """It goes into the app with its drawings, the lock names it from the library on, and one goes back to a look of the library."""
        import shutil
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            look, into = Path(tmp).resolve() / "app/my-look", Path(tmp).resolve() / "app/lib"
            shutil.copytree(take.CLONE / "ui/concepts/minimal", look)
            (look / "draw.js").write_text("export default {};\n")
            lock = take.take(["tabs"], into, look=str(look))
            self.assertEqual(lock["look"], "../my-look")
            self.assertIn("./look/draw.js", (into / "art.js").read_text())
            self.assertEqual(take.check(into), [])
            self.assertEqual(take.take(["button"], into)["look"], "../my-look", "an update finds it, wherever one stands")
            self.assertEqual(take.take([], into, look="minimal")["look"], "minimal")
            self.assertEqual((into / "art.js").read_bytes(), (take.CLONE / "ui/lib/art.js").read_bytes())
            self.assertFalse((into / "look/draw.js").exists())
            self.assertEqual(take.check(into), [])
            with self.assertRaisesRegex(SystemExit, "is not a look: it has no app.toml"):
                take.take([], into, look="./nothing")

    def test_a_part_that_is_not_there(self):
        self.assertIn("nothere.js", self.refused("nothere"))
        self.assertFalse(self.into.exists())

    def test_a_part_needs_no_other_part(self):
        for part in LIB.glob("*.js"):
            if part.stem not in self.MADE:
                self.assertLessEqual(set(re.findall(r"^import (?:.* from )?'(.+?)'", part.read_text("utf-8"), re.M)), {"./core.js", *(["./entry.js"] if part.stem in ("field", "select", "combobox", "multiselect", "switch-field", "number-field", "date-range", "month", "date", "time-field", "any-colour", "stars", "at-name", "pick-in-levels", "range-slider", "edit-in-place", "upload") else []), *(["./hang.js"] if part.stem in ("room", "popover", "tooltip", "menu", "toolbar", "combobox", "multiselect", "top-bar", "pick-list", "side-nav", "breadcrumbs", "many-tabs", "work-table", "help-button", "split-button", "right-click", "date-range", "date", "time-field", "pick-in-levels", "product-menu", "machine-mark", "old-notes", "any-colour", "at-name", "small-question", "cells-to-edit") else []), *(["./skip.js"] if part.stem in ("top-bar", "skip-link") else []), *(["./hang.js", "./menu.js"] if part.stem == "menu-bar" else []), *(["./entry.js"] if part.stem == "one-time-code" else []), *(["./hang.js", "./room.js"] if part.stem == "page-head" else []), *(["./form.js", "./hang.js", "./room.js"] if part.stem == "form-steps" else []), *(["./calendar.js"] if part.stem in ("date-range", "month") else []), *(["./scale.js"] if part.stem in ("chart", "plan") else []), *(["./month.js"] if part.stem == "date" else []), *(["./multiselect.js", "./tag.js"] if part.stem == "tag-field" else []), *(["./pick-list.js"] if part.stem in ("combobox", "multiselect", "tag-field") else []), *(["./pick-list.js", "./plural.js"] if part.stem == "at-name" else []), *(["./button.js", "./entry.js", "./hang.js", "./rich-text.js", "./toolbar.js"] if part.stem == "text-editor" else []), *(["./menu.js"] if part.stem in ("toolbar", "many-tabs", "work-table", "split-button", "right-click") else []), *(["./long-press.js"] if part.stem == "right-click" else []), *(["./tabs.js"] if part.stem == "many-tabs" else []), *(["./tooltip.js"] if part.stem == "side-nav" else []), *(["./sheet.js"] if part.stem in ("dialog", "side-panel") else []), *(["./sheet.js", "./strokes.js", "./zoom.js"] if part.stem == "large-picture" else []), *(["./entry.js", "./strokes.js", "./zoom.js"] if part.stem == "compare" else []), *(["./zoom.js"] if part.stem == "stage" else []), *(["./stage.js", "./zoom.js"] if part.stem == "handles" else []), *(["./plural.js", "./strokes.js"] if part.stem == "page-strip" else []), *(["./strokes.js"] if part.stem == "signature" else []), *(["./file-preview.js"] if part.stem == "upload" else []), *(["./said.js"] if part.stem in ("picture-row", "chart", "plan", "table-in-levels", "filter-rules", "comments", "large-picture", "old-notes", "stars", "progress", "waiting", "work-table", "edit-in-place", "upload", "small-question", "open-rows", "cells-to-edit", "history") else []), *(["./work-table.js"] if part.stem in ("open-rows", "own-columns", "cells-to-edit", "huge-table") else []), *(["./pick-rows.js"] if part.stem == "huge-table" else []), *(["./menu.js"] if part.stem == "floating-button" else []), *(["./letters.js", "./plural.js", "./said.js"] if part.stem == "two-lists" else []), *(["./letters.js"] if part.stem in ("tree", "list-to-select", "time-field", "pick-in-levels") else []), *(["./strokes.js"] if part.stem in ("move-by-hand", "any-colour", "plan") else []), *(["./plural.js", "./said.js"] if part.stem == "count" else []), *(["./plural.js"] if part.stem == "plan" else []), *(["./said.js"] if part.stem in ("cut-words", "message", "grey-forms", "used-space") else []), *(["./toast.js", "./plural.js", "./said.js"] if part.stem == "several-notes" else []), *(["./pick-list.js", "./plural.js", "./sheet.js"] if part.stem == "commands" else []), *(["./hang.js", "./said.js", "./sheet.js"] if part.stem == "tour" else []), *(["./message.js"] if part.stem in ("message-to-close", "error-page") else []), *(["./message.js", "./said.js"] if part.stem == "app-message" else []), *(["./popover.js"] if part.stem == "own-columns" else []), *(["./toolbar.js", "./said.js", "./plural.js"] if part.stem == "act-on-many" else []), *(["./act-on-many.js", "./work-table.js"] if part.stem == "pick-rows" else []), *(["./table.js", "./waiting.js"] if part.stem == "work-table" else []), *(["./search.js", "./tag.js", "./toolbar.js"] if part.stem == "table-bar" else []), *(["./markup.js"] if part.stem in ("dialog", "combobox", "breadcrumbs") else []), *(["./plural.js"] if part.stem == "breadcrumbs" else []), *(["./code-words.js"] if part.stem == "code-block" else [])}, part.name)
        for part in LIB.glob("instruments/*.js"):
            if part.stem not in self.MADE:
                self.assertLessEqual(set(re.findall(r"^import .* from '(.+?)'", part.read_text("utf-8"), re.M)), {"../core.js", "./frames.js", *(f"../draw/{n}.js" for n in ("ink", f"{part.stem}-ink")), *(["../strokes.js"] if "noThrow(part" in part.read_text("utf-8") else [])}, part.name)  # the loop is no part: it comes with each instrument

    # the parts that are made of others: each brings all that it imports, and what those import
    MADE = ("task-cards", "role-rows", "facets", "ladder", "place", "make", "trail-reader", "find-all", "cited-answer", "line-in-place", "work-steps", "finder", "glossary", "picture-dictionary", "reader")

    def test_a_part_that_is_made_of_others_comes_with_all_that_it_imports(self):
        self.save({str(f.relative_to(LIB)): f.read_bytes() for f in LIB.glob("**/*") if f.suffix in (".js", ".css")})
        for part in self.MADE:
            with self.subTest(part):
                into = self.into.parent / part
                files = take.take([part], into, self.clone)["files"]
                if part == "reader":
                    self.assertLessEqual({"reader.css", "contents.js", "button.js"}, set(files))
                if part in ("glossary", "picture-dictionary"):
                    self.assertLessEqual({"instruments/finder.js", "instruments/finder.css", "instruments/place.js"}, set(files))
                for name in files:
                    for path in re.findall(r"""^import (?:[^'"]* from )?['"](.+?)['"];""", (into / name).read_text("utf-8"), re.M):
                        self.assertTrue(((into / name).parent / path).resolve().is_file(), f"{part}: {name} wants {path}")

    def test_what_few_parts_share_comes_with_those_alone_and_by_its_name(self):
        self.save({str(f.relative_to(LIB)): f.read_bytes() for f in LIB.glob("**/*") if f.suffix in (".js", ".css")})
        shared = lambda files: {"strokes.js", "entry.js"} & set(files)
        for parts, want in ((["tiles", "gallery"], set()), (["field"], {"entry.js"}), (["radar"], {"strokes.js"}), (["slider", "strokes"], {"strokes.js"})):       # the last: an app with a canvas of its own
            with self.subTest(parts):
                into = self.into.parent / parts[-1]
                self.assertEqual(shared(take.take(parts, into, self.clone)["files"]), want)
                self.assertEqual(shared(take.take([], into, self.clone)["files"]), want, "again, from the lock")
        self.assertNotRegex((LIB / "core.js").read_text("utf-8"), r"export (?:const|function) (?:noThrow|entry)\b")

    def test_an_app_from_before_strokes_js_gets_it_at_the_next_take(self):
        now = {n: (LIB / n).read_bytes() for n in ("core.js", "select.js", "entry.js", "instruments/handpan.js")}
        for n in ("strokes.js",):
            (self.clone / "ui/lib" / n).unlink()
        old = self.save({"core.js": b"export const all = 1, noThrow = 1, entry = 1;\n", "select.js": b"import { entry } from './core.js';\n", "instruments/handpan.js": b"import { all, noThrow } from '../core.js';\n"})
        self.assertEqual(set(self.take("handpan", "select")["files"]) & {"strokes.js", "entry.js"}, set())
        self.assertEqual(take.check(self.into), [])
        self.save({**now, "strokes.js": (LIB / "strokes.js").read_bytes()})
        self.assertLessEqual({"strokes.js", "entry.js"}, set(self.take()["files"]))
        self.assertEqual(take.check(self.into), [])
        self.assertNotIn("strokes.js", self.take(at=old, drop=["strokes", "entry"])["files"], "and back")
        self.assertEqual(take.check(self.into), [])

    def app(self, parts):
        """An app that took parts before there were engines: its lock is written here, in the form of that day, and not by take.py."""
        self.into.mkdir(parents=True)
        for n in parts:
            (self.into / n).write_bytes((LIB / n).read_bytes())
        lines = ",\n".join(f'    "{n}": "{hashlib.sha256((LIB / n).read_bytes()).hexdigest()}"' for n in parts)
        text = f'{{\n  "repo": "apcanario/toolkit",\n  "path": "ui/lib",\n  "commit": "{self.commit}",\n  "files": {{\n{lines}\n  }}\n}}\n'
        (self.into / "lock.json").write_bytes(text.encode())
        return text

    def test_a_lock_from_before_the_engines_works_with_each_command(self):
        for parts in (["core.js", "choice.js", "sheet.js", "slider.js", "lib.css"], ["core.js", "tabs.js", "lib.css"]):       # those of esc and of rdr
            with self.subTest(parts=parts):
                self.into = self.into.parent / f"lib{len(parts)}"
                text = self.app(parts)
                self.assertEqual(take.check(self.into), [])
                self.take()
                self.assertEqual((self.into / "lock.json").read_text("utf-8"), text, "the same commit: not a byte is new")
                self.take(*(Path(n).stem for n in parts if n not in ("core.js", "lib.css")))
                self.assertEqual((self.into / "lock.json").read_text("utf-8"), text)
                (self.into / parts[1]).write_text("mine")
                self.assertEqual([b.split(". ")[0] for b in take.check(self.into)], [f"{parts[1]}: edited by hand"])
                self.assertIn(parts[1], self.refused())

    def test_the_contract_and_the_guide_come_at_the_next_take_and_not_before(self):
        text = self.app(["core.js", "choice.js", "tabs.js", "lib.css"])
        (self.clone / "ui/lib/parts").mkdir()
        self.save({f"parts/{n}": (LIB / "parts" / n).read_bytes() for n in ("choice.json", "tabs.json", "tabs.guide.json", "card.json")} | {"../../LICENSE": b"MIT"} | {"instruments/handpan.json": b"{}"})
        self.assertEqual((take.check(self.into), (self.into / "lock.json").read_text("utf-8")), ([], text), "the lock of an app is right until it takes again")
        self.assertEqual(list(self.take()["files"]), ["core.js", "choice.js", "tabs.js", "lib.css", "choice.json", "tabs.json", "tabs.guide.json", "LICENSE"])
        self.assertIn("card.json", self.take("card", "handpan")["files"], "a part with no code is its contract")
        self.assertTrue((self.into / "instruments/handpan.json").is_file())
        self.assertEqual(take.check(self.into), [])

    def test_the_components_for_react_come_when_asked_and_stay(self):
        self.take("tabs")
        self.assertIn("no components for React", self.refused(react=True))
        self.save({f"react/{n}": b"r\n" for n in ("part.js", "part.d.ts", "tabs.js", "tabs.d.ts", "slider.js")})
        self.assertNotIn("react/part.js", self.take()["files"], "nobody asked for them")
        self.assertEqual([n for n in self.take(react=True)["files"] if n.startswith("react/")], ["react/part.js", "react/part.d.ts", "react/tabs.js", "react/tabs.d.ts"])
        self.assertIn("react/slider.js", self.take("slider")["files"], "the next one brings its own")
        self.assertEqual(take.check(self.into), [])
        self.assertEqual([n for n in self.take(react=False)["files"] if n.startswith("react/")], [])
        self.assertFalse((self.into / "react/part.js").exists())

    def test_one_more_part_comes_beside_the_others_and_one_can_go(self):
        self.take("tabs", "choice")
        new = self.save({"tabs.js": b"new\n"})
        self.assertEqual((self.take("slider")["commit"], (self.into / "tabs.js").read_bytes()), (new, b"new\n"), "all at one commit")
        self.assertEqual(list(self.take(drop=["choice"])["files"]), ["core.js", "slider.js", "tabs.js", "lib.css"])
        self.assertFalse((self.into / "choice.js").exists())
        self.assertEqual(take.check(self.into), [])
        (self.into / "slider.js").write_text("mine")
        self.assertIn("slider.js", self.refused(drop=["slider"]))
        self.assertEqual((self.into / "slider.js").read_text(), "mine")


class Engines(Clone):
    """The same for engines/: one folder in the app, one lock, and the parts of the library beside it are not touched."""

    def setUp(self):
        super().setUp()
        self.into = self.into.parent / "engines"
        self.commit = self.engine({"random/random.js": b"r1\n", "random/random.json": b"{}", "random/random.test.mjs": b"", "wake-lock/wake-lock.js": b"w1\n", "wake-lock/wake-lock-native.js": b"n1\n", "check.mjs": b""})

    def engine(self, files):
        for name, body in files.items():
            (self.clone / "engines" / name).parent.mkdir(parents=True, exist_ok=True)
            (self.clone / "engines" / name).write_bytes(body)
        return self.save({})

    def names(self):
        return sorted(p.name for p in self.into.iterdir())

    def test_the_files_and_the_lock(self):
        self.take("random", engines=True)
        want = {"repo": "apcanario/toolkit", "path": "engines", "commit": self.commit, "files": {"random.js": hashlib.sha256(b"r1\n").hexdigest()}}
        self.assertEqual((self.into / "lock.json").read_text("utf-8"), json.dumps(want, indent=2) + "\n")
        self.assertEqual(self.names(), ["lock.json", "random.js"])
        self.assertEqual(take.check(self.into), [])

    def test_one_more_engine_comes_beside_those_that_are_there_with_its_native_file(self):
        self.take("random", engines=True)
        new = self.engine({"random/random.js": b"r2\n"})
        lock = self.take("wake-lock")                    # the lock says that it is a folder of engines
        self.assertEqual((lock["commit"], list(lock["files"])), (new, ["random.js", "wake-lock.js", "wake-lock-native.js"]))
        self.assertEqual((self.into / "random.js").read_bytes(), b"r2\n")
        self.assertEqual(take.check(self.into), [])
        self.assertEqual(self.take()["files"], lock["files"], "again, from the lock")

    def test_an_edit_by_hand_is_found_and_not_written_over(self):
        self.take("random", "wake-lock", engines=True)
        (self.into / "wake-lock-native.js").write_text("mine")
        (self.into / "own.js").write_text("")
        self.assertEqual([b.split(". ")[0] for b in take.check(self.into)], ["wake-lock-native.js: edited by hand", "own.js: not in the lock"])
        self.engine({"random/random.js": b"r2\n"})
        self.assertIn("wake-lock-native.js", self.refused())
        self.assertEqual((self.into / "random.js").read_bytes(), b"r1\n")

    def test_a_name_that_is_a_part_and_an_engine_is_the_part_with_no_word_and_the_engine_when_asked(self):
        """`stage`: the place where the work lies (ui/lib), and a canvas with its frames (engines/)."""
        self.engine({"stage/stage.js": b"e1\n", "stage/stage.json": b"{}"})
        self.save({"stage.js": b"import { define } from './core.js';\n", "parts/stage.json": b"{}"})
        self.take("stage", engines=True)
        self.assertEqual((self.into / "stage.js").read_bytes(), b"e1\n")
        self.into = self.into.parent / "lib"
        self.assertEqual(self.take("stage")["path"], "ui/lib")
        self.assertIn(b"define", (self.into / "stage.js").read_bytes())

    def test_the_wrong_name_and_the_wrong_folder(self):
        self.assertIn("no engine clock", self.refused("clock", engines=True))
        self.assertIn("There: random, wake-lock", self.refused("clock", engines=True))
        self.assertIn("Say --engines", self.refused("random"))
        self.assertFalse(self.into.exists())
        self.take("tabs")
        self.assertIn("a folder of their own", self.refused("random", engines=True))


if __name__ == "__main__":
    unittest.main()
