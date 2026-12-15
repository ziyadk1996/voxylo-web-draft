/* ==========================================================================
   VOXYLO global script: loaded on every page (deferred).
   Page-specific scripts stay at the bottom of their own page.
   ========================================================================== */
(function () {
  'use strict';

  /* ---- Main navigation: mobile toggle + dropdowns ---- */
  function initNav() {
    var links = document.getElementById('vxLinks');
    var toggle = document.getElementById('vxToggle');
    if (!links || !toggle) return;
    var drops = document.querySelectorAll('.vx-drop');

    function closeAll(except) {
      drops.forEach(function (d) {
        if (d === except) return;
        d.classList.remove('open');
        d.firstElementChild.setAttribute('aria-expanded', 'false');
      });
    }
    function setMenu(open) {
      links.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open);
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      document.documentElement.style.overflow = open ? 'hidden' : '';
    }

    toggle.addEventListener('click', function () { setMenu(!links.classList.contains('open')); });

    drops.forEach(function (drop) {
      var btn = drop.firstElementChild;
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = !drop.classList.contains('open');
        closeAll(drop);
        drop.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', open);
      });
    });

    document.addEventListener('click', function (e) { if (!e.target.closest('.vx-drop')) closeAll(); });
    /* Close menus after choosing a link (matters for same-page #anchors) */
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) { closeAll(); setMenu(false); }
    });
    /* Mouse users: a hover-opened panel should not stay "clicked open" */
    drops.forEach(function (drop) {
      drop.addEventListener('mouseleave', function () {
        if (window.matchMedia('(hover: hover) and (min-width: 1025px)').matches) closeAll();
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      closeAll();
      if (links.classList.contains('open')) { setMenu(false); toggle.focus(); }
    });

    /* Highlight the link for the current page */
    var here = location.href.split('#')[0].split('?')[0].replace(/index\.html$/, '');
    links.querySelectorAll('a').forEach(function (a) {
      if (a.getAttribute('href').indexOf('#') > -1 || a.classList.contains('vx-btn')) return;
      if (a.href.split('#')[0].replace(/index\.html$/, '') === here) {
        a.setAttribute('aria-current', 'page');
        var d = a.closest('.vx-drop');
        if (d) d.classList.add('vx-current');
      }
    });
  }

  /* ---- Sticky mobile CTA: hide it once the footer is on screen ---- */
  function initMobileCta() {
    var cta = document.querySelector('.vx-mobile-cta');
    var footer = document.querySelector('.site-footer');
    if (!cta || !footer || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (entries) {
      cta.classList.toggle('is-hidden', entries[0].isIntersecting);
    }).observe(footer);
  }

  /* ---- Header: slightly stronger bar once the page scrolls ---- */
  function initHeaderScroll() {
    var header = document.querySelector('.vx-header');
    if (!header) return;
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---- Reveal: soft fade-up as blocks enter the screen (CSS skips it for reduced motion) ---- */
  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) { items.forEach(function (el) { el.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---- Footer year (fallback; build.js also writes it) ---- */
  function initYear() {
    document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  function ready(fn) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn(); }
  ready(function () { initNav(); initHeaderScroll(); initReveal(); initMobileCta(); initYear(); });
})();
