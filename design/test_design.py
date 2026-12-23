import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
import unittest.mock
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import check  # noqa: E402
import directions  # noqa: E402
import front  # noqa: E402
from front import NS  # noqa: E402

TERN = HERE / "fixtures/tern"
OLD = "k" + "-"      # the names of the old component kit: no file of design/ holds one, this file too


def call(script, *args, cwd=None, **env):
    got = subprocess.run([sys.executable, str(HERE / script), *map(str, args)], cwd=cwd, env={**os.environ, **env},
                         stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    return got.returncode, got.stdout


def change(file: Path, edit) -> None:
    text = file.read_text(encoding="utf-8")
    if file.suffix == ".json":
        doc = json.loads(text)
        edit(doc)
        new = json.dumps(doc)
    else:
        new = edit(text)
    assert new != text, f"{file.name}: nothing was planted"
    file.write_text(new, encoding="utf-8")


class Files(unittest.TestCase):
    """One planted fault for each thing that the files of a look can get wrong, with no browser."""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp)
        self.look = self.tmp / "A"
        shutil.copytree(TERN / "A", self.look)

    def says(self, words, file=None, edit=None):
        if file:
            change(self.look / file, edit)
        self.assertIn(words, "\n".join(check.file_findings(self.look, "A")))

    def test_the_three_fixtures_pass(self):
        for letter in "ABC":
            self.assertEqual(check.file_findings(TERN / letter, letter), [], letter)

    def test_a_file_that_is_not_there(self):
        for name in ("components.css", "roles.json", "app.toml", "design/tokens.json"):
            with self.subTest(name):
                was = (self.look / name).read_bytes()
                (self.look / name).unlink()
                self.says(f"{name} is not there")
                (self.look / name).write_bytes(was)
        shutil.rmtree(self.look / "markup")
        self.says("markup is not there")

    def test_a_role_that_is_missing(self):
        self.says("roles.json: line is missing", "roles.json", lambda d: d.pop("line"))

    def test_a_role_with_no_colour_behind_it(self):
        self.says('ground is "sea", which is no colour', "roles.json", lambda d: d.update(ground="sea"))

    def test_a_mode_that_is_missing(self):
        def one(d):
            d["sets"].pop("dark")
            d["$extensions"][NS]["targets"].pop()
        self.says("no 'dark' set", "design/tokens.json", one)

    def test_targets_that_reach_the_page(self):
        self.says("the targets of a look are", "design/tokens.json", lambda d: d["$extensions"][NS]["targets"][0].update(selector=":root"))

    def test_the_text_pair_is_not_declared(self):
        self.says("is not declared", "design/tokens.json", lambda d: d["$extensions"][NS].update(pairs=[p for p in d["$extensions"][NS]["pairs"] if p["fg"] != self.role("text")] or [{"fg": self.role("ground"), "bg": self.role("ground"), "min": 1}]))

    def role(self, name):
        return json.loads((self.look / "roles.json").read_text())[name]

    def test_contrast_that_fails_in_the_dark_only(self):
        def same(d):
            tokens = d["sets"]["dark"]
            tier = next(t for t in tokens if self.role("ground") in tokens[t])
            tokens[tier][self.role("text")] = json.loads(json.dumps(tokens[tier][self.role("ground")]))
        change(self.look / "design/tokens.json", same)
        found = "\n".join(check.file_findings(self.look, "A"))
        self.assertIn("FAIL dark", found)
        self.assertNotIn("FAIL light", found)

    def test_a_font_with_no_letter_no_file_no_licence(self):
        self.says('needs the name of the look before it: "A/', "components.css", lambda t: t.replace('font-family: "A/', 'font-family: "', 1))
        self.says("no such file", "components.css", lambda t: re.sub(r"url\(fonts/", "url(fonts/not-", t, count=1))
        for f in (self.look / "fonts").glob("*.txt"):
            f.unlink()
        self.says("fonts/ has no licence")

    def test_a_font_that_nobody_brings(self):
        self.says('no @font-face has the family "Helvetica"', "design/tokens.json", lambda d: next(iter(d["sets"]["light"].values())).update(mine={"$type": "fontFamily", "$value": ["Helvetica", "sans-serif"]}))

    def test_a_font_name_that_the_browser_drops(self):
        self.says("--mine is printed with no quotes", "design/tokens.json", lambda d: next(iter(d["sets"]["light"].values())).update(mine={"$type": "fontFamily", "$value": ["A/Inter", "sans-serif"]}))

    def test_a_colour_that_is_no_token(self):
        for css, words in ((".x { color: #ff0000; }", "color-no-hex"), (".x { color: red; }", "color-named"), (".x { background: rgb(1 2 3 / .5); }", "function-disallowed-list"), (".x { color: var(--i-made-this-up); }", "Unknown custom property")):
            with self.subTest(css):
                was = (self.look / "components.css").read_text()
                self.says(words, "components.css", lambda t: t + css)
                (self.look / "components.css").write_text(was)

    def test_a_rule_with_a_face_that_nobody_brings_and_a_face_with_no_licence_of_its_own(self):
        self.says('no @font-face has the family "A/Barlwo"', "components.css", lambda t: t + '.x { font-family: "A/Barlwo"; }')
        next((self.look / "fonts").glob("*.txt")).unlink()      # the other one is still there
        self.says("has no licence of")

    def test_a_sentence_or_a_role_that_is_not_there(self):
        self.says("app.toml: name is missing", "app.toml", lambda t: re.sub(r"(?m)^name.*$", "", t))
        self.says('accent is ["a"], which is no colour', "roles.json", lambda d: d.update(accent=["a"]))

    def test_every_way_to_paint_in_the_markup(self):
        clean = (self.look / "markup/card.html").read_text()
        for bad, words in (('<path fill="red">', "red is a colour"), ("<path fill=#f00>", "#f00 is a colour"), ('<i style="background: tomato"></i>', "tomato is a colour"), ("<style>.x { gap: 0 }</style>", "<style>"),
                           ('<i style="--c: oklch(1 0 0)"></i>', "oklch( is a colour"), ('<path fill="var(--nope)">', "nothing defines --nope")):
            with self.subTest(bad):
                (self.look / "markup/card.html").write_text(clean + bad)
                self.says(words)
        (self.look / "markup/card.html").write_text(clean + '<svg><mask id="m"><path fill="white"/></mask><path fill="none" stroke="currentColor"/><path style="--tan: 3px; width: var(--tan)"/></svg>')
        self.assertEqual(check.file_findings(self.look, "A"), [])

    def test_a_colour_or_a_lost_style_in_the_markup(self):
        self.says('fill="#c00"', "markup/card.html", lambda t: t + '<svg><path fill="#c00" d="M0 0"/></svg>')
        self.says("has a style: only the classes of a place", "markup/row.html", lambda t: t.replace('<li data-el="row"', '<li style="--n: 1" data-el="row"', 1))

    def test_an_address_in_the_markup_is_no_colour(self):
        self.assertEqual([], [f for f in front.markup_findings(self.look) if "url(#" in f])
        change(self.look / "markup/card.html", lambda t: t + '<svg><path fill="url(#abc)" d="M0 0"/><use href="#add"/></svg>')
        self.assertEqual(front.markup_findings(self.look), [])


