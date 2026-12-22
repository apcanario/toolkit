"""One page that shows a token file: colours with contrast, fonts, spacing, radius, both themes.

    python3 showcase.py design/tokens.json --name Groovebox --out showcase.html
        [--ground NAME] [--text NAME] [--fonts DIR]

No script on the page. The page is painted with the file's own ground, text and font. What the file does not say
is shown as unknown: no contrast is measured without a ground, and nothing passes or fails without a declared pair.
Another program calls `render()` and puts the parts in its own frame. Python 3.11+, standard library only.
"""
from __future__ import annotations

import argparse
import base64
import html
import json
import re
import sys
from pathlib import Path

from contrast import measure, over, ratio
from extract import NS, _GROUNDS, _TEXTS, alias_target, base_of, canonical, flat, luminance, resolve, split_top, validate

HERE = Path(__file__).resolve().parent
# names that are listed first: the surfaces, the text on them and the lines between
SURFACE = _GROUNDS + _TEXTS + ("card", "surface", "muted", "dim", "mute", "line", "line-2", "grid", "border")
SHOWN = 6           # main colours in the open list, after the surfaces; the rest is folded
PAIRED = 8          # and up to this many when the file's pairs name them
LARGEST = 96        # a type size is drawn between 11 px (the rule pack's floor) and this
PAIR_ROWS = 12      # more checks than this: the count and the failures are open, the whole list is folded
_WORDS = re.compile(r"^(text|fg|ink)($|-)")
FAMILY = 3          # names that share `stem-` from this many on are folded as one family
_RADIUS = re.compile(r"^(r|radius|rad|rounded)($|-|\d)|-radius$")
_SPACE = re.compile(r"^(pad|gap|space|spacing|sp|s|group|gutter|margin)($|-|\d)|-(pad|gap|space)$")
_TYPE_SIZE = re.compile(r"^(fs|font|text|type|heading|body|caption|title|display|label|h[1-6])($|-|\d)|-(fs|font-size|text-size)$")
_BOX = re.compile(r"(^|-)(width|height|max|min|gap|pad|padding|margin|space|spacing|radius|border|shadow|indent|offset|bar|icon)($|-|\d)")
_SURFACE_NAME = re.compile(r"^(bg|background|ground|paper|card|surface|panel)($|-)|-(bg|background|surface)$")
_LINE_NAME = re.compile(r"^(line|border|grid|rule|divider)($|-)|-(line|border)$")
_FONT_NAME = re.compile(r"[A-Za-z0-9][A-Za-z0-9 _-]*")
_GENERICS = {"serif": "serif", "sans-serif": "sans-serif", "monospace": "monospace", "system-ui": "system-ui",
             "ui-monospace": "monospace", "cursive": "cursive"}


def esc(value) -> str:
    return html.escape(str(value), quote=True)


def _leaf(key: str) -> str:
    return key.split(".", 1)[1]


def _hex(rgb) -> str:
    return "#%02x%02x%02x" % tuple(max(0, min(255, round(c * 255))) for c in rgb)


def _spelled(token: dict) -> str:
    css = token.get("$extensions", {}).get(NS, {}).get("css")
    if css is not None:
        return css
    if token["$type"] == "string":
        return str(token["$value"])
    return canonical(token["$type"], token["$value"])


class Theme:
    """One theme: its tokens by name, and its ground and text when the file lets us know them."""

    def __init__(self, set_name: str, tokens: dict, ground: str | None, text: str | None):
        self.set = set_name
        self.all = tokens
        self.named = {_leaf(k): t for k, t in tokens.items()}
        self.ground_name, self.text_name = ground, text
        self.grounds: set = set()   # the colours that a declared pair uses as its ground
        self.ground = self._opaque(ground)
        self.text = self._opaque(text)
        self.label = self._label()

    def colour(self, name: str | None):
        """(components, alpha) of a colour token, or None."""
        token = self.named.get(name)
        token = resolve(self.all, token) if token else None
        if not token or token["$type"] != "color" or token["$value"].get("colorSpace") != "srgb":
            return None
        return token["$value"]["components"], token["$value"].get("alpha", 1.0)

    def _opaque(self, name):
        found = self.colour(name)
        return found[0] if found and found[1] >= 1 else None

    def _label(self) -> str:
        """By what the colours are; by the set's name only when they do not say."""
        if self.ground and self.text and ratio(self.ground, self.text) >= 3:
            return "Dark" if luminance(self.ground) < luminance(self.text) else "Light"
        return {"light": "Light", "dark": "Dark"}.get(self.set, "Theme")

    def on_ground(self, name: str) -> float | None:
        found = self.colour(name)
        if not found or not self.ground:
            return None
        return ratio(over(found[0], found[1], self.ground), self.ground)


