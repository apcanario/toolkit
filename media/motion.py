#!/usr/bin/env python3
"""Record a running canvas app frame by frame, the same pixels on every run.

    motion.py --config media.toml [--only <clip>]

Contract: only when the URL has `?capture=1`, the app exposes
`window.__capture = { duration, seek(t) }`. `seek(t)` draws the frame for time t
(seconds); it depends on t alone, never on the clock or on earlier calls.

For each [[clips]] entry: open the app, seek to every frame at 30 fps, take a
screenshot of the canvas and pipe it to ffmpeg, which writes `<name>.mp4` and
`<name>.webm`. Three frames are then taken again, in another order and under
another Date; a difference stops the run. A file over `max_bytes` stops the run
and is not written. Prints the SHA-256 of frames 0, 30 and 90 and of the whole clip.
"""
from __future__ import annotations

import argparse
import contextlib
import hashlib
import math
import shutil
import struct
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

import common

FPS = 30
PROOF_TIME = "2031-07-08T09:10:11Z"  # any Date that is not [time] fixed
PRINTED = (0, 30, 90)
# RGB to BT.709, tagged as such: untagged video is shown with shifted colours.
COLOUR = ["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-pix_fmt", "yuv420p",
          "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]
CLEAN = ["-map_metadata", "-1", "-fflags", "+bitexact", "-flags:v", "+bitexact"]
ENCODERS = {
    "mp4": ["-c:v", "libx264", "-preset", "slow", "-crf", "20", "-movflags", "+faststart"],
    "webm": ["-c:v", "libvpx-vp9", "-crf", "32", "-b:v", "0", "-deadline", "good", "-cpu-used", "2", "-row-mt", "1"],
}


def capture_url(base: str, route: str) -> str:
    u = urlsplit(base + route)
    return urlunsplit(u._replace(query=f"{u.query}&capture=1" if u.query else "capture=1"))


def frame_count(clip: dict) -> int:
    for key in ("name", "seconds", "size", "max_bytes"):
        if clip.get(key) is None:
            raise common.MediaError(f"[[clips]] {clip.get('name', '?')}: needs `{key}`")
    n = round(clip["seconds"] * FPS)
    if n < 1 or abs(n - clip["seconds"] * FPS) > 1e-6:
        raise common.MediaError(f"clip {clip['name']}: `seconds` must be a whole number of frames at {FPS} fps")
    return n


def check_frame_size(clip: dict, size: dict, png: bytes) -> tuple[int, int]:
    w, h = struct.unpack(">II", png[16:24])
    scale = size.get("scale", 2)
    if w > math.ceil(size["width"] * scale) or h > math.ceil(size["height"] * scale):
        raise common.MediaError(f"clip {clip['name']}: the canvas is {w}x{h} px, over the size `{clip['size']}`")
    if w % 2 or h % 2:
        raise common.MediaError(f"clip {clip['name']}: the frame is {w}x{h} px; yuv420p needs even numbers")
    return w, h


def open_clip(browser, base: str, clip: dict, size: dict, fixed: str):
    ctx = browser.new_context(
        viewport={"width": size["width"], "height": size["height"]},
        device_scale_factor=size.get("scale", 2),
        reduced_motion="no-preference",  # the clip shows the app's normal motion
        color_scheme="dark" if clip.get("dark") else "light",
        locale="en-US",
        timezone_id="UTC",
        service_workers="block",
    )
    page = ctx.new_page()
    common.prepare_page(page, fixed)
    page.goto(capture_url(base, clip.get("route", "/")), wait_until="load")
    from playwright.sync_api import TimeoutError as PwTimeout

    try:
        page.wait_for_function("window.__capture && typeof window.__capture.seek === 'function'", timeout=5000)
    except PwTimeout as exc:
        raise common.MediaError(f"clip {clip['name']}: no window.__capture at {page.url}") from exc
    for sel in clip.get("clicks", []):
        page.click(sel)
    common.settle(page, clip.get("wait"))
    return ctx, page


def capture(page, clip: dict, size: dict, n: int, sink) -> list[str]:
    """Send every frame to `sink(png)`; return the frame hashes after the proof."""
    name, start = clip["name"], clip.get("start", 0)
    duration = page.evaluate("window.__capture.duration")
    if not isinstance(duration, (int, float)) or start + clip["seconds"] > duration:
        raise common.MediaError(f"clip {name}: {start} s + {clip['seconds']} s is past the app's duration ({duration})")
    canvas = page.locator(clip.get("canvas", "canvas")).first

    def shot(i: int) -> bytes:
        page.evaluate("async t => { await window.__capture.seek(t); }", start + i / FPS)
        return canvas.screenshot(type="png", animations="disabled")

    hashes = []
    for i in range(n):
        png = shot(i)
        if i == 0:
            check_frame_size(clip, size, png)
        hashes.append(hashlib.sha256(png).hexdigest())
        sink(png)
    page.clock.set_fixed_time(PROOF_TIME)
    for i in (n // 2, 0, n - 1):
        if hashlib.sha256(shot(i)).hexdigest() != hashes[i]:
            raise common.MediaError(
                f"clip {name}: frame {i} changed when it was drawn again:"
                " seek(t) depends on the clock, on the order of the calls or on a random number")
    return hashes


@contextlib.contextmanager
def encoder(folder: Path, name: str):
    """One ffmpeg that reads PNG frames and writes each format; yields the function that takes a frame."""
    exe = shutil.which("ffmpeg")
    if not exe:
        raise common.MediaError("ffmpeg is missing")
    cmd = [exe, "-hide_banner", "-loglevel", "error", "-y",
           "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "png", "-i", "-"]
    for ext, opts in ENCODERS.items():
        cmd += ["-an", *COLOUR, *opts, *CLEAN, str(folder / f"{name}.{ext}")]
    with tempfile.TemporaryFile() as log:
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=log)
        done = False

        def fail():
            log.seek(0)
            return common.MediaError(f"ffmpeg failed ({proc.returncode}): {log.read().decode(errors='replace').strip()}")

        def sink(png: bytes) -> None:
            try:
                proc.stdin.write(png)
            except BrokenPipeError as exc:
                proc.wait()
                raise fail() from exc

        try:
            yield sink
            proc.stdin.close()
            proc.wait()
            done = True
        finally:
            if not done:
                proc.kill()
                proc.wait()
                with contextlib.suppress(BrokenPipeError):
                    proc.stdin.close()
        if proc.returncode:
            raise fail()


def record(browser, base: str, clip: dict, size: dict, fixed: str, out: Path) -> dict:
    n = frame_count(clip)
    with tempfile.TemporaryDirectory() as tmp:
        ctx, page = open_clip(browser, base, clip, size, fixed)
        try:
            with encoder(Path(tmp), clip["name"]) as sink:
                hashes = capture(page, clip, size, n, sink)
        finally:
            ctx.close()
        made = [Path(tmp) / f"{clip['name']}.{ext}" for ext in ENCODERS]
        over = [f"{p.name} is {p.stat().st_size} bytes" for p in made if p.stat().st_size > clip["max_bytes"]]
        if over:
            raise common.MediaError(f"clip {clip['name']}: over the budget of {clip['max_bytes']} bytes: {', '.join(over)}")
        out.mkdir(parents=True, exist_ok=True)
        files = [Path(shutil.move(p, out / p.name)) for p in made]
    return {"name": clip["name"], "files": files, "hashes": hashes}


def run(cfg: dict, only: str | None = None) -> list[dict]:
    clips = cfg.get("clips", [])
    if not clips:
        raise common.MediaError("no [[clips]] in the config")
    if only:
        clips = [c for c in clips if c.get("name") == only]
        if not clips:
            raise common.MediaError(f"unknown clip: {only}")
    szs = common.sizes(cfg)
    for clip in clips:  # every setting is checked before the first frame
        frame_count(clip)
        if clip["size"] not in szs:
            raise common.MediaError(f"clip {clip['name']}: unknown size {clip['size']}")
    out = common.root_path(cfg, cfg["out"]["clips"])
    with common.app_base(cfg) as base, common.browser() as b:
        return [record(b, base, c, szs[c["size"]], cfg["time"]["fixed"], out) for c in clips]


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--config", default="media.toml")
    ap.add_argument("--only")
    a = ap.parse_args(argv)
    try:
        results = run(common.load_config(a.config), a.only)
    except common.MediaError as exc:
        print(f"motion: {exc}", file=sys.stderr)
        return 2
    for r in results:
        for i in PRINTED:
            if i < len(r["hashes"]):
                print(f"{r['name']} frame {i:>3}  {r['hashes'][i]}")
        whole = hashlib.sha256("".join(r["hashes"]).encode()).hexdigest()
        print(f"{r['name']} all {len(r['hashes'])}  {whole}")
        for f in r["files"]:
            print(f"{f}  {f.stat().st_size} bytes")
    return 0


if __name__ == "__main__":
    sys.exit(main())
