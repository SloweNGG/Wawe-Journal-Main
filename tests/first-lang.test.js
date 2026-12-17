// scripts/first-lang.mjs: uygulama sayfasının ilk karesi dil dosyası inmeden doğru dilde görünür
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { firstTexts, firstLangScript } from '../scripts/first-lang.mjs';

const HTML = '<h1 class="t" data-i18n="a.h">Analiz</h1><b data-i18n="a.same">Dashboard</b><p data-i18n="a.p" data-i18n-params="{}">x {n}</p><i data-i18n="a.amp">K &amp; Z</i><u data-i18n="a.none">Yok</u>';
const DICTS = {
  en: { 'a.h': 'Analytics', 'a.same': 'Dashboard', 'a.p': 'y {n}', 'a.amp': 'P & L </script>' },
  de: { 'a.h': 'Analyse', 'a.same': 'Übersicht', 'a.amp': 'K & Z' }
};

test('ilk HTML metinleri okunur, parametreli olanlar i18n.js\'e bırakılır', () => {
  assert.deepStrictEqual(firstTexts(HTML), { 'a.h': 'Analiz', 'a.same': 'Dashboard', 'a.amp': 'K & Z', 'a.none': 'Yok' });
});

test('script yalnızca değişen metinleri taşır ve seçili dile göre yazar', () => {
  const code = firstLangScript(firstTexts(HTML), DICTS);
  assert.ok(!code.includes('</script'));
  assert.ok(!code.includes('"a.same":"Dashboard"'));
  const run = (lang) => {
    const els = ['a.h', 'a.same', 'a.p', 'a.amp', 'a.none'].map((k) => ({ k, textContent: 'ilk', getAttribute: () => k, hasAttribute: () => k === 'a.p' }));
    vm.runInNewContext(code, { document: { documentElement: { getAttribute: () => lang }, querySelectorAll: () => els } });
    return Object.fromEntries(els.map((e) => [e.k, e.textContent]));
  };
  assert.deepStrictEqual(run('en'), { 'a.h': 'Analytics', 'a.same': 'ilk', 'a.p': 'ilk', 'a.amp': 'P & L </script>', 'a.none': 'ilk' });
  assert.strictEqual(run('de')['a.same'], 'Übersicht');
  assert.strictEqual(run('tr')['a.h'], 'ilk');
});

test('yer Layout\'ta, adım asset-version\'dan önce', () => {
  const layout = fs.readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8');
  assert.ok(layout.indexOf('data-first-lang') > layout.indexOf('<slot />'));
  const cfg = fs.readFileSync(new URL('../astro.config.mjs', import.meta.url), 'utf8');
  assert.ok(cfg.indexOf('    firstLangIntegration(),') > cfg.indexOf('    i18nFallbackFill(),'));
  assert.ok(cfg.indexOf('    firstLangIntegration(),') < cfg.indexOf('    assetVersionIntegration('));
});
