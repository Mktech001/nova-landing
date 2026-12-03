/* ==========================================================================
   MK Tech — home page data: category counts and latest listings
   ========================================================================== */

(function () {
  'use strict';

  var MK = window.MK;
  var grid = document.getElementById('featuredGrid');
  var empty = document.getElementById('featuredEmpty');

  function showEmpty(message) {
    if (grid) grid.hidden = true;
    if (empty) {
      empty.hidden = false;
      if (message) {
        var heading = empty.querySelector('h3');
        if (heading) heading.textContent = message;
      }
    }
  }

  MK.loadJson('data/products.json')
    .then(function (raw) {
      var products = (Array.isArray(raw) ? raw : [])
        .map(MK.normalizeProduct)
        .filter(function (product) { return product.id && product.name; });

      document.querySelectorAll('[data-cat-count]').forEach(function (el) {
        var categoryId = el.getAttribute('data-cat-count');
        var count = products.filter(function (product) {
          return product.category === categoryId;
        }).length;
        el.textContent = count
          ? count + (count === 1 ? ' listing' : ' listings')
          : 'No listings yet';
      });

      if (!grid) return;

      var featured = products.filter(function (product) { return product.featured; });
      if (!featured.length) featured = products;
      featured = MK.sortProducts(featured, 'newest').slice(0, 3);

      if (!featured.length) {
        showEmpty();
        return;
      }

      grid.innerHTML = featured.map(MK.renderProductCard).join('');
      grid.hidden = false;
      if (empty) empty.hidden = true;
    })
    .catch(function () {
      showEmpty('Listings are unavailable right now');
    });
})();
