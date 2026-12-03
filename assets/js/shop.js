/* ==========================================================================
   MK Tech — shop catalogue: search, category, condition, availability, sort
   ========================================================================== */

(function () {
  'use strict';

  var MK = window.MK;
  var grid = document.getElementById('productGrid');
  var emptyBox = document.getElementById('shopEmpty');
  var resultsCount = document.getElementById('resultsCount');
  var searchInput = document.getElementById('searchInput');
  var conditionSelect = document.getElementById('conditionSelect');
  var storageSelect = document.getElementById('storageSelect');
  var availabilitySelect = document.getElementById('availabilitySelect');
  var sortSelect = document.getElementById('sortSelect');
  var chips = document.getElementById('categoryChips');

  var allProducts = [];
  var state = {
    q: MK.getParam('q') || '',
    category: MK.getParam('category') || '',
    condition: MK.getParam('condition') || '',
    storage: MK.getParam('storage') || '',
    availability: MK.getParam('availability') || '',
    sort: MK.getParam('sort') || 'newest'
  };

  /* ---------- Category chips ---------- */
  function buildChips() {
    if (!chips) return;
    var html = '<button type="button" class="chip" data-category="">All products</button>';
    MK.CATEGORIES.forEach(function (category) {
      html += '<button type="button" class="chip" data-category="' +
        MK.escapeHtml(category.id) + '">' + MK.escapeHtml(category.short) + '</button>';
    });
    chips.innerHTML = html;

    chips.addEventListener('click', function (event) {
      var button = event.target.closest('button[data-category]');
      if (!button) return;
      state.category = button.getAttribute('data-category');
      apply();
    });
  }

  /* ---------- Filtering ---------- */
  function matches(product) {
    if (state.category && product.category !== state.category) return false;
    if (state.condition && product.condition !== state.condition) return false;
    if (state.storage && !MK.productHasStorage(product, state.storage)) return false;
    if (state.availability && product.availability !== state.availability) return false;

    if (!state.q) return true;
    var haystack = [
      product.name,
      product.brand,
      product.model,
      product.description,
      MK.categoryLabel(product.category),
      (product.variants || []).map(function (variant) { return variant.storage; }).join(' '),
      (product.specs || []).map(function (spec) {
        return spec.label + ' ' + spec.value;
      }).join(' ')
    ].join(' ').toLowerCase();

    return haystack.indexOf(state.q.toLowerCase()) !== -1;
  }

  function syncControls() {
    if (searchInput) searchInput.value = state.q;
    if (conditionSelect) conditionSelect.value = state.condition;
    if (storageSelect) storageSelect.value = state.storage;
    if (availabilitySelect) availabilitySelect.value = state.availability;
    if (sortSelect) sortSelect.value = state.sort;

    if (chips) {
      chips.querySelectorAll('button[data-category]').forEach(function (button) {
        button.setAttribute(
          'aria-pressed',
          String(button.getAttribute('data-category') === state.category)
        );
      });
    }
  }

  function syncUrl() {
    var params = new URLSearchParams();
    if (state.q) params.set('q', state.q);
    if (state.category) params.set('category', state.category);
    if (state.condition) params.set('condition', state.condition);
    if (state.storage) params.set('storage', state.storage);
    if (state.availability) params.set('availability', state.availability);
    if (state.sort && state.sort !== 'newest') params.set('sort', state.sort);

    var query = params.toString();
    try {
      history.replaceState(null, '', 'shop.html' + (query ? '?' + query : ''));
    } catch (e) { /* ignore */ }
  }

  function render() {
    var filtered = MK.sortProducts(allProducts.filter(matches), state.sort);

    syncControls();
    syncUrl();

    if (resultsCount) {
      var label = filtered.length === 1
        ? '1 product'
        : filtered.length + ' products';
      resultsCount.textContent = allProducts.length
        ? label + (filtered.length !== allProducts.length ? ' of ' + allProducts.length : '')
        : 'No products listed yet';
    }

    if (!filtered.length) {
      if (grid) grid.hidden = true;
      if (emptyBox) {
        if (!allProducts.length) {
          emptyBox.innerHTML = MK.emptyStateMarkup({
            title: 'No products published yet',
            text: 'MK Tech has not published any listings yet. Check back soon, or get in touch to ask what is available.',
            actionHref: 'contact.html',
            actionLabel: 'Contact MK Tech'
          });
        } else {
          emptyBox.innerHTML = MK.emptyStateMarkup({
            title: 'No products match your filters',
            text: 'Try a different search term or clear the filters to see every current listing.'
          }) + '<p style="text-align:center;margin-top:-1rem;"><button class="btn btn-ghost" type="button" id="clearFilters">Clear filters</button></p>';

          var clear = document.getElementById('clearFilters');
          if (clear) {
            clear.addEventListener('click', function () {
              state = { q: '', category: '', condition: '', storage: '', availability: '', sort: 'newest' };
              render();
            });
          }
        }
      }
      return;
    }

    if (emptyBox) emptyBox.innerHTML = '';
    if (grid) {
      grid.innerHTML = filtered.map(MK.renderProductCard).join('');
      grid.hidden = false;
    }
  }

  function apply() {
    render();
  }

  /* ---------- Events ---------- */
  var debounceTimer = null;
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(function () {
        state.q = searchInput.value.trim();
        render();
      }, 150);
    });
  }

  if (conditionSelect) {
    conditionSelect.addEventListener('change', function () {
      state.condition = conditionSelect.value;
      render();
    });
  }

  if (storageSelect) {
    storageSelect.addEventListener('change', function () {
      state.storage = storageSelect.value;
      render();
    });
  }

  if (availabilitySelect) {
    availabilitySelect.addEventListener('change', function () {
      state.availability = availabilitySelect.value;
      render();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', function () {
      state.sort = sortSelect.value;
      render();
    });
  }

  /* ---------- Boot ---------- */
  buildChips();
  syncControls();

  MK.loadJson('data/products.json')
    .then(function (raw) {
      allProducts = (Array.isArray(raw) ? raw : [])
        .map(MK.normalizeProduct)
        .filter(function (product) { return product.id && product.name; });
      render();
    })
    .catch(function () {
      if (resultsCount) resultsCount.textContent = 'Products unavailable';
      if (grid) grid.hidden = true;
      if (emptyBox) {
        emptyBox.innerHTML = MK.emptyStateMarkup({
          title: 'Products are unavailable right now',
          text: 'The catalogue could not be loaded. Please try again, or contact MK Tech directly.',
          actionHref: 'contact.html',
          actionLabel: 'Contact MK Tech'
        });
      }
    });
})();
