// Mobile menu toggle. Without JS the nav simply stays visible.
document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', function () {
  var btn = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Fade sections in as they scroll into view (skipped when the user prefers less motion).
  var reveal = document.querySelectorAll('[data-reveal]');
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reveal.length && 'IntersectionObserver' in window && !calm) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveal.forEach(function (el) { io.observe(el); });
  } else {
    reveal.forEach(function (el) { el.classList.add('is-in'); });
  }

  // Countdown to the date in data-countdown (an ISO time with its UTC offset).
  var cd = document.querySelector('[data-countdown]');
  if (cd) {
    var target = new Date(cd.getAttribute('data-countdown')).getTime();
    var parts = { d: cd.querySelector('[data-d]'), h: cd.querySelector('[data-h]'), m: cd.querySelector('[data-m]') };
    var tickCd = function () {
      var left = Math.max(0, target - Date.now());
      var mins = Math.floor(left / 60000);
      parts.d.textContent = Math.floor(mins / 1440);
      parts.h.textContent = Math.floor((mins % 1440) / 60);
      parts.m.textContent = mins % 60;
    };
    tickCd();
    setInterval(tickCd, 30000);
  }

  // Research page: filter labs by school, format, and search text.
  var labs = Array.prototype.slice.call(document.querySelectorAll('.lab'));
  if (!labs.length) return;
  var search = document.getElementById('lab-search');
  var count = document.getElementById('lab-count');
  var empty = document.getElementById('lab-empty');
  var instBtns = document.querySelectorAll('[data-filter-inst]');
  var tagBtns = document.querySelectorAll('[data-filter-tag]');
  var inst = 'all';
  var tags = [];

  function press(el, on) {
    el.classList.toggle('is-on', on);
    el.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function apply() {
    var q = (search.value || '').trim().toLowerCase();
    var shown = 0;
    labs.forEach(function (lab) {
      var labTags = lab.dataset.tags.split(' ');
      var ok = (inst === 'all' || lab.dataset.inst === inst) &&
        tags.every(function (t) { return labTags.indexOf(t) !== -1; }) &&
        (!q || lab.dataset.search.indexOf(q) !== -1);
      lab.hidden = !ok;
      if (ok) shown++;
    });
    count.textContent = shown === labs.length ? 'Showing all ' + shown + ' labs' : 'Showing ' + shown + ' of ' + labs.length + ' labs';
    empty.hidden = shown !== 0;
  }

  instBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      inst = b.dataset.filterInst;
      instBtns.forEach(function (o) { press(o, o === b); });
      apply();
    });
  });
  tagBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.dataset.filterTag;
      var i = tags.indexOf(t);
      if (i === -1) tags.push(t); else tags.splice(i, 1);
      press(b, i === -1);
      apply();
    });
  });
  search.addEventListener('input', apply);
  document.getElementById('lab-reset').addEventListener('click', function () {
    inst = 'all'; tags = []; search.value = '';
    instBtns.forEach(function (o) { press(o, o.dataset.filterInst === 'all'); });
    tagBtns.forEach(function (o) { press(o, false); });
    apply();
  });
});
