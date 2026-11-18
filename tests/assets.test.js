const test = require('node:test'); const assert = require('node:assert');
const fs = require('node:fs'); const path = require('node:path'); const D = require('../js/data.js');
const root = path.join(__dirname, '..'); const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const refs = new Set([...html.matchAll(/assets\/[\w.\-]+/g)].map(m => m[0]).filter(r => !r.endsWith('.csv')));
for (const c of D.CASES) for (const k of ['src', 'poster']) if (c.figure[k] && !c.figure[k].endsWith('.csv')) refs.add(c.figure[k]);
for (const p of D.PLATE) if (p.src) refs.add(p.src);
test('every referenced asset exists and is <= 4 MB', () => {
  for (const r of refs) { const f = path.join(root, r); assert.ok(fs.existsSync(f), r); assert.ok(fs.statSync(f).size <= 4 * 1024 * 1024, r); }
});
test('non-video weight under 2 MB', () => {
  const total = [...refs].filter(r => !/\.(mp4|pdf)$/.test(r)).reduce((n, r) => n + fs.statSync(path.join(root, r)).size, 0);
  assert.ok(total < 2 * 1024 * 1024, `${total}`);
});
