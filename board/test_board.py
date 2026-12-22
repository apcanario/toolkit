import contextlib
import io
import pathlib
import subprocess
import sys
import tempfile
import unittest

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import board  # noqa: E402

NOW = board.parse_time("2027-01-10T12:00:00Z")
ASK = """## For Pedro
Device: phone
App: GitHub
Button: Merge pull request
Paste: nothing
You see: the word Merged
Minutes: 2"""


def run(*argv):
    out = io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        code = board.main(["--now", "2027-01-10T12:00:00Z", *map(str, argv)])
    return code, out.getvalue()


class Base(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.tmp = pathlib.Path(tmp.name)
        self.repo = self.tmp / "demo"
        (self.repo / "backlog").mkdir(parents=True)

    def add(self, text, repo=None, **kw):
        kw.setdefault("size", "S")
        kw.setdefault("done_when", "tests pass")
        return board.add(repo or self.repo, text, **kw)

    def items(self):
        return board.load(self.repo)

    def next_id(self):
        item = board.next_item(self.items(), NOW)
        return item and item["id"]


class Order(Base):
    def test_needs_pedro_first_then_unblocks_then_size_then_age(self):
        self.add("old medium", size="M")
        self.add("small")
        self.add("root", size="M")
        self.add("child", blocked_by="03-root")
        self.assertEqual(self.next_id(), "03-root")
        self.add("ask", size="M", needs_pedro="Merge it?", body=ASK)
        self.assertEqual(self.next_id(), "05-ask")
        for ref in ("05", "03", "04"):
            run("--repo", self.repo, "done", ref)
        self.assertEqual(self.next_id(), "02-small")
        run("--repo", self.repo, "done", "02")
        self.add("newer medium", size="M")
        self.assertEqual(self.next_id(), "01-old-medium")

    def test_next_prints_one_item(self):
        self.add("a")
        self.add("b")
        code, out = run("--repo", self.repo, "next")
        self.assertEqual(code, 0)
        self.assertIn("01-a", out)
        self.assertNotIn("02-b", out)

    def test_blocked_and_inbox_are_not_offered(self):
        self.add("idea", size="", done_when="")
        self.add("child", blocked_by="01-idea")
        self.assertIsNone(self.next_id())

    def test_due_shows_only_when_the_date_has_come(self):
        self.add("work")
        self.add("kill criterion", state="waiting", due="2027-01-11 heading 8 of docs/idea.md")
        self.assertEqual(self.next_id(), "01-work")
        code, out = run("--repo", self.repo, "--now", "2027-01-11T00:00:00Z", "next")
        self.assertIn("02-kill-criterion", out)
        self.assertIn("heading 8 of docs/idea.md", out)


class Check(Base):
    def fails(self, expected):
        code, out = run("--repo", self.repo, "check")
        self.assertEqual(code, 1, out)
        self.assertIn(expected, out)
        return out

    def test_clean_board_passes(self):
        self.add("a")
        self.add("idea", size="", done_when="")
        code, out = run("--repo", self.repo, "check")
        self.assertEqual(code, 0, out)

    def test_no_done_when(self):
        self.add("a", done_when="", state="ready")
        self.fails("01-a.md: no done_when")

    def test_large(self):
        self.add("a", size="L")
        self.fails("01-a.md: size L")

    def test_second_doing_item_that_needs_pedro(self):
        for name in ("a", "b"):
            self.add(name, needs_pedro="Which?", body=ASK, state="doing", claim="s1 2027-01-10T11:00:00Z")
        self.fails("more than one 'doing' item needs Pedro: 01-a.md, 02-b.md")

    def test_claim_refuses_second_item_that_needs_pedro(self):
        self.add("a", needs_pedro="Which?", body=ASK)
        self.add("b", needs_pedro="Which?", body=ASK)
        self.assertEqual(run("--repo", self.repo, "claim", "01", "--session", "s1")[0], 0)
        code, out = run("--repo", self.repo, "claim", "02", "--session", "s2")
        self.assertEqual(code, 1)
        self.assertIn("one at a time", out)

    def test_old_claim_fails_and_goes_back_to_ready(self):
        self.add("a", state="doing", claim="s1 2027-01-09T11:59:00Z")
        self.fails("older than 24 hours; set back to ready")
        self.assertEqual(self.items()[0]["state"], "ready")
        self.assertEqual(self.items()[0]["claim"], "")
        self.assertEqual(run("--repo", self.repo, "check")[0], 0)

    def test_claim_of_23_hours_stays(self):
        self.add("a", state="doing", claim="s1 2027-01-09T13:00:00Z")
        self.assertEqual(run("--repo", self.repo, "check")[0], 0)

    def test_needs_pedro_without_actions_is_named(self):
        self.add("a", needs_pedro="Which?")
        self.fails("01-a.md: needs_pedro has no full actions")

    def test_one_missing_action_is_named(self):
        self.add("a", needs_pedro="Which?", body=ASK.replace("Minutes: 2", ""))
        self.assertIn("missing: Minutes", self.fails("01-a.md"))

    def test_bad_due_duplicate_id_and_unknown_blocker(self):
        self.add("a", due="soon")
        self.add("b", blocked_by="99-none")
        (self.repo / "backlog" / "03-c.md").write_text("---\nid: 01-a\nsize: S\nstate: ready\ndone_when: x\n---\nc\n")
        out = self.fails("due must be")
        self.assertIn("is also in", out)
        self.assertIn("'99-none' is not an item", out)

    def test_unknown_field_is_refused(self):
        (self.repo / "backlog" / "01-a.md").write_text("---\nsizes: S\n---\na\n")
        self.fails("bad frontmatter line")


class View(Base):
    def test_generated_line_and_full_body(self):
        self.add("a", body="Line one | with a pipe.\n\nLine two.")
        self.assertEqual(run("--repo", self.repo, "view")[0], 0)
        text = (self.repo / "docs" / "BACKLOG.md").read_text()
        self.assertTrue(text.startswith("<!-- GENERATED"))
        self.assertIn("### 01-a · a (S)\n\nLine one | with a pipe.\n\nLine two.", text)

    def test_converted_rows_keep_their_lines(self):
        def put(num, ident, state, body, extra=""):
            (self.repo / "backlog" / f"{num}-x.md").write_text(
                f"---\nid: {ident}\nstate: {state}\nsize: S\ndone_when: x\n{extra}---\n\n{body}\n")
        put("01", "S1", "done", "# S1 · Shell · 6 Dec\nAdded.\n**Phone check:** open it.")
        put("02", "S2", "done", "# S2 · Capture\nBuilt.")
        put("03", "H1", "ready", "- **H1. Key.** Make one.\n\n" + ASK, "needs_pedro: Made?\n")
        put("04", "H2", "ready", "- **H2. Day.** Use it.\n\n" + ASK, "needs_pedro: Used?\n")
        (self.repo / "backlog" / "README.md").write_text("One row per session.\n")
        run("--repo", self.repo, "view")
        text = (self.repo / "docs" / "BACKLOG.md").read_text()
        self.assertIn("## For Pedro\n\n- **H1. Key.** Make one.\n- **H2. Day.** Use it.\n", text)
        self.assertIn("### S1 · Shell · 6 Dec\nAdded.\n**Phone check:** open it.\n", text)
        self.assertLess(text.index("### S2"), text.index("### S1"))
        self.assertIn("One row per session.", text)
        self.assertNotIn("Minutes:", text)
        self.assertEqual(board.title(board.load(self.repo)[2]), "H1. Key")


class Merge(Base):
    def git(self, cwd, *args):
        return subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@example.invalid",
                               "-c", "commit.gpgsign=false", *args],
                              cwd=cwd, check=True, capture_output=True, text=True).stdout

    def test_two_clones_add_an_item_and_merge(self):
        self.add("first")
        self.git(self.repo, "init", "-q", "-b", "main")
        self.git(self.repo, "add", "-A")
        self.git(self.repo, "commit", "-qm", "base")
        clones = []
        for name in ("one", "two"):
            self.git(self.tmp, "clone", "-q", str(self.repo), name)
            self.add(f"from {name}", repo=self.tmp / name)
            self.git(self.tmp / name, "add", "-A")
            self.git(self.tmp / name, "commit", "-qm", name)
            clones.append(self.tmp / name)
        self.git(clones[0], "pull", "-q", "--no-rebase", "--no-edit", str(clones[1]), "main")
        self.assertEqual(self.git(clones[0], "status", "--porcelain"), "")
        self.assertEqual([i["id"] for i in board.load(clones[0])], ["01-first", "02-from-one", "02-from-two"])
        self.assertEqual(run("--repo", clones[0], "check")[0], 0)


