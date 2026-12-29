#!/usr/bin/env python3
"""Can a reader that is not ours read the QR code? Three decoders on pictures of the drawn component, and another encoder beside ours. No part of CI: the packages are not in the repo.

    pip install zxing-cpp==3.2.3 opencv-python-headless==5.1.0.95 segno==1.6.6 numpy==2.6.0
    python3 docs/plans/ar-18/read-42.py              exit 1 when neither ZXing nor jsQR reads a picture. About a minute
    python3 docs/plans/ar-18/read-42.py --segno      writes qr-from-segno.json, that ui/qr-code.test.mjs compares with

Each picture: four themes, light and dark, large and dense, six texts from 1 to 666 bytes. rcl on a screen with 2 dots for each pixel too. Each is read as it is, turned by 7, 45 and 180 degrees, blurred, seen from the side, small, and as a poor photo: turned, from the side, blurred, with grain and little light.
Licences: ZXing-C++ and jsQR and OpenCV are Apache-2.0, segno is BSD-3-Clause. None of them goes to a page or an app.
"""
import hashlib
import json
import os
import subprocess
import sys
import tempfile
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent


def from_segno():
    import segno
    out = []
    for level in "LMQH":
        for v in range(1, 21):
            for mask in range(8) if v in (1, 7, 20) else [v % 8]:
                low, high = 1, 900  # the longest text that still has this size
                while low < high:
                    mid = (low + high + 1) // 2
                    try:
                        segno.make("a" * mid, error=level, version=v, mode="byte", boost_error=False, micro=False)
                        low = mid
                    except segno.DataOverflowError:
                        high = mid - 1
                text = "".join(chr(97 + (i * 7 + v) % 26) for i in range(low))
                code = segno.make(text, error=level, version=v, mask=mask, mode="byte", boost_error=False, micro=False)
                rows = "\n".join("".join(str(int(n)) for n in row) for row in code.matrix)
                out.append([level, v, mask, low, hashlib.sha256(rows.encode()).hexdigest()[:16]])
    (HERE / "qr-from-segno.json").write_text("[\n" + ",\n".join(json.dumps(line) for line in out) + "\n]\n", "utf-8")
    print(len(out), "codes of segno")


M_ROOM = [14, 26, 42, 62, 84, 106, 122, 152, 180, 213, 251, 287, 331, 362, 412, 450, 504, 560, 624, 666]  # bytes at level M, for each size
WAYS = ("as it is", "turned by 7", "turned by 45", "turned by 180", "blurred", "from the side", "small, 2 dots a square", "a poor photo")


