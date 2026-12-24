#!/usr/bin/env python3
"""What `copier copy` and `copier update` do after the files. Python 3.11+, standard library. Run by copier.yml.

The guard, the gate tool, the release path, the nightly run and the picture workflow are not in template/files: each has one source in
the toolkit, and is taken from there here.
"""
import datetime
import os
import pathlib
import re
import shutil
import subprocess
import sys

TOOLKIT = pathlib.Path(__file__).resolve().parent.parent
FLOWS = {"full-nightly.yml": TOOLKIT / "workflows" / "full-nightly.yml",
         "design-baselines.yml": TOOLKIT / "design" / "design-baselines.yml"}
LATER = ("full-nightly.yml",)  # slice 01 adds it: `python3 node_modules/toolkit/template/tasks.py nightly`


def run(*args):
    print("template: " + " ".join(map(str, args)), flush=True)
    exe = shutil.which(str(args[0]))
    if not exe:
        sys.exit(f"template: {args[0]} is not installed")
    subprocess.run([exe, *map(str, args[1:])], check=True)


def toolkit_ref(repo):
    """The full commit of the toolkit for the nightly run: the one that package.json pins, else the one of this toolkit.

    Not "v" + the version: nobody makes that tag before the release, and a run with a tag that is not there is red."""
    import json
    try:
        data = json.loads((repo / "package.json").read_text(encoding="utf-8"))
        pin = {**data.get("dependencies", {}), **data.get("devDependencies", {})}.get("toolkit", "")
    except (OSError, ValueError):
        pin = ""
    pinned = pin.rsplit("#", 1)[1] if "#" in pin else ""
    if pinned:                                         # npm installed it, so it is there
        return pinned
    git = ["git", "-C", str(TOOLKIT), "rev-parse", "--show-toplevel", "HEAD"]      # in node_modules the top is the product
    got = subprocess.run(git, capture_output=True, text=True).stdout.splitlines()
    if len(got) == 2 and pathlib.Path(got[0]).resolve() == TOOLKIT:
        return got[1]
    sys.exit("template: the commit of the toolkit is not known. Run this from a git clone of the toolkit")


def flows(repo, add=(), only=FLOWS):
    """The nightly run checks the toolkit out at one commit."""
    ref = toolkit_ref(repo)
    (repo / ".github" / "workflows").mkdir(parents=True, exist_ok=True)
    for name, src in FLOWS.items():
        if name not in only or name in LATER and name not in add and not (repo / ".github" / "workflows" / name).is_file():
            continue
        text = src.read_text(encoding="utf-8").replace("TOOLKIT_REF: v0.3.0", f"TOOLKIT_REF: {ref}")
        (repo / ".github" / "workflows" / name).write_text(text, encoding="utf-8", newline="\n")


def release(repo):
    """The release path: one source in toolkit release/. Written again on each update: a product does not edit it."""
    sys.path.insert(0, str(TOOLKIT / "release"))
    from release import FILES, settings
    if not settings(repo)["enabled"]:
        return
    for name, src in FILES.items():
        (repo / name).parent.mkdir(parents=True, exist_ok=True)
        (repo / name).write_bytes((TOOLKIT / "release" / src).read_bytes().replace(b"\r\n", b"\n"))


# The ground of a page, where the role `ground` is not the colour that the words stand on: in esc it is a pool of light on the gradient of --b1.
GROUND = {"esc": "b1"}


def copies(repo, engines, look):
    """An app takes lib/, engines/ and look/ from the commit of this toolkit, each with its lock."""
    sys.path.insert(0, str(TOOLKIT / "ui"))
    import take
    parts = sorted(p.stem for p in (TOOLKIT / "ui" / "lib").glob("*.js") if p.stem != "core")
    take.take(parts, repo / "lib")
    if engines:
        take.take(engines, repo / "engines", engines=True)
    if look != "none":
        take_look(repo, look)


