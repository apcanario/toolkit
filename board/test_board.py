import contextlib
import io
import os
import pathlib
import subprocess
import sys
import tempfile
import unittest
import unittest.mock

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
        planted = {k: kw.pop(k) for k in ("state", "claim") if k in kw}
        if kw.get("size") == "L" or not kw.get("done_when"):
            planted.update({k: kw.pop(k) for k in ("size", "done_when") if k in kw})
        item = board.add(repo or self.repo, text, **kw)
        if planted:  # states that `add` refuses, written by hand
            item.update(planted)
            board.write(item)
        return item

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
        self.add("idea", size="", done_when="", state="inbox")
        self.add("child", blocked_by="01-idea")
        self.assertIsNone(self.next_id())

    def test_due_shows_only_when_the_date_has_come(self):
        self.add("work")
        self.add("kill criterion", state="waiting", due="2027-01-11 heading 8 of docs/idea.md", body=ASK)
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
        self.add("a", done_when="", size="S", state="ready")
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
        run("--repo", self.repo, "view")
        code, out = run("--repo", self.repo, "claim", "02", "--session", "s2")
        self.assertEqual(code, 1)
        self.assertIn("one at a time", out)

    def test_a_claim_names_the_branch_and_never_a_session(self):
        subprocess.run(["git", "init", "-q", "-b", "row/7", str(self.repo)], check=True)
        self.add("a", size="S", done_when="x", state="ready")
        self.add("b", size="S", done_when="x", state="ready")
        planted = "0a1b2c3d-1111-2222-3333-444455556666"
        with unittest.mock.patch.dict(os.environ, {"CLAUDE_CODE_SESSION_ID": planted}):
            self.assertEqual(run("--repo", self.repo, "claim", "01")[0], 0)
        text = (self.repo / "backlog" / "01-a.md").read_text()
        self.assertIn("claim: row/7 2027-", text)
        self.assertNotIn(planted, text)
        for bad in (planted, "session_01AbCdEfGhIjKl"):
            code, out = run("--repo", self.repo, "claim", "02", "--session", bad)
            self.assertEqual(code, 1)
            self.assertIn("looks like a session id", out)
        self.assertEqual(self.items()[1]["state"], "ready")

    def test_old_claim_fails_and_goes_back_to_ready(self):
        self.add("a", state="doing", claim="s1 2027-01-09T11:59:00Z")
        before = self.items()[0]["path"].read_bytes()
        self.fails("older than 24 hours; run: board.py reset-claims")
        self.fails("older than 24 hours")  # S7: a second run is not green
        self.assertEqual(self.items()[0]["path"].read_bytes(), before)
        self.assertEqual(run("--repo", self.repo, "reset-claims")[1], "reset: 01-a\n")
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

    def test_bad_due_wrong_id_and_unknown_blocker(self):
        self.add("a", due="soon")
        self.add("b", blocked_by="99-none")
        (self.repo / "backlog" / "03-c.md").write_text("---\nid: 01-a\nsize: S\nstate: ready\ndone_when: x\n---\nc\n")
        out = self.fails("due must be")
        self.assertIn("id '01-a' is not the file name '03-c'", out)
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
        self.assertIn("### 01-a · a (S)\n\nLine one | with a pipe.\n\nLine two.\n", text)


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


