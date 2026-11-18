const test = require('node:test'); const assert = require('node:assert');
const fs = require('node:fs'); const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const { resolveTheme } = require('../js/render.js');
test('headline and sections', () => {
  assert.match(html, /Control and estimation, validated beyond simulation\./);
  for (const s of ['§1 Stack','§2 Case studies','§3 Track record','§4 Contact']) assert.ok(html.includes(s), s);
  for (const id of ['stack-map','cases','patents','timeline','plate','theme-toggle','copy-email']) assert.match(html, new RegExp(`id="${id}"`));
});
test('index has noscript fallback', () => assert.match(html, /<noscript>[\s\S]*Devam-Shah-Resume\.pdf[\s\S]*<\/noscript>/));
test('no confidential strings', () => { for (const s of ['Falcon','8320680017','support.js']) assert.ok(!html.includes(s), s); });
test('resolveTheme', () => {
  assert.strictEqual(resolveTheme('dark', false), 'dark');
  assert.strictEqual(resolveTheme(null, true), 'dark');
  assert.strictEqual(resolveTheme(undefined, false), 'light');
});
test('resolveTheme ignores invalid stored value', () => assert.strictEqual(resolveTheme('purple', false), 'light'));
