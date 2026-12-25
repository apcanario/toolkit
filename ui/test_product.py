"""The folder for a stranger (ui/product/build.py): the same bytes each time, whole, nothing in it that must not go out, and take.py works in it with no network and no git."""
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
sys.path.insert(0, str(UI / "product"))
import build  # noqa: E402

NAME, VERSION = json.loads((UI / "product/name.json").read_text("utf-8"))["name"], (UI / "product/VERSION").read_text("utf-8").strip()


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
        # two at one time, each with its own order of a set; the second one goes into a clone with an old file
        cls.second = cls.tmp / "clone"
        for file in (".git/HEAD", ".github/own.yml", "gone.txt", "ui/files.json", "VERSIONS.md"):
            (cls.second / file).parent.mkdir(parents=True, exist_ok=True)
            (cls.second / file).write_text("old", "utf-8")
        two = [subprocess.Popen([sys.executable, str(UI / "product/build.py"), str(out)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, env={**os.environ, "PYTHONHASHSEED": seed}) for out, seed in ((cls.tree, "1"), (cls.second, "2"))]
        said = [p.communicate()[0] for p in two]
        if any(p.returncode for p in two):
            raise AssertionError("\n".join(said))
        cls.files = bytes_of(cls.tree)

    def take(self, *args, tree=None):
        return run((tree or self.tree) / "ui/take.py", *args, cwd=self.tmp, env={**os.environ, "HTTPS_PROXY": "http://127.0.0.1:9", "PYTHONDONTWRITEBYTECODE": "1"})

    def test_the_same_bytes(self):
        self.assertEqual({n: b for n, b in bytes_of(self.second).items() if not n.startswith((".git/", ".github/"))}, self.files)
        self.assertEqual((self.second / ".git/HEAD").read_text(), "old")
        self.assertEqual((self.second / ".github/own.yml").read_text(), "old")

    def test_only_the_library(self):
        tops = {n.split("/")[0] for n in self.files}
        self.assertEqual(tops, {*build.TEXTS, "ACCESS.md", "LICENSE", "VERSION", ".gitignore", ".gitattributes", "package.json", "package-lock.json", "design", "docs", "engines", "tokens", "ui"})
        self.assertEqual({n.split("/")[2] for n in self.files if n.startswith("design/")}, set(json.loads(self.files["ui/gallery/board.json"])["concepts"]))
        self.assertFalse([n for n in self.files if re.search(r"(^|/)(fronts|tests|product)/|\.test\.|(^|/)test_", n)])

    def test_the_parts_are_those_of_the_source(self):
        """Byte for byte: an app that takes from there has the same files as one that takes from here."""
        rows = (line.split(maxsplit=3) for line in build.git("ls-tree", "-r", "HEAD", "ui/lib", "ui/concepts").decode().splitlines())
        here = {name: blob for _, _, blob, name in rows if name != "ui/lib/README.md"}
        self.assertEqual({n: hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest() for n, b in self.files.items() if n.startswith(("ui/lib/", "ui/concepts/"))}, here)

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

    def test_take_from_the_folder(self):
        lib = self.tmp / "page" / "lib"
        for look in ("minimal", "tube"):
            got = self.take("tabs", "slider", "handpan", "--look", look, "--into", lib)
            self.assertEqual(got.returncode, 0, got.stdout + got.stderr)
            lock = json.loads((lib / "lock.json").read_text())
            self.assertEqual((lock["repo"], lock["tag"], lock["look"]), (f"apcanario/{NAME}", f"ui-v{VERSION}", look))
        self.assertEqual((lib / "tabs.js").read_bytes(), self.files["ui/lib/tabs.js"])
        self.assertEqual(self.take("sheet", "--into", lib).returncode, 0)            # one more, with no tag and no network
        self.assertTrue((lib / "sheet.js").is_file())
        self.assertEqual(self.take("--engines", "random", "--into", self.tmp / "page/engines").returncode, 0)
        self.assertIn("--at is for a clone", self.take("tabs", "--at", "HEAD", "--into", lib).stderr)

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
        (tree / "a.md").write_text("\n".join(["me" + "@example.com", "session" + "_0123456789abc", "/home" + "/me/x", "apcanario/" + "not-public", "ghp_" + "a" * 36]))
        found = "\n".join(build.faults(tree, {"toolkit"}))
        for want in ("a mail", "a session", "a machine", "not in the list of public repos", "a key", "no licence", "does not know", "no gone.md"):
            self.assertIn(want, found)

    def test_a_folder_of_somebody_else_stays(self):
        (own := self.tmp / "own").mkdir()
        (own / "letter.txt").write_text("mine")
        got = run(UI / "product/build.py", own)
        self.assertEqual((got.returncode, (own / "letter.txt").read_text()), (1, "mine"))

    def test_the_words_for_the_page_of_changes(self):
        text = "# C\n\n## [Unreleased]\n\n- no\n\n## [0.2.0] - 2027-01-02\n\n### Added\n\n- One.\n\n### Breaks\n\nFor all:\n\n- Two.\n\n## [0.1.0] - not published yet\n\n### Added\n\n- Old.\n"
        self.assertEqual(build.for_docs(text, "2026-12-25"), "# Changelog\n\n## 2027-01-02 — Version 0.2.0\n- One.\n- Breaks: Two.\n\n## 2026-12-25 — Version 0.1.0, not published yet\n- Old.\n")


if __name__ == "__main__":
    unittest.main()
