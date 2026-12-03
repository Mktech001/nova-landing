/* ==========================================================================
   MK Tech — shared page behaviour
   Theme, navigation, scroll effects and contact-link wiring.
   ========================================================================== */

(function () {
  'use strict';

  var root = document.documentElement;
  var header = document.getElementById('header');
  var themeToggle = document.getElementById('themeToggle');
  var menuToggle = document.getElementById('menuToggle');
  var navLinks = document.getElementById('navLinks');
  var config = window.MK_CONFIG || {};

  /* ---------- Theme ---------- */
  function applyTheme(theme) {
    root.dataset.theme = theme;
    try { localStorage.setItem('mktech-theme', theme); } catch (e) { /* ignore */ }
    if (themeToggle) {
      themeToggle.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
    }
  }

  if (themeToggle) {
    applyTheme(root.dataset.theme || 'light');
    themeToggle.addEventListener('click', function () {
      applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------- Mobile navigation ---------- */
  function closeMenu() {
    if (!header) return;
    header.classList.remove('nav-open');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle && header) {
    menuToggle.addEventListener('click', function () {
      var open = header.classList.toggle('nav-open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
  }

  if (navLinks) {
    navLinks.addEventListener('click', function (event) {
      if (event.target && event.target.tagName === 'A') closeMenu();
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeMenu();
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 860) closeMenu();
  });

  /* ---------- Header on scroll ---------- */
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !reduceMotion) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    reveals.forEach(function (el) { observer.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- Contact wiring ---------- */
  var waHref = window.MK && MK.waLink(config.whatsappNumber, 'Hello MK Tech, I would like to ask about your products and services.');

  document.querySelectorAll('[data-wa]').forEach(function (el) {
    if (waHref) {
      el.setAttribute('href', waHref);
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener');
    } else {
      // No number configured yet: send visitors to the contact page instead of
      // leaving a dead button.
      el.setAttribute('href', 'contact.html');
      el.setAttribute('title', 'Contact MK Tech');
    }
  });

  document.querySelectorAll('[data-config]').forEach(function (el) {
    var key = el.getAttribute('data-config');
    var value = config[key];
    if (!value) {
      var parentItem = el.closest ? el.closest('.contact-item') : null;
      if (parentItem) parentItem.hidden = true;
      else el.hidden = true;
      return;
    }
    el.hidden = false;
    if (el.tagName === 'A') {
      if (key === 'email') el.setAttribute('href', 'mailto:' + value);
      else if (/^https?:\/\//.test(value)) el.setAttribute('href', value);
      else el.setAttribute('href', 'tel:' + String(value).replace(/\s+/g, ''));
    }
    el.textContent = value;
  });

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
