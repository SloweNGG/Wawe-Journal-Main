// Wawe candle archive: file format, day ledger, symbol index, lock and quality checks (pure; Node built-ins only).
//
// Storage layout (bucket "candles"; `prefix` is '' for the real archive and 'synthetic/' for test data):
//   <prefix><SYMBOL>/<YYYY-MM>.json.gz   month file, gzip JSON:
//       { v: 1, symbol, month, tf: 'M1', digits, source, rows: [[t, o, h, l, c], ...] }
//       t = bar open time in UTC seconds (multiple of 60, strictly increasing, inside the month), prices decimal.
//   <prefix><SYMBOL>/index.json          symbol index (what the browser reads first):
//       { v: 1, symbol, tf: 'M1', digits, months: ['YYYY-MM', ...], firstT, lastT, updatedAt,
//         files: { 'YYYY-MM': { sha256, rows, bytes, source, firstT, lastT, complete,
//                               days: { 'DD': { status: 'ok'|'closed'|'missing'|'failed', source, sha256?, bars? } } } } }
//   <prefix><SYMBOL>/_lock.json          importer lock { owner, startedAt, expiresAt } (stale after 2 hours).
import zlib from 'node:zlib';
import crypto from 'node:crypto';

export const FORMAT_VERSION = 1;
export const LOCK_TTL_MS = 2 * 60 * 60 * 1000;
export const DAY = 86400;

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const SYMBOL_RE = /^[A-Z0-9]{3,12}$/;

export function isMonthKey(k) { return MONTH_RE.test(String(k || '')); }
export function isSymbolId(s) { return SYMBOL_RE.test(String(s || '')); }
export function monthStart(key) { return Date.UTC(+key.slice(0, 4), +key.slice(5, 7) - 1, 1) / 1000; }
export function nextMonth(key) {
  const y = +key.slice(0, 4), m = +key.slice(5, 7);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
}
export function monthKeyOf(sec) { return new Date(sec * 1000).toISOString().slice(0, 7); }
export function monthsBetween(from, to) {
  if (!isMonthKey(from) || !isMonthKey(to) || from > to) return [];
  const out = [];
  for (let k = from; k <= to; k = nextMonth(k)) out.push(k);
  return out;
}
export function daysOfMonth(key) {
  const out = [], end = monthStart(nextMonth(key));
  for (let t = monthStart(key); t < end; t += DAY) out.push(new Date(t * 1000).toISOString().slice(0, 10));
  return out;
}
export function dayStart(day) { return Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10)) / 1000; }

// <prefix>symbols.json: the catalog of the archive (one small file the page reads first)
//   { v: 1, updatedAt, symbols: { EURUSD: { firstT, lastT, months, updatedAt }, ... } }
export function catalogPath(prefix) { return `${prefix || ''}symbols.json`; }
export function parseCatalog(buf) {
  if (!buf) return { v: FORMAT_VERSION, updatedAt: null, symbols: {} };
  try {
    const j = JSON.parse(Buffer.isBuffer(buf) ? buf.toString('utf8') : String(buf));
    if (j && j.v === FORMAT_VERSION && j.symbols && typeof j.symbols === 'object') return j;
  } catch (e) { /* rebuilt below */ }
  return { v: FORMAT_VERSION, updatedAt: null, symbols: {} };
}
export function withCatalogSymbol(cat, index, nowIso) {
  const symbols = Object.assign({}, cat.symbols, {
    [index.symbol]: { firstT: index.firstT, lastT: index.lastT, months: index.months.length, updatedAt: index.updatedAt }
  });
  return { v: FORMAT_VERSION, updatedAt: nowIso, symbols };
}

export function paths(prefix, symbol) {
  const base = `${prefix || ''}${symbol}/`;
  return {
    month: (key) => `${base}${key}.json.gz`,
    index: `${base}index.json`,
    lock: `${base}_lock.json`
  };
}

export function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }

function roundTo(x, digits) { return +Number(x).toFixed(digits); }

// rows in decimal prices -> gzip Buffer of the month document (prices rounded to `digits`)
export function encodeMonth({ symbol, month, digits, source, rows }) {
  const doc = {
    v: FORMAT_VERSION, symbol, month, tf: 'M1', digits, source: String(source || 'unknown'),
    rows: rows.map((r) => [r[0], roundTo(r[1], digits), roundTo(r[2], digits), roundTo(r[3], digits), roundTo(r[4], digits)])
  };
  return zlib.gzipSync(Buffer.from(JSON.stringify(doc)), { level: 9 });
}

