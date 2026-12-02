// ============================================================
// LCP İZİ (mobil, gerçek yavaş 4G + 4x CPU) — scripts/perf/lcp-trace.mjs
// ============================================================
// Lighthouse'un "LCP öğesi" denetimi (TraceElements → RootCauses) bu Chrome'da hata veriyor. Bu araç aynı sahte oturumla
// sayfayı CDP ağ / CPU kısıtlamasıyla açar ve PerformanceObserver ile:
//   - her LCP adayını (zaman, boyut, DOM yolu, metin) ve FCP'yi,
//   - kaynakları (script, css, font, fetch: başlama, bitiş, boyut; LCP'den sonra bitenler işaretli),
//   - uzun görevleri ve görünürlük değişimlerini (iskeletin gizlenmesi vb., MutationObserver)
// yazar. Canlıya istek gitmez (live-guard sayacı 0 olmalı).
//   PERF_DIR=../perf-tools node scripts/perf/lcp-trace.mjs --pages backtest,strategies --runs 2
// --backtest: sahte arka uçta bir backtest hesabı olsun (liste dolu); --resume: hatırlanan hesap (replay açılır);
// --verbose: her çalıştırmada kaynak dökümü (varsayılan: yalnızca ilkinde).
// ============================================================
import path from 'node:path';
import { createRequire } from 'node:module';
import { mockSession, watchWorkers, MOCK_CHROME_ARGS } from './mock-session.mjs';
import { watchLive, closeBrowser } from './live-guard.mjs';
import { chromePath } from './chrome-path.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
const base = String(opt('base', 'http://127.0.0.1:8788')).replace(/\/$/, '');
const pages = String(opt('pages', 'backtest,strategies')).split(',');
const runs = +opt('runs', 1);
const req = createRequire(path.join(path.resolve(process.env.PERF_DIR || '.'), 'noop.js'));
const puppeteer = req('puppeteer-core');

const OBSERVE = () => {
  const out = (window.__lcpTrace = { lcp: [], fcp: null, long: [], marks: [] });
  const desc = (el) => {
    if (!el) return '(yok)';
    const parts = [];
    for (let e = el; e && e.nodeType === 1 && parts.length < 5; e = e.parentElement) {
      parts.unshift(e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + [...e.classList].slice(0, 3).join('.') : ''));
    }
    return parts.join(' > ') + ' «' + (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60) + '»';
  };
  new PerformanceObserver((l) => l.getEntries().forEach((e) => out.lcp.push({ t: Math.round(e.startTime), size: e.size, url: e.url || '', el: desc(e.element) })))
    .observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (e.name === 'first-contentful-paint') out.fcp = Math.round(e.startTime); })).observe({ type: 'paint', buffered: true });
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => out.long.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: 'longtask', buffered: true }); } catch (e) { /* yok */ }
  const mo = new MutationObserver((ms) => ms.forEach((m) => {
    const el = m.target; if (!el.id) return;
    const v = m.attributeName === 'style' ? (el.getAttribute('style') || '').slice(0, 40) : el.getAttribute(m.attributeName);
    out.marks.push([Math.round(performance.now()), el.id + ' ' + m.attributeName + '=' + v]);
  }));
  // başlıkların (h1) metni sonradan değişirse (i18n vb.) LCP adayı yeniden doğar: kim ne zaman değiştirdi
  const h1mo = new MutationObserver((ms) => ms.forEach((m) => {
    const h = m.target.nodeType === 1 ? m.target.closest('h1') : m.target.parentElement && m.target.parentElement.closest('h1');
    if (h) out.marks.push([Math.round(performance.now()), 'h1 ' + m.type + ' «' + (h.textContent || '').trim().slice(0, 30) + '» ' + ((new Error().stack || '').split('\n')[2] || '').trim().slice(0, 80)]);
  }));
  document.addEventListener('readystatechange', () => out.marks.push([Math.round(performance.now()), 'readyState=' + document.readyState]));
  const start = () => {
    mo.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['hidden', 'style', 'data-state', 'aria-busy'] });
    h1mo.observe(document.documentElement, { subtree: true, childList: true, characterData: true });
  };
  if (document.documentElement) start(); else document.addEventListener('DOMContentLoaded', start);
};

