"""Export and preflight the MK Tech flyer artwork.

Input : mk-tech-flyer-a5.pdf (Chromium print PDF, 154 x 216 mm incl. 3 mm bleed)
        MK-Tech-Flyer-1080x1080.png, MK-Tech-Flyer-1080x1920.png
Output: print PDF with bleed/trim boxes, 300 dpi RGB PNG, trim PNG, CMYK TIFF,
        JPEG social copies and a printed preflight summary.
"""
from pathlib import Path
import sys
import numpy as np
import pymupdf
from PIL import Image

# The preflight prints the Naira sign; keep the console from dying on cp1252.
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:  # pragma: no cover
    pass

BASE = Path(r"C:\Users\pc\Documents\Default Project\design\flyer")
MM = 72 / 25.4

# ---------------------------------------------------------------- print PDF
src = BASE / "mk-tech-flyer-a5.pdf"
doc = pymupdf.open(src)
page = doc[0]
# Normalise to the exact nominal sizes: 154 x 216 mm with bleed, 148 x 210 mm trim.
media = pymupdf.Rect(0, 0, 154 * MM, 216 * MM)
trim = pymupdf.Rect(3 * MM, 3 * MM, 148 * MM + 3 * MM, 210 * MM + 3 * MM)

page.set_mediabox(media)
page.set_cropbox(pymupdf.Rect(0.01, 0.01, media.width - 0.01, media.height - 0.01))
page.set_bleedbox(pymupdf.Rect(0.01, 0.01, media.width - 0.01, media.height - 0.01))
page.set_trimbox(trim)
doc.set_metadata({
    "title": "MK Tech — The phone shop in your pocket (A5 flyer)",
    "author": "MK Tech",
    "subject": "A5 shop flyer for the MK Tech online store",
    "keywords": "MK Tech, phones, laptops, UK used, Nigeria, flyer",
    "creator": "MK Tech design",
})
out_pdf = BASE / "MK-Tech-Flyer-A5-print.pdf"
doc.save(out_pdf, garbage=4, deflate=True)
doc.close()

doc = pymupdf.open(out_pdf)
page = doc[0]
print("PDF pages:", doc.page_count)
print("MediaBox mm: %.2f x %.2f" % (media.width / MM, media.height / MM))
print("TrimBox mm : %.2f x %.2f" % (trim.width / MM, trim.height / MM))
print("Fonts      :", [f[3] for f in page.get_fonts()])
text = page.get_text()
checks = [
    "MK Tech", "The phone shop", "in your pocket.", "UK used",
    "₦156,800", "mktechstore.pages.dev", "0707 182 7804",
    "musabmuhammadkabir@gmail.com", "Nationwide delivery", "Open 24 hours",
]
for c in checks:
    print(f"  text {c!r:44} {'OK' if c in text else 'MISSING'}")
print("  'fairly used' present:", "fairly used" in text.lower())

# ------------------------------------------------------------- 300 dpi raster
pix = page.get_pixmap(dpi=300, clip=media, alpha=False)
rgb_path = BASE / "MK-Tech-Flyer-A5-300dpi.png"
pix.save(rgb_path)
im = Image.open(rgb_path).convert("RGB")
w, h = im.size
print("300 dpi bleed PNG:", im.size, "(%.1f x %.1f mm)" % (w / 300 * 25.4, h / 300 * 25.4))

px3 = round(3 / 25.4 * 300)
trim_im = im.crop((px3, px3, w - px3, h - px3))
trim_im = trim_im.resize((1748, 2480), Image.LANCZOS)
trim_im.save(BASE / "MK-Tech-Flyer-A5-trim-300dpi.png", dpi=(300, 300))
print("300 dpi trim PNG :", trim_im.size)

# --------------------------------------------------------------- CMYK (naive)
cmyk = im.convert("CMYK")
cmyk_path = BASE / "MK-Tech-Flyer-A5-CMYK.tif"
cmyk.save(cmyk_path, dpi=(300, 300), compression="tiff_lzw")
arr = np.asarray(cmyk).astype(np.uint16)
ink = arr.sum(axis=2) / 255 * 100
print("CMYK ink coverage: max %.0f%%, mean %.0f%%, >300%% on %.2f%% of pixels"
      % (ink.max(), ink.mean(), (ink > 300).mean() * 100))

# ------------------------------------------------------------ social exports
square = Image.open(BASE / "MK-Tech-Flyer-1080x1080.png").convert("RGB")
story = Image.open(BASE / "MK-Tech-Flyer-1080x1920.png").convert("RGB")
print("square:", square.size, "story:", story.size)
for name, img in [("MK-Tech-Flyer-1080x1080.jpg", square), ("MK-Tech-Flyer-1080x1920.jpg", story)]:
    img.save(BASE / name, "JPEG", quality=92, optimize=True, progressive=True, subsampling=0)

# ----------------------------------------------------------------- QR check
try:
    import cv2
    det = cv2.QRCodeDetector()

    def decode(name, box=None):
        img = cv2.imread(str(BASE / name))
        if box:
            x1, y1, x2, y2 = box
            img = img[y1:y2, x1:x2]
        data, _pts, _ = det.detectAndDecode(img)
        return data

    print("QR source      :", repr(decode("qr-site.png")))
    print("QR A5 print    :", repr(decode("MK-Tech-Flyer-A5-300dpi.png", (160, 1980, 480, 2300))))
    print("QR 1080 square :", repr(decode("MK-Tech-Flyer-1080x1080.png", (88, 860, 228, 1000))))
    print("QR 1080 story  :", repr(decode("MK-Tech-Flyer-1080x1920.png", (90, 1650, 240, 1800))))
except Exception as exc:  # pragma: no cover
    print("QR decode skipped:", exc)

# ------------------------------------------------------------------- summary
print("\nFiles:")
for p in sorted(BASE.glob("MK-Tech-Flyer-*")):
    print(f"  {p.name:44} {p.stat().st_size/1024:8.1f} KB")
