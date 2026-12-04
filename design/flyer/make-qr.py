#!/usr/bin/env python3
"""Generate the flyer QR code for the MK Tech website.

    python design/flyer/make-qr.py https://mktech-ng.pages.dev

Writes `qr-site.svg` (vector, used by the print/social layouts) and
`qr-site.png` (raster, used by the export self-check). Error correction M is
kept, matching the original flyer build, and a 4-module quiet zone is included
so the code stays scannable on the white panel it is printed on.
"""
import os
import sys
from pathlib import Path

import segno

OUT = Path(os.environ.get("MK_QR_OUT") or Path(__file__).resolve().parent)
DEFAULT_URL = "https://mktech-ng.pages.dev"


def main() -> int:
    url = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_URL
    if not url.startswith(("http://", "https://")):
        print("URL must start with http:// or https://", file=sys.stderr)
        return 2

    qr = segno.make(url, error="m")

    svg_path = OUT / "qr-site.svg"
    png_path = OUT / "qr-site.png"

    qr.save(svg_path, scale=1, border=4, dark="#0B1020", light="#FFFFFF", xmldecl=False)
    qr.save(png_path, scale=24, border=4, dark="#0B1020", light="#FFFFFF")

    print("url     :", url)
    print("modules :", qr.symbol_size(scale=1, border=4))
    print("svg     :", svg_path.name)
    print("png     :", png_path.name)

    # Prove the generated raster decodes back to the same URL.
    try:
        import cv2

        image = cv2.imread(str(png_path))
        value, *_ = cv2.QRCodeDetector().detectAndDecode(image)
        print("decoded :", repr(value))
        if value != url:
            print("DECODE MISMATCH", file=sys.stderr)
            return 1
    except Exception as exc:  # pragma: no cover - optional check
        print("decode skipped:", exc)

    print("\nNow rerun the export so the PDF and social images pick up the new QR:")
    print("  python design/flyer/export.py")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
