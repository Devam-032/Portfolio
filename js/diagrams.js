(function (root, factory) {
  var api = factory(root.Site || {});
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Site = Object.assign(root.Site || {}, api);
})(typeof self !== 'undefined' ? self : this, function (Site) {
  // Narrow viewBox so text set at 14 user units renders at about 14 px in the ~500 px figure column.
  var W = 480, H = 160;
  // Each diagram gets a unique marker id so several inline SVGs on one page do not collide.
  var uid = 0;
  function open(label, id, h, w) {
    return '<svg class="diagram" viewBox="0 0 ' + (w || W) + ' ' + (h || H) + '" role="img" aria-label="' + label + '" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><marker id="' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="dg-head" d="M0 0L10 5L0 10z" fill="currentColor" style="color:var(--muted)"/></marker></defs>';
  }
  function box(x, y, w, h, text) {
    return '<rect class="dg-box" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>' +
      '<text class="dg-text" x="' + (x + w / 2) + '" y="' + (y + h / 2 + 5) + '" text-anchor="middle">' + text + '</text>';
  }
  function boxLines(x, y, w, h, lines) {
    var r = '<rect class="dg-box" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>';
    var y0 = y + h / 2 - (lines.length - 1) * 9 + 5;
    for (var i = 0; i < lines.length; i++) {
      r += '<text class="dg-text" x="' + (x + w / 2) + '" y="' + (y0 + i * 18) + '" text-anchor="middle">' + lines[i] + '</text>';
    }
    return r;
  }
  function arrow(id, x1, y1, x2, y2) {
    return '<path class="dg-arrow" d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" marker-end="url(#' + id + ')"/>';
  }
  function line(id, d, dashed) {
    return '<path class="dg-arrow" d="' + d + '"' + (dashed ? ' stroke-dasharray="4 4"' : '') + (id ? ' marker-end="url(#' + id + ')"' : '') + '/>';
  }
  function sub(t) { return '<tspan baseline-shift="sub" font-size="12">' + t + '</tspan>'; }
  function tx(cls, x, y, text, anchor) {
    return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + text + '</text>';
  }
  function nid() { uid += 1; return 'dg-head-' + uid; }

  function controlLoopSVG() {
    var id = nid();
    var s = open('Simplified lateral control structure: reference path feeds a two-point heading error and a lateral deviation, which combine in one steering controller driving the vehicle, with pose fed back to both errors', id, 290, 560);
    // Two-point heading sketch above the heading-error box.
    s += '<path class="dg-arrow" d="M110 98 C150 98 168 70 232 36" stroke-width="1"/>';
    s += '<circle cx="124" cy="98" r="3" class="dg-dot"/>';
    s += line(id, 'M124 98 L168 98');
    s += tx('dg-note', 174, 102, 'heading');
    s += '<circle cx="176" cy="68" r="3.5" class="dg-dot"/><circle cx="218" cy="44" r="3.5" class="dg-dot"/>';
    s += tx('dg-note', 164, 62, 'P1', 'end') + tx('dg-note', 212, 36, 'P2', 'end');
    s += '<path class="dg-arrow" d="M176 68 L236 68" stroke-dasharray="3 3"/>';
    s += '<path class="dg-arrow" d="M176 68 L230 37" style="stroke:var(--ink)"/>';
    s += '<path class="dg-arrow" d="M204 68 A28 28 0 0 0 200.3 54"/>';
    s += tx('dg-note', 242, 74, 'ψ' + sub('e'));
    // Main row.
    s += boxLines(6, 142, 74, 56, ['Reference', 'path']);
    s += boxLines(116, 118, 116, 52, ['Two-point', 'heading error']);
    s += boxLines(116, 184, 116, 52, ['Lateral', 'deviation']);
    s += boxLines(258, 138, 94, 64, ['Σ /', 'combined', 'controller']);
    s += boxLines(378, 142, 80, 56, ['Steering', 'angle']);
    s += boxLines(482, 142, 72, 56, ['Vehicle']);
    s += line(id, 'M80 170 L116 146') + line(id, 'M80 170 L116 210');
    s += line(id, 'M232 144 L258 160') + line(id, 'M232 210 L258 180');
    s += line(id, 'M352 170 L378 170') + line(id, 'M458 170 L482 170');
    // Pose feedback to both error boxes.
    s += line(id, 'M518 198 L518 266 L174 266 L174 236');
    s += line(id, 'M174 266 L96 266 L96 128 L116 128');
    s += tx('dg-note', 346, 258, 'pose (x, y, ψ)', 'middle');
    return s + '</svg>';
  }

  function fusionSVG() {
    var id = nid();
    var s = open('Simplified state estimation structure: IMU yaw rate and acceleration drive the predict step, wheel-speed sensors drive the correct step, output is pose x, y, yaw and speed, fed back as state', id, 210);
    s += boxLines(6, 70, 110, 50, ['IMU', '(ω' + sub('z') + ', a' + sub('x') + ')']);
    s += boxLines(146, 70, 84, 50, ['Predict']);
    s += boxLines(262, 70, 84, 50, ['Correct']);
    s += boxLines(374, 70, 100, 50, ['Pose', '(x, y, ψ, v)']);
    s += boxLines(249, 154, 110, 46, ['Wheel-speed', 'sensors']);
    s += arrow(id, 116, 95, 146, 95) + arrow(id, 230, 95, 262, 95) + arrow(id, 346, 95, 374, 95);
    s += arrow(id, 304, 154, 304, 120);
    s += tx('dg-note', 131, 60, 'prediction', 'middle');
    s += tx('dg-note', 314, 142, 'correction');
    s += line(id, 'M424 70 L424 30 L188 30 L188 68');
    s += tx('dg-note', 306, 22, 'state', 'middle');
    return s + '</svg>';
  }

  function agentsSVG() {
    var id = nid();
    var s = open('Five-agent pipeline: an AV requirement passes through coverage checker, safety analyst, feature generator, step generator and fixer to produce feature files and step definitions for behave, with a ChromaDB standards store feeding the first two agents and a repair loop from fixer to step generator', id, 296);
    s += '<rect class="dg-box" x="8" y="8" width="464" height="52"/>';
    s += tx('dg-text', 240, 30, 'ChromaDB · standards RAG', 'middle');
    s += tx('dg-text', 240, 50, '(ISO 34502 · ISO 34503 · PAS 1883 · SOTIF)', 'middle');
    s += line(id, 'M180 60 L180 98', true) + line(id, 'M304 60 L304 98', true);
    s += boxLines(7, 98, 98, 56, ['AV', 'requirement']);
    s += boxLines(131, 98, 98, 56, ['1 Coverage', 'checker']);
    s += boxLines(255, 98, 98, 56, ['2 Safety', 'analyst']);
    s += boxLines(379, 98, 98, 56, ['3 Feature', 'generator']);
    s += arrow(id, 105, 126, 131, 126) + arrow(id, 229, 126, 255, 126) + arrow(id, 353, 126, 379, 126);
    s += boxLines(379, 200, 98, 56, ['4 Step', 'generator']);
    s += boxLines(255, 200, 98, 56, ['5 Fixer']);
    s += boxLines(7, 200, 198, 56, ['.feature + steps → behave']);
    s += arrow(id, 428, 154, 428, 200) + arrow(id, 379, 228, 353, 228) + arrow(id, 255, 228, 205, 228);
    s += line(id, 'M304 256 L304 276 L428 276 L428 260', true);
    s += tx('dg-note', 366, 292, 'repair', 'middle');
    return s + '</svg>';
  }

  return { controlLoopSVG: controlLoopSVG, fusionSVG: fusionSVG, agentsSVG: agentsSVG };
});
