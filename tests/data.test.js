const test = require('node:test'); const assert = require('node:assert');
const D = require('../js/data.js');
test('data is valid', () => assert.deepStrictEqual(D.validateData(D), []));
test('layer order', () => assert.deepStrictEqual(D.LAYERS.map(l => l.id), ['sense','estimate','plan','control','vehicle']));
test('only KPIT cases claim vehicle evidence', () =>
  assert.deepStrictEqual(D.CASES.filter(c => c.evidence === 'vehicle').map(c => c.id).sort(), ['parking-lateral','wss-imu-pose']));
test('confidential KPIT cases use simplified diagrams', () => {
  for (const id of ['parking-lateral','wss-imu-pose']) {
    const c = D.CASES.find(x => x.id === id);
    assert.strictEqual(c.figure.type, 'diagram'); assert.strictEqual(c.figure.label, 'simplified');
  }
});
test('validateData catches bad layer and evidence', () => {
  const errs = D.validateData({ LAYERS: D.LAYERS, PATENTS: [], CASES: [{ id: 'x', section: '9', layers: ['nope'], title: 't', evidence: 'car', figure: { type: 'image' }, links: [] }] });
  assert.ok(errs.some(e => /layer/.test(e))); assert.ok(errs.some(e => /evidence/.test(e)));
});
test('three patents, no detail fields', () => {
  assert.strictEqual(D.PATENTS.length, 3);
  for (const p of D.PATENTS) assert.deepStrictEqual(Object.keys(p).sort(), ['status','title','year']);
});
test('exactly three patent-flagged layer items', () => {
  const n = D.LAYERS.reduce((a, l) => a + l.items.filter(i => i.patent).length, 0);
  assert.strictEqual(n, 3);
});
test('csvChart cases have stats and series; agentic has null evidence', () => {
  for (const c of D.CASES.filter(x => x.figure.type === 'csvChart')) {
    assert.ok(c.figure.chart.series.length >= 2); assert.ok(c.stats && c.stats.length);
  }
  const a = D.CASES.find(x => x.id === 'agentic-validation');
  assert.strictEqual(a.evidence, null); assert.deepStrictEqual(a.layers, []);
});
test('validateData catches dangling caseId and csvChart without series', () => {
  const errs = D.validateData({ LAYERS: [{ id: 'sense', items: [{ text: 'a', caseId: 'zzz' }] }], PATENTS: [], CASES: [{ id: 'y', section: '1', layers: [], title: 't', evidence: null, figure: { type: 'csvChart' }, links: [] }] });
  assert.ok(errs.some(e => /caseId/.test(e))); assert.ok(errs.some(e => /series/.test(e)));
});
test('no forbidden strings in data', () => {
  const s = JSON.stringify(D);
  assert.ok(!/Falcon|8320680017/.test(s));
});
test('Mission Chandra is a text-only plate entry', () => {
  const p = D.PLATE.find(x => /Mission Chandra/.test(x.caption));
  assert.ok(p); assert.strictEqual(p.src, null);
});
