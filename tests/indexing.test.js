// Search Console "dizine ekleme" sorunlarının geri gelmemesi için (2026-12-16 raporu).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('robots.txt does not block pages that carry noindex (a blocked page hides its noindex)', () => {
  const blocked = [...read('public/robots.txt').matchAll(/^Disallow:\s*(\S+)/gm)].map((m) => m[1]);
  assert.deepEqual(blocked, ['/api/']);
});

test('settings panel fragments are kept out of the index with a header', () => {
  assert.match(read('public/_headers'), /^\/settings\/panels\/\*\n\s+X-Robots-Tag: noindex$/m);
});

test('Cloudflare e-mail obfuscation is off for the whole body (it links every page to a 404)', () => {
  const html = read('src/layouts/Layout.astro');
  const open = html.indexOf('<!--email_off-->'), close = html.indexOf('<!--/email_off-->');
  assert.ok(open > html.indexOf('<body') && open < html.indexOf('<slot />'), 'opens right after <body>');
  assert.ok(close > html.indexOf('<slot />') && close < html.indexOf('</body>'), 'closes before </body>');
});

test('every calculator is linked from at least 2 other calculators (besides the hub)', () => {
  const dir = 'src/pages/tools/';
  const files = fs.readdirSync(new URL('../' + dir, import.meta.url)).filter((f) => f.endsWith('-calculator.astro') || f === 'prop-firm-pass-probability.astro');
  for (const f of files) {
    const href = `href="/tools/${f.replace('.astro', '')}"`;
    const from = files.filter((g) => g !== f && read(dir + g).includes(href));
    assert.ok(from.length >= 2, `${f} is linked only from: ${from.join(', ') || 'none'}`);
  }
});
