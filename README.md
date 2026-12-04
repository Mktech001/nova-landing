# MK Tech — devices and digital services

The MK Tech website: a phone and laptop shop plus a digital services practice, built as a
fast static site with plain HTML, CSS and JavaScript. No build step, no framework and no
server are required.

**Live site:** https://mktechstore.pages.dev

The GitHub Pages mirror at https://mktech001.github.io/nova-landing/ still exists, but some
networks (including the one this shop is managed from) block the whole GitHub Pages IP range
`185.199.108–111.153`. Use the `pages.dev` address everywhere: it is what the flyer QR and
the printed URL point at.

## What is included

- **Shop** with six categories: brand-new smartphones, UK used smartphones, brand-new
  laptops, UK used laptops, phone accessories and laptop accessories.
- **Every listing** carries its condition, brand and model, specifications, price in Nigerian
  Naira (₦) and availability.
- **Storage variants** for 64GB, 128GB and 256GB where the model supports them, each with its
  own price and availability.
- **Search and filters** by text, category, condition, storage, availability and sort order.
- **Product detail pages** with a photo gallery, specifications, a storage selector and a
  WhatsApp order link that includes the chosen size.
- **WhatsApp ordering only** — there is no online payment, checkout or card form on the site.
- **Admin console** for adding, editing, deleting, importing and exporting product listings,
  with optional photo upload and one-click publishing to GitHub.
- **Services, portfolio, about and contact pages** under one MK Tech brand.
- Light/dark theme, mobile navigation, accessible markup and reduced-motion support.

The catalogue currently contains seven real, photographed listings: iPhone 14, iPhone 13,
iPhone 13 Pro, iPhone 11, iPhone XR, iPhone 11 Pro and Samsung Galaxy A52 5G. Prices are based
on Nigerian market research and have been reduced by 2%; stock, condition and the exact unit
are confirmed with the buyer on WhatsApp. No battery-health figures or warranties are invented.

## Run locally

Node.js is the only requirement.

```powershell
npm.cmd start
```

Then open http://localhost:8000. A local server is required because the pages load
`data/products.json` with `fetch`; opening the HTML file directly will not load the catalogue.

Run the checks with:

```powershell
npm.cmd test
```

The tests validate the shared utilities, product-card rendering, every local asset reference,
the data files, and serve every page and asset over HTTP.

## Add or update products

Open `/admin.html` on the site (there is an **Admin** link in the footer).

1. Choose **New product**, fill in the required name, category and condition, then add the
   brand, model, description, specifications, price and storage sizes. Use the storage/price
   field with one size per line, for example `64GB: 240000`. Only add sizes the model actually
   shipped with. The card price becomes the lowest storage price.
2. Add photos. Use **Upload photos to GitHub** (needs the publish settings below), or upload
   image files to `assets/products/` yourself and list their paths, one per line.
3. Use **Save draft**. Drafts are stored in that browser only and are **not live** yet.
4. Open **Publish to GitHub**, supply the owner, repository, branch and a GitHub token, then
   click **Publish products.json**.
5. GitHub Pages redeploys automatically. The live site normally updates within about a minute.

You can also **Export JSON** as a backup, **Import JSON** to restore a catalogue, or
**Reload published catalogue** to discard local drafts and start from the live file.

### GitHub token

Publishing uses a fine-grained GitHub token with **Contents: Read and write** access to this
repository only. Create it under GitHub → Settings → Developer settings → Personal access
tokens → Fine-grained tokens. Never commit the token, paste it into chat, or use it on a
shared computer. The admin page keeps it in `sessionStorage` for the current browser session
and sends it only to `api.github.com`. Use **Forget token** when finished.

The admin page is intentionally `noindex`, but it is a static page: anyone can open it. The
draft lives in their own browser and publishing is impossible without a valid token. If you
need a password-protected admin later, that requires a backend or an authentication service.

### Manual publishing

`data/products.json` is a JSON array. To add a product by hand, append an object like this and
push to `main`:

```json
{
  "id": "apple-iphone-13-fairly-used",
  "name": "Apple iPhone 13",
  "category": "used-smartphones",
  "brand": "Apple",
  "model": "iPhone 13",
  "condition": "fairly_used",
  "price": 430000,
  "variants": [
    { "storage": "128GB", "price": 430000, "availability": "in_stock" },
    { "storage": "256GB", "price": 480000, "availability": "in_stock" }
  ],
  "availability": "in_stock",
  "description": "Describe the actual device and its condition.",
  "specs": [
    { "label": "Display", "value": "6.1-inch Super Retina XDR" },
    { "label": "Battery health", "value": "State the measured value" }
  ],
  "images": ["assets/products/example.jpg"],
  "warranty": "",
  "featured": false,
  "createdAt": "2026-01-01T00:00:00.000Z"
}
```

Rules:

- `category` must be one of `new-smartphones`, `used-smartphones`, `new-laptops`,
  `used-laptops`, `phone-accessories` or `laptop-accessories`.
- `condition` must be `new` or `fairly_used`.
- `availability` must be `in_stock` or `out_of_stock`.
- `price` is a whole number of Naira and should equal the lowest storage price. Use `0` to
  display **Price on request**.