def take_look(repo, name):
    """look/: one look of ui/fronts/ for a page. Its CSS was written for a shadow root (`:host`): here the root is <html>."""
    import json
    sys.path.insert(0, str(TOOLKIT / "ui"))
    import take
    front, into = f"ui/fronts/{name}", repo / "look"
    there = take.git(TOOLKIT, "ls-tree", "-r", "--name-only", "HEAD", "--", front + "/").decode().splitlines()
    if not there:
        sys.exit(f"template: no look {name} in ui/fronts/")
    if into.exists() and (bad := take.check(into)):
        sys.exit("template: look/ was changed by hand, nothing was written: " + "; ".join(bad))
    body = {p[len(front) + 1:]: take.git(TOOLKIT, "show", f"HEAD:{p}") for p in there}
    css = "".join(body[n].decode().replace("\r\n", "\n") for n in ("design/tokens.css", "components.css"))
    css = re.sub(r":host\(((?:[^()]|\([^()]*\))*)\)", r":root\1", css).replace(":host", ":root")
    roles = json.loads(body["roles.json"])
    text = next(f for f in re.findall(r"[;{]\s*font:\s*([^;}]+)", css) if f.strip() != "inherit")      # the type of its ground
    css += (f"\n/* The page itself, from roles.json. */\nbody {{ margin: 0; background: var(--{GROUND.get(name, roles['ground'])}); color: var(--{roles['text']}); font: {text.strip()}; }}\n"
            f"canvas {{ color: var(--{roles['accent']}); }}\n")
    # front.js and what it imports: a look that draws with a script (rstr). The app starts it
    files = {"look.css": css.encode(), **{n: b for n, b in body.items() if n.startswith(("markup/", "fonts/", "LICENSE")) or re.fullmatch(r"[\w-]+\.js", n)}}
    if into.exists():
        for old in take.locked(into)["files"]:                    # another look: the files of the last one go
            (into / old).unlink()
    for n, b in files.items():
        (into / n).parent.mkdir(parents=True, exist_ok=True)
        (into / n).write_bytes(b)
    commit = take.git(TOOLKIT, "rev-parse", "HEAD").decode().strip()
    lock = {"repo": take.REPO, "path": front, "commit": commit, "files": {n: take.sha(b) for n, b in sorted(files.items())}}
    (into / "lock.json").write_bytes((json.dumps(lock, indent=2) + "\n").encode())


def first_page(repo, look):
    """Day one of an app: each part of index.html stands in the drawing of the look, and the board names the folders of an app."""
    sys.path.insert(0, str(TOOLKIT / "ui" / "gallery"))
    from board_still import dress
    page = repo / "index.html"

    def cell(m):
        bare, drawn = (re.sub(r"\s*\n\s*", "", s) for s in (m[2], (repo / "look" / "markup" / f"{m[1]}.html").read_text(encoding="utf-8")))
        return f'    <div class="cell">{dress(bare, drawn)}</div>\n'
    if look != "none":
        text = re.sub(r"(?s) *<!--dress:([\w-]+)-->\n(.*?) *<!--/dress-->\n", cell, page.read_text(encoding="utf-8"))
        page.write_text(text, encoding="utf-8", newline="\n")
        if (repo / "look" / "front.js").exists():
            main = repo / "src" / "main.ts"
            main.write_text(main.read_text(encoding="utf-8").rstrip("\n") + "\n\n// This look draws with a script, and by chance: data-seed=\"0C4F-2A19\" on <html> holds one throw.\nimport { start } from '../look/front.js';\nstart(document);\n", encoding="utf-8", newline="\n")
    for name, old, new in (("03-design.md", "www/tokens.css", "src/"), ("04-slice-1.md", "www/, tests/", "src/, index.html, tests/")):
        item = repo / "backlog" / name
        item.write_text(item.read_text(encoding="utf-8").replace(old, new), encoding="utf-8", newline="\n")


