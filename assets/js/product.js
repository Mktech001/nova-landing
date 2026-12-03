/* ==========================================================================
   MK Tech — product detail page
   ========================================================================== */

(function () {
  'use strict';

  var MK = window.MK;
  var config = window.MK_CONFIG || {};
  var root = document.getElementById('productRoot');
  var relatedSection = document.getElementById('relatedSection');
  var relatedGrid = document.getElementById('relatedGrid');
  var crumbName = document.getElementById('crumbName');
  var productId = MK.getParam('id');

  function notFound(message) {
    if (!root) return;
    root.innerHTML = MK.emptyStateMarkup({
      title: 'Product not found',
      text: message || 'This listing may have been removed or the link may be incorrect.',
      actionHref: 'shop.html',
      actionLabel: 'Back to the shop'
    });
  }

  function renderSpecs(product) {
    var rows = (product.specs || []).map(function (spec) {
      return '<tr><th scope="row">' + MK.escapeHtml(spec.label || 'Detail') +
        '</th><td>' + MK.escapeHtml(spec.value) + '</td></tr>';
    });

    if (product.warranty) {
      rows.push('<tr><th scope="row">Warranty (as stated)</th><td>' +
        MK.escapeHtml(product.warranty) + '</td></tr>');
    }

    if (!rows.length) {
      return '<p class="note-line">Specifications have not been added for this item yet.</p>';
    }

    return '<table class="spec-table"><caption>Specifications</caption><tbody>' +
      rows.join('') + '</tbody></table>';
  }

  function render(product) {
    var images = product.images || [];
    var mainImage = images.length
      ? '<img id="galleryMain" src="' + MK.escapeHtml(images[0]) + '" alt="' +
        MK.escapeHtml(product.name) + '" />'
      : MK.productImageMarkup(product);

    var thumbs = images.length > 1
      ? '<div class="gallery-thumbs" role="group" aria-label="Product photos">' +
        images.map(function (src, index) {
          return '<button type="button" aria-pressed="' + (index === 0 ? 'true' : 'false') +
            '" data-src="' + MK.escapeHtml(src) + '" aria-label="Show photo ' + (index + 1) + '">' +
            '<img src="' + MK.escapeHtml(src) + '" alt="" /></button>';
        }).join('') + '</div>'
      : '';

    var meta = [product.brand, product.model].filter(Boolean).join(' · ');
    var waHref = MK.waLink(config.whatsappNumber, MK.productWaMessage(product));
    var orderHref = waHref || ('contact.html?product=' + encodeURIComponent(product.id));
    var orderLabel = waHref ? 'Order on WhatsApp' : 'Ask about this item';

    root.innerHTML = '' +
      '<div class="product-layout">' +
        '<div>' +
          '<div class="gallery-main">' + mainImage + '</div>' +
          thumbs +
        '</div>' +
        '<div class="product-info">' +
          '<div class="filter-row">' +
            '<span class="badge ' + MK.conditionClass(product.condition) + '">' +
              MK.escapeHtml(MK.conditionLabel(product.condition)) + '</span>' +
            '<span class="availability ' + MK.availabilityClass(product.availability) + '">' +
              MK.escapeHtml(MK.availabilityLabel(product.availability)) + '</span>' +
          '</div>' +
          '<h1>' + MK.escapeHtml(product.name) + '</h1>' +
          (meta ? '<p class="product-brand">' + MK.escapeHtml(meta) + '</p>' : '') +
          '<p class="product-brand">' + MK.escapeHtml(MK.categoryLabel(product.category)) + '</p>' +
          '<div class="product-price-row">' +
            '<span class="price">' + MK.escapeHtml(MK.formatNaira(product.price)) + '</span>' +
          '</div>' +
          '<p class="product-desc">' +
            MK.escapeHtml(product.description || 'No description has been added for this item yet.') +
          '</p>' +
          renderSpecs(product) +
          '<div class="order-box">' +
            '<h2>Order this item</h2>' +
            '<p>Confirm availability and final details on WhatsApp before paying. MK Tech does not take online payments on this site.</p>' +
            '<div class="order-actions">' +
              '<a class="btn btn-wa" href="' + orderHref + '"' + (waHref ? ' target="_blank" rel="noopener"' : '') + '>' +
                orderLabel +
              '</a>' +
              '<a class="btn btn-ghost" href="shop.html">Back to shop</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    if (thumbs) {
      var main = document.getElementById('galleryMain');
      root.querySelectorAll('.gallery-thumbs button').forEach(function (button) {
        button.addEventListener('click', function () {
          if (!main || main.tagName !== 'IMG') return;
          main.src = button.getAttribute('data-src');
          root.querySelectorAll('.gallery-thumbs button').forEach(function (other) {
            other.setAttribute('aria-pressed', String(other === button));
          });
        });
      });
    }

    document.title = product.name + ' — MK Tech';
    var description = [product.name, MK.conditionLabel(product.condition), MK.formatNaira(product.price)]
      .filter(Boolean).join(' · ');
    var metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) metaDescription.setAttribute('content', description);

    var canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute(
        'href',
        String(config.siteUrl || '').replace(/\/?$/, '/') +
          'product.html?id=' + encodeURIComponent(product.id)
      );
    }

    if (crumbName) crumbName.textContent = product.name;
  }

  function renderRelated(product, products) {
    if (!relatedSection || !relatedGrid) return;

    var related = products
      .filter(function (other) {
        return other.id !== product.id && other.category === product.category;
      })
      .slice(0, 3);

    if (!related.length) {
      relatedSection.hidden = true;
      return;
    }

    relatedGrid.innerHTML = related.map(MK.renderProductCard).join('');
    relatedSection.hidden = false;
  }

  if (!productId) {
    notFound('No product was specified.');
    return;
  }

  MK.loadJson('data/products.json')
    .then(function (raw) {
      var products = (Array.isArray(raw) ? raw : [])
        .map(MK.normalizeProduct)
        .filter(function (product) { return product.id && product.name; });

      var product = products.find(function (item) { return item.id === productId; });

      if (!product) {
        notFound();
        return;
      }

      render(product);
      renderRelated(product, products);
    })
    .catch(function () {
      if (!root) return;
      root.innerHTML = MK.emptyStateMarkup({
        title: 'Product unavailable',
        text: 'The catalogue could not be loaded. Please try again, or contact MK Tech directly.',
        actionHref: 'contact.html',
        actionLabel: 'Contact MK Tech'
      });
    });
})();
