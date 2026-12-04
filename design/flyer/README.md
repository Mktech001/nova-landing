# MK Tech flyer — “The phone shop in your pocket.”

An advertising flyer for the MK Tech online store, built from the real logo, the real
website and the live catalogue. One hook, one call to action, no invented claims.

- **Objective:** turn a WhatsApp/social share or a handed-out sheet into a visit to the shop.
- **Audience:** phone and laptop buyers in Nigeria, mostly on mobile and WhatsApp.
- **Hook:** The phone shop in your pocket.
- **Call to action:** scan the QR / type `mktechstore.pages.dev` / message `0707 182 7804`.
- **Tone:** direct, premium, local — Naira prices, UK used devices, nationwide delivery.

---

## Send these files

| File | Use | Specification |
| --- | --- | --- |
| `MK-Tech-Flyer-A5-print.pdf` | **Hand to the printer** | A5 portrait, 154 × 216 mm including 3 mm bleed; TrimBox 148 × 210 mm; sRGB; fonts embedded; vector text and QR |
| `MK-Tech-Flyer-A5-CMYK.tif` | Backup for a CMYK workflow | 154 × 216 mm at 300 dpi, CMYK, LZW-compressed TIFF |
| `MK-Tech-Flyer-A5-300dpi.png` | Full-bleed raster proof | 1819 × 2552 px, 300 dpi |
| `MK-Tech-Flyer-A5-trim-300dpi.png` | Exact-size proof | 1748 × 2480 px (148 × 210 mm at 300 dpi) |
| `MK-Tech-Flyer-1080x1080.png` / `.jpg` | Instagram, Facebook, WhatsApp feed | 1080 × 1080 px, sRGB |
| `MK-Tech-Flyer-1080x1920.png` / `.jpg` | WhatsApp status, Stories, Reels cover | 1080 × 1920 px, sRGB |

Working files: `print.html`, `square.html`, `story.html`, `make-qr.py`, `export.py`,
`qr-site.svg`, `qr-site.png`, `shot-home-3x.png`, the previews and `mk-tech-flyer-a5.pdf`
(the raw Chromium PDF before the print boxes were applied).

---

## Print specification

- **Trim:** 148 × 210 mm (A5 portrait).
- **Bleed:** 3 mm on all sides. The artwork runs full bleed.
- **Safe area:** critical text sits at least 8 mm inside the trim (11 mm from the bleed edge).
- **Colour:** artwork is designed in sRGB. The PDF is sRGB; the TIFF is a device CMYK
  conversion (no ICC profile attached). Ask the printer to convert with their own ICC
  profile if they need a specific press condition, and request a proof for the brand blue.
- **Ink:** the full-bleed navy is ink-heavy — mean coverage ≈ 212%, peak 300%, with 0% of
  pixels above 300%. It is suitable for digital print; for offset, confirm the press ink
  limit and drying.
- **Stock:** 250–300 gsm silk or matt art paper. A matt laminate keeps the dark field clean.
- **Fonts:** Segoe UI (Black, Bold, Semibold, Regular) are embedded as subsets.
- **Marks:** no crop marks, because most online printers impose from the boxes. The PDF
  carries correct MediaBox, BleedBox and TrimBox. If a local printer insists on marks,
  ask them to add them outside the 3 mm bleed.
- **PDF/X:** not produced. Ghostscript/PDF-X validation is not installed on this machine;
  the PDF is a clean high-resolution print PDF, not a certified PDF/X file.

> The dark A5 uses a lot of ink. If this is being printed cheaply at a business centre,
> ask for a white-background version instead — the same layout can be produced in a
> light variant.

---

## Accuracy log (claims and sources)

| Claim on the flyer | Source / verification |
| --- | --- |
| “UK used phones & laptops” | Live site condition label; `assets/js/utils.js` |
| “Phones from ₦156,800” | `data/products.json` — Samsung Galaxy A52 5G, 128 GB, ₦156,800 (lowest current variant) |
| “Clear condition notes… on every listing” | Shop listing design; condition, storage and specs fields |
| “Order on WhatsApp… model and storage filled in” | Product page order message includes product, storage and price |
| “Delivered nationwide / across Nigeria” | `assets/js/config.js` — `address: 'Nationwide delivery across Nigeria'` |
| “Open 24 hours, every day” | `assets/js/config.js` — `hours: 'Open 24 hours, every day'` |
| WhatsApp `0707 182 7804` | `assets/js/config.js` — `2347071827804` |
| `musabmuhammadkabir@gmail.com` | `assets/js/config.js` |
| `mktechstore.pages.dev` | Live Cloudflare Pages deployment of this site; QR decodes to `https://mktechstore.pages.dev` |
| Phone screen image | Actual MK Tech homepage captured at 390 × 844 (3×) |

No warranty, “tested”, review, rating, stock-count or delivery-time claims are made. The
fine print defers price and stock to each listing: “Prices and stock as shown on each listing.”

---

## Design notes

- The real uploaded logo is used throughout, with a higher-resolution `mk-tech-mark-2x.png`
  made for print.
- The site palette is used: deep navy `#0a1224`, blue `#2563eb`, cyan `#67e8f9`, white.
- Typography matches the site (Segoe UI); the headline is tight, black weight.
- The phone mockup shows the real site, not a fabricated UI. The device aspect is preserved
  (no squashing or stretching).
- The QR is 25 mm wide on the A5 and is printed on white with a full quiet zone.
- The three formats share the same copy and hierarchy so a campaign looks consistent
  across print, feed and status.

---

## Regenerating

The flyer points at the live site, so the site must be live before the QR is rebuilt.

1. Regenerate the QR for the current URL (writes `qr-site.svg` and `qr-site.png` and
   checks that the raster decodes back to the same string):

   ```powershell
   python design/flyer/make-qr.py https://mktechstore.pages.dev
   ```

2. Render the print PDF with headless Chrome. `@page { size: 154mm 216mm; margin: 0 }` in
   `print.html` sets the sheet size:

   ```powershell
   & "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --disable-gpu `
     --hide-scrollbars --no-sandbox --no-pdf-header-footer `
     --print-to-pdf="design\flyer\mk-tech-flyer-a5.pdf" --virtual-time-budget=8000 `
     "file:///C:/Users/pc/Documents/Default%20Project/design/flyer/print.html"
   ```

3. Render the social formats at 1× device scale:

   ```powershell
   & "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --disable-gpu `
     --hide-scrollbars --no-sandbox --force-device-scale-factor=1 --window-size=1080,1080 `
     --screenshot="design\flyer\MK-Tech-Flyer-1080x1080.png" --virtual-time-budget=6000 `
     "file:///C:/Users/pc/Documents/Default%20Project/design/flyer/square.html"
   ```

   Repeat with `--window-size=1080,1920` and `story.html` for the vertical format.

4. Run `python design/flyer/export.py`. It writes the boxed print PDF, 300 dpi PNGs, CMYK
   TIFF and the social JPEGs, then checks the text, fonts, ink coverage and QR codes.

The QR uses Segno with error correction M, a 4-module quiet zone and a 37 × 37 module
symbol. If the site URL ever changes, rerun step 1 with the new URL and then steps 2–4.