def seen(img, way: str, k: int, bytes_: int, seed: int):
    """The picture as a camera has it. k: how many dots a pixel of the page has."""
    import cv2
    import numpy as np
    grey = (128, 128, 128)

    def turned(img, by, scale=1.0):
        h, w = img.shape[:2]
        side = int((h * h + w * w) ** .5 * max(scale, 1)) + 8
        m = cv2.getRotationMatrix2D((w / 2, h / 2), by, scale)
        m[:, 2] += side / 2 - w / 2, side / 2 - h / 2
        return cv2.warpAffine(img, m, (side, side), flags=cv2.INTER_LINEAR, borderValue=grey)

    def aside(img, by):
        h, w = img.shape[:2]
        m = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), np.float32([[0, 0], [w, h * by], [w, h * (1 - by)], [0, h]]))
        return cv2.warpPerspective(img, m, (w, h), borderValue=grey)

    big = lambda img: cv2.resize(img, None, fx=2, fy=2, interpolation=cv2.INTER_LINEAR)
    blurred = lambda img, dots: cv2.GaussianBlur(img, (0, 0), dots)
    if way == "turned by 7":
        return turned(big(img), 7)
    if way == "turned by 45":
        return turned(big(img), 45)
    if way == "turned by 180":
        return cv2.rotate(img, cv2.ROTATE_180)
    if way == "blurred":
        return blurred(img, .8 * k)
    if way == "from the side":
        return aside(big(img), .12)
    if way == "small, 2 dots a square":  # a camera that is far away
        count = 25 + 4 * next(v for v, room in enumerate(M_ROOM) if room >= bytes_)
        wide = img.shape[1] / k - 26
        square = max(wide // count, 3) * k
        return cv2.resize(img, None, fx=2 / square, fy=2 / square, interpolation=cv2.INTER_AREA)
    if way == "a poor photo":  # twice as many dots, from the side, turned, not sharp, dark and with grain
        img = blurred(turned(aside(big(img), .06), 7), .9 * k)
        return np.clip(img * .55 + 20 + np.random.default_rng(seed).normal(0, 6, img.shape), 0, 255).astype(np.uint8)
    return img


def one(job: tuple) -> list:
    """A quarter of the pictures: what the three read in each. jsQR runs in Node, beside."""
    import cv2
    import zxingcpp
    tmp, part, names, says = job
    folder, out = Path(tmp) / f"part-{part}", {}
    folder.mkdir()
    for name in names:
        img, k = cv2.imread(f"{tmp}/{name}.png"), int(name[-1])
        for way in WAYS:
            key, now = f"{name} | {way}", seen(img, way, k, len(says[name].encode()), len(name))
            found = zxingcpp.read_barcodes(now)
            out["ZXing", key] = found[0].text if found else None
            try:
                out["OpenCV", key] = cv2.QRCodeDetector().detectAndDecode(now)[0] or None
            except (cv2.error, UnicodeDecodeError):
                out["OpenCV", key] = None
            rgba = cv2.cvtColor(now, cv2.COLOR_BGR2RGBA)
            (folder / f"{key}.{rgba.shape[1]}x{rgba.shape[0]}.raw").write_bytes(rgba.tobytes())
    read = subprocess.run(["node", HERE / "read-42.mjs", "jsqr", folder], check=True, capture_output=True, text=True).stdout
    return [*out.items(), *((("jsQR", key), text) for key, text in json.loads(read).items())]


def main() -> int:
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["node", HERE / "read-42.mjs", "pictures", tmp], check=True)
        says = json.loads((Path(tmp) / "says.json").read_text("utf-8"))
        names, many = list(says), os.cpu_count() or 2
        with ProcessPoolExecutor(many) as pool:
            got = dict(item for part in pool.map(one, [(tmp, i, names[i::many], says) for i in range(many)]) for item in part)
    want = {f"{name} | {way}": text for name, text in says.items() for way in WAYS}
    texts, readers = list(dict.fromkeys(name.split("-")[3] for name in names)), ["ZXing", "jsQR", "OpenCV"]
    ok, all_ = Counter(), Counter()
    for (reader, key), text in got.items():
        name, way = key.split(" | ")
        cell = reader, way, name.split("-")[3]
        all_[cell] += 1
        ok[cell] += text == want[key]
        if text is not None and text != want[key]:
            print("WRONG TEXT", reader, key, repr(text)[:80])
    for reader in readers:
        print(f"\n{reader:<24}" + "".join(f"{t:>10}" for t in texts))
        for way in WAYS:
            print(f"{way:<24}" + "".join(f"{ok[reader, way, t]:>7}/{all_[reader, way, t]}" for t in texts))
    print(f"\n{len(want)} pictures. Read by ZXing or jsQR: {sum(any(got[r, k] == t for r in readers[:2]) for k, t in want.items())}, by all three: {sum(all(got[r, k] == t for r in readers) for k, t in want.items())}")
    missed = [k for k, t in want.items() if not any(got[r, k] == t for r in readers[:2])]
    print("\n".join(["read by neither:", *missed]) if missed else "")
    return 1 if missed else 0


if __name__ == "__main__":
    raise SystemExit(from_segno() if "--segno" in sys.argv[1:] else main())
