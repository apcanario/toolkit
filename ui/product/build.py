#!/usr/bin/env python3
"""The library as a folder for a stranger: the parts, the looks, the starter, the documentation, the licence and the public texts, and none of the other tools of this repo.

    python3 ui/product/build.py <folder>                  from HEAD (or --at COMMIT). What is not committed does not come
    python3 ui/product/build.py <folder> --name <name>    with another name than the one of name.json, to look at it

The same commit gives the same bytes. The folder is a new one, or a clone of the public repo with nothing in it that is not committed: its .git and .github stay, and all else in it is written again.
The name of the library is in name.json and nowhere else; the number of the version is in VERSION. How a version is made: docs/plans/ds-5/README.md. Python 3.11 and Git, no Node.
"""
from __future__ import annotations

import argparse
import hashlib
import importlib.util
import io
import json
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import tomllib
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SOURCE = "apcanario/toolkit"
TEXTS = (  # ACCESS.md is made below
    "README.md", "CHANGELOG.md", "BACKLOG.md", "VERSIONS.md", "CONTRIBUTING.md", "SUPPORT.md", "NOTICE.md")
STAYS = (".git", ".github")                      # of the public repo: not written here
# what a stranger needs. Tests, the plans and the tools of the repo stay here
WANTED = re.compile(r"""LICENSE
    |ui/(take\.py|theme_check\.py|(touched|each)\.mjs|each/.+|example/.+|lib/(?!README).+|concepts/.+|fronts/[^/]+/((components|extra|plain|reader|desk|theme|values|forced)\.css|(front|random|letters|draw)(\.d\.ts|\.js)|app\.toml|roles\.json|LICENSE.*|design/tokens\.(css|json)|(markup|instruments|fonts)/.+)|docs/data/[\w-]+\.json|front-check[\w-]*\.(mjs|js|py|md)|front-known\.json|gallery/(board[\w-]*\.(js|json|py|html|css|template)|(frame|page)\.css|front_tokens\.py))
    |engines/(?P<engine>[^/]+)/(?P=engine)(-native)?\.(js|json)
    |tokens/(build\.mjs|check\.mjs|(showcase|contrast|extract)\.py)""", re.X)