class App(unittest.TestCase):
    """The look for a page with no shadow root."""

    def test_the_host_is_the_root_and_nothing_else_changes(self):
        for css, want in ((":host { --a: 1; }", ":root { --a: 1; }"), (':host([data-mode="dark"]) .b { c: d }', ':root[data-mode="dark"] .b { c: d }'),
                          (':host(:not([data-mode="dark"])) .b, .c {}', ':root:is(:not([data-mode="dark"])) .b, .c {}'), ("/* :host */ .a::before { content: \":host\"; }", "/* :host */ .a::before { content: \":host\"; }"),
                          (":host-context(.a) {} .x { --y: ':host' }", ":host-context(.a) {} .x { --y: ':host' }")):
            self.assertEqual(front.for_app(css), want)

    def test_no_host_is_left_in_the_fixtures(self):
        for letter in "ABC":
            self.assertNotIn(":host", front.bare(front.app_css(TERN / letter, ':host([data-mode="dark"]) { --a: 1; }')))


class NoKit(unittest.TestCase):
    def test_no_file_of_design_holds_a_name_of_the_old_kit(self):
        names = re.compile(r"--ks?-|\b" + OLD + "[a-z]")
        # `out/` is what the tools write
        for f in (p for p in HERE.rglob("*") if p.is_file() and p.suffix not in (".woff2", ".pyc", ".png") and "out" not in p.relative_to(HERE).parts):
            self.assertIsNone(names.search(f.read_text(encoding="utf-8")), f)


