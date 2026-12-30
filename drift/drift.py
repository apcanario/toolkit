#!/usr/bin/env python3
"""Compare the main branch of each repo with the standard, and write one page. Standard library, Python 3.11+.

    drift.py --config <file.toml>                 print the page
    drift.py --config <file.toml> --write         write it to `page` of the config
    drift.py --config <file.toml> --fix <folder>  repair router text, rule for text, CLAUDE.md and deploy filter in a checkout

Options: --dir name=folder (read a folder instead of main of that repo, e.g. a scratch copy), --only name,
--toolkit <folder> (the toolkit whose guard is the standard; default: this one). Config: see README.md.
"""
import argparse
import datetime
import difflib
import hashlib
import importlib.util
import json
import pathlib
import re
import subprocess
import sys
import tempfile
import tomllib

TOOLKIT = pathlib.Path(__file__).resolve().parent.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(TOOLKIT / "gate"))
from gate import glob_re  # noqa: E402  the same globs as the gate

VAULT = "apcanario/personal-assistant-vault"
ROOT_FILES = ("AGENTS.md", "CLAUDE.md", ".copier-answers.yml", "design/tokens.json", "tools/tokens.mjs", "package.json")
FOLDERS = (".agent/", ".agents/", ".claude/", ".github/", "scripts/guard/", "scripts/release/", "backlog/")
HEAD = "## How work runs here"
# In each repo word for word, in the router text or as a line of its own. Pedro, 30 December 2026.
TEXT_RULE = ("All text for Pedro follows the Minto Pyramid Principle: the main point first, then at most three points "
             "that do not overlap, then the proof under each.")
NEAR, FAULT = 240, 300              # seconds of the check of a pull request, corrected for a slow machine (guard.py has the same)
LAST = 5                            # so many checks are read. One over the limit can be chance, two are a fault
COPIER = "9.19.1"
PROBES = {"docs": ["docs/x.txt"], "portfolio": ["portfolio/x.txt"], "design": ["design/x.json"],
          ".agent": [".agent/x"], ".agents": [".agents/x"], ".claude": [".claude/x"], "md": ["x.md", "src/x.md"],
          # what an update of the guard, of the template or of the board writes: no build reads it
          "guard": ["scripts/guard/x.py", ".github/workflows/gate.yml", ".github/workflows/guard.yml"],
          "answers": [".copier-answers.yml"], "dependabot": [".github/dependabot.yml"], "backlog": ["backlog/x.txt"],
          "release": ["scripts/release/x.py", ".github/workflows/release.yml"]}
IGNORE = {"md": ["**/*.md"], "guard": ["scripts/guard/**", ".github/workflows/gate.yml", ".github/workflows/guard.yml"],
          "answers": [".copier-answers.yml"], "dependabot": [".github/dependabot.yml"],
          "release": ["scripts/release/**", ".github/workflows/release.yml"]}
IGNORE = {k: IGNORE.get(k, [f"{k}/**"]) for k in PROBES}
WHAT = {"md": "a Markdown file", "guard": "an update of the guard", "answers": ".copier-answers.yml",
        "dependabot": ".github/dependabot.yml", "release": "an update of the release path"}
ON_PURPOSE = ("nightly", "deploy")          # what a repo may call intended in its own .agent/profile.toml
DEPLOYS = re.compile(r"deploy-pages|gh release create|action-gh-release|upload-google-play|fastlane supply|"
                     r"wrangler|firebase deploy|gradlew[^\n]*(bundle|assemble)")
FIELDS = {"type": str, "skills": list, "commands.check": str, "commands.gate": str, "commands.full": str,
          "paths.spec": str, "paths.backlog": str, "paths.changelog": str, "paths.next": str,
          "budget.full_minutes": int, "budget.code_lines": int}
WORST = ("guard", "template", "release", "deploy", "time", "nightly", "router", "text", "claude", "profile", "skills", "hook")


class NotChecked(Exception):
    """It could not be read, so nothing is said about it."""


def run(argv, **kw):
    try:
        return subprocess.run(argv, capture_output=True, **kw)
    except OSError as e:
        raise NotChecked(f"{argv[0]}: {e.strerror}") from e


def short(data):
    lines = data.decode("utf-8", "replace").strip().splitlines()
    return (lines[-1] if lines else "no message")[:120]


def gh(path):
    got = run(["gh", "api", path])
    if got.returncode:
        code = re.search(rb"HTTP (\d+)", got.stderr)
        raise NotChecked(f"GitHub answered {code.group(1).decode()}" if code else short(got.stderr))
    return json.loads(got.stdout)


# ---------- reading main: each reader returns {path: bytes} of the files that are compared ----------

def wanted(path, only):
    if only and not any(path == o or (o.endswith("/") and path.startswith(o)) for o in only):
        return False
    if path.rsplit("/", 1)[-1] == "tokens.css":       # install.py --check: is the CSS built from the token file?
        return not path.startswith(("docs/", "node_modules/")) and "/node_modules/" not in path
    return path in ROOT_FILES or path.startswith(FOLDERS)