def first_site(repo, look):
    """Day one of a site: the part of ui/lib/ that it has, its look, or else the two fonts of its plain style."""
    import json
    sys.path.insert(0, str(TOOLKIT / "ui"))
    import take
    take.take(["disclosure"], repo / "lib")
    if look == "none":
        fonts = TOOLKIT / "ui" / "fronts" / "academy" / "fonts"
        (repo / "src" / "fonts").mkdir(exist_ok=True)
        for name in ("dm-sans-latin-400-normal.woff2", "dm-sans-latin-600-normal.woff2", "OFL-DMSans.txt"):
            shutil.copyfile(fonts / name, repo / "src" / "fonts" / name)
    else:
        take_look(repo, look)
        roles = json.loads((TOOLKIT / "ui" / "fronts" / look / "roles.json").read_text(encoding="utf-8"))
        names = {"ground": GROUND.get(look, roles["ground"]), "text": roles["text"], "quiet": roles["text"], "accent": roles["accent"], "line": roles["line"]}
        own = "".join(f"  --{mine}: var(--{its});\n" for mine, its in names.items() if mine != its)
        (repo / "src" / "tokens.css").write_text(
            f"/* The names that site.css uses, from look/look.css (the look `{look}`: colours, ground, type, light and dark). Yours. */\n:root {{\n{own}}}\n"
            "/* A look has the size of its app: a page to read is larger. */\nbody { font-size: 1.0625rem; line-height: 1.6; }\n",
            encoding="utf-8", newline="\n")
    words(repo, SITE_WORDS)


SITE_WORDS = {"03-design.md": [("www/tokens.css", "src/")], "04-slice-1.md": [("www/, tests/", "modules/, src/, tests/"), ("path through the app", "path through the site")]}
ENGINE_WORDS = {"04-slice-1.md": [
    ("blocked_by: [03-design]", "blocked_by: [02-plan]"),
    ("a person can do the first thing of the plan on the phone, and", "the command makes the first real file of the plan, and"),
    ("path through the app", "path through the engine"),
    (" It also adds the nightly full run: `python3 node_modules/toolkit/template/tasks.py nightly` (a change in `.github/` needs the label `guard-change` on the pull request).", "")]}


def words(repo, changes):
    """The first items of the board, in the words of this kind."""
    for name, pairs in changes.items():
        item = repo / "backlog" / name
        text = item.read_text(encoding="utf-8")
        for old, new in pairs:
            text = text.replace(old, new)
        item.write_text(text, encoding="utf-8", newline="\n")


def first_engine(repo, package):
    """Day one of an engine: the file that its example makes, and the folder names on the board."""
    import keyword
    if package in sys.stdlib_module_names or keyword.iskeyword(package) or package in ("tests", "examples", "scripts", "docs", "backlog", "marketing", "portfolio"):
        sys.exit(f"template: an engine cannot have the name {package}: Python or this repo uses it. Delete the folder and take another name")
    run(sys.executable, "-m", package, "examples/first.toml", "--out", "examples/first.svg")
    text = (repo / "backlog" / "04-slice-1.md").read_text(encoding="utf-8")
    (repo / "backlog" / "04-slice-1.md").write_text(text.replace("www/, tests/", f"{package}/, tests/"), encoding="utf-8", newline="\n")
    words(repo, ENGINE_WORDS)


def changelog(repo):
    """`paths.changelog` of the profile, else docs/CHANGELOG.md."""
    try:
        import tomllib
        paths = tomllib.loads((repo / ".agent" / "profile.toml").read_text(encoding="utf-8")).get("paths", {})
    except (OSError, ValueError):
        paths = {}
    return repo / (paths.get("changelog") or "docs/CHANGELOG.md")


def note(repo):
    """The gate asks for a changelog line when source changed: an update writes its own, under [Unreleased].

    A changelog with no [Unreleased] (an old repo: dated entries, newest first) gets a dated entry before its first one."""
    path = changelog(repo)
    if not path.is_file():
        return
    ref = next((l.split(":", 1)[1].strip().strip("'\"") for l in (repo / ".copier-answers.yml").read_text(encoding="utf-8").splitlines()
                if l.startswith("_commit:")), "a new version")
    text, line = path.read_text(encoding="utf-8"), f"- Project template updated to {ref}.\n"
    if line not in text:
        head = "## [Unreleased]\n"
        first = re.search(r"(?m)^## ", text)
        if head in text:                              # last in its section: a heading before the repo's own lines would take them
            start = text.index(head) + len(head)
            nxt = re.search(r"(?m)^(## |\|)", text[start:])            # the next version, or a table of old rows
            end = start + nxt.start() if nxt else len(text)
            mine = text[start:end].strip("\n")
            mine = f"{mine}\n{line}" if re.search(r"(?m)^- .*\Z", mine) else f"{mine}\n\n{line}" if mine else line
            rest = text[end:]
            text = f"{text[:start]}\n{mine}" + (f"\n{rest}" if rest else "")
        elif first:
            entry = f"## {datetime.date.today().isoformat()} · project template updated\n\n{line}\n"
            text = text[:first.start()] + entry + text[first.start():]
        else:
            text = f"{text.rstrip()}\n\n{head}\n{line}"
        path.write_text(text, encoding="utf-8", newline="\n")