# what take.py brings of the look of an app. In the source these looks are not in the list of a version (ui/files.py)
OF_APPS = re.compile(r"ui/fronts/[^/]+/((components|extra|plain|reader|desk|theme|values|forced)\.css|(front|random|letters|draw)(\.d\.ts|\.js)|design/tokens\.css|LICENSE.*|(markup|instruments|fonts)/.+)")
ALL_LOOKS = (
    ("ui/docs/build.py", "The theme of an app is an example.", "The theme of an app is yours to take too."),
    ("ui/docs/build.py", "sorted(k.name for k in lib.board.looks.values() if k.invented)", "sorted(k.name for k in lib.board.looks.values())"),
    ("ui/docs/live.js", "The theme of an app, an example", "The theme of an app, yours to take"),
)
TEXT = {".css", ".html", ".js", ".json", ".md", ".mjs", ".py", ".svg", ".template", ".toml", ".ts", ".txt", ".webmanifest", ".xml", ""}
PICTURES = {f"docs/{n}" for n in ("link.png", "favicon.ico", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png")}  # what a browser, a phone and a link show of the site
# what must be in no file that goes out: (what it is, how it looks)
NEVER = (("an address of a mail", re.compile(r"(?<=[\w+-])@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b")), ("the id of a session", re.compile(r"\bsession_\w{8,}|claude\.ai/code")),
         ("a key", re.compile(r"\b(?:gh[pousr]_\w{20,}|github_pat_\w{20,}|sk-[\w-]{20,}|AKIA[0-9A-Z]{16}|npm_\w{30,}|xox[a-z]-[\w-]{10,}|AIza[\w-]{30,}|eyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]+)\b|-----BEGIN [A-Z ]*PRIVATE KEY")), ("a folder of a machine", re.compile(r"(?<![\w.])/(?:home|Users|root)/\w+|\b[A-Z]:\\+Users\\+\w+")), ("a repo that is not public", re.compile(r"personal-assistant-vault")))


def stop(why: str):
    raise SystemExit(f"build.py: {why}")


def git(*args: str) -> bytes:
    got = subprocess.run(["git", "-C", str(ROOT), *args], capture_output=True)
    if got.returncode:
        stop(f"git {' '.join(args)}: {got.stderr.decode().strip()}")
    return got.stdout


def once(text: str, old: str, new: str, where: str) -> str:
    if text.count(old) != 1:
        stop(f"{where} has {text.count(old)} times {old!r}, and one time is what this build knows")
    return text.replace(old, new)


def module(path: Path, name: str):
    """A script of the commit that is built, not the one beside this file."""
    spec = importlib.util.spec_from_file_location(name, path)
    made = sys.modules[name] = importlib.util.module_from_spec(spec)
    path_before, sys.dont_write_bytecode = list(sys.path), True
    beside = {n: sys.modules.pop(n, None) for n in ("take", "blocks")}          # what these scripts import by its name: theirs, and not one that is loaded already
    try:
        spec.loader.exec_module(made)
    finally:
        sys.path[:] = path_before
        for n, was in beside.items():
            sys.modules.pop(n, None)
            if was:
                sys.modules[n] = was
    return made


# ---- The words: the name, the number and the counts in the public texts; and the addresses in the documentation.

def facts(src: Path, name: str, repo: str, version: str) -> dict[str, str]:
    code = lambda names: ", ".join(f"`{n}`" for n in names)
    looks = json.loads((src / "ui/gallery/board.json").read_text("utf-8"))
    looks = [*looks["concepts"], *looks["looks"]]
    engines = sorted(p.stem for p in (src / "engines").glob("*/*.json"))
    count = lambda folder: len(list((src / "ui/lib" / folder).glob("*.guide.json")))
    return {"name": name, "repo": repo, "version": version, "tag": f"ui-v{version}", "parts": str(count("parts")), "instruments": str(count("instruments")), "looks": str(len(looks)), "looknames": code(looks), "engines": str(len(engines)), "enginenames": code(engines)}


def own_words(src: Path) -> None:
    """What a look has here that it does not have in the source: a sign and a name of others are drawn anew, and a licence comes whole. One place in the file for each, or the build stops."""
    changes = json.loads((src / "ui/product/looks.json").read_text("utf-8"))
    for change in changes["changes"]:
        for name in change["files"]:
            file = src / name
            text = file.read_text("utf-8")
            for old, new in change["words"]:
                text = once(text, old, new, name)
            file.write_text(text, "utf-8")
    icons = src / "ui/fronts/grv/LICENSE-icons.txt"
    icons.write_text(icons.read_text("utf-8").rstrip() + "\n\n" + (src / "ui/product/Apache-2.0.txt").read_text("utf-8"), "utf-8")
    # the emblem of a style of karate: a ring, a sun and water are in its place
    sheet = src / "ui/fronts/wado/markup/sheet.html"
    text, there = re.subn(r'(<path class="dove" fill-rule="evenodd" d=")[^"]+', lambda m: m[1] + changes["emblem"], sheet.read_text("utf-8"))
    if there != 1:
        stop(f"{sheet.name} of wado has {there} emblems")
    sheet.write_text(text, "utf-8")


def filled(text: str, words: dict[str, str], where: str) -> str:
    return re.sub(r"\{\{(\w+)\}\}", lambda m: words.get(m[1]) or stop(f"{where}: no {m[0]}"), text)


def for_docs(changelog: str, date: str) -> str:
    """The page "Changelog" reads `## <date> — <title>` and one list under it: the groups of Keep a Changelog become the first word of a line."""
    out = []
    for entry in re.split(r"^## ", changelog, flags=re.M)[1:]:
        head, _, body = entry.partition("\n")
        if not (m := re.match(r"\[(\d+\.\d+\.\d+)\] - (\d{4}-\d\d-\d\d)?", head)):
            continue
        lines = [f"- {'' if group == 'Added' else group + ': '}{line}" for group, text in re.findall(r"^### (.+)\n((?:(?!^### ).*\n?)*)", body, flags=re.M) for line in re.findall(r"^- (.+)", text, flags=re.M)]
        out.append(f"## {m[2] or date} — Version {m[1]}{'' if m[2] else ', not published yet'}\n" + "\n".join(lines) + "\n")
    return "# Changelog\n\n" + "\n".join(out)


def readdressed(text: str, file: str, there: set[str], name: str, repo: str, version: str) -> str:
    """The addresses of the source become those of this folder, when the file is in it. They are whole, for docs/ can be served alone. A commit and a file that stays in the source keep their address."""
    if "toolkit" not in text and "Version 0" not in text:
        return text
    up = "../" * (file.count("/") - 1)                          # to docs/

    def link(m):
        path = m[3].rstrip("/")
        if path not in there:
            return m[0]
        if path == "CHANGELOG.md" and file.endswith((".html", ".md")):
            return f"{up}changes{Path(file).suffix}"
        return f"https://github.com/{repo}/{m[1]}/main/{path}"
    text = re.sub(rf"https://github\.com/{SOURCE}/(blob|tree)/(main|[0-9a-f]{{7,40}})/([\w./-]*[\w/-])", link, text)
    text = text.replace(f"https://raw.githubusercontent.com/{SOURCE}/", f"https://raw.githubusercontent.com/{repo}/")
    text = re.sub(rf"(?<!\[{SOURCE}\]\()https://github\.com/{SOURCE}(?!\">{SOURCE}<)(?=/issues|\.git\b|[^\w/.-]|\.?$)", f"https://github.com/{repo}", text, flags=re.M)
    text = text.replace("Version 0, in work.", f"Version {version}.")
    text = re.sub(r"(<|&lt;)toolkit(>|&gt;)", rf"\1{name}\2", text)
    return re.sub(r"(?<![\w/-])((?:\.\./)?)toolkit(?=/ui/| -b|\n|$)", rf"\1{name}", text, flags=re.M)


# ---- The folder.

def export(at: str, into: Path) -> tuple[str, str]:
    """The files of the commit. Gives back its id and its day."""
    commit = git("rev-parse", "--verify", f"{at}^{{commit}}").decode().strip()
    with tarfile.open(fileobj=io.BytesIO(git("-c", "core.autocrlf=false", "-c", "core.eol=lf", "archive", "--format=tar", commit, "ui", "engines", "tokens", "design/md", "LICENSE", "package.json", "package-lock.json"))) as tar:
        tar.extractall(into, filter="data")
    return commit, git("show", "-s", "--format=%cs", commit).decode().strip()


def docs(src: Path, out: Path, words: dict[str, str], commit: str, date: str) -> None:
    """The documentation. In the source the looks of the apps are examples; here each look is there to take. The pages by hand know only the source, so the first note of Install is another one, and the tag is this one on each page."""
    for file, old, new in ALL_LOOKS:
        (src / file).write_text((src / file).read_text("utf-8").replace(old, new), "utf-8")
    told = for_docs(filled((src / "ui/product/CHANGELOG.md").read_text("utf-8"), words, "CHANGELOG.md"), date)
    (src / "ui/CHANGELOG.md").write_text(re.sub(r"\]\((?!\w+:)", f"](https://github.com/{words['repo']}/blob/main/", told), "utf-8")
    install = src / "ui/docs/pages/install.md"
    page = install.read_text("utf-8")
    # what is true of the source only: its check in Node knows the locks of the source, and a clone of the public repo has only what is in a version
    page = re.sub(r" With no Python in your tests, \[taken\.mjs\][^\n]*", "", page).replace(" This is the way for a change that is not in a version yet.", "")
    note = f"> **You have the folder already?** Then you need no tag and no network: `python3 <{words['name']}>/ui/take.py tabs --look minimal --into lib` takes the files of the folder. The commands below take them from the tag `{words['tag']}`{'' if words['date'] else ', which comes when this version is published'}."
    apps = "".join(f"- `{p.parent.name}`: {tomllib.loads(p.read_text('utf-8'))['line']}\n" for p in sorted((src / "ui/fronts").glob("*/app.toml")))
    page = re.sub(r"^(- `tube`: .*\n)(?!- `)", lambda m: f"{m[1]}\nThe theme of a real app each:\n\n{apps}", page, flags=re.M)
    install.write_text(re.sub(r"^> \*\*There is no version yet\.\*\*.*$", lambda _: note, page, flags=re.M), "utf-8")
    for one in install.parent.glob("*.md"):
        one.write_text(one.read_text("utf-8").replace("ui-v0.1.0", words["tag"]), "utf-8")
    site = module(src / "ui/docs/build.py", "product_docs_build")
    if not hasattr(site, "TITLE"):
        stop("ui/docs/build.py has no TITLE: the pages would have another name than the library")
    site.TITLE = words["name"]
    site.write_site(src / "ui", out, commit=commit, taken={"repo": words["repo"], "tag": words["tag"]}, at_root=True)          # with docs/CNAME: without it a new version takes the domain away
    (out / ".nojekyll").write_text("", "utf-8")          # GitHub Pages gives the files as they are, and does not run Jekyll over them


def access(data: dict) -> str:
    """ui/docs/data/access.json as a page: the parts with what a test holds."""
    mark, keys = {"held": "yes", "none": "**no**"}, list(data["columns"])
    say = lambda cell: mark.get(cell["state"], cell["state"])
    head = f"# What was tested\n\n\"yes\": a test holds it, in all looks. \"no\": no test holds it, or nobody looked. \"partly\": a test holds some of it, or in some looks. \"not needed\": the part has nothing of this kind. The tests are in `ui/tests/` and `ui/` of [the source](https://github.com/{SOURCE}/tree/main/ui), and the name of each one is in `ui/docs/data/access.json`.\n\n"
    head += "\n".join(f"- **{k}**: {data['columns'][k]}" for k in keys) + "\n\nNot tested in any part: " + ", ".join(data["not_seen"]) + ".\n\n"
    return head + "| Part | " + " | ".join(keys) + " |\n|---" + "|---" * len(keys) + "|\n" + "".join(f"| {p['part']} | " + " | ".join(say(p["cells"][k]) for k in keys) + " |\n" for p in data["parts"])


def package(src: Path, version: str) -> dict[str, str]:
    """What the check of a look needs from npm: Playwright alone, at the version and with the hashes of the source."""
    lock = json.loads((src / "package-lock.json").read_text("utf-8"))["packages"]
    tool, need, wait = "@playwright/test", {}, ["@playwright/test"]
    while wait:
        key = f"node_modules/{wait.pop()}"
        if key in lock and key not in need:
            need[key] = lock[key] | {"dev": True}
            wait += [*lock[key].get("dependencies", {}), *lock[key].get("optionalDependencies", {})]
    dev = {tool: lock[f"node_modules/{tool}"]["version"]}
    head = {"name": "look-check", "version": version}
    show = lambda d: json.dumps(d, indent=2, ensure_ascii=False) + "\n"
    return {"package.json": show(head | {"description": "Only for the check of a look. A page needs nothing of it.", "private": True, "type": "module", "license": "MIT", "engines": {"node": ">=22"}, "devDependencies": dev}),
            "package-lock.json": show(head | {"lockfileVersion": 3, "requires": True, "packages": {"": head | {"license": "MIT", "devDependencies": dev, "engines": {"node": ">=22"}}, **dict(sorted(need.items()))}})}


def faults(tree: Path, public: set[str]) -> list[str]:
    """What must not go out, a line for each."""
    bad = []
    for file in sorted(p for p in tree.rglob("*") if p.is_file()):
        name = file.relative_to(tree).as_posix()
        if name.split("/")[0] in STAYS:
            continue
        if file.suffix not in TEXT:
            if file.suffix != ".woff2" and name not in PICTURES:
                bad.append(f"{name}: a kind of file that this build does not know")
            continue
        text = file.read_text("utf-8")
        bad += [f"{name}: {what}: {m[0][:60]}" for what, look in NEVER for m in look.finditer(text)]
        bad += [f"{name}: apcanario/{r} is not in the list of public repos (ui/guide-known.json)" for r in sorted(set(re.findall(r"\bapcanario/([\w-]+)", text, flags=re.I)) - public)]
    for folder in sorted({p.parent for p in (tree / "ui").rglob("*.woff2")}):
        if not [*folder.glob("OFL-*.txt"), *folder.glob("LICENSE*.txt")]:
            bad.append(f"{folder.relative_to(tree).as_posix()}: a typeface with no licence beside it")
    notice = (tree / "NOTICE.md").read_text("utf-8")
    bad += [f"NOTICE.md does not name {p.name}" for p in sorted([*(tree / "ui").glob("*/*/fonts/*.txt"), *(tree / "ui").glob("*/*/LICENSE*")]) if p.name not in notice]
    for file in sorted(tree.glob("*.md")):
        bad += [f"{file.name}: no {to}" for to in re.findall(r"\]\((?!\w+:|#)([^)#]+)", file.read_text("utf-8")) if not (tree / to).exists()]
    return bad


def build(out: Path, at: str = "HEAD", name: str | None = None) -> dict:
    if out.exists() and (not out.is_dir() or any(out.iterdir())):
        # what is written over must be in a commit: then nothing is lost, also when the disk is full in the middle
        state = subprocess.run(["git", "-C", str(out), "status", "--porcelain"], capture_output=True, text=True) if (out / ".git").exists() else None
        if state is None or state.returncode:
            stop(f"{out} is there, and is no empty folder and no clone. Nothing was changed. Name a new folder")
        if state.stdout.strip():
            stop(f"{out} has changes that are not committed. Nothing was changed:\n{state.stdout}")
        if any(p.name not in STAYS for p in out.iterdir()) and not (out / "VERSIONS.md").is_file() and {p.name for p in out.iterdir()} - {*STAYS, "README.md", "LICENSE", ".gitignore"}:
            stop(f"{out} is a clone of something else. Nothing was changed")
    with tempfile.TemporaryDirectory() as tmp:
        src, tree = Path(tmp) / "source", Path(tmp) / "tree"
        src.mkdir()
        commit, date = export(at, src)
        own = src / "ui/product"
        if not own.is_dir():
            stop(f"{commit[:7]} has no ui/product/")
        own_words(src)
        named = json.loads((own / "name.json").read_text("utf-8"))
        name = name or named["name"]
        repo, version = f"{named['owner']}/{name}", (own / "VERSION").read_text("utf-8").strip()
        if not re.fullmatch(r"[a-z][a-z0-9-]*", name) or not re.fullmatch(r"\d+\.\d+\.\d+", version):
            stop(f"{name} {version}: a name is small letters, digits and -, a version is three numbers")
        words = facts(src, name, repo, version)
        if (top := re.search(r"^## \[(\d[^\]]*)\](?: - (\d{4}-\d\d-\d\d))?", (own / "CHANGELOG.md").read_text("utf-8"), flags=re.M)) is None or top[1] != version:
            stop(f"VERSION says {version} and the first version in CHANGELOG.md is {top and top[1]}")
        words["date"] = top[2] or ""

        for file in sorted(p for p in src.rglob("*") if p.is_file()):
            if WANTED.fullmatch(rel := file.relative_to(src).as_posix()):
                (tree / rel).parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(file, tree / rel)
        # a look as one file for an agent: only of the looks that are here
        for look in sorted(p.name for p in [*(tree / "ui/concepts").iterdir(), *(tree / "ui/fronts").iterdir()]):
            if (one := src / "design/md" / look / "DESIGN.md").is_file():
                (tree / "design/md" / look).mkdir(parents=True)
                shutil.copyfile(one, tree / "design/md" / look / "DESIGN.md")
        for text in TEXTS:
            (tree / text).write_text(filled((own / text).read_text("utf-8"), words, text), "utf-8")
        (tree / "ACCESS.md").write_text(access(json.loads((src / "ui/docs/data/access.json").read_text("utf-8"))), "utf-8")
        for file, text in {"VERSION": f"{version}\n", ".gitignore": "node_modules/\n__pycache__/\n*-check.html\n*-check-part.html\n*-live.html\n", ".gitattributes": "* -text\n", **package(src, version)}.items():
            (tree / file).write_text(text, "utf-8")

        take = tree / "ui/take.py"
        code = once(take.read_text("utf-8"), f'REPO, PATH, ENGINES, LIST = "{SOURCE}"', f'REPO, PATH, ENGINES, LIST = "{repo}"', "ui/take.py")
        take.write_text(code.replace("<toolkit>", f"<{name}>").replace("of the toolkit", f"of {name}"), "utf-8")
        for file in (tree / "ui").glob("front-check*.md"):
            file.write_text(file.read_text("utf-8").replace("`docs/pages/make-a-look.md`", "`docs/make-a-look.md`").replace("`ui/lib/README.md`", f"[ui/lib/README.md](https://github.com/{SOURCE}/blob/main/ui/lib/README.md)"), "utf-8")

        app = tree / "ui/example/README.md"
        app.write_text(app.read_text("utf-8").replace("../toolkit/ui/", f"../{name}/ui/"), "utf-8")

        docs(src, tree / "docs", words, commit, date)
        there = {p.relative_to(tree).as_posix() for p in tree.rglob("*") if p.is_file()}
        places = there | {"/".join(n.split("/")[:i]) for n in there for i in range(1, n.count("/") + 1)}
        for file in sorted([*(tree / "docs").rglob("*"), *(tree / "design").rglob("*.md")]):
            if file.is_file() and file.suffix in TEXT and "try/lib" not in file.as_posix() and "docs/make/" not in file.as_posix():         # the files of a kit are those of the library, byte for byte
                file.write_text(readdressed(file.read_text("utf-8"), file.relative_to(tree).as_posix(), places, name, repo, version), "utf-8")

        # the list for take.py, in the form of ui/files.py, over the files as they are here
        files = module(src / "ui/files.py", "product_files")
        listed = {n: hashlib.sha256((tree / n).read_bytes()).hexdigest() for n in sorted(there) if files.WANTED.fullmatch(n) or OF_APPS.fullmatch(n)}
        (tree / "ui/files.json").write_text(json.dumps({"form": 3, "repo": repo, "tag": words["tag"], "commit": commit, "files": listed}, indent=1) + "\n", "utf-8")

        public = set(json.loads((src / "ui/guide-known.json").read_text("utf-8"))["repos"]) | {SOURCE.split("/")[1], name}
        if bad := faults(tree, public):
            stop("this must not go out, and nothing was written:\n" + "\n".join(bad))

        out.mkdir(parents=True, exist_ok=True)
        for old in out.iterdir():
            if old.name not in STAYS:
                shutil.rmtree(old) if old.is_dir() and not old.is_symlink() else old.unlink()
        shutil.copytree(tree, out, dirs_exist_ok=True)
    done = [p for p in out.rglob("*") if p.is_file() and p.relative_to(out).parts[0] not in STAYS]
    return {"name": name, "version": version, "commit": commit, "files": len(done), "bytes": sum(p.stat().st_size for p in done)}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("out", type=Path, metavar="folder")
    ap.add_argument("--at", default="HEAD", metavar="COMMIT")
    ap.add_argument("--name", help="another name than that of name.json, to look at it")
    a = ap.parse_args(argv)
    made = build(a.out.resolve(), a.at, a.name)
    print(f"{a.out}: {made['name']} {made['version']} from {made['commit'][:7]}, {made['files']} files, {made['bytes'] / 1e6:.1f} MB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
