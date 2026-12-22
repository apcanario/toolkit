"""Compare the custom-property blocks of two CSS files.

    python3 compare.py original.css built.css

"strict": equal after order and whitespace are normalised.
"by value": the same, after each value is read as a typed value (hex case,
quote style and a leading zero no longer count). Exit 0 only if strict is equal.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from extract import classify, custom_blocks, squash  # noqa: E402


def tidy(text: str) -> str:
    return re.sub(r"\s*([(),])\s*", r"\1", squash(text))


def flatten(css: str, by_value: bool) -> dict:
    out = {}
    for (at, selector), props in custom_blocks(css).items():
        for name, value in props.items():
            key = (tuple(map(tidy, at)), tidy(selector), name)
            out[key] = repr(classify(name, value)) if by_value else tidy(value)
    return out


def compare(a: str, b: str, by_value: bool = False) -> list[str]:
    x, y = flatten(a, by_value), flatten(b, by_value)
    where = lambda k: f"{' '.join(k[0] + (k[1],))} --{k[2]}"
    lines = [f"missing: {where(k)}" for k in x if k not in y]
    lines += [f"extra: {where(k)}" for k in y if k not in x]
    plain = flatten(a, False), flatten(b, False)
    lines += [f"differs: {where(k)}: {plain[0][k]!r} -> {plain[1][k]!r}" for k in x if k in y and x[k] != y[k]]
    return lines


def main(argv=None) -> int:
    a, b = (Path(p).read_text(encoding="utf-8") for p in (sys.argv[1:] if argv is None else argv))
    strict, value = compare(a, b), compare(a, b, True)
    total = len(flatten(a, False))
    order = [[(tuple(map(tidy, at)), tidy(s)) for at, s in custom_blocks(t)] for t in (a, b)]
    first = [list(dict.fromkeys(o)) for o in order]
    print(f"{total} declarations; strict: {'EQUAL' if not strict else f'{len(strict)} differences'}; "
          f"by value: {'EQUAL' if not value else f'{len(value)} differences'}")
    print(f"blocks: {len(first[0])} and {len(first[1])}; same cascade order: {first[0] == first[1]}")
    print("\n".join(strict[:12]))
    return 1 if strict else 0


if __name__ == "__main__":
    sys.exit(main())
