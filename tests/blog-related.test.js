// Blog "Diğer rehberler" eşlemesi (src/data/blog.ts → RELATED): her yazı 3 yazıya link verir ve başka TAM 3 yazıdan link alır.
// Amaç: hiçbir yazı iç linksiz kalmasın (Search Console "keşfedildi/tarandı – dizine eklenmedi" sebebi).
import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(path.join(root, 'src/data/blog.ts'), 'utf8');
const block = src.match(/export const RELATED[^=]*=\s*\{([\s\S]*?)\n\};/);
const posts = fs.readdirSync(path.join(root, 'src/content/blog')).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''));

test('RELATED is parsed from blog.ts', () => {
  assert.ok(block, 'RELATED map not found in src/data/blog.ts');
});

const map = {};
for (const m of (block ? block[1] : '').matchAll(/'([^']+)':\s*\[([^\]]*)\]/g)) {
  map[m[1]] = [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]);
}

test('every English post has exactly 3 related posts that exist', () => {
  for (const key of posts) {
    const rel = map[key];
    assert.ok(rel, `${key} missing from RELATED`);
    assert.strictEqual(rel.length, 3, `${key} should list 3 posts`);
    assert.strictEqual(new Set(rel).size, 3, `${key} lists a post twice`);
    for (const r of rel) {
      assert.notStrictEqual(r, key, `${key} links to itself`);
      assert.ok(posts.includes(r), `${key} → ${r}: no such post`);
    }
  }
  for (const key of Object.keys(map)) assert.ok(posts.includes(key), `RELATED has unknown post ${key}`);
});

test('every post receives exactly 3 links from other posts', () => {
  const inbound = Object.fromEntries(posts.map((k) => [k, 0]));
  for (const rel of Object.values(map)) for (const r of rel) inbound[r]++;
  for (const [k, n] of Object.entries(inbound)) assert.strictEqual(n, 3, `${k} receives ${n} links`);
});
