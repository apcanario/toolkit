#!/usr/bin/env python3
"""The named values of a look, from one short file: a token file and the four roles. Python 3.11+, standard library only.

    new-system.py <look.toml> --into <directions folder> --letter A [--force]

Writes <folder>/A/design/tokens.json (light and dark, contrast measured) and <folder>/A/roles.json, and prints the @font-face lines for
components.css. It draws nothing: components.css and markup/ are drawn by hand, for each look again (README.md). The names in the token file
are a start: add your own. It does not write over a token file (--force does). Exit 1: a named colour fails. Exit 2: the file cannot be read.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import tomllib
from pathlib import Path

import colour
import front
from front import GENERIC, NS

LETTERS = ("A", "B", "C")
HEX = re.compile(r"#[0-9a-fA-F]{6}")
NAMED = ("ground", "surface", "text", "muted", "line", "accent", "second", "signal", "good", "bad")
MADE = ("on-accent", "on-signal", "accent-hover", "accent-pressed")
ROLES = ("display", "title", "body", "label")
SHAPE = {"density": ("compact", "regular", "airy"), "line": ("none", "hairline", "bold"), "shadow": ("none", "soft", "hard")}
SPACE = {"compact": (6, 10, 14), "regular": (8, 14, 24), "airy": (12, 20, 36)}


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
    keys = ("name", "idea", "fonts", "accept", "colours", "own", "light", "dark", "type", "shape")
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
    mode = base_mode(conf)
    if mode in conf:
        raise Bad(f"{mode}: colours.ground is {mode} already; [{'dark' if mode == 'light' else 'light'}] is for the other mode")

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
            raise Bad(f"type.{role}.case: only type.label has a case (none, uppercase, lowercase)")
        if not re.fullmatch(r"0|-?\d*\.?\d+(px|em)", got.get("track", "0")):
            raise Bad(f"type.{role}.track: needs px or em, for example \"0.04em\"")
        if "leading" in got and (not isinstance(got["leading"], (int, float)) or not 1 <= got["leading"] <= 2.2):
            raise Bad(f"type.{role}.leading: needs a number from 1 to 2.2")
        if got["family"] not in {f["family"] for f in faces} | GENERIC:
            raise Bad(f"type.{role}.family: \"{got['family']}\" is not in fonts and is not a generic name")

    if isinstance(conf.get("shape"), dict) and conf["shape"].pop("card", None):
        conf["note"] = "shape.card is not read any more: a card is drawn by hand"
    shape = conf["shape"] = {"density": "regular", "radius": 0, "line": "hairline", "shadow": "none", **table(conf, "shape", ("radius", *SHAPE))}
    if not isinstance(shape.get("radius"), int) or not 0 <= shape["radius"] <= 999:
        raise Bad("shape.radius: needs a whole number of px from 0 to 999")
    for key, words in SHAPE.items():
        if shape.get(key) not in words:
            raise Bad(f"shape.{key}: {shape[key]!r} is not one of {', '.join(words)}")

    for name, value in conf.get("own", {}).items():
        both = value if isinstance(value, list) else [value, value]
        if not re.fullmatch(r"[a-z][a-z0-9-]*", name) or name in NAMED + MADE:
            raise Bad(f"own.{name}: needs a name in small letters that is not one of {', '.join(NAMED + MADE)}")
        if len(both) != 2 or any(not isinstance(v, str) or not HEX.fullmatch(v) for v in both):
            raise Bad(f'own.{name}: needs "#rrggbb", or two of them: ["<light>", "<dark>"]')
        conf["own"][name] = dict(zip(("light", "dark"), (v.lower() for v in both)))

    accept = conf.setdefault("accept", [])
    if not isinstance(accept, list) or any(not isinstance(a, str) or not re.fullmatch(r"(light|dark)\.\w+", a) for a in accept):
        raise Bad("accept: needs a list of \"light.<colour>\" or \"dark.<colour>\"")
    return conf


# ---------- colours ----------

def base_mode(conf: dict) -> str:
    """The mode of the ground that the file names. The other one is worked out."""
    return "light" if colour.oklch(conf["colours"]["ground"])[0] >= 0.5 else "dark"


def schemes(conf: dict) -> dict:
    """mode -> the named or worked-out start colours, each as name -> (hex, named). The base mode comes first."""
    base = {k: (v, True) for k, v in conf["colours"].items()}
    mode, other = base_mode(conf), {}
    dark = mode == "light"      # the other mode is dark
    for name, (value, _) in base.items():
        L, C, h = colour.oklch(value)
        if name == "ground":
            other[name] = colour.hex_of(0.17, C * 0.6, h) if dark else colour.hex_of(0.96, min(C, 0.02), h)
        elif name == "surface":
            other[name] = colour.hex_of(0.22, C * 0.6, h) if dark else colour.hex_of(0.99, min(C, 0.01), h)
        elif name == "text":
            other[name] = colour.hex_of(0.94, C * 0.5, h) if dark else colour.hex_of(0.22, C, h)
        elif name == "signal":  # a ground with its own text: the same in both
            other[name] = value
        elif name in ("accent", "second") and C < 0.04:  # an ink accent turns over with the text; a mid grey reads as "off"
            other[name] = colour.hex_of(0.94 if dark else 0.22, C, h)
        elif name in ("accent", "second", "good", "bad"):
            other[name] = colour.hex_of(max(L, 0.76) if dark else min(L, 0.56), C * (0.9 if dark else 1), h)
    second = "dark" if dark else "light"
    return {mode: base, second: {**{k: (v, False) for k, v in other.items()}, **{k: (v, True) for k, v in conf.get(second, {}).items()}}}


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
    take("surface", colour.shift(ground, 0.05 if L < 0.5 else 0.04 if L < 0.955 else -0.035))
    grounds = [("ground", 4.5), ("surface", 4.5)]
    take("text", "", grounds)
    take("muted", colour.mix(out["text"], ground, 0.3), grounds)
    edges = [("ground", 3.0), ("surface", 3.0)]
    take("line", out["text"] if shape["line"] == "bold" else colour.mix(out["text"], ground, 0.45), edges)
    take("accent", "", edges)
    out["on-accent"] = on(out["accent"])
    if "second" in start:
        take("second", "", edges)
    if "signal" in start:
        take("signal", "")
        out["on-signal"] = on(out["signal"])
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


def type_tokens(conf: dict, letter: str) -> dict:
    """The faces and the sizes. A drawing sets its larger words by its tile (cqw, cqh): these are the sizes that stay."""
    kind = conf["type"]
    base, r = kind["base"], kind["ratio"]
    size = {"display": round(base * r ** 4), "title": round(base * r ** 2), "body": base, "label": max(12, round(base / r ** 0.5))}
    own = {f["family"] for f in conf.get("fonts", [])}
    out = {}
    for role in ROLES:
        got = kind[role]
        family = [f"{letter}/{got['family']}", "sans-serif"] if got["family"] in own else [got["family"]]
        # a family with a "/" in it needs quotes, and tokens/build.mjs puts them round a name with a space only
        spelled = {"$extensions": {NS: {"css": ", ".join([f'"{family[0]}"', *family[1:]])}}} if got["family"] in own else {}
        out |= {f"face-{role}": {"$type": "fontFamily", "$value": family, **spelled}, f"text-{role}": px(size[role]),
                f"weight-{role}": {"$type": "fontWeight", "$value": got.get("weight", 400)}}
        if "leading" in got:
            out[f"leading-{role}"] = {"$type": "number", "$value": got["leading"]}
        if got.get("track", "0") != "0":
            out[f"track-{role}"] = text(got["track"])
        if got.get("case", "none") != "none":
            out[f"case-{role}"] = text(got["case"])
    return out


def build(conf: dict, letter: str = "A") -> tuple[dict, list[str]]:
    said, failed = [], []
    sets = {mode: palette(mode, start, conf, said, failed) for mode, start in schemes(conf).items()}
    if failed:
        raise Fails("\n".join(failed))
    for mode in sets:      # the colours of the look's own things: taken as they are, and measured by the front check where words stand on them
        sets[mode] |= {name: value[mode] for name, value in conf.get("own", {}).items()}
    base, other = sets
    shape = conf["shape"]
    small, middle, large = SPACE[shape["density"]]
    values = {**type_tokens(conf, letter), "space-s": px(small), "space-m": px(middle), "space-l": px(large), "radius": px(shape["radius"]),
              "border": px({"none": 0, "hairline": 1, "bold": 3}[shape["line"]])}
    if shape["shadow"] != "none":
        values["shadow"] = text({"soft": "0 8px 28px rgb(0 0 0 / .14)", "hard": "5px 5px 0 var(--line)"}[shape["shadow"]])
    pairs = [{"fg": f, "bg": b} for f, b in (("text", "ground"), ("text", "surface"), ("muted", "ground"), ("muted", "surface"), ("on-accent", "accent"),
                                             ("bad", "ground"), ("bad", "surface"), ("good", "ground"), ("good", "surface"))]
    pairs += [{"fg": "on-signal", "bg": "signal"}] if "signal" in sets[base] else []
    pairs += [{"fg": f, "bg": b, "min": 3} for f in ("line", "accent", "second") if f in sets[base] for b in ("ground", "surface")]
    doc = {
        "$extensions": {NS: {"format": "2025.10 subset", "targets": front.targets(base), "pairs": pairs, **({"base": "dark"} if base == "dark" else {})}},
        "sets": {base: {"primitive": {k: color(v) for k, v in sets[base].items()}, "semantic": values},
                 other: {"primitive": {k: color(v) for k, v in sets[other].items() if v != sets[base].get(k)}}},
    }
    return doc, said


def faces(conf: dict, letter: str) -> str:
    return "\n".join(f'@font-face {{ font-family: "{letter}/{f["family"]}"; font-weight: {f["weight"]}; font-display: swap; src: url(fonts/{Path(f["file"]).name}) format("woff2"); }}'
                     for f in conf.get("fonts", []))


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("look", type=Path)
    ap.add_argument("--into", type=Path, required=True, help="the directions folder")
    ap.add_argument("--letter", choices=LETTERS, default="A")
    ap.add_argument("--force", action="store_true", help="write over the token file that is there")
    args = ap.parse_args(argv)
    to = args.into / args.letter
    files = {"design/tokens.json": None, "roles.json": {r: r for r in front.CONTRACT["roles"]}}
    try:
        conf = read_direction(args.look)
        if there := [n for n in files if (to / n).exists() and not args.force]:
            raise Bad(f"{to / there[0]} is there already, perhaps with names of your own; --force writes over it")
        files["design/tokens.json"], said = build(conf, args.letter)
    except Bad as e:
        print(f"new-system: {e}", file=sys.stderr)
        return 2
    except Fails as e:
        print(f"new-system: a named colour fails; nothing was written\n{e}", file=sys.stderr)
        return 1
    for name, doc in files.items():
        (to / name).parent.mkdir(parents=True, exist_ok=True)
        (to / name).write_text(json.dumps(doc, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    for line in [*said, *([conf["note"]] if "note" in conf else [])]:
        print(line)
    if css := faces(conf, args.letter):
        print(f"copy the font files and their licences to {to / 'fonts'}, and begin {to / 'components.css'} with:\n{css}")
    if found := front.token_findings(to):
        print("\n".join(found))
        return 1
    print(f"new-system: {conf['name']}: {to / 'design/tokens.json'}, {to / 'roles.json'}. Next, draw components.css and markup/ by hand (README.md, 1)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
