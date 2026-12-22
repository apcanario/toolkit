"""Tests for the media kit (steps F1 and F3). Run: python3 -m unittest discover -s media -p 'test_*.py'

They drive the fixture app in media/fixtures with a real Chromium. A missing
browser or ffmpeg is a failure, not a skip.
"""
import json
import os
import shutil
import struct
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path
from unittest import mock

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import card  # noqa: E402
import common  # noqa: E402
import hashes  # noqa: E402
import icons  # noqa: E402
import motion  # noqa: E402
import sheet  # noqa: E402
import shots  # noqa: E402

FIXTURES = HERE / "fixtures"


def copy_fixture() -> tuple[tempfile.TemporaryDirectory, Path]:
    tmp = tempfile.TemporaryDirectory()
    dst = Path(tmp.name) / "fx"
    shutil.copytree(FIXTURES, dst, ignore=shutil.ignore_patterns("out"))
    return tmp, dst / "media.toml"


def png_dim(p: Path):
    return struct.unpack(">II", p.read_bytes()[16:24])


def tree_hashes(folder: Path) -> dict:
    return {p.relative_to(folder).as_posix(): common.sha256_file(p) for p in sorted(folder.rglob("*")) if p.is_file()}


class ConfigAndTokens(unittest.TestCase):
    def test_flatten_tokens(self):
        flat = common.flatten_tokens(
            {"color": {"bg": {"$value": "#000", "$type": "color"}, "fg": "#fff"}, "$description": "x"}
        )
        self.assertEqual(flat, {"color-bg": "#000", "color-fg": "#fff"})

    def test_template_unknown_placeholder_fails(self):
        with self.assertRaises(common.MediaError):
            common.render_template("{{nope}}", {})

    def test_missing_config(self):
        with self.assertRaises(common.MediaError):
            common.load_config(HERE / "nope.toml")

    def test_default_sizes_merge(self):
        cfg = common.load_config(FIXTURES / "media.toml")
        s = common.sizes(cfg)
        self.assertEqual((s["phone"]["width"], s["phone"]["scale"]), (390, 2))
        self.assertEqual(s["phone"]["to"], ["shots", "store"])


