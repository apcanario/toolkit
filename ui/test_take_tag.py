"""take.py with no clone: a tag over HTTPS from a server of this test, and each way in which the download can go wrong. In each of them nothing is written.
take.py runs as a person has it: one file in an empty folder, in a process of its own."""
import contextlib
import hashlib
import http.server
import io
import json
import os
import re
import shutil
import ssl
import subprocess
import sys
import tempfile
import threading
import unittest
from functools import lru_cache
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE / "gallery"))
import board_still  # noqa: E402
import files  # noqa: E402
import take  # noqa: E402

ONE, TWO = "ui-v0.1.0", "ui-v0.2.0"
LOOKS = sorted(p.parents[1] for p in (HERE / "concepts").glob("*/design/tokens.css"))  # the starter has none: nobody takes it


class Server(http.server.BaseHTTPRequestHandler):
    """Gives the files of `folder`; `instead` has another answer for a path."""
    folder, instead, asked = None, {}, []

    def do_GET(self):
        type(self).asked.append(self.path)
        if self.path in self.instead:
            return self.instead[self.path](self)
        file = self.folder / self.path.lstrip("/")
        self.give(file.read_bytes()) if file.is_file() else self.send_error(404)

    def give(self, body, length=None):
        self.send_response(200)
        self.send_header("Content-Length", str(length or len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *_):
        pass


@lru_cache(None)
def mirror() -> Path:
    """The files of the tag ONE, as `files.py --mirror` writes them: some 1,800 runs of git, so they are made one time, and each class has a copy that it can change."""
    tmp = tempfile.TemporaryDirectory()
    unittest.addModuleCleanup(tmp.cleanup)
    with contextlib.redirect_stdout(io.StringIO()):
        files.main(["--tag", ONE, "--mirror", tmp.name])
    return Path(tmp.name)


def clone() -> take.Clone:
    """The commit, for the tests that ask for the same files for each look: each file is a run of git, and here one run."""
    source = take.Clone(take.CLONE, "HEAD")
    source.read = lru_cache(None)(source.read)
    return source


class WithServer(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        cls.tmp = Path(tmp.name)
        cls.cert = cls.tmp / "cert.pem"
        subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=localhost", "-addext", "subjectAltName=DNS:localhost", "-keyout", str(cls.tmp / "key.pem"), "-out", str(cls.cert)], check=True, capture_output=True)
        shutil.copytree(mirror(), cls.tmp / "made")
        shutil.copytree(cls.tmp / "made" / ONE, cls.tmp / "made" / TWO)
        cls.change(TWO, "ui/lib/tabs.js", lambda b: b + b"// two\n", commit="2" * 40)
        Server.folder = cls.tmp / "made"
        cls.server = http.server.ThreadingHTTPServer(("localhost", 0), Server)
        context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        context.load_cert_chain(cls.cert, cls.tmp / "key.pem")
        cls.server.handle_error = lambda *_: None                     # a client that goes away in the middle is what some tests want
        cls.server.socket = context.wrap_socket(cls.server.socket, server_side=True, do_handshake_on_connect=False)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.addClassCleanup(cls.server.server_close)
        cls.addClassCleanup(cls.server.shutdown)
        cls.url = f"https://localhost:{cls.server.server_address[1]}"

    @classmethod
    def change(cls, tag, name, new, **more):
        """Another file in a made tag, and its hash in the list."""
        file, told = cls.tmp / "made" / tag / name, cls.tmp / "made" / tag / "ui/files.json"
        file.write_bytes(new(file.read_bytes()))
        said = json.loads(told.read_text())
        said["files"][name] = hashlib.sha256(file.read_bytes()).hexdigest()
        told.write_text(json.dumps({**said, "tag": tag, **more}))

    def setUp(self):
        Server.instead, Server.asked = {}, []
        app = tempfile.TemporaryDirectory()
        self.addCleanup(app.cleanup)
        self.app = Path(app.name) / "app"
        self.app.mkdir()
        shutil.copy(HERE / "take.py", self.app)

    def run_take(self, *args, url=None, cert=True):
        env = {k: v for k, v in os.environ.items() if k not in ("SSL_CERT_FILE", "SSL_CERT_DIR")} | ({"SSL_CERT_FILE": str(self.cert)} if cert else {})
        return subprocess.run([sys.executable, "take.py", *args, *([] if "--check" in args else ["--from", url or self.url])], cwd=self.app, env=env, capture_output=True, text=True)

    def ok(self, *args):
        done = self.run_take(*args)
        self.assertEqual((done.returncode, done.stderr), (0, ""), done.stdout)
        return done.stdout

    def now(self):
        return {p.relative_to(self.app.parent).as_posix(): p.read_bytes() for p in self.app.parent.rglob("*") if p.is_file()}

    def refused(self, *args, says, **more):
        """It stops with a clear line and no traceback, and not one byte of any file is another one."""
        before = self.now()
        done = self.run_take(*args, **more)
        self.assertEqual(done.returncode, 1, done.stdout)
        self.assertRegex(done.stderr, says)
        self.assertRegex(done.stderr, r"\Atake\.py: [^\n]+\n\Z")
        self.assertEqual(self.now(), before)
        return done.stderr


class Good(WithServer):
    def test_two_parts_then_one_more_then_an_update_then_one_less(self):
        self.ok("tabs", "slider", "--tag", ONE, "--into", "lib")
        lock = json.loads((self.app / "lib/lock.json").read_text())
        names = ["core.js", "slider.js", "tabs.js", "core.d.ts", "art.js", "art.d.ts", "slider.d.ts", "tabs.d.ts", "lib.css", *(n for n in ("slider.json", "slider.guide.json", "tabs.json", "tabs.guide.json") if (HERE / "lib/parts" / n).exists()), "LICENSE"]
        self.assertEqual(sorted(lock["files"]), sorted(names))
        self.assertEqual((lock["tag"], lock["repo"], lock["path"]), (ONE, "apcanario/toolkit", "ui/lib"))
        self.assertRegex(lock["commit"], r"^[0-9a-f]{40}$")
        self.assertEqual(sorted({p.split("/", 2)[2] for p in Server.asked}), sorted(["ui/files.json", "LICENSE", *(f"ui/lib/{n}" for n in names[:9]), *(f"ui/lib/parts/{n}" for n in names[9:-1])]), "it asks for the list and for these files, and for nothing else")
        self.assertIn(ONE, self.ok("sheet", "--into", "lib"), "the tag of the lock")
        self.assertTrue((self.app / "lib/tabs.js").exists() and (self.app / "lib/sheet.js").exists())
        self.ok("--tag", TWO, "--into", "lib")
        self.assertTrue((self.app / "lib/tabs.js").read_bytes().endswith(b"// two\n"))
        self.assertEqual(json.loads((self.app / "lib/lock.json").read_text())["tag"], TWO)
        self.ok("--drop", "tabs", "--into", "lib")
        self.assertEqual([p.name for p in (self.app / "lib").glob("tabs*")], [])
        Server.asked = []
        self.ok("--check", "lib")
        self.assertEqual(Server.asked, [], "--check asks nobody")

    def test_a_look_comes_for_the_parts_goes_with_them_and_changes(self):
        self.ok("pager", "--look", "minimal", "--tag", ONE, "--into", "lib")
        look = self.app / "lib/look"
        self.assertEqual(sorted(p.relative_to(look).as_posix() for p in look.rglob("*") if p.is_file()), ["fonts/OFL-InterTight.txt", "fonts/inter-tight-latin-500-normal.woff2", "look.css", "markup/pager.html"])
        self.ok("handpan", "--into", "lib")
        self.assertEqual(sorted(p.name for p in (look / "markup").iterdir()), ["handpan.html", "pager.html"])
        self.assertTrue((look / "handpan.js").is_file())
        self.assertNotIn("another markup now", self.ok("--into", "lib"))
        self.assertNotIn("another markup now", self.ok("--look", "scifi", "--into", "lib"), "one markup for all looks of the base: a client changes one line")
        # a copy of a version that had another markup for the pager
        lock, old = self.app / "lib/lock.json", b"<p>old</p>\n"
        told = json.loads(lock.read_text("utf-8"))
        told["files"]["look/markup/pager.html"] = hashlib.sha256(old).hexdigest()
        lock.write_text(json.dumps(told), "utf-8")
        (look / "markup/pager.html").write_bytes(old)
        self.assertRegex(self.ok("--into", "lib"), r"another markup now, .*look/markup/pager\.html")
        self.assertEqual([p.name for p in (look / "fonts").iterdir() if "tight" in p.name], [], "the files of the other look are gone")
        self.ok("--look", "none", "--into", "lib")
        self.assertEqual([p for p in look.rglob("*") if p.is_file()], [])

    def test_an_engine_too(self):
        self.ok("random", "--engines", "--tag", ONE, "--into", "engines")
        self.assertEqual(sorted(p.name for p in (self.app / "engines").iterdir()), ["LICENSE", "lock.json", "random.js"])

    def test_the_names_that_are_not_there(self):
        self.refused("nothere", "--tag", ONE, "--into", "lib", says="no part nothere .*tabs.*instruments: .*handpan")
        self.refused("tabs", "--look", "esc", "--tag", ONE, "--into", "lib", says="no look esc .*eightbit, fantasy, minimal, scifi")
        self.refused("tabs", "--into", "lib", says="say the version: --tag")


class Attacks(WithServer):
    def setUp(self):
        super().setUp()
        self.ok("tabs", "--tag", ONE, "--into", "lib")               # a copy that is there: it must stay as it is

    def answer(self, name, does, tag=TWO):
        Server.instead = {f"/{tag}/{name}": does}

    def list_with(self, **more):
        said = json.loads((self.tmp / "made" / TWO / "ui/files.json").read_text())
        body = json.dumps({**said, **more, "files": {**said["files"], **more.get("files", {})}}).encode()
        self.answer("ui/files.json", lambda s: s.give(body))

    def update(self, says, *args, **more):
        return self.refused(*args, "--tag", TWO, "--into", "lib", says=says, **more)

    def test_a_file_that_is_not_the_one_of_the_list(self):
        self.answer("ui/lib/tabs.js", lambda s: s.give(b"alert(1)"))
        self.update(r"tabs\.js: not the file that the list of ui-v0\.2\.0 names")

    def test_a_download_that_is_cut(self):
        body = (self.tmp / "made" / TWO / "ui/lib/tabs.js").read_bytes()
        self.answer("ui/lib/tabs.js", lambda s: s.give(body[:200], len(body)))
        self.update(r"tabs\.js: the download was cut")
        self.answer("ui/files.json", lambda s: s.give(b'{"form": 1', 9000))
        self.update(r"files\.json: the download was cut")

    def test_a_path_that_leaves_the_folder(self):
        for name in ("../../evil.js", "/etc/evil.js", "ui/lib/../../../evil.js", "..\\evil.js", "C:/evil.js", "ui/lib/.git/hooks/x", "ui/lib/a\nb.js"):
            with self.subTest(name=name):
                self.list_with(files={name: "0" * 64})
                self.update("names a file outside its folder")

    def test_a_folder_in_the_copy_that_is_a_link_to_another_place(self):
        out = self.app / "out"
        out.mkdir()
        (self.app / "lib/instruments").symlink_to(out, target_is_directory=True)
        self.update("is outside lib", "handpan")

    def test_a_lock_that_names_a_file_outside(self):
        lock = self.app / "lib/lock.json"
        said = json.loads(lock.read_text())
        said["files"]["../take.py"] = hashlib.sha256((self.app / "take.py").read_bytes()).hexdigest()
        lock.write_text(json.dumps(said))                            # it would be deleted as a file that the parts no longer need
        self.update("is outside lib")

    def test_a_redirect_to_another_host_and_to_the_same(self):
        for to in ("https://evil.example/tabs.js", f"{self.url}/{ONE}/ui/lib/tabs.js", "file:///etc/passwd"):
            def away(s):
                s.send_response(302)
                s.send_header("Location", to)
                s.send_header("Content-Length", "0")
                s.end_headers()
            self.answer("ui/lib/tabs.js", away)
            self.update(f"sends on to {re.escape(to)}. This file follows no redirect")

    def test_a_file_that_a_person_changed(self):
        (self.app / "lib/tabs.js").write_text("mine")
        self.assertIn("lib/tabs.js"[4:], self.update("edited by hand, nothing was written: tabs.js"))
        self.refused("--drop", "tabs", "--into", "lib", says="edited by hand")
        (self.app / "lib/tabs.js").unlink()                          # what the message says to do
        self.ok("--into", "lib")

    def test_no_network_no_such_tag_a_wrong_certificate_and_no_https(self):
        self.update("no answer from localhost:1 .*This needs the network; --check does not", url="https://localhost:1")
        self.update("no answer from .*CERTIFICATE_VERIFY_FAILED", cert=False)
        self.update("only https://", url=self.url.replace("https", "http"))
        self.refused("--tag", "ui-v9.9.9", "--into", "lib", says=r"\(404\)\. Is ui-v9\.9\.9 a tag")
        self.refused("--tag", "main", "--into", "lib", says="main is not a tag of the library")

    def test_a_list_that_is_none(self):
        for body in (b"<html>", b"[]", b"{}", b'{"form": 1, "tag": "ui-v0.2.0", "commit": "' + b"1" * 40 + b'", "files": []}'):
            self.answer("ui/files.json", lambda s: s.give(body))
            self.update("is not a list of files")
        for more in ({"tag": ONE}, {"commit": "main"}, {"files": {"ui/lib/tabs.js": "x"}}):
            self.list_with(**more)
            self.update("is not the list of ui-v0.2.0")
        self.list_with(form=4)
        self.update("has another form: take the take.py of that tag")

    def test_a_tag_that_moved(self):
        said = json.loads((self.tmp / "made" / ONE / "ui/files.json").read_text())
        new = b"another body"
        for more in ({"commit": "3" * 40}, {"files": {**said["files"], "ui/lib/tabs.js": hashlib.sha256(new).hexdigest()}}):
            body = json.dumps({**said, **more}).encode()
            Server.instead = {f"/{ONE}/ui/files.json": lambda s: s.give(body), **({f"/{ONE}/ui/lib/tabs.js": lambda s: s.give(new)} if "files" in more else {})}
            self.refused("slider", "--into", "lib", says="ui-v0.1.0 is not what it was when you took it")

    def test_a_file_without_an_end(self):
        self.answer("ui/lib/tabs.js", lambda s: s.give(b"x" * (take.MOST + 10)))
        self.update("larger than any file of the library")


class Look(unittest.TestCase):
    """What a person gets is what the gallery shows. The browser half: tests/lib-install.spec.ts."""

    def test_the_dressed_markup_is_that_of_the_gallery(self):
        # the tiles of the group "Form" are no parts: their bare markup is of the board
        form = dict(re.findall(r'<template data-tile="([\w-]+)">\n(.*?)\n</template>', (HERE / "gallery/board_form.html").read_text("utf-8"), re.S))
        for look in LOOKS:
            for drawn in (look / "markup").glob("*.html"):
                bare, one = form.get(drawn.stem) or (HERE / "lib/parts" / drawn.name).read_text("utf-8").strip(), re.sub(r"\s*\n\s*", "", drawn.read_text("utf-8"))
                got = take.dress(bare, one)
                self.assertEqual(got.lower(), board_still.dress(bare, one).lower(), f"{look.name} {drawn.name}")
                for name in re.findall(r"[<\s]([a-z]+[A-Z]\w*)", re.sub(r'"[^"]*"', "", one)):          # viewBox, clipPath
                    self.assertIn(name, got, f"{look.name} {drawn.name}")

    def test_the_markup_has_one_element_on_a_line_and_the_same_elements_and_words(self):
        bare, one = (HERE / "lib/parts/tabs.html").read_text("utf-8").strip(), (LOOKS[0] / "markup/tabs.html").read_text("utf-8")
        got = take.dress(bare, re.sub(r"\s*\n\s*", "", one))
        lines = take.by_line(take.Tree(got).top)
        flat = lambda text: re.sub(r"\s+", "", text)
        self.assertEqual(flat(lines), flat(got))
        self.assertTrue(all(line.count("data-el=") <= 1 for line in lines.splitlines()), lines)

    def test_each_element_of_an_instrument_has_its_place(self):
        """A look has the place of a field one time, and the part has nine of them."""
        for look in LOOKS:
            for drawn in (look / "instruments").glob("*.html"):
                bare, one = (HERE / "lib/instruments" / drawn.name).read_text("utf-8").strip(), drawn.read_text("utf-8")
                count = lambda text: sorted(n[1]["data-el"] for n in take.every(take.Tree(text).top) if n[1].get("data-el"))
                got = take.dress(bare, one)
                self.assertEqual(count(got), count(bare), f"{look.name} {drawn.name}")
                for tag, attrs, _ in take.every(take.Tree(got).top):
                    name = attrs.get("data-el")
                    if name and all(p[1].get("class") for p in take.every(take.Tree(one).top) if p[1].get("data-el") == name) and f'data-el="{name}"' in one:
                        self.assertTrue(attrs.get("class"), f"{look.name} {drawn.name}: a {name} has no drawing")

    def test_the_css_begins_at_a_cell_and_no_rule_that_can_meet_an_element_is_left_out(self):
        css = "/* a */ .a, .b { x: 1 } /* c */ .c .d { x: 2 } @media (min-width: 1px) { .d { y: 'a}' } } @media print { .a { y: 2 } } :is(.d, .e:not(.f, :has(.g, .h))) > i, u { x: 3 } .a:not(.d)::before { content: \"{;\" } @keyframes k { to { x: 1 } } p[title='.z,('] { x: 4 }"
        got = take.begun(css, "C", {"a"})
        self.assertEqual(re.sub(r"\s+", " ", got).strip(), "/* a */ C .a, C .b { x: 1 } @media print { C .a { y: 2 }} C :is(.d, .e:not(.f, :has(.g, .h))) > i, C u { x: 3 } C .a:not(.d)::before { content: \"{;\" } @keyframes k { to { x: 1 } } C p[title='.z,('] { x: 4 }")
        self.assertEqual(take.in_page(':host { a: b } :host([data-mode="dark"]) .x { c: d }'), '[data-cell] { a: b } [data-mode="dark"] [data-cell] .x { c: d }')
        plain = lambda text: re.sub(r"/\*.*?\*/|\s|div:where\(\[data-cell\]\)", "", text, flags=re.S)
        for look in LOOKS:                                           # with all words nothing goes away, and nothing else changes
            for sheet in [look / "components.css", look / "extra.css", *(look / "instruments").glob("*.css")]:
                css = take.apart(take.in_page(sheet.read_text("utf-8")))[1]
                self.assertTrue(plain(take.begun(css, "div:where([data-cell])", set(re.findall(r"[\w-]+", css)))) == plain(css), sheet)

    def test_a_part_beside_the_switchboard_brings_its_own_sheet_and_no_other_part_does(self):
        source = clone()
        for look in LOOKS:
            sheet = lambda *parts: take.look_of(look.name, list(parts), source)
            own = "var(--a-size-tick)" if (look / "theme.css").is_file() else ".x-tick"      # a theme that the base draws has no class: its tick-row is the sheet of the base
            self.assertIn(own, sheet("tick-row")["look/look.css"].decode(), look.name)
            self.assertNotIn(own, sheet("button", "tabs")["look/look.css"].decode(), look.name)
            self.assertNotRegex(sheet("button", "tabs")["look/look.css"].decode(), r"\.x-", look.name)
            self.assertEqual({n for n in sheet("slider") if "markup" in n}, {"look/markup/slider.html", "look/markup/slider-ticks.html"}, look.name)


class List(unittest.TestCase):
    def test_the_list_has_what_take_asks_for_and_no_look_of_an_app(self):
        source = take.Clone(take.CLONE, "HEAD")
        told, _ = files.list_of(ONE, source)
        self.assertFalse([n for n in told["files"] if "fronts/" in n or "test" in n or "README" in n])
        self.assertLessEqual({f"ui/lib/{n}" for n in ("core.js", "lib.css", "parts/tabs.json", "parts/tabs.guide.json", "instruments/frames.js")} | {"LICENSE", "ui/take.py", "engines/random/random.js"}, set(told["files"]))


if __name__ == "__main__":
    unittest.main()
