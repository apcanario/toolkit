#!/usr/bin/env python3
"""An old repo takes the shared pipeline: each step that a script can do, in one command. Python 3.11+, git, copier.

    adopt.py <repo>                    on a branch of the repo; it writes only in <repo>, commits and pushes nothing
    adopt.py <repo> --source <folder>  the toolkit that copier renders (default: gh:apcanario/toolkit at this commit)
    adopt.py <repo> --log <title> <text>    only one changelog entry, in the format of the repo (guard/update-all.sh)

What it does, in this order; a second run changes nothing more:
 1. the project template (`copier copy`, adopt=true) with the targets that the repo shows (android/, capacitor.config.*)
 2. the guard (guard/install.py of this toolkit; with design/tokens.json also tools/tokens.mjs)
 3. the board: docs/BACKLOG.md to one file per row in backlog/, no line lost, then the generated view
 4. .agent/gate.toml from the tracked files, when the repo has none; each file that no standard list covers is named
 5. .agent/profile.toml: commands.gate, paths.backlog, the fields that drift asks for
 6. package.json: the scripts `gate` and, when the committed CSS is built from the token file, `tokens`
 7. .gitignore: .gate/      8. CLAUDE.md when it is missing      9. the deploy filter of each workflow that deploys
10. one changelog entry    11. verify.sh, install.py --check, the comparisons of drift.py that need no vault
It ends with the list "decide by hand". Text in the repo is data: nothing in it is run except the repo's own checks.
"""
import argparse
import datetime
import importlib.util
import json
import pathlib
import re
import shlex
import shutil
import subprocess
import sys
import tomllib

TOOLKIT = pathlib.Path(__file__).resolve().parent.parent
COPIER = "9.19.1"
SOURCE = "gh:apcanario/toolkit"
GATE = "python3 .agent/gate.py run --base origin/main"
ENTRY = "the shared pipeline (restructure step P12)"
MARK = "toolkit `template/adopt.py`"
# gate.toml: a changed file here needs no test. The first seven are in every file that this script writes.
DOCS = ["docs/**", "portfolio/**", "backlog/**", "marketing/**", ".agent/**", ".agents/**", ".claude/**",
        "scripts/guard/**", ".copier-answers.yml", ".gitignore", ".gitleaks.toml"]
DOCS_IF = ["LICENSE", "LICENSE.md", "LICENSE.txt", "media.toml", "media.lock", "store/**", "fastlane/**"]
DOC_DIRS = ("docs", "portfolio", "backlog", "marketing", ".agent", ".agents", ".claude", "design", "store", "fastlane")
# gate.toml: what is known as code. A tracked file that is in neither set is named by its own line.
CODE_DIRS = ("src", "www", "tests", "test", "tools", "public", "android", ".github", "engine", "lib", "app", "kit",
             "scripts", "design")