class Stills(unittest.TestCase):
    def test_shots_sizes_and_destinations(self):
        tmp, cfgp = copy_fixture()
        with tmp:
            cfg = common.load_config(cfgp)
            files = shots.run(cfg)
            names = sorted(f.relative_to(cfgp.parent).as_posix() for f in files)
            self.assertEqual(
                names,
                [
                    "out/portfolio/shots/detail-phone.png",
                    "out/portfolio/shots/home-phone.png",
                    "out/portfolio/shots/home-tablet.png",
                    "out/store/detail-phone.png",
                    "out/store/home-phone.png",
                ],
            )
            self.assertEqual(png_dim(cfgp.parent / "out/portfolio/shots/home-phone.png"), (780, 1688))
            self.assertEqual(png_dim(cfgp.parent / "out/portfolio/shots/home-tablet.png"), (1640, 2360))

    def test_shots_are_deterministic_across_wall_clock(self):
        # The page prints Date() to the millisecond: equal hashes prove the fixed clock.
        tmp, cfgp = copy_fixture()
        with tmp:
            cfg = common.load_config(cfgp)
            shots.run(cfg)
            first = tree_hashes(cfgp.parent / "out")
            time.sleep(1.1)
            shots.run(cfg)
            second = tree_hashes(cfgp.parent / "out")
            self.assertEqual(first, second)
            self.assertEqual(len(first), 5)

    def test_click_screen_differs_from_home(self):
        tmp, cfgp = copy_fixture()
        with tmp:
            shots.run(common.load_config(cfgp))
            d = cfgp.parent / "out/store"
            self.assertNotEqual(common.sha256_file(d / "home-phone.png"), common.sha256_file(d / "detail-phone.png"))

    def test_only_and_unknown_screen(self):
        tmp, cfgp = copy_fixture()
        with tmp:
            cfg = common.load_config(cfgp)
            self.assertEqual(len(shots.run(cfg, only="detail")), 2)
            with self.assertRaises(common.MediaError):
                shots.run(cfg, only="zzz")

    def test_cards_exact_pixels_and_deterministic(self):
        tmp, cfgp = copy_fixture()
        with tmp:
            cfg = common.load_config(cfgp)
            files = card.run(cfg)
            out = cfgp.parent / "out/store"
            self.assertEqual(png_dim(out / "share.png"), (1200, 630))
            self.assertEqual(png_dim(out / "feature-graphic.png"), (1024, 500))
            self.assertEqual(len(files), 2)
            first = tree_hashes(out)
            card.run(cfg)
            self.assertEqual(first, tree_hashes(out))
            self.assertFalse(list((cfgp.parent / "tmpl").glob(".card-render*")))

    def test_card_missing_token_fails(self):
        tmp, cfgp = copy_fixture()
        with tmp:
            tpl = cfgp.parent / "tmpl/card.html"
            tpl.write_text(tpl.read_text().replace("{{title}}", "{{missing}}"))
            with self.assertRaises(common.MediaError):
                card.run(common.load_config(cfgp), only="share")

    def test_sheet(self):
        tmp, cfgp = copy_fixture()
        with tmp:
            cfg = common.load_config(cfgp)
            shots.run(cfg)
            out = Path(tmp.name) / "sheet.png"
            folder = cfgp.parent / "out/portfolio/shots"
            sheet.make_sheet(folder, out, cols=3, thumb=200)
            w, h = png_dim(out)
            self.assertEqual(w, 32 + 3 * 200 + 2 * 12)
            self.assertGreater(h, 200)
            first = common.sha256_file(out)
            sheet.make_sheet(folder, out, cols=3, thumb=200)
            self.assertEqual(first, common.sha256_file(out))

    def test_sheet_empty_folder(self):
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaises(common.MediaError):
                sheet.build_html(Path(d), 3, 100, {})


class Lock(unittest.TestCase):
    def test_write_check_and_changes(self):
        tmp, cfgp = copy_fixture()
        with tmp:
            cfg = common.load_config(cfgp)
            shots.run(cfg)
            card.run(cfg)
            lock = cfgp.parent / "out/media.lock"
            self.assertEqual(hashes.main(["write", "--config", str(cfgp)]), 0)
            lines = lock.read_text().splitlines()
            self.assertEqual(len(lines), 7)
            self.assertEqual(lines, sorted(lines, key=lambda s: s.split("  ", 1)[1]))
            self.assertEqual(hashes.main(["check", "--config", str(cfgp)]), 0)
            victim = cfgp.parent / "out/store/share.png"
            victim.write_bytes(victim.read_bytes() + b"x")
            self.assertEqual(hashes.main(["check", "--config", str(cfgp)]), 1)
            victim.unlink()
            self.assertEqual(hashes.diff(hashes.read_lock(lock), hashes.collect(cfg))[0].split()[0], "missing")
            (cfgp.parent / "out/store/extra.png").write_bytes(b"x")
            self.assertIn("new      out/store/extra.png", hashes.diff(hashes.read_lock(lock), hashes.collect(cfg)))

    def test_check_without_lock(self):
        tmp, cfgp = copy_fixture()
        with tmp:
            self.assertEqual(hashes.main(["check", "--config", str(cfgp)]), 2)

    def test_include_globs(self):
        tmp, cfgp = copy_fixture()
        with tmp:
            (cfgp.parent / "res").mkdir()
            (cfgp.parent / "res/a.png").write_bytes(b"a")
            cfgp.write_text(cfgp.read_text() + '\n[lock]\ninclude = ["res/*.png"]\n')
            cfg = common.load_config(cfgp)
            shots.run(cfg)
            self.assertIn("res/a.png", hashes.collect(cfg))


