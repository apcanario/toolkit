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
        r, names = random.Random(4), sorted(self.told["parts"])
        some = [names, ["tabs"], ["meter"], ["handpan", "sheet"], *(r.sample(names, r.randint(1, 8)) for _ in range(12))]
        code = """import { readFileSync } from 'node:fs'; import { drawing, files, formsOf, madeOf } from './make/pack.js'; import { start } from './make/kit.js';
            const [data, some] = process.argv.slice(1).map(f => JSON.parse(readFileSync(f, 'utf8'))); data.more.rules = [];
            console.log(JSON.stringify(some.map(s => { const parts = madeOf(data, s), all = files(data, start('starter'), s); return { css: drawing(data, parts), look: Object.fromEntries([...all].filter(([n]) => /^look\\/(markup\\/|[\\w-]+\\.js)/.test(n)).map(([n, b]) => [n, Buffer.from(b).toString()])), imports: Buffer.from(all.get('look/look.css')).toString().match(/^@import .*$/gm), lib: Object.keys(JSON.parse(Buffer.from(all.get('lib/lock.json'))).files) }; })));"""
        (self.tmp / "some.json").write_text(json.dumps(some), "utf-8")
        got = json.loads(node(code, str(self.tmp / "data.json"), str(self.tmp / "some.json")))
        source = maker.Drawn(take.Clone(UI.parent, "HEAD"))
        for parts, ours in zip(some, got):
            with self.subTest(parts=parts):
                parts = take.made_of([*parts, *(['dial'] if 'meter' in parts else [])], source)
                look = take.look_of("starter", parts, source)
                css = look.pop("look/look.css").decode()
                self.assertEqual(ours["imports"], [n.replace('"../', '"../lib/') for n in re.findall(r"^@import .*$", css, re.M)])
                css = re.sub(r"@font-face \{[^}]*\}\s*", "", css.split(take.CELL)[1])
                self.assertEqual(ours["css"].replace(maker.PLAIN, "div:where([data-cell])").split(), css.split())
                self.assertEqual(ours["look"], {n: b.decode() for n, b in look.items() if "/fonts/" not in n})
                self.assertEqual(sorted(ours["lib"]), sorted(take.files_of(parts, source)))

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
