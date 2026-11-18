(function (root, factory) {
  var api = factory(root.Site || {});
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Site = Object.assign(root.Site || {}, api);
})(typeof self !== 'undefined' ? self : this, function (Site) {
  var W = 640, H = 200;
  // Each diagram gets a unique marker id so several inline SVGs on one page do not collide.
  var uid = 0;
  function open(label, id) {
    return '<svg class="diagram" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + label + '" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><marker id="' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="dg-head" d="M0 0L10 5L0 10z" fill="currentColor" style="color:var(--muted)"/></marker></defs>';
  }
  function box(x, y, w, h, text) {
    return '<rect class="dg-box" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>' +
      '<text class="dg-text" x="' + (x + w / 2) + '" y="' + (y + h / 2 + 4) + '" text-anchor="middle">' + text + '</text>';
  }
  function arrow(id, x1, y1, x2, y2) {
    return '<path class="dg-arrow" d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" marker-end="url(#' + id + ')"/>';
  }
  function note(text) { return '<text class="dg-note" x="12" y="' + (H - 10) + '">' + text + '</text>'; }
  function nid() { uid += 1; return 'dg-head-' + uid; }

  function controlLoopSVG() {
    var id = nid();
    var s = open('Illustrative control loop: reference, controller, vehicle, sensors', id);
    s += box(20, 70, 110, 44, 'Reference') + box(190, 70, 110, 44, 'Controller') +
      box(360, 70, 110, 44, 'Vehicle') + box(500, 70, 120, 44, 'Sensors');
    s += arrow(id, 130, 92, 190, 92) + arrow(id, 300, 92, 360, 92) + arrow(id, 470, 92, 500, 92);
    s += '<path class="dg-arrow" d="M560 114 L560 160 L75 160 L75 118" marker-end="url(#' + id + ')"/>';
    s += '<text class="dg-note" x="300" y="152" text-anchor="middle">feedback</text>';
    return s + note('Illustrative') + '</svg>';
  }

  function fusionSVG() {
    var id = nid();
    var s = open('Illustrative fusion: WSS and IMU, predict, update, pose', id);
    s += box(20, 40, 100, 40, 'WSS') + box(20, 110, 100, 40, 'IMU') +
      box(190, 75, 110, 44, 'Predict') + box(360, 75, 110, 44, 'Update') + box(520, 75, 100, 44, 'Pose');
    s += arrow(id, 120, 60, 190, 90) + arrow(id, 120, 130, 190, 106) + arrow(id, 300, 97, 360, 97) + arrow(id, 470, 97, 520, 97);
    return s + note('Illustrative') + '</svg>';
  }

  function agentsSVG() {
    var id = nid();
    var s = open('Illustrative layout of five agents', id);
    var x = 12;
    for (var i = 1; i <= 5; i++) {
      s += box(x, 70, 98, 44, 'Agent ' + i);
      if (i < 5) s += arrow(id, x + 98, 92, x + 126, 92);
      x += 126;
    }
    return s + note('Illustrative') + '</svg>';
  }

  return { controlLoopSVG: controlLoopSVG, fusionSVG: fusionSVG, agentsSVG: agentsSVG };
});
