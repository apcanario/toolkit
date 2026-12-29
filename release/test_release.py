"""release.py: the five changelog forms, the pull request, and one planted fault for each check."""
import contextlib
import importlib.util
import io
import json
import os
import pathlib
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import unittest
import zlib
from concurrent.futures import ThreadPoolExecutor

HERE = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("release", HERE / "release.py")
release = importlib.util.module_from_spec(spec)
spec.loader.exec_module(release)

FORMS = sorted((HERE / "fixtures").glob("*.md"))
NEWS = "\n### Added\n- You can export the day as **text**.\n- Project template updated to abc1234.\n"
GRADLE = 'android {\n    defaultConfig {\n        applicationId "com.example.demo"\n        versionCode 3\n        versionName "0.1.0"\n    }\n}\n'
COMPUTED = GRADLE.replace("versionCode 3", "versionCode runNumber").replace('versionName "0.1.0"', "versionName buildName")


def png(path, width, height, pixel):
    """A small RGB PNG; pixel(x, y) gives the colour."""
    raw = b"".join(b"\0" + b"".join(bytes(pixel(x, y)) for x in range(width)) for y in range(height))

    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))
    path.write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0))
                     + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b""))


class Repo(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = pathlib.Path(tmp.name)
        self.put("package.json", '{\n  "name": "demo",\n  "version": "0.1.0",\n  "scripts": {"build": "x"}\n}\n')
        self.put("docs/CHANGELOG.md", "# Changelog\n\n## [Unreleased]\n" + NEWS)
        self.put("docs/NEXT.md", "# Next\n\nOld line.\n")

    def put(self, name, text):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")

    def put_bytes(self, name, text):
        (self.root / name).write_bytes(text.encode("utf-8"))

    def read(self, name):
        return (self.root / name).read_text(encoding="utf-8")

    def run_it(self, *args, code=0):
        out, err = io.StringIO(), io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            got = release.main(["--repo", str(self.root), *args])
        self.assertEqual(got, code, out.getvalue() + err.getvalue())
        return out.getvalue() + err.getvalue()

    def cfg(self):
        return release.settings(self.root)


class Forms(Repo):
    def test_there_are_five_forms(self):
        self.assertEqual(len(FORMS), 5)

    def test_each_form_converts_once_and_keeps_its_history(self):
        for f in FORMS:
            with self.subTest(f.name):
                old = f.read_text(encoding="utf-8")
                new = release.convert(old)
                self.assertEqual(release.convert(new), new)
                self.assertEqual([l for l in new.splitlines() if l and l != release.HEAD],
                                 [l for l in old.splitlines() if l])
                self.assertEqual(release.section(new), "")

    def test_each_form_without_the_head_fails_and_says_how(self):
        for f in FORMS:
            with self.subTest(f.name):
                self.put("docs/CHANGELOG.md", f.read_text(encoding="utf-8"))
                self.assertIn("run `release.py convert`", self.run_it("notes", code=1))

    def test_each_form_releases_after_convert(self):
        for f in FORMS:
            with self.subTest(f.name):
                self.put("docs/CHANGELOG.md", f.read_text(encoding="utf-8"))
                self.run_it("convert")
                self.assertIn("is empty", self.run_it("notes", code=1))
                self.put("docs/CHANGELOG.md", self.read("docs/CHANGELOG.md").replace(release.HEAD, release.HEAD + "\n- New thing.", 1))
                out, body = release.changes(self.root, self.cfg(), "0.2.0", "2026-12-22")
                self.assertEqual(body, "- New thing.")
                log = out["docs/CHANGELOG.md"]
                self.assertEqual(release.section(log), "")
                self.assertEqual(release.section(log, "0.2.0"), "- New thing.")  # it ends before the history


class Notes(Repo):
    def test_no_fact_and_no_word_is_cut(self):
        facts = [f"- Fact {i} " + "word " * 30 + "end." for i in range(6)]
        got = release.play_text("\n".join(facts))
        self.assertLessEqual(len(got), 500)
        self.assertTrue(all(line in facts for line in got.splitlines()), got)
        self.assertEqual(len(got.splitlines()), 3)

    def test_a_long_fact_is_left_out_and_a_short_one_after_it_stays(self):
        self.assertEqual(release.play_text("- Short.\n- " + "x " * 300 + "\n- Also short."), "- Short.\n- Also short.")

    def test_a_first_fact_that_is_too_long_gives_whole_sentences(self):
        self.assertEqual(release.play_text("- One. " + "two " * 200 + "."), "- One.")
        with self.assertRaises(release.Stop):
            release.play_text("- " + "two " * 200)

    def test_wrapped_bullets_are_one_fact_and_markdown_goes(self):
        self.assertEqual(release.play_text("### Added\n- A [link](http://x) and\n  `code`."), "- A link and code.")

    def cut(self, body):
        self.put("docs/CHANGELOG.md", "## [Unreleased]\n" + body + "\n## 0.0.9 \u2014 old\n")
        return self.run_it("notes"), self.run_it("notes", "--play")

    def test_a_wrapped_line_that_starts_with_a_number_sign_stays(self):
        _, play = self.cut("- Fixed the crash from issue\n  #42 when the list is empty.\n")
        self.assertEqual(play, "- Fixed the crash from issue #42 when the list is empty.\n")

    def test_a_comment_of_many_lines_is_gone_from_both_texts(self):
        full, play = self.cut("<!-- agents: do not\nship the INTERNAL line\n-->\n- News.\n")
        self.assertEqual((full, play), ("- News.\n", "- News.\n"))

    def test_a_number_sign_in_a_code_fence_does_not_end_the_section(self):
        full, play = self.cut("- a\n\n```sh\n# install\n## x\n```\n- b\n")
        self.assertIn("# install", full)
        self.assertEqual(play, "- a\n- b\n")

    def test_an_unreleased_with_only_the_template_line_is_empty(self):
        self.put("docs/CHANGELOG.md", "## [Unreleased]\n\n### Changed\n- Project template updated to abc.\n")
        self.assertIn("is empty", self.run_it("notes", code=1))


class Open(Repo):
    def test_versions_dates_play_notes_and_the_hand_off_line(self):
        self.put("android/app/build.gradle", GRADLE)
        self.put("package-lock.json", '{\n  "version": "0.1.0",\n  "packages": {"": {"version": "0.1.0"}, "node_modules/a": {"version": "0.1.0"}}\n}\n')
        out, _ = release.changes(self.root, self.cfg(), "0.2.0", "2026-12-22")
        self.assertEqual(json.loads(out["package.json"])["version"], "0.2.0")
        lock = json.loads(out["package-lock.json"])
        self.assertEqual((lock["version"], lock["packages"][""]["version"], lock["packages"]["node_modules/a"]["version"]),
                         ("0.2.0", "0.2.0", "0.1.0"))
        self.assertIn("versionCode 4\n", out["android/app/build.gradle"])
        self.assertIn('versionName "0.2.0"', out["android/app/build.gradle"])
        self.assertEqual(out["fastlane/metadata/android/en-US/changelogs/4.txt"], "- You can export the day as text.\n")
        self.assertIn("## [Unreleased]\n\n## [0.2.0] - 2026-12-22\n", out["docs/CHANGELOG.md"])
        self.assertNotIn("Project template", out["fastlane/metadata/android/en-US/changelogs/4.txt"])
        self.assertIn("Release 0.2.0", out["docs/NEXT.md"])

    def test_a_run_number_build_needs_a_code_base(self):
        self.put("android/app/build.gradle", COMPUTED.replace("versionCode runNumber", 'def n = System.getenv("GITHUB_RUN_NUMBER")\n        versionCode runNumber'))
        self.assertIn("code_base", self.run_it("plan", code=1))
        self.assertIn("code_base", self.run_it("open", "--bump", "patch", "--dry-run", code=1))
        self.put(".agent/profile.toml", "[release]\ncode_base = 100000\n")
        self.assertIn("code=101000\n", self.run_it("plan"))

    def test_a_version_name_with_the_run_number_is_refused_with_its_line(self):
        for line, at in (('versionName "0.1.0+" + System.getenv("GITHUB_RUN_NUMBER")', 5),
                         ('versionName "0.1.0+${build}"', 5), ('versionName = "0.1.0+" + versionCode', 5)):
            text = GRADLE.replace('versionName "0.1.0"', line).replace(
                "android {", 'def run = (System.getenv("GITHUB_RUN_NUMBER") ?: "1").toInteger()\ndef build = 3000 + run\nandroid {')
            self.put("android/app/build.gradle", text)
            out = self.run_it("open", "--bump", "minor", "--dry-run", code=1)
            self.assertIn(f"android/app/build.gradle:{at + 2}: versionName is made from the run number", out)
            self.assertIn(f"the line: {line}", out)
            self.assertIn('write:    versionName "0.1.0"', out)
        for fine in ('versionName "0.1.0"', "versionName pkg.version"):       # a plain one, and one that the build reads
            self.put("android/app/build.gradle", GRADLE.replace('versionName "0.1.0"', fine).replace(
                "android {", 'def run = System.getenv("GITHUB_RUN_NUMBER")\nandroid {'))
            self.assertIsNone(release.name_from_run(self.root, self.cfg()))

    def test_open_says_which_signing_secrets_are_missing_by_name(self):
        self.put("android/app/build.gradle", GRADLE)
        self.assertIn("would run: gh api repos/{owner}/{repo}/actions/secrets", self.run_it("open", "--bump", "minor", "--dry-run"))
        git, calls = self.origin('case "$*" in *actions/secrets*) cat "{calls}/names" 2>/dev/null || exit 1;; '
                                 '*) cat > /dev/null; echo https://example.invalid/pull/1;; esac\n')
        (calls / "names").write_text("RDR_KEYSTORE_B64\nRDR_KEY_ALIAS\nANDROID_KEY_ALIAS\nPAGES_TOKEN\n")
        out = self.run_it("open", "--bump", "minor", "--dry-run")
        self.assertNotIn("secrets missing", out)                                  # a dry run asks nothing
        note = release.signing_note(self.root, self.cfg(), False)
        self.assertIn("no signed bundle: secrets missing: ANDROID_KEYSTORE_B64, ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_PASSWORD.", note)
        self.assertIn("This repo has RDR_KEYSTORE_B64, RDR_KEY_ALIAS:", note)
        self.assertNotIn("PAGES_TOKEN", note)
        (calls / "names").write_text("\n".join(release.SIGNING) + "\n")
        self.assertEqual(release.signing_note(self.root, self.cfg(), False), "")
        (calls / "names").unlink()
        self.assertIn("could not be read", release.signing_note(self.root, self.cfg(), False))
        self.put("android/app/build.gradle", GRADLE)
        self.assertEqual(release.signing_note(self.root, {**self.cfg(), "android": ""}, False), "")

    def test_a_version_that_is_not_above_is_refused(self):
        self.put("package.json", '{"version": "1.4.0"}')
        for version in ("1.3.0", "1.4.0"):
            self.assertIn("is not above 1.4.0", self.run_it("open", "--version", version, "--dry-run", code=1))

    def test_the_current_version_from_a_constant_and_a_json_without_one(self):
        self.put("app.js", 'export const VERSION = "2.3.1";\n')
        self.put("docs/CHANGELOG.md", "## 22 Dec 2026 \u00b7 dated\n\n## [Unreleased]\n- x\n")
        self.put(".agent/profile.toml", '[release]\nversions = ["app.js"]\n')
        self.assertIn("version=2.3.1\n", self.run_it("plan"))
        self.assertIn("release/v2.3.2", self.run_it("open", "--bump", "patch", "--dry-run"))
        (self.root / ".agent" / "profile.toml").unlink()
        self.put("package.json", '{"name": "demo"}')
        self.assertIn('package.json has no "version": add it', self.run_it("plan", code=1))

    def test_a_computed_version_code_comes_from_the_version(self):
        self.put("android/app/build.gradle", COMPUTED)
        out, _ = release.changes(self.root, self.cfg(), "1.2.3", "2026-12-22")
        self.assertNotIn("android/app/build.gradle", out)
        self.assertIn("fastlane/metadata/android/en-US/changelogs/1002003.txt", out)

    def test_a_version_constant_in_a_source_file(self):
        self.put("www/version.js", '// VERSION follows package.json\nexport const VERSION = "0.1.0";\nexport const BUILD = "local";\n')
        self.put(".agent/profile.toml", '[release]\nversions = ["package.json", "www/version.js"]\n')
        out, _ = release.changes(self.root, self.cfg(), "0.2.0", "2026-12-22")
        self.assertIn('VERSION = "0.2.0";\nexport const BUILD = "local";', out["www/version.js"])
        self.put("www/version.js", "// nothing\n")
        with self.assertRaises(release.Stop):
            release.changes(self.root, self.cfg(), "0.2.0", "2026-12-22")

    def test_a_board_needs_no_hand_off_line(self):
        (self.root / "backlog").mkdir()
        out, _ = release.changes(self.root, self.cfg(), "0.2.0", "2026-12-22")
        self.assertNotIn("docs/NEXT.md", out)

    def test_bump_and_the_current_version(self):
        self.assertEqual([release.bump("1.2.3", k) for k in ("patch", "minor", "major")], ["1.2.4", "1.3.0", "2.0.0"])
        (self.root / "package.json").unlink()
        self.put("docs/CHANGELOG.md", (HERE / "fixtures" / "versioned.md").read_text(encoding="utf-8"))
        self.assertEqual(release.current(self.root, self.cfg()), "0.28.0")

    def test_a_dry_run_prints_each_call_and_changes_nothing(self):
        before = {p: p.read_bytes() for p in self.root.rglob("*") if p.is_file()}
        out = self.run_it("open", "--bump", "minor", "--dry-run")
        self.assertEqual({p: p.read_bytes() for p in self.root.rglob("*") if p.is_file()}, before)
        for words in ("would run: git switch -c release/v0.2.0", "would write: package.json",
                      "would run: git push -u origin release/v0.2.0", "would run: gh api repos/{owner}/{repo}/pulls"):
            self.assertIn(words, out)

    def test_no_release_and_no_news_stop_it(self):
        self.put(".agent/profile.toml", 'type = "data"\n')
        self.assertIn("no release", self.run_it("open", "--bump", "patch", "--dry-run", code=1))
        self.put(".agent/profile.toml", 'type = "code"\n')
        self.put("docs/CHANGELOG.md", "## [Unreleased]\n")
        self.assertIn("is empty", self.run_it("open", "--bump", "patch", "--dry-run", code=1))

    def origin(self, gh):
        """The repo with an origin and a fake gh: a shell script."""
        calls = self.root.parent / f"{self.root.name}-calls"
        calls.mkdir()
        self.addCleanup(shutil.rmtree, calls)
        fake = calls / "gh"
        fake.write_text("#!/bin/sh\n" + gh.format(calls=calls))
        fake.chmod(0o755)
        env = {"GIT_AUTHOR_NAME": "Test", "GIT_AUTHOR_EMAIL": "t@example.invalid", "GIT_COMMITTER_NAME": "Test",
               "GIT_COMMITTER_EMAIL": "t@example.invalid", "PATH": f"{calls}{os.pathsep}{os.environ['PATH']}"}
        old = dict(os.environ)
        os.environ.update(env)
        self.addCleanup(lambda: (os.environ.clear(), os.environ.update(old)))
        git = lambda *a: subprocess.run(["git", "-C", str(self.root), *a], check=True, capture_output=True, text=True).stdout
        subprocess.run(["git", "init", "-q", "--bare", str(calls / "origin.git")], check=True)
        git("init", "-q", "-b", "main"); git("add", "-A"); git("commit", "-qm", "first")
        git("remote", "add", "origin", str(calls / "origin.git")); git("push", "-q", "origin", "main")
        return git, calls

    def test_a_second_run_after_a_failed_pull_request_makes_only_the_pull_request(self):
        git, calls = self.origin('cat > "{calls}/body"\n[ -f "{calls}/up" ] || {{ echo "gh: down" >&2; exit 1; }}\necho ok\n')
        self.assertIn("run the same command again", self.run_it("open", "--bump", "minor", code=1))
        (calls / "up").write_text("")
        for at in ("release/v0.2.0", "main"):            # from the branch that was left, and from main
            git("switch", "-q", at)
            out = self.run_it("open", "--bump", "minor")
            self.assertIn("on origin already", out)
            self.assertEqual(json.loads((calls / "body").read_text())["head"], "release/v0.2.0")
            self.assertIn("export the day", json.loads((calls / "body").read_text())["body"])
        self.assertNotIn("v0.3.0", git("ls-remote", "origin"))

    def test_the_line_ends_of_each_file_stay_after_open(self):
        git, _ = self.origin("cat > /dev/null\necho https://example.invalid/pull/1\n")
        crlf = lambda name: self.put_bytes(name, self.read(name).replace("\n", "\r\n"))
        self.put("android/app/build.gradle", GRADLE)
        for name in ("docs/CHANGELOG.md", "package.json", "android/app/build.gradle"):
            crlf(name)
        git("add", "-A"); git("commit", "-qm", "CRLF"); git("push", "-q", "origin", "main")
        old = (self.root / "docs/CHANGELOG.md").read_bytes()
        self.run_it("open", "--version", "0.2.0", "--date", "2026-12-22")
        new = (self.root / "docs/CHANGELOG.md").read_bytes()
        self.assertEqual(new, old.replace(b"## [Unreleased]\r\n", b"## [Unreleased]\r\n\r\n## [0.2.0] - 2026-12-22\r\n"))
        for name in ("package.json", "android/app/build.gradle"):
            data = (self.root / name).read_bytes()
            self.assertIn(b"0.2.0", data)
            self.assertEqual(data.count(b"\n"), data.count(b"\r\n"), name)
        for name in ("docs/NEXT.md", "fastlane/metadata/android/en-US/changelogs/4.txt"):      # LF before, or new
            self.assertNotIn(b"\r", (self.root / name).read_bytes(), name)
        self.assertEqual(git("show", "--numstat", "--format=", "HEAD", "--", "docs/CHANGELOG.md").split()[:2], ["2", "0"])

    def test_convert_keeps_the_line_ends(self):
        self.put_bytes("docs/CHANGELOG.md", "# Changelog\r\n\r\n## 0.1.0\r\n- Old.\r\n")
        self.run_it("convert")
        self.assertEqual((self.root / "docs/CHANGELOG.md").read_bytes(),
                         b"# Changelog\r\n\r\n## [Unreleased]\r\n\r\n## 0.1.0\r\n- Old.\r\n")

    def test_a_real_run_makes_one_branch_and_one_pull_request(self):
        git, calls = self.origin('echo "$@" >> "{calls}/args"\ncat >> "{calls}/body"\necho https://example.invalid/pull/1\n')
        self.put("docs/CHANGELOG.md", "## [Unreleased]\n")
        git("commit", "-qam", "no news"); git("push", "-q", "origin", "main")
        self.assertIn("is empty", self.run_it("open", "--version", "0.2.0", code=1))
        self.assertEqual((git("branch", "--show-current").strip(), git("branch", "--list", "release/*")), ("main", ""))
        self.put("docs/CHANGELOG.md", "# Changelog\n\n## [Unreleased]\n" + NEWS)
        git("commit", "-qam", "news"); git("push", "-q", "origin", "main")
        self.run_it("open", "--version", "0.2.0", "--date", "2026-12-22")
        self.assertEqual(git("branch", "--show-current").strip(), "release/v0.2.0")
        self.assertIn("release/v0.2.0", git("ls-remote", "origin"))
        self.assertIn("repos/{owner}/{repo}/pulls --method POST", (calls / "args").read_text())
        self.assertEqual(json.loads((calls / "body").read_text())["head"], "release/v0.2.0")
        self.assertEqual(git("log", "--format=%s", "origin/main").split("\n")[0], "news")  # main is not touched


class Listing(Repo):
    BASE = "fastlane/metadata/android/en-US/"

    def test_each_length_limit(self):
        for name, limit in [*release.LIMITS.items(), ("changelogs/4.txt", release.NOTES_LIMIT)]:
            with self.subTest(name):
                self.put(self.BASE + name, "x" * limit + "\n")
                self.assertEqual(release.listing(self.root), [])
                self.put(self.BASE + name, "x" * (limit + 1))
                self.assertIn(f"{limit + 1} characters, Play takes {limit}", release.listing(self.root)[0])
                (self.root / self.BASE / name).unlink()

    def test_a_wrong_icon_size(self):
        (self.root / self.BASE / "images").mkdir(parents=True)
        png(self.root / self.BASE / "images" / "icon.png", 512, 500, lambda x, y: (0, 0, 0))
        self.assertIn("512x500, Play takes 512x512", release.listing(self.root)[0])

    def test_an_empty_text_stops_only_a_repo_that_uploads(self):
        self.put(self.BASE + "title.txt", "")
        self.assertEqual(release.listing(self.root), [])
        self.assertEqual(len(release.listing(self.root, full=True)), 3)

    def test_the_gate_part_fails_on_a_planted_title_and_on_a_missing_head(self):
        self.run_it("listing")
        self.put(self.BASE + "title.txt", "x" * 31)
        self.assertIn("31 characters", self.run_it("part", code=1))
        self.put(self.BASE + "title.txt", "x")
        self.put("docs/CHANGELOG.md", "# Changelog\n")
        self.assertIn("no [Unreleased]", self.run_it("part", code=1))


class Enabled(Repo):
    """Which repo has a release when its profile says nothing."""

    def test_a_version_an_android_folder_or_a_table_and_else_none(self):
        self.assertTrue(self.cfg()["enabled"])
        self.put("package.json", '{"name": "site"}')
        self.assertFalse(self.cfg()["enabled"])
        self.put(".agent/profile.toml", "[release]\nversions = []\n")
        self.assertTrue(self.cfg()["enabled"])
        self.put(".agent/profile.toml", 'type = "data"\n')
        self.put("package.json", '{"version": "1.0.0"}')
        self.assertFalse(self.cfg()["enabled"])
        self.put(".agent/profile.toml", "release = 1\n")
        self.assertIn("is not a table", self.run_it("plan", code=1))


class Plan(Repo):
    def test_a_capacitor_app(self):
        self.put("package.json", '{"version": "0.1.0", "devDependencies": {"@capacitor/cli": "8"}}')
        self.put("android/app/build.gradle", GRADLE)
        got = release.plan(self.root, self.cfg())
        self.assertEqual((got["code"], got["app_id"], got["build"], got["upload"]),
                         ("3", "com.example.demo", "npx cap sync android", "false"))

    def test_a_web_app(self):
        got = release.plan(self.root, self.cfg())
        self.assertEqual((got["release"], got["android"], got["code"], got["build"]), ("true", "", "", "npm run build"))


class Screen(Repo):
    def test_one_colour_is_blank_and_a_page_is_not(self):
        png(self.root / "blank.png", 60, 120, lambda x, y: (241, 233, 218) if y >= 10 else (x * 4, y, 0))
        png(self.root / "page.png", 60, 120, lambda x, y: (0, 0, 0) if y % 20 < 3 and x < 40 else (241, 233, 218))
        self.assertIn("100.0%", self.run_it("screen", str(self.root / "blank.png"), code=1))
        self.run_it("screen", str(self.root / "page.png"))


@unittest.skipUnless(shutil.which("sh") and os.name == "posix", "a POSIX shell")
class Smoke(Repo):
    """smoke.sh against a fake adb: what the emulator would say."""

    def smoke(self, pid="42", log="", colour=lambda x, y: (0, 0, 0) if x < 30 else (255, 255, 255), code=0,
              marker=True, focus="com.example.demo/com.example.demo.MainActivity"):
        png(self.root / "screen.png", 60, 120, colour)
        self.put("logcat", log + ("I Capacitor/Console: Msg: release: page ready\n" if marker else ""))
        self.put("bin/adb", f"""#!/bin/sh
case "$*" in
  *"dumpsys window"*) echo "  mCurrentFocus=Window{{1 u0 {focus}}}" ;;
  *resolve-activity*) echo com.example.demo/.MainActivity ;;
  *pidof*) [ -n "{pid}" ] && echo {pid} ;;
  "logcat -d") cat "{self.root}/logcat" ;;
  *screencap*) cat "{self.root}/screen.png" ;;
esac
""")
        (self.root / "bin" / "adb").chmod(0o755)
        got = subprocess.run(["sh", str(HERE / "smoke.sh"), "app.apk", "com.example.demo"], capture_output=True, text=True,
                             env={**os.environ, "PATH": f"{self.root}/bin{os.pathsep}{os.environ['PATH']}",
                                  "SMOKE_TIMEOUT": "0", "SMOKE_SETTLE": "0", "OUT": str(self.root / "out")})
        self.assertEqual(got.returncode, code, got.stdout + got.stderr)
        return got.stdout

    def test_a_good_start(self):
        self.assertIn("smoke: OK", self.smoke())

    def test_a_crash(self):
        self.assertIn("crashed", self.smoke(log="E AndroidRuntime: FATAL EXCEPTION: main\nE AndroidRuntime: Process: com.example.demo, PID: 1\n", code=1))

    def test_no_process(self):
        self.assertIn("does not run", self.smoke(pid="", code=1))

    def test_a_blank_page(self):
        self.assertIn("is blank", self.smoke(colour=lambda x, y: (255, 255, 255), code=1))

    def test_a_splash_with_a_logo_and_no_page(self):
        logo = lambda x, y: (0, 0, 0) if 20 < x < 30 and 50 < y < 70 else (255, 255, 255)
        self.assertIn("did not say", self.smoke(colour=logo, marker=False, code=1))

    def test_a_dialog_over_the_app(self):
        self.assertIn("does not have the focus", self.smoke(focus="Application Not Responding: x", code=1))

    def test_an_anr(self):
        self.assertIn("ANR", self.smoke(log="E ActivityManager: ANR in com.example.demo (com.example.demo/.MainActivity)\n", code=1))

    def test_a_script_error_in_the_page(self):
        self.assertIn("page has an error", self.smoke(log="E Capacitor/Console: File: x - Msg: Uncaught ReferenceError\n", code=1))


class Workflow(unittest.TestCase):
    """The workflow against the rules of guard/: pinned actions, least permissions, actionlint, zizmor."""
    TEXT = (HERE / "release.yml").read_text(encoding="utf-8")

    def test_actions_are_pinned_and_only_the_publish_job_writes(self):
        for line in re.findall(r"uses:\s*(\S+)", self.TEXT):
            self.assertRegex(line, r"@[0-9a-f]{40}$")
        self.assertEqual(self.TEXT.count(": write"), 1)
        self.assertNotIn("git push", self.TEXT)

    def jobs(self):
        parts = re.split(r"(?m)^  (release-[\w-]+):\n", self.TEXT)
        return dict(zip(parts[1::2], parts[2::2]))

    def test_the_key_is_only_in_a_job_that_runs_no_code_of_the_repo(self):
        jobs = self.jobs()
        self.assertEqual([n for n, body in jobs.items() if "secrets.ANDROID_" in body], ["release-sign"])
        for word in ("actions/checkout", "npm ", "gradlew", "scripts/release", "github.token"):
            self.assertNotIn(word, jobs["release-sign"])
        self.assertNotIn("secrets.", jobs["release-build"])

    def test_the_token_and_the_play_key_meet_no_code_of_the_repo(self):
        jobs = self.jobs()
        step = next(s for s in jobs["release-publish"].split("      - ") if "GH_TOKEN" in s)
        self.assertNotIn("release.py", step)
        play = jobs["release-play"]
        self.assertLess(play.index("gem install"), play.index("secrets.PLAY_SERVICE_ACCOUNT_JSON"))
        self.assertNotIn("gem install", play[play.index("secrets.PLAY_SERVICE_ACCOUNT_JSON"):])

    def test_the_run_names_each_missing_secret_and_prints_no_value(self):
        step = self.TEXT.split("- name: Is there a signing key?", 1)[1].split("      - uses:", 1)[0]
        script = "\n".join(l[10:] for l in step.split("        run: |\n", 1)[1].splitlines())
        with tempfile.TemporaryDirectory() as tmp:
            def run(**env):
                files = {k: os.path.join(tmp, k) for k in ("GITHUB_OUTPUT", "GITHUB_STEP_SUMMARY")}
                for f in files.values():
                    open(f, "w").close()
                got = subprocess.run(["sh", "-c", script], env={"PATH": os.environ["PATH"], "ANDROID_DIR": "android", **files, **env},
                                     capture_output=True, text=True, check=True)
                return got.stdout, *(pathlib.Path(files[k]).read_text() for k in ("GITHUB_OUTPUT", "GITHUB_STEP_SUMMARY"))
            out, output, summary = run(KS="c2VjcmV0LWtleQ==", ALIAS="upload-alias-value")
            self.assertEqual(output, "signing=no\n")
            self.assertIn("::notice title=release::no signed bundle: secrets missing: ANDROID_KEYSTORE_PASSWORD ANDROID_KEY_PASSWORD\n", out)
            self.assertIn("no signed bundle: secrets missing: ANDROID_KEYSTORE_PASSWORD ANDROID_KEY_PASSWORD.", summary)
            for value in ("c2VjcmV0LWtleQ==", "upload-alias-value"):
                self.assertNotIn(value, out + summary + output)
            self.assertEqual(run(KS="a", KS_PASS="b", ALIAS="c", KEY_PASS="d")[1:], ("signing=yes\n", ""))
            self.assertEqual(run(ANDROID_DIR="")[1:], ("signing=no\n", ""))

    def test_no_job_has_the_name_of_a_required_check(self):
        sys.path.insert(0, str(HERE.parent / "guard" / "files" / "scripts" / "guard"))
        from guard import job_names
        self.assertEqual(set(job_names(self.TEXT)) & {"gate", "guard"}, set())

    def lint(self, *argv):
        with tempfile.TemporaryDirectory() as tmp:
            flow = pathlib.Path(tmp) / ".github" / "workflows" / "release.yml"
            flow.parent.mkdir(parents=True)
            flow.write_text(self.TEXT, encoding="utf-8")
            got = subprocess.run([*argv, str(flow)], cwd=tmp, capture_output=True, text=True)
            self.assertEqual(got.returncode, 0, got.stdout + got.stderr)

    @unittest.skipUnless(shutil.which("actionlint"), "actionlint is not installed")
    def test_actionlint(self):
        self.lint("actionlint", "-pyflakes=")

    @unittest.skipUnless(shutil.which("zizmor"), "zizmor is not installed")
    def test_zizmor(self):
        self.lint("zizmor", "--no-progress", "--min-severity=medium", *([] if os.environ.get("GITHUB_ACTIONS") else ["--offline"]))


@unittest.skipUnless((HERE.parent / "node_modules" / "@playwright" / "test").is_dir(), "npm ci first")
class Pwa(Repo):
    """pwa.mjs on a copy of the first page of the template, then one planted fault each time."""

    def site(self, name="site"):
        www = self.root / name
        shutil.copytree(HERE.parent / "template" / "files" / "www", www, dirs_exist_ok=True)
        (www / "index.html").write_text('<!doctype html><title>Demo</title><link rel="manifest" href="manifest.webmanifest">'
                                        '<script type="module" src="app.js"></script><h1>Demo</h1>')
        (www / "index.html.jinja").unlink()
        manifest = json.loads((www / "manifest.webmanifest.jinja").read_text(encoding="utf-8")
                              .replace("{{ title | tojson }}", '"Demo"').replace("{{ description | tojson }}", '""'))
        (www / "manifest.webmanifest.jinja").unlink()
        (www / "manifest.webmanifest").write_text(json.dumps(manifest))
        shell = (HERE.parent / "template" / "files" / "tools" / "sw.js").read_text(encoding="utf-8")
        files = ["./", "./index.html", "./app.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"]
        (www / "sw.js").write_text(shell.replace("__VERSION__", "t").replace("__FILES__", json.dumps(files)))
        return www, manifest

    def check(self, www, code):
        got = subprocess.run(["node", str(HERE / "pwa.mjs"), str(www)], cwd=HERE.parent, capture_output=True, text=True, timeout=60)
        self.assertEqual(got.returncode, code, got.stdout + got.stderr)
        return got.stdout

    def test_the_first_page_passes(self):
        self.assertIn("pwa: OK", self.check(self.site()[0], 0))

    def cache_only_the_page(self, www):
        sw = (www / "sw.js").read_text(encoding="utf-8")
        sw = re.sub(r"const FILES = .*;", 'const FILES = ["./", "./index.html"];', sw)
        (www / "sw.js").write_text(sw)

    def test_a_worker_that_does_not_keep_the_script_fails(self):
        www, _ = self.site()
        (www / "app.js").write_text((www / "app.js").read_text() + "document.body.append('from the script');\n")
        self.cache_only_the_page(www)
        # the browser's own cache must not answer for the worker
        self.assertIn("offline", self.check(www, 1))

    def test_a_canvas_app_with_no_text_passes(self):
        www, _ = self.site()
        page = (www / "index.html").read_text().replace("<h1>Demo</h1>", '<canvas width="200" height="200"></canvas>')
        (www / "index.html").write_text(page)
        with (www / "app.js").open("a") as f:
            f.write("const c = document.querySelector('canvas').getContext('2d'); c.fillRect(20, 20, 90, 90);\n")
        self.assertIn("pwa: OK", self.check(www, 0))

    def test_planted_faults(self):
        def icon(www, m):
            png(www / "icon-512.png", 100, 100, lambda x, y: (0, 0, 0))

        def display(www, m):
            (www / "manifest.webmanifest").write_text(json.dumps({**m, "display": "browser"}))

        def offline(www, m):
            (www / "sw.js").write_text("self.addEventListener('install', () => self.skipWaiting());\n"
                                       "self.addEventListener('activate', e => e.waitUntil(clients.claim()));\n")

        def no_worker(www, m):
            (www / "app.js").write_text("")

        def found(plant):
            www, manifest = self.site(plant.__name__)
            plant(www, manifest)
            return self.check(www, 1)

        # each is a folder, a port that the system gives and a browser with a profile of its own, and most of it is waiting: so they go at the same time
        with ThreadPoolExecutor(4) as pool:
            for (plant, words), said in [(one, pool.submit(found, one[0])) for one in (
                    (icon, "is 100x100"), (display, "display is not"), (offline, "offline, the page does not"), (no_worker, "no service worker"))]:
                with self.subTest(plant.__name__):
                    self.assertIn(words, said.result())


if __name__ == "__main__":
    unittest.main()
