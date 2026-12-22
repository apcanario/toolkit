"""Shared helpers for the media kit: config, tokens, static server, browser, hashes.

Python 3.11+. The only third-party package is Playwright (`pip install playwright`).
"""
from __future__ import annotations

import functools
import hashlib
import http.server
import json
import os
import re
import threading
import tomllib
from contextlib import contextmanager
from pathlib import Path

FIXED_TIME = "2026-01-01T12:00:00Z"
FALLBACK_CHROMIUM = "/opt/pw-browsers/chromium"
FREEZE_CSS = (
    "*,*::before,*::after{animation:none!important;transition:none!important;"
    "caret-color:transparent!important;scroll-behavior:auto!important}"
)

DEFAULT_SIZES = {
    "phone": {"width": 390, "height": 844, "scale": 2, "to": ["shots"]},
    "tablet": {"width": 820, "height": 1180, "scale": 2, "to": ["shots"]},
}
DEFAULT_CARDS = {
    "share": {"width": 1200, "height": 630},
    "feature": {"width": 1024, "height": 500},
}


class MediaError(Exception):
    pass


def load_config(path: str | os.PathLike) -> dict:
    p = Path(path).resolve()
    if not p.is_file():
        raise MediaError(f"config not found: {p}")
    with p.open("rb") as fh:
        cfg = tomllib.load(fh)
    cfg["_root"] = p.parent
    cfg.setdefault("time", {}).setdefault("fixed", FIXED_TIME)
    out = cfg.setdefault("out", {})
    out.setdefault("shots", "portfolio/shots")
    out.setdefault("store", "store")
    out.setdefault("cards", "store")
    out.setdefault("clips", "portfolio/clips")
    out.setdefault("lock", "media.lock")
    return cfg


def root_path(cfg: dict, rel: str) -> Path:
    return (cfg["_root"] / rel).resolve()


def sizes(cfg: dict) -> dict:
    merged = {k: dict(v) for k, v in DEFAULT_SIZES.items()}
    for name, spec in cfg.get("sizes", {}).items():
        merged[name] = {**merged.get(name, {"scale": 2, "to": ["shots"]}), **spec}
    return merged


def cards(cfg: dict) -> dict:
    merged = {k: dict(v) for k, v in DEFAULT_CARDS.items()}
    for name, spec in cfg.get("cards", {}).items():
        merged[name] = {**merged.get(name, {}), **spec}
    return merged


# ---------- tokens ----------

def flatten_tokens(data: dict, prefix: str = "") -> dict[str, str]:
    """Flatten a Design Tokens style tree to {'color-bg': '#0a0a0c'}.

    A leaf is a dict with "$value", or a plain scalar. Keys starting with "$"
    (other than the value) are ignored.
    """
    flat: dict[str, str] = {}
    for key, val in data.items():
        if key.startswith("$"):
            continue
        name = f"{prefix}-{key}" if prefix else key
        if isinstance(val, dict) and "$value" in val:
            flat[name] = str(val["$value"])
        elif isinstance(val, dict):
            flat.update(flatten_tokens(val, name))
        else:
            flat[name] = str(val)
    return flat


def load_tokens(cfg: dict) -> dict[str, str]:
    rel = cfg.get("tokens", {}).get("file")
    if not rel:
        return {}
    p = root_path(cfg, rel)
    if not p.is_file():
        raise MediaError(f"tokens file not found: {p}")
    return flatten_tokens(json.loads(p.read_text(encoding="utf-8")))


def tokens_css(tokens: dict[str, str]) -> str:
    body = "".join(f"--{k}:{v};" for k, v in sorted(tokens.items()))
    return f":root{{{body}}}"


# ---------- hashing ----------

def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


# ---------- static server ----------

class _Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):  # noqa: D401
        pass


@contextmanager
def serve(directory: Path):
    """Serve a built folder on 127.0.0.1 and yield its base URL."""
    if not directory.is_dir():
        raise MediaError(f"built folder not found: {directory}")
    handler = functools.partial(_Quiet, directory=str(directory))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    try:
        yield f"http://127.0.0.1:{httpd.server_address[1]}"
    finally:
        httpd.shutdown()
        httpd.server_close()


@contextmanager
def app_base(cfg: dict):
    """Yield the base URL of the app: `app.url`, or `app.dir` served locally."""
    app = cfg.get("app", {})
    if app.get("url"):
        yield app["url"].rstrip("/")
    elif app.get("dir"):
        with serve(root_path(cfg, app["dir"])) as base:
            yield base
    else:
        raise MediaError("[app] needs `dir` (built folder) or `url`")


# ---------- browser ----------

@contextmanager
def browser():
    """Launch Chromium. MEDIA_CHROMIUM overrides the executable path."""
    try:
        from playwright.sync_api import Error as PwError, sync_playwright
    except ImportError as exc:  # pragma: no cover
        raise MediaError("playwright is missing: pip install playwright") from exc
    with sync_playwright() as p:
        exe = os.environ.get("MEDIA_CHROMIUM")
        args = ["--font-render-hinting=none", "--disable-lcd-text"]
        try:
            b = p.chromium.launch(executable_path=exe or None, args=args)
        except PwError:
            if exe or not Path(FALLBACK_CHROMIUM).exists():
                raise
            b = p.chromium.launch(executable_path=FALLBACK_CHROMIUM, args=args)
        try:
            yield b
        finally:
            b.close()


def prepare_page(page, fixed_time: str) -> None:
    """Freeze what moves: Date, animations; call before navigation."""
    page.clock.set_fixed_time(fixed_time)


def settle(page, wait: str | None = None, timeout: int = 15000) -> None:
    """Wait for the named selector, fonts and images; then freeze animation."""
    if wait:
        page.wait_for_selector(wait, state="visible", timeout=timeout)
    page.evaluate("document.fonts.ready.then(() => true)")
    page.evaluate(
        "Promise.all([...document.images].map(i => i.complete ? 1 :"
        " new Promise(r => { i.onload = i.onerror = r; })))"
    )
    page.add_style_tag(content=FREEZE_CSS)


_TOKEN_RE = re.compile(r"\{\{\s*([\w.-]+)\s*\}\}")


def render_template(text: str, values: dict[str, str]) -> str:
    def sub(m: re.Match) -> str:
        key = m.group(1)
        if key not in values:
            raise MediaError(f"template placeholder not defined: {key}")
        return values[key]

    return _TOKEN_RE.sub(sub, text)
