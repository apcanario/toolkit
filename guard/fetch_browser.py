#!/usr/bin/env python3
"""python3 guard/fetch_browser.py <browser>: the Ubuntu packages of a browser of Playwright, downloaded with a time limit and
more than one try, before `npx playwright install --with-deps <browser>`. For the toolkit's own CI; a product has it in its guard."""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent / "files" / "scripts" / "guard"))
import guard  # noqa: E402

if __name__ == "__main__":
    guard.fetch_packages(".", "npx", "playwright", browser=sys.argv[1])
