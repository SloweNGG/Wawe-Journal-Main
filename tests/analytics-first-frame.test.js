// Analitik'in ilk karesi (src/pages/analytics.astro) ile analytics.js headerHtml() aynı etiketleri aynı sırayla taşımalı,
// yoksa betikler inince düzen kayar.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p) => fs.readFileSync(p, 'utf8');

test('static first frame carries the same labels as the script layout', () => {
  const page = read('src/pages/analytics.astro');
  const js = read('public/interface/analytics/js/analytics.js');
  const pairs = (s) => [...s.matchAll(/\[?'((?:dashboard|analytics_dash)\.[a-z_.]+)', '((?:[^'\\]|\\.)+)'/g)].map((m) => m[1] + '=' + m[2]);
  const fn = js.slice(js.indexOf('function headerHtml()'), js.indexOf('// Hafta/ay/yıl filtresinde'));
  const stats = fn.slice(fn.indexOf('id="pro-stats-grid"'));
  const filters = fn.slice(fn.indexOf('var filters'), fn.indexOf('.map('));
  assert.deepEqual(pairs(page.slice(0, page.indexOf('---', 5))), [...pairs(filters), ...pairs(stats)]);
  assert.ok(page.includes('>Performans Analizi</h1>') && page.includes('class="pro-main is-loading"'));
});

test('language preload asks for exactly the files i18n.js imports', () => {
  const urls = (s) => [...new Set(s.match(/\/i18n\/locales\/[a-z]{2}\.js\?v=__WW_BUILD_ID__/g))].sort();
  assert.deepEqual(urls(read('src/pages/analytics.astro')), urls(read('public/i18n.js')));
});
