(function (root, factory) {
  var api = factory(root.Site || {});
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Site = Object.assign(root.Site || {}, api);
})(typeof self !== 'undefined' ? self : this, function (Site) {
  // Narrow viewBox so text set at 14 user units renders at about 14 px in the ~500 px figure column.
  var W = 480, H = 160;
  // Each diagram gets a unique marker id so several inline SVGs on one page do not collide.
  var uid = 0;
  function open(label, id) {
    return '<svg class="diagram" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + label + '" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><marker id="' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="dg-head" d="M0 0L10 5L0 10z" fill="currentColor" style="color:var(--muted)"/></marker></defs>';
  }
  function box(x, y, w, h, text) {
    return '<rect class="dg-box" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>' +
      '<text class="dg-text" x="' + (x + w / 2) + '" y="' + (y + h / 2 + 5) + '" text-anchor="middle">' + text + '</text>';
  }
  function arrow(id, x1, y1, x2, y2) {
    return '<path class="dg-arrow" d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" marker-end="url(#' + id + ')"/>';
  }
  function note(text) { return '<text class="dg-note" x="12" y="' + (H - 10) + '">' + text + '</text>'; }
  function nid() { uid += 1; return 'dg-head-' + uid; }

  function controlLoopSVG() {
    var id = nid();
    var s = open('Illustrative control loop: reference, controller, vehicle, sensors', id);
    s += box(8, 56, 92, 46, 'Reference') + box(132, 56, 92, 46, 'Controller') +
      box(256, 56, 92, 46, 'Vehicle') + box(380, 56, 92, 46, 'Sensors');
    s += arrow(id, 100, 79, 132, 79) + arrow(id, 224, 79, 256, 79) + arrow(id, 348, 79, 380, 79);
    s += '<path class="dg-arrow" d="M426 102 L426 138 L54 138 L54 106" marker-end="url(#' + id + ')"/>';
    s += '<text class="dg-note" x="240" y="130" text-anchor="middle">feedback</text>';
    return s + '</svg>';
  }

  function fusionSVG() {
    var id = nid();
    var s = open('Illustrative fusion: WSS and IMU, predict, update, pose', id);
    s += box(8, 26, 80, 42, 'WSS') + box(8, 112, 80, 42, 'IMU') +
      box(130, 68, 96, 44, 'Predict') + box(262, 68, 92, 44, 'Update') + box(392, 68, 80, 44, 'Pose');
    s += arrow(id, 88, 47, 130, 82) + arrow(id, 88, 133, 130, 98) + arrow(id, 226, 90, 262, 90) + arrow(id, 354, 90, 392, 90);
    return s + '</svg>';
  }

  function agentsSVG() {
    var id = nid();
    var s = open('Illustrative layout of five agents', id);
    var x = 4;
    for (var i = 1; i <= 5; i++) {
      s += box(x, 60, 72, 46, 'Agent ' + i);
      if (i < 5) s += arrow(id, x + 72, 83, x + 100, 83);
      x += 100;
    }
    return s + '</svg>';
  }

  return { controlLoopSVG: controlLoopSVG, fusionSVG: fusionSVG, agentsSVG: agentsSVG };
});