def read_dir(folder):
    folder = pathlib.Path(folder)
    if not folder.is_dir():
        raise NotChecked("no such folder")
    paths = ((p.relative_to(folder).as_posix(), p) for p in folder.rglob("*") if p.is_file())
    return {n: p.read_bytes() for n, p in paths if wanted(n, None)}


def read_git(url):
    """A clone with no file contents and no checkout: only the files that are compared are fetched."""
    with tempfile.TemporaryDirectory() as tmp:
        got = run(["git", "clone", "-q", "--depth", "1", "--filter=blob:none", "--no-checkout", url, tmp])
        if got.returncode:
            raise NotChecked("git clone: " + short(got.stderr))
        names = run(["git", "-C", tmp, "-c", "core.quotepath=off", "ls-tree", "-r", "--name-only", "HEAD"])
        if names.returncode:
            raise NotChecked("main is empty")
        out = {}
        for name in names.stdout.decode("utf-8").splitlines():
            if not wanted(name, None):
                continue
            blob = run(["git", "-C", tmp, "cat-file", "blob", "HEAD:" + name])
            if blob.returncode:
                raise NotChecked(f"git could not read {name}")
            out[name] = blob.stdout
        return out


def read_api(repo, only, api):
    """The contents API: for a repo of which nothing but the listed paths may be opened."""
    import base64
    out = {}

    def walk(path):
        for e in api(f"repos/{repo}/contents/{path}".rstrip("/")):
            name = e["path"] + ("/" if e["type"] == "dir" else "")
            if e["type"] == "dir":
                if any(f.startswith(name) or name.startswith(f) for f in FOLDERS) and (
                        not only or any(o.startswith(name) or name.startswith(o) for o in only)):
                    walk(e["path"])
            elif wanted(name, only):
                out[name] = base64.b64decode(api(f"repos/{repo}/contents/{name}")["content"])
    walk("")
    return out


# ---------- the comparisons: each returns a list of (kind, key, text, repair) ----------

def text(files, name):
    return files.get(name, b"").decode("utf-8", "replace").replace("\r\n", "\n")


def digest(block):
    return hashlib.sha256(block.encode()).hexdigest()[:8]


def public(router_text):
    """The router text as a repo has it: a public repo does not name the private one that holds the process."""
    return router_text.replace(f"`{VAULT}`", "the vault").replace(VAULT, "the vault")


def router_block(agents):
    """The router section of AGENTS.md: from its heading to the next empty line or heading."""
    lines = agents.splitlines()
    start = next((i for i, l in enumerate(lines) if l.startswith(HEAD)), None)
    if start is None:
        return None
    end = next((i for i in range(start + 1, len(lines)) if not lines[i].strip() or lines[i].startswith("#")), len(lines))
    return "\n".join(lines[start:end]).rstrip()


def router(files, standard):
    if "AGENTS.md" not in files:
        return [("router", "router", "AGENTS.md is missing", "")]
    have, want = router_block(text(files, "AGENTS.md")), standard.strip()
    if have is None:
        return [("router", "router", "AGENTS.md has no router text", "fix")]
    if digest(have) == digest(want):
        return []
    what = "a line was added or removed"
    for a, b in zip(want.splitlines(), have.splitlines()):
        if a != b:
            x, y = a.split(), b.split()
            op = next(o for o in difflib.SequenceMatcher(None, x, y).get_opcodes() if o[0] != "equal") \
                if x != y else ("", 0, 0, 0, 0)
            rule = re.match(r"(\d+)\.", a)
            what = (f"{'rule ' + rule.group(1) if rule else 'the heading'}: "
                    f"“{' '.join(y[op[3]:op[4]])[:40]}” where the standard says “{' '.join(x[op[1]:op[2]])[:40]}”")
            break
    return [("router", "router", f"router text changed, {what} (hash {digest(have)}, standard {digest(want)})", "fix")]


def text_rule(files):
    """Is the rule for text a line of AGENTS.md, with or without a list mark?"""
    if "AGENTS.md" not in files:
        return [("text", "text", "AGENTS.md is missing, and the rule for text (Minto Pyramid Principle) with it", "")]
    if re.search(rf"(?m)^(?:\d+\. |- )?{re.escape(TEXT_RULE)}[ \t]*$", text(files, "AGENTS.md")):
        return []
    return [("text", "text", "AGENTS.md does not have the rule for text (Minto Pyramid Principle), word for word", "fix")]


def claude_md(files):
    have = text(files, "CLAUDE.md").strip()
    if have == "@AGENTS.md":
        return []
    if not have:
        return [("claude", "claude", "CLAUDE.md is missing", "fix")]
    return [("claude", "claude", "CLAUDE.md is not the one line @AGENTS.md: move its text to AGENTS.md", "")]


def version_of(toolkit):
    """The version of the toolkit whose template is the standard."""
    return json.loads((toolkit / "package.json").read_text(encoding="utf-8"))["version"]


