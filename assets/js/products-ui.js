/* ==========================================================================
   MK Tech — product card rendering shared by home, shop and product pages
   ========================================================================== */

(function (global) {
  'use strict';

  var MK = global.MK;

  var ICONS = {
    phone:
      '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M10.5 18.5h3"/></svg>',
    laptop:
      '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="11" rx="2"/><path d="M2 19h20"/></svg>',
    accessory:
      '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>',
    box:
      '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>'
  };

  function fallbackIcon(product) {
    var category = String(product.category || '');
    if (category.indexOf('laptop') !== -1) return ICONS.laptop;
    if (category.indexOf('accessories') !== -1) return ICONS.accessory;
    return ICONS.phone;
  }

  MK.productImageMarkup = function (product) {
    if (product.images && product.images.length) {
      return '<img src="' + MK.escapeHtml(product.images[0]) + '" alt="' +
        MK.escapeHtml(product.name) + '" loading="lazy" />';
    }
    return '<span class="media-fallback">' + fallbackIcon(product) + '<span>No photo yet</span></span>';
  };

  MK.renderProductCard = function (product) {
    var href = 'product.html?id=' + encodeURIComponent(product.id);
    var badge = '<span class="badge ' + MK.conditionClass(product.condition) + '">' +
      MK.escapeHtml(MK.conditionLabel(product.condition)) + '</span>';
    var meta = [product.brand, product.model].filter(Boolean).join(' · ');
    var storage = MK.storageList(product);

    return '' +
      '<article class="card product-card">' +
        '<a class="product-media" href="' + href + '" aria-label="View ' + MK.escapeHtml(product.name) + '">' +
          MK.productImageMarkup(product) +
          badge +
        '</a>' +
        '<div class="product-body">' +
          '<span class="product-cat">' + MK.escapeHtml(MK.categoryLabel(product.category)) + '</span>' +
          '<a class="product-name" href="' + href + '">' + MK.escapeHtml(product.name) + '</a>' +
          (meta ? '<span class="product-meta">' + MK.escapeHtml(meta) + '</span>' : '') +
          (storage.length
            ? '<span class="product-storage">' + MK.escapeHtml(storage.join(' · ')) + '</span>'
            : '') +
          '<div class="product-foot">' +
            '<span class="price">' + MK.escapeHtml(MK.priceLabel(product)) + '</span>' +
            '<span class="availability ' + MK.availabilityClass(product.availability) + '">' +
              MK.escapeHtml(MK.availabilityLabel(product.availability)) +
            '</span>' +
          '</div>' +
        '</div>' +
      '</article>';
  };

  MK.emptyStateMarkup = function (options) {
    var opts = options || {};
    return '' +
      '<div class="empty-state">' +
        '<div class="empty-icon">' + (opts.icon || ICONS.box) + '</div>' +
        '<h3>' + MK.escapeHtml(opts.title || 'Nothing here yet') + '</h3>' +
        '<p>' + MK.escapeHtml(opts.text || '') + '</p>' +
        (opts.actionHref
          ? '<a class="btn btn-ghost" href="' + opts.actionHref + '">' +
              MK.escapeHtml(opts.actionLabel || 'Continue') + '</a>'
          : '') +
      '</div>';
  };
})(typeof window !== 'undefined' ? window : globalThis);
