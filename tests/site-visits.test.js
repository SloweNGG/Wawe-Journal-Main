// ============================================================
// Admin "Site Ziyaretleri" kartı: supabase/functions/_shared/site-visits.ts (Cloudflare GraphQL sorgusu ve yanıtın
// sadeleştirilmesi), site-visits fonksiyonunun admin kapısı ve admin panelindeki kartın bağlantıları.
// Runner: node --test tests/*.test.js
// ============================================================
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fetchVisits } from '../supabase/functions/_shared/site-visits.ts';

const CFG = { token: 'tok', account: 'acc', siteTag: 'tag' };
const NOW = new Date('2026-12-18T10:30:00Z');

function fakeFetch(payload, status = 200) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    return { ok: status >= 200 && status < 300, status, json: async () => payload };
  };
  return { fn, calls };
}

const g = (count, visits, dims) => ({ count, sum: { visits }, dimensions: dims });

describe('site-visits: Cloudflare sorgusu', () => {
  it('doğru hesap, site etiketi, bot filtresi ve son N gün (UTC) ile sorar', async () => {
    const { fn, calls } = fakeFetch({ data: { viewer: { accounts: [{}] } } });
    await fetchVisits(CFG, 7, NOW, fn);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, 'https://api.cloudflare.com/client/v4/graphql');
    assert.equal(calls[0].init.headers.Authorization, 'Bearer tok');
    const v = calls[0].body.variables;
    assert.equal(v.account, 'acc');
    assert.deepEqual(v.filter.AND[0], { datetime_geq: '2026-12-12T00:00:00.000Z', datetime_leq: '2026-12-18T10:30:00.000Z' });
    assert.deepEqual(v.filter.AND[1], { siteTag: 'tag' });
    assert.deepEqual(v.filter.AND[2], { bot: 0 });
    assert.match(calls[0].body.query, /rumPageloadEventsAdaptiveGroups/);
  });

  it('günleri boşluksuz doldurur, toplamları ve kırılımları sadeleştirir', async () => {
    const { fn } = fakeFetch({ data: { viewer: { accounts: [{
      total: [g(40, 12)],
      daily: [g(5, 2, { date: '2026-12-13' }), g(35, 10, { date: '2026-12-18' })],
      pages: [g(20, 8, { requestPath: '/' }), g(6, 1, { requestPath: '/pricing' })],
      referrers: [g(10, 6, { refererHost: 'www.google.com' }), g(3, 3, { refererHost: '' })],
      countries: [g(30, 9, { countryName: 'TR' })],
      devices: [g(25, 8, { deviceType: 'mobile' })],
    }] } } });
    const r = await fetchVisits(CFG, 7, NOW, fn);
    assert.equal(r.ok, true);
    assert.equal(r.from, '2026-12-12');
    assert.equal(r.to, '2026-12-18');
    assert.deepEqual({ ...r.totals }, { views: 40, visits: 12 });
    assert.equal(r.daily.length, 7);
    assert.deepEqual(r.daily.map((d) => d.views), [0, 5, 0, 0, 0, 0, 35]);
    assert.deepEqual(r.daily.map((d) => d.visits), [0, 2, 0, 0, 0, 0, 10]);
    assert.deepEqual({ ...r.pages[0] }, { key: '/', views: 20, visits: 8 });
    assert.equal(r.referrers[1].key, '');
    assert.equal(r.devices[0].key, 'mobile');
  });

  it('30 günlük görünüm 30 gün döndürür; veri yoksa her şey 0', async () => {
    const { fn } = fakeFetch({ data: { viewer: { accounts: [{}] } } });
    const r = await fetchVisits(CFG, 30, NOW, fn);
    assert.equal(r.daily.length, 30);
    assert.equal(r.daily[0].date, '2026-11-19');
    assert.deepEqual({ ...r.totals }, { views: 0, visits: 0 });
    assert.deepEqual(r.pages, []);
  });

  it('Cloudflare hata dönerse hata fırlatır (anahtar yanıta yazılmaz)', async () => {
    await assert.rejects(fetchVisits(CFG, 7, NOW, fakeFetch({ errors: [{ message: 'not authorized' }] }).fn), /Cloudflare: not authorized/);
    await assert.rejects(fetchVisits(CFG, 7, NOW, fakeFetch(null, 500).fn), /HTTP 500/);
  });
});

describe('site-visits: fonksiyon ve panel bağlantıları', () => {
  const fnSrc = fs.readFileSync(new URL('../supabase/functions/site-visits/index.ts', import.meta.url), 'utf8');
  const js = fs.readFileSync(new URL('../public/interface/admin/js/admin-dashboard.js', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../public/interface/admin/css/admin.css', import.meta.url), 'utf8');

  it('yalnızca admin çağırabilir; anahtar ortam değişkeninden okunur, kodda yok', () => {
    assert.match(fnSrc, /app_metadata\?\.role === 'admin'/);
    assert.match(fnSrc, /if \(!user\) return jsonRes\(\{ ok: false, error: 'Yetkisiz' \}, 403/);
    assert.match(fnSrc, /Deno\.env\.get\('CF_API_TOKEN'\)/);
    assert.match(fnSrc, /not_configured/);
    assert.match(fnSrc, /ALLOWED_DAYS = \[7, 30\]/);
  });

  it('genel panelde kart var, dönem değişince grafik temizlenir', () => {
    assert.match(js, /id="overview-visits"/);
    assert.match(js, /loadSiteVisits\(period, container\);/);
    assert.match(js, /'overviewPlanDonut', 'overviewVisitsChart'\]/);
    assert.match(js, /\/functions\/v1\/site-visits/);
    assert.match(js, /function siteVisitsDays\(period\) \{ return period === 'week' \? 7 : 30; \}/);
    assert.match(css, /\.visits-lists \{ display: grid; grid-template-columns: repeat\(4/);
  });

  it('site içi geçişler kaynak listesinde görünmez', () => {
    const start = js.indexOf('function siteVisitsReferrers');
    const src = js.slice(start, js.indexOf('\n}\n', start) + 3);
    const fn = new Function(src + '; return siteVisitsReferrers;')();
    const out = fn([{ key: 'wawejournal.com' }, { key: 'www.wawejournal.com' }, { key: 'google.com' }, { key: '' }]);
    assert.deepEqual(out.map((r) => r.key), ['google.com', '']);
  });
});
