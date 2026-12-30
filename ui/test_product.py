"""The folder for a stranger (ui/product/build.py): the same bytes each time, whole, nothing in it that must not go out, and take.py works in it with no network and no git."""
import hashlib
import importlib.util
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

UI = Path(__file__).resolve().parent
# by its path: ui/docs has a build.py too, and all tests of ui/ run in one process
spec = importlib.util.spec_from_file_location("product_build", UI / "product/build.py")
build = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build)

# the build and its texts are those of the commit, so what is asked here is too: a change counts when it is committed
NAME, VERSION = json.loads(build.git("show", "HEAD:ui/product/name.json"))["name"], build.git("show", "HEAD:ui/product/VERSION").decode().strip()


def run(*args, **more):
    return subprocess.run([sys.executable, *map(str, args)], capture_output=True, text=True, **more)


def bytes_of(folder: Path) -> dict:
    return {p.relative_to(folder).as_posix(): p.read_bytes() for p in folder.rglob("*") if p.is_file()}


class Product(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        cls.tmp = Path(tmp.name)
        cls.tree = cls.tmp / NAME
        # the second build goes into a clone with an old file
        cls.second = cls.tmp / "clone"
        for file in (".github/own.yml", "gone.txt", "VERSIONS.md"):
            (cls.second / file).parent.mkdir(parents=True, exist_ok=True)
            (cls.second / file).write_text("old", "utf-8")
        cls.git("init", "-q")
        cls.git("add", "-A")
        cls.git("commit", "-qm", "old")
        two = [subprocess.Popen([sys.executable, str(UI / "product/build.py"), str(out)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, env={**os.environ, "PYTHONHASHSEED": seed}) for out, seed in ((cls.tree, "1"), (cls.second, "2"))]
        said = [p.communicate()[0] for p in two]
        if any(p.returncode for p in two):
            raise AssertionError("\n".join(said))
        cls.files = bytes_of(cls.tree)
        board = json.loads(cls.files["ui/gallery/board.json"])
        cls.looks = {*board["concepts"], *board["looks"]}

    @classmethod
    def git(cls, *args):
        subprocess.run(["git", "-C", cls.second, "-c", "user.name=t", "-c", "user.email=t", "-c", "commit.gpgsign=false", *args], check=True, capture_output=True)

    def take(self, *args, tree=None):
        return run((tree or self.tree) / "ui/take.py", *args, cwd=self.tmp, env={**os.environ, "HTTPS_PROXY": "http://127.0.0.1:9", "PYTHONDONTWRITEBYTECODE": "1"})

    def test_the_same_bytes(self):
        self.assertEqual({n: b for n, b in bytes_of(self.second).items() if not n.startswith((".git/", ".github/"))}, self.files)
        self.assertTrue((self.second / ".git/HEAD").is_file())
        self.assertEqual((self.second / ".github/own.yml").read_text(), "old")

    def test_only_the_library(self):
        tops = {n.split("/")[0] for n in self.files}
        self.assertEqual(tops, {*build.TEXTS, "ACCESS.md", "LICENSE", "VERSION", ".gitignore", ".gitattributes", "package.json", "package-lock.json", "design", "docs", "engines", "tokens", "ui"})
        self.assertEqual({n.split("/")[2] for n in self.files if n.startswith("design/")}, self.looks)
        self.assertFalse([n for n in self.files if re.search(r"(^|/)(tests|product)/|design/(gallery|app\.tokens)\.json|\.test\.|(^|/)test_", n)])

    def test_the_parts_are_those_of_the_source(self):
        """Byte for byte: an app that takes from there has the same files as one that takes from here."""
        rows = (line.split(maxsplit=3) for line in build.git("ls-tree", "-r", "HEAD", "ui/lib", "ui/concepts", "ui/fronts").decode().splitlines())
        here = {name: blob for _, _, blob, name in rows if name != "ui/lib/README.md" and not name.endswith(("design/gallery.json", "design/app.tokens.json"))}
        own = {n for change in json.loads(build.git("show", "HEAD:ui/product/looks.json"))["changes"] for n in change["files"]} | {"ui/fronts/wado/markup/sheet.html", "ui/fronts/grv/LICENSE-icons.txt"}
        now = {n: hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest() for n, b in self.files.items() if n.startswith(("ui/lib/", "ui/concepts/", "ui/fronts/"))}
        self.assertEqual({n for n in {*now, *here} if now.get(n) != here.get(n)}, {n for n in own if n.startswith("ui/")})

    def test_the_words(self):
        for name in build.TEXTS:
            self.assertNotIn("{{", self.files[name].decode(), name)
        self.assertIn(NAME, self.files["docs/index.html"].decode())
        self.assertNotIn("There is no version yet", self.files["docs/install.md"].decode())
        self.assertIn(f"Version {VERSION}", self.files["docs/changes.md"].decode())
        self.assertEqual(json.loads(self.files["ui/files.json"])["tag"], f"ui-v{VERSION}")
        # each part and each look stands in the changelog of the first version
        told = set(re.findall(r"`([\w-]+)`", self.files["CHANGELOG.md"].decode()))
        self.assertFalse({Path(n).name[:-11] for n in self.files if re.fullmatch(r"ui/lib/\w+/[\w-]+\.guide\.json", n)} - told)

    def test_the_folder_of_the_pages_keeps_its_domain(self):
        """GitHub Pages serves docs/ at the domain that docs/CNAME names. A new version writes the folder again, and with no CNAME it takes the domain away."""
        self.assertEqual(self.files["docs/CNAME"], b"armory-kit.com\n")
        for name in (".nojekyll", "404.html", "robots.txt", "sitemap.xml", "link.png", "favicon.ico", "icon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "manifest.webmanifest"):
            self.assertIn(f"docs/{name}", self.files)
        self.assertIn("https://armory-kit.com/llms.txt", self.files["README.md"].decode())
        self.assertEqual([n for n, b in self.files.items() if b"portfolio/systems/library" in b], [])

    def test_no_address_goes_nowhere(self):
        """Each link in a page goes to a file that is here, and each address of the source is one that must be there."""
        for name, body in self.files.items():
            if not name.startswith("docs/") or not name.endswith((".html", ".md")) or "/try/" in name:
                continue
            text = body.decode()
            text = re.sub(r"<pre.*?</pre>", "", text, flags=re.S) if name.endswith(".html") else re.sub(r"```.*?```", "", text, flags=re.S)
            for to in set(re.findall(r'href="([^"#?]+)' if name.endswith(".html") else r"\]\(([^)\s#]+)", text)):
                if not re.match(r"\w+:|//|/src/", to):
                    self.assertTrue(os.path.normpath(f"{Path(name).parent}/{to}") in self.files or (self.tree / Path(name).parent / to).is_dir(), f"{name}: {to}")
            for path in re.findall(rf"github\.com/{build.SOURCE}/(?:blob|tree)/main/([\w./-]*\w)", text):
                self.assertNotIn(path, self.files, name)

    def test_each_address_of_the_public_repo_is_in_the_folder(self):
        """As GitHub has it: a file under blob, a folder under tree."""
        for name, body in self.files.items():
            if name.endswith((".md", ".html", ".json", ".txt")):
                for kind, path in re.findall(rf"github\.com/apcanario/{NAME}/(blob|tree)/main/([\w./-]*\w)", body.decode()):
                    self.assertTrue((self.tree / path).is_file() if kind == "blob" else (self.tree / path).is_dir(), f"{name}: {kind} {path}")

    def test_no_sign_of_others(self):
        """The emblem and the written name of a style of karate stand in no file, the pages of the documentation too; the licence of the icons is whole."""
        emblem = re.search(r'class="dove"[^>]* d="([^"]{60})', build.git("show", "HEAD:ui/fronts/wado/markup/sheet.html").decode())[1].encode()
        for name, body in self.files.items():
            body = re.sub(rb"[A-Za-z0-9+/]{400,}={0,2}", b"", body)          # a typeface as base64 (docs/make/) has each four letters somewhere
            for sign in (emblem, b"548C", "\u548c\u9053\u6d41".encode(), b"Wado-Ryu handbook", b"second brain"):
                self.assertNotIn(sign, body, name)
        self.assertIn(b"TERMS AND CONDITIONS", self.files["ui/fronts/grv/LICENSE-icons.txt"])

    def test_the_check_of_the_documentation_passes_over_it(self):
        """The site that hosts docs/ asks ui/docs/check.py before it goes out: with the version, no fault; without it, the check says that the version is another one."""
        spec = importlib.util.spec_from_file_location("docs_check", UI / "docs/check.py")
        check = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(check)
        with tempfile.TemporaryDirectory() as tmp:
            build.export("HEAD", Path(tmp))
            self.assertEqual(check.faults(self.tree / "docs", Path(tmp) / "ui", found=True, taken={"repo": f"apcanario/{NAME}", "tag": f"ui-v{VERSION}"}), [])
            self.assertTrue(check.faults(self.tree / "docs", Path(tmp) / "ui", found=True))
        self.assertIn(f"Version {VERSION}: ".encode(), self.files["docs/index.html"])

    def test_each_look_can_be_taken(self):
        self.assertEqual(len(self.looks), 15)
        with ThreadPoolExecutor(4) as pool:
            done = dict(zip(sorted(self.looks), pool.map(lambda look: self.take("tabs", "sheet", "dial", "--look", look, "--into", self.tmp / "each" / look), sorted(self.looks))))
        for look, got in done.items():
            self.assertIn(f"`{look}`", self.files["README.md"].decode())
            self.assertIn(look, self.files["NOTICE.md"].decode())
            lib = self.tmp / "each" / look
            self.assertEqual(got.returncode, 0, got.stdout + got.stderr)
            home = next(p for p in (self.tree / "ui").glob(f"*/{look}") if p.is_dir())
            for file in [*home.glob("fonts/*"), *home.glob("LICENSE*"), *home.glob("front.js")]:
                self.assertTrue((lib / "look" / file.relative_to(home)).is_file(), f"{look}: {file.name}")

    def test_the_lines_to_copy(self):
        install, page = self.files["docs/install.md"].decode(), self.files["docs/parts/tabs.md"].decode()
        for line in (f"curl -fsSO https://raw.githubusercontent.com/apcanario/{NAME}/ui-v{VERSION}/ui/take.py", f"git clone https://github.com/apcanario/{NAME}\n", f"python3 {NAME}/ui/take.py tabs"):
            self.assertIn(line, install)
        self.assertNotIn("taken.mjs", install)
        self.assertIn(f"python3 ../{NAME}/ui/take.py tabs", page)
        app = self.files["ui/example/README.md"].decode()                            # the app of 20 components: its two lines name this folder
        self.assertEqual(app.count(f"python3 ../{NAME}/ui/take.py"), 2)
        self.assertNotIn("toolkit", app)
        for name in ("docs/changes.md", "docs/changes.html"):                       # a link that means the source goes there
            self.assertIn(f"https://github.com/{build.SOURCE}", self.files[name].decode(), name)
            self.assertNotRegex(self.files[name].decode(), rf"\[{build.SOURCE}\]\(https://github.com/apcanario/{NAME}|apcanario/{NAME}\">{build.SOURCE}<")

    def test_take_from_the_folder(self):
        lib = self.tmp / "page" / "lib"
        for look in ("minimal", "tube"):
            got = self.take("tabs", "slider", "handpan", "--look", look, "--into", lib)
            self.assertEqual(got.returncode, 0, got.stdout + got.stderr)
            lock = json.loads((lib / "lock.json").read_text())
            self.assertEqual((lock["repo"], lock["tag"], lock["look"]), (f"apcanario/{NAME}", f"ui-v{VERSION}", look))
        self.assertEqual((lib / "tabs.js").read_bytes(), self.files["ui/lib/tabs.js"])
        # the take.py of 0.6.0 does not know draw/, which the instruments import, and takes eight scripts of a theme away. It stops at a list of another form, and says where the new one is
        self.assertEqual(json.loads(self.files["ui/files.json"])["form"], 3)
        self.assertTrue((lib / "draw/ink.js").is_file())
        self.assertEqual(self.take("sheet", "--into", lib).returncode, 0)            # one more, with no tag and no network
        self.assertTrue((lib / "sheet.js").is_file())
        self.assertEqual(self.take("--engines", "random", "--into", self.tmp / "page/engines").returncode, 0)
        self.assertIn("--at is for a clone", self.take("tabs", "--at", "HEAD", "--into", lib).stderr)

    def test_a_look_with_a_theme_is_read_in_the_folder(self):
        """The base of ui/lib/draw/ and all that the check needs for it are in the folder."""
        done = subprocess.run([sys.executable, "-c", "import sys; from pathlib import Path; sys.path.insert(0, 'ui/gallery'); import board_build; markup, css = board_build.based(Path('ui/fronts/rcl')); print(len(markup), '[data-place]' in css)"], cwd=self.tree, capture_output=True, text=True)
        self.assertRegex(done.stdout, r"^[1-9]\d* True", done.stderr[-400:])

    def test_each_script_has_what_it_imports(self):
        """The check of a look did not start in the folder: two of its files stayed here."""
        asked = [(name, os.path.normpath(f"{Path(name).parent}/{to}")) for name, body in self.files.items() if name.endswith(".mjs") or name.startswith(("ui/lib/", "engines/")) and name.endswith(".js")      # the board and the example get theirs from take.py
                 for to in re.findall(r"""^(?:import|(?:import|export)\b[^;\n'"]*\bfrom)\s*['"](\.[^'"\n]+)['"]""", body.decode(), flags=re.M)]
        self.assertGreater(len(asked), 100)
        self.assertEqual([f"{name}: {to}" for name, to in asked if to not in self.files], [])
        for name in build.git("ls-tree", "--name-only", "HEAD", "ui/each/").decode().split():
            self.assertIn(name, self.files)

    def test_a_folder_that_was_changed_gives_nothing(self):
        tree, lib = self.tmp / "changed", self.tmp / "none"
        shutil.copytree(self.tree / "ui", tree / "ui")
        (tree / "ui/lib/tabs.js").write_text("// mine\n")
        got = self.take("tabs", "--into", lib, tree=tree)
        self.assertEqual((got.returncode, lib.exists()), (1, False))
        self.assertIn("is not the file of", got.stderr)
        (tree / "ui/lib/tabs.js").unlink()
        self.assertIn("is missing in", self.take("tabs", "--into", lib, tree=tree).stderr)
        (tree / "ui/files.json").write_text('{"form": 1}')
        self.assertIn("is not a list of files", self.take("tabs", "--into", lib, tree=tree).stderr)

    def test_what_must_not_go_out(self):
        tree = self.tmp / "planted"
        (tree / "ui/concepts/x/fonts").mkdir(parents=True)
        (tree / "NOTICE.md").write_text("nothing [a](gone.md)")
        (tree / "ui/concepts/x/fonts/a.woff2").write_bytes(b"")
        (tree / "photo.jpg").write_bytes(b"")
        # put together here, so that no search finds one in this file
        (tree / "a.md").write_text("\n".join(["me" + "@example.com", "session" + "_0123456789abc", "/home" + "/me/x", "C:" + "\\Users\\me", "you" + "@example.co.uk", "Apcanario/" + "other-one", "npm_" + "a" * 36, "apcanario/" + "not-public", "ghp_" + "a" * 36]))
        found = "\n".join(build.faults(tree, {"toolkit"}))
        for want in ("a mail", "a session", "a machine", "Users\\me", "example.co.uk", "npm_", "apcanario/other-one", "not in the list of public repos", "a key", "no licence", "does not know", "no gone.md"):
            self.assertIn(want, found)

    def test_a_folder_of_somebody_else_stays(self):
        (own := self.tmp / "own").mkdir()
        (own / "letter.txt").write_text("mine")
        for target in (own, own / "letter.txt", self.second):                 # the clone has now what is not committed
            before = bytes_of(target) if target.is_dir() else target.read_bytes()
            got = run(UI / "product/build.py", target)
            self.assertEqual((got.returncode, "Nothing was changed" in got.stderr), (1, True), got.stderr)
            self.assertEqual(bytes_of(target) if target.is_dir() else target.read_bytes(), before)

    def test_the_words_for_the_page_of_changes(self):
        text = "# C\n\n## [Unreleased]\n\n- no\n\n## [0.2.0] - 2027-01-02\n\n### Added\n\n- One.\n\n### Breaks\n\nFor all:\n\n- Two.\n\n## [0.1.0] - not published yet\n\n### Added\n\n- Old.\n"
        self.assertEqual(build.for_docs(text, "2026-12-25"), "# Changelog\n\n## 2027-01-02 — Version 0.2.0\n- One.\n- Breaks: Two.\n\n## 2026-12-25 — Version 0.1.0, not published yet\n- Old.\n")


if __name__ == "__main__":
    unittest.main()
