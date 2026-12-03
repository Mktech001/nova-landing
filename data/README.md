# Product catalogue

`products.json` is the live shop catalogue. It currently holds seven real, photographed
listings: iPhone 14, iPhone 13, iPhone 13 Pro, iPhone 11, iPhone XR, iPhone 11 Pro and Samsung
Galaxy A52 5G, each with storage variants where the model supports them.

Add or change listings through `admin.html` on the site, or edit this file by hand. The full
field list and rules are documented in the project README. Keep `id` values unique and URL-safe,
and put real photos in `assets/products/`.

## Storage variants

Phones use a `variants` array. Each entry has `storage`, `price` and an optional `availability`.
The base `price` should equal the lowest variant price, because cards, sorting and the shop
filter use that value.

```json
"price": 430000,
"variants": [
  { "storage": "128GB", "price": 430000, "availability": "in_stock" },
  { "storage": "256GB", "price": 480000, "availability": "in_stock" }
]
```

Only list sizes the model actually shipped with, and do not repeat a size. When variants exist,
the separate “Storage” spec row is hidden on the product page and replaced by the variants.

## Prices

Prices were researched in November and December 2026 from Nigerian market sources such as
filterfree.ng, cost.ng, Ziggatech, Sellatease and Jiji, then reduced by 2% by MK Tech. Confirm
stock, condition, battery health and the final price on WhatsApp before payment. The site must
not invent inventory or promises the business cannot keep.

MK Tech offers nationwide delivery and is open 24 hours every day.

The admin console saves drafts in the browser's `localStorage`. Drafts are not live until they
are exported or published to GitHub.
