(function (root, factory) {
  var api = factory(root.Site || {});
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Site = Object.assign(root.Site || {}, api);
})(typeof self !== 'undefined' ? self : this, function (Site) {
  // Minimal CSV parser: no quoted-field support (none of the CSVs use quotes).
  function parseCSV(text) {
    var lines = String(text).split(/\r?\n/).filter(function (l) { return l.trim() !== ''; });
    if (!lines.length) return { columns: [], rows: [] };
    var columns = lines[0].split(',').map(function (c) { return c.trim(); });
    var rows = lines.slice(1).map(function (line) {
      var cells = line.split(',');
      var row = {};
      columns.forEach(function (name, i) {
        var raw = (cells[i] === undefined ? '' : cells[i]).trim();
        var n = raw === '' ? NaN : Number(raw);
        row[name] = Number.isFinite(n) ? n : null;
      });
      return row;
    });
    return { columns: columns, rows: rows };
  }
  return { parseCSV: parseCSV };
});
