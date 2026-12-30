"""The documentation site (ui/docs/): it is whole, a new part comes in with no change of code, a pinned copy is enough, and each planted fault is found. The browser: tests/lib-docs.spec.ts."""
import json
import os
import re
import shutil
import sys
import tempfile
import traceback
import unittest
from functools import lru_cache
from pathlib import Path

UI = Path(__file__).resolve().parent
sys.path.insert(0, str(UI / "docs"))
sys.path.insert(0, str(UI))
sys.path.append(str(UI / "gallery"))  # last: two scripts there are named build.py and check.py too
import board_each  # noqa: E402
import blocks  # noqa: E402
import build  # noqa: E402
import check  # noqa: E402
import side_by_side  # noqa: E402

PLANNED = json.loads((UI / "lib" / "states.json").read_text("utf-8"))["coming"][-1]["part"]  # any part that is only planned: the list gets shorter with each slice

NO_ICON = '<link rel="icon" href="data:,">'
ICONS = ("favicon.ico", "icon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "manifest.webmanifest")
# the head and the words as they were approved, word for word
HEAD_ICON = """<link rel="icon" href="./favicon.ico" sizes="32x32">
<link rel="icon" href="./icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="./apple-touch-icon.png">
<link rel="manifest" href="./manifest.webmanifest">
"""
ABOUT_SITE = {"@context": "https://schema.org", "@graph": [
    {"@type": "WebSite", "url": "https://armory-kit.com/", "name": "armory", "description": "Free components for your website or app. The usual ones, such as buttons, tabs and tables, and uncommon ones: a handpan, a step grid, a sphere of linked things.", "inLanguage": "en"},
    {"@type": "SoftwareSourceCode", "name": "armory", "url": "https://armory-kit.com/", "description": "Free components for your website or app.", "codeRepository": "https://github.com/apcanario/toolkit", "license": "https://opensource.org/license/mit"}]}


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


# ---- what each copy has that the library has not ----------------------------------------------------------------------------------------------

def grown(ui: Path) -> None:
    # two parts that are copies of parts with a guide, under names of their own
    for folder, old, new in (("parts", "tabs", "leaves"), ("instruments", "handpan", "gong")):
        at = ui / "lib" / folder
        for f in [*at.glob(f"{old}.*"), *(ui / "lib").glob(f"{old}.js")]:
            f.with_name(f.name.replace(old, new, 1)).write_text(f.read_text("utf-8").replace(old, new), "utf-8")
    for look in [*(ui / "fronts").iterdir(), *(ui / "concepts").iterdir()]:
        if (drawn := look / "markup" / "tabs.html").exists():
            (look / "markup" / "leaves.html").write_text(drawn.read_text("utf-8").replace('"tabs"', '"leaves"'), "utf-8")
    # the looks with a theme.css get it from the base
    (ui / "lib" / "draw" / "leaves.css").write_text((ui / "lib" / "draw" / "tabs.css").read_text("utf-8").replace('"tabs"', '"leaves"'), "utf-8")
    # and the hits of an instrument have a script beside it
    (ui / "lib" / "draw" / "gong-ink.js").write_text((ui / "lib" / "draw" / "handpan-ink.js").read_text("utf-8"), "utf-8")
    order = json.loads((ui / "gallery" / "board.json").read_text("utf-8"))
    order["parts"].append("leaves")
    (ui / "gallery" / "board.json").write_text(json.dumps(order), "utf-8")
    shutil.copytree(ui / "fronts" / "ram", ui / "concepts" / "plainer")
    (ui / "engines" / "echo").mkdir()
    (ui / "engines" / "echo" / "echo.json").write_text(json.dumps({"name": "echo", "what": "Says it again."}), "utf-8")
    (ui / "docs" / "pages" / "install.md").write_text("# Install it\n\nSee [tabs](parts/tabs.md#how-to-use-it) and [the guide](../../guide.md).\n\n```sh\nls\n```\n", "utf-8")


def undrawn(ui: Path) -> None:
    (ui / "concepts" / "minimal" / "markup" / "reader.html").unlink()


def pinned(ui: Path) -> None:
    (ui / "PIN.toml").write_text('repo = "x/y"\ncommit = "0123456789abcdef0123456789abcdef01234567"\n', "utf-8")


def missing(ui: Path) -> None:
    for name in ("install", "make-a-look"):
        (ui / "docs" / "pages" / f"{name}.md").unlink(missing_ok=True)
    guide = ui / "lib" / "parts" / "tabs.guide.json"
    guide.unlink()


def stateless(ui: Path) -> None:
    for part, new in (("tabs", '"state": "trial"'), ("card", '"was": "done"')):
        guide = ui / "lib" / "parts" / f"{part}.guide.json"
        guide.write_text(guide.read_text("utf-8").replace('"state": "done"', new), "utf-8")


def came(ui: Path) -> None:
    for f in (ui / "lib" / "parts").glob("fit.*"):
        f.with_name(f.name.replace("fit", PLANNED, 1)).write_text(f.read_text("utf-8").replace('"fit"', f'"{PLANNED}"').replace("fit.", f"{PLANNED}."), "utf-8")
    shutil.copyfile(ui / "lib" / "fit.js", ui / "lib" / f"{PLANNED}.js")


def not_ready(ui: Path) -> None:
    (ui / "take.py").unlink(missing_ok=True)


COPIES = {change.__name__: change for change in (grown, undrawn, pinned, missing, stateless, came, not_ready)}


class Site(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        cls.top = Path(tmp.name)
        cls.out = cls.top / "site"
        build.write_site(UI, cls.out)

    @classmethod
    @lru_cache(None)
    def copies(cls) -> dict:
        """{ name: (its site, its faults) } of each copy, and "again", the library a second time. A build uses one processor for many seconds, so they are made at the same time, each in a folder of its own. Who asks first waits for all."""
        def made(name):
            ui, out = copy_of(cls.top / "copies" / name / "ui"), cls.top / "sites" / name
            COPIES[name](ui)
            build.write_site(ui, out, found=name == "pinned")
            return out, None if name == "came" else check.faults(out, ui, found=name == "pinned")  # nobody asks for those of "came"

        def again():
            build.write_site(UI, cls.top / "sites" / "again")
            return cls.top / "sites" / "again", None

        def rooted():
            build.write_site(UI, out := cls.top / "sites" / "rooted", at_root=True)
            return out, check.faults(out, UI, found=True)

        def told(work):
            """What goes wrong with one copy is the matter of the test of that copy, and of no other."""
            try:
                return work()
            except BaseException:  # a SystemExit of the build too
                return traceback.format_exc()
        return dict(zip([*COPIES, "again", "rooted"], side_by_side.done([*(lambda name=name: told(lambda: made(name)) for name in COPIES), lambda: told(again), lambda: told(rooted)])))

    def copy(self, name: str) -> tuple:
        """(its site, its faults)"""
        got = self.copies()[name]
        if isinstance(got, str):
            self.fail(f"the copy {name!r} was not made: {got}")
        return got

    def test_each_page_is_whole(self):
        self.assertEqual(check.faults(self.out, UI), [])

    def test_each_contract_has_a_page_and_two_builds_are_equal(self):
        parts = {f.stem for g in ("parts", "instruments") for f in (UI / "lib" / g).glob("*.json") if not f.name.endswith(".guide.json")}
        self.assertEqual({f.stem for f in (self.out / "parts").glob("*.html")}, parts)
        again, _ = self.copy("again")
        files = lambda at: {f.relative_to(at): f.read_bytes() for f in at.rglob("*") if f.is_file()}
        self.assertEqual(files(again), files(self.out))

    def test_the_files_of_a_part_are_those_that_take_py_brings(self):
        """The scripts and the styles: take.py adds the contract, the guide and the licence."""
        import take
        lib, source = build.Library(UI), take.Clone(UI.parent, "HEAD")
        source.read = lru_cache(None)(source.read)  # each file is a run of git, and most components bring the same ones
        for part in lib.parts:
            names = build.taken(lib.lib, part)
            try:
                want = sorted({f for n in names for f in take.files_of(take.made_of([n], source), source) if f.endswith((".js", ".css"))})
            except SystemExit:
                continue  # a part that is not committed yet
            self.assertEqual(sorted(build.files_of(lib.lib, names)), want or ["lib.css"], part.name)

    def test_a_pinned_copy_is_enough_and_new_things_come_in(self):
        """A part on the board, one that no board has, a look, an engine, a guide and a page by hand: files only."""
        out, faults = self.copy("grown")
        self.assertEqual(faults, [])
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
        out, faults = self.copy("undrawn")
        self.assertEqual(faults, [])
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
                self.assertRegex(page.read_text("utf-8"), f'<a class="home" data-el="name" href="{"../" if page.parent.name == "parts" else ""}index.html"[^>]*>{build.TITLE}</a>', page.name)

    def test_install_names_each_part_and_each_look_to_take(self):
        text = (self.out / "install.md").read_text("utf-8").split("## Which components there are")[1].split("\n## ")[0]
        named = set(re.findall(r"`([\w-]+)`", text))
        lib = build.Library(UI)
        self.assertEqual({p.name for p in lib.parts} - named, set())
        self.assertEqual({k.name for k in lib.board.looks.values() if k.invented} - named, set())
        alone = re.search(r"([^.]*) have no script", text)[1]
        self.assertEqual(set(re.findall(r"`([\w-]+)`", alone)), {p.name for p in lib.parts if not build.script_of(lib.lib, p.name)})

    def test_the_line_at_the_foot_and_the_switch_for_search_engines(self):
        out, faults = self.copy("pinned")
        self.assertEqual(faults, [])
        self.assertIn("Commit [0123456](", (out / "index.md").read_text("utf-8"))
        self.assertIn(">0123456</a>", (out / "parts" / "tabs.html").read_text("utf-8"))
        self.assertRegex((self.out / "index.html").read_text("utf-8"), r"Version 0, in work\. Commit <a [^>]*>[0-9a-f]{7}</a>")

    def test_the_skill_can_be_read_by_a_strict_reader(self):
        head = (self.out / "SKILL.md").read_text("utf-8").split("---\n")[1]
        for line in head.strip().split("\n"):
            value = line.partition(": ")[2]
            self.assertTrue(json.loads(value) if value.startswith('"') else ": " not in value, line)

    def test_a_page_that_is_missing_says_so(self):
        out, faults = self.copy("missing")
        self.assertEqual(faults, [])
        for page in ("install.html", "install.md", "make-a-look.html", "llms.txt"):
            self.assertIn("in work", (out / page).read_text("utf-8"), page)
        self.assertIn(build.NOT_WRITTEN, (out / "parts" / "tabs.html").read_text("utf-8"))

    def test_a_part_with_no_state_is_named_and_the_site_is_built(self):
        """A guide that says "trial", as they did before AM-3, or nothing: the check says which field, and the other pages stand."""
        out, faults = self.copy("stateless")
        said = [f for f in faults]
        self.assertEqual(len(said), 2, said)
        for part in ("tabs", "card"):
            self.assertTrue(any(f.startswith(f"parts/{part}.html: has no state: `status.state` in {part}.guide.json") for f in said), said)

    def test_a_planned_part_leaves_the_list_when_its_contract_comes(self):
        name = build.pretty(PLANNED)
        self.assertIn(f"<strong>{name}</strong>", (self.out / "components.html").read_text("utf-8"))
        out, _ = self.copy("came")
        text = (out / "components.html").read_text("utf-8")
        self.assertNotIn(f"<strong>{name}</strong>", text)
        self.assertRegex(text, rf'parts/{PLANNED}\.html">{name}</a> <span class="sign done">')

    def test_the_words_of_the_home(self):
        """Approved by the owner of the library, letter for letter; on the page, in its twin, and the first two in the README of the product."""
        first = "Free components for your website or app."
        second = "armory has the usual ones, such as buttons, tabs and tables, and uncommon ones: a handpan, a step grid, a sphere of linked things. Many of them come in 15 themes, in light and dark, and you can make your own theme. It's free, and it will keep growing."
        give, line = "Give your AI this address and tell it what you want.", "Read https://armory-kit.com/llms.txt and use armory to build: [what you want]"
        for name in ("index.html", "index.md"):
            text = (self.out / name).read_text("utf-8")
            for words in (first, second, give, line, "Browse components", "Get started", "Build with AI"):
                self.assertIn(words, text, name)
        page = check.Page((self.out / "build-with-ai.html").read_text("utf-8"))
        self.assertIn(line, [c.strip() for c in page.codes])
        self.assertIn(give, page.read)
        readme = (UI / "product" / "README.md").read_text("utf-8")
        for words in (first, second, give, line):
            self.assertIn(words, readme)

    def test_the_sentence_for_an_ai_on_each_component(self):
        """The approved sentence, with the name of the component added."""
        give = "Give your AI this address and tell it what you want."
        for part in build.Library(UI).parts:
            line = f"Read https://armory-kit.com/llms.txt and use {part.word} from armory to build: [what you want]"
            page = check.Page((self.out / part.page).read_text("utf-8"))
            self.assertIn(line, [c.strip() for c in page.codes], part.name)
            self.assertIn(give, page.read, part.name)
            self.assertIn(line, (self.out / part.page).with_suffix(".md").read_text("utf-8"), part.name)

    def test_the_files_for_an_agent_begin_with_what_to_do(self):
        for name in ("llms.txt", "SKILL.md"):
            text = (self.out / name).read_text("utf-8")
            at = [text.index(f"**{n}. ") for n in range(1, 8)]
            self.assertEqual(at, sorted(at), name)
            self.assertLess(text.index("## Build a page: the steps"), 1000, name)
            self.assertLess(at[-1], text.index("](parts/button.md)"), f"{name}: the steps come before the list")

    def test_the_site_at_an_address_of_its_own(self):
        """Only the site at the root of SITE names its address: a copy in a folder of another site has none of this."""
        for name in ("CNAME", "robots.txt", "sitemap.xml", "404.html", "link.png", *ICONS):
            self.assertFalse((self.out / name).exists(), name)
        for no in ("canonical", "og:", "tdm-reservation", "privacy.html", "favicon", ".webmanifest", "ld+json"):
            self.assertNotIn(no, (self.out / "index.html").read_text("utf-8"))
        self.assertIn(NO_ICON, (self.out / "index.html").read_text("utf-8"))
        out, faults = self.copy("rooted")
        self.assertEqual(faults, [])
        self.assertEqual((out / "CNAME").read_text("utf-8"), "armory-kit.com\n")
        picture = (out / "link.png").read_bytes()
        self.assertEqual((picture[:8], int.from_bytes(picture[16:20]), int.from_bytes(picture[20:24])), (b"\x89PNG\r\n\x1a\n", 1200, 630))
        self.assertLess(len(picture), 300_000)
        head = (out / "index.html").read_text("utf-8").split("</head>")[0]
        self.assertIn("<title>armory: free components for your website or app</title>", head)
        self.assertIn('content="https://armory-kit.com/link.png"', head)
        # the icon: each page asks for it at the root, a page two folders down and the page for a wrong address too. An example is what a person copies, and has none
        for name in ICONS:
            self.assertEqual((out / name).read_bytes(), (UI / "docs" / "icons" / name).read_bytes(), name)
        for page, up in (("index.html", "./"), ("which.html", "./"), ("parts/tabs.html", "../"), ("404.html", "/")):
            text = (out / page).read_text("utf-8")
            self.assertIn(HEAD_ICON.replace("./", up), text, page)
            self.assertNotIn(NO_ICON, text, page)
        self.assertIn(NO_ICON, (out / "try" / "tabs.views.html").read_text("utf-8"))
        # what a search engine reads of the site: the approved words, on the home alone
        self.assertEqual([json.loads(d) for d in re.findall(r'<script type="application/ld\+json">(.*?)</script>', head, flags=re.S)], [ABOUT_SITE])
        self.assertEqual([p.name for p in out.rglob("*.html") if "ld+json" in p.read_text("utf-8")], ["index.html"])

        change = lambda file, old, new: lambda text: (file, text(file).replace(old, new, 1))
        for name, plant, want in (
            ("a page is not in the sitemap", change("sitemap.xml", "<url><loc>https://armory-kit.com/parts/tabs.html</loc></url>\n", ""), "sitemap.xml: does not list"),
            ("the robots do not find it", change("robots.txt", "Sitemap:", "Map:"), "robots.txt: does not lead"),
            ("a robot is kept out", change("robots.txt", "Allow:", "Disallow:"), "keeps somebody out"),
            ("a page has the address of another one", change("parts/tabs.html", 'canonical" href="https://armory-kit.com/parts/tabs', 'canonical" href="https://armory-kit.com/parts/card'), "parts/tabs.html: says that its address"),
            ("a link shows another title", change("which.html", 'og:title" content="', 'og:title" content="x'), "which.html: a link to it does not show"),
            ("a link shows no picture", change("which.html", "link.png", "lost.png"), "which.html: a link to it has no picture"),
            ("a page that may be mined", change("try/tabs.views.html", "tdm-reservation", "tdm"), "try/tabs.views.html: does not keep"),
            ("no way to the privacy page", change("which.html", "pedrocanario.info/privacy.html", "pedrocanario.info/"), "which.html: does not lead to the privacy page"),
            ("the page for a wrong address asks its own folder", change("404.html", 'href="/site.css"', 'href="site.css"'), "404.html: \"site.css\" does not begin at the root"),
            ("the page for a wrong address leads nowhere", change("404.html", 'href="/which.html"', 'href="/wich.html"'), "404.html: \"/wich.html\" is not there"),
            ("a page with no icon", change("which.html", 'href="./icon.svg"', 'href="data:,"'), "which.html: does not ask for the icon"),
            ("a page deep down asks for the icon in its own folder", change("parts/tabs.html", 'href="../favicon.ico"', 'href="favicon.ico"'), "parts/tabs.html: does not ask for the icon"),
            ("the page for a wrong address has no icon", change("404.html", 'href="/apple-touch-icon.png"', 'href="/link.png"'), "404.html: does not ask for the icon"),
            ("the icon is another one", change("icon.svg", "#ffffff", "#eeeeee"), "icon.svg: is not the file of ui/docs/icons"),
            ("the manifest names a picture that is not there", change("manifest.webmanifest", "icon-192.png", "icon-193.png"), "manifest.webmanifest: is not the file of ui/docs/icons"),
            ("a search engine reads other words than a person", change("index.html", '"description": "Free components for your website or app. The', '"description": "Components. The'), "index.html: does not tell a search engine"),
            ("a search engine reads of another licence", change("index.html", "license/mit", "license/gpl"), "index.html: does not tell a search engine"),
            ("a search engine cannot read it", change("index.html", '{"@context"', '{@context"'), "index.html: does not tell a search engine"),
            ("the icon has no size", change("which.html", ' sizes="32x32"', ""), "which.html: does not ask for the icon"),
            ("a search engine reads of the site on another page", change("which.html", "</head>", '<script type="application/ld+json">{}</script></head>'), "which.html: tells a search engine of the whole site"),
            ("the page for a wrong address is in a search", change("404.html", 'content="noindex"', 'content="all"'), "404.html: a search engine may list it"),
        ):
            file, new = plant(lambda f: (out / f).read_text("utf-8"))
            was = (out / file).read_bytes()
            self.assertNotEqual(new.encode(), was, name)
            (out / file).write_text(new, "utf-8")
            with self.subTest(name):
                self.assertIn(want, "\n".join(check.faults(out, UI, found=True)))
            (out / file).write_bytes(was)
        for name in ICONS:
            (out / name).unlink()
        with self.subTest("the icons are not there"):
            self.assertLessEqual({f"{name}: is not the file of ui/docs/icons" for name in ICONS}, set(check.faults(out, UI, found=True)))

    def test_what_is_ready_is_what_take_brings(self):
        """An agent with no Python has the same markup, fonts and scripts, and in one style sheet the rules and the layouts."""
        import take
        files = json.loads((self.out / "ready" / "files.json").read_text("utf-8"))
        self.assertEqual(sorted(files["themes"]), build.to_take(build.Library(UI)))
        self.assertEqual((self.out / "ready" / "LICENSE").read_bytes(), (UI.parent / "LICENSE").read_bytes())
        names = ["tabs", "switch", "slider", "handpan"]
        for look, of in files["themes"].items():
            brought = take.look_of(look, names, build.Files(UI))
            there = self.out / "ready" / look       # `look` of a component is for all themes, and a page takes it "when it is there": the base draws the handpan of fantasy, and that of scifi has a script of its own
            named = {*of["files"], *(f for n in names for f in files["components"][n]["look"] if (there / f).is_file()), *(f"markup/{m}.html" for n in names for m in files["components"][n]["markup"])}
            self.assertEqual({n.removeprefix("look/") for n in brought}, named, look)
            for name, body in brought.items():
                if name.endswith(".d.ts"):
                    self.assertIn("instruments/handpan.d.ts", files["components"]["handpan"]["lib"], "the types of a look stand on those of the component")
                if name != "look/look.css":
                    self.assertEqual((self.out / "ready" / look / re.sub(r"(markup/.+)\.html", r"\1.txt", name[5:])).read_bytes(), body, name)

    def test_a_copy_with_no_take_does_not_speak_of_what_is_ready(self):
        out, faults = self.copy("not_ready")
        self.assertEqual(faults, [])
        self.assertFalse((out / "ready").exists())
        self.assertNotIn("ready/", (out / "llms.txt").read_text("utf-8"))

    def test_the_style_sheet_of_the_live_parts_has_no_layout_that_no_page_shows(self):
        """It had those of all parts of a desktop app, and each new one made each page heavier."""
        board = board_each.order(UI)
        text = (self.out / "looks" / "stage.css").read_text("utf-8")
        self.assertEqual([n for n in board["desk"] if f'[data-part="{n}"]' in text], [])
        for script in (self.out / "js").glob("part-*.js"):
            self.assertIn(script.stem[5:], board["parts"])

    def test_no_old_address_is_dead(self):
        """Each page is there, and each place in it: with its id, or with a link of that id to where it stands now (page.js goes on). That those links lead somewhere, check.py holds."""
        old = json.loads((UI / "docs" / "data" / "addresses.json").read_text("utf-8"))["pages"]
        self.assertGreater(len(old), 8)
        for page, places in old.items():
            self.assertEqual(set(places) - set(check.Page((self.out / page).read_text("utf-8")).ids), set(), page)

    def test_the_words_part_and_look(self):
        words = check.other_words
        for line in ("A look draws it", "in this look.", "Parts that no kit has", "the part, and `x`", "for one look only", "a part of its own", "The look: rcl", "the looks here"):
            self.assertTrue(words(line), line)
            self.assertFalse(words(check.changed(line)), line)
        for line in ("a part of the page", "a person looks for one", "look at e.target", "draw(part) in it", "parts/tabs.json", "data-part", 'phase: "look"', "how it looks", "it looks like a fault", "part 15 of a plan", "painted again in part", "they take part in it", "this looks odd", "the text looks grey", "the control looks disabled", "for the most part", '"look here"'):
            self.assertEqual((words(line), check.changed(line)), ((), line))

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
        planted = [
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
            ("a style that asks another host", text("site.css", "body{", "@import 'https://cdn.test/a.css'; body{"), "asks another host"),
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
            ("a part in another group of the list", text("components.md", "## Music", "## Musik"), "components.md: has handpan in no group"),
            ("a part in another group of the menu", text("parts/tabs.html", ">Music <small>", ">Musik <small>"), "its menu has handpan in another group"),
            ("a group with another number in the menu", text("parts/tabs.html", ">Actions <small>", ">Actions <small>1"), "its menu does not say how many components each group has"),
            ("the search has a part in another group", text("search.json", '"group":"Music"', '"group":"Navigation"'), "search.json: does not find"),
            ("the data have other groups", text("parts.json", '"name": "Music"', '"name": "Musik"'), "has other groups"),
            ("a menu with no part", text("parts/tabs.html", 'parts/handpan.html"', 'parts/tabs.html"'), "its list of parts has no handpan"),
            ("a page names a part and has no link to it", lambda at: (at / "which.html").write_text((at / "which.html").read_text("utf-8").replace('parts/tabs.html"', 'parts/card.html" title="tabs"'), "utf-8"), "which.html: its list of parts has no tabs"),
            ("the code of an example is another one", text("parts/tabs.html", "Three days are free.&lt;", "Two days are free.&lt;"), "is another one"),
            ("the example that runs is another one", text("try/tabs.views.html", "Three days are free", "Two days are free"), "byte for byte"),
            ("a bad example looks good", text("parts/tabs.html", 'class="example bad"', 'class="example"'), "is not marked as bad"),
            ("a file that an agent copies is not there", lambda at: (at / "ready" / "minimal" / "markup" / "tabs.txt").unlink(), "ready/files.json names it"),
            ("a file of the library is another one", text("try/lib/core.js", "core 1", "core 2"), "is not the file of the library"),
            ("a code with no copy", text("parts/tabs.html", 'class="copy"', 'class="cop"'), "no button to copy"),
            ("a part with another state in the menu", text("which.html", '>Tabs</a><span class="sign done">Done', '>Tabs</a><span class="sign todo">Done'), "which.html: does not say that tabs is Done"),
            ("a part with another state in the list", text("components.html", '>Tabs</a> <span class="sign done">Done', '>Tabs</a> <span class="sign done">Stable'), "components.html: does not say that tabs is Done"),
            ("a part with no state on its page", text("parts/tabs.html", '<p><span class="sign done">Done</span></p>', ""), "parts/tabs.html: does not say that tabs is Done"),
            ("a mark that nobody explains", text("components.html", "It works, each theme draws it, and no change is planned.", ""), "does not say what Done means"),
            ("a planned part is not in the list", text("components.html", f"<strong>{build.pretty(PLANNED)}</strong>", ""), f"how far {PLANNED} is"),
            ("the data have other states", text("parts.json", '"name": "In progress"', '"name": "Trial"'), "has other states"),
            ("the looks come before the end", text("parts/tabs.html", 'id="contract"', 'id="contract-2"><i id="looks"></i><i id="contract"'), "the looks do not come last"),
            ("another order in the twin", text("parts/tabs.md", "## Install", "## Keys and access"), "parts/tabs.md: has another order"),
            ("another order on the page", text("parts/alert.html", '<h2 id="install">Install</h2>', '<h2 id="install">Themes</h2>'), "parts/alert.html: has another order"),
            ("a page with no word about the looks", text("parts/alert.html", '<h2 id="looks">Themes</h2>', ""), "parts/alert.html: has another order"),
            ("a page says part to a reader", text("install.html", "You copy the components", "You copy the parts"), 'says "part" or "look" to a reader'),
            ("a name that is only heard says look", text("parts/tabs.html", 'aria-label="Theme"', 'aria-label="Look"'), 'says "part" or "look" to a reader'),
            ("the file for an agent says look", text("llms.txt", "A theme draws it", "A look draws it"), 'says "part" or "look" to a reader'),
            ("the name leads to another page", text("which.html", 'data-el="name" href="index.html"', 'data-el="name" href="which.html"'), "its name does not lead home"),
            ("the section of the page is closed", text("themes.html", 'aria-expanded="true" aria-controls="of-themes"', 'aria-expanded="false" aria-controls="of-themes"'), "is not the one that is open"),
            ("the page is not marked in the menu", text("changes.html", ' aria-current="page"', ""), "is not marked in the menu"),
            ("a look is lost", lambda at: (at / "looks" / "esc" / "look.css").unlink(), "looks/esc/look.css"),
            ("nobody filled a place", text("foundations.md", "## Engines", "## Engines\n\n{{engine}}"), "nobody filled"),
        ]

        def found(some):
            """What the check says of each of these, in a folder of this process alone: the site with one file changed."""
            at, said = Path(tempfile.mkdtemp(dir=self.top)) / "planted", {}
            for name, plant, _ in some:
                shutil.copytree(self.out, at)
                try:
                    plant(at)
                    said[name] = True, "\n".join(check.faults(at, UI))
                except Exception:
                    said[name] = False, traceback.format_exc()
                finally:
                    shutil.rmtree(at)
            return said
        self.assertEqual(check.faults(self.out, UI), [])  # with it this process has read each page, and so has each copy of it: of a planted site one file is new
        many, said = os.cpu_count() or 1, {}
        for one in side_by_side.done([lambda i=i: found(planted[i::many]) for i in range(many)]):
            said |= one
        self.assertEqual(len(said), len(planted))
        for name, _, want in planted:
            with self.subTest(name):
                good, words = said[name]
                self.assertTrue(good, words)
                self.assertIn(want, words)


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
