#!/usr/bin/env python3
"""The drift checks of a product with a locked look. Python 3.11+, Node 22.

    check.py lint       design/tokens.json, design/tokens.css, the kit's copy, every CSS file, every colour in a string
    check.py screens    the screenshots against design/approved/ (compared in GitHub Actions only)

With no word it runs the part that DESIGN_PART names (set by gate.py), else lint. Paths come from [design] in
.agent/profile.toml: source = ["src"], kit = "src/kit" (optional). Exit 1 on a finding.
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import tempfile
import tomllib
from pathlib import Path

HERE = Path(__file__).resolve().parent
TOOLKIT = HERE.parent
sys.path.insert(0, str(TOOLKIT / "tokens"))

import contrast  # noqa: E402
from extract import NS, alias_target, base_of, flat, resolve, validate  # noqa: E402

LAYER = "@layer kit.tokens"
# where each set of a direction's token file prints; the kit asks for .k-accent beside every --k- name
TARGETS = [
    {"set": "light", "at": [LAYER], "selector": ":root"},
    {"set": "dark", "at": [LAYER, "@media (prefers-color-scheme: dark)"], "selector": ':root:not([data-theme="light"])'},
    {"set": "dark", "at": [LAYER], "selector": ':root[data-theme="dark"]'},
    {"set": "kit", "at": [LAYER], "selector": ":root, .k-accent"},
]
CONTRACT = json.loads((HERE / "contract.json").read_text(encoding="utf-8"))["names"]
# the browser of a Claude cloud session is not the build that Playwright asks for (media/common.py does the same)
if not os.environ.get("VERIFY_CHROMIUM") and Path("/opt/pw-browsers/chromium").exists():
    os.environ["VERIFY_CHROMIUM"] = "/opt/pw-browsers/chromium"
PAIRS = [("ks-fg", "ks-bg"), ("ks-fg", "ks-surface"), ("ks-muted", "ks-bg"), ("ks-muted", "ks-surface"), ("ks-on-accent", "ks-accent")]


def run(*args, cwd=None, env=None) -> tuple[int, str]:
    """Exit code and all output. A tool that is not there is a failure, never a pass."""
    exe = shutil.which(args[0])
    if not exe:
        return 127, f"{args[0]}: not installed"
    got = subprocess.run([exe, *map(str, args[1:])], cwd=cwd, env={**os.environ, **(env or {})},
                         stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8")
    return got.returncode, got.stdout.strip()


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


def kit_part(doc: dict) -> dict:
    """The --ks- and --k- names only, with every other name put in its place: what ui/check.mjs can read."""
    ours = lambda key: key.split(".", 1)[1].startswith(("ks-", "k-"))
    light, sets = flat(doc["sets"], "light"), {}
    for name, tree in doc["sets"].items():
        merged, tiers = flat(doc["sets"], name), {}
        for key, token in merged.items():
            tier, leaf = key.split(".", 1)
            if not ours(key):
                continue
            if not ours(alias_target(token) or "."):
                # a colour named elsewhere can change in the dark while the --ks- name that points at it does not
                token, base = resolve(merged, token), key in light and resolve(light, light[key])
                if name != "light" and leaf not in tree.get(tier, {}) and token == base:
                    continue
            elif leaf not in tree.get(tier, {}):
                continue
            tiers.setdefault(tier, {})[leaf] = token
        sets[name] = tiers
    return {"$extensions": doc["$extensions"], "sets": sets}


def token_findings(path: Path) -> list[str]:
    """Everything that can be wrong in a token file, before a page is drawn."""
    try:
        doc = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as e:
        return [f"{path.name}: {e}"]
    out = [f"{path.name}: {e}" for e in validate(doc)]
    if out:
        return out
    if base_of(doc) != "light":   # a dark-first file of extract.py: `:root` is not the light theme
        return [f"{path.name}: the base set is '{base_of(doc)}'; a product's token file has the light theme in :root"]
    ext = doc.get("$extensions", {}).get(NS, {})
    out += [f"{path.name}: no '{s}' set" for s in ("dark", "kit") if s not in doc["sets"]]
    if ext.get("targets") != TARGETS:
        out.append(f"{path.name}: the targets are not the four of design/README.md")
    light = {k.split(".", 1)[1]: resolve(flat(doc["sets"], "light"), t) for k, t in flat(doc["sets"], "light").items()}
    for name, want in CONTRACT.items():
        if name not in light:
            out.append(f"{path.name}: --{name} is missing ({want['what']})")
        elif light[name]["$type"] not in want["types"]:
            out.append(f"{path.name}: --{name} is a {light[name]['$type']}, not a {' or '.join(want['types'])}")
    have = {(p["fg"], p["bg"]) for p in ext.get("pairs", [])}
    out += [f"{path.name}: the pair --{f} on --{b} is not declared" for f, b in PAIRS if (f, b) not in have]
    out += [f"contrast: {line}" for line in contrast.check(doc)[0] if line.startswith("FAIL")]
    if out:
        return out
    with tempfile.TemporaryDirectory() as tmp:
        part, css = Path(tmp) / "kit.json", Path(tmp) / path.with_suffix(".css").name
        part.write_text(json.dumps(kit_part(doc)), encoding="utf-8")
        out += build_css(part, css)
        if not out:
            code, text = run("node", TOOLKIT / "ui/check.mjs", "--tokens", css)
            if code:
                out += [f"ui/check.mjs: {line}" for line in text.splitlines()]
    return out


def stylelint(config: str, *files, reference) -> tuple[int, str]:
    """reference: the CSS files that may define a name."""
    return run("node", tool("stylelint", "stylelint"), "--config", HERE / config, *files, env={"DESIGN_REFERENCE": json.dumps([str(f) for f in reference])})


def lint(repo: Path) -> int:
    profile = repo / ".agent/profile.toml"
    conf = tomllib.loads(profile.read_text(encoding="utf-8")).get("design", {}) if profile.exists() else {}
    source, kit = [repo / s for s in conf.get("source", ["src"])], conf.get("kit")
    failed = 0

    def say(name: str, found: list[str], ok: str):
        nonlocal failed
        failed += bool(found)
        print(f"design: {name}: {'FAILED' if found else 'ok'}{'' if found else ', ' + ok}")
        for line in found:
            print(f"  {line}")

    tokens = repo / "design/tokens.json"
    say("tokens", token_findings(tokens), "design/tokens.json")
    with tempfile.TemporaryDirectory() as tmp:
        fresh, have = Path(tmp) / "tokens.css", repo / "design/tokens.css"
        found = build_css(tokens, fresh)
        if not found and (not have.exists() or have.read_text(encoding="utf-8") != fresh.read_text(encoding="utf-8")):
            found = ["design/tokens.css is not what design/tokens.json gives; run: node <toolkit>/tokens/build.mjs design/tokens.json design/tokens.css"]
    say("tokens.css", found, "current")
    if kit:
        code, text = run("node", TOOLKIT / "ui/check.mjs", "--copy", repo / kit)
        say("kit", text.splitlines() if code else [], "the copy is unchanged")
    skip = (repo / kit).resolve() if kit else None
    gone = [f"{s.relative_to(repo)}: no such file or folder" for s in source if not s.exists()]
    css = sorted(f for s in source for f in ([s] if s.is_file() else s.rglob("*.css")) if f.suffix == ".css"
                 and "node_modules" not in f.parts and (skip is None or skip not in f.resolve().parents))
    layout = repo / "design/layout.css"
    css += [layout] if layout.exists() else []
    if gone or not css:
        say("css", gone or ["no CSS file found: set source in [design] of .agent/profile.toml"], "")
    else:
        code, text = stylelint("stylelint.config.mjs", *css, reference=[repo / "design/tokens.css", *css])
        say("css", (text or f"stylelint: exit {code}").splitlines() if code else [], f"{len(css)} file(s)")
    if not gone:
        code, text = run("node", HERE / "literals.mjs", *source, cwd=repo)
        say("colours in code", text.splitlines() if code else [], text.splitlines()[-1] if text else "")
    return 1 if failed else 0


def screens(repo: Path) -> int:
    if os.environ.get("GITHUB_ACTIONS") != "true":
        print("design: screens: NOT COMPARED here; GitHub Actions compares the pictures", flush=True)
    return subprocess.run([shutil.which("node") or "node", str(tool("@playwright/test", "playwright")), "test", "-c", "design/screens.config.mjs"], cwd=repo).returncode


def main(argv=None) -> int:
    args = sys.argv[1:] if argv is None else argv
    part = args[0] if args else os.environ.get("DESIGN_PART") or "lint"
    if part not in ("lint", "screens") or len(args) > 1:
        print(__doc__, file=sys.stderr)
        return 2
    return {"lint": lint, "screens": screens}[part](Path.cwd())


if __name__ == "__main__":
    sys.exit(main())
