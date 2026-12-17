// Home page "Add trades from a screenshot": every platform listed one by one exists in the in-app guide, no name is listed
// twice, the number in the search texts is the real one, and the example read adds up.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { AI_PLATFORMS, AI_PLATFORM_COUNT, logoColor, logoSlug, SHOTS } from '../src/data/ai-add-platforms.ts';
import { loadTranslator } from '../scripts/localize.mjs';

const box = { window: {} };
vm.runInNewContext(fs.readFileSync('public/interface/quick-add/js/ai-platforms.js', 'utf8'), box);
const GUIDE = box.window.WwAiPlatforms;
const all = AI_PLATFORMS.flatMap((g) => [...g.ok, ...g.rest]);

describe('landing: platforms readable from a screenshot', () => {
  it('each name is in the in-app guide and listed once', () => {
    const missing = all.filter((n) => !GUIDE.some((g) => g.n.toLowerCase().includes(n.toLowerCase())));
    assert.deepEqual(missing, []);
    assert.equal(new Set(all).size, all.length);
  });
  it('each platform has its own logo file, and no file is left over', () => {
    const files = all.map((n) => logoSlug(n) + '.webp');
    assert.equal(new Set(files).size, files.length);
    const colors = JSON.parse(fs.readFileSync('src/data/ai-logo-colors.json', 'utf8'));
    for (const n of all) assert.equal(colors[logoSlug(n)], logoColor(n), 'colour of ' + n);
    assert.deepEqual(fs.readdirSync('public/images/platforms/ai').filter((f) => f.endsWith('.webp')).sort(), [...files].sort());
  });
  it('texts exist in three languages and carry the real count', () => {
    const src = fs.readFileSync('public/index-i18n.js', 'utf8');
    const keys = [...new Set([...fs.readFileSync('src/pages/index.astro', 'utf8').matchAll(/data-i18n(?:-html)?="(lp\.ai\.[\w]+|lp\.f\.[qa]9)"/g)].map((m) => m[1])), ...AI_PLATFORMS.map((g) => 'lp.ai.g_' + g.id), 'lp.ai.l_ok', 'lp.ai.l_rest'];
    for (const l of ['en', 'tr', 'de']) {
      const t = loadTranslator(src, l);
      for (const k of keys) assert.notEqual(t(k), k, l + ' ' + k);
      assert.ok(t('lp.ai.roof_h').includes(String(AI_PLATFORM_COUNT)), l);
    }
  });
  it('the example trades add up', () => {
    const num = (s) => Number(s.replace(/,/g, ''));
    for (const r of SHOTS.flatMap((x) => x.rows)) {
      const pnl = (num(r.exit) - num(r.entry)) * (r.side === 'Long' ? 1 : -1) * num(r.lot) * r.unit;
      assert.ok(Math.abs(pnl - num(r.pnl)) < 0.01, r.sym + ' ' + pnl);
    }
    for (const s of SHOTS) assert.ok(all.includes(s.name), s.name);
  });
});