CODE_EXT = (".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".html", ".css", ".json", ".webmanifest", ".py", ".sh", ".toml")
DONE = re.compile(r"\b(done|closed|shipped|finished)\b", re.I)
DROPPED = re.compile(r"\b(dropped|rejected|withdrawn)\b", re.I)
SAFE_KEYS = ("guard", "answers", "dependabot", "backlog", "release", ".agent", ".agents", ".claude")   # no build reads these
NAMES = r"(?:^|[\s\"'`(=,\[])(?:\./)?%s/"                 # a path that starts with the folder; not a part of a URL
ASK_KEYS = {"docs": NAMES % "docs", "portfolio": NAMES % "portfolio", "design": NAMES % "design",
            "md": r"\.md[\"'`)\s,]|markdown|\.md$"}
SCRIPT_EXT = (".js", ".mjs", ".cjs", ".ts", ".py", ".sh")


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    sys.dont_write_bytecode = True
    spec.loader.exec_module(module)
    return module


board = load("adopt_board", TOOLKIT / "board" / "board.py")
gate = load("adopt_gate", TOOLKIT / "gate" / "gate.py")
drift = load("adopt_drift", TOOLKIT / "drift" / "drift.py")
release = load("adopt_release", TOOLKIT / "release" / "release.py")
tasks = load("adopt_tasks", TOOLKIT / "template" / "tasks.py")


class Run:
    """One adoption: what was done, what was not, and what a person must decide."""

    def __init__(self, repo, source, ref, guarded=True):
        self.guarded = guarded
        self.repo, self.source, self.ref = repo, source, ref
        self.did, self.hand, self.kept = [], [], []
        self.first = not self.path(".copier-answers.yml").is_file()      # the first run writes the changelog entry
        try:
            self.data = gate.data_folders(str(repo))                     # private files: never listed, never named
        except tomllib.TOMLDecodeError as e:
            raise SystemExit(f"adopt.py: .agent/profile.toml is not valid TOML, so nothing was done: {e}") from e

    # ---------- helpers ----------

    def path(self, name):
        return self.repo / name

    def read(self, name):
        try:
            return self.path(name).read_text(encoding="utf-8-sig")
        except (OSError, UnicodeDecodeError):
            return ""

    def write(self, name, text):
        """A file that was there keeps its line ends, its byte order mark and its last newline (or the lack of one)."""
        path = self.path(name)
        path.parent.mkdir(parents=True, exist_ok=True)
        old = path.read_bytes() if path.is_file() else b""
        if old.strip():
            text = text.rstrip("\n") + "\n" if old.endswith(b"\n") else text.rstrip("\n")
        path.write_bytes(drift.like(old, text))

    def git(self, *args):
        got = subprocess.run(["git", "-C", str(self.repo), "-c", "core.quotepath=off", *args],
                             capture_output=True, text=True, encoding="utf-8", errors="replace")
        return got.stdout.strip("\n") if got.returncode == 0 else ""

    def tracked(self):
        return [f for f in self.git("ls-files").splitlines() if f and not self.private(f)]

    def private(self, name):
        return gate.in_data(name.strip('"'), self.data)

    def files(self):
        """Tracked files and the new ones that this run wrote (what the next commit holds)."""
        return sorted({f for f in self.git("ls-files", "--cached", "--others", "--exclude-standard").splitlines()
                       if f and not self.private(f) and self.path(f).is_file()})

    def profile(self):
        try:
            return tomllib.loads(self.read(".agent/profile.toml"))
        except tomllib.TOMLDecodeError:
            return {}

    def package(self):
        try:
            data = json.loads(self.read("package.json") or "null")
        except ValueError:
            return None
        return data if isinstance(data, dict) else None

    def sh(self, argv, **kw):
        return subprocess.run(argv, cwd=self.repo, capture_output=True, text=True, encoding="utf-8", errors="replace",
                              stdin=subprocess.DEVNULL, **kw)

    # ---------- 1. the template ----------

    def facts(self):
        files = self.tracked()
        url = self.git("config", "--get", "remote.origin.url")
        name = re.sub(r"(\.git)?/?$", "", url).rsplit("/", 1)[-1] or self.repo.name
        name = re.sub(r"[^a-z0-9-]+", "-", name.lower()).strip("-") or "repo"
        caps = [f for f in files if re.search(r"(^|/)capacitor\.config\.(json|ts|js|mjs)$", f) and "node_modules" not in f]
        inner = sorted({m.group(1) for f in files for m in [re.match(r"([^/]+/android)/app/", f)] if m})   # <folder>/android/app
        android = bool(caps or inner) or any(f.startswith("android/") for f in files)
        app_id = next((m.group(1) for c in caps
                       for m in [re.search(r"appId[\"']?\s*:\s*[\"']([\w.]+)[\"']", self.read(c))] if m), "")
        description = (self.package() or {}).get("description") or ""
        folder = "" if any(f.startswith("android/") for f in files) or not inner else inner[0]
        return {"name": name, "android": android, "app_id": app_id, "folder": folder,
                "why": caps[:1] or ([(folder or "android") + "/"] if android else []),
                "description": description if isinstance(description, str) else ""}

    def template(self):
        if self.path(".copier-answers.yml").is_file():
            commit = re.search(r"(?m)^_commit:\s*(\S+)", self.read(".copier-answers.yml"))
            self.kept.append(f"template: .copier-answers.yml is there (commit {commit.group(1) if commit else '?'}); "
                             "newer: `copier update` (template/README.md)")
            return
        f = self.facts()
        targets = "[web, android]" if f["android"] else "[web]"
        if f["folder"] and "android" not in (self.profile().get("release") or {}):
            line = f"`[release]` android = \"{f['folder']}\""
            if self.read(".agent/profile.toml"):     # before copier: the release files depend on it
                self.write(".agent/profile.toml", set_field(self.read(".agent/profile.toml"), "release", "android", f["folder"]))
                self.did.append(f"release: the app is in {f['folder']}/, so {line} in the profile")
            else:
                self.hand.append(f"release: the app is in {f['folder']}/: add {line} to .agent/profile.toml, then `copier update`")
        tool = [sys.executable, "-m", "copier"] if importlib.util.find_spec("copier") else None
        if not tool and shutil.which("uvx"):
            tool = [shutil.which("uvx"), "--from", f"copier=={COPIER}", "copier"]
        if not tool:
            self.hand.append(f"copier is not installed: `pip install copier=={COPIER}`, then run this again")
            return
        argv = [*tool, "copy", "--defaults", "--quiet", "--vcs-ref", self.ref, "-d", "adopt=true",
                "-d", f"name={f['name']}", "-d", f"targets={targets}", "-d", f"description={f['description']}"]
        if f["app_id"]:
            argv += ["-d", f"app_id={f['app_id']}"]
        own = self.path("design/README.md").is_file()
        if own:                                     # the repo's own file: copier would ask, and nobody answers
            argv += ["--skip", "design/README.md"]
        got = self.sh([*argv, self.source, "."])
        if got.returncode or not self.path(".copier-answers.yml").is_file():
            self.hand.append("copier copy failed; nothing else was done:\n      " + (got.stderr or got.stdout).strip()[-600:])
            raise SystemExit(self.report(1))
        tasks.release(self.repo)                    # the files of the release path, when the repo has a release
        self.did.append(f"template: copier copy, adopt=true, targets {targets}"
                        + (f" (found {f['why'][0]}; app id {f['app_id'] or 'the default'})" if f["android"] else "")
                        + f", name {f['name']}")
        if own:
            self.hand.append("design/README.md is the repo's own file, so the template's was not written. A later "
                             "`copier update` merges into it: rename yours if the two do not fit")

    # ---------- the release path (toolkit release/) ----------

    def release(self):
        """The template wrote the files for a repo that has a release; each other repo says why it has none."""
        try:
            on = release.settings(self.repo)["enabled"]
        except release.Stop as e:
            self.hand.append(f"release: {e}")
            return
        there = [n for n in release.FILES if self.path(n).is_file()]
        if on and len(there) == len(release.FILES):
            self.kept.append("release: scripts/release/ and release.yml are there")
            self.hand.append("release: before the first one (release/README.md): `[release]` in .agent/profile.toml "
                             "(`code_base` when Gradle reads GITHUB_RUN_NUMBER), the gate part `release` in "
                             ".agent/gate.toml, `release.py convert`, and for Android "
                             "`console.log('release: page ready')` where the first screen is drawn")
        elif on:
            self.hand.append("release: the repo has a version and not all the release files: `copier update` "
                             "(template/README.md)")
        elif there:
            self.hand.append(f"release: the profile says that there is none, and {', '.join(there)} are there: delete them")
        elif self.path(".agent/profile.toml").is_file():
            text = self.read(".agent/profile.toml")
            why = ("a data repo" if self.profile().get("type") == "data"
                   else "no version file and no android/: a site without versions")
            if not (self.profile().get("on_purpose") or {}).get("release"):
                self.write(".agent/profile.toml", set_field(text, "on_purpose", "release", why))
                self.did.append(f"release: none; `[on_purpose]` release = \"{why}\" in the profile")

    # ---------- 2. the guard ----------

    def guard(self, check=False):
        if not check and not self.guarded:
            self.kept.append("guard: not touched (--no-guard)")
            self.hand.append("guard: `guard/install.py <repo>`, or `guard/update-all.sh` for a repo that has one")
            return 0, ""
        argv = [sys.executable, str(TOOLKIT / "guard" / "install.py"), str(self.repo)] + (["--check"] if check else [])
        got = subprocess.run(argv, capture_output=True, text=True, encoding="utf-8", errors="replace")
        if check:
            return got.returncode, got.stdout.strip()
        if got.returncode:
            self.hand.append("guard/install.py failed: " + (got.stderr or got.stdout).strip()[-400:])
        else:
            self.did.append("guard: " + got.stdout.strip().splitlines()[0])
        return got.returncode, got.stdout

    def listing(self):
        """The Play length and picture checks read fastlane/metadata/android only (release/README.md)."""
        if not self.facts()["android"]:
            return
        base = "fastlane/metadata/android"
        have = [f for f in self.files() if f.startswith(base + "/") and f.endswith(("title.txt", "short_description.txt", "full_description.txt"))]
        place = re.compile(r"(^|/)(store|play|play-store|listing)/|(^|/)(store-|play-)?listing[^/]*$", re.I)
        near = [f for f in self.files() if place.search(f) and "archive/" not in f and not f.startswith("scripts/release/")
                and (f.split("/")[0] not in DOC_DIRS or f.startswith("store/"))]
        old = [f for f in near if f.endswith((".md", ".txt"))]
        pictures = [f for f in near if f.endswith((".png", ".jpg", ".jpeg", ".webp"))]
        if old and len(have) < 3:
            self.hand.append(f"listing: the store text is in {shorten(old, 6)}. `release.py listing` and the gate part `release` "
                             f"read only `{base}/<locale>/`: move it there as `title.txt` (30 characters), "
                             "`short_description.txt` (80), `full_description.txt` (4,000), one file each, the text alone"
                             + (f"; the pictures ({len(pictures)} next to it) as `images/icon.png` (512x512), "
                                "`images/featureGraphic.png` (1024x500), `images/phoneScreenshots/`" if pictures else "")
                             + ". Then `python3 scripts/release/release.py listing`")
        elif len(have) < 3:
            self.hand.append(f"listing: no store text was found. Before an upload to Play: `{base}/en-US/title.txt`, "
                             "`short_description.txt`, `full_description.txt` (release/README.md)")

    # ---------- 3. the board ----------

    def board(self):
        if any(p.name != "README.md" for p in self.path("backlog").glob("*.md")):
            self.kept.append("board: backlog/ has items; nothing converted")
            return
        named = (self.profile().get("paths") or {}).get("backlog") or ""
        old = self.read("docs/BACKLOG.md")
        if not old:
            self.hand.append("no docs/BACKLOG.md" + (f" (the profile names {named})" if named and named != "backlog/" else "")
                             + ": no board was made. To start one: `python3 .agent/board.py add \"<title>\"`, then "
                             "`view`, and `paths.backlog = \"backlog/\"`")
            return
        if old.startswith(board.GENERATED_MARK):
            self.hand.append("docs/BACKLOG.md is a generated view but backlog/ has no item: restore backlog/ from git")
            return
        kind = self.profile().get("type")
        items, intro, notes = convert(old, kind if kind in ("code", "text", "data") else "code")
        folder = self.path("backlog")
        folder.mkdir(exist_ok=True)
        width = max(2, len(str(len(items))))
        for n, item in enumerate(items, 1):
            item["id"] = f"{n:0{width}d}-{board.slugify(item.pop('title'))}"
            item["path"] = folder / (item["id"] + ".md")
            board.write(item)
        self.write("backlog/README.md", intro.strip("\n") + "\n")
        loaded = board.load(self.repo)
        view = board.view_text(self.repo, loaded)
        lost = lost_lines(old, view)
        if lost:                                    # never in silence: the lines go into the intro, and are printed
            self.write("backlog/README.md", intro.strip("\n") + "\n\n**Not converted (adopt.py): these lines of the old "
                       "file are in no item.**\n\n" + "\n".join(f"    {l}" for l in lost) + "\n")
            view = board.view_text(self.repo, loaded)
        self.path("docs/BACKLOG.md").write_bytes(view.encode("utf-8"))        # generated: as board.py writes it
        errors = board.check(self.repo, loaded, datetime.datetime.now(datetime.timezone.utc))
        count = {s: sum(i["state"] == s for i in loaded) for s in ("inbox", "done", "dropped")}
        lines = [l for l in old.splitlines() if l.strip()]
        self.did.append(f"board: docs/BACKLOG.md ({len(lines)} lines) to {len(loaded)} files in backlog/ "
                        f"({count['inbox']} inbox, {count['done']} done, {count['dropped']} dropped); the text that is no "
                        f"row is in backlog/README.md; docs/BACKLOG.md is now the generated view; lines lost: 0"
                        + (f"; {len(lost)} lines not read as rows, kept in backlog/README.md" if lost else ""))
        if lost:
            self.hand.append(f"board: {len(lost)} lines of the old backlog were not read as rows. They are at the end of "
                             "backlog/README.md: make an item of each that is one\n      "
                             + "\n      ".join(l[:110] for l in lost[:8]) + ("\n      ..." if len(lost) > 8 else ""))
        if errors:
            self.hand.append("board.py check fails:\n      " + "\n      ".join(errors[:10]))
        if count["inbox"]:
            self.hand.append(f"board: all {count['inbox']} open rows are `inbox` (a script cannot know what is work now). "
                             "For each that is: `size`, `done_when`, `state: ready`; one that waits for Pedro: "
                             "`needs_pedro` and the six lines; for another repo: `waits_for`; then `board.py view`")
        self.hand += [f"board: {n}" for n in notes]
        readers = [f for f in self.scripts_of() if re.search(r"\bBACKLOG\.md\b", strip_comments(self.read(f)))]
        if readers:
            self.hand.append("board: these scripts name BACKLOG.md. docs/BACKLOG.md is a generated view now: read backlog/ "
                             "in each that wants the rows, and let none write it:\n      " + shorten(readers))

    # ---------- 4. the gate ----------

    def command(self):
        """The one command that runs the repo's checks, as gate.py can start it. Return (command, where it is from)."""
        check = ((self.profile().get("commands") or {}).get("check") or "").strip()
        scripts = (self.package() or {}).get("scripts") or {}
        if check:
            try:
                chained = gate.shell_words(check)
            except ValueError:
                return "", ""
            return (f"sh -c {shlex.quote(check)}" if chained else check), "commands.check of the profile"
        for name, command in (("test", "npm test"), ("check", "npm run check")):
            if isinstance(scripts, dict) and scripts.get(name):
                return command, f"the script `{name}` of package.json"
        return "", ""

    def content_md(self):
        """Folders with Markdown that may be content of the site: not docs, not an archive. No deploy: no site."""
        flows = [f for f in self.files() if re.match(r"\.github/workflows/[^/]+\.ya?ml$", f) and not f.endswith("/release.yml")]
        if not any(self.path(f).is_file() for f in ("CNAME", "_config.yml")) \
                and not any(drift.DEPLOYS.search(self.read(f)) for f in flows):
            return []
        return sorted({f.split("/")[0] for f in self.tracked() if f.endswith(".md") and "/" in f
                       and f.split("/")[0] not in DOC_DIRS and "/archive/" not in f"/{f}"})

    def gate_toml(self):
        files = self.files()
        if self.path(".agent/gate.toml").is_file():
            try:
                cfg = gate.load_config(str(self.path(".agent/gate.toml")))
            except (SystemExit, tomllib.TOMLDecodeError) as e:
                self.hand.append(f".agent/gate.toml is refused by the gate of this toolkit:\n      {e}")
                return
            want = [g for g in DOCS if not any(gate.matches(p, cfg["gate"]["docs"]) for p in probes(g))]
            text = self.read(".agent/gate.toml")
            line = re.search(r"(?m)^docs = \[(.*)\][ \t]*(#.*)?$", text)
            if want and line:
                new = line.group(0).replace(line.group(1) + "]", line.group(1).rstrip() + "".join(f', "{g}"' for g in want) + "]", 1)
                self.write(".agent/gate.toml", text.replace(line.group(0), new, 1))
                self.did.append(f"gate.toml: it was there; added to gate.docs: {', '.join(want)}")
                cfg = gate.load_config(str(self.path(".agent/gate.toml")))
            elif want:
                self.hand.append(f"gate.toml: add to gate.docs (the list is not on one line): {', '.join(want)}")
            else:
                self.kept.append("gate.toml: it was there; nothing to add")
            known = sum((cfg["gate"][k] for k in ("docs", "force", "source", "shared")), []) + list(cfg["smoke"]["map"]) \
                + list(cfg["unit"].get("map", {})) + cfg["smoke"]["default_for"]
            loose = [f for f in files if not gate.matches(f, known)]
            if loose:
                self.hand.append(f"gate.toml: {len(loose)} files are in none of its lists, so a change of one runs "
                                 "the full suite. List each (gate.docs: it needs no test):\n      " + shorten(loose))
            return
        command, origin = self.command()
        if not command:
            self.hand.append("no test command was found (no `commands.check` in the profile, no `test` script): no "
                             ".agent/gate.toml was written, so NO TEST RUNS in the check `gate`. Write the check first")
            return
        content_md = self.content_md()
        docs = (["*.md", "design/*.md"] if content_md else ["**/*.md"]) + DOCS + [g for g in DOCS_IF if any(gate.matches(f, [g]) for f in files)]
        rest = [f for f in files if not gate.matches(f, docs)]
        force, named = ["package.json", "package-lock.json", ".github/**", "design/**"], []
        for f in rest:
            top, _, below = f.partition("/")
            if below:
                glob, known = f"{top}/**", top in CODE_DIRS
            elif f.endswith(CODE_EXT):
                glob, known = "*" + pathlib.PurePosixPath(f).suffix, True
            else:
                glob, known = f, False
            if not gate.matches(f, force + named):
                (force if known else named).append(glob)
        unread, walker = [], ""
        if self.profile().get("type") == "text":         # a folder of texts that no program names needs no test
            unread, walker = self.unread(sorted({g.split("/")[0] for g in named if g.endswith("/**")}))
            named = [g for g in named if g[:-3] not in unread]
            docs += [f"{u}/**" for u in unread]
        body = [f"# Gate config. Format: toolkit gate/README.md. First version by {MARK}, from the tracked files.",
                f"# One step: {origin}. A docs-only change runs nothing; a change of each other file runs all of it.",
                "[gate]",
                "# Markdown outside docs/ is content of the site here, so only the root files are docs." if content_md else None,
                "docs = " + json.dumps(docs),
                "# design/ is here, not in docs: a change of design/tokens.json must run the checks.",
                "# In no standard list, so named one by one: " + ", ".join(named) if named else None,
                "# Each runs the checks: move one that needs no test to docs." if named else None,
                "force = " + json.dumps(force + named),
                "source = []", "shared = []", "", "[unit]", "full = " + json.dumps(command), "slow = []", "",
                "[smoke]", "parts = []", "", "[seed]", "small = {}", "", "[quarantine]", "parts = []", "tests = []", ""]
        text = "\n".join(l for l in body if l is not None)
        self.write(".agent/gate.toml", text)
        cfg = gate.load_config(str(self.path(".agent/gate.toml")))
        known = cfg["gate"]["docs"] + cfg["gate"]["force"]
        loose = [f for f in files if not gate.matches(f, known)]
        self.did.append(f"gate.toml: written; unit.full = {command} (from {origin}); {len(files)} files, each in a "
                        f"list ({len(loose)} unlisted); {len(named)} entries named one by one")
        self.hand.append(f"gate.toml: `{command}` is the whole check. Confirm that it runs on a clean machine (CI) and "
                         "does not need a server, a device or `$TOOLKIT`; a slow part belongs in a nightly run")
        if unread:
            self.hand.append(f"gate.toml: {shorten(unread)}: in gate.docs, because no script, workflow or package.json names "
                             "them. A check that reads them in another way: move the folder to gate.force")
        if walker:
            self.hand.append(f"gate.toml: {walker} walks the whole repo, so each folder of texts runs the checks. Move what "
                             "it does not need to gate.docs")
        if named:
            self.hand.append("gate.toml: these are in no standard list, so each is named and runs the checks. Move what "
                             "needs no test to gate.docs:\n      " + shorten(named))
        if content_md:
            self.hand.append("gate.toml: Markdown under " + ", ".join(content_md[:8]) + " runs the checks (it may be "
                             "content of the site). If it is documentation, add `<folder>/**` to gate.docs")
        readers = [f for f in self.scripts_of(only=r"test|check|spec")
                   if re.search(ASK_KEYS["docs"], strip_comments(self.read(f)[:200000]), re.M)]
        if readers:
            self.hand.append("gate.toml: these tests or checks name docs/. If one reads a doc, add that doc to `[unit.map]` "
                             "(it needs `unit.related`) or to `[smoke.map]` (gate/README.md), else a change of it runs nothing:\n      " + shorten(readers))

    def unread(self, folders):
        """Return (the folders that no program of the repo names, the program that walks the whole repo)."""
        flows = [f for f in self.files() if f.startswith(".github/workflows/")]
        text = {f: strip_comments(self.read(f)) for f in [*self.scripts_of(), *flows, "package.json"]}
        text["commands.check"] = ((self.profile().get("commands") or {}).get("check") or "")
        whole = r"ls-files|\b(ROOT|REPO|root|repo|cwd\(\)|Path\(['\"]?\.?['\"]?\))\.r?glob\(|os\.walk\((ROOT|REPO|root|repo|['\"]\.['\"])\)"
        walker = next((f for f in text if re.search(whole, text[f])), "")
        if walker:
            return [], walker
        return [d for d in folders if not any(re.search(rf"(?<![\w-]){re.escape(d)}(?![\w-])", t) for t in text.values())], ""

    # ---------- 5. the profile ----------

    def profile_fields(self):
        name = ".agent/profile.toml"
        has_board = any(p.name != "README.md" for p in self.path("backlog").glob("*.md"))
        text = self.read(name)
        if not text:
            scripts = (self.package() or {}).get("scripts") or {}
            first = lambda *names: next((n for n in names if self.path(n).is_file()), "")
            text = "\n".join([
                f"# Repo profile. Format: apcanario/personal-assistant-vault system/pipeline/profile.md. First version by {MARK}.",
                'type = "code"', "skills = []", "modules = []", "", "[commands]",
                f'check = "{"npm test" if scripts.get("test") else "npm run check" if scripts.get("check") else ""}"', f'gate = "{GATE}"', 'full = ""', "", "[paths]",
                f'spec = "{first("docs/SPEC.md", "docs/idea.md")}"',
                f'backlog = "{"backlog/" if has_board else first("docs/BACKLOG.md")}"',
                f'changelog = "{first("docs/CHANGELOG.md")}"', 'next = "docs/NEXT.md"', "", "[budget]",
                "full_minutes = 0", "code_lines = 0", ""])
            self.write(name, text)
            self.did.append(f"profile: {name} written from what the repo shows")
            self.hand.append(f"{name} is new: check each field (type, commands.check, paths.spec)")
            return
        new = set_field(text, "commands", "gate", GATE)
        if has_board:
            new = set_field(new, "paths", "backlog", "backlog/")
        if new != text:
            self.write(name, new)
            self.did.append("profile: commands.gate" + (" and paths.backlog" if has_board else "") + " set")
        else:
            self.kept.append("profile: commands.gate and paths.backlog were set")

    # ---------- 6. package.json ----------

    def scripts(self):
        data, raw = self.package(), self.read("package.json")
        if data is None:
            if self.path("design/tokens.json").is_file():
                self.hand.append("no package.json: run `node tools/tokens.mjs design/tokens.json <the css>` in the repo's "
                                 "own check (tokens/README.md)")
            return
        scripts = data.get("scripts") if isinstance(data.get("scripts"), dict) else {}
        done, new = [], raw
        if scripts.get("gate") != GATE:
            new = set_script(new, "gate", GATE)
            done.append("`gate`" + (f" (was: {scripts['gate']})" if scripts.get("gate") else ""))
        if self.path("tools/tokens.mjs").is_file() and "tools/tokens.mjs" not in json.dumps(scripts):
            css = [f for f in self.tracked() if f.rsplit("/", 1)[-1] == "tokens.css" and not f.startswith(("docs/", "design/"))]
            ok = len(css) == 1 and shutil.which("node") and self.sh(
                [shutil.which("node"), "tools/tokens.mjs", "design/tokens.json", css[0]]).returncode == 0
            if ok:
                args = "" if css[0] == "tokens.css" else f" design/tokens.json {css[0]}"
                new = set_script(new, "tokens:check", f"node tools/tokens.mjs{args}")
                done.append("`tokens:check`")
                self.hand.append(f"tokens: `npm run tokens:check` passes ({css[0]} is what design/tokens.json gives). Put it "
                                 "in the check that the gate runs (end `test` with `&& npm run tokens:check`), delete an "
                                 f"older test of the same, and build with `node tools/tokens.mjs{args} --write` "
                                 + (f"(the script `tokens` is now: {scripts['tokens']})" if scripts.get("tokens") else "(script `tokens`)"))
            else:
                self.hand.append("tokens: tools/tokens.mjs is installed and locked, but "
                                 + (f"{css[0]} is not what design/tokens.json gives" if len(css) == 1 else
                                    f"{len(css)} files named tokens.css were found") +
                                 ": step G4 (tokens/README.md, \"A repo takes the build\") is by hand")
        if done and new != raw:
            json.loads(new)                          # a broken file is never written
            self.write("package.json", new)
            self.did.append("package.json: script " + ", ".join(done))
        # by its words, not by its name: a repo can have another tool that is called gate.py
        old = [f for f, words in (("tools/gate.py", "Lean test gate"), ("tools/board.py", "one Markdown file per item in backlog/"))
               if words in self.read(f)[:600]]
        if old:
            self.hand.append(f"{', '.join(old)}: an older copy. `.agent/` has the one copy now: delete it and change "
                             "each call (package.json, workflows)")

    # ---------- 7 to 10 ----------

    def small_files(self):
        ignore = self.read(".gitignore")
        if not re.search(r"(?m)^/?\.gate/?\s*$", ignore):
            self.write(".gitignore", ignore + ("" if ignore.endswith("\n") or not ignore else "\n") + ".gate/\n")
            self.did.append(".gitignore: .gate/")
        if not self.read("CLAUDE.md").strip():
            self.write("CLAUDE.md", "@AGENTS.md\n")
            self.did.append("CLAUDE.md: the one line @AGENTS.md")
        elif self.read("CLAUDE.md").strip() != "@AGENTS.md":
            self.hand.append("CLAUDE.md has text of its own: move it to AGENTS.md; CLAUDE.md is the one line `@AGENTS.md`")
        if not self.path("AGENTS.md").is_file():
            self.hand.append("AGENTS.md is missing: write it (what the repo is, its rules), then the router text")

    def scripts_of(self, only=None):
        """The repo's own programs: no docs, no archive, no copy of the toolkit, no data."""
        skip = ("docs/", "portfolio/", "backlog/", "marketing/", ".agent/", ".agents/", ".claude/", "scripts/guard/",
                "android/", "node_modules/", ".github/", "tools/tokens.mjs")
        return [f for f in self.files() if f.endswith(SCRIPT_EXT) and not f.startswith(skip) and f not in release.FILES
                and "archive/" not in f and (only is None or re.search(only, f.lower()))
                and self.path(f).is_file() and self.path(f).stat().st_size < 300000][:600]

    def deploy(self):
        own = drift.own_purpose(drift.read_dir(self.repo))
        done = drift.fix_deploy(self.repo, own, keys=SAFE_KEYS)
        flows = [name for name, _ in drift.deploy_flows(drift.read_dir(self.repo))]
        build = [f for f in self.scripts_of() if not re.search(r"test|spec", f.lower())] \
            + ["package.json"] * self.path("package.json").is_file() + flows
        for key, pattern in ASK_KEYS.items():
            glob = drift.IGNORE[key][0]
            missing = [n for n, flt in drift.deploy_flows(drift.read_dir(self.repo))
                       if any(drift.starts(flt, p) for p in drift.PROBES[key])]
            if not missing or f"deploy:{key}" in own or "deploy" in own:
                continue
            chosen = [n for n in missing if re.search(r"(?m)^\s+paths(-ignore)?:", self.read(n))]
            if chosen:                              # a person wrote that filter and left the line out
                self.hand.append(f"deploy filter: `{glob}` is not in {', '.join(n.rsplit('/', 1)[1] for n in chosen)}, and "
                                 "that filter was written by hand, so the line was NOT added. If the build reads these "
                                 f"files: `[on_purpose]` `\"deploy:{key}\" = \"<reason>\"` in .agent/profile.toml. If not: "
                                 "add the line")
                continue
            if key == "design" and self.path("design").is_dir() and any(
                    f.startswith("design/") and f.endswith((".css", ".woff2", ".js", ".html")) for f in self.tracked()):
                users = ["design/ holds CSS, fonts or pages"]
            elif key == "md" and self.content_md():
                users = [f"Markdown under {shorten(self.content_md(), 6)}"]
            else:
                users = [f for f in build if re.search(pattern, strip_comments(self.read(f)[:200000]), re.I | re.M)]
            if users:
                self.hand.append(f"deploy filter: `{glob}` is not in {', '.join(n.rsplit('/', 1)[1] for n in missing)} and was "
                                 f"NOT added: {shorten(users, 4)} may be read by the build. If the build reads it: `[on_purpose]` "
                                 f"`\"deploy:{key}\" = \"<reason>\"` in .agent/profile.toml. If not: add the line")
            else:
                done += drift.fix_deploy(self.repo, own, keys=(key,))
        fixed = sorted({d for d in done if d.startswith("repaired")})
        if fixed:
            self.did.append("deploy filter: " + ", ".join(fixed))
            self.lint([n.split(" ", 1)[1] for n in fixed])
        self.hand += ["deploy filter: " + d for d in done if d.startswith("NOT repaired")]
        whole = [n for n in flows if re.search(r"upload-pages-artifact|publish_dir", self.read(n))
                 and re.search(r"(?m)^\s*(?:path|publish_dir):\s*(['\"]?)\./?\1\s*(?:#.*)?$", self.read(n))]
        if whole:
            self.hand.append(f"deploy: {', '.join(n.rsplit('/', 1)[1] for n in whole)} uploads the whole folder (`path: .`), so "
                             "each process file gets a public address (backlog/, docs/, .agent/, scripts/guard/, AGENTS.md). "
                             "Copy what the site needs to one folder (`_site/`) and upload that")
        if not flows:
            self.kept.append("deploy filter: no workflow of this repo deploys on a push to main")

    def lint(self, names):
        """A workflow that changed is read by actionlint and zizmor in the check `gate`: pin what can be pinned, name the rest."""
        pins, pinned, left, broad, kept, open_ = known_pins(), [], [], [], [], []
        for name in names:
            before = self.read(name)
            text, count, asks = no_token(before)      # first: it adds lines, and the numbers below are of the new file
            if count:
                kept.append(f"{name} ({count})")
            open_ += [f"{name}:{n}" for n in asks]
            lines = []
            for n, line in enumerate(text.split("\n"), 1):
                hit = USES.match(line)
                if not hit or re.fullmatch(r"[0-9a-f]{40}", hit.group(3)) or hit.group(2).startswith(("./", "docker:")):
                    lines.append(line)
                    continue
                major = re.match(r"v?(\d+)", hit.group(3))
                pin = pins.get((hit.group(2).lower(), major.group(1))) if major else None
                if pin:
                    lines.append(f"{hit.group(1)}{hit.group(2)}@{pin[0]} # {pin[1]}")
                    pinned.append(f"{name}:{n} {hit.group(2)}@{hit.group(3)} is now {pin[1]}")
                else:
                    lines.append(line)
                    left.append(f"{name}:{n}: `{line.strip()}`")
            if "\n".join(lines) != before:
                self.write(name, "\n".join(lines))
            if not re.search(r"(?m)^permissions:", text):
                broad.append(name)
        short = ", ".join(n.rsplit("/", 1)[1] for n in names)
        if pinned:
            self.did.append(f"workflows: {len(pinned)} actions pinned by commit, with the pins that the toolkit uses for the "
                            "same major version: " + "; ".join(pinned))
        if kept:
            self.did.append("workflows: `persist-credentials: false` added to each checkout of " + ", ".join(kept))
        self.hand.append(f"workflows: {short} changed (the deploy filter), so the check `gate` now reads each whole file with "
                         "actionlint and zizmor, and fails on what was there before (guard/README.md, step 4). Run both "
                         "here, or `sh scripts/guard/verify.sh --ci` on the pull request"
                         + ("\n      a checkout that keeps its token in .git, in a workflow that uses git after it: add `with: "
                            "persist-credentials: false` if no later step needs the token\n        " + "\n        ".join(open_) if open_ else "")
                         + ("\n      not pinned, no pin known: write each as `owner/name@<40 hex> # vN.N.N` (the commit: "
                            "`git ls-remote --tags https://github.com/<owner>/<name>`, the line of the tag that ends with `^{}` "
                            "when there is one; it needs no login)\n        " + "\n        ".join(left) if left else "")
                         + ("\n      no `permissions:` at the top, so each job has every right: add `permissions:` with "
                            "`contents: read`, and give a job only what it needs (`pages: write`, `id-token: write`)\n        "
                            + "\n        ".join(broad) if broad else ""))

    def changelog(self):
        name = (self.profile().get("paths") or {}).get("changelog") or "docs/CHANGELOG.md"
        text = self.read(name)
        if not text:
            name = "docs/CHANGELOG.md"
            text = "# Changelog\n\nNewest first. One entry for each session or change: what was done and why.\n"
            if self.path(name).is_file():
                self.hand.append(f"{name} is empty or cannot be read: write the entry by hand")
                return
            prof = self.read(".agent/profile.toml")
            if prof:
                self.write(".agent/profile.toml", set_field(prof, "paths", "changelog", name))
        if MARK in text or ENTRY in text:
            return
        if not self.first:                          # a later run: the entry was rewritten by hand, or left out
            self.kept.append(f"changelog: this is not the first run, so no entry was added to {name}")
            return
        what = "The shared pipeline of `apcanario/toolkit`: " + "; ".join(d.split(":")[0] for d in self.did) \
            + f". Made by {MARK}; the hand-made part: complete this entry."
        self.write(name, log_entry(text, ENTRY, what))
        self.did.append(f"changelog: one entry in {name}")
        if not self.path("backlog").is_dir():
            where = (self.profile().get("paths") or {}).get("next") or "docs/NEXT.md"
            self.hand.append(f"{where}: write the hand-off. A repo with no backlog/ must change it with each change of "
                             "source, and verify.sh fails until then")
        self.hand.append(f"{name}: complete the entry that this script wrote (what was decided, rulings, not done)")

    # ---------- 11. the checks ----------

    def checks(self):
        out = []
        verify = self.sh(["sh", "scripts/guard/verify.sh"])
        tail = [l for l in verify.stdout.splitlines() if l.startswith(("FAIL", "note:", "verify:"))]
        out.append("verify.sh: " + ("OK" if verify.returncode == 0 else "FAIL") + "\n      " + "\n      ".join(l[:300] for l in tail))
        code, text = self.guard(check=True)
        out.append("install.py --check: " + text.replace("\n", "\n      "))
        files = drift.read_dir(self.repo)
        found, unknown = [], []
        for check in (drift.claude_md, drift.profile, drift.hook, drift.deploy, drift.nightly,
                      lambda f: drift.guard_check(f, TOOLKIT), lambda f: drift.template(f, self.toolkit())):
            try:
                found += check(files)
            except drift.NotChecked as e:
                unknown.append(str(e))
        own = drift.own_purpose(files)
        open_ = [f[2] for f in found if not (own.get(f[1]) or own.get(f[0]))]
        out.append("drift (without the vault: router text and skills are not compared): "
                   + (f"{len(open_)} differences" if open_ else "0 differences")
                   + "".join(f"\n      - {t}" for t in open_) + "".join(f"\n      - not checked: {u}" for u in unknown))
        if verify.returncode:
            self.hand.append("verify.sh fails: read the lines above. A failing test of the repo is the repo's, not this script's")
        if any("no full-nightly.yml" in t for t in open_):
            self.hand.append("nightly: add the nightly run (`workflows/full-nightly.yml`) when a check is too slow for the "
                             "gate, or say that every check is in the gate: `[on_purpose]` `nightly = \"<reason>\"` in "
                             ".agent/profile.toml")
        self.hand += [f"drift: {t}" for t in open_ if not re.search(r"no full-nightly|starts a deploy|^CLAUDE\.md", t)]
        return out

    def toolkit(self):
        """The toolkit whose history has the commit of the answers file: a local source, else this one."""
        local = pathlib.Path(self.source)
        return local.resolve() if (local / "copier.yml").is_file() else TOOLKIT

    def is_private(self):
        """True, False, or None when GitHub was not asked or did not say."""
        hit = re.search(r"github\.com[:/]([\w.-]+/[\w.-]+?)(?:\.git)?/?$", self.git("config", "--get", "remote.origin.url"))
        if not hit or not shutil.which("gh"):
            return None
        try:
            got = self.sh([shutil.which("gh"), "api", f"repos/{hit.group(1)}", "--jq", ".private"], timeout=20)
        except subprocess.TimeoutExpired:
            return None
        return {"true": True, "false": False}.get(got.stdout.strip()) if got.returncode == 0 else None

    def report(self, code=0, checks=()):
        f = sys.stdout
        print(f"adopt.py: {self.repo.name} (toolkit {drift.version_of(TOOLKIT)}, template {self.source} at {self.ref})", file=f)
        for title, rows in (("DID", self.did), ("WAS THERE", self.kept), ("CHECKS", list(checks))):
            if rows:
                print(f"\n{title}\n" + "\n".join(f"  - {r}" for r in rows), file=f)
        after = {True: "it is private: `ruleset.sh` does not work there (rulesets need a paid plan), so `gate` and `guard` "
                       "run and block nothing: look at them before each merge",
                 False: "after the merge, on the laptop: `sh guard/ruleset.sh --apply <repo>`",
                 None: "after the merge, on the laptop, for a public repo only: `sh guard/ruleset.sh --apply <repo>`"}[self.is_private()]
        if self.profile().get("type") == "data" and not self.data:
            self.hand.insert(0, "type is \"data\" and the profile has no `paths.data`: name the folders with private data "
                             "(`data = [\"<folder>/\"]` under `[paths]`), so that no tool prints a file name of them")
        always = ["AGENTS.md: the router text, and the lines that still say `docs/BACKLOG.md` or \"work on main\": "
                  "`drift.py --fix` with the vault, then read it once",
                  "commit all of it on the branch (also .agent/guard.lock), one pull request; " + after]
        print("\nDECIDE BY HAND\n" + "\n".join(f"  {n}. {r}" for n, r in enumerate(self.hand + always, 1)), file=f)
        return code


# ---------- the backlog file ----------

def convert(text, kind="code"):
    """A hand-written backlog to items. Return (items, the text that is no row, notes for a person).

    A row is a top-level list item or a table row. Each other line (prose, code blocks, headings) goes to the intro,
    in its order. The state comes from the heading only: Done, Closed (done); Dropped, Rejected, Withdrawn (dropped);
    a ticked box (done); each other row is `inbox`."""
    items, intro, notes, heads = [], [], [], []
    lines = text.replace("\r\n", "\n").split("\n")
    i, n = 0, len(lines)
    sections = {}

    def state_here():
        for head in reversed(heads):
            if DROPPED.search(head):
                return "dropped"
            if DONE.search(head):
                return "done"
        return "inbox"

    def add(title, body, state):
        where = " › ".join(heads)
        item = {k: "" for k in board.FIELDS}
        item.update({"type": kind, "state": state, "blocked_by": [], "title": title,
                     "body": f"# {title}\n\n{body}" + (f"\n\nSection: {where}" if where else "")})
        items.append(item)
        sections.setdefault(where or "(top)", []).append(len(items))

    while i < n:
        line = lines[i]
        head = re.match(r"(#{1,6})\s+(.*?)\s*#*\s*$", line)
        if head:
            level = len(head.group(1))
            del heads[max(0, level - 2):]
            if level > 1:
                heads.append(head.group(2))
                intro += ["", f"**{head.group(2)}**", ""]
            elif head.group(2).strip().lower() != "backlog":
                intro += [f"**{head.group(2)}**", ""]
            i += 1
        elif line.lstrip().startswith(("```", "~~~")):
            fence = line.lstrip()[:3]
            j = i + 1
            while j < n and not lines[j].lstrip().startswith(fence):
                j += 1
            intro += lines[i:j + 1]
            i = j + 1
        elif re.match(r"\|.*\|\s*$", line) and i + 1 < n and re.match(r"\|[\s:|-]+\|\s*$", lines[i + 1]):
            names = cells(line)
            j = i + 2
            rows = []
            while j < n and lines[j].startswith("|"):
                end = row_end(lines, j, len(names))
                if end is None:
                    break
                rows.append(cells("\n".join(lines[j:end])))
                j = end
            if not rows:
                intro += lines[i:j]
            for row in rows:
                row += [""] * (len(names) - len(row))
                filled = [(names[k] if k < len(names) else f"Column {k + 1}", c) for k, c in enumerate(row) if c]
                if not filled:
                    continue
                state = next((s for _, c in filled for s, words in (("done", ("done", "closed")), ("dropped", ("dropped",)))
                              if c.lower() in words), state_here())
                key = filled[0][1] if len(filled) > 1 and len(filled[0][1]) <= 12 else ""
                main = filled[1][1] if key else filled[0][1]
                add((f"{key}. " if key else "") + short(main), "\n\n".join(f"{h}: {c}" if h else c for h, c in filled), state)
            if rows:
                heading = heads[-1] if heads else "the top"
                notes.append(f"the table under \"{heading}\" ({', '.join(x for x in names if x)}): {len(rows)} rows are items "
                             f"{len(items) - len(rows) + 1} to {len(items)}. If it is an index of other rows, not rows "
                             "itself, delete those files")
            i = j
        elif re.match(r"([-*+]|\d+[.)])\s+\S", line):
            j = i + 1
            while j < n:
                nxt = lines[j]
                if not nxt.strip():
                    k = j
                    while k < n and not lines[k].strip():
                        k += 1
                    if k < n and lines[k].startswith(("  ", "\t")):     # a blank line inside the item
                        j = k
                        continue
                    break
                if re.match(r"([-*+]|\d+[.)])\s+\S|#{1,6}\s|\|.*\|\s*$|```|~~~", nxt):
                    break
                j += 1
            body = "\n".join(lines[i:j]).rstrip()
            body = re.sub(r"\A([-*+]|\d+[.)])\s+", "", body)
            box = re.match(r"\[([ xX])\]\s+", body)
            state = state_here()
            if box:
                body = body[box.end():]
                state = "done" if box.group(1) in "xX" else state
            body = "\n".join(l[2:] if l.startswith("  ") else l for l in body.split("\n"))
            add(short(body.split("\n")[0]), body, state)
            i = j
        else:
            intro.append(line)
            i += 1
    out, blank = [], True
    for line in intro:                              # no two empty lines, none at the start
        if line.strip() or not blank:
            out.append(line)
        blank = not line.strip()
    for where, numbers in sections.items():
        if state_of(where) == "inbox" and re.search(r"\b(for|only|awaiting) pedro\b|\(pedro\)", where.split(" › ")[-1], re.I):
            notes.append(f"the section \"{where[:80]}\": items {numbers[0]} to {numbers[-1]} are in the inbox. One that "
                         "still waits for Pedro needs `needs_pedro`, a state and the six action lines")
    return items, "\n".join(out), notes


def state_of(where):
    return "dropped" if DROPPED.search(where) else "done" if DONE.search(where) else "inbox"


def row_end(lines, start, wide):
    """The line after a table row. A cell with several lines: the row ends where its last column is closed."""
    for end in range(start + 1, min(len(lines), start + 40) + 1):
        if re.search(r"(?<!\\)\|\s*$", lines[end - 1]) and (end == start + 1 or len(cells("\n".join(lines[start:end]))) >= wide):
            return end
        if end < len(lines) and re.match(r"\||#{1,6}\s|```|~~~", lines[end]):
            return None                              # the next row or section: this one never closes
    return None


def cells(line):
    return [c.strip().replace("\\|", "|") for c in re.split(r"(?<!\\)\|", line.strip().strip("|"))]


def short(text, limit=64):
    """The title of a row: its bold lead, else its first clause, else its first words. The full text is the body."""
    text = " ".join(text.split())
    bold = re.match(r"\*\*(.+?)\*\*", text)
    if bold:
        text = bold.group(1)
    text = re.sub(r"[`*_\[\]]", "", text).strip(" .:")
    if len(text) <= limit:
        return text or "row"
    cut = re.search(r"[.:;]\s| \(", text[24:limit])
    if cut:
        return text[:24 + cut.start()].strip(" .:;(")
    return text[:limit].rsplit(" ", 1)[0].strip(" ,;:(")


def squeeze(text):
    return re.sub(r"[\s|*#>`_\\-]+", "", text)


def lost_lines(old, new):
    """The lines of the old file with a word that is not in the new one. Marks and spaces do not count."""
    hay = squeeze(new)
    out = []
    for line in old.splitlines():
        if re.match(r"\|[\s:|-]+\|\s*$", line):
            continue
        parts = cells(line) if re.match(r"\|.*\|\s*$", line) else [re.sub(r"^\s*(\d+[.)]\s+)?(\[[ xX]\]\s+)?", "", line.lstrip("-*+ \t"))]
        if len(parts) == 1 and squeeze(parts[0]) not in hay:
            parts = cells(line)                      # one line of a table cell with several lines
        if any(squeeze(p) and squeeze(p) not in hay for p in parts):
            out.append(line.strip())
    return out


# ---------- small tools ----------

def log_entry(text, title, what):
    """One new entry at the top of a changelog, in its own format: a table, [Unreleased], or dated heads."""
    today = datetime.date.today()
    row = re.search(r"(?m)^\|.*\|[ \t]*\n\|[ \t:|-]+\|[ \t]*\n", text)
    head = re.search(r"(?m)^## ", text)
    if row and (not head or row.start() < head.start()):       # a table, newest first
        names = cells(row.group(0).splitlines()[0])
        rest = text[row.end():].splitlines()
        first = cells(rest[0]) if rest and rest[0].startswith("|") else []
        date = f"{today.day} {today:%b %Y}" if first and re.match(r"\d{1,2} [A-Z][a-z]{2} \d{4}", first[0]) else today.isoformat()
        wide = max(range(1, len(names)), key=lambda k: len(first[k]) if k < len(first) else 0) if len(names) > 1 else 0
        new = [""] * len(names)
        new[0] = date
        new[wide] = (new[wide] + " " + what).strip()
        if wide > 1:
            new[1] = title
        text = text[:row.end()] + "| " + " | ".join(new) + " |\n" + text[row.end():]
    elif re.search(r"(?m)^## \[Unreleased\][ \t]*$", text):          # keep a changelog: release.py reads this section
        at = re.search(r"(?m)^## \[Unreleased\][ \t]*\n?", text).end()
        gap = "" if text[at:at + 1] in ("", "\n") else "\n"
        text = text[:at].rstrip("\n") + f"\n\n### Changed\n- {title[0].upper() + title[1:]}. {what}\n" + gap + text[at:]
    elif head:
        first = text[head.start():].splitlines()[0]
        style = re.match(r"## (\d{1,2} [A-Z][a-z]{2} \d{4}|\d{4}-\d\d-\d\d)(\s*[·:—–-]\s*)", first)
        date = f"{today.day} {today:%b %Y}" if style and not style.group(1)[:4].isdigit() else today.isoformat()
        entry = f"## {date}{style.group(2) if style else ' · '}{title}\n\n- {what}\n\n"
        text = text[:head.start()] + entry + text[head.start():]
    else:
        text = text.rstrip("\n") + f"\n\n## {today.isoformat()} · {title}\n\n- {what}\n"
    return text


def probes(glob):
    return [glob.replace("**", "x/y.txt").replace("*", "x")]


def shorten(names, limit=12):
    return ", ".join(names[:limit]) + (f" and {len(names) - limit} more" if len(names) > limit else "")


def strip_comments(text):
    return "\n".join(l for l in text.splitlines() if not l.lstrip().startswith(("#", "//", "*", "/*")))


def set_field(text, table, key, value):
    """Set `key = "value"` in `[table]` of a TOML text and keep each other line. The old value goes to a comment."""
    lines, inside, done = text.split("\n"), False, False
    for n, line in enumerate(lines):
        head = re.match(r"\s*\[([^\]]+)\]", line)
        if head:
            if inside and not done:
                lines.insert(n, f'{key} = "{value}"')
                done = True
            inside = head.group(1).strip() == table
        elif inside and re.match(rf"\s*{re.escape(key)}\s*=", line):
            old = re.match(rf"\s*{re.escape(key)}\s*=\s*(\"(?:[^\"\\]|\\.)*\"|'[^']*')", line)
            if old and old.group(1)[1:-1] == value:
                return text
            was = old.group(1)[1:-1] if old and old.group(1)[1:-1] else ""
            lines[n] = f'{key} = "{value}"' + (f"   # was: {was[:120]}" if was else "")
            done = True
            break
    if not done:
        lines += ([] if inside else ["", f"[{table}]"]) + [f'{key} = "{value}"']
    return "\n".join(lines)


def set_script(raw, name, value):
    """One script of package.json, as text: each other byte of the file stays."""
    line = f"{json.dumps(name)}: {json.dumps(value)}"
    have = re.search(rf"(?m)^([ \t]*){re.escape(json.dumps(name))}\s*:\s*\"(?:[^\"\\]|\\.)*\"", raw)
    block = re.search(r"\"scripts\"\s*:\s*\{[ \t]*\n([ \t]*)", raw)
    if have:
        return raw[:have.start()] + have.group(1) + line + raw[have.end():]
    if block:
        return raw[:block.end()] + line + ",\n" + block.group(1) + raw[block.end():]
    data = json.loads(raw)
    data.setdefault("scripts", {})[name] = value
    return json.dumps(data, indent=2, ensure_ascii=False) + "\n"


def no_token(text):
    """`persist-credentials: false` for each checkout. Return (text, how many were added, lines that a person must judge)."""
    later = re.search(r"git (push|fetch|pull|submodule)\b|auto-commit|create-pull-request|gh-pages|submodules:", strip_comments(text))
    lines, added, asks, n = text.split("\n"), 0, [], 0
    while n < len(lines):
        hit = USES.match(lines[n])
        if hit and hit.group(2).lower() == "actions/checkout":
            key = lines[n].index("uses:")
            start = n
            while start and not (lines[start].startswith(" " * (key - 2) + "- ")):
                start -= 1
            end = n + 1
            while end < len(lines) and (not lines[end].strip() or len(lines[end]) - len(lines[end].lstrip()) >= key):
                end += 1
            block = lines[start:end]
            with_ = next((start + i for i, l in enumerate(block) if re.match(rf"[ -]{{{key}}}with:\s*(#.*)?$", l)), None)
            inline = any(re.match(rf"[ -]{{{key}}}with:\s*\{{", l) for l in block)
            if any("persist-credentials" in l for l in block):
                pass
            elif later or inline:
                asks.append(n + 1)
            else:
                new = [" " * (key + 2) + "persist-credentials: false"]
                at = with_ + 1 if with_ is not None else n + 1
                lines[at:at] = new if with_ is not None else [" " * key + "with:"] + new
                added += 1
        n += 1
    return "\n".join(lines), added, asks


USES = re.compile(r"(\s*(?:-\s+)?uses:\s*)([^@\s#]+)@([^\s#]+)")


def known_pins():
    """(action, major version) to (commit, version): the pins in the toolkit's own workflows. The newest of a major wins."""
    found = {}
    files = [*(TOOLKIT / "guard" / "files" / ".github" / "workflows").glob("*.yml"), TOOLKIT / "workflows" / "full-nightly.yml",
             TOOLKIT / "release" / "release.yml", TOOLKIT / "design" / "design-baselines.yml",
             *(TOOLKIT / "template" / "files" / ".github" / "workflows").glob("*.yml")]
    for path in files:
        text = path.read_text(encoding="utf-8") if path.is_file() else ""
        for name, sha, version in re.findall(r"uses:\s*([^@\s]+)@([0-9a-f]{40})\s+#\s*(v\d+(?:\.\d+)*)", text):
            key = (name.lower(), version[1:].split(".")[0])
            order = tuple(int(x) for x in version[1:].split("."))
            if key not in found or order > found[key][2]:
                found[key] = (sha, version, order)
    return found


def main(argv=None):
    p = argparse.ArgumentParser(prog="adopt.py", description=__doc__.splitlines()[0])
    p.add_argument("repo")
    p.add_argument("--source", default=SOURCE, help="what copier renders: gh:apcanario/toolkit, or a clone of it")
    p.add_argument("--vcs-ref", help="default: the commit of this toolkit (it must be on GitHub for the default source)")
    p.add_argument("--on-main", action="store_true", help="do not stop when the repo is on main")
    p.add_argument("--no-guard", action="store_true", help="write no guard file: a session with the deny rules cannot")
    p.add_argument("--log", nargs=2, metavar=("TITLE", "TEXT"), help="write only one changelog entry")
    a = p.parse_args(argv)
    repo = pathlib.Path(a.repo).resolve()
    if not (repo / ".git").exists():
        p.error("give the folder of a git repo")
    head = subprocess.run(["git", "-C", str(TOOLKIT), "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
    run = Run(repo, a.source, a.vcs_ref or head or "main", guarded=not a.no_guard)
    if a.log:
        name = (run.profile().get("paths") or {}).get("changelog") or "docs/CHANGELOG.md"
        if not run.read(name).strip():
            p.error(f"{name} is empty or missing")
        run.write(name, log_entry(run.read(name), *a.log))
        return 0
    branch = run.git("branch", "--show-current")
    if branch in ("main", "master") and not a.on_main:
        p.error(f"the repo is on {branch}: `git switch -c restructure/P12` first (or --on-main for a scratch copy)")
    run.template()
    run.guard()
    run.board()
    run.gate_toml()
    run.profile_fields()
    run.scripts()
    run.small_files()
    run.release()
    run.listing()
    run.deploy()
    run.changelog()
    return run.report(0, run.checks())


if __name__ == "__main__":
    sys.exit(main())
