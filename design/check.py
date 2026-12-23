#!/usr/bin/env python3
"""The drift checks of a product with a locked look. Python 3.11+, Node 22.

    check.py lint       front/: tokens, fonts, colours, app.css; the copy of the library; every CSS file; every colour in a string (seconds)
    check.py front      front/ in a browser: ui/front-check.mjs, and the words of each control (about a minute)
    check.py screens    front/ and the screens of the app against design/approved/ (compared in GitHub Actions only; --make writes the pictures there)

    check.py build      writes front/design/tokens.css and front/app.css again, after a change of the look

With no word it runs the part that DESIGN_PART names (set by gate.py), else lint. Paths come from [design] in
.agent/profile.toml: source = ["src"], front = "front", lib = "src/lib" (optional: the copy of ui/lib). Exit 1 on a finding.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import tomllib
from pathlib import Path

HERE = Path(__file__).resolve().parent
TOOLKIT = HERE.parent
sys.path.insert(0, str(HERE))

import front as looks  # noqa: E402

# the browser of a Claude cloud session is not the build that Playwright asks for (media/common.py does the same)
if not os.environ.get("VERIFY_CHROMIUM") and Path("/opt/pw-browsers/chromium").exists():
    os.environ["VERIFY_CHROMIUM"] = "/opt/pw-browsers/chromium"


class Broken(Exception):
    """A tool that did not run. That is no fault of the look, and never a pass."""


def run(*args, cwd=None, env=None, apart=False) -> tuple[int, str]:
    """Exit code and output (apart: with what it says on stderr only when it failed to answer). A tool that is not there is a failure, never a pass."""
    exe = shutil.which(args[0])
    if not exe:
        return 127, f"{args[0]}: not installed"
    got = subprocess.run([exe, *map(str, args[1:])], cwd=cwd, env={**os.environ, **(env or {})},
                         stdout=subprocess.PIPE, stderr=subprocess.PIPE if apart else subprocess.STDOUT, text=True, encoding="utf-8")
    return got.returncode, (got.stdout.strip() or (got.stderr or "").strip()) if apart else got.stdout.strip()


def tool(package: str, name: str) -> Path:
    """The script of a Node tool, found from the toolkit as Node finds it."""
    code, out = run("node", "-e", "const{createRequire:c}=require('module'),r=c(process.argv[1]),p=require('path');let d=p.dirname(r.resolve(process.argv[2]));"
                    "const fs=require('fs');while(!fs.existsSync(p.join(d,'package.json'))||JSON.parse(fs.readFileSync(p.join(d,'package.json'))).name!==process.argv[2])d=p.dirname(d);"
                    "const b=JSON.parse(fs.readFileSync(p.join(d,'package.json'))).bin;console.log(p.join(d,typeof b==='string'?b:b[process.argv[3]]))",
                    HERE / "check.py", package, name)
    if code:
        raise SystemExit(f"design: {package} is not installed: add it to devDependencies (design/README.md has the version)")
    return Path(out)


def build_css(tokens: Path, css: Path) -> list[str]:
    code, out = run("node", TOOLKIT / "tokens/build.mjs", tokens, css)
    return [f"tokens/build.mjs: {out[-600:]}"] if code else []


def stylelint(config: str, *files, reference) -> tuple[int, str]:
    """reference: the CSS files that may define a name."""
    return run("node", tool("stylelint", "stylelint"), "--config", HERE / config, *files, env={"DESIGN_REFERENCE": json.dumps([str(f) for f in reference])})


# ---------- one look ----------

def file_findings(front: Path, own: str) -> list[str]:
    """The files of a look, with no browser. `own`: the name that stands before each font family."""
    if missing := [f"{n} is not there ({what})" for n, what in looks.CONTRACT["files"].items() if n != "fonts" and not (front / n).exists()]:
        return missing
    out = looks.token_findings(front)
    try:
        app = looks.app_toml(front)
        out += [f"app.toml: {k} is missing ({what})" for k, what in (("name", "the word for the look"), ("line", "one sentence")) if not isinstance(app.get(k), str) or not app[k].strip()]
    except (OSError, ValueError) as e:
        out.append(f"app.toml: {e}")
    with tempfile.TemporaryDirectory() as tmp:
        css = Path(tmp) / "tokens.css"
        if bad := build_css(front / "design/tokens.json", css):
            return out or bad   # with no tokens the rest says nothing
        defined = set(re.findall(r"(--[\w-]+)\s*:", css.read_text(encoding="utf-8") + looks.bare((front / "components.css").read_text(encoding="utf-8")))) | {"--at", "--foot"}
        out += looks.font_findings(front, own) + looks.markup_findings(front, defined)
        for name in dict.fromkeys(re.findall(r"(?m)^\s*--([\w-]+):[^;\"']*(?<![\w\"'/])%s/[\w-]+" % re.escape(own), css.read_text(encoding="utf-8"))):
            out.append(f'design/tokens.json: --{name} is printed with no quotes, and the browser drops it. Add its spelling: "$extensions": {{"{looks.NS}": {{"css": "\\"{own}/<Face>\\", sans-serif"}}}}')
        code, text = stylelint("front.stylelint.mjs", front / "components.css", reference=[css, front / "components.css"])
    if code:
        lines = [f"components.css:{l.strip()}" for l in text.splitlines() if l.strip()[:1].isdigit()]
        out += lines or [f"components.css: {text[-600:]}"]
    return out


def front_check(folders: list[Path]) -> dict:
    code, text = run("node", TOOLKIT / "ui/front-check.mjs", *folders, "--json", apart=True)
    try:
        return json.loads(text)
    except ValueError:
        raise Broken(f"ui/front-check.mjs did not run (exit {code}):\n{text[-1500:]}")


def merged(faults: list[dict]) -> list[dict]:
    """One line for a look that is like another one in many parts."""
    twins, out = {}, []
    for f in faults:
        twin = re.search(r"(\d+) % of the styles are those of ([\w-]+):", f["reason"]) if f["rule"] == "alike" else None
        if twin:
            twins.setdefault((f["look"], twin[2]), []).append(f"{f['part']} {twin[1]} %")
        else:
            out.append(f)
    return out + [{"look": a, "twin": b, "rule": "alike", "reason": f"too much is as in {b} ({', '.join(parts)} of the styles; over 80 % it is one look, not two)"} for (a, b), parts in twins.items()]


def fault_line(f: dict) -> str:
    return " ".join(str(x) for x in (f.get("part"), f.get("mode"), f.get("state")) if x) + f" {f['rule']}: " + (f"{f['element']}: " if f.get("element") else "") + f["reason"]


def word_findings(page: Path, names: list[str]) -> dict[str, list[str]]:
    """look -> each word that is nearer to the edge of its control than contract.json says."""
    code, text = run("node", HERE / "words.mjs", page, *names, apart=True)
    try:
        found = json.loads(text)
    except ValueError:
        raise Broken(f"design/words.mjs did not run (exit {code}):\n{text[-1500:]}")
    need, out = looks.CONTRACT["words"]["edge"], {n: [] for n in names}
    for f in found:
        w = f["widths"]
        say = f"leaves it by {-f['px']:g} px" if f["px"] < 0 else f"has {f['px']:g} px, not {need}"
        out[f["look"]].append(f"{f['part']} words: {f['control']}: \"{f['word']}\" {say} ({f['side']}), at {', '.join(map(str, w)) if len(w) < 5 else f'{len(w)} widths from {w[0]} to {w[-1]}'} px")
    return out


# ---------- a product ----------

def profile(repo: Path) -> dict:
    path = repo / ".agent/profile.toml"
    return tomllib.loads(path.read_text(encoding="utf-8")).get("design", {}) if path.exists() else {}


def own_name(front: Path) -> str:
    """The name that lock.py gave to the look: the one before its font families, else its name in app.toml."""
    css = looks.bare((front / "components.css").read_text(encoding="utf-8")) if (front / "components.css").exists() else ""
    found = re.search(r"font-family:\s*[\"']([^\"'/]+)/", css)
    return found[1] if found else "front"


def library(copy: Path) -> list[str]:
    """A copy of ui/lib is not changed. A file that the copy does not have is a part that the app does not use."""
    if not copy.is_dir():
        return [f"{copy.name}: no such folder"]
    out, read = [], lambda p: p.read_bytes().replace(b"\r\n", b"\n")
    files = [p for p in sorted(copy.rglob("*")) if p.is_file()]
    for file in files:
        source = TOOLKIT / "ui/lib" / file.relative_to(copy)
        if not source.is_file():
            out.append(f"{file.relative_to(copy)} is no file of ui/lib: put it in another folder")
        elif read(source) != read(file):
            out.append(f"{file.relative_to(copy)} is not the library's: a look or a behaviour of the app has its own file")
    return out or ([] if (copy / "core.js").is_file() else ["core.js is not there"])


def lint(repo: Path) -> int:
    conf = profile(repo)
    source, front, lib = [repo / s for s in conf.get("source", ["src"])], repo / conf.get("front", "front"), conf.get("lib")
    failed = 0

    def say(name: str, found: list[str], ok: str):
        nonlocal failed
        failed += bool(found)
        print(f"design: {name}: {'FAILED' if found else 'ok'}{'' if found else ', ' + ok}")
        for line in found:
            print(f"  {line}")

    found = file_findings(front, own_name(front)) if front.is_dir() else [f"{front.name}/: no such folder; lock.py writes it, or name it in [design] of .agent/profile.toml"]
    say("front", found, f"{front.name}/")
    if front.is_dir() and not found:
        with tempfile.TemporaryDirectory() as tmp:
            fresh = Path(tmp) / "tokens.css"
            build_css(front / "design/tokens.json", fresh)
            want = {"design/tokens.css": fresh.read_text(encoding="utf-8")}
            want["app.css"] = looks.app_css(front, want["design/tokens.css"])
        read = lambda p: p.read_text(encoding="utf-8") if p.exists() else None
        say("app.css", [f"{front.name}/{n} is not what the look gives; run: python3 <toolkit>/design/check.py build" for n, css in want.items() if read(front / n) != css], "current")
    if lib:
        say("library", library(repo / lib), "the copy is unchanged")
    skip = [p.resolve() for p in (front, *([repo / lib] if lib else []))]
    gone = [f"{s.relative_to(repo)}: no such file or folder" for s in source if not s.exists()]
    css = sorted(f for s in source for f in ([s] if s.is_file() else s.rglob("*.css")) if f.suffix == ".css"
                 and "node_modules" not in f.parts and not any(p in f.resolve().parents for p in skip))
    if gone or not css:
        say("css", gone or ["no CSS file found: set source in [design] of .agent/profile.toml"], "")
    else:
        code, text = stylelint("stylelint.config.mjs", *css, reference=[front / "design/tokens.css", front / "components.css", *css])
        say("css", (text or f"stylelint: exit {code}").splitlines() if code else [], f"{len(css)} file(s)")
    if not gone:
        code, text = run("node", HERE / "literals.mjs", *source, cwd=repo)
        say("colours in code", text.splitlines() if code else [], text.splitlines()[-1] if text else "")
    return 1 if failed else 0


def build(front: Path) -> list[str]:
    """The two files that are made of the look: design/tokens.css and app.css."""
    if bad := build_css(front / "design/tokens.json", front / "design/tokens.css"):
        return bad
    (front / "app.css").write_text(looks.app_css(front, (front / "design/tokens.css").read_text(encoding="utf-8")), encoding="utf-8")
    return []


def page_of(front: Path, to: Path) -> Path:
    file = to / "parts.html"
    file.write_text(looks.page({"front": front}, looks.app_toml(front).get("name", "front"), looks.app_toml(front).get("line", "")), encoding="utf-8")
    return file


def in_browser(repo: Path) -> int:
    front = repo / profile(repo).get("front", "front")
    found = [fault_line(f) for f in front_check([front])["faults"]]
    if not any(" missing: " in l for l in found):   # with a part that is not there, there is no page
        with tempfile.TemporaryDirectory() as tmp:
            found += word_findings(page_of(front, Path(tmp)), ["front"])["front"]
    print(f"design: front in a browser: {'FAILED' if found else 'ok'}")
    for line in found:
        print(f"  {line.strip()}")
    return 1 if found else 0


def screens(repo: Path, make: bool) -> int:
    if not (repo / "node_modules/toolkit/package.json").is_file():
        raise Broken("screens: design/screens.spec.mjs reads the package `toolkit`: add it to devDependencies and run npm ci (a clone beside the repo is not enough for this part)")
    if os.environ.get("GITHUB_ACTIONS") != "true":
        print("design: screens: NOT COMPARED here; GitHub Actions compares the pictures", flush=True)
    with tempfile.TemporaryDirectory() as tmp:
        page = page_of(repo / profile(repo).get("front", "front"), Path(tmp))
        return subprocess.run([shutil.which("node") or "node", str(tool("@playwright/test", "playwright")), "test", "-c", "design/screens.config.mjs",
                               *(["--update-snapshots=all"] if make else [])], cwd=repo, env={**os.environ, "DESIGN_PARTS": str(page)}).returncode


def main(argv=None) -> int:
    args = sys.argv[1:] if argv is None else argv
    part, more = args[0] if args else os.environ.get("DESIGN_PART") or "lint", args[1:]
    if part not in ("lint", "front", "screens", "build") or more not in ([], ["--make"]) or (more and part != "screens"):
        print(__doc__, file=sys.stderr)
        return 2
    repo = Path.cwd()
    try:
        if part == "build":
            bad = build(repo / profile(repo).get("front", "front"))
            print("\n".join(bad) or "design: design/tokens.css and app.css are written")
            return 1 if bad else 0
        return screens(repo, bool(more)) if part == "screens" else {"lint": lint, "front": in_browser}[part](repo)
    except Broken as e:
        print(f"design: {e}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
