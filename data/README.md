# Product catalogue

`products.json` is the live shop catalogue. It starts as an empty array on purpose: no
products, prices, stock or warranties are invented.

Add real listings through `admin.html` on the site, or edit this file by hand. The full field
list and rules are documented in the project README. Keep `id` values unique and URL-safe, and
put real photos in `assets/products/`.

The admin console saves drafts in the browser's `localStorage`. Drafts are not live until they
are exported or published to GitHub.
