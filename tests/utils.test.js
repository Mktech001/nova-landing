/* Unit tests for shared utilities. Run with: node tests/utils.test.js */
'use strict';

const assert = require('node:assert');
require('../assets/js/utils.js');

const MK = globalThis.MK;

// Naira formatting
assert.strictEqual(MK.formatNaira(450000), '₦450,000');
assert.strictEqual(MK.formatNaira(1250500), '₦1,250,500');
assert.strictEqual(MK.formatNaira(0), 'Price on request');
assert.strictEqual(MK.formatNaira(null), 'Price on request');
assert.strictEqual(MK.formatNaira('abc'), 'Price on request');

// Labels
assert.strictEqual(MK.conditionLabel('new'), 'Brand new');
assert.strictEqual(MK.conditionLabel('fairly_used'), 'Fairly used');
assert.strictEqual(MK.availabilityLabel('in_stock'), 'In stock');
assert.strictEqual(MK.availabilityLabel('out_of_stock'), 'Out of stock');

// Slugs and IDs
assert.strictEqual(MK.slugify('iPhone 13 (Fairly Used!)'), 'iphone-13-fairly-used');
assert.strictEqual(MK.uniqueId('Apple iPhone 13', []), 'apple-iphone-13');
assert.strictEqual(MK.uniqueId('Apple iPhone 13', ['apple-iphone-13']), 'apple-iphone-13-2');

// HTML escaping
assert.strictEqual(MK.escapeHtml('<script>"x"</script>'), '&lt;script&gt;&quot;x&quot;&lt;/script&gt;');

// WhatsApp links
assert.strictEqual(
  MK.waLink('234 801 234 5678', 'Hello MK'),
  'https://wa.me/2348012345678?text=Hello%20MK'
);
assert.strictEqual(MK.waLink('', 'Hello'), null);

// Specs parsing
assert.deepStrictEqual(MK.parseSpecsText('Storage: 128GB\nBattery: 90%'), [
  { label: 'Storage', value: '128GB' },
  { label: 'Battery', value: '90%' }
]);

// Product normalisation
const product = MK.normalizeProduct({
  id: 'test',
  name: 'Test phone',
  category: 'new-smartphones',
  condition: 'new',
  price: '250000',
  availability: 'out_of_stock',
  specs: [{ label: 'Storage', value: '128GB' }],
  images: ['assets/products/test.jpg']
});
assert.strictEqual(product.price, 250000);
assert.strictEqual(product.availability, 'out_of_stock');
assert.strictEqual(product.images.length, 1);

assert.strictEqual(
  MK.normalizeProduct({ id: 'unknown', name: 'Unknown stock', availability: 'maybe' }).availability,
  '',
  'unknown availability must not be treated as in stock'
);

// Sorting
const sorted = MK.sortProducts(
  [
    { name: 'B', price: 200, createdAt: '2026-01-02' },
    { name: 'A', price: 100, createdAt: '2026-01-01' }
  ],
  'price-asc'
);
assert.deepStrictEqual(sorted.map((p) => p.name), ['A', 'B']);

console.log('All utils tests passed.');