def themes(doc: dict, ground: str | None = None, text: str | None = None) -> list[Theme]:
    """The base theme and the other one, light first."""
    base = base_of(doc)
    sets = doc["sets"]
    first = flat(sets, base, base)
    names = {_leaf(k) for k in first}
    pairs = doc.get("$extensions", {}).get(NS, {}).get("pairs", [])
    candidates = [(p["bg"], p["fg"]) for p in pairs[:1]] + [(g, t) for g in _GROUNDS for t in _TEXTS]
    found = next(((g, t) for g, t in candidates if g in names and t in names), (None, None))
    ground, text = ground or found[0], text or found[1]
    out = [Theme(base, first, ground, text)]
    out += [Theme(n, flat(sets, n, base), ground, text) for n in ("light", "dark")
            if n != base and n in sets and sets[n]]
    for theme in out:
        theme.grounds = {p["bg"] for p in pairs}
    if base == "base" or len({t.label for t in out}) != len(out):   # two that look alike keep their set names
        for t in out[1:] if base == "base" else out:
            t.label = t.set.capitalize()
    return sorted(out, key=lambda t: t.label != "Light")


def _family(token: dict, tokens: dict) -> list[str] | None:
    """The font list of a token; a `string` token counts when its first name is quoted."""
    token = resolve(tokens, token)
    if not token:
        return None
    if token["$type"] == "fontFamily":
        names = token["$value"]
    elif token["$type"] == "string" and str(token["$value"]).startswith(("\"", "'")):
        names = [n.strip().strip("\"'") for n in split_top(str(token["$value"]), ",")]
    else:
        return None
    return [n for n in names if isinstance(n, str) and _FONT_NAME.fullmatch(n.lstrip("-"))] or None


def fonts_of(theme: Theme) -> list[tuple[str, list[str]]]:
    return [(n, f) for n, t in theme.named.items() if (f := _family(t, theme.all))]


def _stack(names: list[str]) -> str:
    out = [_GENERICS.get(n, n if n.startswith("-") else f'"{n}"') for n in names]
    if not any(n in _GENERICS for n in names):
        out.append("sans-serif")
    return ", ".join(out)


def main_colours(doc: dict, base: Theme, names: list[str]) -> list[str]:
    """The colours to show first, out of `names`: those the file's pairs name, then the others in file order."""
    pairs = doc.get("$extensions", {}).get(NS, {}).get("pairs", [])
    opaque = [n for n in names if (c := base.colour(n)) and c[1] >= 1]
    paired = [n for n in dict.fromkeys(p[k] for p in pairs for k in ("fg", "bg")) if n in opaque
              and n not in (base.ground_name, base.text_name)
              and not (_SURFACE_NAME.search(n) or _LINE_NAME.search(n) or _WORDS.search(n))][:PAIRED]
    return paired + [n for n in opaque if n not in paired][:max(0, SHOWN - len(paired))]


def type_sizes(base: Theme) -> list[tuple[str, dict, float]]:
    """(name, token, px) of the sizes whose name says type, largest first."""
    found = [(n, t, px) for n, t in base.named.items() if _TYPE_SIZE.search(n) and not _BOX.search(n)
             and (px := _px(t, base.all)) is not None and px > 0]
    return sorted(found, key=lambda row: -row[2])


