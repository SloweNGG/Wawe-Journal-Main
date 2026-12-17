// Panel simgeleri: sayfalarda adı açıkça yazılan her simge küçük dosyada var mı, dosya çalışıyor mu
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { OUT, literalNames, pascal } from '../scripts/lucide-subset.mjs';

function load(document) {
  const ctx = { window: {}, document };
  vm.runInNewContext(fs.readFileSync(OUT, 'utf8'), ctx);
  return ctx.window.lucide;
}

describe('lucide-subset', () => {
  it('contains every icon written out in the pages (else run scripts/lucide-subset.mjs)', () => {
    const { icons } = load({});
    const names = literalNames();
    assert.ok(names.size > 100, 'names found: ' + names.size);
    const missing = [...names].filter(([n]) => !icons[pascal(n)]).map(([n, f]) => n + ' (' + f + ')');
    assert.deepEqual(missing, []);
  });

  it('loads the full library once when an unknown icon appears', () => {
    const added = [];
    const el = { getAttribute: () => 'no-such-icon', attributes: [] };
    const lucide = load({
      querySelectorAll: () => [el],
      createElement: () => ({}),
      head: { appendChild: (s) => added.push(s.src) }
    });
    lucide.createIcons();
    lucide.createIcons();
    assert.deepEqual(added, ['https://cdn.jsdelivr.net/npm/lucide@0.441.0/dist/umd/lucide.min.js']);
  });

  it('no page loads lucide or supabase-js from another server any more', () => {
    const bad = [];
    const walk = (d) => {
      for (const f of fs.readdirSync(d, { withFileTypes: true })) {
        const p = d + '/' + f.name;
        if (f.isDirectory()) walk(p);
        else if (/\.(astro|js|html)$/.test(f.name) && !/vendor\//.test(p) &&
          /(jsdelivr|unpkg)[^"'\s]*(lucide|supabase-js)/.test(fs.readFileSync(p, 'utf8'))) bad.push(p);
      }
    };
    walk('src'); walk('public');
    assert.deepEqual(bad, []);
  });
});
