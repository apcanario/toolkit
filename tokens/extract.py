"""Read a CSS file, write a first design/tokens.json and design/tokens-report.md.

    python3 extract.py design/theme.css --out design        first extraction
    python3 extract.py --check design/tokens.json           validate a token file

Python 3.11+, standard library only. The format is described in README.md.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

NS = "com.apcanario.toolkit"
TIERS = ("primitive", "semantic", "component")
TYPES = ("color", "dimension", "fontFamily", "fontWeight", "duration", "shadow", "number", "string")

_NUM = r"-?(?:\d+\.?\d*|\.\d+)"
_HEX = re.compile(r"#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])")
_FUNC_COLOR = re.compile(rf"rgba?\(\s*({_NUM})[\s,]+({_NUM})[\s,]+({_NUM})(?:\s*[,/]\s*({_NUM}%?))?\s*\)")
_DIM = re.compile(rf"({_NUM})(px|rem)")
_DUR = re.compile(rf"({_NUM})(ms|s)")
_VAR = re.compile(r"var\(\s*--([\w-]+)\s*\)")
_GENERIC = {"serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui",
            "ui-serif", "ui-sans-serif", "ui-monospace", "ui-rounded"}


# ---------- CSS reading ----------

def strip_comments(css: str) -> str:
    """Blank out comments and keep the line numbers."""
    pat = re.compile(r"\"(?:\\.|[^\"\\])*\"|'(?:\\.|[^'\\])*'|/\*.*?\*/", re.S)
    return pat.sub(lambda m: re.sub(r"[^\n]", " ", m[0]) if m[0].startswith("/*") else m[0], css)


def _split(css: str, start: int, end: int):
    """Yield (prelude, prelude_offset, body_start, body_end); body_start is None for a declaration."""
    i, begin, depth, quote = start, start, 0, ""
    while i < end:
        c = css[i]
        if quote:
            if c == "\\":
                i += 1
            elif c == quote:
                quote = ""
        elif c in "\"'":
            quote = c
        elif c == "(":
            depth += 1
        elif c == ")":
            depth -= 1
        elif c == ";" and depth == 0:
            yield css[begin:i], begin, None, None
            begin = i + 1
        elif c == "{" and depth == 0:
            level, j, q = 1, i + 1, ""
            while j < end and level:
                d = css[j]
                if q:
                    if d == "\\":
                        j += 1
                    elif d == q:
                        q = ""
                elif d in "\"'":
                    q = d
                elif d == "{":
                    level += 1
                elif d == "}":
                    level -= 1
                j += 1
            yield css[begin:i], begin, i + 1, j - 1
            i, begin = j, j
            continue
        i += 1
    if css[begin:end].strip():
        yield css[begin:end], begin, None, None


def squash(text: str) -> str:
    return " ".join(text.split())


def declarations(css: str) -> list[dict]:
    """Every declaration with its at-rules, selector and line."""
    css = strip_comments(css)
    out: list[dict] = []

    def walk(start, end, at, selector):
        for prelude, offset, body, stop in _split(css, start, end):
            head = squash(prelude)
            if body is None:
                if ":" in head and not head.startswith("@"):
                    prop, value = head.split(":", 1)
                    lead = len(prelude) - len(prelude.lstrip())
                    out.append({"at": at, "selector": selector, "prop": prop.strip(),
                                "value": value.strip(), "line": css.count("\n", 0, offset + lead) + 1})
            elif head.startswith(("@media", "@supports", "@container", "@layer", "@keyframes")):
                walk(body, stop, at + (head,), selector)
            elif head.startswith("@"):
                walk(body, stop, at, head)
            else:
                walk(body, stop, at, head if selector is None else f"{selector} {head}")

    walk(0, len(css), (), None)
    return out


def custom_blocks(css: str) -> dict[tuple, dict[str, str]]:
    """{(at-rules, selector): {name: value}} for the custom properties, in source order."""
    blocks: dict[tuple, dict[str, str]] = {}
    for d in declarations(css):
        if d["prop"].startswith("--"):
            blocks.setdefault((d["at"], d["selector"]), {})[d["prop"][2:]] = d["value"]
    return blocks


# ---------- values ----------

def split_top(value: str, sep: str) -> list[str]:
    parts, depth, quote, cur = [], 0, "", ""
    for c in value:
        if quote:
            quote = "" if c == quote else quote
        elif c in "\"'":
            quote = c
        elif c == "(":
            depth += 1
        elif c == ")":
            depth -= 1
        elif c == sep and depth == 0:
            parts.append(cur.strip())
            cur = ""
            continue
        cur += c
    parts.append(cur.strip())
    return [p for p in parts if p]


def _number(text: str):
    n = float(text)
    return int(n) if n.is_integer() else n


def parse_color(text: str) -> dict | None:
    if _HEX.fullmatch(text):
        h = text[1:]
        if len(h) < 6:
            h = "".join(c * 2 for c in h)
        rgb = [int(h[i:i + 2], 16) for i in (0, 2, 4)]
        alpha = int(h[6:8], 16) / 255 if len(h) == 8 else 1
    else:
        m = _FUNC_COLOR.fullmatch(text)
        if not m:
            return None
        rgb = [float(x) for x in m.groups()[:3]]
        a = m[4] or "1"
        alpha = float(a[:-1]) / 100 if a.endswith("%") else float(a)
    out = {"colorSpace": "srgb", "components": [round(x / 255, 4) for x in rgb]}
    if alpha < 1:
        out["alpha"] = round(alpha, 4)
    out["hex"] = "#%02x%02x%02x" % tuple(round(x) for x in rgb)
    return out


def _length(text: str) -> dict | None:
    if text == "0":
        return {"value": 0, "unit": "px"}
    m = _DIM.fullmatch(text)
    return {"value": _number(m[1]), "unit": m[2]} if m else None


def parse_shadow(text: str) -> dict | None:
    words = split_top(text, " ")
    inset = "inset" in words
    words = [w for w in words if w != "inset"]
    colors = [w for w in words if parse_color(w)]
    lengths = [_length(w) for w in words if not parse_color(w)]
    if len(colors) != 1 or not 2 <= len(lengths) <= 4 or None in lengths:
        return None
    lengths += [{"value": 0, "unit": "px"}] * (4 - len(lengths))
    out = dict(zip(("offsetX", "offsetY", "blur", "spread"), lengths), color=parse_color(colors[0]))
    if inset:
        out["inset"] = True
    return out


def parse_font(text: str) -> list[str] | None:
    names = split_top(text, ",")
    quoted = [n[0] in "\"'" for n in names if n]
    if not names or not (any(quoted) or names[-1] in _GENERIC):
        return None
    if not all(q or re.fullmatch(r"[A-Za-z][\w -]*", n) for n, q in zip(names, quoted)):
        return None
    return [n.strip("\"'") for n in names]


def classify(name: str, text: str) -> tuple[str, object]:
    """CSS text to ($type, $value). What the format cannot say stays a string."""
    alias = _VAR.fullmatch(text)
    if alias:
        return "alias", alias[1]
    if (c := parse_color(text)) is not None:
        return "color", c
    if (m := _DIM.fullmatch(text)):
        return "dimension", {"value": _number(m[1]), "unit": m[2]}
    if (m := _DUR.fullmatch(text)):
        return "duration", {"value": _number(m[1]), "unit": m[2]}
    if re.fullmatch(_NUM, text):
        n = _number(text)
        return ("fontWeight", n) if "weight" in name and 1 <= n <= 1000 else ("number", n)
    if (s := parse_shadow(text)) is not None:
        return "shadow", s
    if (f := parse_font(text)) is not None:
        return "fontFamily", f
    return "string", text


def canonical(type_: str, value) -> str:
    """The plain CSS spelling of a typed value. The source spelling is kept only when it differs."""
    if type_ == "color":
        a = value.get("alpha", 1)
        return value["hex"] + ("" if a == 1 else "%02x" % round(a * 255))
    if type_ in ("dimension", "duration"):
        return f"{value['value']}{value['unit']}"
    if type_ == "fontFamily":
        return ", ".join(f'"{n}"' if " " in n else n for n in value)
    if type_ == "shadow":
        sizes = " ".join(canonical("dimension", value[k]) for k in ("offsetX", "offsetY", "blur", "spread"))
        return ("inset " if value.get("inset") else "") + f"{sizes} {canonical('color', value['color'])}"
    return str(value)


# ---------- token file ----------

def set_name(at: tuple, selector: str) -> str:
    if not at and selector == ":root":
        return "light"
    text = " ".join(at + (selector,))
    if re.search(r"prefers-color-scheme:\s*dark|data-theme=[\"']?dark", text):
        return "dark"
    if selector.startswith(":root"):
        text = " ".join(at) or selector
    return re.sub(r"[^a-z0-9]+", "-", text.lower().replace("@media", "")).strip("-")


def build_document(css: str) -> dict:
    blocks = custom_blocks(css)
    sets: dict[str, dict[str, str]] = {"light": {}}
    targets = []
    for (at, selector), props in blocks.items():
        name = set_name(at, selector)
        if name != "light":
            base, n = name, 2
            while name in sets and sets[name] != props:
                name, n = f"{base}-{n}", n + 1
        sets.setdefault(name, {}).update(props)
        targets.append({"set": name, "at": list(at), "selector": selector})

    known = {n for props in sets.values() for n in props}
    doc_sets = {}
    for name, props in sets.items():
        group = {}
        for prop, text in props.items():
            type_, value = classify(prop, text)
            if type_ == "alias":
                if value in known:
                    group[prop] = {"$value": "{primitive.%s}" % value}
                    continue
                type_, value = "string", text
            group[prop] = {"$type": type_, "$value": value}
        doc_sets[name] = {"primitive": group}
    _type_aliases(doc_sets)
    _spellings(doc_sets, sets)

    pairs = []
    for comment in re.findall(r"/\*.*?\*/", css, re.S):
        for line in re.findall(r"@pairs([^\n*]*)", comment):
            pairs += [{"fg": f, "bg": b} for f, b in re.findall(r"--([\w-]+)/--([\w-]+)", line)]
    return {"$extensions": {NS: {"format": "2025.10 subset", "targets": targets, "pairs": pairs}},
            "sets": doc_sets}


def _type_aliases(sets: dict) -> None:
    """Give each alias the type of the token it ends at."""
    for name, tree in sets.items():
        merged = flat(sets, name)
        for token in (t for group in tree.values() for t in group.values()):
            if "$type" not in token:
                found = resolve(merged, token)
                token["$type"] = found["$type"] if found else "string"


def _spellings(doc_sets: dict, sources: dict) -> None:
    """Keep the source CSS text where a builder would write the value another way.

    Builders respell colours, font lists, numbers and shadows. A name that has a
    spelling in one set gets it in all: Terrazzo merges an override into the base
    token, so an override without one would print the base's spelling.
    """
    needs = set()
    for name, tree in doc_sets.items():
        for prop, token in tree["primitive"].items():
            type_, text = token["$type"], sources[name][prop]
            if not alias_target(token) and (type_ in ("color", "fontFamily", "number", "shadow")
                                            or canonical(type_, token["$value"]) != text):
                needs.add(prop)
    for name, tree in doc_sets.items():
        for prop, token in tree["primitive"].items():
            if prop in needs:
                token["$extensions"] = {NS: {"css": sources[name][prop]}}


def flat(sets: dict, name: str) -> dict[str, dict]:
    """{'primitive.orange': token} for a set laid over the light set."""
    out = {}
    for tree in (sets["light"], sets.get(name, {})):
        for tier, group in tree.items():
            out.update({f"{tier}.{k}": v for k, v in group.items()})
    return out


def alias_target(token: dict) -> str | None:
    v = token.get("$value")
    m = re.fullmatch(r"\{([\w-]+\.[\w-]+)\}", v) if isinstance(v, str) else None
    return m[1] if m else None


def resolve(tokens: dict, token: dict) -> dict | None:
    seen = set()
    while (target := alias_target(token)) is not None:
        if target in seen or target not in tokens:
            return None
        seen.add(target)
        token = tokens[target]
    return token


def _agrees(name: str, token: dict, css: str) -> bool:
    target = alias_target(token)
    if target:
        return css == f"var(--{target.split('.', 1)[1]})"
    if token["$type"] == "string":
        return css == token["$value"]
    return classify(name, css) == (token["$type"], token["$value"])


def validate(doc: dict) -> list[str]:
    errors = []
    sets = doc.get("sets", {})
    if "light" not in sets:
        return ["no 'light' set"]
    light = flat(sets, "light")
    for name, tree in sets.items():
        merged = flat(sets, name)
        short: dict[str, str] = {}
        for key in merged:
            leaf = key.split(".", 1)[1]
            if leaf in short:
                errors.append(f"{name}: {leaf} is defined twice ({short[leaf]}, {key})")
            short[leaf] = key
        for tier, group in tree.items():
            if tier not in TIERS:
                errors.append(f"{name}: unknown tier {tier}")
            for leaf, token in group.items():
                where = f"{name}: {tier}.{leaf}"
                if name == "dark" and f"{tier}.{leaf}" not in light:
                    errors.append(f"{where}: a theme uses the same names as light; this name is new")
                if token.get("$type") not in TYPES:
                    errors.append(f"{where}: type {token.get('$type')} is not in the subset")
                    continue
                css = token.get("$extensions", {}).get(NS, {}).get("css")
                if css is None and light.get(f"{tier}.{leaf}", {}).get("$extensions", {}).get(NS, {}).get("css"):
                    errors.append(f"{where}: light stores a spelling, so this set must store one too")
                target = alias_target(token)
                if target:
                    if resolve(merged, token) is None:
                        errors.append(f"{where}: alias {target} does not resolve")
                    if tier == "component" and target.startswith("primitive."):
                        errors.append(f"{where}: a component never points at a primitive ({target})")
                if css is not None and not _agrees(leaf, token, css):
                    errors.append(f"{where}: stored spelling '{css}' does not match $value")
    for t in doc.get("$extensions", {}).get(NS, {}).get("targets", []):
        if t["set"] not in sets:
            errors.append(f"target names a missing set: {t['set']}")
    return errors


# ---------- report ----------

_NO_AUDIT = ("@font-face", "@page")


def _key(type_: str, value) -> str:
    return type_ + json.dumps(value, sort_keys=True)


def hard_coded(prop: str, value: str):
    """Yield (type, css text) for each literal of the subset in a normal declaration."""
    rest = _VAR.sub(" ", value)
    for m in _HEX.finditer(rest):
        yield "color", m[0]
    for m in _FUNC_COLOR.finditer(rest):
        yield "color", m[0]
    rest = _FUNC_COLOR.sub(" ", _HEX.sub(" ", rest))
    for m in re.finditer(rf"(?<![\w.#-])({_NUM})(px|rem|ms|s)(?![\w%])", rest):
        if float(m[1]):
            yield "duration" if m[2] in ("s", "ms") else "dimension", m[0]
    if prop == "font-weight" and re.fullmatch(r"\d{2,4}", value):
        yield "fontWeight", value
    if prop == "font-family" and parse_font(value):
        yield "fontFamily", value
    if prop in ("box-shadow", "text-shadow"):
        for part in split_top(value, ","):
            if parse_shadow(part):
                yield "shadow", part


def audit(css: str, doc: dict) -> list[dict]:
    """Literal values outside custom properties that equal no token value."""
    have = set()
    for tree in doc["sets"].values():
        for token in (t for g in tree.values() for t in g.values()):
            if not alias_target(token) and token["$type"] != "string":
                have.add(_key(token["$type"], token["$value"]))
    found: dict[tuple, dict] = {}
    for d in declarations(css):
        if d["prop"].startswith("--") or str(d["selector"]).startswith(_NO_AUDIT):
            continue
        for type_, text in hard_coded(d["prop"], d["value"]):
            parsed = classify("weight" if type_ == "fontWeight" else "", text)[1]
            if type_ == "shadow":
                parsed = parse_shadow(text)
            if _key(type_, parsed) in have:
                continue
            row = found.setdefault((type_, text), {"type": type_, "value": text, "count": 0, "lines": [], "props": []})
            row["count"] += 1
            row["lines"].append(d["line"])
            if d["prop"] not in row["props"]:
                row["props"].append(d["prop"])
    return sorted(found.values(), key=lambda r: (r["type"], -r["count"], r["value"]))


def propose(name: str, type_: str, css: str) -> str:
    """A semantic name to accept or refuse, from the CSS properties that read the token."""
    uses: dict[str, int] = {}
    for d in declarations(css):
        if d["prop"].startswith("--") or not re.search(rf"var\(\s*--{re.escape(name)}\s*[,)]", d["value"]):
            continue
        p = d["prop"]
        role = ("background" if p.startswith("background") else "text" if p == "color"
                else "border" if p.startswith(("border", "outline")) else "space"
                if p.startswith(("padding", "margin", "gap")) else "font" if p.startswith("font") else p)
        uses[role] = uses.get(role, 0) + 1
    if not uses:
        return "-"
    role = max(uses, key=lambda r: uses[r])
    return f"{'color' if type_ == 'color' else type_}.{role}.{name}"


def report(css: str, doc: dict, source: str) -> str:
    cell = lambda s: str(s).replace("|", "\\|")
    lines = [f"# Token report: {source}", "", "## Defined values", "",
             "Every token starts as primitive. Accept or refuse each proposed semantic name by hand.", "",
             "| Name | Set | Type | Value | Proposed semantic name |", "|---|---|---|---|---|"]
    proposals = {}
    for (at, selector), props in custom_blocks(css).items():
        where = set_name(at, selector)
        for name, text in props.items():
            type_ = doc["sets"]["light"]["primitive"].get(name, {}).get("$type") or classify(name, text)[0]
            proposals.setdefault(name, propose(name, type_, css))
            lines.append(f"| `--{name}` | {where} | {type_} | `{cell(text)}` | {proposals[name]} |")
    rows = audit(css, doc)
    lines += ["", "## Hard-coded values that match no token", "", f"{len(rows)} distinct values.", "",
              "| Type | Value | Count | Properties | Lines |", "|---|---|---|---|---|"]
    for r in rows:
        shown = ", ".join(map(str, r["lines"][:8])) + (" …" if len(r["lines"]) > 8 else "")
        lines.append(f"| {r['type']} | `{cell(r['value'])}` | {r['count']} | {', '.join(r['props'])} | {shown} |")
    return "\n".join(lines) + "\n"


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("css", nargs="?", help="CSS file to read")
    ap.add_argument("--out", default="design", help="folder for tokens.json and tokens-report.md")
    ap.add_argument("--force", action="store_true", help="overwrite an existing tokens.json")
    ap.add_argument("--check", metavar="TOKENS", help="validate a token file and stop")
    args = ap.parse_args(argv)
    if args.check:
        errors = validate(json.loads(Path(args.check).read_text(encoding="utf-8")))
        print("\n".join(errors) or "PASS")
        return 1 if errors else 0
    if not args.css:
        ap.error("give a CSS file or --check")
    out = Path(args.out)
    target = out / "tokens.json"
    if target.exists() and not args.force:
        print(f"{target} exists; it may hold hand edits. Use --force to replace it.", file=sys.stderr)
        return 2
    css = Path(args.css).read_text(encoding="utf-8")
    doc = build_document(css)
    out.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(doc, indent=2) + "\n", encoding="utf-8")
    (out / "tokens-report.md").write_text(report(css, doc, Path(args.css).name), encoding="utf-8")
    count = sum(len(g) for t in doc["sets"].values() for g in t.values())
    print(f"{target}: {len(doc['sets'])} sets, {count} token entries, "
          f"{len(audit(css, doc))} hard-coded values with no token")
    return 0


if __name__ == "__main__":
    sys.exit(main())