class Icons(unittest.TestCase):
    def test_dry_run_prints_both_commands(self):
        out = subprocess.run(
            [sys.executable, str(HERE / "icons.py"), "--config", str(FIXTURES / "media.toml"), "--dry-run"],
            capture_output=True, text=True, check=True,
        ).stdout
        self.assertIn("make_icon.py", out)
        self.assertIn("@capacitor/assets@4.0.0 generate --assetPath", out)
        self.assertIn("--iconBackgroundColor", out)
        self.assertIn("--android", out)

    def test_script_runs_and_source_is_checked(self):
        tmp, cfgp = copy_fixture()
        with tmp:
            cfg = common.load_config(cfgp)
            script, _gen, cwd, source = icons.build_commands(cfg)
            subprocess.run(script, cwd=cwd, check=True)
            icons.check_source(source)  # 1024x1024: passes
            h1 = common.sha256_file(source)
            subprocess.run(script, cwd=cwd, check=True)
            self.assertEqual(h1, common.sha256_file(source))  # the drawing script is deterministic

    def test_wrong_size_and_name_rejected(self):
        with tempfile.TemporaryDirectory() as d:
            small = Path(d) / "icon-only.png"
            shutil.copy(HERE / "fixtures" / "make_icon.py", Path(d) / "m.py")
            small.write_bytes(b"\x89PNG\r\n\x1a\n" + struct.pack(">I", 13) + b"IHDR" + struct.pack(">II", 512, 512) + b"\0" * 5)
            with self.assertRaises(common.MediaError):
                icons.check_source(small)
            other = Path(d) / "logo.png"
            other.write_bytes(small.read_bytes())
            with self.assertRaises(common.MediaError):
                icons.check_source(other)

    def test_bad_platform_rejected(self):
        cfg = common.load_config(FIXTURES / "media.toml")
        cfg["icons"]["platforms"] = ["windows"]
        with self.assertRaises(common.MediaError):
            icons.build_commands(cfg)

    def run_with_generator(self, body: str, rewrite: bool = False) -> int:
        """icons.main on a project with android/, with a stand-in for npx: `body` runs in place of the generator."""
        tmp, cfgp = copy_fixture()
        with tmp:
            root = cfgp.parent
            (root / "android/res").mkdir(parents=True)
            if rewrite:
                (root / "android/res/icon.png").write_bytes(b"icon")
            fake = Path(tmp.name) / "bin/npx"
            fake.parent.mkdir()
            # like the real one: joins --assetPath to the project root, and exits 0 when it finds nothing
            fake.write_text(f"#!{sys.executable}\nimport os, sys\n"
                            "path = os.getcwd() + '/' + sys.argv[sys.argv.index('--assetPath') + 1]\n"
                            "if not os.path.isdir(path): print('Asset directory not found'); sys.exit(0)\n" + body)
            fake.chmod(0o755)
            with mock.patch.dict(os.environ, {"PATH": f"{fake.parent}{os.pathsep}{os.environ['PATH']}"}):
                return icons.main(["--config", str(cfgp)])

    def test_asset_path_is_relative_to_the_project(self):
        cfg = common.load_config(FIXTURES / "media.toml")
        _script, gen, _cwd, _source = icons.build_commands(cfg)
        self.assertEqual(gen[gen.index("--assetPath") + 1], "out/assets")
        self.assertEqual(self.run_with_generator("open('android/res/icon.png', 'wb').write(b'icon')\n"), 0)

    def test_same_icons_written_again_pass(self):
        self.assertEqual(self.run_with_generator("open('android/res/icon.png', 'wb').write(b'icon')\n", rewrite=True), 0)

    def test_nothing_generated_fails(self):
        self.assertEqual(self.run_with_generator("print('No platforms found, exiting')\n", rewrite=True), 2)

    def test_absolute_asset_path_would_fail(self):
        # The bug of v0.6.0: the generator does not find an absolute path. The exit code must say so.
        with mock.patch.object(icons.os.path, "relpath", side_effect=lambda p, start=None: str(p)):
            with mock.patch.object(icons, "snapshot", return_value={p: set() for p in icons.PLATFORMS}):
                self.assertEqual(self.run_with_generator("open('android/res/icon.png', 'wb').write(b'icon')\n"), 2)