class Review(Base):
    """One planted case per finding of the board review."""

    def vault_with(self, next_md=None):
        vault = self.tmp / "vault"
        (vault / "system").mkdir(parents=True)
        (vault / "system" / "next.md").write_text(next_md or Sweep.OLD)
        return vault

    def check(self):
        return run("--repo", self.repo, "check")

    def raw(self, name, head, body="x"):
        (self.repo / "backlog" / name).write_text(f"---\n{head}\n---\n{body}\n", encoding="utf-8")

    def test_E1_a_sweep_keeps_the_boards_it_was_not_given(self):
        other = self.tmp / "second"
        (other / "backlog").mkdir(parents=True)
        self.add("ask demo", needs_pedro="Demo?", body=ASK)
        self.add("ask second", repo=other, needs_pedro="Second?", body=ASK)
        vault = self.vault_with()
        run("sweep", "--vault", vault, self.repo, other)
        run("--repo", self.repo, "done", "01")
        run("sweep", "--vault", vault, self.repo)
        text = (vault / "WAITING.md").read_text()
        self.assertNotIn("Demo?", text)
        self.assertIn("Second?", text)
        self.assertIn("Boards in this file: demo, second.", text)
        self.assertEqual(text.count("<details open>"), 1)
        self.assertEqual(text.count("## Next"), 1)

    def test_E1_no_board_writes_nothing(self):
        vault, empty = self.vault_with(), self.tmp / "empty"
        empty.mkdir()
        code, out = run("sweep", "--vault", vault, empty)
        self.assertEqual(code, 0)
        self.assertIn("nothing written", out)
        self.assertFalse((vault / "WAITING.md").exists())
        self.assertEqual((vault / "system" / "next.md").read_text(), Sweep.OLD)

    def test_E1_old_format_with_another_board_and_hand_text_are_not_overwritten(self):
        self.add("a")
        vault = self.vault_with()
        for text in (board.GENERATED_MARK + " sweep. -->\nBoards read: other. More.\n", "my notes\n"):
            (vault / "WAITING.md").write_text(text)
            self.assertEqual(run("sweep", "--vault", vault, self.repo)[0], 1)
            self.assertEqual((vault / "WAITING.md").read_text(), text)
            self.assertEqual((vault / "system" / "next.md").read_text(), Sweep.OLD)

    def test_E2_an_inbox_item_that_needs_pedro_is_shown(self):
        self.add("pay", size="", done_when="", needs_pedro="Pay?", body=ASK)
        self.assertEqual(self.items()[0]["state"], "inbox")
        self.assertIn("needs Pedro: Pay?", run("--repo", self.repo, "next")[1])

    def test_E4_no_line_under_a_label_is_dropped(self):
        body = ASK.replace("Button: Merge pull request", "Button: Merge pull request\nthen press Confirm merge")
        self.add("a", needs_pedro="Merge?", body=body.replace("Minutes: 2", "Minutes: 2\nor less"))
        out = run("--repo", self.repo, "next")[1]
        self.assertIn("3. Button: Merge pull request then press Confirm merge", out)
        self.assertIn("6. Minutes: 2 or less", out)

    def test_E4_a_line_before_the_first_label_fails(self):
        self.add("a", needs_pedro="Merge?", body=ASK.replace("## For Pedro", "## For Pedro\nRead this first."))
        self.assertIn("stands before the first label", self.check()[1])

    def test_S1_next_prints_the_six_lines(self):
        self.add("a", needs_pedro="Merge?", body=ASK)
        out = run("--repo", self.repo, "next")[1]
        for n, label in enumerate(board.ACTIONS, 1):
            self.assertIn(f"{n}. {label}:", out)

    def test_S2_agent_next_skips_what_waits_for_pedro(self):
        self.add("ask", needs_pedro="Merge?", body=ASK)
        self.add("work")
        self.assertIn("01-ask", run("--repo", self.repo, "next")[1])
        self.assertIn("02-work", run("--repo", self.repo, "next", "--agent")[1])

    def test_S3_a_cycle_is_named(self):
        self.add("a", blocked_by="02-b")
        self.add("b", blocked_by="01-a")
        self.assertIn("cycle: 01-a -> 02-b -> 01-a", self.check()[1])

    def test_S4_waiting_without_a_reason_fails_and_a_blocked_ask_is_later(self):
        self.add("stuck", state="waiting")
        self.assertIn("nothing would show it", self.check()[1])
        run("--repo", self.repo, "done", "01")
        self.add("first")
        self.add("second", needs_pedro="Sign?", body=ASK, blocked_by="02-first")
        vault = self.vault_with()
        run("sweep", "--vault", vault, self.repo)
        self.assertIn("Later: second, after first.", (vault / "WAITING.md").read_text())

    def test_S5_a_due_item_needs_and_shows_the_actions(self):
        self.add("read", state="waiting", due="2027-01-01 heading 8")
        self.assertIn("due has no full actions", self.check()[1])
        item = self.items()[0]
        item["body"] += "\n\n" + ASK
        board.write(item)
        vault = self.vault_with()
        run("sweep", "--vault", vault, self.repo)
        text = (vault / "WAITING.md").read_text()
        self.assertIn("Read: heading 8", text)
        self.assertIn("3. Button: Merge pull request", text)

    def test_S6_twice_given_field_future_claim_markers_and_unread_files(self):
        head = "size: S\nstate: ready\ndone_when: x"
        self.raw("01-a.md", head + "\nstate: done")
        self.assertIn("field 'state' is given twice", self.check()[1])
        self.raw("01-a.md", head, "<<<<<<< HEAD\na\n=======\nb\n>>>>>>> two")
        self.assertIn("merge conflict markers", self.check()[1])
        self.raw("01-a.md", "size: S\nstate: doing\ndone_when: x\nclaim: s 2099-01-01T00:00:00Z")
        self.assertIn("claim is dated in the future", self.check()[1])
        self.raw("01-a.md", head)
        (self.repo / "backlog" / "sub").mkdir()
        for name in ("02-b.MD", "03-c.markdown", "sub/04-d.md"):
            (self.repo / "backlog" / name).write_text("x")
        out = self.check()[1]
        for name in ("02-b.MD", "03-c.markdown", "sub/04-d.md"):
            self.assertIn(f"backlog/{name}: not read", out)

    def test_S8_a_stale_view_fails_check(self):
        self.add("a")
        run("--repo", self.repo, "view")
        self.assertEqual(self.check()[0], 0)
        run("--repo", self.repo, "done", "01")
        self.assertIn("differs from the items", self.check()[1])

    def test_S9_view_refuses_a_hand_written_file(self):
        self.add("a")
        (self.repo / "docs").mkdir()
        (self.repo / "docs" / "BACKLOG.md").write_text("my table\n")
        self.assertEqual(run("--repo", self.repo, "view")[0], 1)
        self.assertEqual((self.repo / "docs" / "BACKLOG.md").read_text(), "my table\n")
        self.assertEqual(self.check()[0], 0)
        self.assertEqual(run("--repo", self.repo, "view", "--force")[0], 0)

    def test_S10_only_the_first_row_is_replaced_and_printed(self):
        self.add("a")
        more = "| 2027-01-01 | Demo | second demo row | x | y |\n"
        vault = self.vault_with(Sweep.OLD + more)
        out = run("sweep", "--vault", vault, self.repo)[1]
        self.assertIn("replaced row: | 2027-01-08 | demo | old demo step", out)
        self.assertIn(more, (vault / "system" / "next.md").read_text())

    def test_S11_sweep_runs_the_full_check(self):
        self.add("a", state="redy")
        vault = self.vault_with()
        code, out = run("sweep", "--vault", vault, self.repo)
        self.assertEqual(code, 1)
        self.assertIn("state 'redy'", out)
        self.assertFalse((vault / "WAITING.md").exists())

    def test_S12_bom_and_a_cp1252_console(self):
        (self.repo / "backlog" / "01-a.md").write_text(
            "---\nsize: S\nstate: ready\ndone_when: x\n---\nOld \u2192 new\n", encoding="utf-8-sig")
        result = subprocess.run([sys.executable, board.__file__, "--repo", str(self.repo), "claim", "01", "--session", "s"],
                                capture_output=True, env={**os.environ, "PYTHONIOENCODING": "cp1252"})
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("Old \u2192 new", result.stdout.decode("utf-8"))

    def test_M3_done_refuses_inbox_and_blocked_and_keeps_the_date(self):
        self.add("idea", size="", done_when="", state="inbox")
        self.add("child", blocked_by="01-idea")
        self.assertEqual(run("--repo", self.repo, "done", "01")[0], 1)
        self.assertEqual(run("--repo", self.repo, "done", "02")[0], 1)
        self.add("b")
        self.assertEqual(run("--repo", self.repo, "done", "03")[0], 0)
        self.assertEqual(self.items()[2]["closed"], "2027-01-10")

    def test_M4_add_refuses_large_done_and_ready_without_done_when(self):
        for extra in (["--size", "L"], ["--state", "done"], ["--state", "ready", "--size", "S"]):
            self.assertEqual(run("--repo", self.repo, "add", "x", *extra)[0], 1, extra)
        self.assertEqual(self.items(), [])

    def test_M5_crlf_stays(self):
        path = self.repo / "backlog" / "01-a.md"
        path.write_bytes(b"---\r\nsize: S\r\nstate: ready\r\ndone_when: x\r\n---\r\n\r\na\r\n")
        run("--repo", self.repo, "claim", "01", "--session", "s")
        self.assertEqual(path.read_bytes().count(b"\n"), path.read_bytes().count(b"\r\n"))

    def test_M6_next_says_why_nothing(self):
        self.assertIn("the board is empty", run("--repo", self.repo, "next")[1])
        self.add("idea", size="", done_when="", state="inbox")
        self.add("child", blocked_by="01-idea")
        out = run("--repo", self.repo, "next")[1]
        self.assertIn("02-child is blocked by 01-idea", out)

    def test_view_done_newest_first_with_intro_and_bold_title(self):
        self.add("a")
        self.add("b")
        for ref in ("01", "02"):
            run("--repo", self.repo, "done", ref)
        (self.repo / "backlog" / "README.md").write_text("One row per session.\n")
        run("--repo", self.repo, "view")
        text = (self.repo / "docs" / "BACKLOG.md").read_text()
        self.assertLess(text.index("### 02-b"), text.index("### 01-a"))
        self.assertIn("One row per session.", text)
        self.raw("03-c.md", "size: S\nstate: ready\ndone_when: x", "- **H1. Key.** Make one.")
        self.assertEqual(board.title(self.items()[2]), "H1. Key")


