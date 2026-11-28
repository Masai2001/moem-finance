#!/usr/bin/env python3
"""Iconos PWA de MOEM Finance: recibo sobre verde oscuro."""
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "public"


def chunk(tag: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)


def write_png(path: Path, w: int, h: int, pixels: bytes) -> None:
    raw = b"".join(b"\x00" + pixels[y * w * 4 : (y + 1) * w * 4] for y in range(h))
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
    path.write_bytes(png)


def blend(dst, src, a):
    ia = 1 - a
    return (
        int(dst[0] * ia + src[0] * a),
        int(dst[1] * ia + src[1] * a),
        int(dst[2] * ia + src[2] * a),
    )


def icon(size: int, inset: float) -> bytes:
    bg = (18, 56, 44)
    paper = (246, 241, 230)
    ink = (18, 56, 44)
    coin = (231, 161, 90)
    px = bytearray(size * size * 4)
    # receipt box in the safe area
    margin = int(size * inset)
    rw = int(size * (1 - inset * 2) * 0.62)
    rh = int(size * (1 - inset * 2) * 0.78)
    x0 = (size - rw) // 2
    y0 = margin + (size - margin * 2 - rh) // 2
    radius = max(4, size // 28)

    def inside_round(x, y):
        cx = min(max(x + 0.5, x0 + radius), x0 + rw - radius)
        cy = min(max(y + 0.5, y0 + radius), y0 + rh - radius)
        dx = x + 0.5 - cx
        dy = y + 0.5 - cy
        return dx * dx + dy * dy <= radius * radius

    for y in range(size):
        for x in range(size):
            i = (y * size + x) * 4
            col = bg
            if inside_round(x, y):
                col = paper
                # text lines
                lx0 = x0 + int(rw * 0.16)
                lx1 = x0 + int(rw * 0.84)
                short = x0 + int(rw * 0.58)
                lines = (
                    (int(y0 + rh * 0.22), lx1),
                    (int(y0 + rh * 0.34), lx1),
                    (int(y0 + rh * 0.46), short),
                )
                thick = max(2, size // 64)
                for ly, end in lines:
                    if ly <= y < ly + thick and lx0 <= x < end:
                        col = ink
                # total bar
                ty = int(y0 + rh * 0.72)
                if ty <= y < ty + thick + 1 and lx0 <= x < lx1:
                    col = ink
            # coin
            ccx = x0 + rw * 0.78
            ccy = y0 + rh * 0.78
            cr = size * 0.075
            if (x + 0.5 - ccx) ** 2 + (y + 0.5 - ccy) ** 2 <= cr ** 2:
                col = coin
            px[i : i + 4] = bytes((*col, 255))
    return bytes(px)


def main() -> None:
    ROOT.mkdir(parents=True, exist_ok=True)
    write_png(ROOT / "pwa-192.png", 192, 192, icon(192, 0.08))
    write_png(ROOT / "pwa-512.png", 512, 512, icon(512, 0.08))
    write_png(ROOT / "pwa-maskable-512.png", 512, 512, icon(512, 0.18))
    write_png(ROOT / "apple-touch-icon.png", 180, 180, icon(180, 0.06))
    (ROOT / "favicon.svg").write_text(
        """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="8" fill="#12382c"/>
  <rect x="9" y="5" width="14" height="22" rx="2.5" fill="#f6f1e6"/>
  <path d="M12 12h8M12 16h8M12 20h5" stroke="#12382c" stroke-width="1.6" stroke-linecap="round"/>
</svg>
""",
        encoding="utf-8",
    )
    print("iconos listos")


if __name__ == "__main__":
    main()