def after(repo, adopt):
    """Runs when the update has put the product's own lines back: only then is package.json whole."""
    changed = subprocess.run(["git", "status", "--porcelain", "-uall"], cwd=repo, capture_output=True, text=True).stdout
    if any(l[3:].strip('"') != ".copier-answers.yml" for l in changed.splitlines()):
        note(repo)                # also in an old repo: its gate asks for the line. A new commit alone is no news
    names = subprocess.run(["git", "grep", "-lE", "^(<<<<<<< before updating|>>>>>>> after updating)$"],
                           cwd=repo, capture_output=True, text=True).stdout.split()
    if names:
        print("template: CONFLICT. Resolve the marks in: " + ", ".join(names) + "\n"
              "    then run: npm install --package-lock-only")
    elif not adopt and (repo / "package.json").is_file():
        run("npm", "install", "--package-lock-only", "--no-fund", "--no-audit")
    return 0


def main(argv):
    operation, options = argv[0], dict(a.lstrip("-").split("=", 1) for a in argv[1:] if "=" in a)
    adopt, android, kind = options.get("adopt") == "True", options.get("android") == "True", options.get("kind", "page")
    repo = pathlib.Path.cwd()
    if operation == "after":
        return after(repo, adopt)
    if operation == "look":                     # in the folder of an app: the same look at the commit of this clone, or another one
        take_look(repo, argv[1])
        return 0
    if operation == "nightly":
        flows(repo, add=LATER, only=LATER)      # an old repo has no picture workflow, and does not get one here
        profile = repo / ".agent" / "profile.toml"      # the reason for "no nightly run" goes with it
        if profile.is_file():
            text = profile.read_text(encoding="utf-8")
            new = re.sub(r'(?m)^nightly = "slice 01 adds the nightly run"\n', "", text)
            new = re.sub(r"(?m)^# What drift/ may not call a difference\..*\n\[on_purpose\]\n\n", "", new)
            if new != text:
                profile.write_text(new, encoding="utf-8", newline="\n")
        return 0
    # `update` renders the old and the new template into temporary folders first: nothing is run there.
    if operation == "update" and not (repo / ".git").exists():
        return 0
    if not (repo / ".git").exists():
        run("git", "init", "-q", "-b", "main")
    guard = TOOLKIT / "guard" / "install.py"
    if operation == "copy":
        if not os.environ.get("ADOPT_NO_GUARD"):      # adopt.py --no-guard
            run(sys.executable, guard, repo)
        release(repo)
        if adopt:
            return 0
        if kind != "engine":
            flows(repo)
        if kind == "app":
            copies(repo, [e for e in options["engines"].split(",") if e], options["look"])
            first_page(repo, options["look"])
        if kind == "site":
            first_site(repo, options["look"])
        if kind == "engine":
            first_engine(repo, options["package"])
        run(sys.executable, ".agent/board.py", "view")
        if kind != "engine":
            run("npm", "install", "--no-fund", "--no-audit")
        if android:
            run("npx", "cap", "add", "android")
    else:
        release(repo)
        if not adopt and kind != "engine":
            flows(repo)
    if operation == "update" and subprocess.run([sys.executable, str(guard), str(repo), "--check"]).returncode:
        print(f"template: the guard is behind. It is not changed by an update (deny rules): with Pedro's yes, run\n"
              f"    git clone https://github.com/apcanario/toolkit /tmp/toolkit && python3 /tmp/toolkit/guard/install.py {repo}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
