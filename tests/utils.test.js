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

// Storage variants
assert.strictEqual(MK.normalizeStorage(' 128 gb '), '128GB');
assert.strictEqual(MK.normalizeStorage('1tb'), '1TB');
assert.strictEqual(MK.normalizeStorage(''), '');

const variants = MK.normalizeVariants([
  { storage: '64 gb', price: '200000', availability: 'in_stock' },
  { storage: '128GB', price: '250000', availability: 'out_of_stock' },
  { storage: '64GB', price: '999999' },
  { storage: '', price: '1000' }
]);
assert.deepStrictEqual(variants, [
  { storage: '64GB', price: 200000, availability: 'in_stock' },
  { storage: '128GB', price: 250000, availability: 'out_of_stock' }
], 'variants should normalise storage, drop duplicates and keep valid availability');

const variantProduct = MK.normalizeProduct({
  id: 'variant',
  name: 'Variant phone',
  variants: [
    { storage: '64GB', price: 200000 },
    { storage: '128GB', price: 250000 }
  ]
});
assert.strictEqual(variantProduct.price, 200000, 'base price should become the lowest variant price');
assert.deepStrictEqual(MK.storageList(variantProduct), ['64GB', '128GB']);
assert.strictEqual(MK.priceLabel(variantProduct), 'From ₦200,000');
assert.strictEqual(MK.priceLabel(MK.normalizeProduct({ price: 180000 })), '₦180,000');
assert.strictEqual(MK.priceLabel(MK.normalizeProduct({})), 'Price on request');
assert.ok(MK.productHasStorage(variantProduct, '64gb'), 'storage filter should match case-insensitively');
assert.ok(!MK.productHasStorage(variantProduct, '256GB'), 'storage filter should reject missing sizes');
assert.ok(MK.productHasStorage(MK.normalizeProduct({ specs: [{ label: 'Storage', value: '128GB' }] }), '128GB'));

// Variant text parsing (admin)
assert.deepStrictEqual(MK.parseVariantsText('64GB: 200000\n128 GB — ₦250,000'), [
  { storage: '64GB', price: 200000 },
  { storage: '128GB', price: 250000 }
]);
assert.strictEqual(
  MK.variantsToText([{ storage: '64GB', price: 200000 }, { storage: '128GB', price: 0 }]),
  '64GB: 200000\n128GB'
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