const med = (a) => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

for (const name of pages) {
  const sum = { fcp: [], lcp: [] };
  for (let i = 0; i < runs; i++) {
    const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', args: MOCK_CHROME_ARGS });
    const page = await browser.newPage();
    await page.setViewport({ width: 412, height: 823, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true });
    const ms = await mockSession(page, { backtest: !!opt('backtest', false) });
    await watchWorkers(browser, ms.backend);
    const live = watchLive(browser, { fulfilled: ms.backend.fulfilled });
    await live.ready;
    const cdp = await page.createCDPSession();
    await cdp.send('Network.enable');
    await cdp.send('Network.clearBrowserCache');
    // Lighthouse "slow 4G" değerleri (burada simülasyon değil gerçek kısıtlama) + 4x CPU
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1638.4 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    if (opt('resume', false)) await page.evaluateOnNewDocument(() => { try { localStorage.setItem('ww_bt_resume', 'eeee0000-0000-4000-8000-000000000001'); } catch (e) { /* yok */ } });
    await page.evaluateOnNewDocument(OBSERVE);
    // --css '<kural>': derlemeden bir CSS hipotezi sınamak için sayfaya en başta eklenir
    if (opt('css', null)) {
      await page.evaluateOnNewDocument((c) => {
        const s = document.createElement('style'); s.textContent = c;
        const add = () => (document.head || document.documentElement).appendChild(s);
        if (document.documentElement) add(); else document.addEventListener('readystatechange', add, { once: true });
      }, String(opt('css')));
    }
    await page.goto(base + '/' + name + '.html', { waitUntil: 'networkidle0', timeout: 120000 }).catch((e) => console.log('goto: ' + e.message));
    await new Promise((r) => setTimeout(r, 1500));
    const t = await page.evaluate(() => {
      const res = performance.getEntriesByType('resource').map((e) => ({ n: e.name.replace(location.origin, '').replace(/^https:\/\/[a-z0-9]+\.supabase\.co/, 'SB').slice(0, 90), s: Math.round(e.startTime), e: Math.round(e.responseEnd), kb: Math.round((e.transferSize || e.encodedBodySize || 0) / 1024), type: e.initiatorType }));
      const nav = performance.getEntriesByType('navigation')[0];
      return { ...window.__lcpTrace, res, dcl: Math.round(nav.domContentLoadedEventEnd), load: Math.round(nav.loadEventEnd) };
    });
    const last = t.lcp[t.lcp.length - 1] || {};
    sum.fcp.push(t.fcp); sum.lcp.push(last.t);
    console.log(`\n=== ${name} #${i + 1}: FCP ${t.fcp} ms · LCP ${last.t} ms · DCL ${t.dcl} · load ${t.load}`);
    t.lcp.forEach((e) => console.log(`  LCP aday ${e.t} ms size ${e.size} ${e.url ? 'url ' + e.url + ' ' : ''}${e.el}`));
    if (opt('verbose', false) || i === 0) {
      console.log('  -- işaretler'); t.marks.forEach(([ms2, m]) => console.log(`    ${ms2} ${m}`));
      console.log('  -- kaynaklar (başlama → bitiş, KB)');
      t.res.sort((a, b) => a.s - b.s).forEach((r) => console.log(`    ${String(r.s).padStart(6)} → ${String(r.e).padStart(6)} ${String(r.kb).padStart(4)}KB ${r.type.padEnd(6)} ${r.n}${r.e <= (last.t || 0) ? '' : '  (LCP sonrası)'}`));
      console.log('  -- uzun görevler (başlama+süre): ' + t.long.map((x) => x.join('+')).join(' '));
    }
    console.log('  ' + live.line());
    await closeBrowser(browser);
    live.assertNoLive();
  }
  if (runs > 1) console.log(`\n${name} medyan: FCP ${med(sum.fcp)} ms · LCP ${med(sum.lcp)} ms (çalıştırmalar LCP: ${sum.lcp.join(', ')})`);
}
