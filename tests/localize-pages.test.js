// /tr/ and /de/ copies of the marketing pages (scripts/localize.mjs): the five pages added on 2026-12-01 are registered,
// their visible text is keyed, every key exists in the three languages, and the localized copy gets lang, meta and hreflang.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PAGES, LANGS, loadTranslator, translateMarkup, urlFor } from '../scripts/localize.mjs';

const NEW = ['/pricing', '/prop-firm-tracker', '/backtesting', '/ai-trading-coach', '/affiliate'];
const SRC = fs.readFileSync('public/index-i18n.js', 'utf8');
const T = { en: loadTranslator(SRC, 'en'), tr: loadTranslator(SRC, 'tr'), de: loadTranslator(SRC, 'de') };

describe('localize: marketing pages', () => {
  it('the five pages are in PAGES', () => {
    for (const p of NEW) assert.ok(PAGES.some((pg) => pg.path === p && pg.file === p.slice(1) + '.html'), p);
  });
  it('each page source is keyed and every literal key exists in en / tr / de', () => {
    for (const p of NEW) {
      const src = fs.readFileSync(`src/pages${p}.astro`, 'utf8');
      const keys = [...src.matchAll(/data-i18n(?:-html)?="([a-z][\w.-]+)"/g)].map((m) => m[1]);
      assert.ok(keys.length >= 20, `${p}: only ${keys.length} keyed texts`);
      for (const k of keys) for (const l of ['en', 'tr', 'de']) assert.notEqual(T[l](k), k, `${p}: ${k} missing in ${l}`);
    }
  });
  it('page keys are translated (TR / DE differ from EN for most of them)', () => {
    for (const ns of ['pricing', 'prop', 'btl', 'coach', 'aff']) {
      const en = T.en('pg.' + ns), tr = T.tr('pg.' + ns), de = T.de('pg.' + ns);
      const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? flat(v, p + k + '.') : [[p + k, v]]));
      const e = flat(en), t = new Map(flat(tr)), d = new Map(flat(de));
      assert.deepEqual([...t.keys()].sort(), e.map((x) => x[0]).sort(), ns + ' tr keys');
      assert.deepEqual([...d.keys()].sort(), e.map((x) => x[0]).sort(), ns + ' de keys');
      const same = e.filter(([k, v]) => t.get(k) === v).length;
      assert.ok(same / e.length < 0.2, `${ns}: ${same}/${e.length} TR values equal EN`);
    }
  });
  it('translateMarkup swaps text and keeps inline HTML for data-i18n-html', () => {
    const html = '<h1 data-i18n="pg.pricing.h1">x</h1><p data-i18n-html="pg.pricing.terms">y</p>';
    const out = translateMarkup(html, T.tr, T.en).html;
    assert.ok(out.includes(T.tr('pg.pricing.h1')));
    assert.ok(out.includes('href="/terms"') || out.includes("href='/terms'"));
  });
  it('localized URLs', () => {
    assert.deepEqual(LANGS, ['tr', 'de']);
    assert.equal(urlFor('tr', '/pricing'), 'https://wawejournal.com/tr/pricing');
    assert.equal(urlFor('en', '/affiliate'), 'https://wawejournal.com/affiliate');
  });
  // After `npm run build` the copies exist with lang, localized title and hreflang (skipped without a build)
  it('built copies carry lang, title, canonical and hreflang', (t) => {
    if (!fs.existsSync('dist/tr/pricing.html')) return t.skip('no dist build');
    for (const p of NEW) {
      for (const l of LANGS) {
        const f = `dist/${l}${p}.html`;
        assert.ok(fs.existsSync(f), f);
        const h = fs.readFileSync(f, 'utf8');
        assert.match(h, new RegExp(`<html[^>]* lang="${l}"[^>]*data-locale-page="${l}"`), f + ' lang');
        assert.ok(h.includes(`<link rel="canonical" href="${urlFor(l, p)}"`), f + ' canonical');
        for (const x of ['en', 'tr', 'de', 'x-default']) assert.ok(h.includes(`hreflang="${x}"`), f + ' hreflang ' + x);
        const title = (s) => (s.match(/<title>([^<]*)<\/title>/) || [])[1];
        assert.ok(title(h) && title(h) !== title(fs.readFileSync(`dist${p}.html`, 'utf8')), f + ' title is localized');
      }
      assert.ok(fs.readFileSync(`dist${p}.html`, 'utf8').includes(`hreflang="tr" href="${urlFor('tr', p)}"`), p + ' EN hreflang');
    }
  });
});
