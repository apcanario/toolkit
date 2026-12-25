"""A kit of the page "Make your kit" has what take.py gives for the same parts, and take.py accepts it."""
import contextlib
import importlib.util
import io
import json
import random
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
sys.path.insert(0, str(UI))
import take  # noqa: E402

spec = importlib.util.spec_from_file_location("make_build", UI / "make/build.py")          # two other scripts are named build.py too
maker = importlib.util.module_from_spec(spec)
spec.loader.exec_module(maker)


def node(code: str, *args: str) -> str:
    got = subprocess.run(["node", "--input-type=module", "-e", code, *args], capture_output=True, text=True, cwd=UI)
    if got.returncode:
        raise AssertionError(got.stderr)
    return got.stdout


class Kit(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        maker.WORDS.clear()          # the words of the demo are the one thing that a kit has otherwise
        cls.tmp, cls.told = Path(tmp.name), maker.data()
        (cls.tmp / "data.json").write_text(json.dumps(cls.told), "utf-8")

    def test_the_drawing_and_the_files_are_those_of_take(self):
        """With no effect a kit is the look as take.py gives it, rule for rule, in each look."""
        r, names, looks = random.Random(4), sorted(self.told["parts"]), sorted(self.told["looks"])
        some = [[look, parts] for look in looks for parts in (names, r.sample(names, r.randint(1, 8)))] + [["starter", ["meter"]], ["ram", ["tabs"]], ["esc", ["handpan", "sheet"]]]
        code = """import { readFileSync } from 'node:fs'; import { drawing, files, madeOf } from './make/pack.js'; import { unmark } from './make/effects.js'; import { start } from './make/kit.js';
            const [data, some] = process.argv.slice(1).map(f => JSON.parse(readFileSync(f, 'utf8'))); data.more.rules = [];
            console.log(JSON.stringify(some.map(([look, s]) => { const parts = madeOf(data, s), all = files(data, start(look), s); return { css: unmark(drawing(data, data.looks[look], parts), false), names: [...all.keys()], look: Object.fromEntries([...all].filter(([n]) => /^look\\/(markup\\/|[\\w-]+\\.js)/.test(n)).map(([n, b]) => [n, Buffer.from(b).toString()])), imports: Buffer.from(all.get('look/look.css')).toString().match(/^@import .*$/gm), lib: Object.keys(JSON.parse(Buffer.from(all.get('lib/lock.json'))).files) }; })));"""
        (self.tmp / "some.json").write_text(json.dumps(some), "utf-8")
        got = json.loads(node(code, str(self.tmp / "data.json"), str(self.tmp / "some.json")))
        source = maker.Drawn("HEAD")
        self.addCleanup(source.tmp.cleanup)
        for (name, parts), ours in zip(some, got):
            with self.subTest(look=name, parts=parts):
                parts = take.made_of([*parts, *(["dial"] if "meter" in parts else [])], source)
                look = take.look_of(name, parts, source)
                css = look.pop("look/look.css").decode()
                self.assertEqual(ours["imports"], [n.replace('"../', '"../lib/') for n in re.findall(r"^@import .*$", css, re.M)])
                # the values stand before the first sheet: a kit writes its own
                css = re.sub(r"@(?:font-face|property)[^{]*\{[^}]*\}\s*", "", css.split(take.CELL)[1])
                css = re.sub(r"\A(?:\s*:where\(\[data-[^{]*\{[^}]*\})*", "", css)
                same = lambda text: re.sub(r"\s+|;(?=\s*\})", "", text)
                self.assertEqual(same(re.sub(r"@property[^{]*\{[^}]*\}\s*", "", ours["css"]).replace(maker.PLAIN, "div:where([data-cell])")), same(css))
                self.assertEqual(ours["look"], {n: b.decode() for n, b in look.items() if n.endswith((".html", ".js"))})
                self.assertEqual(sorted(ours["lib"]), sorted(take.files_of(parts, source)))
                if name != "starter":
                    self.assertEqual([n for n in look if n.endswith((".txt", ".woff2")) and n not in ours["names"]], [])

    def test_what_may_not_go_out_does_not(self):
        """The emblem of a style and the names that ui/product/looks.json changes: a kit has what the public folder has."""
        text = json.dumps(self.told, ensure_ascii=False)
        for change in json.loads((UI / "product/looks.json").read_text("utf-8"))["changes"]:
            for old, _ in change["words"]:
                self.assertNotIn(json.dumps(old, ensure_ascii=False)[1:-1], text)
        emblem = re.search(r'class="dove"[^>]* d="([^"]+)"', (UI / "fronts/wado/markup/sheet.html").read_text("utf-8"))[1]
        self.assertNotIn(emblem[:60], text)
        for name in ("academy", "grv"):
            self.assertTrue([f for f in self.told["looks"][name]["files"] if f.startswith("LICENSE-")], name)
        self.assertIn("data-credit", self.told["looks"]["academy"]["forms"]["card"]["html"])

    def test_take_accepts_the_kit_and_finds_an_edit(self):
        lib = self.tmp / "kit" / "lib"
        code = """import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { files } from './make/pack.js'; import { fromSeed } from './make/kit.js';
            const [data, to] = process.argv.slice(1); for (const [n, b] of files(JSON.parse(readFileSync(data, 'utf8')), fromSeed('k7f3q'), ['tabs', 'handpan', 'toast'])) { mkdirSync(dirname(join(to, n)), { recursive: true }); writeFileSync(join(to, n), b); }"""
        node(code, str(self.tmp / "data.json"), str(lib.parent))
        self.assertEqual(take.check(lib), [])
        with contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(take.main(["--check", str(lib)]), 0)
        (lib / "tabs.js").write_text("// mine", "utf-8")
        self.assertEqual(len(take.check(lib)), 1)
        for name in ("look/look.css", "index.html", "own-page.html"):         # what a kit asks for is in it
            text = (lib.parent / name).read_text("utf-8")
            for to in re.findall(r"""(?:@import "|url\(|src="|href="|from '|import ')([^"')]+)""", text):
                if not to.startswith(("data:", "#", "https://www.w3.org/")):
                    self.assertTrue(((lib.parent / name).parent / to).is_file(), f"{name}: {to}")


if __name__ == "__main__":
    unittest.main()
