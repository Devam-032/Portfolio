const test = require('node:test'); const assert = require('node:assert');
const R = require('../js/render.js'); const D = require('../js/data.js'); const { loadFigure } = require('../js/main.js');
test('escapes text', () => assert.strictEqual(R.escapeHTML('<a&"\'>'), '&lt;a&amp;&quot;&#39;&gt;'));
test('evidence strip fills up to level', () => {
  assert.strictEqual((R.renderEvidence('hw').match(/class="ev-cell on"/g) || []).length, 2);
  assert.strictEqual(R.renderEvidence(null), '');
});
test('stack map: five layers, vehicle texture switch, patent tags', () => {
  const on = R.renderStackMap(D.LAYERS, { showFieldImage: true });
  assert.strictEqual((on.match(/data-layer=/g) || []).length, 5);
  assert.match(on, /field-texture/); assert.ok((on.match(/class="pat"/g) || []).length >= 3);
  assert.doesNotMatch(R.renderStackMap(D.LAYERS, { showFieldImage: false }), /field-texture/);
});
test('case article has anchor and layers', () => {
  const html = R.renderCase(D.CASES.find(c => c.id === 'stanley-lqr'));
  assert.match(html, /id="case-stanley-lqr"/); assert.match(html, /data-layers="control"/); assert.match(html, /0\.012/);
});
test('equation is inserted unescaped, other text escaped', () => {
  const html = R.renderCase(D.CASES.find(c => c.id === 'stanley-lqr'));
  assert.match(html, /<sub>y<\/sub>/);
  assert.match(R.renderPatents([{ title: '<b>', status: 's', year: null }]), /&lt;b&gt;/);
});
test('figure falls back to stats when fetch rejects', async () => {
  const c = D.CASES.find(x => x.id === 'stanley-lqr');
  const out = await loadFigure(c, () => Promise.reject(new Error('file://')));
  assert.match(out, /<table class="stats"/);
});
test('figure falls back on non-ok response', async () => {
  const c = D.CASES.find(x => x.id === 'stanley-lqr');
  assert.match(await loadFigure(c, () => Promise.resolve({ ok: false })), /<table class="stats"/);
});
test('figure renders chart from csv', async () => {
  const c = D.CASES.find(x => x.id === 'stanley-lqr');
  const csv = 's_m,cte_stanley_m,cte_lqr_m\n10,0.1,0.01\n11,-0.1,0.0\n';
  const out = await loadFigure(c, () => Promise.resolve({ ok: true, text: () => Promise.resolve(csv) }));
  assert.match(out, /<svg/);
});
test('ekf chart uses per-series x', async () => {
  const c = D.CASES.find(x => x.id === 'ekf-loc');
  const csv = 'gt_x,gt_y,odom_x,odom_y,ekf_x,ekf_y\n0,0,0,0,0,0\n1,1,1,2,1,1\n';
  const out = await loadFigure(c, () => Promise.resolve({ ok: true, text: () => Promise.resolve(csv) }));
  assert.strictEqual((out.match(/<path class="series/g) || []).length, 3);
});
test('plate, timeline, patents render', () => {
  assert.match(R.renderPlate(D.PLATE), /plate-item text-only/);
  assert.match(R.renderTimeline(D.TIMELINE), /<ol class="timeline"/);
  assert.match(R.renderPatents(D.PATENTS), /class="patent-status"/);
});
test('real diagrams are accessible; simplified cases are labelled', () => {
  const G = require('../js/diagrams.js');
  for (const f of ['controlLoopSVG','fusionSVG','agentsSVG']) { assert.match(G[f](), /^<svg class="diagram"/); assert.match(G[f](), /aria-label="[^"]+"/); }
});
test('stats keep published trailing zeros', () => {
  const html = R.renderStatsTable(D.CASES.find(c => c.id === 'ekf-loc').stats);
  assert.match(html, />0\.30</); assert.match(html, />0\.10</);
});
test('simplified cases carry the Simplified label', async () => {
  const c = D.CASES.find(x => x.id === 'parking-lateral');
  assert.match(await loadFigure(c), />Simplified</);
  assert.doesNotMatch(await loadFigure(D.CASES.find(x => x.id === 'agentic-validation')), /class="illustrative"/);
});

test('case has no RESULT label and 2.6 result is the end-to-end claim', () => {
  for (const c of D.CASES) assert.doesNotMatch(R.renderCase(c), /RESULT|<b>Result/);
  const c = D.CASES.find(x => x.section === '2.6');
  assert.strictEqual(c.result, 'Tested end to end: a new AV safety requirement goes in, and Behave runs the generated features and step definitions, passing.');
  assert.strictEqual(c.evidence, null); assert.ok(c.tags.includes('Tested end to end'));
  assert.doesNotMatch(R.renderCase(c), /§/);
});

test('chart.xMin drops rows before the window', async () => {
  const c = JSON.parse(JSON.stringify(D.CASES.find(c => c.id === 'stanley-lqr')));
  const rows = ['s_m,cte_stanley_m,cte_lqr_m']; for (let s = 0; s <= 20; s++) rows.push(s + ',0.1,' + (s < 10 ? 0.5 : 0.01));
  const out = await loadFigure(c, () => Promise.resolve({ ok: true, text: () => Promise.resolve(rows.join('\n')) }));
  const xs = [...out.matchAll(/class="tick" x="[^"]*" y="[^"]*" text-anchor="middle">([^<]*)</g)].map(m => Number(m[1]));
  assert.ok(xs.length >= 2 && Math.min(...xs) >= 10);
  assert.doesNotMatch(out, /,0\.5[;"]/);
});