export function decodeMonth(buf) {
  let txt;
  try { txt = zlib.gunzipSync(buf).toString('utf8'); } catch (e) { throw Object.assign(new Error('month file is not gzip'), { code: 'CORRUPT' }); }
  let doc;
  try { doc = JSON.parse(txt); } catch (e) { throw Object.assign(new Error('month file is not JSON'), { code: 'CORRUPT' }); }
  return doc;
}

function decimalsOf(x) {
  const s = String(x);
  if (s.indexOf('e') >= 0 || s.indexOf('E') >= 0) return 99;
  const i = s.indexOf('.');
  return i < 0 ? 0 : s.length - i - 1;
}

// Quality gate for a month document. opts: { symbol, month, digits, isOpen(ms) optional }.
// Returns { ok, errors: [...], warnings: [...], stats: { rows, firstT, lastT, closedBars } }.
export function validateMonth(doc, opts = {}) {
  const errors = [], warnings = [];
  const err = (m) => { if (errors.length < 50) errors.push(m); };
  if (!doc || typeof doc !== 'object') return { ok: false, errors: ['not an object'], warnings, stats: null };
  if (doc.v !== FORMAT_VERSION) err(`v must be ${FORMAT_VERSION}`);
  if (doc.tf !== 'M1') err('tf must be M1');
  if (!isSymbolId(doc.symbol)) err('bad symbol');
  if (opts.symbol && doc.symbol !== opts.symbol) err(`symbol ${doc.symbol} != ${opts.symbol}`);
  if (!isMonthKey(doc.month)) err('bad month');
  if (opts.month && doc.month !== opts.month) err(`month ${doc.month} != ${opts.month}`);
  if (!Number.isInteger(doc.digits) || doc.digits < 0 || doc.digits > 8) err('bad digits');
  if (opts.digits != null && doc.digits !== opts.digits) err(`digits ${doc.digits} != ${opts.digits}`);
  if (!Array.isArray(doc.rows)) { err('rows missing'); return { ok: false, errors, warnings, stats: null }; }
  if (errors.length) return { ok: false, errors, warnings, stats: null };

  const from = monthStart(doc.month), to = monthStart(nextMonth(doc.month));
  let last = -Infinity, closedBars = 0;
  for (let i = 0; i < doc.rows.length; i++) {
    const r = doc.rows[i];
    if (!Array.isArray(r) || r.length !== 5) { err(`row ${i}: shape`); continue; }
    const [t, o, h, l, c] = r;
    if (!Number.isInteger(t) || t % 60 !== 0) err(`row ${i}: time ${t} is not a whole minute`);
    if (t < from || t >= to) err(`row ${i}: time ${t} outside ${doc.month}`);
    if (!(t > last)) err(`row ${i}: time not increasing`);
    last = t;
    if (![o, h, l, c].every((v) => typeof v === 'number' && Number.isFinite(v) && v > 0)) { err(`row ${i}: non-positive or non-finite price`); continue; }
    if (!(l <= Math.min(o, c) && h >= Math.max(o, c) && l <= h)) err(`row ${i}: OHLC inconsistent (o ${o} h ${h} l ${l} c ${c})`);
    if ([o, h, l, c].some((v) => decimalsOf(v) > doc.digits)) err(`row ${i}: more decimals than digits=${doc.digits}`);
    if (typeof opts.isOpen === 'function' && !opts.isOpen(t * 1000)) closedBars++;
  }
  if (closedBars) warnings.push(`${closedBars} bar(s) while the market schedule says closed`);
  const n = doc.rows.length;
  return {
    ok: errors.length === 0, errors, warnings,
    stats: { rows: n, firstT: n ? doc.rows[0][0] : null, lastT: n ? doc.rows[n - 1][0] : null, closedBars }
  };
}

