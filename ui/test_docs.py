"""The documentation site (ui/docs/): it is whole, a new part comes in with no change of code, a pinned copy is enough, and each planted fault is found. The browser: tests/lib-docs.spec.ts."""
import json
import re
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
sys.path.insert(0, str(UI / "docs"))
sys.path.insert(0, str(UI))
import blocks  # noqa: E402
import build  # noqa: E402
import check  # noqa: E402

PLANNED = json.loads((UI / "lib" / "states.json").read_text("utf-8"))["coming"][-1]["part"]  # any part that is only planned: the list gets shorter with each slice


def copy_of(ui: Path) -> Path:
    """What README.md says that a pinned copy needs, and no more."""
    for folder in ("lib", "fronts", "concepts", "docs"):
        shutil.copytree(UI / folder, ui / folder, ignore=shutil.ignore_patterns("out", "__pycache__"))
    (ui / "gallery").mkdir()
    for f in [*(UI / "gallery").glob("board*"), UI / "gallery" / "frame.css"]:
        shutil.copyfile(f, ui / "gallery" / f.name)
    for f in (UI.parent / "engines").glob("*/*.json"):
        (ui / "engines" / f.parent.name).mkdir(parents=True)
        shutil.copyfile(f, ui / "engines" / f.parent.name / f.name)
    shutil.copyfile(UI.parent / "CHANGELOG.md", ui / "CHANGELOG.md")
    (ui.parent / "tokens").mkdir()
    for name in ("showcase.py", "contrast.py", "extract.py"):
        shutil.copyfile(UI.parent / "tokens" / name, ui.parent / "tokens" / name)
    return ui


