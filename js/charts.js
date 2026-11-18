(function (root, factory) {
  var api = factory(root.Site || {});
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Site = Object.assign(root.Site || {}, api);
})(typeof self !== 'undefined' ? self : this, function (Site) {
  function isNum(v) { return typeof v === 'number' && Number.isFinite(v); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function r1(n) { return Math.round(n * 10) / 10; }
  function fmt(v) {
    if (v === 0) return '0';
    var a = Math.abs(v);
    var s = a >= 100 ? v.toFixed(0) : a >= 1 ? v.toFixed(1) : a >= 0.01 ? v.toFixed(2) : v.toPrecision(2);
    return String(Number(s));
  }

  function decimalsFor(step) {
    for (var d = 0; d < 10; d++) { if (Math.abs(Math.round(step * Math.pow(10, d)) - step * Math.pow(10, d)) < 1e-9) return d; }
    return 10;
  }
  function ticksForStep(min, max, step) {
    var lo = Math.floor(min / step + 1e-9), hi = Math.ceil(max / step - 1e-9);
    if (hi === lo) hi = lo + 1;
    var d = decimalsFor(step), ticks = [];
    for (var k = lo; k <= hi; k++) ticks.push(Number((k * step).toFixed(d)));
    return { ticks: ticks, min: ticks[0], max: ticks[ticks.length - 1], step: step, decimals: d };
  }
  function niceStep(range, count) {
    var raw = range / Math.max(1, count - 1);
    if (!(raw > 0) || !Number.isFinite(raw)) return 1;
    var p = Math.pow(10, Math.floor(Math.log10(raw))), best = null, bd = Infinity;
    [1, 2, 2.5, 5, 10].forEach(function (m) {
      var dist = Math.abs(Math.log(m * p / raw));
      if (dist < bd) { bd = dist; best = m * p; }
    });
    return best;
  }
  // Standard nice-number ticks (steps 1, 2, 2.5, 5 x 10^k); the domain grows to the nice bounds.
  function niceTicks(min, max, count) {
    count = count || 5;
    if (!(max > min)) { var c = isNum(min) ? min : 0; min = c - 0.5; max = c + 0.5; }
    return ticksForStep(min, max, niceStep(max - min, count));
  }
  function fmtTick(v, d) { return v === 0 ? '0' : v.toFixed(d); }

  function computeStats(values) {
    var v = (values || []).filter(isNum);
    if (!v.length) return { rms: 0, maxAbs: 0, mean: 0, n: 0 };
    var sum = 0, sq = 0, maxAbs = 0;
    v.forEach(function (x) { sum += x; sq += x * x; if (Math.abs(x) > maxAbs) maxAbs = Math.abs(x); });
    return { rms: Math.sqrt(sq / v.length), maxAbs: maxAbs, mean: sum / v.length, n: v.length };
  }

  function renderLineChart(opts) {
    var width = opts.width || 480, height = opts.height || 290;
    var series = (opts.series || []).map(function (s) {
      var xs = s.x || opts.x || [];
      var pts = [];
      for (var i = 0; i < s.values.length; i++) {
        pts.push(isNum(xs[i]) && isNum(s.values[i]) ? { x: xs[i], y: s.values[i] } : null);
      }
      return { label: s.label, role: s.role, pts: pts };
    });
    var xmin = Infinity, xmax = -Infinity, ymin = Infinity, ymax = -Infinity, any = false;
    series.forEach(function (s) {
      s.pts.forEach(function (p) {
        if (!p) return;
        any = true;
        if (p.x < xmin) xmin = p.x; if (p.x > xmax) xmax = p.x;
        if (p.y < ymin) ymin = p.y; if (p.y > ymax) ymax = p.y;
      });
    });
    if (!any) return '';
    if (xmax === xmin) { xmin -= 0.5; xmax += 0.5; }
    if (ymax === ymin) { ymin -= 0.5; ymax += 0.5; }
    var xt = niceTicks(xmin, xmax, 5), yt = niceTicks(ymin, ymax, 5);
    if (opts.equalAspect) {
      var st = Math.max(xt.step, yt.step);
      xt = ticksForStep(xmin, xmax, st); yt = ticksForStep(ymin, ymax, st);
    }
    if (opts.equalAspect) { xmin = xt.min; xmax = xt.max; }
    else {
      // x domain stays at the data extent; nice ticks sit inside it.
      xt = niceTicks(xmin, xmax, 7);
      xt = { ticks: xt.ticks.filter(function (t) { return t >= xmin - 1e-9 && t <= xmax + 1e-9; }), decimals: xt.decimals };
    }
    ymin = yt.min; ymax = yt.max;

    var L = 74, R = 14, T = 40, B = 52;
    var pw = width - L - R, ph = height - T - B;
    var cx = L, cy = T, sx = pw / (xmax - xmin), sy = ph / (ymax - ymin);
    if (opts.equalAspect) {
      var k = Math.min(sx, sy);
      var usedW = k * (xmax - xmin), usedH = k * (ymax - ymin);
      cx = L + (pw - usedW) / 2; cy = T + (ph - usedH) / 2;
      sx = sy = k; pw = usedW; ph = usedH;
    }
    function px(x) { return r1(cx + (x - xmin) * sx); }
    function py(y) { return r1(cy + ph - (y - ymin) * sy); }

    var out = [];
    out.push('<svg xmlns="http://www.w3.org/2000/svg" class="chart" viewBox="0 0 ' + width + ' ' + height +
      '" width="' + width + '" height="' + height + '" role="img" aria-label="' + esc(opts.title || '') + '"' +
      ' data-x="' + [xmin, cx, sx].join(',') + '" data-y="' + [ymin, cy, ph, sy].join(',') + '">');
    if (opts.title) out.push('<title>' + esc(opts.title) + '</title>');

    yt.ticks.forEach(function (yv) {
      var yy = py(yv);
      out.push('<line class="grid" x1="' + r1(cx) + '" y1="' + yy + '" x2="' + r1(cx + pw) + '" y2="' + yy + '"/>');
      out.push('<text class="tick" x="' + r1(cx - 6) + '" y="' + r1(yy + 4) + '" text-anchor="end">' + esc(fmtTick(yv, yt.decimals)) + '</text>');
    });
    xt.ticks.forEach(function (xv) {
      var xx = px(xv);
      out.push('<line class="tick-mark" x1="' + xx + '" y1="' + r1(cy + ph) + '" x2="' + xx + '" y2="' + r1(cy + ph + 4) + '"/>');
      out.push('<text class="tick" x="' + xx + '" y="' + r1(cy + ph + 19) + '" text-anchor="middle">' + esc(fmtTick(xv, xt.decimals)) + '</text>');
    });
    if (ymin < 0 && ymax > 0) {
      out.push('<line class="zero" x1="' + r1(cx) + '" y1="' + py(0) + '" x2="' + r1(cx + pw) + '" y2="' + py(0) + '"/>');
    }
    out.push('<line class="axis" x1="' + r1(cx) + '" y1="' + r1(cy) + '" x2="' + r1(cx) + '" y2="' + r1(cy + ph) + '"/>');
    out.push('<line class="axis" x1="' + r1(cx) + '" y1="' + r1(cy + ph) + '" x2="' + r1(cx + pw) + '" y2="' + r1(cy + ph) + '"/>');

    series.forEach(function (s) {
      var d = '', pen = false;
      s.pts.forEach(function (p) {
        if (!p) { pen = false; return; }
        d += (pen ? ' L ' : (d ? ' M ' : 'M ')) + px(p.x) + ' ' + py(p.y);
        pen = true;
      });
      // data-pts carries the raw values so js/interact.js can drive the crosshair readout.
      var raw = s.pts.filter(Boolean).map(function (p) { return p.x + ',' + p.y; }).join(';');
      if (d) out.push('<path class="series series--' + esc(s.role) + '" data-label="' + esc(s.label) + '" data-pts="' + raw + '" d="' + d + '" fill="none"/>');
    });

    if (opts.xLabel) out.push('<text class="axis-label" x="' + r1(L + (width - L - R) / 2) + '" y="' + (height - 6) + '" text-anchor="middle">' + esc(opts.xLabel) + '</text>');
    if (opts.yLabel) {
      var ly = r1(T + (height - T - B) / 2);
      out.push('<text class="axis-label" transform="translate(12 ' + ly + ') rotate(-90)" text-anchor="middle">' + esc(opts.yLabel) + '</text>');
    }

    // legend
    var lx = L;
    series.forEach(function (s) {
      out.push('<rect class="swatch swatch--' + esc(s.role) + '" x="' + lx + '" y="12" width="14" height="4"/>');
      out.push('<text class="legend" x="' + (lx + 20) + '" y="18">' + esc(s.label) + '</text>');
      lx += 20 + String(s.label).length * 8.4 + 18;
    });

    out.push('</svg>');
    return out.join('');
  }

  return { niceTicks: niceTicks, computeStats: computeStats, renderLineChart: renderLineChart };
});