# what `copier update` renders or runs. The rest of template/ (README, adopt.py, the tests) never reaches a product.
TEMPLATE = ("copier.yml", "template/files", "template/tasks.py")
# Of these, what template/carry.py wrote: a new product gets it, an update does not bring it (guard() and release() look at theirs).
CARRIED = re.compile(r"template/files/(scripts/|\.claude/|\.gitleaks\.toml$|\{% if [^/]* %\}package-lock\.json|\.agent/(gate\.py|board\.py|guard\.lock)$"
                     r"|\.github/dependabot\.yml$|\.github/workflows/(\{% if kind != '\w+' %\})?(gate|guard|release|design-baselines)\.yml"
                     r"|\{% if [^/]* %\}(look\{% endif %\}/|\.\{% endif %\}/(lib/|\{% if engines %\}engines|src/\{% if look == '(\w+' %\}fonts|(?!none)\w+' %\}tokens\.css))))")


def template(files, toolkit):
    """The commit that `copier` wrote in .copier-answers.yml against this toolkit: does a file of TEMPLATE differ?"""
    hit = re.search(r"(?m)^_commit:\s*['\"]?([^'\"\s]+)", text(files, ".copier-answers.yml"))
    if not hit:
        return [("template", "template", ".copier-answers.yml names no template commit", "template")]
    have = hit.group(1)
    got = subprocess.run(["git", "-C", str(toolkit), "diff", "--name-only", "-z", "--no-renames", have, "HEAD", "--", *TEMPLATE],
                         capture_output=True, text=True)
    if got.returncode == 0 and all(CARRIED.match(n) for n in got.stdout.split("\0") if n):
        return []
    if got.returncode:
        raise NotChecked(f"template: the toolkit at {toolkit} does not have commit {have} (clone it with its full history)")
    return [("template", "template", f"template {have} is behind the toolkit's commit", "template")]


def release(files, toolkit):
    """The release files against toolkit release/. Return (findings, words when the profile says there is none)."""
    sys.path.insert(0, str(toolkit / "release"))
    from release import FILES
    from_guard = load_guard(toolkit)
    data = profile_of(files) or {}
    cfg = data.get("release", {})
    if not isinstance(cfg, dict):
        return [("release", "release", "[release] in .agent/profile.toml is not a table", "")], ""
    there = [n for n in FILES if n in files]
    if not cfg.get("enabled", data.get("type") != "data"):
        why = "[release].enabled = false" if "enabled" in cfg else 'type = "data"'
        if there:                                     # a release that is off must have nothing that can still run
            return [("release", "release", f"the release is off ({why}), and its files are there: "
                     f"{', '.join(n.rsplit('/', 1)[1] for n in there)}", "")], ""
        return [], f"no release. On purpose: {why} in .agent/profile.toml"
    # a repo that has neither the template nor one of the files has not taken the path yet
    if ".copier-answers.yml" not in files and not there:
        return [], "release: not yet adopted (release/README.md)"
    table = data.get("on_purpose")
    said = table.get("release") if isinstance(table, dict) else None
    if said and not there and "release" not in data:  # a site or a data repo: adopt.py writes the reason
        return [], f"no release. On purpose, says the repo's profile: {said}"
    bad = {"missing": [n for n in FILES if n not in files],
           "changed": [n for n, src in FILES.items() if n in files
                       and from_guard.digest(files[n]) != from_guard.digest((toolkit / "release" / src).read_bytes())]}
    return [("release", "release", f"release files {word}: {', '.join(n.rsplit('/', 1)[1] for n in names)}", "release")
            for word, names in bad.items() if names], ""


