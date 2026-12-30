#!/usr/bin/env python3
"""The address of the form of a release, filled in: python3 docs/plans/ds-5/form.py 0.7.0 > docs/plans/ds-5/release-0.7.0-form.txt

It stops when a sentence of the text is not in the changelog of the library, or when the address is too long for GitHub (some 8,000 characters). A sentence that is only a part of one there is named on stderr: a person reads if it still says the same."""
import re
import sys
from pathlib import Path
from urllib.parse import urlencode, quote

HERE, version = Path(__file__).resolve().parent, sys.argv[1]
text = (HERE / f"release-{version}.md").read_text("utf-8").split("\n---\n\n", 1)[1].strip() + "\n"
log = (HERE.parents[2] / "ui/product/CHANGELOG.md").read_text("utf-8").split(f"\n## [{version}]", 1)[1].split("\n## [", 1)[0]
plain = lambda t: re.sub(r"\s+", " ", t.replace("**", ""))
lines = [plain(line.lstrip("- ")) for line in text.split("### Known limits")[0].splitlines() if line and not line.startswith("#")]
if lost := [s for line in lines for s in re.split(r"(?<=[.:]) (?=\S)", line) if s.rstrip(".") not in plain(log)]:
    sys.exit("not in the changelog:\n" + "\n".join(lost))
for s in (s for line in lines for s in re.split(r"(?<=[.:]) (?=\S)", line) if s not in plain(log)):
    print(f"a part of a sentence: {s}", file=sys.stderr)
address = "https://github.com/apcanario/armory/releases/new?" + urlencode({"tag": f"ui-v{version}", "target": "main", "title": f"armory {version}", "body": text}, quote_via=quote, safe="")
if len(address) > 7500:
    sys.exit(f"the address has {len(address)} characters")
print(address)
