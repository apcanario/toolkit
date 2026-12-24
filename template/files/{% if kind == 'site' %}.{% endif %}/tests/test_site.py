"""The site installs, and the files from the toolkit are looked at. Yours: add your own tests of the content here."""
import json
import pathlib
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent


class Site(unittest.TestCase):
    def test_the_manifest_can_be_installed(self):
        m = json.loads((ROOT / "public/manifest.webmanifest").read_text(encoding="utf-8"))
        for key in ("name", "short_name", "start_url", "display", "theme_color", "background_color"):
            self.assertTrue(m.get(key), key)
        self.assertLessEqual({"192x192", "512x512"}, {i["sizes"] for i in m["icons"]})
        for icon in m["icons"]:
            self.assertTrue((ROOT / "public" / icon["src"]).is_file(), icon["src"])

    def test_npm_test_names_each_folder_that_came_from_the_toolkit(self):
        words = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["scripts"]["test"].split()
        for folder in ("lib", "look"):
            if (ROOT / folder).exists():
                self.assertIn(folder, words[words.index("tools/taken.mjs"):])


if __name__ == "__main__":
    unittest.main()
