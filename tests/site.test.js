/* Site checks. Run with: node tests/site.test.js */
'use strict';

const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

const root = path.resolve(__dirname, '..');

const pages = [
  'index.html',
  'shop.html',
  'product.html',
  'services.html',
  'portfolio.html',
  'about.html',
  'contact.html',
  '404.html',
  'admin.html'
];

const jsFiles = [
  'config.js',
  'utils.js',
  'products-ui.js',
  'main.js',
  'home.js',
  'shop.js',
  'product.js',
  'portfolio.js',
  'contact.js',
  'admin.js'
];

const navTargets = ['shop.html', 'services.html', 'portfolio.html', 'about.html', 'contact.html'];

/* ---------- Static checks ---------- */
for (const page of pages) {
  const file = path.join(root, page);
  assert.ok(fs.existsSync(file), `${page} is missing`);
  const html = fs.readFileSync(file, 'utf8');

  assert.match(html, /MK Tech/, `${page} should carry the MK Tech brand`);
  assert.match(html, /assets\/css\/styles\.css/, `${page} should load the stylesheet`);
  assert.match(html, /assets\/js\/config\.js/, `${page} should load config.js`);
  assert.match(html, /assets\/js\/utils\.js/, `${page} should load utils.js`);
  assert.match(html, /assets\/js\/main\.js/, `${page} should load main.js`);

  if (page !== 'product.html') {
    for (const target of navTargets) {
      assert.ok(
        html.includes(`href="${target}"`) || html.includes(`href="${target}?`),
        `${page} nav should link to ${target}`
      );
    }
  }

  // Every local href/src must point at a file that exists.
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((match) => match[1]);
  for (const ref of refs) {
    if (!ref || /^(#|https?:|mailto:|tel:|data:|javascript:)/i.test(ref)) continue;
    const clean = ref.split(/[?#]/)[0];
    if (!clean) continue;
    assert.ok(
      fs.existsSync(path.join(root, clean)),
      `${page} references a missing file: ${clean}`
    );
  }
}

for (const name of jsFiles) {
  assert.ok(fs.existsSync(path.join(root, 'assets', 'js', name)), `${name} is missing`);
}

const products = JSON.parse(fs.readFileSync(path.join(root, 'data', 'products.json'), 'utf8'));
assert.ok(Array.isArray(products), 'products.json must be a JSON array');
assert.ok(products.length > 0, 'products.json should contain the real catalogue');

const seenIds = new Set();
for (const product of products) {
  assert.ok(product.id && !seenIds.has(product.id), `product id must be unique: ${product.id}`);
  seenIds.add(product.id);
  assert.ok(product.name, `${product.id} needs a name`);
  assert.ok(product.description, `${product.id} needs a description`);
  assert.ok(Number(product.price) > 0, `${product.id} needs a price`);
  assert.ok(Array.isArray(product.images) && product.images.length, `${product.id} needs at least one photo`);

  for (const image of product.images) {
    assert.ok(fs.existsSync(path.join(root, image)), `${product.id} references a missing photo: ${image}`);
  }

  assert.ok(Array.isArray(product.variants) && product.variants.length, `${product.id} needs storage variants`);
  const storageSeen = new Set();
  const variantPrices = [];
  for (const variant of product.variants) {
    assert.match(variant.storage, /^\d+(GB|TB)$/, `${product.id} has an invalid storage size`);
    assert.ok(!storageSeen.has(variant.storage), `${product.id} repeats storage ${variant.storage}`);
    storageSeen.add(variant.storage);
    assert.ok(Number(variant.price) > 0, `${product.id} variant ${variant.storage} needs a price`);
    variantPrices.push(Number(variant.price));
  }
  assert.strictEqual(
    Number(product.price),
    Math.min(...variantPrices),
    `${product.id} base price should match its lowest storage price`
  );
}

const projects = JSON.parse(fs.readFileSync(path.join(root, 'data', 'projects.json'), 'utf8'));
assert.ok(Array.isArray(projects), 'projects.json must be a JSON array');

// No placeholder brand left in the pages we actually serve.
for (const page of pages) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  const title = (html.match(/<title>([^<]*)<\/title>/i) || [])[1] || '';
  assert.ok(!/\bNova\b/i.test(title), `${page} still has an old brand title`);
}

/* ---------- Product card rendering ---------- */
require('../assets/js/utils.js');
require('../assets/js/products-ui.js');
const MK = globalThis.MK;

const card = MK.renderProductCard(MK.normalizeProduct({
  id: 'test-phone',
  name: 'Test <script>alert(1)</script>',
  category: 'used-smartphones',
  condition: 'fairly_used',
  brand: 'TestBrand',
  model: 'T1',
  price: 250000,
  availability: 'out_of_stock'
}));

assert.ok(card.includes('product.html?id=test-phone'), 'card should link to the product page');
assert.ok(card.includes('badge-used'), 'card should show the fairly-used badge');
assert.ok(card.includes('₦250,000'), 'card should show the Naira price');
assert.ok(card.includes('Out of stock'), 'card should show availability');
assert.ok(!card.includes('<script>'), 'product names must be escaped');
assert.ok(card.includes('&lt;script&gt;'), 'escaped product name should be present');

const empty = MK.emptyStateMarkup({ title: 'Empty', text: 'Nothing here', actionHref: 'shop.html' });
assert.ok(empty.includes('empty-state'));
assert.ok(empty.includes('href="shop.html"'));

const variantCard = MK.renderProductCard(MK.normalizeProduct({
  id: 'variant-phone',
  name: 'Variant phone',
  category: 'used-smartphones',
  condition: 'fairly_used',
  availability: 'in_stock',
  variants: [
    { storage: '64GB', price: 200000, availability: 'in_stock' },
    { storage: '128GB', price: 250000, availability: 'in_stock' }
  ]
}));
assert.ok(variantCard.includes('From ₦200,000'), 'cards should show the lowest variant price');
assert.ok(variantCard.includes('64GB · 128GB'), 'cards should list the storage sizes');

/* ---------- HTTP smoke test ---------- */
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp'
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  const relative = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const file = path.join(root, relative);

  if (!file.startsWith(root)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(file, (error, data) => {
    if (error) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mime[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(0, '127.0.0.1', async () => {
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}/`;
  const targets = [
    ...pages,
    'assets/css/styles.css',
    ...jsFiles.map((name) => `assets/js/${name}`),
    'data/products.json',
    'data/projects.json'
  ];

  try {
    for (const target of targets) {
      const response = await fetch(base + target);
      assert.strictEqual(response.status, 200, `${target} should return 200`);
    }
    console.log('All site tests passed.');
  } finally {
    server.close();
  }
});
