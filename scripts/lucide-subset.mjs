// Panel sayfalarının simge dosyasını üretir: public/interface/shared/vendor/lucide-subset.js
// Tam lucide kütüphanesi 1700+ simge (61 KB sıkıştırılmış, ayrı sunucudan); panel bunların ~230'unu kullanıyor.
// Kullanım (simge adı eklenince tests/lucide-subset.test.js uyarır):
//   npm pack lucide@0.441.0 && tar xzf lucide-0.441.0.tgz   (geçici bir klasörde)
//   node scripts/lucide-subset.mjs <o klasör>/package
// Alt kümede olmayan bir ad sayfada çıkarsa dosya tam kütüphaneyi CDN'den bir kez indirir; simge yine görünür.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const OUT = path.join(ROOT, 'public/interface/shared/vendor/lucide-subset.js');
const VERSION = '0.441.0';

// lucide'in kendi ad dönüşümü ("arrow-left" → "ArrowLeft")
export const pascal = (s) => s.replace(/(\w)(\w*)(_|-|\s*)/g, (_, a, b) => a.toUpperCase() + b.toLowerCase());

function sources() {
  const out = [];
  const walk = (dir) => {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, f.name);
      if (f.isDirectory()) { if (f.name !== 'vendor') walk(p); }
      else if (/\.(js|mjs|astro|ts|jsx|html)$/.test(f.name) && !/i18n[\\/]locales|index-i18n/.test(p)) out.push(p);
    }
  };
  walk(path.join(ROOT, 'public'));
  walk(path.join(ROOT, 'src'));
  return out;
}

// data-lucide="ad" biçiminde açıkça yazılan adlar (hepsi alt kümede olmak ZORUNDA)
export function literalNames() {
  const names = new Map();
  for (const f of sources()) {
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/data-lucide=\\?["']([a-z0-9-]+)\\?["']/g)) names.set(m[1], path.relative(ROOT, f));
  }
  return names;
}

// Kodda tırnak içinde geçen her kelime: adı değişkenden gelen simgeler (icon: 'rocket') böyle yakalanır
function quotedWords() {
  const words = new Set();
  for (const f of sources()) {
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/["'`>:]([a-z0-9]+(?:-[a-z0-9]+)*)["'`<]/g)) words.add(m[1]);
  }
  return words;
}

// Tarayıcıda çalışan kısım. Çıktısı lucide'in createIcons'ı ile aynı; farkı: zaten çizilmiş simgeyi yeniden çizmez
// (asıl kütüphane her çağrıda sayfadaki TÜM simgeleri silip baştan oluşturuyordu).
function runtime(icons, fullUrl) {
  var NS = 'http://www.w3.org/2000/svg';
  var BASE = { xmlns: NS, width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  var fullState = 0;
  function pascal(s) { return s.replace(/(\w)(\w*)(_|-|\s*)/g, function (_, a, b) { return a.toUpperCase() + b.toLowerCase(); }); }
  function setAll(el, attrs) { for (var k in attrs) el.setAttribute(k, String(attrs[k])); }
  function classes(v) { return !v ? [] : Array.isArray(v) ? v : String(v).split(' '); }
  function loadFull(opts) {
    if (fullState) return;
    fullState = 1;
    var s = document.createElement('script');
    s.src = fullUrl;
    // Tam kütüphane window.lucide'i değiştirir; sonraki çağrılar da ondan gider
    s.onload = function () { try { window.lucide.createIcons(opts); } catch (e) { /* ignore */ } };
    s.onerror = function () { fullState = 0; };
    document.head.appendChild(s);
  }
  function createIcons(opts) {
    opts = opts || {};
    var nameAttr = opts.nameAttr || 'data-lucide', extra = opts.attrs || {}, missing = false;
    var list = document.querySelectorAll('[' + nameAttr + ']');
    for (var i = 0; i < list.length; i++) {
      var el = list[i], name = el.getAttribute(nameAttr);
      if (!name || el.__wwIcon === name) continue;
      var node = icons[pascal(name)];
      if (!node) { missing = true; continue; }
      var own = {}, j, a;
      for (j = 0; j < el.attributes.length; j++) { a = el.attributes[j]; own[a.name] = a.value; }
      var attrs = Object.assign({}, BASE, { 'data-lucide': name }, extra, own);
      attrs['class'] = ['lucide', 'lucide-' + name].concat(classes(own['class']), classes(extra['class']))
        .map(function (c) { return c.trim(); })
        .filter(function (c, n, all) { return c && all.indexOf(c) === n; }).join(' ');
      var svg = document.createElementNS(NS, 'svg');
      setAll(svg, attrs);
      for (j = 0; j < node.length; j++) {
        var child = document.createElementNS(NS, node[j][0]);
        setAll(child, node[j][1]);
        svg.appendChild(child);
      }
      svg.__wwIcon = name;
      if (el.parentNode) el.parentNode.replaceChild(svg, el);
    }
    if (missing) loadFull(opts);
  }
  window.lucide = { createIcons: createIcons, icons: icons };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const pkg = process.argv[2];
  if (!pkg) { console.error('kullanım: node scripts/lucide-subset.mjs <lucide paket klasörü>'); process.exit(1); }
  const { version } = JSON.parse(fs.readFileSync(path.join(pkg, 'package.json'), 'utf8'));
  if (version !== VERSION) { console.error(`lucide ${VERSION} bekleniyordu, gelen: ${version}`); process.exit(1); }
  const all = await import(pathToFileURL(path.resolve(pkg, 'dist/esm/lucide.js')).href);
  const picked = {};
  for (const n of [...new Set([...literalNames().keys(), ...quotedWords()])].sort()) {
    const node = all[pascal(n)];
    if (Array.isArray(node)) picked[pascal(n)] = node[2];
  }
  const missing = [...literalNames()].filter(([n]) => !picked[pascal(n)]);
  if (missing.length) { console.error('lucide\'de olmayan simge adı:', missing); process.exit(1); }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT,
    `/* @license lucide v${VERSION} - ISC (https://lucide.dev/license) — ${Object.keys(picked).length} simgelik alt küme. Elle düzenlemeyin: scripts/lucide-subset.mjs üretir. */\n` +
    `(${runtime.toString()})(${JSON.stringify(picked)}, 'https://cdn.jsdelivr.net/npm/lucide@${VERSION}/dist/umd/lucide.min.js');\n`);
  console.log(`${Object.keys(picked).length} simge yazıldı → ${path.relative(ROOT, OUT)} (${fs.statSync(OUT).size} bayt)`);
}