def facts(doc: dict, ground: str | None = None, text: str | None = None) -> dict:
    """Counts and names for a list of systems, all read from the file."""
    ts = themes(doc, ground, text)
    base = next(t for t in ts if t.set == base_of(doc))
    colours = [n for n, t in base.named.items() if not alias_target(t) and t["$type"] == "color"]
    sizes = [n for n, t in base.named.items() if not alias_target(t) and t["$type"] == "dimension"]
    families = list(dict.fromkeys(f[0] for _, f in fonts_of(base)))
    head = [n for n in (base.ground_name, base.text_name) if n in colours]
    main = head + main_colours(doc, base, [n for n in colours if n not in head and n not in SURFACE])
    swatches = [_hex(over(c[0], c[1], base.ground or c[0])) for n in main[:8] if (c := base.colour(n))]
    return {"colours": len(colours), "sizes": len(sizes), "fonts": families,
            "themes": [t.label for t in ts], "swatches": swatches}


def plural(n: int, word: str) -> str:
    return f"{n} {word}{'' if n == 1 else 's'}"


def swatch(rgb, alpha: float = 1.0) -> str:
    opacity = "" if alpha >= 1 else f' fill-opacity="{alpha:.3f}"'
    return ('<svg class="sx-chip" viewBox="0 0 10 10" preserveAspectRatio="none" aria-hidden="true">'
            f'<rect width="10" height="10" fill="{_hex(rgb)}"{opacity}/></svg>')


def grade(found: float, kind: str | None = None) -> str:
    """What WCAG 2 AA lets a ratio do, rounded down so that a shown number never claims more than it has."""
    word = kind or ("text" if found >= 4.5 else "large text" if found >= 3 else "not for text")
    return f'<span class="sx-ratio">{int(found * 100) / 100:.2f}:1</span> <span class="sx-grade">{word}</span>'


def _cell(theme: Theme, name: str, captioned: bool) -> str:
    token = theme.named.get(name)
    found = theme.colour(name)
    if token is None:
        return ""
    shown = swatch(*found) if found else ""
    if name == theme.ground_name:
        note = '<span class="sx-grade">the ground</span>'
    elif (r := theme.on_ground(name)) is not None:
        kind = "line" if _LINE_NAME.search(name) else "surface" if _SURFACE_NAME.search(name) else None
        if not kind and r < 3 and name in theme.grounds:
            kind = "surface"
        note = grade(r, kind)
    else:
        note = '<span class="sx-grade">not measured</span>'
    caption = f'<p class="sx-caption">{esc(theme.label)}</p>' if captioned else ""
    return (f'<div class="sx-cell sx-{theme.set}">{caption}{shown}'
            f'<code>{esc(_spelled(token))}</code><p>{note}</p></div>')


def _colour_list(ts: list[Theme], names: list[str]) -> str:
    kind = "sx-colours" if len(ts) > 1 else "sx-colours sx-one"
    return f'<ul class="{kind}">' + "".join(
        f'<li><p class="sx-name">{esc(n)}</p><div class="sx-pair">' + "".join(_cell(t, n, len(ts) > 1) for t in ts)
        + "</div></li>" for n in names) + "</ul>"


def _fold(summary: str, inner: str) -> str:
    return f'<details><summary>{esc(summary)}</summary>{inner}</details>'


def _colours(doc: dict, ts: list[Theme]) -> str:
    base = ts[0]
    names = [n for n, t in base.named.items() if not alias_target(t) and t["$type"] == "color"]
    aliases = [(n, _leaf(alias_target(t))) for n, t in base.named.items()
               if alias_target(t) and t["$type"] == "color"]
    if not names:
        return "<p>The file names no colour.</p>"
    stems: dict[str, list[str]] = {}
    for n in names:
        if "-" in n:
            stems.setdefault(n.split("-", 1)[0], []).append(n)
    families = {s: m for s, m in stems.items() if len(m) >= FAMILY}
    folded = {n for m in families.values() for n in m}
    lead = dict.fromkeys((base.ground_name, base.text_name) + SURFACE)
    surfaces = [n for n in lead if n in names]
    folded -= set(surfaces)
    main = main_colours(doc, base, [n for n in names if n not in surfaces])
    rest = [n for n in names if n not in folded and n not in surfaces and n not in main]
    families = {s: left for s, m in families.items() if (left := [n for n in m if n not in surfaces and n not in main])}
    out = ""
    if surfaces:
        out += "<h3>Ground, text and lines</h3>" + _colour_list(ts, surfaces)
    if main:
        out += "<h3>Main colours</h3>" + _colour_list(ts, main)
    if rest:
        out += _fold(plural(len(rest), "more colour"), _colour_list(ts, rest))
    for stem, members in families.items():
        out += _fold(f"{stem}: {plural(len(members), 'colour')}", _colour_list(ts, members))
    if aliases:
        rows = "".join(f"<li><code>{esc(a)}</code> is <code>{esc(b)}</code></li>" for a, b in aliases)
        out += _fold(f"{plural(len(aliases), 'name')} for a colour above", f'<ul class="sx-plain">{rows}</ul>')
    return out