// Day ledger of one month. opts: { source, feedEndSec (exclusive: days starting at or after it are left out),
//   marketOpenDay(dayKey) -> boolean (false: the market never opens that UTC day), failedDays: Set }.
export function buildDayLedger(rows, month, opts = {}) {
  const byDay = {};
  for (const r of rows) {
    const d = new Date(r[0] * 1000).toISOString().slice(0, 10);
    (byDay[d] || (byDay[d] = [])).push(r);
  }
  const ledger = {}, feedEnd = opts.feedEndSec == null ? Infinity : opts.feedEndSec;
  for (const day of daysOfMonth(month)) {
    if (dayStart(day) + DAY > feedEnd) break;                  // only complete UTC days are booked
    const dd = day.slice(8, 10), bars = byDay[day];
    if (opts.failedDays && opts.failedDays.has(day)) { ledger[dd] = { status: 'failed', source: opts.source || null }; continue; }
    if (bars && bars.length) {
      ledger[dd] = { status: 'ok', source: opts.source || null, bars: bars.length, sha256: sha256(Buffer.from(JSON.stringify(bars))) };
    } else if (opts.marketOpenDay && !opts.marketOpenDay(day)) {
      ledger[dd] = { status: 'closed', source: opts.source || null };
    } else {
      ledger[dd] = { status: 'missing', source: opts.source || null };
    }
  }
  return ledger;
}

// Days of a month that still need data: not booked yet, or booked as missing / failed.
export function daysToFetch(month, entry, feedEndSec) {
  const out = [];
  for (const day of daysOfMonth(month)) {
    if (dayStart(day) + DAY > feedEndSec) break;
    const d = entry && entry.days ? entry.days[day.slice(8, 10)] : null;
    if (!d || d.status === 'missing' || d.status === 'failed') out.push(day);
  }
  return out;
}

export function emptyIndex(symbol, digits) {
  return { v: FORMAT_VERSION, symbol, tf: 'M1', digits, months: [], firstT: null, lastT: null, updatedAt: null, files: {} };
}

export function parseIndex(buf, symbol, digits) {
  if (!buf) return emptyIndex(symbol, digits);
  let j;
  try { j = JSON.parse(Buffer.isBuffer(buf) ? buf.toString('utf8') : String(buf)); } catch (e) {
    throw Object.assign(new Error(`index.json of ${symbol} is not JSON`), { code: 'CORRUPT' });
  }
  if (!j || j.v !== FORMAT_VERSION || j.symbol !== symbol || typeof j.files !== 'object') {
    throw Object.assign(new Error(`index.json of ${symbol} has an unknown shape`), { code: 'CORRUPT' });
  }
  if (digits != null && j.digits !== digits) {
    throw Object.assign(new Error(`index.json of ${symbol}: digits ${j.digits} != config ${digits}`), { code: 'CORRUPT' });
  }
  return j;
}

// entry: { sha256, rows, bytes, source, firstT, lastT, complete, days }
export function withMonth(index, month, entry, nowIso) {
  const files = Object.assign({}, index.files, { [month]: entry });
  const months = Object.keys(files).filter((k) => files[k] && files[k].rows > 0).sort();
  let firstT = null, lastT = null;
  for (const k of months) {
    const f = files[k];
    if (f.firstT != null && (firstT == null || f.firstT < firstT)) firstT = f.firstT;
    if (f.lastT != null && (lastT == null || f.lastT > lastT)) lastT = f.lastT;
  }
  return Object.assign({}, index, { months, firstT, lastT, files, updatedAt: nowIso || new Date().toISOString() });
}

export function makeLock(owner, nowMs) {
  return { owner: String(owner || 'importer'), startedAt: new Date(nowMs).toISOString(), expiresAt: new Date(nowMs + LOCK_TTL_MS).toISOString() };
}
export function isLockActive(lock, nowMs) {
  if (!lock || !lock.expiresAt) return false;
  const exp = Date.parse(lock.expiresAt);
  return Number.isFinite(exp) && exp > nowMs;
}

// Replaces every secret value (and anything that looks like a JWT or a bearer token) by ***.
export function maskSecrets(text, secrets = []) {
  let s = String(text == null ? '' : text);
  for (const v of secrets) if (v && String(v).length >= 6) s = s.split(String(v)).join('***');
  s = s.replace(/eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g, '***');
  s = s.replace(/(Bearer\s+)[A-Za-z0-9._~+/=-]{12,}/gi, '$1***');
  s = s.replace(/\bsb_secret_[A-Za-z0-9_-]+/g, '***');
  return s;
}