def load_guard(toolkit):
    """guard.py, for its hash: the commit of a pinned action does not count, Dependabot moves it."""
    spec = importlib.util.spec_from_file_location("guard", toolkit / "guard" / "files" / "scripts" / "guard" / "guard.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def profile_of(files):
    try:
        return tomllib.loads(text(files, ".agent/profile.toml"))
    except tomllib.TOMLDecodeError:
        return None


def profile(files):
    edit = "edit .agent/profile.toml"
    if ".agent/profile.toml" not in files:
        return [("profile", "profile", ".agent/profile.toml is missing", "")]
    data = profile_of(files)
    if data is None:
        return [("profile", "profile", ".agent/profile.toml is not valid TOML", edit)]
    bad = []
    for name, kind in FIELDS.items():
        value = data
        for part in name.split("."):
            value = value.get(part) if isinstance(value, dict) else None
        if value is None:
            bad.append(f"{name} is missing")
        elif not isinstance(value, kind) or (name == "type" and value not in ("code", "text", "data")):
            bad.append(f"{name} has a wrong value")
    return [("profile", "profile", "profile: " + ", ".join(bad), edit)] if bad else []


def push_filter(flow):
    """The `on.push` of a workflow: None when a push to main does not start it, else {paths, paths-ignore}."""
    lines = [l for l in flow.splitlines() if l.strip() and not l.lstrip().startswith("#")]
    at = next((i for i, l in enumerate(lines) if re.match(r"['\"]?on['\"]?:", l)), None)
    if at is None:
        return None
    inline = lines[at].split(":", 1)[1].split("#")[0].strip()
    if inline:
        return {} if re.search(r"\bpush\b", inline) else None
    block = []
    for line in lines[at + 1:]:
        if not line.startswith((" ", "-")):
            break
        block.append(line)
    push = next((i for i, l in enumerate(block) if re.match(r"\s+(- )?push\b", l)), None)
    if push is None:
        return None
    depth = len(block[push]) - len(block[push].lstrip())
    keys, key = {}, None
    for line in block[push + 1:]:
        indent = len(line) - len(line.lstrip())
        item = re.match(r"\s*-\s+['\"]?([^'\"#]+?)['\"]?\s*(#.*)?$", line)
        if item and indent >= depth and key:
            keys[key].append(item.group(1))
            continue
        if indent <= depth:
            break
        key, _, rest = line.strip().partition(":")
        keys[key] = re.findall(r"[^\[\]'\",\s]+", rest.split(" #")[0])
    if "branches" in keys and not any(glob_re(b).fullmatch("main") for b in keys["branches"]):
        return None
    if "tags" in keys and "branches" not in keys:
        return None
    return keys


def starts(filters, path):
    def hit(glob):
        return bool(glob_re(glob).fullmatch(path))
    if "paths-ignore" in filters:
        return not any(hit(g) for g in filters["paths-ignore"])
    if "paths" not in filters:
        return True
    found = False
    for g in filters["paths"]:
        if hit(g.lstrip("!")):
            found = not g.startswith("!")
    return found


def deploy_flows(files):
    for name in sorted(files):
        if re.match(r"\.github/workflows/[^/]+\.ya?ml$", name):
            filters = push_filter(text(files, name))
            if filters is not None and DEPLOYS.search(text(files, name)):
                yield name, filters


def deploy(files):
    out = {}
    for name, filters in deploy_flows(files):
        for key, probes in PROBES.items():
            if any(starts(filters, p) for p in probes):
                out.setdefault(key, []).append((name.rsplit("/", 1)[1], "paths" in filters))
    found = []
    for key, flows in out.items():
        what = WHAT.get(key, f"a file in {key}/")
        found.append(("deploy", f"deploy:{key}", f"{what} starts a deploy ({', '.join(f for f, _ in flows)})",
                      "" if any(inc for _, inc in flows) else "fix"))
    return found


def guard_check(files, toolkit):
    """guard/install.py --check on a copy of the files, so that there is one comparison, not two."""
    with tempfile.TemporaryDirectory() as tmp:
        materialise(files, tmp)
        (pathlib.Path(tmp) / ".git").mkdir()
        got = run([sys.executable, str(toolkit / "guard" / "install.py"), tmp, "--check"])
        out = got.stdout.decode("utf-8", "replace").splitlines()
        if got.returncode == 0:
            return []
        if not out or not all(l.startswith(("MISSING  ", "CHANGED  ")) for l in out):
            raise NotChecked("install.py --check: " + short(got.stderr or got.stdout))
    repair = "guard"
    settings = [l for l in out if ".claude/settings.json:" in l]
    found = []
    for word in ("CHANGED", "MISSING"):
        names = [l.split("  ", 1)[1].rsplit("/", 1)[-1] for l in out if l.startswith(word) and l not in settings]
        if names:
            more = f" and {len(names) - 3} more" if len(names) > 3 else ""
            found.append(("guard", "guard", f"guard files {word.lower()}: {', '.join(names[:3])}{more}", repair))
    if settings:
        found.append(("guard", "guard", f"guard: {len(settings)} settings missing in .claude/settings.json", repair))
    return found


def materialise(files, folder):
    for name, data in files.items():
        path = pathlib.Path(folder) / name
        if ".." in path.parts:
            raise NotChecked(f"unsafe path {name}")
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)


def skills(files, tool):
    """The vault's own sync tool says whether the copies are equal to their source."""
    if profile_of(files) is None or ".agent/profile.toml" not in files:
        return []
    with tempfile.TemporaryDirectory() as tmp:
        materialise(files, tmp)
        got = run([sys.executable, str(tool), "check", tmp])
    if got.returncode == 0:
        return []
    bad = [l[7:] for l in got.stdout.decode("utf-8", "replace").splitlines() if l.startswith("DRIFT: ")]
    if not bad:
        raise NotChecked("skills check: " + short(got.stderr or got.stdout))
    names = sorted({m for b in bad for m in re.findall(r"\.(?:claude|agents)/skills/([\w.-]+)", b)})
    what = f"skill copies differ from the vault: {', '.join(names)}" if names else f"skills lock: {bad[0]}"
    return [("skills", "skills", what, "skills")]


def hook(files):
    try:
        entries = json.loads(text(files, ".claude/settings.json") or "{}").get("hooks", {}).get("SessionStart", [])
        commands = [h.get("command", "") for e in entries for h in e.get("hooks", [])]
    except (ValueError, AttributeError, TypeError):
        return [("hook", "hook", ".claude/settings.json is not valid", "")]
    if not commands:
        return [("hook", "hook", "no SessionStart hook in .claude/settings.json", "")]
    scripts = [s for c in commands for s in re.findall(r"(?:\.claude/hooks|scripts/guard)/[\w.-]+", c)]
    gone = sorted({s for s in scripts if s not in files})
    return [("hook", "hook", f"SessionStart hook calls a file that is missing: {', '.join(gone)}", "")] if gone else []


