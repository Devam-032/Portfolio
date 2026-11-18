(function (root, factory) {
  var api = factory(root.Site || {});
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Site = Object.assign(root.Site || {}, api);
})(typeof self !== 'undefined' ? self : this, function (Site) {
  var S = Site;
  if (typeof module === 'object' && module.exports && typeof require === 'function') {
    S = Object.assign({}, require('./csv.js'), require('./charts.js'), require('./data.js'), require('./diagrams.js'), require('./render.js'), require('./interact.js'));
  }
  var esc = S.escapeHTML;

  function caption(c) {
    var n = S.CASES.indexOf(c) + 1;
    var f = c.figure || {};
    return '<figcaption><b>Fig. ' + n + '</b> ' + esc(f.caption) +
      (f.label ? ' <span class="illustrative">' + (f.label === 'simplified' ? 'Simplified' : 'Illustrative') + '</span>' : '') + '</figcaption>';
  }

  function filterRows(rows, col, xMin) {
    if (!col || typeof xMin !== 'number') return rows;
    return rows.filter(function (r) { return !(typeof r[col] === 'number' && r[col] < xMin); });
  }

  function buildChart(c, parsed) {
    var ch = c.figure.chart, rows = filterRows(parsed.rows, ch.xCol, ch.xMin);
    var perSeries = ch.series.some(function (s) { return s.xCol; });
    var series = ch.series.map(function (s) {
      var o = { label: s.label, role: s.role, values: rows.map(function (r) { return r[s.col]; }) };
      if (s.xCol) o.x = rows.map(function (r) { return r[s.xCol]; });
      return o;
    });
    var opts = { series: series, xLabel: ch.xLabel, yLabel: ch.yLabel, title: c.figure.caption };
    if (perSeries) opts.equalAspect = ch.equalAspect;
    else opts.x = rows.map(function (r) { return r[ch.xCol]; });
    var hasData = series.some(function (s) { return s.values.some(function (v) { return v !== null; }); });
    if (!rows.length || !hasData) throw new Error('empty chart');
    return S.renderLineChart(opts);
  }

  function loadFigure(c, fetchFn) {
    var f = c.figure || {};
    var fallback = function () { return S.renderStatsTable(c.stats) + caption(c); };
    try {
      if (f.type === 'diagram') {
        var fn = { controlLoop: 'controlLoopSVG', fusion: 'fusionSVG', agents: 'agentsSVG' }[f.diagram];
        return Promise.resolve('<div class="dg-scroll" tabindex="0" role="region" aria-label="Diagram, scroll sideways">' + S[fn]() + '</div><p class="dg-hint">Swipe sideways to see the full diagram</p>' + caption(c));
      }
      if (f.type === 'image') {
        return Promise.resolve('<img src="' + esc(f.src) + '" alt="' + esc(f.caption) + '" loading="lazy">' + caption(c));
      }
      if (f.type === 'video') {
        return Promise.resolve('<video class="fig-video" muted loop playsinline preload="none" poster="' + esc(f.poster) +
          '"><source src="' + esc(f.src) + '" type="video/mp4"></video>' + caption(c));
      }
      if (f.type === 'csvChart') {
        var doFetch = fetchFn || (typeof fetch === 'function' ? fetch : null);
        if (!doFetch) return Promise.resolve(fallback());
        return Promise.resolve().then(function () { return doFetch(f.src); }).then(function (res) {
          if (!res || !res.ok) throw new Error('fetch failed');
          return res.text();
        }).then(function (text) {
          return buildChart(c, S.parseCSV(text)) + caption(c);
        }).catch(function () { return fallback(); });
      }
    } catch (e) { /* fall through to fallback */ }
    return Promise.resolve(fallback());
  }

  function init() {
    var $ = function (id) { return document.getElementById(id); };
    var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

    var map = $('stack-map');
    if (map) map.insertAdjacentHTML('afterbegin', S.renderStackMap(S.LAYERS, { showFieldImage: S.SHOW_FIELD_IMAGE }));
    if ($('cases')) $('cases').innerHTML = S.CASES.map(S.renderCase).join('');
    if ($('patents')) $('patents').innerHTML = S.renderPatents(S.PATENTS);
    if ($('timeline')) $('timeline').innerHTML = S.renderTimeline(S.TIMELINE);
    if ($('plate')) $('plate').innerHTML = S.renderPlate(S.PLATE);

    if (S.init) S.init();

    function setupVideo(v) {
      if (reduce || typeof IntersectionObserver === 'undefined') { v.setAttribute('controls', ''); return; }
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
        });
      }, { threshold: 0.25 }).observe(v);
    }

    function goHash() {
      var h = location.hash;
      if (!h || h.length < 2) return;
      var el = null;
      try { el = document.getElementById(decodeURIComponent(h.slice(1))); } catch (e) { return; }
      if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
    goHash();

    var loads = S.CASES.map(function (c) {
      var fig = document.querySelector('[data-figure="' + c.id + '"]');
      if (!fig) return Promise.resolve();
      return loadFigure(c).then(function (html) {
        fig.innerHTML = html;
        var v = fig.querySelector('video');
        if (v) setupVideo(v);
        if (S.attachChart) S.attachChart(fig.querySelector('svg.chart'));
      });
    });
    Promise.all(loads).then(goHash, goHash);

    document.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('button.layer');
      if (!b) return;
      var id = b.getAttribute('data-layer');
      var target = null;
      document.querySelectorAll('article.case').forEach(function (a) {
        if (!target && (a.getAttribute('data-layers') || '').split(' ').indexOf(id) >= 0) target = a;
      });
      if (!target) return;
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      target.classList.add('is-target');
      try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
      setTimeout(function () { target.classList.remove('is-target'); }, 1600);
    });

    var tt = $('theme-toggle');
    if (tt) {
      var html = document.documentElement;
      var sync = function () { tt.setAttribute('aria-pressed', html.getAttribute('data-theme') === 'dark' ? 'true' : 'false'); };
      sync();
      tt.addEventListener('click', function () {
        var next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) {}
        sync();
      });
    }

    var cb = $('copy-email'), et = $('email-text');
    if (cb && et) {
      cb.addEventListener('click', function () {
        var done = function () {
          var old = cb.textContent; cb.textContent = 'Copied';
          setTimeout(function () { cb.textContent = old; }, 1500);
        };
        var select = function () {
          var r = document.createRange(); r.selectNodeContents(et);
          var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(et.textContent.trim()).then(done, select);
        } else select();
      });
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', init);
  }
  return { loadFigure: loadFigure, filterRows: filterRows };
});
