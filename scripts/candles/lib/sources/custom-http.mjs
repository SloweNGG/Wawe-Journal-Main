// Template adapter for a LICENSED data provider reached over HTTP(S). Copy it, or configure it with env variables:
//   CANDLES_HTTP_URL       URL template; {symbol} {providerSymbol} {month} {from} {to} are replaced
//                          ({from}/{to} = first/last requested UTC day, YYYY-MM-DD), e.g.
//                          https://data.example.com/v1/candles?symbol={providerSymbol}&tf=1m&from={from}&to={to}
//   CANDLES_HTTP_TOKEN     optional bearer token (never logged; the importer masks it)
//   CANDLES_HTTP_PROVIDER  provider id written into every file and the day ledger (default 'custom-http')
// Expected answer: JSON { rows: [[t, o, h, l, c], ...] } (t in UTC seconds or milliseconds, decimal prices), or
// CSV with a header line containing time,open,high,low,close (ISO time or epoch seconds/milliseconds).
// Licence gate: the importer only asks a real source for symbols whose bt-symbols.js entry has enabled: true.

function fillTemplate(tpl, vars) {
  return tpl.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? encodeURIComponent(String(vars[k])) : m));
}

function toSec(v) {
  if (typeof v === 'number') return v > 1e11 ? Math.floor(v / 1000) : Math.floor(v);
  const s = String(v).trim();
  if (/^\d+(\.\d+)?$/.test(s)) return toSec(Number(s));
  const ms = Date.parse(s.endsWith('Z') || /[+-]\d\d:?\d\d$/.test(s) ? s : s + 'Z');
  return Number.isFinite(ms) ? Math.floor(ms / 1000) : NaN;
}

export function parseRowsPayload(text, contentType) {
  const trimmed = String(text || '').trim();
  if (/json/i.test(contentType || '') || trimmed.startsWith('{') || trimmed.startsWith('[')) {
    const j = JSON.parse(trimmed);
    const rows = Array.isArray(j) ? j : j.rows;
    if (!Array.isArray(rows)) throw new Error('JSON answer has no rows array');
    return rows.map((r) => [toSec(r[0]), Number(r[1]), Number(r[2]), Number(r[3]), Number(r[4])]);
  }
  const lines = trimmed.split(/\r?\n/).filter(Boolean);
  const head = lines.shift().toLowerCase().split(/[,;]/).map((s) => s.trim());
  const ix = (names) => head.findIndex((h) => names.includes(h));
  const it = ix(['time', 'timestamp', 'date', 't']), io = ix(['open', 'o']), ih = ix(['high', 'h']), il = ix(['low', 'l']), ic = ix(['close', 'c']);
  if ([it, io, ih, il, ic].some((i) => i < 0)) throw new Error('CSV header needs time,open,high,low,close');
  return lines.map((ln) => {
    const p = ln.split(/[,;]/);
    return [toSec(p[it]), Number(p[io]), Number(p[ih]), Number(p[il]), Number(p[ic])];
  });
}

export function createCustomHttpSource(opts = {}) {
  const env = opts.env || process.env;
  const tpl = opts.url || env.CANDLES_HTTP_URL;
  const token = opts.token || env.CANDLES_HTTP_TOKEN || '';
  const provider = opts.provider || env.CANDLES_HTTP_PROVIDER || 'custom-http';
  const doFetch = opts.fetch || globalThis.fetch;
  if (!tpl) throw new Error('custom-http source: set CANDLES_HTTP_URL (see scripts/candles/README.md)');
  if (!/^https:\/\//i.test(tpl) && !opts.allowHttp) throw new Error('custom-http source: CANDLES_HTTP_URL must be https');
  return {
    id: provider,
    kind: 'real',
    licence: env.CANDLES_HTTP_LICENCE || 'see provider contract',
    secrets: [token],
    supports: () => true,
    async fetchDays(sym, month, days) {
      const list = days && days.length ? days : null;
      const from = list ? list[0] : `${month}-01`;
      const to = list ? list[list.length - 1] : new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 0)).toISOString().slice(0, 10);
      const providerSymbol = (sym.source && sym.source.symbol) || sym.id;
      const url = fillTemplate(tpl, { symbol: sym.id, providerSymbol, month, from, to });
      const res = await doFetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
      if (!res.ok) throw new Error(`${provider}: HTTP ${res.status} for ${sym.id} ${month}`);
      const rows = parseRowsPayload(await res.text(), res.headers && res.headers.get ? res.headers.get('content-type') : '');
      const want = list ? new Set(list) : null;
      return rows
        .filter((r) => Number.isFinite(r[0]))
        .filter((r) => !want || want.has(new Date(r[0] * 1000).toISOString().slice(0, 10)))
        .map((r) => [r[0] - (r[0] % 60), r[1], r[2], r[3], r[4]])
        .sort((a, b) => a[0] - b[0]);
    }
  };
}
