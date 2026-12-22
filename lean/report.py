#!/usr/bin/env python3
"""Report the code a repository could lose: unused, duplicated or not needed. It never changes code.

    python3 lean/report.py <repo> [--out docs/lean-report.md] [--exclude GLOB]...

Standard library, Python 3.11+. The analysers run at pinned versions through npx and pipx (uvx when pipx is
absent), so the measured repo gains no dependency. A tool that cannot run stops the report with exit code 2.
"""
import argparse
import ast
import datetime
import fnmatch
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import tomllib

# Each version was at least two weeks old when pinned (2026-12-22).
KNIP = "6.53.0"
JSCPD = "5.4.3"
SIZE_LIMIT = "14.3.0"
RUFF = "0.17.6"
VULTURE = "2.16"
DEPTRY = "0.25.1"

JS_EXT = (".js", ".mjs", ".cjs", ".jsx", ".ts", ".mts", ".cts", ".tsx")
PY_EXT = (".py",)
SKIP_DIRS = {"docs", "node_modules", "dist", "build", "vendor", "coverage", ".git", ".venv", "__pycache__"}
BUNDLERS = ("vite", "webpack", "esbuild", "rollup", "parcel", "tsup", "rolldown", "@rspack/core")
KNIP_CONFIGS = ("knip.json", "knip.jsonc", ".knip.json", ".knip.jsonc", "knip.ts", "knip.js", "knip.config.ts",
                "knip.config.js")
DEFAULT_ENTRIES = ["{index,cli,main}.{js,mjs,cjs,jsx,ts,tsx,mts,cts}!",
                   "src/{index,cli,main}.{js,mjs,cjs,jsx,ts,tsx,mts,cts}!"]
LOCKFILES = {"package-lock.json", "pnpm-lock.yaml", "yarn.lock", "uv.lock", "poetry.lock"}


class ToolError(Exception):
    """An analyser could not run. No report is written: an empty result would read as a clean repo."""


# ---------------------------------------------------------------- files

def copied(repo):
    """The files that guard/install.py copied from the toolkit (.agent/guard.lock): the repo cannot make them leaner."""
    try:
        with open(os.path.join(repo, ".agent", "guard.lock"), encoding="utf-8") as fh:
            return set(json.load(fh)["files"])
    except (OSError, ValueError, KeyError, TypeError):
        return set()


