const test = require('node:test'); const assert = require('node:assert');
const { parseCSV } = require('../js/csv.js');
test('parses numbers and header', () => {
  const r = parseCSV('s_m,cte_lqr_m\r\n0.25,0.01\n0.75, -0.02\n');
  assert.deepStrictEqual(r.columns, ['s_m', 'cte_lqr_m']);
  assert.deepStrictEqual(r.rows, [{ s_m: 0.25, cte_lqr_m: 0.01 }, { s_m: 0.75, cte_lqr_m: -0.02 }]);
});
test('blank and text cells become null', () => {
  assert.deepStrictEqual(parseCSV('a,b\n1,\nx,2').rows, [{ a: 1, b: null }, { a: null, b: 2 }]);
});
test('header only gives no rows', () => assert.deepStrictEqual(parseCSV('a,b\n').rows, []));