class Run(unittest.TestCase):
    """The whole tool: on the fixture, and with faults that only a drawn page shows. Then the lock and the checks of a product."""

    @classmethod
    def setUpClass(cls):
        cls.tmp = Path(tempfile.mkdtemp())
        cls.good, cls.bad = cls.tmp / "good", cls.tmp / "bad"
        broken, twin = cls.tmp / "broken", cls.tmp / "twin"
        shutil.copytree(TERN, broken, ignore=shutil.ignore_patterns("out"))
        (broken / "B/markup/row.html").unlink()                                                       # a part with no markup
        change(broken / "B/markup/card.html", lambda t: t.replace('class="', f'class="{OLD}card ', 1))  # a class of the old kit
        change(broken / "C/components.css", lambda t: t + '\n[data-el="item"], [data-el="tab"] { letter-spacing: 14px !important; white-space: nowrap !important; }')      # words that leave their control
        cls.bad.mkdir()
        (cls.bad / ".directions").touch()
        (cls.bad / "B.png").write_text("a picture of an older run")
        # C is A with other colours, another face, larger words and a rounder corner: a palette, no second mind
        shutil.copytree(TERN / "A", twin / "A")
        shutil.copytree(TERN / "A", twin / "C")
        change(twin / "C/components.css", lambda t: t.replace('"A/', '"C/') + "\n[data-part] { border-radius: 9px; } [data-el] { font-family: serif; font-size: 13px; line-height: 1.37; letter-spacing: .3px; padding: 7px; }")
        change(twin / "C/design/tokens.json", lambda d: d.update(json.loads(re.sub(r'(?<="components": \[)[\d.]+', "0.5", json.dumps(d).replace('"A/', '"C/').replace('\\"A/', '\\"C/')))))
        # B is A with another accent and other words round it in the markup: the front check sees that one
        shutil.copytree(TERN / "A", twin / "B")
        for file in (twin / "B/markup").glob("*.html"):
            change(file, lambda t: t + "<i></i>")
        for file in ("components.css", "design/tokens.json"):
            (twin / "B" / file).write_text((twin / "B" / file).read_text().replace('"A/', '"B/').replace('\\"A/', '\\"B/'))
        with ThreadPoolExecutor() as pool:
            jobs = [pool.submit(call, "directions.py", TERN, "--out", cls.good), pool.submit(call, "directions.py", broken, "--out", cls.bad), pool.submit(cls.alike, twin)]
            cls.first, cls.second, cls.twins = (j.result() for j in jobs)

    @staticmethod
    def alike(folder):
        report = {l: {"failures": []} for l in "ABC"}
        directions.check(folder, "ABC", report)
        return report

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.tmp)

    def product(self, name, letter="A"):
        repo = self.tmp / name
        (repo / "src").mkdir(parents=True)
        (repo / "node_modules").mkdir()
        (repo / "node_modules/toolkit").symlink_to(HERE.parent, target_is_directory=True)
        (repo / "package.json").write_text('{"type": "module"}')
        self.assertEqual(call("lock.py", self.good, letter, "--repo", repo), (0, unittest.mock.ANY))
        self.text = "--" + json.loads((repo / "front/roles.json").read_text())["text"]
        (repo / "src/app.css").write_text(f".a {{ color: var({self.text}); }}\n")
        (repo / "src/a.ts").write_text(f"const ink = css.getPropertyValue('{self.text}');\n")
        return repo

    # ---- three directions

    def test_three_directions_give_the_pictures_and_a_live_page(self):
        code, text = self.first
        self.assertEqual(code, 0, text)
        self.assertEqual(sorted(p.name for p in self.good.glob("*.png")), ["A-wide.png", "A.png", "B-wide.png", "B.png", "C-wide.png", "C.png", "overview.png"])
        self.assertIn("directions: 3 of 3 shown", text)
        self.assertRegex(text, r"most alike: [ABC] and [ABC], \w+: \d+%")

    def test_the_three_are_not_too_alike_by_the_tools_own_measure(self):
        shares = [s for s in json.loads((self.good / "report.json").read_text())["alike"] if set(s["looks"]) <= set("ABC")]
        self.assertEqual(len(shares), 36)      # three pairs, twelve parts
        self.assertLessEqual(max(s["share"] for s in shares), .8)

    def test_a_direction_that_fails_is_not_shown_and_the_tool_says_why(self):
        code, text = self.second
        self.assertEqual(code, 1, text)
        self.assertRegex(text, r"B Paper ticket: NOT SHOWN(.|\n)+row missing: markup/row.html is not there")
        self.assertRegex(text, rf"{OLD}card\" is a name of the old kit")
        self.assertRegex(text, r"C Wheelhouse: NOT SHOWN(.|\n)+(?:choice|tabs) words: \w+.*: \"\w+\" leaves it by [\d.]+ px")
        self.assertIn("A Split-flap: shown", text)
        self.assertEqual(sorted(p.name for p in self.bad.glob("*.png")), ["A-wide.png", "A.png", "overview.png"])
        self.assertIn("<b>B is not shown.</b>", (self.bad / "live.html").read_text())
        code, text = call("lock.py", self.bad, "B", "--repo", self.tmp)
        self.assertEqual((code, "failed a check" in text), (1, True))

    def test_two_directions_that_are_one_look_are_both_out(self):
        for l, other in ("AB", "BA"):
            self.assertRegex("\n".join(self.twins[l]["failures"]), rf"alike: too much is as in {other} \(.*card")
        for l, other in ("AC", "CA"):
            found = "\n".join(self.twins[l]["failures"])
            self.assertIn(f"alike: 12 parts have the elements of {other}, one for one", found)

    def test_a_run_that_broke_does_not_block_the_next(self):
        out = self.tmp / "again"
        code, text = call("directions.py", TERN, "--only", "A", "--out", out, VERIFY_CHROMIUM="/nonexistent")
        self.assertEqual(code, 2, text)
        self.assertIn("did not run", text)
        self.assertFalse((out / "report.json").exists())
        # the next run gets past the look at the folder: it stops at an input that is not there
        text = call("directions.py", self.tmp / "no-input", "--out", out)[1]
        self.assertIn("directions.toml", text)
        self.assertNotIn("nothing was deleted", text)

    def test_one_look_alone_is_drawn_with_its_faults_and_the_three_stay(self):
        mine = self.tmp / "mine"
        shutil.copytree(TERN, mine, ignore=shutil.ignore_patterns("out"))
        shutil.copytree(self.good, mine / "out")
        change(mine / "A/components.css", lambda t: t + '\n[data-el="summary"] { padding-inline: 1px !important; }')
        code, text = call("directions.py", mine, "--only", "A")
        self.assertEqual(code, 1, text)
        self.assertRegex(text, r"A Split-flap: FAILED, drawn for you only, \d+ failure")
        self.assertEqual(sorted(p.name for p in (mine / "out/only-A").glob("*.png")), ["A-wide.png", "A.png"])
        self.assertTrue((mine / "out/overview.png").is_file())
        self.assertEqual((mine / "out/.gitignore").read_text(), "*\n")
        self.assertEqual(call("lock.py", mine / "out/only-A", "A", "--repo", self.tmp)[0], 1)

    def test_a_folder_of_somebody_else_is_not_deleted(self):
        other = self.tmp / "other"
        other.mkdir()
        (other / "work.txt").write_text("mine")
        (other / "report.json").write_text("{}")      # many tools write a file of this name
        self.assertEqual(call("directions.py", TERN, "--out", other)[0], 2)
        self.assertTrue((other / "work.txt").exists())

    def test_the_looks_are_never_the_place_of_the_output(self):
        mine = self.tmp / "work/directions"
        shutil.copytree(TERN, mine, ignore=shutil.ignore_patterns("out"))
        (mine / ".directions").touch()
        (mine.parent / ".directions").touch()
        for out in (mine, mine.parent, mine / "A", mine / "B/pictures"):
            with self.subTest(out.name):
                code, text = call("directions.py", mine, "--out", out)
                self.assertEqual((code, "name another folder" in text), (2, True), text)
        self.assertTrue((mine / "A/components.css").is_file())

    def test_the_live_page_works_alone_on_a_phone(self):
        got = subprocess.run(["node", str(HERE / "tests/live.mjs"), str(self.good / "live.html")], capture_output=True, text=True)
        self.assertEqual(got.returncode, 0, got.stderr)
        said = json.loads(got.stdout)
        seen = said["seen"]
        self.assertEqual(said["errors"], [])
        self.assertEqual({s["wide"] for s in seen}, {390})
        self.assertEqual({s["slider"] for s in seen}, {"42"}, "the parts are live, and they stay the same ones when the look changes")
        self.assertEqual(len({s["font"] for s in seen[:3]}), 3)
        self.assertEqual(len({s["idea"] for s in seen[:3]}), 3)
        self.assertEqual([s["mode"] for s in seen], ["light"] * 3 + ["dark"])
        self.assertIn("Never", said["under"])

    # ---- the lock

    def test_lock_writes_the_whole_look_and_design_md_repeats_no_value(self):
        repo = self.product("locked")
        self.assertEqual(len(list((repo / "design/approved").glob("*.png"))), 6)
        self.assertEqual({p.stem for p in (repo / "front/markup").glob("*.html")}, set(front.PARTS))
        css = (repo / "front/components.css").read_text()
        self.assertIn('"tern/', css)
        self.assertNotIn('"A/', css + (repo / "front/design/tokens.json").read_text())
        self.assertIn('name = "tern"', (repo / "front/app.toml").read_text())
        self.assertIn(":root", (repo / "front/app.css").read_text())
        text = (repo / "design/DESIGN.md").read_text()
        self.assertEqual(re.findall(r"#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em)\b", text), [])
        self.assertEqual(re.findall(r"^## (.+)$", text, re.M)[:7], ["Overview", "Colors", "Typography", "Layout", "Shapes", "Components", "Do's and Don'ts"])
        code, said = call("lock.py", self.good, "B", "--repo", repo)
        self.assertEqual((code, "--force" in said), (1, True))

    def test_force_replaces_the_look_and_keeps_the_files_of_a_person(self):
        repo = self.product("force")
        fonts = [f.name for f in (TERN / "A/fonts").glob("*.woff2")]
        mine = [repo / n for n in ("front/fonts/own.woff2", "front/notes.md", "design/approved/today-light.png", "design/notes.md", "design/DESIGN.md", "design/screens.spec.mjs", "src/precious.txt")]
        for f in mine:
            f.write_text("mine")
        change(repo / "front/components.css", lambda t: t + ".x { background: url(fonts/../../src/precious.txt); }")      # what is not in front/ is not the look's
        code, text = call("lock.py", self.good, "B", "--repo", repo, "--force")
        self.assertEqual(code, 0, text)
        self.assertEqual([f.read_text() for f in mine], ["mine"] * 7)
        self.assertIn("Paper ticket", (repo / "design/DESIGN.new.md").read_text())
        self.assertIn("does not compare the parts", text)
        self.assertFalse((repo / "front/fonts" / fonts[0]).exists(), "a font of the old look is left")
        self.assertEqual((repo / "design/approved/parts-390-dark.png").read_bytes(), (self.good / "pictures/B/parts-390-dark.png").read_bytes())
        self.assertEqual((repo / "front/markup/row.html").read_text(), (TERN / "B/markup/row.html").read_text())

    def test_lock_with_a_missing_source_or_a_part_run_changes_nothing(self):
        repo, part = self.product("missing"), self.tmp / "part"
        shutil.copytree(self.good, part)
        (part / "B/markup/row.html").unlink()
        state = lambda: {f: f.read_bytes() for d in ("front", "design") for f in (repo / d).rglob("*") if f.is_file()}
        before = state()
        code, text = call("lock.py", part, "B", "--repo", repo, "--force")
        self.assertEqual((code, "row.html" in text, "Traceback" in text), (1, True, False), text)
        (part / "C/design/tokens.json").write_text("{}")       # a look that does not build
        code, text = call("lock.py", part, "C", "--repo", repo, "--force")
        self.assertEqual((code, "nothing was changed" in text or "Traceback" not in text), (1, True), text)
        self.assertEqual(state(), before)
        change(part / "report.json", lambda d: d.update(whole=False))
        code, text = call("lock.py", part, "A", "--repo", repo, "--force")
        self.assertEqual((code, "--only" in text), (1, True), text)
        self.assertEqual(state(), before)

    # ---- the checks of a product

    def test_lint_a_token_passes_and_a_literal_fails(self):
        repo = self.product("lint")
        code, text = call("check.py", "lint", cwd=repo)
        self.assertEqual(code, 0, text)
        for file, bad, say in (("app.css", ".a { color: #ff0000; }", 'for "#ff0000" of "color"'), ("app.css", ".a { padding: 13px; }", "padding"), ("app.css", ".a { color: var(--i-made-this-up); }", "Unknown custom property"),
                               ("app.css", '@import url("https://example.com/a.css");', "import"), ("a.ts", "ctx.fillStyle = '#ff0000';", "src/a.ts:1 the colour #ff0000")):
            with self.subTest(bad):
                was = (repo / "src" / file).read_text()
                (repo / "src" / file).write_text(bad + "\n")
                code, text = call("check.py", cwd=repo, DESIGN_PART="lint")
                self.assertEqual((code, say in text), (1, True), text)
                (repo / "src" / file).write_text(was)

    def test_lint_holds_the_made_files_the_library_and_the_paths(self):
        repo = self.product("stale")
        change(repo / "front/components.css", lambda t: t + ".x { gap: 1px; }\n")
        code, text = call("check.py", "lint", cwd=repo)
        self.assertEqual((code, "front/app.css is not what the look gives" in text), (1, True), text)
        self.assertEqual(call("check.py", "build", cwd=repo)[0], 0)
        (repo / ".agent").mkdir()
        (repo / ".agent/profile.toml").write_text('[design]\nsource = ["src"]\nlib = "src/lib"\n')
        shutil.copytree(HERE.parent / "ui/lib", repo / "src/lib", ignore=shutil.ignore_patterns("*.md", "parts"))
        code, text = call("check.py", "lint", cwd=repo)
        self.assertEqual((code, "library: ok" in text), (0, True), text)
        change(repo / "src/lib/core.js", lambda t: t + "\n")
        self.assertIn("core.js is not the library's", call("check.py", "lint", cwd=repo)[1])
        (repo / ".agent/profile.toml").write_text('[design]\nsource = ["app"]\n')
        self.assertIn("app: no such file or folder", call("check.py", "lint", cwd=repo)[1])

    def test_the_locked_look_passes_in_a_browser_and_a_word_at_the_edge_does_not(self):
        repo = self.product("browser", "C")
        change(repo / "front/components.css", lambda t: t + '\n[data-el="summary"] { padding-inline: 2px !important; }')
        code, text = call("check.py", "front", cwd=repo)
        self.assertEqual(code, 1, text)
        self.assertRegex(text, r"disclosure words: summary.*\"Sound\"")
        self.assertNotRegex(text, r"\b(?:row|card|toast|slider) \w+: ")

    def test_pictures_equal_pass_and_a_small_change_fails(self):
        repo = self.product("screens")
        code, text = call("check.py", "screens", cwd=repo, GITHUB_ACTIONS="true")
        self.assertEqual(code, 0, text)
        self.assertIn("6 passed", text)
        ground = json.loads((repo / "front/roles.json").read_text())["ground"]

        # six steps of 255 in one channel, light only: Playwright's own tolerance (0.2) lets it pass
        def shift(d):
            value = next(t[ground] for t in d["sets"]["light"].values() if ground in t)["$value"]
            value["components"][1] = round(value["components"][1] - 6 / 255, 4)
            value["hex"] = "#%02x%02x%02x" % tuple(round(c * 255) for c in value["components"])
        change(repo / "front/design/tokens.json", shift)
        code, text = call("check.py", "screens", cwd=repo, GITHUB_ACTIONS="true")
        self.assertEqual(code, 1, text)
        self.assertIn("3 failed", text)

    def test_a_clone_beside_the_repo_is_told_to_be_installed(self):
        repo = self.product("clone")
        (repo / "node_modules/toolkit").unlink()
        code, text = call("check.py", "screens", cwd=repo)
        self.assertEqual((code, "add it to devDependencies" in text), (2, True), text)

    def test_outside_github_nothing_is_compared_and_no_picture_is_made(self):
        repo = self.product("laptop")
        code, text = call("check.py", "screens", cwd=repo, GITHUB_ACTIONS="")
        self.assertEqual(code, 0, text)
        self.assertIn("6 skipped", text)
        self.assertIn("NOT COMPARED here", text)
        before = (repo / "design/approved/parts-390-light.png").read_bytes()
        code, text = call("check.py", "screens", "--make", cwd=repo, GITHUB_ACTIONS="")
        self.assertEqual((code, "GitHub Actions only" in text), (1, True), text)
        self.assertEqual((repo / "design/approved/parts-390-light.png").read_bytes(), before)


if __name__ == "__main__":
    unittest.main()