class SecondRead(Base):
    def two_boards(self, second="second"):
        other = self.tmp / second
        (other / "backlog").mkdir(parents=True)
        self.add("ask demo", needs_pedro="Demo?", body=ASK)
        self.add("ask other", repo=other, needs_pedro="Other?", body=ASK)
        vault = self.tmp / "vault"
        (vault / "system").mkdir(parents=True)
        (vault / "system" / "next.md").write_text(Sweep.OLD)
        self.assertEqual(run("sweep", "--vault", vault, self.repo, other)[0], 0)
        return vault, other

    def refused(self, vault, name, text, expected):
        (vault / name).write_text(text)
        code, out = run("sweep", "--vault", vault, self.repo)
        self.assertEqual(code, 1, out)
        self.assertIn(expected, out)
        self.assertEqual((vault / name).read_text(), text)

    def test_B1_conflict_markers_in_waiting_or_next(self):
        vault, _ = self.two_boards()
        good = (vault / "WAITING.md").read_text()
        self.refused(vault, "WAITING.md", good.replace("<!-- board:second", "<<<<<<< HEAD\n<!-- board:second"),
                     "WAITING.md has merge conflict markers")
        (vault / "WAITING.md").write_text(good)
        self.refused(vault, "system/next.md", Sweep.OLD + ">>>>>>> other\n", "next.md has merge conflict markers")
        self.assertEqual((vault / "WAITING.md").read_text(), good)

    def test_B1_damaged_end_marker_and_listed_board_without_section(self):
        vault, _ = self.two_boards()
        good = (vault / "WAITING.md").read_text()
        self.refused(vault, "WAITING.md", good.replace("<!-- /board:second -->", "<!-- /board:secon"), "board openings")
        start, end = good.index("<!-- board:second"), good.index("<!-- /board:second -->") + 22
        self.refused(vault, "WAITING.md", good[:start] + good[end:], "lists second but has no section")

    def test_B1_a_board_folder_with_a_space(self):
        vault, _ = self.two_boards("my board")
        run("sweep", "--vault", vault, self.repo)
        text = (vault / "WAITING.md").read_text()
        self.assertIn("Other?", text)
        self.assertIn("Boards in this file: demo, my board.", text)

    def test_B2_a_label_given_twice_fails_and_loses_nothing(self):
        self.add("a", needs_pedro="Merge?", body=ASK.replace("Button: ", "Button: STEP ONE\nButton: "))
        code, out = run("--repo", self.repo, "check")
        self.assertEqual(code, 1)
        self.assertIn("label Button is given twice", out)
        self.assertIn("STEP ONE", run("--repo", self.repo, "next")[1])

    def test_C5_top_line_names_the_first_item_over_all_boards(self):
        vault, other = self.two_boards()
        self.add("blocked", repo=other, blocked_by="01-ask-other")  # that ask now unblocks one item
        run("sweep", "--vault", vault, self.repo, other)
        lines = (vault / "WAITING.md").read_text().split("\n")
        self.assertEqual(lines[3], "**First: second: ask other**")

    def test_C6_angle_brackets_outside_code_are_escaped(self):
        body = ASK.replace("App: GitHub", "App: <slug> and `a<b`").replace(
            "Paste: nothing", "Paste:\n```\nsay <your words>\n```")
        vault, _ = self.two_boards()
        self.add("c6", needs_pedro="Is <this> shown?", body=body)
        run("sweep", "--vault", vault, self.repo)
        text = (vault / "WAITING.md").read_text()
        for part in ("Is &lt;this> shown?", "&lt;slug> and `a<b`", "say <your words>"):
            self.assertIn(part, text)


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


