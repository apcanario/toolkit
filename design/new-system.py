#!/usr/bin/env python3
"""A token file over the shared kit, from one short direction file. Python 3.11+, Node 22.

    new-system.py <direction.toml> [--out <dir>] [--screens <folder>] [--into <folder> --letter A]

Writes <out>/<letter>/tokens.json (the format of directions.py), <out>/gallery/ (the kit's gallery in this look) and
<out>/screens/ (the three screens of a directions folder, default fixtures/tern), and runs the rule pack of verify/ on
both. --into also writes <folder>/<letter>/tokens.json. The format is in README.md. Exit 1: a named colour fails or a page
fails a rule. Exit 2: the direction file cannot be read.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import os
import re
import shutil
import sys
import tempfile
import tomllib
from pathlib import Path

import colour
import directions
from check import HERE, NS, TARGETS, TOOLKIT, build_css, run, token_findings, tool

UI = TOOLKIT / "ui"
HEX = re.compile(r"#[0-9a-fA-F]{6}")
NAMED = ("ground", "surface", "text", "muted", "line", "accent", "second", "signal", "good", "bad")
ROLES = ("display", "title", "body", "label")
SHAPE = {"density": ("compact", "regular", "airy"), "line": ("none", "hairline", "bold"),
         "shadow": ("none", "soft", "hard"), "card": ("open", "flat", "raised", "filled")}
# compact, regular, airy
DENSITY = {
    "compact": {"s": 8, "m": 10, "l": 14, "gutter": 12, "control": 14, "card": "10px", "chip": "4px 10px", "button": "6px 12px",
                "row": "6px", "tab": 48, "body": 1.3},
    "regular": {"s": 8, "m": 14, "l": 24, "gutter": 16, "control": 16, "card": "16px", "chip": "8px 14px", "button": "10px 16px",
                "row": "10px", "tab": 52, "body": 1.45},
    "airy": {"s": 12, "m": 20, "l": 36, "gutter": 22, "control": 17, "card": "24px", "chip": "10px 18px", "button": "14px 24px",
             "row": "16px", "tab": 60, "body": 1.65},
}


class Bad(Exception):
    """The direction file cannot be used."""


class Fails(Exception):
    """A named colour fails, and the file does not accept the change."""


# ---------- input ----------

def table(conf: dict, key: str, allowed, where: str = "") -> dict:
    got = conf.get(key, {})
    if not isinstance(got, dict):
        raise Bad(f"{where}{key}: must be a table")
    if unknown := sorted(set(got) - set(allowed)):
        raise Bad(f"{where}{key}.{unknown[0]}: unknown key; known: {', '.join(allowed)}")
    return got


def read_direction(path: Path) -> dict:
    try:
        conf = tomllib.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as e:
        raise Bad(f"{path.name}: {e}")
    keys = ("name", "idea", "fonts", "accept", "colours", "light", "dark", "type", "shape")
    if unknown := sorted(set(conf) - set(keys)):
        raise Bad(f"{unknown[0]}: unknown key; known: {', '.join(keys)}")
    if not isinstance(conf.get("name"), str) or not re.search(r"[A-Za-z0-9]", conf["name"]):
        raise Bad("name: needs a text")
    for key in ("colours", "light", "dark"):
        for k, v in table(conf, key, NAMED).items():
            if not isinstance(v, str) or not HEX.fullmatch(v):
                raise Bad(f"{key}.{k}: {v!r} is not a colour as #rrggbb")
            conf[key][k] = v.lower()
    if missing := [k for k in ("ground", "text", "accent") if k not in conf.get("colours", {})]:
        raise Bad(f"colours.{missing[0]}: missing")
    if "light" in conf and colour.oklch(conf["colours"]["ground"])[0] >= 0.5:
        raise Bad("light: colours.ground is light already; [light] is for a look whose ground is dark")

    faces = conf.get("fonts", [])
    for i, f in enumerate(faces):
        if not isinstance(f, dict) or set(f) - {"family", "weight", "file"} or not {"family", "file"} <= set(f):
            raise Bad(f"fonts[{i}]: needs family and file, and may have weight")
        file = (path.parent / f["file"]).resolve()
        if not file.is_file():
            raise Bad(f"fonts[{i}].file: {f['file']}: no such file")
        f.update(file=str(file), weight=f.get("weight", 400))

    kind = table(conf, "type", ("base", "ratio", *ROLES))
    for key, low, high in (("base", 14, 24), ("ratio", 1.05, 1.9)):
        if not isinstance(kind.get(key), (int, float)) or not low <= kind[key] <= high:
            raise Bad(f"type.{key}: needs a number from {low} to {high}")
    for role in ROLES:
        got = table(kind, role, ("family", "weight", "case", "track", "leading"), "type.")
        if not isinstance(got.get("family"), str):
            raise Bad(f"type.{role}.family: missing")
        if not isinstance(got.get("weight", 400), int) or not 1 <= got.get("weight", 400) <= 1000:
            raise Bad(f"type.{role}.weight: needs a number from 1 to 1000")
        if "case" in got and (role != "label" or got["case"] not in ("none", "uppercase", "lowercase")):
            raise Bad(f"type.{role}.case: only type.label has a case (none, uppercase, lowercase); it is the case of the controls")
        if not re.fullmatch(r"0|-?\d*\.?\d+(px|em)", got.get("track", "0")):
            raise Bad(f"type.{role}.track: needs px or em, for example \"0.04em\"")
        if "leading" in got and (not isinstance(got["leading"], (int, float)) or not 1 <= got["leading"] <= 2.2):
            raise Bad(f"type.{role}.leading: needs a number from 1 to 2.2")
        if got["family"] not in {f["family"] for f in faces} | directions.GENERIC:
            raise Bad(f"type.{role}.family: \"{got['family']}\" is not in fonts and is not a generic name")

    shape = table(conf, "shape", ("radius", *SHAPE))
    if not isinstance(shape.get("radius"), int) or not 0 <= shape["radius"] <= 999:
        raise Bad("shape.radius: needs a whole number of px from 0 to 999")
    for key, words in SHAPE.items():
        if shape.get(key) not in words:
            raise Bad(f"shape.{key}: needs one of {', '.join(words)}")

    accept = conf.setdefault("accept", [])
    if not isinstance(accept, list) or any(not isinstance(a, str) or not re.fullmatch(r"(light|dark)\.\w+", a) for a in accept):
        raise Bad("accept: needs a list of \"light.<colour>\" or \"dark.<colour>\"")
    return conf


# ---------- colours ----------

def schemes(conf: dict) -> tuple[dict, dict]:
    """The named or derived start colours of the light and the dark set, each as {name: (hex, named)}."""
    base = {k: (v, True) for k, v in conf["colours"].items()}
    over = lambda key: {k: (v, True) for k, v in conf.get(key, {}).items()}
    if colour.oklch(base["ground"][0])[0] < 0.5:  # a dark look stays dark in both schemes; [light] changes that
        return {**base, **over("light")}, {**base, **over("dark")}
    dark = {}
    for name, (value, _) in base.items():
        L, C, h = colour.oklch(value)
        if name == "ground":
            dark[name] = (colour.hex_of(0.17, C * 0.6, h), False)
        elif name == "surface":
            dark[name] = (colour.hex_of(0.22, C * 0.6, h), False)
        elif name == "text":
            dark[name] = (colour.hex_of(0.94, C * 0.5, h), False)
        elif name == "signal":  # a ground with its own text: the same in both
            dark[name] = (value, False)
        elif name in ("accent", "second") and C < 0.04:  # an ink accent turns over with the text; a mid grey reads as "off"
            dark[name] = (colour.hex_of(0.94, C, h), False)
        elif name in ("accent", "second", "good", "bad"):
            dark[name] = (colour.hex_of(max(L, 0.76), C * 0.9, h), False)
    return base, {**dark, **over("dark")}


def on(ground: str) -> str:
    """Text on a ground: near white or near black in its hue, else pure."""
    _, C, h = colour.oklch(ground)
    for pair in ((colour.hex_of(0.99, C * 0.1, h), colour.hex_of(0.16, C * 0.25, h)), ("#ffffff", "#000000")):
        best = max(pair, key=lambda c: colour.ratio(c, ground))
        if colour.ratio(best, ground) >= 4.5:
            return best
    return best


def palette(scheme: str, start: dict, conf: dict, said: list[str], failed: list[str]) -> dict:
    """All colours of one set. A named colour that fails stops the run; a derived one moves by the smallest step."""
    shape = conf["shape"]
    out: dict[str, str] = {}

    def settle(name: str, value: str, named: bool, needs: list[tuple[str, float]]) -> str:
        worst = lambda c: min((colour.ratio(c, out[g]) - w, colour.ratio(c, out[g]), g, w) for g, w in needs)
        _, was, ground, want = worst(value)
        if was >= want:
            return value
        to = colour.nearest(value, [(out[g], w) for g, w in needs])
        if to is None:
            failed.append(f"{scheme}.{name} {value} on {ground} {out[ground]}: {was:.2f}, needs {want}; no lightness of this hue passes")
            return value
        if named and f"{scheme}.{name}" not in conf["accept"]:
            failed.append(f"{scheme}.{name} {value} on {ground} {out[ground]}: {was:.2f}, needs {want}; nearest that passes: {to} "
                          f"(change it, or add \"{scheme}.{name}\" to accept)")
        else:
            said.append(f"{'accepted' if named else 'moved'} {scheme}.{name}: {value} -> {to}, on {ground} {was:.2f} -> {colour.ratio(to, out[ground]):.2f} (needs {want})")
        return to

    def take(name: str, derived: str, needs: list[tuple[str, float]] = ()) -> str:
        value, named = start.get(name, (derived, False))
        out[name] = settle(name, value, named, list(needs)) if needs else value
        return out[name]

    ground = take("ground", "")
    L = colour.oklch(ground)[0]
    lift = 0.0 if shape["card"] in ("open", "flat") else (0.05 if L < 0.5 else 0.04 if L < 0.955 else -0.035)
    take("surface", colour.shift(ground, lift))
    grounds = [("ground", 4.5), ("surface", 4.5)]
    take("text", "", grounds)
    take("muted", colour.mix(out["text"], ground, 0.3), grounds)
    edges = [("ground", 3.0), ("surface", 3.0)]
    take("line", out["text"] if shape["line"] == "bold" else colour.mix(out["text"], ground, 0.45), edges)
    accent = start["accent"][0]
    take("signal", accent)
    out["on-signal"] = on(out["signal"])
    take("accent", "", edges)
    out["on-accent"] = on(out["accent"])
    take("second", out["accent"], edges)
    take("bad", colour.hex_of(0.52, 0.19, 0.5), grounds)
    take("good", colour.hex_of(0.5, 0.13, 2.55), grounds)
    toward = -1 if colour.oklch(out["on-accent"])[0] > 0.5 else 1  # away from the text on it
    for name, by in (("accent-hover", 0.05), ("accent-pressed", 0.1)):
        out[name] = colour.shift(out["accent"], toward * by)
    return out


# ---------- the token file ----------

def color(value: str) -> dict:
    return {"$type": "color", "$value": {"colorSpace": "srgb", "components": [round(c, 4) for c in colour.parts(value)], "hex": value}}


def px(value: float) -> dict:
    return {"$type": "dimension", "$value": {"value": value, "unit": "px"}}


def text(value: str) -> dict:
    return {"$type": "string", "$value": value}


def ref(name: str) -> dict:
    return {"$type": "color", "$value": "{" + name + "}"}


def type_tokens(conf: dict) -> tuple[dict, dict]:
    kind, d = conf["type"], DENSITY[conf["shape"]["density"]]
    base, r = kind["base"], kind["ratio"]
    size = {"display": round(base * r ** 4), "title": round(base * r ** 2), "body": base, "label": max(12, round(base / r ** 0.5))}
    # a display face draws higher than its line: under 1.5 and 1.4 the rule "rhythm" can see two blocks touch
    lead = {"display": 1.5, "title": 1.4, "body": d["body"], "label": 1.3}
    fonts, out = {}, {}
    for role in ROLES:
        got = kind[role]
        generic = got["family"] in directions.GENERIC
        fonts[f"{role}-face"] = {"$type": "fontFamily", "$value": [got["family"]] if generic else [got["family"], "sans-serif"]}
        out[f"d-{role}-font"] = {"$type": "fontFamily", "$value": "{primitive." + role + "-face}"}
        # a large size never outgrows a narrow screen
        cap = {"display": 30, "title": 12}.get(role)
        out[f"d-{role}-size"] = text(f"min({size[role]}px, {cap}vw)") if cap else px(size[role])
        out[f"d-{role}-weight"] = {"$type": "fontWeight", "$value": got.get("weight", 400)}
        out[f"d-{role}-leading"] = {"$type": "number", "$value": got.get("leading", lead[role])}
        track = got.get("track", "0")
        out[f"d-{role}-track"] = px(0) if track == "0" else text(track)
    return fonts, out


def kit_tokens(conf: dict) -> dict:
    """The --k- names that differ from base.css: what the shape, the density and the label role say."""
    shape, label = conf["shape"], conf["type"]["label"]
    d = DENSITY[shape["density"]]
    radius, line = shape["radius"], shape["line"]
    pill = radius >= 16
    out = {"k-control-size": px(d["control"]), "k-control-weight": {"$type": "fontWeight", "$value": label.get("weight", 500)},
           "k-card-pad": text(d["card"]), "k-chip-pad": text(d["chip"]), "k-button-pad": text(d["button"]),
           "k-row-pad": text(f"{d['row']} 4px"), "k-tab-height": px(d["tab"]), "k-gap": px(d["s"])}
    if label.get("case"):
        out["k-control-case"] = text(label["case"])
    if label.get("track", "0") != "0":
        out["k-control-track"] = text(label["track"])

    rule = f"1px solid color-mix(in srgb, var(--ks-fg) 16%, transparent)"
    strong = "var(--ks-border) solid var(--ks-line)"
    edge = {"bold": strong, "hairline": rule, "none": "none"}[line]
    for name in ("k-card-border", "k-more-border", "k-sheet-border", "k-row-border", "k-tabs-border"):
        out[name] = text(edge)
    if line == "none":  # no rules: a row is a block of its own on the surface
        out["k-row-bg"] = text("var(--ks-surface)")
        out["k-row-pad"] = text(f"{d['row']} 16px")
    if line == "bold":  # what is selected is solid ink
        out |= {"k-chip-on-fg": ref("semantic.ks-bg"), "k-chip-on-bg": ref("semantic.ks-fg"), "k-chip-on-border": text("var(--ks-border) solid var(--ks-fg)"),
                "k-focus-ring": text("var(--ks-border) solid var(--ks-fg)")}

    if pill:
        for name in ("k-button-radius", "k-chip-radius", "k-choice-track-radius", "k-slider-track-radius", "k-slider-thumb-radius", "k-tab-radius"):
            out[name] = text("999px")
        out |= {"k-field-radius": px(min(radius, 24)), "k-tab-on-shadow": text("none"),
                "k-tab-on-bg": text("linear-gradient(color-mix(in srgb, var(--ks-accent) 18%, transparent) 0 0)"),
                "k-slider-track-size": px(8), "k-slider-thumb-size": px(28)}
    elif radius == 0:
        out |= {"k-tab-on-shadow": text("inset 0 6px 0 var(--k-slider-fill)"), "k-slider-track-size": px(8)}
    else:
        out["k-tab-on-shadow"] = text("inset 0 2px 0 var(--k-slider-fill)")

    if "second" in conf["colours"]:  # the second accent marks: the slider and the selected tab
        out |= {"k-slider-fill": ref("semantic.second-mark"), "k-slider-thumb": ref("semantic.second-mark")}
    if shape["card"] == "filled":
        # on the signal ground the main button's edge is the card's own ink: the accent need not contrast with the signal
        out |= {"k-card-bg": ref("semantic.signal-ground"), "k-card-fg": ref("semantic.signal-text"),
                "k-button-primary-border": text("var(--ks-border) solid var(--k-card-fg)")}
    if shape["card"] == "open":  # no box: a block is its words, between two rules
        out |= {"k-card-bg": text("none"), "k-card-border": text("none"), "k-card-radius": px(0), "k-card-pad": text(f"{d['card']} 0px"),
                "k-card-shadow": text("none"), "k-more-bg": text("none"), "k-more-border": text("none"), "k-more-pad": text(f"{d['row']} 0px")}
    return out


def build(conf: dict) -> tuple[dict, list[str]]:
    said, failed = [], []
    start = schemes(conf)
    light, dark = (palette(n, s, conf, said, failed) for n, s in zip(("light", "dark"), start))
    if failed:
        raise Fails("\n".join(failed))
    shape, d = conf["shape"], DENSITY[conf["shape"]["density"]]
    fonts, type_ = type_tokens(conf)
    shadow = {"none": "none", "soft": "0 8px 28px rgb(0 0 0 / .12)", "hard": "5px 5px 0 var(--ks-line)"}[shape["shadow"]]
    ease = {"compact": ".1s linear", "regular": ".18s ease-out", "airy": ".32s cubic-bezier(.2, .8, .2, 1)"}[shape["density"]]
    semantic = {"ks-bg": "ground", "ks-surface": "surface", "ks-fg": "text", "ks-muted": "muted", "ks-line": "line",
                "ks-accent": "accent", "ks-on-accent": "on-accent", "ks-danger": "bad",
                "second-mark": "second", "signal-ground": "signal", "signal-text": "on-signal"}
    semantic = {k: ref(f"primitive.{v}") for k, v in semantic.items()}
    semantic |= {
        "ks-font": {"$type": "fontFamily", "$value": "{primitive.label-face}"},
        "ks-font-text": {"$type": "fontFamily", "$value": "{primitive.body-face}"},
        "ks-radius": px(shape["radius"]), "ks-border": px({"none": 1, "hairline": 1, "bold": 3}[shape["line"]]),
        "ks-shadow": text(shadow), "ks-ease": text(ease), **type_,
        "d-space-s": px(d["s"]), "d-space-m": px(d["m"]), "d-space-l": px(d["l"]), "d-gutter": px(d["gutter"]),
    }
    pairs = [("ks-fg", "ks-bg"), ("ks-fg", "ks-surface"), ("ks-muted", "ks-bg"), ("ks-muted", "ks-surface"),
             ("ks-on-accent", "ks-accent"), ("ks-danger", "ks-surface"), ("ks-danger", "ks-bg"), ("good", "ks-surface"), ("signal-text", "signal-ground")]
    pairs = [{"fg": f, "bg": b} for f, b in pairs]
    edges = [("ks-line", "ks-bg"), ("ks-line", "ks-surface"), ("ks-accent", "ks-bg"), ("ks-accent", "ks-surface"), ("second", "ks-bg"), ("second", "ks-surface")]
    edges += [("signal-text", "signal-ground")] if shape["card"] == "filled" else []  # the edge of the main button on the card
    pairs += [{"fg": f, "bg": b, "min": 3} for f, b in edges]
    doc = {
        "$extensions": {NS: {"format": "2025.10 subset", "targets": TARGETS, "pairs": pairs}},
        "sets": {
            "light": {"primitive": {**{k: color(v) for k, v in light.items()}, **fonts}, "semantic": semantic},
            # ks-bg also stands here: a dark set with no name of its own (a dark look) builds into broken CSS
            "dark": {"primitive": {k: color(v) for k, v in dark.items() if v != light[k]}, "semantic": {"ks-bg": semantic["ks-bg"]}},
            "kit": {"component": kit_tokens(conf)},
        },
    }
    return doc, said


# ---------- the gallery and the screens ----------

def gallery(conf: dict, slug: str, css: str, out: Path) -> list[str]:
    """The kit's gallery in this look, as a site of its own, checked by the rule pack."""
    spec = importlib.util.spec_from_file_location("kit_gallery", UI / "gallery/build.py")
    kit = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(kit)
    for name in ("kit.css", "kit.js", "tokens/base.css"):
        (out / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(UI / name, out / name)
    (out / "tokens" / f"{slug}.css").write_text(css, encoding="utf-8")
    (out / "gallery/fonts").mkdir(parents=True, exist_ok=True)
    faces = []
    for f in conf.get("fonts", []):
        shutil.copy(f["file"], out / "gallery/fonts")
        faces.append(f'@font-face {{ font-family: "{f["family"]}"; font-weight: {f["weight"]}; font-display: swap; '
                     f'src: url(fonts/{Path(f["file"]).name}) format("woff2"); }}')
    (out / "gallery/fonts.css").write_text("\n".join(faces) + "\n", encoding="utf-8")
    scheme = ':root { color-scheme: light dark; }\n:root[data-theme="light"] { color-scheme: light; }\n:root[data-theme="dark"] { color-scheme: dark; }\n'
    (out / "gallery/gallery.css").write_text((UI / "gallery/gallery.css").read_text(encoding="utf-8") + scheme, encoding="utf-8")
    ps = kit.parts()
    (out / "gallery/states.css").write_text(kit.states_css((UI / "kit.css").read_text(encoding="utf-8")), encoding="utf-8")
    kit.ACCENT[slug] = "var(--ks-accent)"
    system = {"name": slug, "css": css, "about": conf.get("idea", conf["name"]), "gaps": [], "themes": True}
    page = re.sub(r'<nav class="g-nav".*?</nav>\n?', "", kit.system_page(system, ps, []), flags=re.S)
    (out / "gallery" / f"{slug}.html").write_text(page, encoding="utf-8")

    with tempfile.TemporaryDirectory() as tmp:
        result = Path(tmp) / "report.json"
        code, said = run("node", tool("@playwright/test", "playwright"), "test", "-c", HERE / "gallery.config.mjs",
                         env={"DESIGN_BASE": str(out), "DESIGN_PAGES": f"/gallery/{slug}.html", "DESIGN_REPORT": str(result)})
        got = json.loads(result.read_text(encoding="utf-8")) if result.exists() else None
    if got is None or bool(code) == got["ok"] or not got["pages"]:
        raise Bad(f"the rule pack did not run on the gallery (exit {code}):\n{said[:1500]}")
    print("\n".join(l for l in said.splitlines() if l.startswith("verify:")))
    found = [f"{f['page']} {f.get('theme', '')} {f['rule']}: {f['detail']}" for f in got["failures"]]
    found += [f"{u['test']}: did not finish ({u['status']})" for u in got["unfinished"]]
    code, said = run("node", "-e", PICTURE, str(out), slug, cwd=HERE)
    return found + ([f"the gallery pictures were not made: {said[-600:]}"] if code else [])


PICTURE = """
const [out, slug] = process.argv.slice(1);
(async () => {
  const { chromium } = require('@playwright/test');
  const { serve } = await import('../verify/dist/index.js');
  const site = await serve(out), browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM || undefined });
  for (const colorScheme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width: 1100, height: 800 }, colorScheme, reducedMotion: 'reduce' });
    await page.goto(`${site.origin}/gallery/${slug}.html`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${out}/${colorScheme}.png`, fullPage: true, animations: 'disabled' });
    await page.close();
  }
  await browser.close(); site.close();
})().catch(e => { console.error(e); process.exit(1); });
"""


def screens(conf: dict, letter: str, tokens: Path, source: Path, out: Path) -> list[str]:
    """The three screens of a directions folder in this look, through directions.py."""
    about = directions.read_config(source)
    shown = [directions.read_screen(source, n) for n in about["screens"]]
    shutil.rmtree(out, ignore_errors=True)
    out.mkdir(parents=True)
    mine = {"name": conf["name"], "idea": conf.get("idea", conf["name"]), "fonts": conf.get("fonts", [])}
    with tempfile.TemporaryDirectory() as tmp:
        (Path(tmp) / letter).mkdir()
        shutil.copy(tokens, Path(tmp) / letter / "tokens.json")
        look, found = directions.prepare(Path(tmp), letter, {"product": about["product"], letter: mine}, shown, out)
    if not look:
        return found
    report = {letter: {"name": mine["name"], "idea": mine["idea"], "ok": False, "failures": [], "not_measured": []}}
    directions.rule_pack(out, [letter], shown, report)
    report[letter]["ok"] = True  # the picture is wanted also when a rule fails: it shows what is wrong
    (out / "report.json").write_text(json.dumps({"product": about["product"], "screens": [[s["name"], s["title"]] for s in shown], "directions": report},
                                                indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    code, said = run("node", HERE / "shots.mjs", out)
    missed = sum(n["cases"] for n in report[letter]["not_measured"])
    print(f"screens: {len(report[letter]['failures'])} failure(s), contrast not measured: {missed} case(s)")
    return report[letter]["failures"] + ([f"the pictures were not made: {said[-600:]}"] if code else [])


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("direction", type=Path)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--screens", type=Path, default=HERE / "fixtures/tern", help="a directions folder whose screens are drawn")
    ap.add_argument("--into", type=Path, help="a directions folder that gets <letter>/tokens.json")
    ap.add_argument("--letter", choices=directions.LETTERS, default="A")
    args = ap.parse_args(argv)
    try:
        conf = read_direction(args.direction)
        slug = re.sub(r"[^a-z0-9]+", "-", conf["name"].lower()).strip("-")
        out = (args.out or args.direction.parent / "out" / slug).resolve()
        if out.exists() and any(out.iterdir()) and not (out / ".new-system").exists():
            raise Bad(f"{out}: not empty, and not a folder of this tool; nothing was deleted")
        doc, said = build(conf)
        shutil.rmtree(out, ignore_errors=True)
        (out / args.letter).mkdir(parents=True)
        (out / ".new-system").touch()
        tokens = out / args.letter / "tokens.json"
        tokens.write_text(json.dumps(doc, indent=1) + "\n", encoding="utf-8")
        for line in said:
            print(line)
        found = token_findings(tokens)
        if found:
            print("\n".join(found))
            return 1
        print(f"tokens: {tokens}")
        # the rule "measure" counts proportional text only: a mono body leaves it nothing, which is no fault of the look
        if "mono" in conf["type"]["body"]["family"].lower():
            os.environ["DESIGN_ALLOW_EMPTY"] = "measure"
        with tempfile.TemporaryDirectory() as tmp:
            css = Path(tmp) / "tokens.css"
            if bad := build_css(tokens, css):
                raise Bad(bad[0])
            found = gallery(conf, slug, css.read_text(encoding="utf-8"), out / "gallery")
        print(f"gallery: {len(found)} failure(s); {out / 'gallery'}")
        found += screens(conf, args.letter, tokens, args.screens.resolve(), out / "screens")
        for line in found:
            print(f"  {line}")
        if args.into and not found:
            to = args.into / args.letter
            to.mkdir(parents=True, exist_ok=True)
            shutil.copy(tokens, to / "tokens.json")
            lines = [f'  {{ family = "{f["family"]}", weight = {f["weight"]}, file = "{os.path.relpath(f["file"], args.into.resolve())}" }},' for f in conf.get("fonts", [])]
            print(f"written: {to / 'tokens.json'}; in directions.toml [{args.letter}]:\nfonts = [\n" + "\n".join(lines) + "\n]")
    except (Bad, directions.Bad) as e:
        print(f"new-system: {e}", file=sys.stderr)
        return 2
    except Fails as e:
        print(f"new-system: a named colour fails; nothing was written\n{e}", file=sys.stderr)
        return 1
    print(f"new-system: {'FAILED' if found else 'ok'}: {conf['name']}; {out}")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main())
