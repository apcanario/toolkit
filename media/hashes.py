#!/usr/bin/env python3
"""Write and check `media.lock`: a SHA-256 for each output, so a change is seen.

    hashes.py write --config media.toml
    hashes.py check --config media.toml

Files covered: every file under the `[out]` folders `shots`, `store`,
`cards` and `clips`, plus any globs in `[lock] include` (for example the generated icons).
The lock holds `<sha256>  <path relative to the config>` lines in sorted order.
`check` exits 1 when a file changed, is missing or is new.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import common


def collect(cfg: dict) -> dict[str, str]:
    root = cfg["_root"]
    lock_path = common.root_path(cfg, cfg["out"]["lock"])
    files: set[Path] = set()
    for key in ("shots", "store", "cards", "clips"):
        folder = common.root_path(cfg, cfg["out"][key])
        if folder.is_dir():
            files.update(p for p in folder.rglob("*") if p.is_file())
    for pattern in cfg.get("lock", {}).get("include", []):
        files.update(p for p in root.glob(pattern) if p.is_file())
    files.discard(lock_path)
    out: dict[str, str] = {}
    for p in sorted(files):
        rel = p.resolve().relative_to(root).as_posix()
        out[rel] = common.sha256_file(p)
    return out


def format_lock(entries: dict[str, str]) -> str:
    return "".join(f"{h}  {rel}\n" for rel, h in sorted(entries.items()))


def read_lock(path: Path) -> dict[str, str]:
    if not path.is_file():
        raise common.MediaError(f"lock not found: {path} (run `hashes.py write`)")
    out = {}
    for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip():
            continue
        h, sep, rel = line.partition("  ")
        if not sep or len(h) != 64:
            raise common.MediaError(f"{path}:{n}: bad lock line")
        out[rel] = h
    return out


def diff(old: dict[str, str], new: dict[str, str]) -> list[str]:
    msgs = []
    for rel in sorted(old.keys() | new.keys()):
        if rel not in new:
            msgs.append(f"missing  {rel}")
        elif rel not in old:
            msgs.append(f"new      {rel}")
        elif old[rel] != new[rel]:
            msgs.append(f"changed  {rel}")
    return msgs


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("cmd", choices=["write", "check"])
    ap.add_argument("--config", default="media.toml")
    a = ap.parse_args(argv)
    try:
        cfg = common.load_config(a.config)
        lock = common.root_path(cfg, cfg["out"]["lock"])
        entries = collect(cfg)
        if a.cmd == "write":
            if not entries:
                raise common.MediaError("no output files to hash")
            lock.write_text(format_lock(entries), encoding="utf-8")
            print(f"wrote {lock} ({len(entries)} files)")
            return 0
        problems = diff(read_lock(lock), entries)
        if problems:
            print("\n".join(problems))
            print(f"FAIL: {len(problems)} difference(s)")
            return 1
        print(f"PASS: {len(entries)} files match {lock.name}")
        return 0
    except common.MediaError as exc:
        print(f"hashes: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