class Site(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        cls.top = Path(tmp.name)
        cls.out = cls.top / "site"
        build.write_site(UI, cls.out)

    def test_each_page_is_whole(self):
        self.assertEqual(check.faults(self.out, UI), [])

    def test_each_contract_has_a_page_and_two_builds_are_equal(self):
        parts = {f.stem for g in ("parts", "instruments") for f in (UI / "lib" / g).glob("*.json") if not f.name.endswith(".guide.json")}
        self.assertEqual({f.stem for f in (self.out / "parts").glob("*.html")}, parts)
        again = self.top / "again"
        build.write_site(UI, again)
        files = lambda at: {f.relative_to(at): f.read_bytes() for f in at.rglob("*") if f.is_file()}
        self.assertEqual(files(again), files(self.out))

    def test_the_files_of_a_part_are_those_that_take_py_brings(self):
        """The scripts and the styles: take.py adds the contract, the guide and the licence."""
        import take
        lib, source = build.Library(UI), take.Clone(UI.parent, "HEAD")
        for part in lib.parts:
            names = build.taken(lib.lib, part)
            try:
                want = sorted({f for n in names for f in take.files_of(take.made_of([n], source), source) if f.endswith((".js", ".css"))})
            except SystemExit:
                continue  # a part that is not committed yet
            self.assertEqual(sorted(build.files_of(lib.lib, names)), want or ["lib.css"], part.name)

    def test_a_pinned_copy_is_enough_and_new_things_come_in(self):
        """A part on the board, one that no board has, a look, an engine, a guide and a page by hand: files only."""
        ui = copy_of(self.top / "pin" / "ui")
        # two parts that are copies of parts with a guide, under names of their own
        for folder, old, new in (("parts", "tabs", "leaves"), ("instruments", "handpan", "gong")):
            at = ui / "lib" / folder
            for f in [*at.glob(f"{old}.*"), *(ui / "lib").glob(f"{old}.js")]:
                f.with_name(f.name.replace(old, new, 1)).write_text(f.read_text("utf-8").replace(old, new), "utf-8")
        for look in [*(ui / "fronts").iterdir(), *(ui / "concepts").iterdir()]:
            (look / "markup" / "leaves.html").write_text((look / "markup" / "tabs.html").read_text("utf-8").replace('"tabs"', '"leaves"'), "utf-8")
        order = json.loads((ui / "gallery" / "board.json").read_text("utf-8"))
        order["parts"].append("leaves")
        (ui / "gallery" / "board.json").write_text(json.dumps(order), "utf-8")
        shutil.copytree(ui / "fronts" / "ram", ui / "concepts" / "plainer")
        (ui / "engines" / "echo").mkdir()
        (ui / "engines" / "echo" / "echo.json").write_text(json.dumps({"name": "echo", "what": "Says it again."}), "utf-8")
        (ui / "docs" / "pages" / "install.md").write_text("# Install it\n\nSee [tabs](parts/tabs.md#how-to-use-it) and [the guide](../../guide.md).\n\n```sh\nls\n```\n", "utf-8")
        out = self.top / "grown"
        build.write_site(ui, out)
        self.assertEqual(check.faults(out, ui), [])
        read = lambda name: (out / name).read_text("utf-8")
        for part in ("leaves", "gong"):  # the check looked for each of them in all lists, twins and data; here, that they were there to be looked for
            self.assertIn(f"parts/{part}.md", read("llms.txt"))
            self.assertIn(f'data-part="{part}"', read(f"parts/{part}.html"))
        self.assertIn('id="live"', read("parts/leaves.html"))
        self.assertTrue((out / "looks" / "esc" / "leaves.json").is_file())
        self.assertNotIn('id="live"', read("parts/gong.html"), "no board has it: all words are there, and no picture")
        self.assertTrue('value="plainer"' in read("index.html"))
        self.assertIn("Says it again.", read("foundations.md"))
        self.assertIn('href="parts/tabs.html#how-to-use-it"', read("install.html"))
        self.assertIn(f'href="{build.REPO}/blob/main/ui/guide.md"', read("install.html"))
        self.assertIn("(parts/tabs.md#how-to-use-it)", read("install.md"))

    def test_a_look_that_does_not_draw_a_part_of_the_reading_takes_it_from_no_page(self):
        ui = copy_of(self.top / "new" / "ui")
        (ui / "concepts" / "minimal" / "markup" / "reader.html").unlink()
        out = self.top / "undrawn"
        build.write_site(ui, out)
        self.assertEqual(check.faults(out, ui), [])
        self.assertNotIn('id="live"', (out / "parts" / "reader.html").read_text("utf-8"))
        self.assertIn('id="live"', (out / "parts" / "drawer.html").read_text("utf-8"))

    def test_take_it_names_the_button_only_where_it_is(self):
        for page in (self.out / "parts").glob("*.html"):
            text = page.read_text("utf-8")
            self.assertEqual("“Copy a whole page”, over" in text, 'class="copy first"' in text, page.name)
            self.assertLessEqual('class="copy first"' in text, "&lt;!-- the example --&gt;" in text, f"{page.name}: the button has the empty page that it copies")

    def test_the_name_is_that_of_the_product(self):
        self.assertEqual(build.TITLE, json.loads((UI / "product" / "name.json").read_text("utf-8"))["name"])
        for page in self.out.glob("**/*.html"):
            if "try" not in page.parts:
                self.assertIn(f'<a class="home" href="{"../" if page.parent.name == "parts" else ""}index.html">{build.TITLE}</a>', page.read_text("utf-8"), page.name)

    def test_install_names_each_part_and_each_look_to_take(self):
        text = (self.out / "install.md").read_text("utf-8").split("## Which parts there are")[1].split("\n## ")[0]
        named = set(re.findall(r"`([\w-]+)`", text))
        lib = build.Library(UI)
        self.assertEqual({p.name for p in lib.parts} - named, set())
        self.assertEqual({k.name for k in lib.board.looks.values() if k.invented} - named, set())
        alone = re.search(r"([^.]*) have no script", text)[1]
        self.assertEqual(set(re.findall(r"`([\w-]+)`", alone)), {p.name for p in lib.parts if not build.script_of(lib.lib, p.name)})

    def test_the_line_at_the_foot_and_the_switch_for_search_engines(self):
        ui = copy_of(self.top / "line" / "ui")
        (ui / "PIN.toml").write_text('repo = "x/y"\ncommit = "0123456789abcdef0123456789abcdef01234567"\n', "utf-8")
        out = self.top / "found"
        build.write_site(ui, out, found=True)
        self.assertEqual(check.faults(out, ui, found=True), [])
        self.assertIn("Commit [0123456](", (out / "index.md").read_text("utf-8"))
        self.assertIn(">0123456</a>", (out / "parts" / "tabs.html").read_text("utf-8"))
        self.assertRegex((self.out / "index.html").read_text("utf-8"), r"Version 0, in work\. Commit <a [^>]*>[0-9a-f]{7}</a>")

    def test_the_skill_can_be_read_by_a_strict_reader(self):
        head = (self.out / "SKILL.md").read_text("utf-8").split("---\n")[1]
        for line in head.strip().split("\n"):
            value = line.partition(": ")[2]
            self.assertTrue(json.loads(value) if value.startswith('"') else ": " not in value, line)

    def test_a_page_that_is_missing_says_so(self):
        ui = copy_of(self.top / "less" / "ui")
        for name in ("install", "make-a-look"):
            (ui / "docs" / "pages" / f"{name}.md").unlink(missing_ok=True)
        guide = ui / "lib" / "parts" / "tabs.guide.json"
        guide.unlink()
        out = self.top / "missing"
        build.write_site(ui, out)
        self.assertEqual(check.faults(out, ui), [])
        for page in ("install.html", "install.md", "make-a-look.html", "llms.txt"):
            self.assertIn("in work", (out / page).read_text("utf-8"), page)
        self.assertIn(build.NOT_WRITTEN, (out / "parts" / "tabs.html").read_text("utf-8"))

    def test_a_part_with_no_state_is_named_and_the_site_is_built(self):
        """A guide that says "trial", as they did before AM-3, or nothing: the check says which field, and the other pages stand."""
        ui = copy_of(self.top / "stateless" / "ui")
        for part, new in (("tabs", '"state": "trial"'), ("card", '"was": "done"')):
            guide = ui / "lib" / "parts" / f"{part}.guide.json"
            guide.write_text(guide.read_text("utf-8").replace('"state": "done"', new), "utf-8")
        out = self.top / "no-state"
        build.write_site(ui, out)
        said = [f for f in check.faults(out, ui)]
        self.assertEqual(len(said), 2, said)
        for part in ("tabs", "card"):
            self.assertTrue(any(f.startswith(f"parts/{part}.html: has no state: `status.state` in {part}.guide.json") for f in said), said)

    def test_a_planned_part_leaves_the_list_when_its_contract_comes(self):
        ui = copy_of(self.top / "comes" / "ui")
        name = build.pretty(PLANNED)
        self.assertIn(f"<strong>{name}</strong>", (self.out / "index.html").read_text("utf-8"))
        for f in (ui / "lib" / "parts").glob("fit.*"):
            f.with_name(f.name.replace("fit", PLANNED, 1)).write_text(f.read_text("utf-8").replace('"fit"', f'"{PLANNED}"').replace("fit.", f"{PLANNED}."), "utf-8")
        shutil.copyfile(ui / "lib" / "fit.js", ui / "lib" / f"{PLANNED}.js")
        out = self.top / "came"
        build.write_site(ui, out)
        text = (out / "index.html").read_text("utf-8")
        self.assertNotIn(f"<strong>{name}</strong>", text)
        self.assertRegex(text, rf'parts/{PLANNED}\.html">{name}</a> <span class="sign done">')

    def test_each_planted_fault_is_found(self):
        def text(name, old, new):
            def plant(at):
                was = (at / name).read_text("utf-8")
                self.assertIn(old, was, f"{name}: the fault changes the file")
                (at / name).write_text(was.replace(old, new, 1), "utf-8")
            return plant

        def data(change):
            def plant(at):
                value = json.loads((at / "parts.json").read_text("utf-8"))
                change({p["part"]: p for p in value["parts"]})
                (at / "parts.json").write_text(json.dumps(value), "utf-8")
            return plant
        for name, plant, want in [
            ("a page that a search engine may list", text("parts/tabs.html", "noindex, nofollow", "all"), "no noindex"),
            ("an example that a search engine may list", text("try/tabs.views.html", "noindex, nofollow", "all"), "no noindex"),
            ("a file that names the address", lambda at: (at / "robots.txt").write_text("User-agent: *\nDisallow: /systems/\n"), "names the address"),
            ("a page that does not say how far it is", text("which.html", "Version 0, in work", "Version 1"), "how far"),
            ("a file that the example needs is not brought", data(lambda p: p["tabs"]["files"].remove("tabs.js")), "needs it"),
            ("the data of one part are other ones", text("parts/tabs.json", "library_never", "library_seldom"), "is not what parts.json says"),
            ("a link to nowhere", text("index.html", 'href="which.html"', 'href="wich.html"'), "is not there"),
            ("a place that is not in the page", text("parts/tabs.html", 'href="#how-to-use-it"', 'href="#how-to-use"'), "names a place"),
            ("an address from the root", text("index.html", 'href="site.css"', 'href="/site.css"'), "begins at the root"),
            ("a script of another host", text("foundations.html", 'src="js/page.js"', 'src="https://cdn.test/page.js"'), "of another host"),
            ("a style that asks another host", text("site.css", "body {", "@import 'https://cdn.test/a.css'; body {"), "asks another host"),
            ("two times one id", text("parts/tabs.html", 'id="how-to-use-it"', 'id="live"'), "two times"),
            ("a tag that is not closed", text("which.html", "</section>", ""), "closes"),
            ("no twin", lambda at: (at / "which.md").unlink(), "no twin"),
            ("a line of the guide is lost in the twin", text("parts/tabs.md", "One block opens and closes", ""), "the line of the guide is not there"),
            ("a line of the contract is lost on the page", text("parts/handpan.html", "makes a node", ""), "the line of the contract is not there"),
            ("the data say another thing", data(lambda p: p["tabs"]["contract"]["library_never"].pop()), "tabs is not what the contract"),
            ("a part is not in the data", data(lambda p: p["button"].update(part="knob")), "button is not what"),
            ("a part is not in llms.txt", text("llms.txt", "parts/handpan.md", "parts/tabs.md"), "does not name handpan"),
            ("a part is not in the skill", lambda at: (at / "SKILL.md").write_text((at / "SKILL.md").read_text("utf-8").replace("parts/handpan.md", "parts/tabs.md"), "utf-8"), "does not name handpan"),
            ("a part that the search does not find", text("search.json", "parts/handpan.html", "parts/tabs.html"), "does not find handpan"),
            ("a part in another group of the first page", text("index.md", "## Music", "## Musik"), "index.md: has handpan in no group"),
            ("a part in another group of the menu", text("parts/tabs.html", "<h2>Music</h2>", "<h2>Musik</h2>"), "its menu has handpan in another group"),
            ("the search has a part in another group", text("search.json", '"group":"Music"', '"group":"Navigation"'), "search.json: does not find"),
            ("the data have other groups", text("parts.json", '"name": "Music"', '"name": "Musik"'), "has other groups"),
            ("a menu with no part", text("parts/tabs.html", 'parts/handpan.html"', 'parts/tabs.html"'), "its list of parts has no handpan"),
            ("the code of an example is another one", text("parts/tabs.html", "Three days are free.&lt;", "Two days are free.&lt;"), "is another one"),
            ("the example that runs is another one", text("try/tabs.views.html", "Three days are free", "Two days are free"), "byte for byte"),
            ("a bad example looks good", text("parts/tabs.html", 'class="example bad"', 'class="example"'), "is not marked as bad"),
            ("a file of the library is another one", text("try/lib/core.js", "core 1", "core 2"), "is not the file of the library"),
            ("a code with no copy", text("parts/tabs.html", 'class="copy"', 'class="cop"'), "no button to copy"),
            ("a part with another state in the menu", text("which.html", '>Tabs</a><span class="sign done">Done', '>Tabs</a><span class="sign todo">Done'), "which.html: does not say that tabs is Done"),
            ("a part with another state in the list", text("index.html", '>Tabs</a> <span class="sign done">Done', '>Tabs</a> <span class="sign done">Stable'), "index.html: does not say that tabs is Done"),
            ("a part with no state on its page", text("parts/tabs.html", '<p><span class="sign done">Done</span></p>', ""), "parts/tabs.html: does not say that tabs is Done"),
            ("a mark that nobody explains", text("index.html", "It works, each look draws it, and no change is planned.", ""), "does not say what Done means"),
            ("a planned part is not in the list", text("index.html", f"<strong>{build.pretty(PLANNED)}</strong>", ""), f"how far {PLANNED} is"),
            ("the data have other states", text("parts.json", '"name": "In progress"', '"name": "Trial"'), "has other states"),
            ("the looks come before the end", text("parts/tabs.html", 'id="contract"', 'id="contract-2"><i id="looks"></i><i id="contract"'), "the looks do not come last"),
            ("another order in the twin", text("parts/tabs.md", "## Install", "## Keys and access"), "parts/tabs.md: has another order"),
            ("another order on the page", text("parts/alert.html", '<h2 id="install">Install</h2>', '<h2 id="install">Looks</h2>'), "parts/alert.html: has another order"),
            ("a page with no word about the looks", text("parts/alert.html", '<h2 id="looks">Looks</h2>', ""), "parts/alert.html: has another order"),
            ("a look is lost", lambda at: (at / "looks" / "esc" / "look.css").unlink(), "looks/esc/look.css"),
            ("nobody filled a place", text("foundations.md", "## Engines", "## Engines\n\n{{engine}}"), "nobody filled"),
        ]:
            with self.subTest(name):
                at = self.top / "planted"
                shutil.copytree(self.out, at)
                try:
                    plant(at)
                    self.assertIn(want, "\n".join(check.faults(at, UI)))
                finally:
                    shutil.rmtree(at)


class Markdown(unittest.TestCase):
    def test_a_page_by_hand(self):
        page = blocks.html(blocks.read("# A <b>\n\nOne\ntwo **bold `x`** [a](b.md).\n\n- one\n- two\n  - deep\n\n  more\n\n1. first\n   ```sh\n   ls  -l\n   ```\n2. second\n\n| a | b |\n|---|---|\n| `x\\|y` | 2 |\n\n> a note\n> goes on\n"))
        for want in ('<h1 id="a-b">A &lt;b&gt;</h1>', "<p>One two <strong>bold <code>x</code></strong> <a href=\"b.md\">a</a>.</p>", "<li>one</li>", "<li>deep</li>", "<p>more</p>", "ls  -l</code>", "<li>second</li>", "<td><code>x|y</code></td>", '<p class="note">a note goes on</p>'):
            self.assertIn(want, page)
        self.assertEqual(page.count("<ol>"), 1, "code in an item does not end the list")

    def test_a_twin_reads_back_as_the_same_page(self):
        text = (UI / "docs" / "pages" / "foundations.md").read_text("utf-8").replace("{{engines}}", "")
        self.assertEqual(blocks.html(blocks.read(blocks.markdown(blocks.read(text)))), blocks.html(blocks.read(text)))

    def test_code_in_a_line(self):
        code = lambda t: [c.text for c in blocks.said(t) if isinstance(c, blocks.Code)]
        self.assertEqual(code('a name (aria-label), data-release="stay", tab[aria-selected="true"], input:disabled, closed: :not([open]), --at and <output for="x">'), ["aria-label", 'data-release="stay"', 'tab[aria-selected="true"]', "input:disabled", ":not([open])", "--at", '<output for="x">'])
        self.assertEqual(code("a well-known word, 12:30 and rest: nothing"), [])
        self.assertEqual("".join(map(blocks.plain, blocks.said("in e.detail.value of partchange"))), "in e.detail.value of partchange")


if __name__ == "__main__":
    unittest.main()
