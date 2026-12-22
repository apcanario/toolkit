import copy
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import directions  # noqa: E402
from check import NS, TARGETS, token_findings  # noqa: E402

TERN = HERE / "fixtures/tern"
PICTURES = HERE / "fixtures/approved"     # A, made by GitHub Actions
IN_CI = os.environ.get("GITHUB_ACTIONS") == "true"


def call(script, *args, cwd=None, **env):
    got = subprocess.run([sys.executable, str(HERE / script), *map(str, args)], cwd=cwd, env={**os.environ, **env},
                         stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    return got.returncode, got.stdout


class Tokens(unittest.TestCase):
    """One planted fault for each thing a token file can get wrong."""

    def findings(self, change):
        doc = json.loads((TERN / "A/tokens.json").read_text())
        change(doc)
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "tokens.json"
            path.write_text(json.dumps(doc))
            return "\n".join(token_findings(path))

    def test_the_three_fixtures_pass(self):
        for letter in "ABC":
            self.assertEqual(token_findings(TERN / letter / "tokens.json"), [])

    def test_a_missing_type_role(self):
        self.assertIn("--d-title-size is missing", self.findings(lambda d: d["sets"]["light"]["semantic"].pop("d-title-size")))

    def test_a_missing_semantic_name(self):
        def change(d):
            d["sets"]["light"]["semantic"].pop("ks-danger")
            d["$extensions"][NS]["pairs"].pop()
        self.assertIn("--ks-danger is missing", self.findings(change))

    def test_a_name_that_the_kit_does_not_have(self):
        self.assertIn("--k-button-glow", self.findings(lambda d: d["sets"]["kit"]["component"].update({"k-button-glow": {"$type": "string", "$value": "none"}})))

    def test_a_value_of_the_wrong_kind(self):
        self.assertIn("not of the kind", self.findings(lambda d: d["sets"]["light"]["semantic"].update({"ks-radius": {"$type": "string", "$value": "none"}})))

    def test_low_contrast_in_the_dark_only(self):
        found = self.findings(lambda d: d["sets"]["dark"]["primitive"].update({"ink": copy.deepcopy(d["sets"]["dark"]["primitive"]["sheet"])}))
        self.assertIn("FAIL dark", found)
        self.assertNotIn("FAIL light", found)

    def test_a_pair_that_is_not_declared(self):
        self.assertIn("is not declared", self.findings(lambda d: d["$extensions"][NS]["pairs"].pop(0)))

    def test_no_dark_set(self):
        def change(d):
            d["sets"].pop("dark")
            d["$extensions"][NS]["targets"] = [t for t in TARGETS if t["set"] != "dark"]
        self.assertIn("no 'dark' set", self.findings(change))


class Markup(unittest.TestCase):
    SCREEN = {"name": "s", "title": "S", "blocks": {"head": "<h1>Boats</h1>", "list": '<p data-as="k-row">One</p>'}}

    def test_a_direction_orders_wraps_and_dresses_the_blocks(self):
        body, bad = directions.compose(self.SCREEN, '<div class="d-top">{{list k-card d-tile}}</div>\n{{head}}', "s.html")
        self.assertEqual((body, bad), ('<div class="d-top"><p class="k-card d-tile">One</p></div>\n<h1>Boats</h1>', []))

    def test_with_no_file_the_blocks_stand_in_their_order(self):
        self.assertEqual(directions.compose(self.SCREEN, None, "s.html")[0], '<h1>Boats</h1>\n<p class="k-row">One</p>')

    def test_the_content_is_the_same_in_each_direction(self):
        for template, say in (("{{head}}", "block list is used 0 times"), ("{{head}}{{list}}{{list}}", "used 2 times"),
                              ("{{head}}{{list}}{{more}}", "no block more"), ("<p>Sale</p>{{head}}{{list}}", "words of its own (Sale)")):
            self.assertIn(say, "\n".join(directions.compose(self.SCREEN, template, "s.html")[1]), template)

    def test_a_look_in_the_markup_is_refused(self):
        for text in ('<p style="color:red">', "<style>", '<img src="a.png">', '<p onclick="x()">', '<p class="hero">', '<p class="k-hero">', '<div style="--k-accent: #fff">'):
            self.assertTrue(directions.markup_findings(text), text)
        self.assertEqual(directions.markup_findings('<div class="k-card k-accent" style="--k-accent: var(--flag)">'), [])


class Run(unittest.TestCase):
    """The whole tool: once on the fixture, once with a fault in B that only a drawn page shows and one in C's layout."""

    @classmethod
    def setUpClass(cls):
        cls.tmp = Path(tempfile.mkdtemp())
        cls.good, cls.bad = cls.tmp / "good", cls.tmp / "bad"
        broken = cls.tmp / "broken/design/fixtures/tern"
        shutil.copytree(TERN, broken, ignore=shutil.ignore_patterns("out"))
        toml = (broken / "directions.toml").read_text().replace("../../../ui/gallery/fonts/", f"{HERE.parent}/ui/gallery/fonts/")
        (broken / "directions.toml").write_text(toml)
        with (broken / "B/layout.css").open("a") as f:
            f.write(".d-list { inline-size: 120vw; }\n")
        with (broken / "C/layout.css").open("a") as f:
            f.write(".d-list { padding: 13px; color: #ff0000; }\n")
        cls.bad.mkdir()
        (cls.bad / "report.json").write_text("{}")
        (cls.bad / "B.png").write_text("a picture of an older run")
        with ThreadPoolExecutor() as pool:
            cls.first, cls.second = pool.map(lambda a: call("directions.py", a[0], "--out", a[1]), [(TERN, cls.good), (broken, cls.bad)])

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.tmp)

    def product(self, name, **env):
        repo = self.tmp / name
        (repo / "src").mkdir(parents=True)
        (repo / "node_modules").mkdir()
        (repo / "node_modules/toolkit").symlink_to(HERE.parent, target_is_directory=True)
        (repo / "package.json").write_text('{"type": "module"}')
        self.assertEqual(call("lock.py", self.good, "A", "--repo", repo)[0], 0)
        (repo / "src/app.css").write_text(".a { color: var(--ks-fg); padding: var(--d-space-m); }\n")
        (repo / "src/a.ts").write_text("const ink = css.getPropertyValue('--ks-fg');\n")
        return repo

    def test_three_directions_give_four_pictures_and_a_live_page(self):
        code, text = self.first
        self.assertEqual(code, 0, text)
        self.assertEqual(sorted(p.name for p in self.good.glob("*.png")), ["A.png", "B.png", "C.png", "overview.png"])
        self.assertIn("directions: 3 of 3 shown", text)

    def test_a_direction_that_fails_is_not_shown_and_the_tool_says_why(self):
        code, text = self.second
        self.assertEqual(code, 1, text)
        self.assertRegex(text, r"B Ship's log: NOT SHOWN(.|\n)+/B/next.html light overflow: ")
        self.assertRegex(text, r"C The usual: NOT SHOWN(.|\n)+layout.css: .*color-no-hex")
        self.assertIn("A Signal board: shown", text)
        self.assertEqual(sorted(p.name for p in self.bad.glob("*.png")), ["A.png", "overview.png"])
        self.assertIn("<b>B is not shown.</b>", (self.bad / "live.html").read_text())
        self.assertEqual(call("lock.py", self.bad, "B", "--repo", self.tmp)[0], 1)

    def test_a_folder_of_somebody_else_is_not_deleted(self):
        other = self.tmp / "other"
        other.mkdir()
        (other / "work.txt").write_text("mine")
        self.assertEqual(call("directions.py", TERN, "--out", other)[0], 2)
        self.assertTrue((other / "work.txt").exists())

    def test_the_live_page_works_alone_on_a_phone(self):
        got = subprocess.run(["node", str(HERE / "tests/live.mjs"), str(self.good / "live.html")], capture_output=True, text=True)
        self.assertEqual(got.returncode, 0, got.stderr)
        said = json.loads(got.stdout)
        self.assertEqual(said["errors"], [])
        self.assertEqual({s["wide"] for s in said["seen"][:9]}, {390})
        self.assertEqual(len({s["ground"] for s in said["seen"][:9]}), 3)
        self.assertEqual([s["heading"] for s in said["seen"][:3]], ["Next boats", "Vorn to Holm", "New alert"])
        self.assertTrue(all(s["roles"] for s in said["seen"][:9]), "the kit gave no role: its script did not run on the new markup")
        self.assertNotEqual(said["seen"][9]["dark"], said["seen"][8]["ground"])

    def test_lock_writes_the_look_and_design_md_repeats_no_value(self):
        design = self.product("locked") / "design"
        self.assertEqual(len(list((design / "approved").glob("*.png"))), 6)
        self.assertEqual(json.loads((design / "tokens.json").read_text()), json.loads((TERN / "A/tokens.json").read_text()))
        text = (design / "DESIGN.md").read_text()
        self.assertEqual(re.findall(r"#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em)\b", text), [])
        heads = re.findall(r"^## (.+)$", text, re.M)
        self.assertEqual(heads[:7], ["Overview", "Colors", "Typography", "Layout", "Shapes", "Components", "Do's and Don'ts"])
        code, said = call("lock.py", self.good, "B", "--repo", design.parent)
        self.assertEqual(code, 1)
        self.assertIn("--force", said)

    def test_lint_a_token_passes_and_a_literal_fails(self):
        repo = self.product("lint")
        code, text = call("check.py", "lint", cwd=repo)
        self.assertEqual(code, 0, text)
        (repo / "src/app.css").write_text(".a { color: #ff0000; }\n")
        code, text = call("check.py", cwd=repo, DESIGN_PART="lint")
        self.assertEqual(code, 1)
        self.assertIn('for "#ff0000" of "color"', text)
        (repo / "src/app.css").write_text(".a { color: var(--ks-fg); }\n")
        (repo / "src/a.ts").write_text("ctx.fillStyle = '#ff0000';\n")
        code, text = call("check.py", "lint", cwd=repo)
        self.assertEqual(code, 1)
        self.assertIn("src/a.ts:1 the colour #ff0000", text)

    def test_lint_fails_on_a_stale_tokens_css_and_on_nothing_to_read(self):
        repo = self.product("stale")
        with (repo / "design/tokens.css").open("a") as f:
            f.write(":root { --ks-fg: #000; }\n")
        code, text = call("check.py", "lint", cwd=repo)
        self.assertEqual(code, 1)
        self.assertIn("is not what design/tokens.json gives", text)
        (repo / ".agent").mkdir()
        (repo / ".agent/profile.toml").write_text('[design]\nsource = ["app"]\n')
        self.assertIn("app: no such file or folder", call("check.py", "lint", cwd=repo)[1])

    def test_screens_equal_pass_and_a_small_change_fails(self):
        repo = self.product("screens")
        code, text = call("check.py", "screens", cwd=repo, GITHUB_ACTIONS="true")
        self.assertEqual(code, 0, text)
        page = repo / "design/approved/next.html"
        # six steps of 255 in one channel: Playwright's own tolerance (0.2) lets it pass, and 0.02 did too
        text = page.read_text()
        self.assertIn("--signal: #ffcf00", text)
        page.write_text(text.replace("--signal: #ffcf00", "--signal: #ffc900"))
        code, text = call("check.py", "screens", cwd=repo, GITHUB_ACTIONS="true")
        self.assertEqual(code, 1, text)
        self.assertIn("2 failed", text)

    def test_outside_github_nothing_is_compared_and_no_picture_is_made(self):
        repo = self.product("laptop")
        code, text = call("check.py", "screens", cwd=repo, GITHUB_ACTIONS="")
        self.assertEqual(code, 0)
        self.assertIn("6 skipped", text)
        self.assertIn("NOT COMPARED here", text)
        before = (repo / "design/approved/next-light.png").read_bytes()
        cli = HERE.parent / "node_modules/@playwright/test/cli.js"
        got = subprocess.run(["node", str(cli), "test", "-c", "design/screens.config.mjs", "-u"], cwd=repo, env={**os.environ, "GITHUB_ACTIONS": ""}, capture_output=True, text=True)
        self.assertEqual(got.returncode, 1)
        self.assertIn("GitHub Actions only", got.stdout)
        self.assertEqual((repo / "design/approved/next-light.png").read_bytes(), before)

    @unittest.skipUnless(IN_CI, "the pictures of design/fixtures/approved are from GitHub Actions; only it compares them")
    def test_this_run_draws_what_an_earlier_run_drew(self):
        repo = self.product("runs")
        new, old = sorted(self.good.glob("A/*.png")), sorted(PICTURES.glob("*.png"))
        self.assertEqual([p.name for p in new], [p.name for p in old])
        print(f"\ndesign: {sum(a.read_bytes() == b.read_bytes() for a, b in zip(new, old))} of {len(old)} pictures have the same bytes as the earlier run")
        for p in old:
            shutil.copy(p, repo / "design/approved" / p.name)
        code, text = call("check.py", "screens", cwd=repo)
        self.assertEqual(code, 0, text)


if __name__ == "__main__":
    unittest.main()