- `variants` is optional but recommended for phones: each entry has `storage` (`64GB`, `128GB`,
  `256GB`, …), `price` in Naira and an optional `availability`. Do not list a size the model did
  not ship with, and do not repeat a size. When variants are present they replace a separate
  storage spec line and drive the card price, the detail-page selector and the storage filter.
- Leave `warranty` empty unless MK Tech actually provides one.
- `images` are paths relative to the site root. Upload the real files to `assets/products/`.
- `id` must be unique and URL-safe.

## Current catalogue and price review

The seven listings and their storage prices are market references researched in November and
December 2026 from Nigerian sources including filterfree.ng, cost.ng, Ziggatech, Sellatease and
Jiji, plus current price guides. MK Tech reduced each researched price by 2%; these are the
current listed prices:

| Model | Storage and price (₦) |
| --- | --- |
| iPhone 14 | 128GB — 509,600; 256GB — 588,000 |
| iPhone 13 | 128GB — 421,400; 256GB — 470,400 |
| iPhone 13 Pro | 128GB — 509,600; 256GB — 588,000 |
| iPhone 11 | 64GB — 235,200; 128GB — 264,600; 256GB — 323,400 |
| iPhone XR | 64GB — 186,200; 128GB — 215,600; 256GB — 274,400 |
| iPhone 11 Pro | 64GB — 323,400; 256GB — 392,000 |
| Samsung Galaxy A52 5G | 128GB — 156,800; 256GB — 200,900 |

Only sizes each model actually shipped with are listed; for example, iPhone 13, iPhone 13 Pro,
iPhone 14 and the Galaxy A52 5G have no 64GB option. MK Tech offers nationwide delivery and is
open 24 hours every day. Confirm stock, condition, battery health and the final price on
WhatsApp before payment.

## Contact settings

Edit `assets/js/config.js` with the real business details. This file is public: never put
secrets in it. Configure the WhatsApp number in international format, digits only — for
Nigeria, `234` followed by the number without the leading zero (for example
`2348012345678`).

Until a WhatsApp number is configured, order buttons fall back to the contact page rather than
showing a broken link, and the contact page explains that details are not published yet.

## Deploy

### Primary: Cloudflare Pages

The site is published to Cloudflare Pages as a clean static bundle.

```powershell
npm.cmd run deploy:pages
```

That builds `dist/` with `tools/build-pages.mjs` (public files only, canonical/Open Graph/
JSON-LD/sitemap rewritten to the live host, `_headers` emitted) and uploads it with wrangler.
Full runbook, including what went wrong on the first attempt: `design/deploy/CLOUDFLARE-PAGES.md`.

### Mirror: GitHub Pages

The site is also deployed from the `main` branch with GitHub Pages, using the repository root.
Every push to `main` publishes automatically. No build step is needed. This mirror stays in
place, but it is unreachable on blocked networks and it is not the URL the flyer uses.

If the repository or site URL changes, also update:

- `siteUrl` in `assets/js/config.js`
- the live-site link in this README
- `sitemap.xml` and `robots.txt`
- `--base-url` in the `build:pages` script in `package.json`

## Structure

```
index.html              Home
shop.html               Catalogue, search and filters
product.html            Product detail (product.html?id=…)
services.html           Digital services
portfolio.html          Project work
about.html              About MK Tech
contact.html            Contact details and message composer
admin.html              Product admin (noindex)
404.html                 Not-found page

assets/css/styles.css   Design tokens, layout, components, responsive rules
assets/js/config.js     Public business/contact configuration
assets/js/utils.js      Categories, formatting, product model, shared helpers
assets/js/main.js       Theme, navigation, reveal effects, contact wiring
assets/js/products-ui.js Product cards and empty states
assets/js/home.js       Home page category counts and latest listings
assets/js/shop.js       Search, filters, sorting and URL state
assets/js/product.js    Product detail and related products
assets/js/portfolio.js  Portfolio from data/projects.json
assets/js/contact.js    Contact details and WhatsApp/email composer
assets/js/admin.js      Drafts, import/export, photo upload, GitHub publish

data/products.json      Live product catalogue (seven photographed listings)
data/projects.json      Portfolio entries (starts empty)
assets/brand/           MK Tech logo files (full logo, header mark, touch icon)
assets/products/        Product photos
tests/                  Node test scripts
serve.js                Local preview server
```

The original landing-page files `styles.css` and `script.js` are kept for reference only;
the live pages use `assets/css/styles.css` and `assets/js/*.js`.

## Constraints by design

- **No online payments.** Orders and payment arrangements happen directly with MK Tech.
- **No invented inventory.** Listings use real MK Tech photos; prices are research-based and
  confirmed with the buyer before payment.
- **No customer accounts or order database.** This is a static site; orders arrive on WhatsApp.
- **No secrets in the repository.** The GitHub token is entered by the administrator and stored
  only for the browser session.

## Tests

```powershell
npm.cmd test
```

Expected output:

```
All utils tests passed.
All site tests passed.
```
