(function (root, factory) {
  var api = factory(root.Site || {});
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Site = Object.assign(root.Site || {}, api);
})(typeof self !== 'undefined' ? self : this, function (Site) {
  function resolveTheme(stored, prefersDark) {
    if (stored === 'light' || stored === 'dark') return stored;
    return prefersDark ? 'dark' : 'light';
  }
  return { resolveTheme: resolveTheme };
});