def nightly(files, toolkit=TOOLKIT):
    """A repo with the guard and no nightly run: every check must then be in the row gate, and the repo says so.

    A copy of the workflow is compared with the toolkit's; the commit of the toolkit and the pins of actions do not count."""
    name = ".github/workflows/full-nightly.yml"
    if name in files:
        digest_of = load_guard(toolkit).digest
        have, want = (digest_of(re.sub(rb"(?m)^(\s*TOOLKIT_REF:).*$", rb"\1", body.replace(b"\r\n", b"\n")))
                      for body in (files[name], (toolkit / "workflows" / "full-nightly.yml").read_bytes()))
        return [] if have == want else [("nightly", "nightly", "full-nightly.yml is not the toolkit's: take the new copy "
                "(`template/tasks.py nightly`, in the repo), or say why it is your own in `.agent/profile.toml`: "
                "`[on_purpose]` `nightly = \"<reason>\"`", "")]
    if ".github/workflows/gate.yml" not in files:
        return []
    return [("nightly", "nightly", "no full-nightly.yml: add it (`template/tasks.py nightly`, or `workflows/`), or say "
             "why not in `.agent/profile.toml`: `[on_purpose]` `nightly = \"<reason>\"`", "")]


def own_purpose(files):
    """`[on_purpose]` of the repo's profile: only the kinds in ON_PURPOSE; the rest stands in the config alone."""
    table = (profile_of(files) or {}).get("on_purpose")
    if not isinstance(table, dict):
        return {}
    return {k: v for k, v in table.items() if isinstance(v, str) and v.strip() and k.split(":")[0] in ON_PURPOSE}


# ---------- time ----------

def seconds_between(start, end):
    a, b = (datetime.datetime.fromisoformat(x.replace("Z", "+00:00")) for x in (start, end))
    return int((b - a).total_seconds())


def spell(seconds):
    return f"{seconds} s" if seconds < 90 else f"{round(seconds / 60)} min"


def ended(run):
    return run.get("conclusion") in ("success", "failure")


def last_runs(repo, flow, api, more="", count=10):
    return api(f"repos/{repo}/actions/workflows/{flow}/runs?status=completed{more}&per_page={count}")["workflow_runs"]


def work_time(run, jobs, last="gate"):
    """Seconds of work of a run with no correction: the plan, the longest machine, the last job. None: no verdict.

    Between the plan and the last job all jobs are taken as beside each other: the API does not say which waits for which."""
    since = run.get("run_started_at") or ""
    took = {}
    for j in jobs:
        if j.get("started_at") and j.get("completed_at") and j.get("conclusion") != "skipped" \
                and not (since and seconds_between(since, j["completed_at"]) < 0):
            took[j["name"]] = max(0, seconds_between(j["started_at"], j["completed_at"]))
    if last not in took:
        return None
    others = {n: s for n, s in took.items() if n not in (last, "gate plan")}
    name = max(others, key=others.get, default=last)
    return took.get("gate plan", 0) + others.get(name, 0) + took[last], name


def said_time(notes):
    """The notice `gate-seconds` of guard.py: {seconds, code, work, corrected, longest}. A guard before v0.31.0 writes less."""
    line = next((n.get("message") or "" for n in notes if n.get("title") == "gate-seconds"), "")
    head, _, longest = line.partition(" longest=")
    got = dict(w.split("=", 1) for w in head.split() if "=" in w)
    return {**{k: int(v) for k, v in got.items() if v.isdigit()}, "code": got.get("code", ""), "longest": longest.strip()}


