"""Fixture icon script: draws a 1024x1024 PNG with the standard library only."""
import struct
import sys
import zlib
from pathlib import Path


def chunk(tag: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data))


def main(out: str) -> None:
    w = h = 1024
    rows = []
    for y in range(h):
        row = bytearray([0])
        for x in range(w):
            inside = (x - 512) ** 2 + (y - 512) ** 2 < 360 ** 2
            row += bytes((255, 107, 107)) if inside else bytes((10, 10, 12))
        rows.append(bytes(row))
    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(b"".join(rows), 9))
        + chunk(b"IEND", b"")
    )
    p = Path(out)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_bytes(png)


if __name__ == "__main__":
    main(sys.argv[1])