class Sweep(Base):
    OLD = ("# Next\n\nIntro text.\n\n| Date | Project | Next step | Model | Where |\n|---|---|---|---|---|\n"
           "| 2027-01-09 | restructure | Run \\| on | Opus | phone |\n"
           "| 2027-01-08 | demo | old demo step | Sonnet | phone |\n"
           "| 2027-01-07 | other | keep me | Haiku | laptop |\n"
           "\nA note after the table.\n")

    def setUp(self):
        super().setUp()
        self.vault = self.tmp / "vault"
        (self.vault / "system").mkdir(parents=True)
        (self.vault / "system" / "next.md").write_text(self.OLD)
        self.other = self.tmp / "other"
        self.other.mkdir()

    def sweep(self, *repos):
        return run("sweep", "--vault", self.vault, *(repos or (self.repo, self.other)))

    def next_md(self):
        return (self.vault / "system" / "next.md").read_text()

    def test_no_line_of_a_repo_without_a_board_is_lost(self):
        self.add("new step", model="sonnet", place="C-cloud")
        self.assertEqual(self.sweep()[0], 0)
        out = self.next_md().split("\n")
        for line in self.OLD.split("\n"):
            if "| demo |" not in line:
                self.assertIn(line, out)
        self.assertNotIn("old demo step", self.next_md())
        self.assertIn("| 2027-01-10 | demo | new step (`01-new-step`) | Sonnet | C-cloud |", out)
        self.assertEqual(sum("| demo |" in l for l in out), 1)

    def test_second_sweep_changes_nothing(self):
        self.add("a")
        self.sweep()
        first = self.next_md()
        self.sweep()
        self.assertEqual(self.next_md(), first)

    def test_no_board_keeps_the_file_byte_for_byte(self):
        self.assertEqual(self.sweep(self.other)[0], 0)
        self.assertEqual(self.next_md(), self.OLD)

    def test_waiting_has_full_actions_then_one_next(self):
        self.add("ask one", needs_pedro="Merge it?", body=ASK)
        self.add("ask two", needs_pedro="Which?", body=ASK.replace("Paste: nothing", "Paste:\n```\nyes, do it\n```"))
        self.add("work a")
        self.add("work b")
        self.assertEqual(self.sweep()[0], 0)
        text = (self.vault / "WAITING.md").read_text()
        for part in ("Merge it?", "1. Device: phone", "3. Button: Merge pull request", "yes, do it",
                     "6. Minutes: 2", "<details>", "work a"):
            self.assertIn(part, text)
        self.assertNotIn("work b", text)

    def test_missing_actions_fails_names_the_item_and_writes_nothing(self):
        self.add("ask", needs_pedro="Which?")
        code, out = self.sweep()
        self.assertEqual(code, 1)
        self.assertIn("demo/01-ask.md", out)
        self.assertEqual(self.next_md(), self.OLD)
        self.assertFalse((self.vault / "WAITING.md").exists())

    def test_next_md_without_a_table_is_not_overwritten(self):
        self.add("a")
        (self.vault / "system" / "next.md").write_text("free text\n")
        self.assertEqual(self.sweep()[0], 1)
        self.assertEqual(self.next_md(), "free text\n")


if __name__ == "__main__":
    unittest.main()