def _pairs(doc: dict, ts: list[Theme]) -> str:
    pairs = doc.get("$extensions", {}).get(NS, {}).get("pairs", [])
    if not pairs:
        return ("<p>The file declares no pair of text and ground, so nothing here passes or fails. "
                "Each ratio under a colour is that colour against the ground.</p>")
    rows, bad, unknown = [], [], 0
    for theme in ts:
        for pair in pairs:
            found, need = measure(theme.all, pair), pair.get("min", 4.5)
            if isinstance(found, str):
                result, unknown = f"Not measured: {found}", unknown + 1
            else:
                result = f"{int(found * 100) / 100:.2f}:1, {'passes' if found >= need else 'fails'} {need}"
            rows.append(f"<li><code>{esc(pair['fg'])}</code> on <code>{esc(pair['bg'])}</code>, "
                        f"{esc(theme.label.lower())}: {esc(result)}</li>")
            if not isinstance(found, str) and found < need:
                bad.append(rows[-1])
    listed = lambda items: f'<ul class="sx-plain">{"".join(items)}</ul>'
    if len(rows) <= PAIR_ROWS:
        return f"<h3>Declared pairs</h3>{listed(rows)}"
    count = f"{len(rows)} checks of the file's pairs: {len(rows) - len(bad) - unknown} pass, {len(bad)} {'fails' if len(bad) == 1 else 'fail'}"
    count += f", {unknown} not measured." if unknown else "."
    return (f"<h3>Declared pairs</h3><p>{esc(count)}</p>" + (listed(bad) if bad else "")
            + _fold(f"All {len(rows)} checks", listed(rows)))


def _button(theme: Theme, accent: str | None) -> tuple[str, str] | None:
    """(accent name, name of the colour that reads on it at 4.5:1), or None."""
    acc = theme.colour(accent)
    if not acc or acc[1] < 1:
        return None
    for name in ("on-accent", "ks-on-accent", theme.ground_name, theme.text_name):
        found = theme.colour(name)
        if found and found[1] >= 1 and ratio(found[0], acc[0]) >= 4.5:
            return accent, name
    return None


def _sample(ts: list[Theme], base: Theme, accent: str | None) -> str:
    """A heading, a text, a button and a chip in the system's own colours and font. Only when the file has a ground,
    a text, a font, and an accent with a colour that reads on it in every theme."""
    if not (fonts_of(base) and all(t.ground and t.text and ratio(t.ground, t.text) >= 4.5 and _button(t, accent)
                                   for t in ts)):
        return ""
    used = list(dict.fromkeys((base.ground_name, base.text_name, accent, _button(base, accent)[1])))
    said = ", ".join(map(esc, used[:-1])) + " and " + esc(used[-1])
    return ('<div class="sx-sample"><p class="sx-sample-head">A heading</p><p>A line of text on the ground.</p>'
            '<p class="sx-controls"><span class="sx-button">A button</span><span class="sx-tag">A chip</span></p></div>'
            f'<p class="sx-note">The sample uses the file\'s own {said}, and its font.</p>')