def check_time(repo, flow, last, api, limit=FAULT):
    """The check of a pull request, from the last run of each of the last five pull requests that ran a test.

    None: no pull request yet, or only docs. NotChecked: there are runs, and none of them says the time; the reason is in it.

    {took: the second longest of them, for a small change runs few tests and must not hide a long check, and one slow run
    must not make a fault; middle, most; corrected: all of them have the correction; runs; longest: its step or machine}"""
    found, seen, not_read, docs = [], set(), [], False

    def skip(why):
        not_read.extend([why] * (why not in not_read))
    for run in last_runs(repo, flow, api, "&event=pull_request", 30):
        if (run.get("head_branch") or run["id"]) in seen:      # five pushes of one pull request say the same thing five times
            continue
        if not ended(run):
            skip("stopped")
            continue
        if run.get("run_attempt", 1) != 1:                     # it mixes the times of two
            skip("a second attempt")
            continue
        jobs = api(f"repos/{repo}/actions/runs/{run['id']}/jobs?per_page=100")["jobs"]
        plain = work_time(run, jobs, last)
        if not plain:
            skip(f"without a job `{last}`")
            continue
        if run["conclusion"] == "failure" and plain[0] <= limit:                     # it can have stopped early
            skip("red")
            continue
        verdict = next(j for j in jobs if j["name"] == last)
        said = said_time(api(f"repos/{repo}/check-runs/{verdict['id']}/annotations")) if "id" in verdict else {}
        if said.get("code") == "false":                        # only docs: it says nothing about the tests
            docs = True
            continue
        fair = said.get("corrected")
        found.append((fair or plain[0], fair is not None, said.get("longest") or plain[1]))
        seen.add(run.get("head_branch") or run["id"])
        if len(found) == LAST:
            break
    if not found and not_read and not docs:
        raise NotChecked(f"each of the last runs of {flow} is {' or '.join(not_read)}")
    if not found:
        return None
    found.sort(reverse=True)
    second = found[min(1, len(found) - 1)]
    return {"took": second[0], "middle": found[(len(found) - 1) // 2][0], "most": found[0][0],
            "corrected": all(f[1] for f in found), "runs": len(found), "longest": second[2]}


def exact(seconds):
    return f"{seconds // 60} min {seconds % 60:02d} s"


def times(repo, files, api, check=None):
    """Return (words for the row, findings, what was not checked, the time of the check or None).

    `check` of the config: a repo whose check is not gate.yml, as {flow = "ci.yml", job = "check", limit = 10}."""
    words, found, unknown, took = [], [], [], None
    check = check or {}
    flow, last, limit = check.get("flow", "gate.yml"), check.get("job", "gate"), check.get("limit", FAULT // 60) * 60
    near = limit * NEAR // FAULT
    try:
        if check and f".github/workflows/{flow}" not in files:
            raise NotChecked(f"the config names {flow}, and the repo has no such workflow")
        took = check_time(repo, flow, last, api, limit) if f".github/workflows/{flow}" in files else None
        value = "none yet"
        if took:
            state = "FAULT" if took["took"] > limit else "near" if took["took"] > near else ""
            took |= {"limit": limit, "state": state}
            value = exact(took["took"])
            if state == "FAULT":
                found.append(("time", "time:gate", f"the check takes {exact(took['took'])}, the limit is {limit // 60} min: "
                              f"a fault to repair. Longest: {took['longest']}", "faster:" + took["longest"]))
    except NotChecked as e:
        value = "not checked"
        unknown.append(f"check time: {e}")
    words.append(f"check {value}")
    budget = ((profile_of(files) or {}).get("budget") or {}).get("full_minutes") or 0
    value = "none yet"
    try:
        runs = [r for r in last_runs(repo, "full-nightly.yml", api) if ended(r)] if ".github/workflows/full-nightly.yml" in files else []
        if runs:
            full = seconds_between(runs[0]["run_started_at"], runs[0]["updated_at"])
            value = spell(full) + (" (failed)" if runs[0]["conclusion"] == "failure" else "")
            if budget and full > budget * 60:
                found.append(("time", "time:full", f"last full run took {spell(full)} (budget {budget} min)", "prune:the full run"))
    except NotChecked as e:
        value = "not checked"
        unknown.append(f"full run time: {e}")
    words.append(f"full run {value}")
    return " · ".join(words), found, unknown, took


# ---------- one repo ----------

def check_repo(entry, cfg, folder=None, api=gh, toolkit=TOOLKIT):
    name, owner = entry["name"], cfg["owner"]
    row = {"name": name, "found": [], "purpose": [], "unknown": [], "notes": [], "times": "", "check": None, "skip": entry.get("skip")}
    if row["skip"]:                                               # out of scope: nothing is read
        return row
    try:
        if folder:
            files = read_dir(folder)
        elif entry.get("read") == "api":
            files = read_api(f"{owner}/{name}", entry.get("only"), api)
        else:
            files = read_git(cfg.get("url", "https://github.com/{owner}/{name}").format(owner=owner, name=name))
        if not files:
            raise NotChecked("none of the files was found on main")
    except (NotChecked, OSError) as e:
        row["unknown"].append(str(e))
        return row

    checks = [lambda: text_rule(files)]                           # also in a repo that has not taken the process
    waits = entry.get("waits")
    if waits:
        row["notes"].append(f"not yet adopted: {waits}")
    else:
        checks += [lambda: router(files, cfg["router_text"]), lambda: claude_md(files), lambda: profile(files),
                   lambda: skills(files, cfg["skills_tool"]), lambda: hook(files)]
        adopted = entry.get("guard") or any(n.startswith("scripts/guard/") or n == ".agent/guard.lock" for n in files)
        if adopted:
            checks.append(lambda: guard_check(files, toolkit))
        else:
            row["notes"].append(f"guard: not yet adopted ({cfg['guard_waits']})")
        if ".copier-answers.yml" in files:
            checks.append(lambda: template(files, toolkit))
        elif not entry.get("only"):
            row["notes"].append(f"template: not yet adopted ({cfg['guard_waits']})")
    checks += [lambda: deploy(files), lambda: nightly(files, toolkit)]

    def released():
        found, words = release(files, toolkit)
        if words:
            (row["purpose"] if "On purpose" in words else row["notes"]).append(words)
        return found

    if not waits:
        checks.append(released)
    found = []
    for check in checks:
        try:
            found += check()
        except NotChecked as e:
            row["unknown"].append(str(e))
    row["times"], slow, unknown, row["check"] = times(f"{owner}/{name}", files, api, entry.get("check"))
    row["unknown"] += unknown
    purpose, own = entry.get("on_purpose", {}), own_purpose(files)
    for f in found + slow:
        reason = purpose.get(f[1]) or purpose.get(f[0])
        said = own.get(f[1]) or own.get(f[0])
        if reason:
            row["purpose"].append(f"{f[2]}. On purpose: {reason}")
        elif said:
            row["purpose"].append(f"{f[2].split(':')[0]}. On purpose, says the repo's profile: {said}")
        else:
            row["found"].append(f)
    row["found"].sort(key=lambda f: WORST.index(f[0]))
    return row


# ---------- the page ----------

def repairs(row, cfg):
    name, out = row["name"], []
    for kind, _, _, repair in row["found"]:
        if repair == "fix":
            line = f"`python3 ../toolkit/drift/drift.py --config {cfg['config_name']} --fix ../{name}`"
        elif repair == "guard":
            line = f"`python3 ../toolkit/guard/install.py ../{name}` (an agent needs Pedro's yes: deny rules)"
        elif repair == "template":
            line = f"`cd ../{name} && uvx --from copier=={COPIER} copier update --trust --defaults --vcs-ref main` (on a branch)"
        elif repair == "release":
            line = (f"`cd ../{name} && uvx --from copier=={COPIER} copier update --trust --defaults --vcs-ref main` "
                    "(on a branch, label `guard-change`)")
        elif repair == "skills":
            line = f"`python3 {cfg['skills_name']} sync ../{name}`"
        elif repair.startswith("faster:"):
            line = (f'in {name}: `python3 .agent/board.py add "Speed up the gate: {repair[7:]}" --size S --done-when '
                    f'"the check is under its limit, with the same tests"` (toolkit `docs/plans/gate-5/apps.md`)')
        elif repair.startswith("prune:"):
            line = f'in {name}: `python3 .agent/board.py add "Prune {repair[6:]}" --size S --done-when "under the limit"`'
        else:
            line = repair or "by hand"
        if line not in out:
            out.append(line)
    return out


def state(row):
    if row["skip"]:
        return 4
    if row["found"]:
        return 0
    if row["unknown"]:
        return 1
    return 2 if any(n.startswith("not yet adopted") for n in row["notes"]) else 3


def clock(rows):
    """The time of each check, the slowest first: is a repo over its limit?"""
    timed = sorted((r for r in rows if r["check"]), key=lambda r: (-r["check"]["took"] / r["check"]["limit"], r["name"]))
    if not timed:
        return []
    out = ["", "## The check of a pull request", "",
           f"Limit {FAULT // 60} min, where a line names no other. The second longest of the last {LAST} pull requests that ran a "
           "test: one long run can be chance. Without the wait for a free machine."]
    for r in timed:
        c = r["check"]
        more = [f"middle {exact(c['middle'])}", f"most {exact(c['most'])}", f"longest: {c['longest']}"] + [f"limit {c['limit'] // 60} min"] * (c["limit"] != FAULT) \
            + [f"{c['runs']} runs" if c["runs"] > 1 else "1 run"] * (c["runs"] < LAST) + ["not corrected for a slow machine"] * (not c["corrected"])
        out.append(f"- **{r['name']}** {exact(c['took'])}" + (f" **{c['state']}**" if c["state"] else "") + f" ({', '.join(more)})")
    return out


def page(rows, cfg, today):
    rows = sorted(rows, key=lambda r: (state(r), min((WORST.index(f[0]) for f in r["found"]), default=99), r["name"]))
    count = [sum(state(r) == i for r in rows) for i in range(5)]
    out = ["# Drift", "",
           f"**{count[0]} differ, {count[1]} not checked, {count[2]} not yet adopted, {count[3]} green, "
           f"{count[4]} out of scope.**", "",
           f"Made {today} by toolkit `drift/drift.py`. Do not edit. Template: v{cfg.get('template', '?')}. "
           "Run a repair from the root of this repo, with the toolkit and the repo checked out next to it."]
    if cfg.get("template_router") not in (None, digest(cfg.get("router_text", "").strip())):
        out += ["", "**The router text of the toolkit's `template/` differs from the standard.** Copy the standard into "
                "`template/files/AGENTS.md.jinja` and release the toolkit, or each new repo starts behind."]
    out += clock(rows)
    for i, title in enumerate(("Differs", "Not checked", "Not yet adopted", "Green", "Out of scope")):
        group = [r for r in rows if state(r) == i]
        if not group:
            continue
        out += ["", f"## {title}"]
        for r in group:
            out += ["", f"**{r['name']}**" + (f" · {r['times']}" if r["times"] else "")]
            if r["skip"]:
                out.append(f"- out of scope: {r['skip']}. Nothing was read.")
            out += [f"- {f[2]}" for f in r["found"]]
            out += [f"- not checked: {u}" for u in r["unknown"]]
            out += [f"- {p}" for p in r["purpose"]]
            out += [f"- {n}" for n in r["notes"]]
            out += [f"- repair: {x}" for x in repairs(r, cfg)]
    return "\n".join(out) + "\n"


# ---------- repair ----------

def like(old, new):
    """The new text as bytes, with the line ends and the byte order mark that the file had."""
    data = new.replace("\r\n", "\n")
    if old.count(b"\r\n") * 2 > old.count(b"\n"):
        data = data.replace("\n", "\r\n")
    return (b"\xef\xbb\xbf" if old.startswith(b"\xef\xbb\xbf") and not data.startswith("\ufeff") else b"") + data.encode("utf-8")


def fix(folder, cfg, entry):
    """Router text, the rule for text, CLAUDE.md and the deploy filter of a checkout.

    A repo with `waits` gets no router text and no CLAUDE.md. Return what was done and what was not."""
    folder, done = pathlib.Path(folder), []
    purpose = entry.get("on_purpose", {})
    files = read_dir(folder)

    def put(name, body):
        files[name] = like(files.get(name, b""), body)
        (folder / name).write_bytes(files[name])
        if f"repaired {name}" not in done:
            done.append(f"repaired {name}")

    process = not entry.get("waits")
    if process and "AGENTS.md" in files and "router" not in purpose and router(files, cfg["router_text"]):
        agents, have = text(files, "AGENTS.md"), router_block(text(files, "AGENTS.md"))
        want = cfg["router_text"].strip()
        put("AGENTS.md", agents.replace(have, want, 1) if have else want + "\n\n" + agents)
    if "AGENTS.md" in files and "text" not in purpose and text_rule(files):
        put("AGENTS.md", text(files, "AGENTS.md").rstrip() + f"\n\n{TEXT_RULE}\n")
    if process and "claude" not in purpose:
        if not text(files, "CLAUDE.md").strip():
            put("CLAUDE.md", "@AGENTS.md\n")
        elif claude_md(files):
            done.append("NOT repaired CLAUDE.md: it has text of its own; move it to AGENTS.md")
    return (done + fix_deploy(folder, {**own_purpose(files), **purpose})) or ["nothing to repair"]


def fix_deploy(folder, purpose=(), keys=None):
    """Add the missing lines to the deploy filter of each workflow of a checkout. `keys`: only these of PROBES."""
    folder, done = pathlib.Path(folder), []
    files = read_dir(folder)

    def put(name, body):
        (folder / name).write_bytes(like(files.get(name, b""), body))
        done.append(f"repaired {name}")

    for name, filters in deploy_flows(files):
        add = []
        for k, probes in PROBES.items():
            if (keys is not None and k not in keys) or f"deploy:{k}" in purpose or "deploy" in purpose:
                continue
            if len(IGNORE[k]) == len(probes):               # one glob for each probe: add only what is missing
                add += [g for g, p in zip(IGNORE[k], probes) if starts(filters, p)]
            elif any(starts(filters, p) for p in probes):
                add += IGNORE[k]
        if not add:
            continue
        body = text(files, name)
        items = "".join(f"      - '{g}'\n" for g in add)
        block = re.search(r"(?m)^    paths-ignore:[ \t]*\n", body)
        branches = re.search(r"(?m)^    branches:.*\n", body)
        if "paths" not in filters and block:
            put(name, body[:block.end()] + items + body[block.end():])
        elif "paths" not in filters and "paths-ignore" not in filters and branches and "[" in branches.group(0):
            put(name, body[:branches.end()] + "    paths-ignore:\n" + items + body[branches.end():])
        else:
            done.append(f"NOT repaired {name}: add to its filter by hand: {', '.join(add)}")
    return done


# ---------- command line ----------

def load(path):
    """The config, with the router text and the skills tool read from the folder `root` next to it."""
    path = pathlib.Path(path).resolve()
    cfg = tomllib.loads(path.read_text(encoding="utf-8"))
    root = (path.parent / cfg.get("root", ".")).resolve()
    cfg["router_text"] = public((root / cfg["router"]).read_text(encoding="utf-8"))
    cfg["skills_name"], cfg["skills_tool"] = cfg["skills_tool"], root / cfg["skills_tool"]
    cfg["config_name"] = path.relative_to(root).as_posix() if path.is_relative_to(root) else path.name
    cfg["page_path"] = root / cfg["page"]
    return cfg


def main(argv=None):
    p = argparse.ArgumentParser(prog="drift.py", description=__doc__.splitlines()[0])
    p.add_argument("--config", required=True)
    p.add_argument("--write", action="store_true")
    p.add_argument("--fix", metavar="FOLDER")
    p.add_argument("--dir", action="append", default=[], metavar="NAME=FOLDER")
    p.add_argument("--only", action="append", default=[])
    p.add_argument("--toolkit", default=TOOLKIT, type=pathlib.Path)
    a = p.parse_args(argv)
    cfg = load(a.config)
    cfg["template"] = version_of(a.toolkit.resolve())
    source = a.toolkit.resolve() / "template" / "files" / "AGENTS.md.jinja"
    block = router_block(source.read_text(encoding="utf-8")) if source.is_file() else None
    cfg["template_router"] = digest(block) if block else None
    entries = {e["name"]: e for e in cfg["repo"]}
    if a.fix:
        print("\n".join(fix(a.fix, cfg, entries.get(pathlib.Path(a.fix).resolve().name, {}))))
        return 0
    dirs = dict(d.split("=", 1) for d in a.dir)
    unknown = [n for n in [*dirs, *a.only] if n not in entries]
    if unknown or (a.write and a.only):
        p.error(f"not in the config: {', '.join(unknown)}" if unknown else "--write needs every repo, not --only")
    rows = [check_repo(e, cfg, dirs.get(n), toolkit=a.toolkit.resolve())
            for n, e in entries.items() if not a.only or n in a.only]
    result = page(rows, cfg, datetime.date.today().isoformat())
    if a.write:
        cfg["page_path"].write_text(result, encoding="utf-8")
    print(result, end="")
    return 0


if __name__ == "__main__":
    sys.exit(main())
