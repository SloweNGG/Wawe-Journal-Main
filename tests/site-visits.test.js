// ============================================================
// Admin "Site Ziyaretleri" kartı: supabase/functions/_shared/site-visits.ts (Cloudflare GraphQL sorgusu ve yanıtın
// sadeleştirilmesi), site-visits fonksiyonunun admin kapısı ve admin panelindeki kartın bağlantıları.
// Runner: node --test tests/*.test.js
// ============================================================
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fetchVisits, fetchGlobe } from '../supabase/functions/_shared/site-visits.ts';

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

describe('site-visits: dünya küresi', () => {
  it('canlı: son 30 dakika, ülke başına toplar ve en son dakikayı tutar; bilinmeyen/Tor atlanır', async () => {
    const { fn, calls } = fakeFetch({ data: { viewer: { accounts: [{ rows: [
      g(2, 1, { countryName: 'TR', datetimeMinute: '2026-12-18T10:28:00Z' }),
      g(1, 1, { countryName: 'TR', datetimeMinute: '2026-12-18T10:05:00Z' }),
      g(1, 0, { countryName: 'DE', datetimeMinute: '2026-12-18T10:10:00Z' }),
      g(5, 5, { countryName: 'XX', datetimeMinute: '2026-12-18T10:20:00Z' }),
      g(5, 5, { countryName: 'T1', datetimeMinute: '2026-12-18T10:20:00Z' }),
    ] }] } } });
    const r = await fetchGlobe(CFG, 'live', NOW, fn);
    assert.deepEqual(calls[0].body.variables.filter.AND[0], { datetime_geq: '2026-12-18T10:00:00.000Z', datetime_leq: '2026-12-18T10:30:00.000Z' });
    assert.match(calls[0].body.query, /datetimeMinute/);
    assert.deepEqual(r.countries.map((c) => ({ ...c })), [
      { key: 'TR', views: 3, visits: 2, last: '2026-12-18T10:28:00Z' },
      { key: 'DE', views: 1, visits: 0, last: '2026-12-18T10:10:00Z' },
    ]);
    assert.deepEqual({ ...r.totals }, { views: 4, visits: 2 });
  });

  it('7/30 gün: ülke toplamları, gün başından itibaren (UTC)', async () => {
    const { fn, calls } = fakeFetch({ data: { viewer: { accounts: [{ rows: [g(10, 4, { countryName: 'tr' }), g(3, 3, { countryName: 'US' })] }] } } });
    const r = await fetchGlobe(CFG, 30, NOW, fn);
    assert.equal(calls[0].body.variables.filter.AND[0].datetime_geq, '2026-11-19T00:00:00.000Z');
    assert.deepEqual(r.countries.map((c) => ({ ...c })), [{ key: 'TR', views: 10, visits: 4 }, { key: 'US', views: 3, visits: 3 }]);
  });

  it('fonksiyon küre isteğini ayrı önbellekle karşılar; panel kartı bağlı', () => {
    const fnSrc = fs.readFileSync(new URL('../supabase/functions/site-visits/index.ts', import.meta.url), 'utf8');
    const js = fs.readFileSync(new URL('../public/interface/admin/js/admin-dashboard.js', import.meta.url), 'utf8');
    const globe = fs.readFileSync(new URL('../public/interface/admin/js/admin-globe.js', import.meta.url), 'utf8');
    const page = fs.readFileSync(new URL('../src/pages/admin.astro', import.meta.url), 'utf8');
    assert.match(fnSrc, /body\?\.globe !== undefined/);
    assert.match(fnSrc, /LIVE_CACHE_MS = 30 \* 1000/);
    assert.match(js, /id="overview-globe"/);
    assert.match(js, /window\.adminGlobe\.mount\(document\.getElementById\('overview-globe'\)\)/);
    assert.match(page, /admin-globe\.js" is:inline defer data-page-script/);
    assert.ok(page.indexOf('admin-globe.js') < page.indexOf('admin-dashboard.js'));
    // kütüphaneler sürümü sabit, yalnızca jsdelivr'den
    for (const m of globe.match(/CDN \+ '[^']+'/g)) assert.match(m, /@\d+\.\d+\.\d+\//);
    assert.match(globe, /if \(!canvas\.isConnected\) \{ dispose\(\); return; \}/);
  });

  it('ülke tablosu: kod, ISO numarası ve konum doğru', () => {
    const globe = fs.readFileSync(new URL('../public/interface/admin/js/admin-globe.js', import.meta.url), 'utf8');
    const table = /var COUNTRY_TABLE = '([^']+)'/.exec(globe)[1];
    const rows = Object.fromEntries(table.split(',').map((s) => { const p = s.split(':'); return [p[0], p.slice(1).map(Number)]; }));
    assert.ok(Object.keys(rows).length > 230);
    const near = (code, num, lon, lat) => {
      assert.equal(rows[code][0], num, code);
      assert.ok(Math.abs(rows[code][1] - lon) < 4 && Math.abs(rows[code][2] - lat) < 4, code + ' ' + rows[code]);
    };
    near('TR', 792, 35, 39); near('US', 840, -99, 40); near('AU', 36, 134, -25); near('FR', 250, 2.5, 46.5); near('NO', 578, 12, 64); near('IN', 356, 79, 22);
  });
});
