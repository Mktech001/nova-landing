/* ==========================================================================
   MK Tech — portfolio page (data/projects.json)
   Only real project entries should be added to the data file.
   ========================================================================== */

(function () {
  'use strict';

  var MK = window.MK;
  var grid = document.getElementById('portfolioGrid');
  var empty = document.getElementById('portfolioEmpty');

  function safeUrl(url) {
    return /^https?:\/\//i.test(String(url || '')) ? String(url) : '';
  }

  function renderProject(project) {
    var url = safeUrl(project.url);
    var tags = Array.isArray(project.tags) ? project.tags : [];
    var media = project.image
      ? '<img src="' + MK.escapeHtml(project.image) + '" alt="" loading="lazy" />'
      : '<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/></svg>';

    var body =
      '<div class="portfolio-media">' + media + '</div>' +
      '<div class="portfolio-body">' +
        '<h3>' + MK.escapeHtml(project.title || 'Project') + '</h3>' +
        '<p>' + MK.escapeHtml(project.summary || '') + '</p>' +
        (tags.length
          ? '<div class="portfolio-tags">' + tags.map(function (tag) {
              return '<span>' + MK.escapeHtml(tag) + '</span>';
            }).join('') + '</div>'
          : '') +
      '</div>';

    if (url) {
      return '<a class="card portfolio-card" href="' + MK.escapeHtml(url) +
        '" target="_blank" rel="noopener">' + body + '</a>';
    }
    return '<article class="card portfolio-card">' + body + '</article>';
  }

  if (!grid || !empty) return;

  MK.loadJson('data/projects.json')
    .then(function (raw) {
      var projects = (Array.isArray(raw) ? raw : []).filter(function (project) {
        return project && project.title;
      });

      if (!projects.length) {
        empty.hidden = false;
        grid.hidden = true;
        return;
      }

      grid.innerHTML = projects.map(renderProject).join('');
      grid.hidden = false;
      empty.hidden = true;
    })
    .catch(function () {
      empty.hidden = false;
      grid.hidden = true;
    });
})();
