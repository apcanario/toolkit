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


class Take(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.clone, self.into = Path(tmp.name) / "toolkit", Path(tmp.name) / "app" / "lib"
        (self.clone / "ui" / "lib" / "instruments").mkdir(parents=True)
        self.git("init", "-q")
        self.commit = self.save({n: (LIB / n).read_bytes() for n in ("core.js", "choice.js", "sheet.js", "slider.js", "tabs.js", "lib.css", "instruments/handpan.js", "instruments/handpan.css", "instruments/frames.js", "instruments/instruments.css")})

    def git(self, *args):
        return subprocess.run(["git", "-C", str(self.clone), "-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", "-c", "core.autocrlf=false", *args], check=True, capture_output=True, text=True).stdout.strip()

    def save(self, files):
        for name, body in files.items():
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

    def test_the_files_of_the_commit_and_the_form_of_the_lock(self):
        (self.clone / "ui" / "lib" / "core.js").write_text("not committed")
        self.take("slider", "choice", "sheet")
        names = ["core.js", "choice.js", "sheet.js", "slider.js", "lib.css"]
        want = {"repo": "apcanario/toolkit", "path": "ui/lib", "commit": self.commit, "files": {n: hashlib.sha256((LIB / n).read_bytes()).hexdigest() for n in names}}
        self.assertEqual((self.into / "lock.json").read_text("utf-8"), json.dumps(want, indent=2) + "\n")
        for n in names:
            self.assertEqual((self.into / n).read_bytes(), (LIB / n).read_bytes())
        self.assertEqual(take.check(self.into), [])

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
        names = ["core.js", "tabs.js", "lib.css", "instruments/handpan.js", "instruments/handpan.css", "instruments/frames.js", "instruments/instruments.css"]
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

    def test_a_part_that_is_not_there(self):
        self.assertIn("nothere.js", self.refused("nothere"))
        self.assertFalse(self.into.exists())

    def test_a_part_needs_no_other_part(self):
        for part in LIB.glob("*.js"):
            self.assertLessEqual(set(re.findall(r"from '(.+?)'", part.read_text("utf-8"))), {"./core.js"}, part.name)
        for part in LIB.glob("instruments/*.js"):
            self.assertLessEqual(set(re.findall(r"^import .* from '(.+?)'", part.read_text("utf-8"), re.M)), {"../core.js", "./frames.js"}, part.name)  # the loop is no part: it comes with each instrument


if __name__ == "__main__":
    unittest.main()
