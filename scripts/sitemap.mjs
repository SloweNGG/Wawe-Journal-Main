// ============================================================
// OTOMATİK SITEMAP — her derlemede dist'teki sayfalardan üretilir
// ============================================================
// Elle sitemap tutulmaz (public/sitemap.xml YOK). Derleme bitince dist'teki her .html okunur:
//   - <meta name="robots" content="...noindex..."> olan sayfa ALINMAZ (uygulama sayfaları, giriş, 404)
//   - <link rel="canonical"> yoksa ya da başka bir adresi gösteriyorsa ALINMAZ (kopya sayfa)
//   - Adres = canonical (Cloudflare /x.html'i /x'e yönlendirdiği için temiz adres)
//   - <link rel="alternate" hreflang="..."> varsa sitemap'e xhtml:link olarak eklenir (/tr/, /de/ sayfaları için)
//   - lastmod = sayfanın İÇERİĞİNİN son değiştiği gün. Cloudflare Pages git geçmişi olmadan derlediği için tarih
//     git'ten değil scripts/page-dates.json'dan gelir: her adres için <main> metninin (+ title, description) özeti
//     ve tarihi. Özet aynıysa kayıtlı tarih kullanılır; değiştiyse derleme günü yazılır.
//     Yerel derleme (CI/CF_PAGES dışı) dosyayı kendisi günceller → derledikten sonra page-dates.json'u da commit et.
//     Ortak parçalar (navbar, footer) <main> dışında olduğu için footer'daki bir link bütün tarihleri değiştirmez.
//     Kayıtta olmayan yeni bir adreste, git geçmişi varsa kaynak dosyanın son commit tarihi ilk tarih olarak alınır.
// Yeni bir dizine eklenebilir sayfa eklendiğinde (canonical'ı olan, noindex olmayan) sitemap'e kendiliğinden girer.
// ============================================================

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'));
  return m ? (m[1] ?? m[2]) : null;
};

/** Bir sayfanın HTML'inden sitemap bilgisi: dizine eklenemezse null. */
export function pageEntry(html, selfUrl) {
  const head = html.slice(0, html.search(/<\/head>/i) + 1 || html.length);
  const tags = head.match(/<(meta|link)\b[^>]*>/gi) || [];
  let canonical = null;
  const alternates = [];
  for (const tag of tags) {
    const isMeta = /^<meta/i.test(tag);
    if (isMeta && /^(robots|googlebot)$/i.test(attr(tag, 'name') || '') && /noindex/i.test(attr(tag, 'content') || '')) return null;
    if (!isMeta) {
      const rel = (attr(tag, 'rel') || '').toLowerCase().split(/\s+/);
      if (rel.includes('canonical')) canonical = attr(tag, 'href');
      else if (rel.includes('alternate') && attr(tag, 'hreflang') && attr(tag, 'href')) {
        alternates.push({ hreflang: attr(tag, 'hreflang'), href: attr(tag, 'href') });
      }
    }
  }
  if (!canonical) return null;
  // Kendini göstermeyen canonical: bu sayfa başka bir adresin kopyası, sitemap'e o adres girer
  if (selfUrl && canonical.replace(/\/$/, '') !== selfUrl.replace(/\/$/, '')) return null;
  return { loc: canonical, alternates };
}

