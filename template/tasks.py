#!/usr/bin/env python3
"""What `copier update` does after the files, and two commands for later. Python 3.11+, standard library.

    tasks.py after --adopt=<bool> --kind=<kind>    run by copier.yml when an update ends, never by a copy
    tasks.py look <name>                           in an app or a site: the look again, or another one
    tasks.py nightly                               in a product: adds the nightly full run

`copier copy` runs no script: the first files are all in template/files/ (template/carry.py puts there what has its source
elsewhere in the toolkit). An update takes the release path, the nightly run and the picture workflow from their source here.
"""
import datetime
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


def look_files(name, body, read, there):
    """{file of look/: bytes}: one look of ui/fronts/ for a page. Its CSS was written for a shadow root (`:host`): here the root is <html>.

    `body`: {file of ui/fronts/<name>/: bytes}. `read(name)`: the text of a file of the toolkit, `there`: the names of its files: what the base draws in this look has the one markup of the library."""
    import json
    sys.path.insert(0, str(TOOLKIT / "ui"))
    import take
    css = "".join(body[n].decode().replace("\r\n", "\n") for n in ("design/tokens.css", "components.css", "plain.css", "desk.css") if n in body)
    css = re.sub(r":host\(((?:[^()]|\([^()]*\))*)\)", r":root\1", css).replace(":host", ":root")
    drawn = {p: read(f"{take.PATH}/parts/{p}.html").strip() + "\n" for p in take.drawn_in(name, there, read) if "theme.css" in body and f"markup/{p}.html" not in body}
    if drawn:
        css += "\n/* The base: parts with one markup for all looks, as in markup/. It draws no element that has a class, for those are of the look above: put a class of yours on a box round a part. */\n" + take.base_of(f"ui/fronts/{name}", take.drawn_in(name, there, read), read, apart=take.BARE)
    roles = json.loads(body["roles.json"])
    text = next(f for f in re.findall(r"[;{]\s*font:\s*([^;}]+)", css) if f.strip() != "inherit")      # the type of its ground
    css += (f"\n/* The page itself, from roles.json. */\nbody {{ margin: 0; background: var(--{GROUND.get(name, roles['ground'])}); color: var(--{roles['text']}); font: {text.strip()}; }}\n"
            f"canvas {{ color: var(--{roles['accent']}); }}\n")
    # front.js and what it imports: a look that draws with a script (rstr). The app starts it
    return {"look.css": css.encode(), **{f"markup/{p}.html": html.encode() for p, html in drawn.items()}, **{n: b for n, b in body.items() if n.startswith(("markup/", "fonts/", "LICENSE")) or re.fullmatch(r"[\w-]+\.js", n)}}


def take_look(repo, name):
    """look/ in a product, from the commit of this toolkit, with its lock."""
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
    lib = take.git(TOOLKIT, "ls-tree", "-r", "--name-only", "HEAD", "--", take.PATH + "/").decode().splitlines()
    files = look_files(name, body, lambda n: take.git(TOOLKIT, "show", f"HEAD:{n}").decode().replace("\r\n", "\n"), lib)
    if into.exists():
        for old in take.locked(into)["files"]:                    # another look: the files of the last one go
            (into / old).unlink()
    for n, b in files.items():
        (into / n).parent.mkdir(parents=True, exist_ok=True)
        (into / n).write_bytes(b)
    commit = take.git(TOOLKIT, "rev-parse", "HEAD").decode().strip()
    lock = {"repo": take.REPO, "path": front, "commit": commit, "files": {n: take.sha(b) for n, b in sorted(files.items())}}
    (into / "lock.json").write_bytes((json.dumps(lock, indent=2) + "\n").encode())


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


def after(repo, adopt, kind="page"):
    """Runs when the update has put the product's own lines back: only then is package.json whole."""
    release(repo)
    if not adopt and kind != "engine":
        flows(repo)
    changed = subprocess.run(["git", "status", "--porcelain", "-uall"], cwd=repo, capture_output=True, text=True).stdout
    if any(l[3:].strip('"') != ".copier-answers.yml" for l in changed.splitlines()):
        note(repo)                # also in an old repo: its gate asks for the line. A new commit alone is no news
    guard = TOOLKIT / "guard" / "install.py"
    if subprocess.run([sys.executable, str(guard), str(repo), "--check"]).returncode:
        print(f"template: the guard is behind. It is not changed by an update (deny rules): with Pedro's yes, run\n"
              f"    git clone https://github.com/apcanario/toolkit /tmp/toolkit && python3 /tmp/toolkit/guard/install.py {repo}")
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
    repo = pathlib.Path.cwd()
    if operation == "after":
        return after(repo, options.get("adopt") == "True", options.get("kind", "page"))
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
    sys.exit(f"template: no command {operation}")


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
