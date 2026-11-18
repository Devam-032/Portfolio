const test = require('node:test'); const assert = require('node:assert');
const fs = require('node:fs'); const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const { resolveTheme } = require('../js/render.js');
test('headline and sections', () => {
  assert.match(html, /Control and estimation, validated beyond simulation\./);
  for (const s of ['Stack','Selected work','Track record','Contact','Résumé']) assert.ok(new RegExp('<a href="[^"]+">' + s + '</a>').test(html), s);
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

test('section h2 titles, anchors, script order', () => {
  for (const t of ['Selected work', 'Track record', 'Contact']) {
    assert.ok(new RegExp('<h2[^>]*>(<span[^>]*>\[0-9]</span>)?' + t + '</h2>').test(html), t);
  }
  for (const id of ['stack', 'cases-section', 'track', 'contact']) {
    assert.ok(html.includes('href="#' + id + '"'), 'nav ' + id);
    assert.ok(html.includes('id="' + id + '"'), 'target ' + id);
  }
  assert.ok(html.indexOf('js/interact.js') > 0 && html.indexOf('js/interact.js') < html.indexOf('js/main.js'));
});

test('no middle dots, nav has no section signs, no removed motion hooks', () => {
  assert.ok(!html.includes('·'));
  const nav = html.match(/<nav[\s\S]*?<\/nav>/)[0];
  assert.ok(!nav.includes('§'));
  assert.ok(!/sec-kicker|class="lbl|reveal/.test(html));
  assert.match(html, /id="stack" class="fig hero-fig"/);
});