def _type(base: Theme, loaded: set) -> str:
    fonts = fonts_of(base)
    sizes = type_sizes(base)
    if not fonts:
        stand = " The type scale below is set in a stand-in." if sizes else ""
        out = f"<p>The file names no font.{stand}</p>"
    else:
        out = ""
        for n, names in fonts:
            missing = "" if names[0] in loaded or names[0] in _GENERICS else " Not loaded here: a stand-in is shown."
            slot = re.sub(r"[^a-z0-9]+", "-", names[0].lower()).strip("-")
            out += (f'<div class="sx-font sx-f-{slot}"><p class="sx-name">{esc(n)}: {esc(names[0])}</p>'
                    f'<p class="sx-big">Aa Bb Cc 0123456789</p>'
                    f"<p>The quick brown fox jumps over the lazy dog.</p>"
                    f'<p class="sx-small">ABCDEFGHIJKLMNOPQRSTUVWXYZ ÀÉÇÃÕ <span class="sx-whole">€%&amp;?!</span></p>'
                    + (f'<p class="sx-note">{missing.strip()}</p>' if missing else "") + "</div>")
    if sizes:
        rows = ""
        for i, (n, t, px) in enumerate(sizes):
            shown = " Shown at 11px." if px < 11 else f" Shown at {LARGEST}px." if px > LARGEST else ""
            said = _spelled(resolve(base.all, t) or t)
            same = "" if said == f"{px:g}px" else f" ({px:g}px)"
            rows += (f'<li><p class="sx-name">{esc(n)} <code>{esc(said)}</code>{same}.{shown}</p>'
                     f'<p class="sx-ts-{i}">The quick brown fox</p></li>')
        out += f'<h3>Type scale</h3><ul class="sx-scale">{rows}</ul>'
    else:
        out += ('<p class="sx-note">The file names no type sizes, so it has no type scale to show. '
                "The sizes of the samples are this page's.</p>")
    return out


def _px(token: dict, tokens: dict) -> float | None:
    token = resolve(tokens, token)
    if not token or token["$type"] != "dimension":
        return None
    return token["$value"]["value"] * (16 if token["$value"]["unit"] == "rem" else 1)


def _lengths(base: Theme, names: list[str], round_corner: bool) -> str:
    rows = ""
    for n in names:
        token = base.named[n]
        px = _px(token, base.all)
        drawing = ""
        if px is not None:
            if round_corner:
                drawing = ('<svg class="sx-corner" viewBox="0 0 96 48" width="96" height="48" aria-hidden="true">'
                           f'<rect x="1" y="1" width="94" height="46" rx="{max(0, min(px, 23)):g}"/></svg>')
            else:
                drawing = ('<svg class="sx-bar" viewBox="0 0 240 10" width="240" height="10" aria-hidden="true">'
                           f'<rect width="{max(1, min(px, 240)):g}" height="10"/></svg>')
        value = _spelled(resolve(base.all, token) or token)
        rows += f"<li><code>{esc(n)}</code> <span>{esc(value)}</span>{drawing}</li>"
    return f'<ul class="sx-lengths">{rows}</ul>'


def _spacing(base: Theme) -> tuple[str, list[str]]:
    scale = {n for n, _, _ in type_sizes(base)}
    dims = [n for n, t in base.named.items() if n not in scale
            and (resolve(base.all, t) or {}).get("$type") == "dimension"]
    radius = [n for n in dims if _RADIUS.search(n)]
    space = [n for n in dims if n not in radius and _SPACE.search(n)]
    other = [n for n in dims if n not in radius and n not in space]
    out = "<h3>Spacing</h3>" + (_lengths(base, space, False) if space else "<p>The file names no spacing value.</p>")
    out += "<h3>Radius</h3>" + (_lengths(base, radius, True) if radius else "<p>The file names no radius.</p>")
    if other:
        out += _fold(plural(len(other), "other size"), _lengths(base, other, False))
    return out, dims


def _others(doc: dict, ts: list[Theme], done: set) -> str:
    base = ts[0]
    colour = {n for n, t in base.named.items() if t["$type"] == "color"}
    rows = ""
    for n, t in base.named.items():
        if n in colour or n in done or _family(t, base.all):
            continue
        values = [(th.label, _spelled(th.named[n])) for th in ts if n in th.named]
        if len({v for _, v in values}) == 1:
            values = [("", values[0][1])]
        said = "; ".join(f"{label.lower()} {v}" if label else v for label, v in values)
        kind = "CSS text" if t["$type"] == "string" and not alias_target(t) else t["$type"]
        rows += f"<li><code>{esc(n)}</code> <code>{esc(said)}</code> <span>{esc(kind)}</span></li>"
    out = ""
    if rows:
        out += _fold("Other named values", f'<ul class="sx-plain sx-cols">{rows}</ul>')
    theme_sets = {t.set for t in ts}
    restated = [t.all for t in ts]
    local = sum(1 for name, tree in doc["sets"].items() if name not in theme_sets
                for tier, group in tree.items() for leaf, token in group.items()
                if not any(full.get(f"{tier}.{leaf}") == token for full in restated))
    if local:
        applies, they = ("applies", "It is") if local == 1 else ("apply", "They are")
        out += (f"<p>{plural(local, 'more value')} {applies} to one component or one screen size. "
                f"{they} in the file and not on this page.</p>")
    out += ('<p class="sx-note">A value written straight into the CSS, with no name, is not in the token file '
            "and not on this page.</p>")
    return out