def list_files(repo, exclude=()):
    """Tracked and unignored files, without documentation, build output, vendored code and the toolkit's copies."""
    locked = copied(repo)
    got = subprocess.run(["git", "-C", repo, "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
                         capture_output=True, text=True)
    if got.returncode == 0:
        files = [f for f in got.stdout.split("\0") if f]
    else:
        files = [os.path.relpath(os.path.join(d, n), repo) for d, _, names in os.walk(repo) for n in names]
    keep = []
    for f in sorted(set(f.replace(os.sep, "/") for f in files)):
        if set(f.split("/")[:-1]) & SKIP_DIRS or f.endswith(".min.js") or f in locked:
            continue
        if any(fnmatch.fnmatch(f, g) for g in exclude) or not os.path.isfile(os.path.join(repo, f)):
            continue
        keep.append(f)
    return keep


def read(repo, path):
    try:
        with open(os.path.join(repo, path), encoding="utf-8", errors="replace") as fh:
            return fh.read()
    except OSError:
        return ""


def code_lines(repo, path, first=1, last=None):
    """The numbers of the non-blank lines of a file, from `first` to `last`."""
    lines = read(repo, path).splitlines()
    return [n for n, text in enumerate(lines, 1) if first <= n <= (last or len(lines)) and text.strip()]


def read_json(repo, path):
    try:
        got = json.loads(read(repo, path))
    except ValueError:
        return {}
    return got if isinstance(got, dict) else {}


# ---------------------------------------------------------------- running the tools

def run(argv, cwd, ok=(0,)):
    try:
        got = subprocess.run(argv, cwd=cwd, capture_output=True, text=True, timeout=600)
    except (OSError, subprocess.TimeoutExpired) as e:
        raise ToolError(f"cannot run {' '.join(argv[:6])}: {e}") from e
    if got.returncode not in ok:
        tail = (got.stderr.strip() or got.stdout.strip())[-1500:]
        raise ToolError(f"{' '.join(argv[:6])} failed with exit code {got.returncode}:\n{tail}")
    return got.stdout


def npx(*packages):
    exe = shutil.which("npx")
    if not exe:
        raise ToolError("npx is not on PATH: install Node.js 22.19 or later")
    argv = [exe, "--yes"]
    for p in packages[1:]:
        argv += ["-p", p]
    if len(packages) > 1:
        return argv + ["-p", packages[0], packages[0].rsplit("@", 1)[0]]
    return argv + [packages[0]]


def pytool(name, version):
    if shutil.which("pipx"):
        return [shutil.which("pipx"), "run", "--spec", f"{name}=={version}", name]
    if shutil.which("uvx"):
        return [shutil.which("uvx"), f"{name}@{version}"]
    raise ToolError(f"cannot run {name}: neither pipx nor uvx is on PATH (pip install pipx)")


def parse(text, tool):
    try:
        return json.loads(text)
    except ValueError as e:
        raise ToolError(f"{tool} did not return JSON: {text.strip()[:500]!r}") from e


# ---------------------------------------------------------------- findings

def scale(lines):
    return 2 if lines < 20 else 3 if lines < 100 else 4 if lines < 300 else 5


def finding(what, where, lines, impact, risk, effort, file, span=()):
    """risk is the harm of keeping the code (drift, a misled reader, a dependency to patch)."""
    return {"what": what, "where": where, "lines": lines, "impact": impact, "risk": risk, "effort": effort,
            "priority": (impact + risk) * (6 - effort), "file": file, "span": [(file, n) for n in span]}


# ---------------------------------------------------------------- TypeScript and JavaScript

def web_entries(repo, files):
    """Files that HTML, a worker, a worklet or a service worker loads by path: knip cannot see these."""
    entries = {}
    known = set(files)
    patterns = [r"""new\s+(?:Shared)?Worker\(\s*(?:new\s+URL\(\s*)?['"]([^'"]+)['"]""",
                r"""(?:addModule|serviceWorker\.register|importScripts)\(\s*['"]([^'"]+)['"]"""]
    for f in files:
        if f.endswith((".html", ".htm")):
            refs = re.findall(r"""<script\b[^>]*?\bsrc\s*=\s*['"]([^'"]+)['"]""", read(repo, f), re.I)
        elif f.endswith(JS_EXT):
            refs = [m for p in patterns for m in re.findall(p, read(repo, f))]
        else:
            continue
        for ref in refs:
            if re.match(r"[a-z]+:|//", ref):
                continue
            ref = ref.split("?")[0].split("#")[0]
            base = os.path.dirname(f)
            options = [ref.lstrip("/"), "public/" + ref.lstrip("/")]
            if not ref.startswith("/"):
                options.insert(0, os.path.normpath(os.path.join(base, ref)).replace(os.sep, "/"))
            for path in options:
                if path in known and path.endswith(JS_EXT):
                    entries.setdefault(path, f)
                    break
    return entries


def package_dirs(files):
    dirs = sorted({os.path.dirname(f) for f in files if os.path.basename(f) == "package.json"}, key=len)
    top = []
    for d in dirs:
        if d == "":
            return [""]
        if not any(d.startswith(t + "/") for t in top):
            top.append(d)
    return top


def own_knip_config(repo, base):
    return any(os.path.isfile(os.path.join(repo, base, n)) for n in KNIP_CONFIGS) or \
        "knip" in read_json(repo, os.path.join(base, "package.json"))


def export_extent(repo, path, line, name):
    """Lines that go with an unused export: none when the file uses the name itself (only `export` goes)."""
    text = read(repo, path)
    if len(re.findall(rf"(?<![\w$]){re.escape(name)}(?![\w$])", text)) > 1:
        return []
    lines = text.splitlines()
    depth, last = 0, line
    for n in range(line, len(lines) + 1):
        bare = re.sub(r"""(['"`])(?:\\.|(?!\1).)*\1|//.*""", "", lines[n - 1])
        depth += sum(bare.count(c) for c in "{([") - sum(bare.count(c) for c in "})]")
        last = n
        if depth <= 0:
            break
    return code_lines(repo, path, line, last)


def run_knip(repo, files, notes):
    found, entries = [], web_entries(repo, files)
    dirs = package_dirs(files)
    if not dirs:
        notes.append("knip: not applicable, the repository has no package.json.")
    for base in dirs:
        cwd = os.path.join(repo, base)
        argv = npx(f"knip@{KNIP}") + ["--reporter", "json", "--no-exit-code", "--no-progress"]
        mine = {p[len(base) + 1 if base else 0:] for p in entries if not base or p.startswith(base + "/")}
        with tempfile.TemporaryDirectory() as tmp:
            if own_knip_config(repo, base):
                notes.append(f"knip: used the repository's own config in `{base or '.'}`.")
            else:
                config = os.path.join(tmp, "knip.json")
                with open(config, "w") as fh:
                    json.dump({"entry": DEFAULT_ENTRIES + sorted(mine),
                               "project": ["**/*.{js,mjs,cjs,jsx,ts,tsx,mts,cts}!", "!docs/**"]}, fh)
                argv += ["--config", config]
            got = parse(run(argv, cwd), "knip")
        if not os.path.isdir(os.path.join(cwd, "node_modules")):
            notes.append(f"knip: `{base or '.'}` has no node_modules; install first for exact dependency findings.")
        for issue in got["issues"]:
            path = (base + "/" if base else "") + issue["file"]
            if path not in files and not path.endswith("package.json"):
                continue
            if issue.get("files"):
                span = code_lines(repo, path)
                found.append(finding("unused file", path, len(span), scale(len(span)), 3, 1, path, span))
                continue
            for key, label in (("exports", "unused export"), ("types", "unused exported type")):
                for item in issue.get(key, []):
                    name, line = item["name"], item.get("line", 1)
                    span = export_extent(repo, path, line, name)
                    how = "" if span else " (drop `export` only)"
                    found.append(finding(f"{label} `{name}`{how}", f"{path}:{line}", len(span),
                                         scale(len(span)) if span else 1, 2, 1, path, span))
            for key, label in (("dependencies", "unused dependency"), ("devDependencies", "unused devDependency")):
                for item in issue.get(key, []):
                    found.append(finding(f"{label} `{item['name']}`", path, 1, 3, 4, 1, path,
                                         [item.get("line", 0)]))
                    found[-1]["dependency"] = item["name"]
                    # a devDependency often gives only a command; knip learns its name from the installed package
                    found[-1]["blind"] = key == "devDependencies" and \
                        not os.path.isdir(os.path.join(cwd, "node_modules"))
    return found, entries


def run_size_limit(repo, files, notes):
    pkg = read_json(repo, "package.json")
    deps = {**pkg.get("dependencies", {}), **pkg.get("devDependencies", {})}
    own = "size-limit" in pkg or any(f.startswith(".size-limit") for f in files)
    bundles = "build" in pkg.get("scripts", {}) and any(b in deps for b in BUNDLERS)
    if not (own or bundles):
        notes.append("size-limit: not applicable, the repository builds no bundle (no bundler and no size-limit config).")
        return []
    if own:
        if not os.path.isdir(os.path.join(repo, "node_modules")):
            notes.append("size-limit: NOT MEASURED. The repository has a size-limit config; install its dependencies first.")
            return []
        got = parse(run(npx(f"size-limit@{SIZE_LIMIT}") + ["--json"], repo, ok=(0, 1)), "size-limit")
    else:
        out = next((d for d in ("dist", "build", "out") if os.path.isdir(os.path.join(repo, d))), None)
        if not out:
            notes.append("size-limit: NOT MEASURED. No build output; run the build first (this tool builds nothing).")
            return []
        with tempfile.TemporaryDirectory() as tmp:
            plugin = f"@size-limit/file@{SIZE_LIMIT}"
            with open(os.path.join(tmp, "package.json"), "w") as fh:
                json.dump({"private": True, "devDependencies": {"@size-limit/file": SIZE_LIMIT}}, fh)
            root = os.path.abspath(os.path.join(repo, out))
            with open(os.path.join(tmp, ".size-limit.json"), "w") as fh:
                json.dump([{"name": f"{out} {ext}", "path": [f"{root}/**/*.{ext}"]} for ext in ("js", "css")
                           if any(n.endswith("." + ext) for _, _, ns in os.walk(root) for n in ns)], fh)
            got = parse(run(npx(f"size-limit@{SIZE_LIMIT}", plugin) + ["--json"], tmp), "size-limit")
    return [f"{r['name']}: {r['size']} bytes" for r in got if "size" in r]


def run_jscpd(repo, files, notes):
    code = [f for f in files if f.endswith(JS_EXT + PY_EXT)]
    if not code:
        return []
    if os.path.isfile(os.path.join(repo, ".jscpd.json")):
        notes.append("jscpd: the repository's .jscpd.json applies over the defaults stated below.")
    with tempfile.TemporaryDirectory() as tmp:
        run(npx(f"jscpd@{JSCPD}") + ["--reporters", "json", "--output", tmp, "--silent", "--absolute"] + code, repo)
        report = os.path.join(tmp, "jscpd-report.json")
        if not os.path.isfile(report):
            raise ToolError("jscpd wrote no report")
        with open(report) as fh:
            got = json.load(fh)
    found = []
    for d in got["duplicates"]:
        a, b = d["firstFile"], d["secondFile"]
        pa, pb = (os.path.relpath(os.path.realpath(x["name"]), os.path.realpath(repo)).replace(os.sep, "/")
                  for x in (a, b))
        span = code_lines(repo, pb, b["start"], b["end"])
        found.append(finding(f"duplicate block (copy of {pa}:{a['start']}-{a['end']})", f"{pb}:{b['start']}-{b['end']}",
                             len(span), scale(len(span)), 4, 3, pb, span))
        found[-1]["duplicate"] = True
    return found


# ---------------------------------------------------------------- Python

def run_ruff(repo, py):
    argv = pytool("ruff", RUFF) + ["check", "--select", "F401,F811,F841", "--output-format", "json",
                                   "--no-fix", "--no-cache"] + py
    found = []
    for r in parse(run(argv, repo, ok=(0, 1)), "ruff"):
        path = os.path.relpath(os.path.realpath(r["filename"]), os.path.realpath(repo)).replace(os.sep, "/")
        line, code = r["location"]["row"], r["code"]
        if not code or not code.startswith("F"):
            raise ToolError(f"ruff could not read {path}:{line}: {r['message']}")
        kind, risk = {"F401": ("unused import", 1), "F811": ("redefined while unused", 2),
                      "F841": ("unused variable", 2)}[code]
        found.append(finding(f"{kind}: {r['message']}", f"{path}:{line}", 1, 1, risk, 1, path, [line]))
    return found


def run_vulture(repo, py, seen):
    out = run(pytool("vulture", VULTURE) + ["--sort-by-size"] + py, repo, ok=(0, 3))
    found = []
    for line in out.splitlines():
        m = re.match(r"(.+?):(\d+): (.+?) \((\d+)% confidence(?:, (\d+) lines?)?\)$", line)
        if not m:
            raise ToolError(f"vulture output not understood: {line!r}")
        path, start, message, confidence, size = m.groups()
        path, start = path.replace(os.sep, "/"), int(start)
        if (path, start) in seen:  # ruff already names this line
            continue
        span = code_lines(repo, path, start, start + int(size or 1) - 1)
        big = not message.startswith(("unused import", "unused variable", "unused attribute"))
        found.append(finding(f"{message} ({confidence}% sure)", f"{path}:{start}", len(span),
                             scale(len(span)) if big else 1, 3 if big else 2, 2 if big else 1, path, span))
        name = re.search(r"'([^']+)'", message)
        if name and big:
            found[-1]["symbol"] = name.group(1)
    return found


def run_deptry(repo, files, notes):
    manifest = next((n for n in ("pyproject.toml", "requirements.txt") if n in files), None)
    if not manifest:
        notes.append("deptry: not applicable, no pyproject.toml or requirements.txt at the root.")
        return []
    with tempfile.TemporaryDirectory() as tmp:
        out = os.path.join(tmp, "deptry.json")
        run(pytool("deptry", DEPTRY) + [".", "--json-output", out], repo, ok=(0, 1))
        if not os.path.isfile(out):
            raise ToolError("deptry wrote no result")
        with open(out) as fh:
            got = json.load(fh)
    notes.append("deptry: runs outside the project's environment, so it matches a package to a module by name.")
    found = []
    for r in got:
        if r["error"]["code"] == "DEP002":
            found.append(finding(f"unused dependency `{r['module']}`", manifest, 1, 3, 4, 1, manifest,
                                 [r["location"].get("line") or 0]))
            found[-1]["dependency"] = r["module"]
    return found


# ---------------------------------------------------------------- likely false positives

def overrides(repo, path, span):
    """Is the first line of the span inside a Python class that has a base class?"""
    try:
        tree = ast.parse(read(repo, path))
    except SyntaxError:
        return False
    return any(isinstance(c, ast.ClassDef) and c.bases and span and c.lineno < span[0][1] <= c.end_lineno
               for c in ast.walk(tree))


def false_positive(repo, files, item):
    """Why a finding is probably wrong: something loads or names the thing in a way the tools cannot follow."""
    if item["what"] == "unused file":
        target = item["file"]
        name = os.path.basename(target)
        stem = os.path.splitext(name)[0]
        for f in files:
            if f == target or os.path.basename(f) in LOCKFILES:
                continue
            text = read(repo, f)
            if re.search(rf"""(?<![\w.-]){re.escape(name)}(?![\w])""", text):
                return f"`{f}` names `{name}`"
            for folder in re.findall(r"""(?:import|require|import_module|__import__)\(\s*f?[`'"]([^`'"$+{]*/)?""", text):
                if folder and os.path.normpath(os.path.join(os.path.dirname(f), folder)) == os.path.dirname(target) \
                        and re.search(r"\$\{|['\"]\s*\+", text):
                    return f"`{f}` builds an import path into `{os.path.dirname(target)}/`"
            if f.endswith(".py") and re.search(rf"""(?:import_module|__import__)\([^)]*\b{re.escape(stem)}\b""", text):
                return f"`{f}` imports `{stem}` at run time"
    if item.get("blind"):
        return "no node_modules, so knip cannot tell which command the package gives; install and measure again"
    if item["what"].startswith("unused method") and overrides(repo, item["file"], item["span"]):
        return "its class has a base class, so the method may override one the base calls"
    if "symbol" in item:
        symbol = re.escape(item["symbol"])
        for f in files:
            if f.endswith((".py", ".toml", ".cfg", ".ini", ".yml", ".yaml", ".json")) and \
                    re.search(rf"""['"][\w.]*{symbol}['"]|[\w.]+:{symbol}\b""", read(repo, f)):
                return f"`{f}` names `{item['symbol']}` as a string"
    if "dependency" in item:
        dep = re.escape(item["dependency"])
        for f in files:
            if os.path.basename(f) in LOCKFILES | {"package.json", "pyproject.toml", "requirements.txt"}:
                continue
            if f.endswith((".md", ".txt")):
                continue
            if re.search(rf"""(?<![\w@/-]){dep}(?![\w-])""", read(repo, f)):
                return f"`{f}` names `{item['dependency']}`"
    return None


# ---------------------------------------------------------------- totals, budgets, report

def ledger_minutes(repo):
    """Minutes of the full run from .gate/ledger.json. The ledger does not record the tier of a step."""
    steps = read_json(repo, ".gate/ledger.json")
    if not steps:
        return None, "not available (no .gate/ledger.json)"
    try:
        with open(os.path.join(repo, ".agent", "gate.toml"), "rb") as fh:
            parts = tomllib.load(fh).get("smoke", {}).get("parts", [])
    except (OSError, tomllib.TOMLDecodeError):
        parts = []
    missing = [p for p in ["unit", *parts] if p not in steps]
    if missing:
        return None, "not available (the ledger lacks: " + ", ".join(missing) + ")"
    minutes = sum(s.get("seconds", 0) for s in steps.values()) / 60
    return minutes, f"{minutes:.1f} min (sum of the ledger steps; a full-run time only if a full run wrote them)"


def up5(value, digits=0):
    step = 10 ** digits
    return math.ceil(round(value * 1.05 * step, 6)) / step


def measure(repo, exclude=()):
    files = list_files(repo, exclude)
    js = [f for f in files if f.endswith(JS_EXT)]
    py = [f for f in files if f.endswith(PY_EXT)]
    if not js and not py:
        raise ToolError("no TypeScript, JavaScript or Python file found")
    notes, found, entries, sizes = [], [], {}, []
    if js:
        got, entries = run_knip(repo, files, notes)
        found += got
        sizes = run_size_limit(repo, files, notes)
    if py:
        found += run_ruff(repo, py)
        found += run_vulture(repo, py, {s for i in found for s in i["span"]})
        found += run_deptry(repo, files, notes)
    found += run_jscpd(repo, files, notes)
    real, doubtful = [], []
    for item in found:
        why = false_positive(repo, files, item)
        if why:
            doubtful.append((item, why))
        else:
            real.append(item)
    real.sort(key=lambda i: (-i["priority"], -i["lines"], i["where"], i["what"]))
    minutes, minutes_text = ledger_minutes(repo)
    return {"files": files, "stack": [n for n, on in (("TypeScript/JavaScript", js), ("Python", py)) if on],
            "findings": real, "doubtful": doubtful, "entries": entries, "notes": notes, "sizes": sizes,
            "loc": sum(len(code_lines(repo, f)) for f in js + py),
            "flagged": len({s for i in real for s in i["span"] if s[0].endswith(JS_EXT + PY_EXT)}),
            "duplicates": sum(1 for i in real if i.get("duplicate")),
            "unused_deps": sum(1 for i in real if "dependency" in i),
            "minutes": minutes, "minutes_text": minutes_text}


def cell(text):
    return str(text).replace("|", "\\|").replace("\n", " ")


def render(name, m, today):
    out = [f"# Lean report: {name}", "",
           f"Measured {today}. Stack: {', '.join(m['stack'])}. This report changes no code; the test gate proves each deletion.",
           "",
           f"Tools: knip {KNIP}, jscpd {JSCPD}, size-limit {SIZE_LIMIT}, ruff {RUFF} (F401, F811, F841), "
           f"vulture {VULTURE}, deptry {DEPTRY} (only those that fit the stack).",
           "Duplication threshold: the jscpd default, a clone of at least 5 lines and 50 tokens (mild mode, no percent limit).",
           "", "## Findings", ""]
    if m["findings"]:
        out += ["priority = (impact + risk) x (6 - effort). Each score is 1 to 5, set by rule for the kind of finding. "
                "Risk is the harm of keeping the code.", "",
                "| what | where | lines | impact | risk | effort | priority |", "|---|---|---:|---:|---:|---:|---:|"]
        out += [f"| {cell(i['what'])} | {cell(i['where'])} | {i['lines']} | {i['impact']} | {i['risk']} | "
                f"{i['effort']} | {i['priority']} |" for i in m["findings"]]
    else:
        out.append("None: every tool ran and found nothing.")
    out += ["", "## Totals", "",
            f"- Lines of code (non-blank, {', '.join(m['stack'])}): {m['loc']}",
            f"- Lines flagged: {m['flagged']}",
            f"- Duplicate blocks: {m['duplicates']}",
            f"- Unused dependencies: {m['unused_deps']}",
            f"- Full test run: {m['minutes_text']}"]
    out += [f"- Bundle, {s}" for s in m["sizes"]]
    out += ["", "## Likely false positives", "",
            "Not counted above. Check each one before any deletion.", ""]
    if m["doubtful"]:
        out += [f"- {i['what']} at `{i['where']}`: {why}." for i, why in m["doubtful"]]
    else:
        out.append("- No finding matched the rules for this list.")
    if m["entries"]:
        out += ["", "Files loaded by HTML, a worker or a worklet. knip got them as entry points for this run. "
                "To make that permanent, add an `entry` (not an ignore) to the knip config:", "", "```json",
                json.dumps({"entry": sorted(m["entries"])}), "```", ""]
        out += [f"- `{path}`, loaded by `{by}`" for path, by in sorted(m["entries"].items())]
    out += ["", "## Proposed budgets", "",
            "Today's value plus 5 %, for `.agent/profile.toml`. A budget stops growth; cutting comes later.", "",
            "```toml", "[budget]", f"code_lines = {int(up5(m['loc']))}"]
    out.append(f"full_minutes = {up5(m['minutes'], 1)}" if m["minutes"] is not None
               else "# full_minutes: not proposed, no full-run time")
    out += ["```", "", "## Notes", "",
            "- Not counted: `docs/`, build output, vendored and minified files; lines in HTML, CSS and other languages."]
    out += [f"- {n}" for n in m["notes"]]
    return "\n".join(out) + "\n"


def main(argv=None):
    ap = argparse.ArgumentParser(description="Report unused and duplicated code. Changes no code.")
    ap.add_argument("repo", nargs="?", default=".")
    ap.add_argument("--out", default="docs/lean-report.md", help="relative to the repository")
    ap.add_argument("--exclude", action="append", default=[], help="glob of paths to leave out")
    a = ap.parse_args(argv)
    repo = os.path.abspath(a.repo)
    try:
        if not os.path.isdir(repo):
            raise ToolError(f"{repo} is not a folder")
        m = measure(repo, a.exclude)
    except ToolError as e:
        print(f"lean: ERROR: {e}\nlean: no report written.", file=sys.stderr)
        return 2
    out = os.path.join(repo, a.out)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as fh:
        fh.write(render(os.path.basename(repo), m, datetime.date.today().isoformat()))
    print(f"lean: {out}: {len(m['findings'])} findings, {m['flagged']} of {m['loc']} lines flagged, "
          f"{m['duplicates']} duplicate blocks, {m['unused_deps']} unused dependencies, "
          f"{len(m['doubtful'])} likely false positives")
    return 0


if __name__ == "__main__":
    sys.exit(main())
