# Hosting: MK Tech on Cloudflare Pages

## Why this exists

On the current network the whole GitHub Pages IP range (`185.199.108.153` –
`185.199.111.153`) times out on ports 80 and 443, so
`https://mktech001.github.io/nova-landing/` never opens here. `tinyurl.com` is
blocked on the same network, which also broke the flyer QR code.

Measured from this connection:

| Host | Result |
| --- | --- |
| `mktechstore.pages.dev` | reachable — **now live** |
| `*.netlify.app`, `*.vercel.app` | reachable |
| `github.io` | timed out |
| `tinyurl.com` | timed out |
| `*.workers.dev` subdomains | timed out |
| `raw.githack.com` | timed out |

The site itself was never broken: an external reader fetched the live page and
the repo reports `has_pages: true` with a successful deployment for `2e1e7f5`.

## Live address

**https://mktechstore.pages.dev**

Cloudflare project: `mktechstore` (account `8d34af3eb14631120787ec73175cfde7`).

## What the build does

```powershell
npm.cmd run build:pages
```

`tools/build-pages.mjs` copies only the public site into `dist/` (9 HTML pages
including `404.html` and `admin.html`, CSS, JS, images, `data/*.json`,
`robots.txt`, `sitemap.xml`) and then:

- rewrites the canonical link, Open Graph tags, JSON-LD, `robots.txt` and
  `sitemap.xml` origin to the new host;
- writes `_headers` (nosniff, frame options, referrer policy, immutable caching
  for `/assets/*`, 5-minute caching for the product JSON);
- writes a no-op `_redirects`.

Source files are never edited, so GitHub Pages keeps working unchanged. `dist/`
is git-ignored.

## Deploying

`wrangler.jsonc` holds the project name and `pages_build_output_dir: "./dist"`,
so a bare `wrangler deploy` uploads `dist`, never the repository root.

```powershell
npx.cmd wrangler login      # once per machine, approves OAuth in the browser
npm.cmd run deploy:pages    # builds dist/ and uploads it
```

Manual equivalent:

```powershell
node node_modules\wrangler\bin\wrangler.js pages deploy dist --project-name mktechstore --branch main --commit-dirty=true
```

## What went wrong the first time (kept as a warning)

`wrangler pages project create mktech-ng` did **not** create a Pages project on
this CLI version (4.171.0). It created a *Worker* named `mktech-ng` and uploaded
the repository root as static assets, because a `wrangler.jsonc` with
`"assets": { "directory": "." }` had been scaffolded into the repo. That is why
the first upload reported 155 assets including `design/` and `graphics-design/`.

Two fixes were applied:

1. The stray Worker was deleted, and the half-registered `mktech-ng` Pages
   project was deleted too. Cloudflare kept resolving `mktech-ng.pages.dev` to
   the placeholder addresses `188.114.96.0` / `188.114.97.0`, which never accept
   connections — that name is permanently unusable now.
2. The Pages project was created with the REST API instead, and `wrangler.jsonc`
   was rewritten to point at `dist/` only.

```powershell
# create a Pages project without the CLI's Worker fallback
POST https://api.cloudflare.com/client/v4/accounts/<account>/pages/projects
{ "name": "mktechstore", "production_branch": "main" }
```

If the project name ever has to change, create the new project with the API and
rebuild `dist/` with `--base-url`, otherwise the alias can inherit the same
placeholder-IP problem.

## Verified after deploy

- `/` returns `200 text/html`; `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`.
- `/assets/css/styles.css` → `200`, `Cache-Control: public, max-age=31536000, immutable`.
- `/data/products.json` → `200 application/json`, 5-minute cache, 7 products.
- Logo PNG and product JPEG return `200` with correct MIME types.
- `/design/flyer/README.md` and `/package.json` return `404`, confirming only
  the public bundle is published.
- `.html` URLs 308-redirect to the extensionless form (`/shop.html` → `/shop`,
  `/product.html?slug=…` → `/product?slug=…`), and both forms serve `200`.

## Rules kept

- Repository is not renamed and no domain is purchased.
- GitHub Pages stays in place as a mirror; nothing was deleted from the repo.
- Ordering stays WhatsApp-only; no stock, price or warranty claims were added.
- Contact details, delivery and hours are unchanged.
- No token, password or account secret is stored in the repo or written to chat.