def style(doc: dict, scope: str, ts: list[Theme], accent: str | None, fonts: dict) -> str:
    """The custom properties of one system, and its font rules. Only parsed colours and checked names get in."""
    def block(theme: Theme, selector: str) -> str:
        if not (theme.ground and theme.text) or ratio(theme.ground, theme.text) < 4.5:
            return ""
        acc = theme.colour(accent)
        line = over(theme.text, 0.28, theme.ground)
        more = ""
        if button := _button(theme, accent):
            more = f"--sx-on:{_hex(theme.colour(button[1])[0])};"
        card = theme.colour("card") or theme.colour("surface")
        if card and card[1] >= 1 and ratio(card[0], theme.text) >= 4.5:
            more += f"--sx-card:{_hex(card[0])};"
        return (f"{selector}{{--sx-bg:{_hex(theme.ground)};--sx-fg:{_hex(theme.text)};--sx-line:{_hex(line)};"
                f"--sx-accent:{_hex(over(acc[0], acc[1], theme.ground)) if acc else _hex(line)};{more}}}")

    by_label = {t.label: t for t in ts}
    first = by_label.get("Light", ts[0])
    out = block(first, f".{scope}")
    if "Light" in by_label and "Dark" in by_label:
        inner = block(by_label["Dark"], f".{scope}")
        out += f"@media (prefers-color-scheme:dark){{{inner}}}" if inner else ""
    for theme in ts:   # each column of the two is painted by its own theme
        out += block(theme, f".{scope} .sx-{theme.set}")
    base = next(t for t in ts if t.set == base_of(doc))
    found = fonts_of(base)
    body = next((f for n, f in found if n in ("body", "sans", "font", "text")), found[0][1] if found else None)
    if body:
        out += f".{scope}{{--sx-font:{_stack(body)};}}"
    mono = next((f for n, f in found if "mono" in n), None)
    if mono:
        out += f".{scope}{{--sx-mono:{_stack(mono)};}}"
    radius = next((px for n, t in base.named.items() if _RADIUS.search(n) and (px := _px(t, base.all)) is not None), None)
    if radius is not None:
        out += f".{scope}{{--sx-r:{max(0, min(radius, 24)):g}px;}}"
    for i, (_, _, px) in enumerate(type_sizes(base)):
        out += f".{scope} .sx-scale .sx-ts-{i}{{font-size:{max(11, min(px, LARGEST)):g}px;}}"
    for _, names in found:
        slot = re.sub(r"[^a-z0-9]+", "-", names[0].lower()).strip("-")
        out += f".{scope} .sx-f-{slot}{{font-family:{_stack(names)};}}"
    return out


def font_faces(fonts: dict) -> str:
    """`fonts`: {family: [(weight, url)]}. Declared once for a whole stylesheet."""
    return "".join(f'@font-face{{font-family:"{family}";font-style:normal;font-weight:{weight};font-display:swap;'
                   f'src:url("{url}") format("woff2");}}' for family, files in fonts.items()
                   if _FONT_NAME.fullmatch(family) for weight, url in files)


