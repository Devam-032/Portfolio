const test = require('node:test'); const assert = require('node:assert');
const { computeStats, renderLineChart } = require('../js/charts.js');
test('stats', () => {
  const s = computeStats([3, -4, null]);
  assert.strictEqual(s.n, 2); assert.strictEqual(s.maxAbs, 4);
  assert.ok(Math.abs(s.rms - Math.sqrt(12.5)) < 1e-9);
});
test('stats of empty input are zero', () => {
  assert.deepStrictEqual(computeStats([]), { rms: 0, maxAbs: 0, mean: 0, n: 0 });
});
test('one path per series, labelled', () => {
  const svg = renderLineChart({ x: [0, 1, 2], series: [
    { label: 'Stanley', values: [0.1, -0.1, 0.05], role: 'secondary' },
    { label: 'LQR', values: [0.01, 0, -0.01], role: 'primary' }], title: 'Cross-track error' });
  assert.strictEqual((svg.match(/<path class="series/g) || []).length, 2);
  assert.match(svg, /aria-label="Cross-track error"/); assert.match(svg, /Stanley/); assert.match(svg, /LQR/);
});
test('skips NaN points', () => {
  const svg = renderLineChart({ x: [0, 1, 2, 3], series: [{ label: 'a', values: [1, null, 2, 3], role: 'primary' }], title: 't' });
  assert.strictEqual((svg.match(/ M/g) || []).length + (svg.match(/d="M/g) || []).length, 2);
  assert.doesNotMatch(svg, /NaN/);
});
test('empty data gives empty string', () => {
  assert.strictEqual(renderLineChart({ x: [0], series: [{ label: 'a', values: [null], role: 'primary' }], title: 't' }), '');
});
test('per-series x, escaping, only series use path', () => {
  const svg = renderLineChart({ series: [
    { label: 'A & B', values: [0, 1, 2], x: [0, 1, 2], role: 'reference' },
    { label: 'ekf', values: [0, 1, 0], x: [0, 2, 4], role: 'primary' }], title: 'a "q" <b>', equalAspect: true });
  assert.strictEqual((svg.match(/<path/g) || []).length, 2);
  assert.match(svg, /A &amp; B/); assert.match(svg, /aria-label="a &quot;q&quot; &lt;b&gt;"/);
  assert.doesNotMatch(svg, /NaN/);
});

const { niceTicks } = require('../js/charts.js');

test('niceTicks spans a wide range with round steps', () => {
  const t = niceTicks(0.25, 313.8, 5);
  assert.ok(t.step === 50 || t.step === 100);
  assert.strictEqual(t.min, 0);
  assert.ok(t.max === 350 || t.max === 400);
  assert.ok(t.ticks.every(Number.isInteger));
  assert.strictEqual(t.decimals, 0);
});

test('niceTicks handles a small signed range', () => {
  const t = niceTicks(-0.03, 0.51, 5);
  assert.strictEqual(t.step, 0.1);
  assert.strictEqual(t.min, -0.1);
  assert.strictEqual(t.max, 0.6);
  assert.deepStrictEqual(t.ticks, [-0.1, 0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6]);
  assert.strictEqual(t.decimals, 1);
});

test('niceTicks tolerates a degenerate range', () => {
  const t = niceTicks(0, 0, 5);
  assert.ok(t.ticks.length >= 2);
});

test('renderLineChart ticks are round and equalAspect shares one step', () => {
  const svg = renderLineChart({ series: [
    { label: 'a', values: [0.03, 1.9, 0.5], x: [0.2, 7.7, 3], role: 'primary' }], title: 't', equalAspect: true });
  const labels = [...svg.matchAll(/class="tick"[^>]*>([^<]*)</g)].map(m => Number(m[1]));
  assert.ok(labels.every(v => Number.isFinite(v)));
  assert.ok(labels.includes(0));
});

test('non-equalAspect chart keeps x domain at the data extent', () => {
  const svg = renderLineChart({ x: [10, 150, 314], series: [{ label: 'a', values: [0, 1, 0.5], role: 'primary' }], title: 't' });
  const dx = svg.match(/data-x="([^"]*)"/)[1].split(',').map(Number);
  assert.strictEqual(dx[0], 10);
  const labels = [...svg.matchAll(/class="tick" x="[^"]*" y="[^"]*" text-anchor="middle">([^<]*)</g)].map(m => Number(m[1]));
  assert.deepStrictEqual(labels, [50, 100, 150, 200, 250, 300]);
});