/** Sayfanın içerik özeti: <main> metni + title + description (script/style ve etiket öznitelikleri hariç). */
export function contentHash(html) {
  const pick = (re) => (html.match(re) || [, ''])[1];
  const title = pick(/<title>([^<]*)<\/title>/i);
  const desc = pick(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const main = pick(/<main\b[^>]*>([\s\S]*?)<\/main>/i) || pick(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const text = main
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return crypto.createHash('sha1').update(title + '\n' + desc + '\n' + text).digest('hex').slice(0, 16);
}

/**
 * Tarih kaydı: prev = { loc: { h, d } }. Döner: { dates: { loc: d }, next: yeni kayıt, changed: [loc] }.
 * seed(loc) kayıtta olmayan adres için ilk tarihi verebilir (yoksa today).
 */
export function resolveDates(pages, prev, today, seed = () => null) {
  const dates = {}, next = {}, changed = [];
  for (const { loc, h } of pages) {
    const old = prev[loc];
    let d;
    if (old && old.h === h) d = old.d;
    else { d = (!old && seed(loc)) || today; changed.push(loc); }
    dates[loc] = d;
    next[loc] = { h, d };
  }
  return { dates, next, changed };
}

const xmlEscape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** entries: [{ loc, lastmod?, alternates: [{hreflang, href}] }] → sitemap XML */
export function renderSitemap(entries) {
  const hasAlt = entries.some((e) => e.alternates.length);
  const out = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${hasAlt ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : ''}>`,
  ];
  for (const e of entries) {
    out.push('  <url>', `    <loc>${xmlEscape(e.loc)}</loc>`);
    if (e.lastmod) out.push(`    <lastmod>${e.lastmod}</lastmod>`);
    for (const a of e.alternates) {
      out.push(`    <xhtml:link rel="alternate" hreflang="${xmlEscape(a.hreflang)}" href="${xmlEscape(a.href)}"/>`);
    }
    out.push('  </url>');
  }
  out.push('</urlset>', '');
  return out.join('\n');
}

function gitDates() {
  try {
    if (execFileSync('git', ['rev-parse', '--is-shallow-repository'], { encoding: 'utf8' }).trim() !== 'false') return null;
    return (file) => {
      try {
        const d = execFileSync('git', ['log', '-1', '--format=%cs', '--', file], { encoding: 'utf8' }).trim();
        return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null;
      } catch {
        return null;
      }
    };
  } catch {
    return null;
  }
}

function walk(dir, list = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, list);
    else if (e.name.endsWith('.html')) list.push(full);
  }
  return list;
}

export function sitemapIntegration() {
  let site = 'https://wawejournal.com';
  let pagesDir = path.resolve('src/pages');
  return {
    name: 'ww-sitemap',
    hooks: {
      'astro:config:done': ({ config }) => {
        if (config.site) site = config.site.replace(/\/$/, '');
        pagesDir = fileURLToPath(new URL('pages/', config.srcDir));
      },
      'astro:build:done': async ({ dir }) => {
        const distDir = typeof dir === 'string' ? dir : fileURLToPath(dir);
        const dateOf = gitDates();
        const entries = [];
        const hashes = [];
        const srcOf = {};
        for (const file of walk(distDir)) {
          const rel = path.relative(distDir, file).split(path.sep).join('/');
          // format: 'file' → about.html = /about, index.html = /, tr/index.html = /tr/
          const cleanPath = '/' + rel.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
          const entry = pageEntry(fs.readFileSync(file, 'utf8'), site + cleanPath);
          if (!entry) continue;
          const html = fs.readFileSync(file, 'utf8');
          hashes.push({ loc: entry.loc, h: contentHash(html) });
          const base = rel.replace(/\.html$/, '');
          srcOf[entry.loc] = ['.astro', '.md', '.mdx', '.html'].map((ext) => path.join(pagesDir, base + ext)).find((f) => fs.existsSync(f)) || null;
          entries.push(entry);
        }
        // lastmod: içerik özetine göre (scripts/page-dates.json)
        const datesFile = path.resolve('scripts/page-dates.json');
        let prev = {};
        try { prev = JSON.parse(fs.readFileSync(datesFile, 'utf8')); } catch { prev = {}; }
        const today = new Date().toISOString().slice(0, 10);
        const { dates, next, changed } = resolveDates(hashes, prev, today, (loc) => (dateOf && srcOf[loc] ? dateOf(srcOf[loc]) : null));
        for (const e of entries) e.lastmod = dates[e.loc];
        const ci = process.env.CF_PAGES === '1' || !!process.env.CI;
        if (!ci) {
          const sorted = Object.fromEntries(Object.keys(next).sort().map((k) => [k, next[k]]));
          fs.writeFileSync(datesFile, JSON.stringify(sorted, null, 1) + '\n');
        } else if (changed.length) {
          console.warn(`⚠️  [ww-sitemap] page-dates.json güncel değil (${changed.length} adres): yerelde derleyip commit edin.`);
        }
        if (!entries.length) throw new Error('[ww-sitemap] Dizine eklenebilir sayfa bulunamadı; boş sitemap yayınlanmaz.');
        // Ana sayfa önce, sonra alfabetik (deterministik çıktı)
        entries.sort((a, b) => (a.loc === site + '/' ? -1 : b.loc === site + '/' ? 1 : a.loc.localeCompare(b.loc)));
        fs.writeFileSync(path.join(distDir, 'sitemap.xml'), renderSitemap(entries));
        console.log(`🗺️  [ww-sitemap] ${entries.length} sayfa, içeriği değişen: ${changed.length ? changed.map((l) => l.replace(site, '') || '/').join(' ') : 'yok'}`);
      },
    },
  };
}