class Motion(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.first, cls.files = cls.record()

    @classmethod
    def record(cls, **clip):
        """Run the fixture clip with some settings changed; return (results, files left in the clips folder)."""
        tmp, cfgp = copy_fixture()
        with tmp:
            cfg = common.load_config(cfgp)
            cfg["clips"][0].update(clip)
            results = motion.run(cfg)
            return results, {f.name: (f.read_bytes(), cls.probe(f)) for f in results[0]["files"]}

    @staticmethod
    def probe(f: Path) -> dict:
        out = subprocess.run(
            ["ffprobe", "-v", "error", "-count_frames", "-show_streams", "-show_format", "-of", "json", str(f)],
            capture_output=True, text=True, check=True,
        ).stdout
        data = json.loads(out)
        return {**data["streams"][0], "duration": float(data["format"]["duration"]), "streams": len(data["streams"])}

    def fails(self, text: str, **clip):
        tmp, cfgp = copy_fixture()
        with tmp:
            cfg = common.load_config(cfgp)
            cfg["sizes"]["small"] = {"width": 80, "height": 60}
            cfg["sizes"]["odd"] = {"width": 160, "height": 120, "scale": 1.0063}  # 161 px wide
            cfg["clips"][0].update(clip)
            with self.assertRaisesRegex(common.MediaError, text):
                motion.run(cfg)
            self.assertFalse((cfgp.parent / "out/clips").exists())  # a failed clip leaves no file

    def test_two_runs_are_equal(self):
        first, files = self.first, self.files
        second, again = self.record()
        self.assertEqual(first[0]["hashes"], second[0]["hashes"])
        self.assertEqual(len(set(first[0]["hashes"])), 15)  # 0.5 s at 30 fps, and every frame moves
        for name in ("dot.mp4", "dot.webm"):
            self.assertEqual(files[name][0], again[name][0], name)

    def test_formats(self):
        for name, codec in (("dot.mp4", "h264"), ("dot.webm", "vp9")):
            data, info = self.files[name]
            self.assertEqual((info["codec_name"], info["pix_fmt"], info["width"], info["height"]), (codec, "yuv420p", 320, 240))
            self.assertEqual((info["r_frame_rate"], info["nb_read_frames"], info["streams"]), ("30/1", "15", 1))
            self.assertAlmostEqual(info["duration"], 0.5, places=2)
        mp4 = self.files["dot.mp4"][0]
        self.assertLess(mp4.index(b"moov"), mp4.index(b"mdat"))  # faststart

    def test_start_moves_the_clip(self):
        b, _ = self.record(start=0.1)
        self.assertEqual(self.first[0]["hashes"][3:], b[0]["hashes"][:-3])

    def test_over_budget(self):
        self.fails("over the budget of 100 bytes: dot.mp4 is", max_bytes=100)

    def test_no_capture(self):
        self.fails("no window.__capture", route="/index.html")

    def test_seek_that_is_not_a_function_of_t(self):
        for fault in ("clock", "date", "order", "random"):
            with self.subTest(fault):
                self.fails("changed when it was drawn again", route=f"/motion.html?fault={fault}")

    def test_limits(self):
        self.fails("past the app's duration", start=9.8)
        self.fails("over the size", size="small")
        self.fails("needs even numbers", size="odd")
        self.fails("whole number of frames", seconds=0.51)
        self.fails("needs `max_bytes`", max_bytes=None)

    def test_command_exit_codes(self):
        tmp, cfgp = copy_fixture()
        with tmp:
            self.assertEqual(motion.main(["--config", str(cfgp)]), 0)
            self.assertIn("out/clips/dot.mp4", hashes.collect(common.load_config(cfgp)))
            self.assertEqual(motion.main(["--config", str(cfgp), "--only", "zzz"]), 2)

    def test_flag_is_added_to_the_route(self):
        self.assertEqual(motion.capture_url("http://h", "/"), "http://h/?capture=1")
        self.assertEqual(motion.capture_url("http://h", "/a?b=c#/x"), "http://h/a?b=c&capture=1#/x")


if __name__ == "__main__":
    unittest.main()
