(function (root, factory) {
  var api = factory(root.Site || {});
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Site = Object.assign(root.Site || {}, api);
})(typeof self !== 'undefined' ? self : this, function (Site) {
  // ---- pure helpers (tested in Node) ----

  // Index of the value in xs closest to x. Linear scan, so unsorted input still works. Empty -> -1.
  function nearestIndex(xs, x) {
    if (!xs || !xs.length) return -1;
    var best = 0, bd = Infinity;
    for (var i = 0; i < xs.length; i++) {
      var d = Math.abs(xs[i] - x);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }

  // Page scroll progress in [0, 1]. A page that fits in the viewport has progress 0.
  function progress(scrollY, docHeight, viewport) {
    var max = docHeight - viewport;
    if (!(max > 0)) return 0;
    return Math.min(1, Math.max(0, scrollY / max));
  }

  if (typeof document === 'undefined') return { nearestIndex: nearestIndex, progress: progress };

  // ---- DOM behaviour ----
  var NS = 'http://www.w3.org/2000/svg';
  var reduced = function () { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };

  function setupHeader() {
    var header = document.querySelector('.site-header');
    var bar = document.getElementById('progress-bar');
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (header) header.classList.toggle('is-scrolled', y > 8);
      if (bar) bar.style.transform = 'scaleX(' + progress(y, document.documentElement.scrollHeight, window.innerHeight).toFixed(4) + ')';
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  function setupScrollspy() {
    if (typeof IntersectionObserver === 'undefined') return;
    var links = {};
    document.querySelectorAll('.site-nav a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var current = null;
    function set(id) {
      if (id === current) return;
      current = id;
      Object.keys(links).forEach(function (k) {
        if (k === id) links[k].setAttribute('aria-current', 'true'); else links[k].removeAttribute('aria-current');
      });
    }
    var active = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { active[e.target.id] = e.isIntersecting; });
      var order = Object.keys(links), pick = null;
      order.forEach(function (k) { if (active[k]) pick = k; });
      set(pick);
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    Object.keys(links).forEach(function (k) { var el = document.getElementById(k); if (el) io.observe(el); });
  }

  // Reveal on scroll. The hidden pre-state exists only when JS adds html.js-reveal, so the page is fully visible
  // without JS, under prefers-reduced-motion, and with ?static=1 (used for screenshots, which never scroll).
  function setupReveal() {
    var staticMode = /[?&]static=1\b/.test(location.search);
    if (staticMode || reduced() || typeof IntersectionObserver === 'undefined') return;
    var sel = '.sec-head, article.case, .patent, .tl-item, .plate-item, .contact, #stack-map';
    var els = document.querySelectorAll(sel);
    els.forEach(function (el) { el.classList.add('reveal'); });
    document.querySelectorAll('article.case').forEach(function (c) {
      c.querySelectorAll('.ev-cell.on').forEach(function (cell, i) { cell.style.setProperty('--i', i); });
    });
    var vh = window.innerHeight || 800;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        // Tall elements may never reach 15% visible on a small screen, so also accept a quarter of the viewport.
        if (e.isIntersecting && (e.intersectionRatio >= 0.15 || e.intersectionRect.height >= vh * 0.25)) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: [0, 0.02, 0.05, 0.1, 0.15] });
    document.documentElement.classList.add('js-reveal');
    els.forEach(function (el) { io.observe(el); });
  }

  function setupStackMap() {
    var cases = Array.prototype.slice.call(document.querySelectorAll('article.case'));
    document.querySelectorAll('button.layer').forEach(function (b) {
      var id = b.getAttribute('data-layer');
      var linked = cases.filter(function (a) { return (a.getAttribute('data-layers') || '').split(' ').indexOf(id) >= 0; });
      var hint = document.createElement('span');
      hint.className = 'layer-hint';
      hint.setAttribute('aria-hidden', 'true');
      hint.textContent = linked.length ? '→ ' + linked.length + (linked.length === 1 ? ' case study' : ' case studies') : 'outside the pipeline';
      b.appendChild(hint);
      function on() { linked.forEach(function (a) { a.classList.add('is-linked'); }); }
      function off() { linked.forEach(function (a) { a.classList.remove('is-linked'); }); }
      b.addEventListener('mouseenter', on); b.addEventListener('mouseleave', off);
      b.addEventListener('focus', on); b.addEventListener('blur', off);
    });
  }

  function svgEl(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }

  // Crosshair + value readout on an svg.chart produced by renderLineChart. Safe to call with null.
  function attachChart(svg) {
    if (!svg || !svg.getAttribute || !svg.getAttribute('data-x')) return;
    var mx = svg.getAttribute('data-x').split(',').map(Number);
    var my = svg.getAttribute('data-y').split(',').map(Number);
    var xmin = mx[0], cx = mx[1], sx = mx[2], ymin = my[0], cy = my[1], ph = my[2], sy = my[3];
    var series = [];
    svg.querySelectorAll('path.series[data-pts]').forEach(function (p) {
      var xs = [], ys = [];
      (p.getAttribute('data-pts') || '').split(';').forEach(function (pt) {
        var a = pt.split(','); var x = Number(a[0]), y = Number(a[1]);
        if (isFinite(x) && isFinite(y)) { xs.push(x); ys.push(y); }
      });
      if (xs.length) series.push({ label: p.getAttribute('data-label') || '', xs: xs, ys: ys, role: (p.getAttribute('class') || '').replace('series ', '') });
    });
    if (!series.length) return;
    var vb = svg.viewBox && svg.viewBox.baseVal;
    var vbW = vb && vb.width ? vb.width : Number(svg.getAttribute('width')) || 480;
    var px = function (x) { return cx + (x - xmin) * sx; };
    var py = function (y) { return cy + ph - (y - ymin) * sy; };

    svg.setAttribute('tabindex', '0');
    var g = svgEl('g', { class: 'xhair', visibility: 'hidden', 'pointer-events': 'none' }, svg);
    var line = svgEl('line', { class: 'xh-line', y1: cy, y2: cy + ph }, g);
    var dots = series.map(function (s) { return svgEl('circle', { class: 'xh-dot', r: 3.5 }, g); });
    var box = svgEl('rect', { class: 'xh-box', rx: 2 }, g);
    var texts = [svgEl('text', { class: 'xh-text' }, g)].concat(series.map(function () { return svgEl('text', { class: 'xh-text' }, g); }));
    var idx = 0;

    function show(i) {
      var s0 = series[0];
      idx = Math.max(0, Math.min(s0.xs.length - 1, i));
      showAt(s0.xs[idx]);
    }
    function showAt(x) {
      var lx = px(x);
      g.setAttribute('visibility', 'visible');
      line.setAttribute('x1', lx); line.setAttribute('x2', lx);
      var lines = ['x ' + x.toFixed(3)];
      series.forEach(function (s, k) {
        var j = nearestIndex(s.xs, x);
        dots[k].setAttribute('cx', px(s.xs[j])); dots[k].setAttribute('cy', py(s.ys[j]));
        lines.push(s.label + ' ' + s.ys[j].toFixed(3));
      });
      var cw = 7.9, longest = 0;
      lines.forEach(function (t) { if (t.length > longest) longest = t.length; });
      var bw = longest * cw + 14, bh = lines.length * 17 + 8;
      var bx = lx + 10; if (bx + bw > vbW - 8) bx = lx - 10 - bw;
      if (bx < 2) bx = 2;
      var by = cy + 4;
      box.setAttribute('x', bx); box.setAttribute('y', by); box.setAttribute('width', bw); box.setAttribute('height', bh);
      lines.forEach(function (t, k) {
        texts[k].setAttribute('x', bx + 7); texts[k].setAttribute('y', by + 17 + k * 17);
        texts[k].textContent = t;
      });
    }
    function hide() { g.setAttribute('visibility', 'hidden'); }

    svg.addEventListener('pointermove', function (ev) {
      var r = svg.getBoundingClientRect();
      if (!r.width) return;
      var ux = (ev.clientX - r.left) * (vbW / r.width);
      var x = xmin + (ux - cx) / sx;
      var s0 = series[0];
      idx = nearestIndex(s0.xs, x);
      showAt(x);
    });
    svg.addEventListener('pointerleave', function () { if (document.activeElement !== svg) hide(); });
    svg.addEventListener('keydown', function (ev) {
      var k = ev.key;
      if (k === 'ArrowRight' || k === 'ArrowUp') show(idx + 1);
      else if (k === 'ArrowLeft' || k === 'ArrowDown') show(idx - 1);
      else if (k === 'Home') show(0);
      else if (k === 'End') show(series[0].xs.length - 1);
      else if (k === 'Escape') hide();
      else return;
      ev.preventDefault();
    });
    svg.addEventListener('focus', function () { show(idx); });
    svg.addEventListener('blur', hide);
  }

  function init() {
    setupHeader();
    setupScrollspy();
    setupStackMap();
    setupReveal();
  }

  return { nearestIndex: nearestIndex, progress: progress, init: init, attachChart: attachChart };
});
