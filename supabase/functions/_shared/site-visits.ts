// Cloudflare Web Analytics sorgusu (site-visits fonksiyonu ve testleri için ayrı dosya).
// Ayar değerleri parametre olarak gelir; bu dosya ortam değişkeni okumaz.

export type CfConfig = { token: string; account: string; siteTag: string };

// Tek istekte: günlük seri, toplam ve dört kırılım (sayfa, kaynak, ülke, cihaz)
const QUERY = `query Visits($account: string!, $filter: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!) {
  viewer {
    accounts(filter: { accountTag: $account }) {
      total: rumPageloadEventsAdaptiveGroups(filter: $filter, limit: 1) { count sum { visits } }
      daily: rumPageloadEventsAdaptiveGroups(filter: $filter, limit: 100, orderBy: [date_ASC]) { count sum { visits } dimensions { date } }
      pages: rumPageloadEventsAdaptiveGroups(filter: $filter, limit: 10, orderBy: [count_DESC]) { count sum { visits } dimensions { requestPath } }
      referrers: rumPageloadEventsAdaptiveGroups(filter: $filter, limit: 10, orderBy: [sum_visits_DESC]) { count sum { visits } dimensions { refererHost } }
      countries: rumPageloadEventsAdaptiveGroups(filter: $filter, limit: 10, orderBy: [sum_visits_DESC]) { count sum { visits } dimensions { countryName } }
      devices: rumPageloadEventsAdaptiveGroups(filter: $filter, limit: 5, orderBy: [sum_visits_DESC]) { count sum { visits } dimensions { deviceType } }
    }
  }
}`;

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

type Group = { count?: number; sum?: { visits?: number }; dimensions?: Record<string, string> };

function rows(list: Group[] | undefined, dim: string) {
  return (list || []).map((g) => ({
    key: String(g.dimensions?.[dim] ?? ''),
    views: Number(g.count) || 0,
    visits: Number(g.sum?.visits) || 0,
  }));
}

export async function fetchVisits(cfg: CfConfig, days: number, now = new Date(), fetchImpl: typeof fetch = fetch) {
  // Bugün dahil son N gün (UTC). Cloudflare günleri UTC sayar.
  const end = new Date(now);
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (days - 1)));
  const filter = {
    AND: [
      { datetime_geq: start.toISOString(), datetime_leq: end.toISOString() },
      { siteTag: cfg.siteTag },
      { bot: 0 },
    ],
  };
  const res = await fetchImpl('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + cfg.token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: QUERY, variables: { account: cfg.account, filter } }),
  });
  const json: any = await res.json().catch(() => null);
  if (!res.ok || !json || (json.errors && json.errors.length)) {
    const msg = json?.errors?.[0]?.message || ('HTTP ' + res.status);
    throw new Error('Cloudflare: ' + msg);
  }
  const acc = json.data?.viewer?.accounts?.[0] || {};

  // Ziyaret olmayan günler de 0 olarak gelsin ki grafik boşluksuz olsun
  const byDay = new Map(rows(acc.daily, 'date').map((r) => [r.key, r]));
  const daily = [];
  for (let i = 0; i < days; i++) {
    const k = dayKey(new Date(start.getTime() + i * 86400000));
    const r = byDay.get(k);
    daily.push({ date: k, views: r ? r.views : 0, visits: r ? r.visits : 0 });
  }
  const t: Group = acc.total?.[0] || {};
  return {
    ok: true,
    days,
    from: dayKey(start),
    to: dayKey(end),
    totals: { views: Number(t.count) || 0, visits: Number(t.sum?.visits) || 0 },
    daily,
    pages: rows(acc.pages, 'requestPath'),
    referrers: rows(acc.referrers, 'refererHost'),
    countries: rows(acc.countries, 'countryName'),
    devices: rows(acc.devices, 'deviceType'),
  };
}

// Dünya küresi: ülke başına ziyaret. Cloudflare yalnızca ülke verir (şehir/konum yok).
//   'live' -> son 30 dakika, dakika kırılımıyla (her ülkenin en son görüldüğü dakika)
//   7 | 30 -> son N gün, ülke toplamları
const GLOBE_LIVE_QUERY = `query GlobeLive($account: string!, $filter: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!) {
  viewer {
    accounts(filter: { accountTag: $account }) {
      rows: rumPageloadEventsAdaptiveGroups(filter: $filter, limit: 1000, orderBy: [datetimeMinute_DESC]) { count sum { visits } dimensions { countryName datetimeMinute } }
    }
  }
}`;
const GLOBE_DAYS_QUERY = `query GlobeDays($account: string!, $filter: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!) {
  viewer {
    accounts(filter: { accountTag: $account }) {
      rows: rumPageloadEventsAdaptiveGroups(filter: $filter, limit: 250, orderBy: [sum_visits_DESC]) { count sum { visits } dimensions { countryName } }
    }
  }
}`;

export const GLOBE_LIVE_MINUTES = 30;

export async function fetchGlobe(cfg: CfConfig, range: 'live' | 7 | 30, now = new Date(), fetchImpl: typeof fetch = fetch) {
  const live = range === 'live';
  const start = live
    ? new Date(now.getTime() - GLOBE_LIVE_MINUTES * 60000)
    : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - ((range as number) - 1)));
  const filter = {
    AND: [
      { datetime_geq: start.toISOString(), datetime_leq: now.toISOString() },
      { siteTag: cfg.siteTag },
      { bot: 0 },
    ],
  };
  const res = await fetchImpl('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + cfg.token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: live ? GLOBE_LIVE_QUERY : GLOBE_DAYS_QUERY, variables: { account: cfg.account, filter } }),
  });
  const json: any = await res.json().catch(() => null);
  if (!res.ok || !json || (json.errors && json.errors.length)) {
    throw new Error('Cloudflare: ' + (json?.errors?.[0]?.message || ('HTTP ' + res.status)));
  }
  const list: Group[] = json.data?.viewer?.accounts?.[0]?.rows || [];
  const byCountry = new Map<string, { key: string; views: number; visits: number; last: string | null }>();
  for (const g of list) {
    const key = String(g.dimensions?.countryName || '').toUpperCase();
    if (!/^[A-Z]{2}$/.test(key) || key === 'XX' || key === 'T1') continue;   // bilinmeyen / Tor
    const row = byCountry.get(key) || { key, views: 0, visits: 0, last: null };
    row.views += Number(g.count) || 0;
    row.visits += Number(g.sum?.visits) || 0;
    const minute = g.dimensions?.datetimeMinute || null;
    if (minute && (!row.last || minute > row.last)) row.last = minute;
    byCountry.set(key, row);
  }
  const countries = [...byCountry.values()].sort((a, b) => b.visits - a.visits || b.views - a.views);
  return {
    ok: true,
    range,
    from: start.toISOString(),
    to: now.toISOString(),
    totals: countries.reduce((t, c) => ({ views: t.views + c.views, visits: t.visits + c.visits }), { views: 0, visits: 0 }),
    countries: live ? countries : countries.map(({ key, views, visits }) => ({ key, views, visits })),
  };
}
