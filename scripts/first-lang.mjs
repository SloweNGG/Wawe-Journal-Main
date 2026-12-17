// ============================================================
// İLK KARE DİLİ (derleme adımı)
// ============================================================
// Uygulama sayfalarının sunucudan gelen HTML'i Türkçe; çeviri public/i18n.js dil dosyasını (~100 KB) indirince yapılıyor.
// Yavaş telefonda İngilizce/Almanca kullanan üye ilk açılışta ~2 sn Türkçe metin görüyordu. Bu adım Layout.astro'daki
// boş <script data-first-lang> öğesine yalnızca O SAYFANIN ilk HTML'inde geçen metinlerin İngilizcesini ve Almancasını
// yazar; script içerik okunur okunmaz çalışır, i18n.js sonra aynı metinleri yeniden uygular (davranışı değişmez).
//
// Sıra (astro.config.mjs): minify → i18n eksik anahtar doldurma → BU ADIM → asset-version.
// ============================================================

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadLocaleDict } from './i18n-fill.mjs';

const LANGS = ['en', 'de'];
const SLOT = /(<script\b[^>]*\bdata-first-lang\b[^>]*>)[\s\S]*?(<\/script>)/;
const unescape = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

/** Script'ten önceki [data-i18n] öğelerinin { anahtar: ilk HTML'deki metin } eşlemi (parametreli metinler i18n.js'e kalır) */
export function firstTexts(html) {
  const out = {};
  for (const m of html.matchAll(/<[a-zA-Z][^>]*?\sdata-i18n="([^"]+)"[^>]*>([^<]*)/g)) {
    if (!/\sdata-i18n-params=/.test(m[0])) out[m[1]] = unescape(m[2]).trim();
  }
  return out;
}

export function firstLangScript(texts, dicts) {
  const data = {};
  for (const lang of LANGS) {
    data[lang] = {};
    for (const [key, shown] of Object.entries(texts)) {
      const v = dicts[lang][key];
      if (typeof v === 'string' && v && v !== shown) data[lang][key] = v;
    }
  }
  return '(function(){var d=' + JSON.stringify(data).replace(/</g, '\\u003c') +
    '[document.documentElement.getAttribute("data-lang")];if(d)document.querySelectorAll("[data-i18n]").forEach(function(e){' +
    'var v=d[e.getAttribute("data-i18n")];if(v&&!e.hasAttribute("data-i18n-params"))e.textContent=v})})()';
}

export async function fillFirstLang(distDir, log = console.log) {
  const dicts = {};
  for (const lang of LANGS) dicts[lang] = await loadLocaleDict(path.join(distDir, 'i18n/locales', lang + '.js'));
  const done = [];
  for (const name of fs.readdirSync(distDir)) {
    if (!name.endsWith('.html')) continue;
    const file = path.join(distDir, name), html = fs.readFileSync(file, 'utf8'), slot = SLOT.exec(html);
    if (!slot) continue;
    const body = firstLangScript(firstTexts(html.slice(0, slot.index)), dicts);
    fs.writeFileSync(file, html.slice(0, slot.index) + slot[1] + body + slot[2] + html.slice(slot.index + slot[0].length));
    done.push(name.replace('.html', ''));
  }
  log(`🌍 [ilk kare dili] ${done.length} sayfa: ${done.join(', ')}`);
  return done;
}

export function firstLangIntegration() {
  return {
    name: 'ww-first-lang',
    hooks: {
      'astro:build:done': async ({ dir }) => { await fillFirstLang(typeof dir === 'string' ? dir : fileURLToPath(dir)); },
    },
  };
}
