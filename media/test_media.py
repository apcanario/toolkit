"""Tests for the media kit (step F1). Run: python3 -m unittest discover -s media -p 'test_*.py'

They drive the fixture app in media/fixtures with a real Chromium. A missing
browser is a failure, not a skip.
"""
import json
import shutil
import struct
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import card  # noqa: E402
import common  # noqa: E402
import hashes  # noqa: E402
import icons  # noqa: E402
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


if __name__ == "__main__":
    unittest.main()
