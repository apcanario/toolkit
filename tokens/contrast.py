"""WCAG 2 contrast of the pairs declared in a token file, in each theme.

    python3 contrast.py design/tokens.json

A pair is {"fg": name, "bg": name} with optional "under" (the ground below a
background that is not opaque) and "min" (default 4.5, for text). Exit 1 on a
failure. No pair is guessed. Python 3.11+, standard library only.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from extract import NS, flat, resolve


def luminance(rgb) -> float:
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]


def ratio(a, b) -> float:
    hi, lo = sorted((luminance(a), luminance(b)), reverse=True)
    return (hi + 0.05) / (lo + 0.05)


def over(top, alpha: float, under):
    return [t * alpha + u * (1 - alpha) for t, u in zip(top, under)]


def colour(tokens: dict, name: str):
    """(components, alpha) of a token named without its tier, or an error text."""
    token = next((t for k, t in tokens.items() if k.split(".", 1)[1] == name), None)
    token = resolve(tokens, token) if token else None
    if token is None:
        return f"--{name} is not a token"
    value = token["$value"]
    if token["$type"] == "string" and value == "transparent":
        return [0, 0, 0], 0.0
    if token["$type"] != "color" or value.get("colorSpace") != "srgb":
        return f"--{name} is not an sRGB colour"
    return value["components"], value.get("alpha", 1.0)


def measure(tokens: dict, pair: dict) -> float | str:
    fg, bg = colour(tokens, pair["fg"]), colour(tokens, pair["bg"])
    for c in (fg, bg):
        if isinstance(c, str):
            return c
    ground = bg[0]
    if bg[1] < 1:
        if "under" not in pair:
            return f"--{pair['bg']} is not opaque: declare \"under\" for this pair"
        under = colour(tokens, pair["under"])
        if isinstance(under, str) or under[1] < 1:
            return f"--{pair['under']} is not an opaque colour"
        ground = over(bg[0], bg[1], under[0])
    return ratio(over(fg[0], fg[1], ground), ground)


def check(doc: dict) -> tuple[list[str], int]:
    pairs = doc.get("$extensions", {}).get(NS, {}).get("pairs", [])
    if not pairs:
        return ["FAIL no pairs declared"], 1
    lines, failed = [], 0
    for theme in [t for t in ("light", "dark") if t in doc["sets"]]:
        tokens = flat(doc["sets"], theme)
        for pair in pairs:
            label = f"{theme:5} --{pair['fg']} on --{pair['bg']}"
            found = measure(tokens, pair)
            need = pair.get("min", 4.5)
            if isinstance(found, str):
                lines.append(f"FAIL {label}: {found}")
                failed += 1
            else:
                ok = found >= need
                failed += not ok
                lines.append(f"{'ok  ' if ok else 'FAIL'} {label}: {found:.2f} (needs {need})")
    return lines, failed


def main(argv=None) -> int:
    args = sys.argv[1:] if argv is None else argv
    if len(args) != 1:
        print("usage: contrast.py <tokens.json>", file=sys.stderr)
        return 2
    lines, failed = check(json.loads(Path(args[0]).read_text(encoding="utf-8")))
    print("\n".join(lines))
    print(f"{failed} failed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
