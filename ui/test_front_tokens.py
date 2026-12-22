"""The token file of a front end comes from its app: a difference is found, and named."""
import contextlib
import io
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent / "gallery"))
import front_tokens  # noqa: E402

# a value of the app that the test changes, and the name that must be said
CHANGE = {"esc": ('"$value": 0.96', '"$value": 0.95', "--press-scale"), "ram": ('"value": 76', '"value": 75', "--text-focus")}


class FrontTokens(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.fronts = [Path(shutil.copytree(front_tokens.FRONTS / n, Path(tmp.name) / n)) for n in CHANGE]

    def clone(self, front, name, change=None):
        """A clone of the app, with one value changed."""
        clone = front.parent / f"{front.name}-{name}"
        (clone / "design").mkdir(parents=True)
        text = (front / "design" / "app.tokens.json").read_text("utf-8")
        if change:
            self.assertEqual(text.count(change[0]), 1)
            text = text.replace(*change[:2])
        (clone / "design" / "tokens.json").write_text(text, "utf-8")
        return clone

    def test_the_committed_files_are_current(self):
        for front in self.fronts:
            self.assertEqual(front_tokens.stale(front), "")

    def test_an_app_with_both_modes_gives_both(self):
        for name, theirs, which, own in (("portfolio", "dark", "dark", set()), ("wado", "light", "light", {"on-accent"}), ("academy", "light-toggle", "light", set()), ("rlx", "dark", "dark", {"lit"})):
            front = front_tokens.FRONTS / name
            app, made = (json.loads((front / "design" / f).read_text("utf-8")) for f in ("app.tokens.json", "tokens.json"))
            ours = front_tokens.names(made, which)
            self.assertEqual({n: t for n, t in ours.items() if n not in own}, front_tokens.names(app, theirs), name)

    def test_a_hand_edit_is_found_in_each_file(self):
        for front in self.fronts:
            for name, word in (("tokens.json", "is not what its sources give"), ("app.tokens.json", "is not the app's file"), ("tokens.css", "is not what tokens.json gives")):
                path = front / "design" / name
                kept = path.read_text("utf-8")
                path.write_text(kept.replace("0", "1", 1), "utf-8")
                self.assertIn(word, front_tokens.stale(front))
                path.write_text(kept, "utf-8")

    def test_a_change_in_the_app_is_named_and_taken(self):
        for front in self.fronts:
            said = io.StringIO()
            with contextlib.redirect_stdout(said), mock.patch.object(front_tokens, "commit_of", return_value="abc1234"):
                self.assertEqual(front_tokens.against(front, self.clone(front, "same"), take=False), 0)
                clone = self.clone(front, "new", CHANGE[front.name])
                self.assertEqual(front_tokens.against(front, clone, take=False), 1)
                self.assertIn(CHANGE[front.name][2], said.getvalue())
                self.assertEqual(front_tokens.against(front, clone, take=True), 0)
            self.assertEqual(front_tokens.stale(front), "")
            self.assertEqual(json.loads((front / "design" / "gallery.json").read_text("utf-8"))["source"]["commit"], "abc1234")

    def test_a_name_that_the_app_has_now_is_not_added_by_the_gallery(self):
        for front in self.fronts:
            path = front / "design" / "gallery.json"
            own = json.loads(path.read_text("utf-8"))
            own["add"]["radius"] = ["1px", "planted"]
            path.write_text(json.dumps(own), "utf-8")
            with self.assertRaisesRegex(SystemExit, "--radius"):
                front_tokens.made(front)


if __name__ == "__main__":
    unittest.main()