def render(doc: dict, name: str, *, scope: str = "sx-page", ground: str | None = None, text: str | None = None,
           accent: str | None = None, fonts: dict | None = None, source: str = "") -> tuple[str, str]:
    """(body, css of this system). `ground` and `text` name colours when the caller knows what the file does not.
    Raises ValueError on a file that `extract.py --check` refuses."""
    errors = validate(doc)
    if errors:
        raise ValueError("; ".join(errors[:3]))
    fonts = fonts or {}
    chosen = bool(ground or text)
    ts = themes(doc, ground, text)
    base = next(t for t in ts if t.set == base_of(doc))
    accent = accent or next((n for n in ("accent", "coral", "orange", "red", "primary") if n in base.named), None)
    spacing, dims = _spacing(base)
    about = facts(doc, ground, text)
    if len(ts) > 1:
        themed = " and ".join(t.label.lower() for t in ts) + " side by side"
    else:
        themed = f"one theme, {ts[0].label.lower()}" if ts[0].label != "Theme" else "one theme"
    intro = f"The named design values of {name}, read from its token file: colour, type and space, {themed}."
    glance = [plural(about["colours"], "colour"), ", ".join(about["fonts"]) or "no font named",
              plural(about["sizes"], "size") if about["sizes"] else "no size named"]
    notes = []
    if not (base.ground and base.text):
        notes.append("The file does not say which colour is the ground, so this page is not painted with it "
                     "and no contrast is measured.")
    elif chosen:
        notes.append(f"The file does not say which colour is the ground. For this page it is {base.ground_name}, "
                     f"with {base.text_name} as text.")
    elif ratio(base.ground, base.text) < 4.5:
        notes.append("Its text on its ground is under 4.5:1, so this page is not painted with them.")
    strip = "".join(f"<li>{swatch([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])}</li>" for h in about["swatches"])
    body = (f'<article class="sx {esc(scope)}">'
            f'<header class="sx-head"><h1>{esc(name)}</h1><p>{esc(intro)}</p>'
            f'<ul class="sx-strip" aria-hidden="true">{strip}</ul>'
            f'<p class="sx-glance">{esc(" · ".join(glance))}</p>'
            + "".join(f'<p class="sx-note">{esc(n)}</p>' for n in notes)
            + (f'<p><a href="{esc(source)}">The token file</a></p>' if source else "") + "</header>"
            f'<section><h2>Type</h2>{_sample(ts, base, accent)}{_type(base, set(fonts))}</section>'
            f'<section><h2>Colour</h2>{_pairs(doc, ts)}{_colours(doc, ts)}'
            '<p class="sx-note">Ratios follow WCAG 2: text needs 4.5:1, large text 3:1.</p></section>'
            f'<section><h2>Space</h2>{spacing}</section>'
            f'<section><h2>The rest</h2>{_others(doc, ts, set(dims) | {n for n, _, _ in type_sizes(base)})}</section></article>')
    return body, style(doc, scope, ts, accent, fonts)


def base_style() -> str:
    return (HERE / "showcase.css").read_text(encoding="utf-8")


def page(doc: dict, name: str, fonts: dict | None = None, **kwargs) -> str:
    """The whole page from showcase.html, its style inside."""
    fonts = fonts or {}
    body, own = render(doc, name, fonts=fonts, **kwargs)
    slots = {"title": f"{esc(name)}: design tokens", "style": font_faces(fonts) + base_style() + own, "body": body}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: slots[m[1]], (HERE / "showcase.html").read_text(encoding="utf-8"))


def read_fonts(folder: Path) -> dict:
    """{family: [(weight, data url)]} from files named `Family Name@400.woff2` (or `@100 900`)."""
    out: dict = {}
    for f in sorted(folder.glob("*@*.woff2")):
        family, weight = f.stem.split("@", 1)
        if re.fullmatch(r"\d{3}( \d{3})?", weight):
            data = base64.b64encode(f.read_bytes()).decode()
            out.setdefault(family, []).append((weight, f"data:font/woff2;base64,{data}"))
    return out


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("tokens", help="a tokens.json")
    ap.add_argument("--name", help="the system's name (default: the repo folder's)")
    ap.add_argument("--out", default="showcase.html")
    ap.add_argument("--ground", help="the colour that is the ground, when the file does not say")
    ap.add_argument("--text", help="the colour that is the text")
    ap.add_argument("--fonts", help="folder of `Family@weight.woff2` files, put into the page")
    args = ap.parse_args(argv)
    path = Path(args.tokens).resolve()
    try:
        out = page(json.loads(path.read_text(encoding="utf-8")), args.name or path.parent.parent.name,
                   fonts=read_fonts(Path(args.fonts)) if args.fonts else None, ground=args.ground, text=args.text)
    except ValueError as e:
        print(f"FAIL {e}", file=sys.stderr)
        return 1
    Path(args.out).write_text(out, encoding="utf-8")
    print(args.out)
    return 0


if __name__ == "__main__":
    sys.exit(main())
