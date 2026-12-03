/* ==========================================================================
   MK Tech — shared utilities
   Loaded on every page. Also usable from Node for unit tests.
   ========================================================================== */

(function (global) {
  'use strict';

  var MK = global.MK || (global.MK = {});

  /* ---------- Categories ---------- */
  MK.CATEGORIES = [
    {
      id: 'new-smartphones',
      label: 'Brand-new smartphones',
      short: 'New phones',
      group: 'phones',
      description: 'Unused phones. Condition and specifications are stated per listing.'
    },
    {
      id: 'used-smartphones',
      label: 'Fairly used smartphones',
      short: 'Fairly used phones',
      group: 'phones',
      description: 'Pre-owned phones, described per listing so you know what you are buying.'
    },
    {
      id: 'new-laptops',
      label: 'Brand-new laptops',
      short: 'New laptops',
      group: 'laptops',
      description: 'Unused laptops for work, school and business, with specs per listing.'
    },
    {
      id: 'used-laptops',
      label: 'Fairly used laptops',
      short: 'Fairly used laptops',
      group: 'laptops',
      description: 'Pre-owned laptops with condition and specifications shown per listing.'
    },
    {
      id: 'phone-accessories',
      label: 'Phone accessories',
      short: 'Phone accessories',
      group: 'accessories',
      description: 'Accessories for phones. See current listings for what is available.'
    },
    {
      id: 'laptop-accessories',
      label: 'Laptop accessories',
      short: 'Laptop accessories',
      group: 'accessories',
      description: 'Accessories for laptops. See current listings for what is available.'
    }
  ];

  MK.CATEGORY_MAP = MK.CATEGORIES.reduce(function (map, category) {
    map[category.id] = category;
    return map;
  }, {});

  /* ---------- Formatting ---------- */
  MK.formatNaira = function (value) {
    var amount = Number(value);
    if (!isFinite(amount) || amount <= 0) return 'Price on request';

    var digits = Math.round(amount).toString();
    var withSeparators = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return '\u20A6' + withSeparators;
  };

  MK.conditionLabel = function (condition) {
    if (condition === 'new') return 'Brand new';
    if (condition === 'fairly_used') return 'Fairly used';
    return 'Condition not stated';
  };

  MK.conditionClass = function (condition) {
    if (condition === 'new') return 'badge-new';
    if (condition === 'fairly_used') return 'badge-used';
    return 'badge-neutral';
  };

  MK.availabilityLabel = function (availability) {
    if (availability === 'in_stock') return 'In stock';
    if (availability === 'out_of_stock') return 'Out of stock';
    return 'Ask about availability';
  };

  MK.availabilityClass = function (availability) {
    if (availability === 'in_stock') return 'is-in-stock';
    if (availability === 'out_of_stock') return 'is-out-of-stock';
    return 'is-unknown';
  };

  MK.categoryLabel = function (id) {
    return (MK.CATEGORY_MAP[id] && MK.CATEGORY_MAP[id].label) || 'Uncategorised';
  };

  /* ---------- Text helpers ---------- */
  MK.escapeHtml = function (value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  MK.slugify = function (value) {
    return String(value == null ? '' : value)
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60);
  };

  /* ---------- WhatsApp ---------- */
  MK.waLink = function (number, text) {
    var digits = String(number == null ? '' : number).replace(/\D/g, '');
    if (!digits) return null;
    var url = 'https://wa.me/' + digits;
    if (text) url += '?text=' + encodeURIComponent(text);
    return url;
  };

  MK.productWaMessage = function (product) {
    var parts = ['Hello MK Tech, I am interested in this item:'];
    parts.push(product.name + (product.brand ? ' (' + product.brand + ')' : ''));
    parts.push('Condition: ' + MK.conditionLabel(product.condition));
    if (product.price > 0) parts.push('Listed price: ' + MK.formatNaira(product.price));
    parts.push('Is it still available?');
    return parts.join('\n');
  };

  /* ---------- Data helpers ---------- */
  MK.normalizeProduct = function (raw) {
    var product = raw || {};
    var specs = Array.isArray(product.specs) ? product.specs : [];

    return {
      id: String(product.id || ''),
      name: String(product.name || '').trim(),
      category: String(product.category || ''),
      brand: String(product.brand || '').trim(),
      model: String(product.model || '').trim(),
      condition: product.condition === 'new' ? 'new' : (product.condition === 'fairly_used' ? 'fairly_used' : ''),
      price: Number(product.price) > 0 ? Math.round(Number(product.price)) : 0,
      availability: product.availability === 'in_stock'
        ? 'in_stock'
        : (product.availability === 'out_of_stock' ? 'out_of_stock' : ''),
      description: String(product.description || '').trim(),
      specs: specs
        .filter(function (spec) { return spec && (spec.label || spec.value); })
        .map(function (spec) {
          return { label: String(spec.label || '').trim(), value: String(spec.value || '').trim() };
        }),
      images: (Array.isArray(product.images) ? product.images : [])
        .filter(Boolean)
        .map(String),
      warranty: String(product.warranty || '').trim(),
      featured: Boolean(product.featured),
      createdAt: String(product.createdAt || '')
    };
  };

  MK.uniqueId = function (base, existingIds) {
    var slug = MK.slugify(base) || 'product';
    var taken = existingIds || [];
    if (taken.indexOf(slug) === -1) return slug;

    var counter = 2;
    while (taken.indexOf(slug + '-' + counter) !== -1) counter += 1;
    return slug + '-' + counter;
  };

  MK.sortProducts = function (products, sort) {
    var list = products.slice();

    if (sort === 'price-asc') {
      list.sort(function (a, b) { return (a.price || Infinity) - (b.price || Infinity); });
    } else if (sort === 'price-desc') {
      list.sort(function (a, b) { return (b.price || 0) - (a.price || 0); });
    } else if (sort === 'name') {
      list.sort(function (a, b) { return a.name.localeCompare(b.name); });
    } else {
      list.sort(function (a, b) {
        return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      });
    }

    return list;
  };

  MK.getParam = function (name) {
    if (typeof location === 'undefined') return null;
    return new URLSearchParams(location.search).get(name);
  };

  MK.loadJson = function (path) {
    return fetch(path, { cache: 'no-store' }).then(function (response) {
      if (!response.ok) throw new Error('Request failed with status ' + response.status);
      return response.json();
    });
  };

  /* Admin-only helpers (kept here so both admin and tests can use them). */
  MK.parseSpecsText = function (text) {
    return String(text || '')
      .split(/\r?\n/)
      .map(function (line) { return line.trim(); })
      .filter(Boolean)
      .map(function (line) {
        var index = line.indexOf(':');
        if (index === -1) return { label: '', value: line };
        return { label: line.slice(0, index).trim(), value: line.slice(index + 1).trim() };
      });
  };

  MK.specsToText = function (specs) {
    return (specs || [])
      .map(function (spec) { return spec.label ? spec.label + ': ' + spec.value : spec.value; })
      .join('\n');
  };
})(typeof window !== 'undefined' ? window : globalThis);
