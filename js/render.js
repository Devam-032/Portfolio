(function (root, factory) {
  var api = factory(root.Site || {});
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Site = Object.assign(root.Site || {}, api);
})(typeof self !== 'undefined' ? self : this, function (Site) {
  function resolveTheme(stored, prefersDark) {
    if (stored === 'light' || stored === 'dark') return stored;
    return prefersDark ? 'dark' : 'light';
  }

  function escapeHTML(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  var esc = escapeHTML;

  var STRONG = { estimate: true, control: true };

  function renderStackMap(layers, opts) {
    var showField = !!(opts && opts.showFieldImage);
    var out = ['<div class="stack-map">'];
    (layers || []).forEach(function (l, n) {
      var cls = 'layer layer--' + esc(l.id) + (STRONG[l.id] ? ' strong' : '');
      out.push('<button type="button" class="' + cls + '" data-layer="' + esc(l.id) + '" style="--n:' + n + '">');
      if (l.id === 'vehicle' && showField) out.push('<span class="field-texture" aria-hidden="true"></span>');
      out.push('<span class="layer-num">' + esc(l.num) + '</span>');
      out.push('<span class="layer-name">' + esc(l.name) + '</span>');
      out.push('<span class="layer-title">' + esc(l.title) + '</span>');
      out.push('<span class="layer-items">');
      (l.items || []).forEach(function (it) {
        out.push('<span class="layer-item">' + esc(it.text) + (it.patent ? ' <span class="pat">patent</span>' : '') + '</span>');
      });
      out.push('</span></button>');
    });
    out.push('</div>');
    return out.join('');
  }

  var LEVELS = [['sim', 'simulation'], ['hw', 'hardware'], ['vehicle', 'vehicle']];
  function renderEvidence(level) {
    var idx = -1;
    LEVELS.forEach(function (l, i) { if (l[0] === level) idx = i; });
    if (idx < 0) return '';
    return '<div class="evidence" aria-label="Evidence level: ' + esc(LEVELS[idx][1]) + '">' +
      LEVELS.map(function (l, i) {
        return '<span class="ev-cell' + (i <= idx ? ' on' : '') + (i <= idx && l[0] === 'vehicle' ? ' vehicle' : '') + '">' + esc(l[1]) + '</span>';
      }).join('') + '</div>';
  }

  function renderStatsTable(stats) {
    if (!stats || !stats.length) return '';
    var rows = stats.map(function (s) {
      return '<tr><td>' + esc(s.label) + '</td><td>' + esc(s.before) + '</td><td>' + esc(s.after) + '</td><td>' + esc(s.unit) + '</td></tr>';
    }).join('');
    return '<table class="stats"><thead><tr><th>Metric</th><th>Before</th><th>After</th><th>Unit</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  function renderCase(c) {
    var o = [];
    o.push('<article class="case" id="case-' + esc(c.id) + '" data-layers="' + esc((c.layers || []).join(' ')) + '" tabindex="-1">');
    o.push('<h3 class="case-title"><span class="case-num mono">' + esc(c.section) + '</span>' + esc(c.title) + '</h3>');
    o.push('<div class="tags">' + (c.tags || []).map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</div>');
    o.push('<p class="case-summary">' + esc(c.summary) + '</p>');
    o.push('<p class="case-result">' + esc(c.result) + '</p>');
    if (c.equation) o.push('<div class="eq">' + c.equation + '</div>');
    o.push(renderEvidence(c.evidence));
    o.push('<figure class="fig" data-figure="' + esc(c.id) + '"></figure>');
    if (c.links && c.links.length) {
      o.push('<p class="case-links">' + c.links.map(function (l) {
        return '<a href="' + esc(l.href) + '" rel="noopener">' + esc(l.label) + '</a>';
      }).join('') + '</p>');
    }
    o.push('</article>');
    return o.join('');
  }

  function renderPatents(patents) {
    return (patents || []).map(function (p) {
      return '<div class="patent"><span class="patent-status">' + esc(p.status) + (p.year !== null && p.year !== undefined ? ' ' + esc(p.year) : '') +
        '</span><br>' + esc(p.title) + '</div>';
    }).join('');
  }

  function renderTimeline(items) {
    return '<ol class="timeline">' + (items || []).map(function (t) {
      return '<li class="tl-item"><span class="tl-when">' + esc(t.when) + '</span>' +
        '<span class="tl-role">' + esc(t.role) + '</span>' +
        '<span class="tl-org">' + esc(t.org) + (t.place ? ', ' + esc(t.place) : '') + '</span>' +
        '<ul class="tl-points">' + (t.points || []).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></li>';
    }).join('') + '</ol>';
  }

  function renderPlate(items) {
    return '<div class="plate">' + (items || []).map(function (p) {
      if (!p.src) return '<figure class="plate-item text-only"><figcaption>' + esc(p.caption) + '</figcaption></figure>';
      return '<figure class="plate-item"><img src="' + esc(p.src) + '" alt="' + esc(p.alt) + '" loading="lazy">' +
        '<figcaption>' + esc(p.caption) + '</figcaption></figure>';
    }).join('') + '</div>';
  }

  return {
    resolveTheme: resolveTheme, escapeHTML: escapeHTML, renderStackMap: renderStackMap, renderEvidence: renderEvidence,
    renderStatsTable: renderStatsTable, renderCase: renderCase, renderPatents: renderPatents,
    renderTimeline: renderTimeline, renderPlate: renderPlate
  };
});
