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
    var hasVariants = (product.variants || []).length > 0;
    var rows = (product.specs || [])
      .filter(function (spec) {
        return !(hasVariants && /storage|capacity/i.test(spec.label || ''));
      })
      .map(function (spec) {
        return '<tr><th scope="row">' + MK.escapeHtml(spec.label || 'Detail') +
          '</th><td>' + MK.escapeHtml(spec.value) + '</td></tr>';
      });

    if (hasVariants) {
      rows.push('<tr><th scope="row">Storage options</th><td>' +
        MK.escapeHtml(MK.storageList(product).join(' · ')) + '</td></tr>');
      rows.push('<tr><th scope="row">Price by storage</th><td>' +
        product.variants.map(function (variant) {
          return MK.escapeHtml(variant.storage + ' — ' + MK.formatNaira(variant.price));
        }).join('<br />') + '</td></tr>');
    }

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

  function initialVariantIndex(product) {
    var variants = product.variants || [];
    var best = 0;
    variants.forEach(function (variant, index) {
      if (variant.price > 0 && (!variants[best].price || variant.price < variants[best].price)) {
        best = index;
      }
    });
    return best;
  }

  function render(product) {
    var images = product.images || [];
    var variants = product.variants || [];
    var selectedIndex = variants.length ? initialVariantIndex(product) : -1;
    var selected = selectedIndex >= 0 ? variants[selectedIndex] : null;
    var displayPrice = selected && selected.price > 0 ? selected.price : product.price;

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

    var variantPicker = variants.length
      ? '<div class="variant-picker" id="variantPicker" role="group" aria-label="Choose storage">' +
        '<span class="variant-label">Storage</span>' +
        '<div class="variant-options">' +
        variants.map(function (variant, index) {
          return '<button type="button" class="variant-chip" data-index="' + index +
            '" aria-pressed="' + (index === selectedIndex ? 'true' : 'false') + '">' +
            MK.escapeHtml(variant.storage) + '</button>';
        }).join('') + '</div></div>' +
        '<p class="variant-note" id="variantNote">' +
          MK.escapeHtml(
            (selected && selected.availability
              ? MK.availabilityLabel(selected.availability)
              : MK.availabilityLabel(product.availability)) +
            ' · choose a storage size to see its price'
          ) +
        '</p>'
      : '';

    var meta = [product.brand, product.model].filter(Boolean).join(' · ');
    var waHref = MK.waLink(config.whatsappNumber, MK.productWaMessage(product, selected));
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
            '<span class="price" id="productPrice">' + MK.escapeHtml(MK.formatNaira(displayPrice)) + '</span>' +
          '</div>' +
          variantPicker +
          '<p class="product-desc">' +
            MK.escapeHtml(product.description || 'No description has been added for this item yet.') +
          '</p>' +
          renderSpecs(product) +
          '<div class="order-box">' +
            '<h2>Order this item</h2>' +
            '<p>Confirm availability and final details on WhatsApp before paying. MK Tech does not take online payments on this site.</p>' +
            '<div class="order-actions">' +
              '<a class="btn btn-wa" id="productOrder" href="' + orderHref + '"' + (waHref ? ' target="_blank" rel="noopener"' : '') + '>' +
                orderLabel +
              '</a>' +
              '<a class="btn btn-ghost" href="shop.html">Back to shop</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var picker = document.getElementById('variantPicker');
    if (picker) {
      picker.addEventListener('click', function (event) {
        var button = event.target.closest('button[data-index]');
        if (!button) return;

        var index = Number(button.getAttribute('data-index'));
        var variant = variants[index];
        if (!variant) return;

        picker.querySelectorAll('button[data-index]').forEach(function (other) {
          other.setAttribute('aria-pressed', String(other === button));
        });

        var priceEl = document.getElementById('productPrice');
        if (priceEl) priceEl.textContent = MK.formatNaira(variant.price || product.price);

        var noteEl = document.getElementById('variantNote');
        if (noteEl) {
          noteEl.textContent = MK.availabilityLabel(variant.availability || product.availability) +
            ' · ' + variant.storage + ' selected';
        }

        var orderEl = document.getElementById('productOrder');
        if (orderEl) {
          var variantWa = MK.waLink(config.whatsappNumber, MK.productWaMessage(product, variant));
          if (variantWa) {
            orderEl.setAttribute('href', variantWa);
            orderEl.setAttribute('target', '_blank');
            orderEl.setAttribute('rel', 'noopener');
            orderEl.textContent = 'Order on WhatsApp';
          } else {
            orderEl.setAttribute('href', 'contact.html?product=' + encodeURIComponent(product.id));
            orderEl.removeAttribute('target');
            orderEl.removeAttribute('rel');
            orderEl.textContent = 'Ask about this item';
          }
        }
      });
    }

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