class WaitsForAnotherRepo(Base):
    def test_an_item_can_wait_for_another_repo_without_pedro(self):
        code, out = run("--repo", self.repo, "add", "Drop the duplicate icons", "--size", "S", "--done-when", "the kit draws them",
                        "--waits-for", "toolkit: the media kit draws from code")
        self.assertEqual(code, 0, out)
        item = self.items()[0]
        self.assertEqual((item["state"], item["waits_for"]), ("waiting", "toolkit: the media kit draws from code"))
        self.assertIn("waits_for: toolkit: the media kit draws from code", item["path"].read_text())
        self.assertEqual(board.check(self.repo, self.items(), NOW), [])
        self.assertIsNone(board.next_item(self.items(), NOW))
        self.assertIsNone(board.next_item(self.items(), NOW, agent=True))
        self.assertIn("waits for toolkit: the media kit draws from code", run("--repo", self.repo, "next", "--agent")[1])
        self.assertIn("(S · waits for toolkit: the media kit draws from code)", board.view_text(self.repo, self.items()))
        code, out = run("--repo", self.repo, "claim", "1")
        self.assertEqual(code, 1)
        self.assertIn("waits for toolkit", out)

    def test_waiting_with_nothing_to_show_it_still_fails(self):
        self.add("nobody sees me", state="waiting")
        self.assertIn("no needs_pedro, no due and no waits_for", " ".join(board.check(self.repo, self.items(), NOW)))

    def test_the_form_and_the_state_are_checked(self):
        self.add("no repo named", state="waiting", waits_for="the media kit")
        self.add("ready and waiting", state="ready", waits_for="toolkit: the media kit")
        errors = " ".join(board.check(self.repo, self.items(), NOW))
        self.assertIn("waits_for must be '<repo>: <what must be there>'", errors)
        self.assertIn("ready with waits_for", errors)
        self.assertEqual(run("--repo", self.repo, "add", "x", "--state", "ready", "--size", "S", "--done-when", "y",
                             "--waits-for", "toolkit: z")[0], 1)

    def test_a_file_without_the_field_is_written_without_it_and_the_sweep_shows_one_with_it(self):
        plain = self.add("plain")
        self.assertNotIn("waits_for", plain["path"].read_text())
        self.add("waits", state="waiting", waits_for="toolkit: step F9")
        self.assertIn("Waits for toolkit: step F9: waits (`02-waits`).", board.section("demo", self.items(), NOW))


if __name__ == "__main__":
    unittest.main()
