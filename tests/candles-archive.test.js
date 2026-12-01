// Backtest Phase E: the candle archive importer (scripts/candles) and the browser ArchiveSource (bt-archive.js)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import vm from 'node:vm';
import {
  encodeMonth, decodeMonth, validateMonth, buildDayLedger, daysToFetch, parseIndex, emptyIndex, withMonth,
  makeLock, isLockActive, maskSecrets, monthsBetween, paths, LOCK_TTL_MS, catalogPath, parseCatalog
} from '../scripts/candles/lib/format.mjs';
import { runImport, monthsFor } from '../scripts/candles/lib/run.mjs';
import { createLocalStore } from '../scripts/candles/lib/store.mjs';
import { createSource } from '../scripts/candles/lib/sources/index.mjs';
import { parseRowsPayload } from '../scripts/candles/lib/sources/custom-http.mjs';
import { loadBt } from './helpers/bt-env.js';

const NOW = Date.UTC(2026, 11, 1, 3, 0, 0);            // 2026-12-01 03:00 UTC: November is complete
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ww-candles-'));
const T0 = Date.UTC(2026, 10, 2) / 1000;                 // Mon 2026-11-02 00:00 UTC

function memStore() {
  const files = new Map();
  return {
    files, describe: () => 'mem',
    async get(p) { return files.has(p) ? files.get(p) : null; },
    async put(p, b) { files.set(p, Buffer.from(b)); },
    async remove(p) { files.delete(p); }
  };
}

describe('candles format: month file', () => {
  const rows = [[T0, 1.1, 1.1002, 1.0999, 1.1001], [T0 + 60, 1.1001, 1.1003, 1.1, 1.1002]];
  it('gzip round trip keeps the document', () => {
    const buf = encodeMonth({ symbol: 'EURUSD', month: '2026-11', digits: 5, source: 'test', rows });
    assert.equal(buf[0], 0x1f); assert.equal(buf[1], 0x8b);
    const doc = decodeMonth(buf);
    assert.deepEqual(doc, { v: 1, symbol: 'EURUSD', month: '2026-11', tf: 'M1', digits: 5, source: 'test', rows });
  });
  it('rounds prices to digits', () => {
    const doc = decodeMonth(encodeMonth({ symbol: 'EURUSD', month: '2026-11', digits: 5, source: 's', rows: [[T0, 1.123456789, 1.2, 1.1, 1.15]] }));
    assert.equal(doc.rows[0][1], 1.12346);
  });
  it('a broken file is CORRUPT', () => {
    assert.throws(() => decodeMonth(Buffer.from('nope')), { code: 'CORRUPT' });
    assert.throws(() => decodeMonth(zlib.gzipSync('{bad')), { code: 'CORRUPT' });
  });
});

describe('candles format: quality check', () => {
  const ok = { v: 1, symbol: 'EURUSD', month: '2026-11', tf: 'M1', digits: 5, rows: [[T0, 1.1, 1.1002, 1.0999, 1.1001]] };
  it('accepts a valid month', () => {
    const q = validateMonth(ok, { symbol: 'EURUSD', month: '2026-11', digits: 5 });
    assert.equal(q.ok, true); assert.equal(q.stats.rows, 1); assert.equal(q.stats.firstT, T0);
  });
  const bad = (rows, extra = {}) => validateMonth(Object.assign({}, ok, { rows }, extra), { digits: 5 });
  it('rejects OHLC inconsistency (low above open, high below close)', () => {
    assert.equal(bad([[T0, 1.1, 1.1002, 1.1001, 1.1001]]).ok, false);
    assert.equal(bad([[T0, 1.1, 1.1, 1.0999, 1.1001]]).ok, false);
  });
  it('rejects time order, non-minute and out-of-month times', () => {
    assert.equal(bad([[T0 + 60, 1.1, 1.1, 1.1, 1.1], [T0, 1.1, 1.1, 1.1, 1.1]]).ok, false);
    assert.equal(bad([[T0 + 30, 1.1, 1.1, 1.1, 1.1]]).ok, false);
    assert.equal(bad([[Date.UTC(2026, 11, 1) / 1000, 1.1, 1.1, 1.1, 1.1]]).ok, false);
  });
  it('rejects more decimals than digits, non-positive prices and a digits mismatch', () => {
    assert.equal(bad([[T0, 1.123456, 1.2, 1.1, 1.15]]).ok, false);
    assert.equal(bad([[T0, 0, 1.2, 1.1, 1.15]]).ok, false);
    assert.equal(validateMonth(Object.assign({}, ok, { digits: 3 }), { digits: 5 }).ok, false);
  });
  it('warns about bars while the schedule says closed', () => {
    const q = validateMonth(ok, { isOpen: () => false });
    assert.equal(q.ok, true); assert.match(q.warnings[0], /closed/);
  });
});

describe('candles format: day ledger, index, lock, secrets', () => {
  it('books ok / closed / missing / failed days up to the feed end', () => {
    const rows = [[T0, 1, 1, 1, 1], [T0 + 60, 1, 1, 1, 1]];
    const feedEnd = Date.UTC(2026, 10, 5) / 1000;          // Nov 1..4 complete
    const ledger = buildDayLedger(rows, '2026-11', { source: 'x', feedEndSec: feedEnd, marketOpenDay: (d) => d !== '2026-11-01', failedDays: new Set(['2026-11-04']) });
    assert.deepEqual(Object.keys(ledger), ['01', '02', '03', '04']);
    assert.equal(ledger['01'].status, 'closed');
    assert.equal(ledger['02'].status, 'ok'); assert.equal(ledger['02'].bars, 2); assert.match(ledger['02'].sha256, /^[0-9a-f]{64}$/);
    assert.equal(ledger['03'].status, 'missing');
    assert.equal(ledger['04'].status, 'failed');
    assert.deepEqual(daysToFetch('2026-11', { days: ledger }, feedEnd), ['2026-11-03', '2026-11-04']);
  });
  it('index: months sorted, firstT/lastT span every file, digits must match', () => {
    let ix = emptyIndex('EURUSD', 5);
    ix = withMonth(ix, '2026-11', { rows: 2, firstT: 200, lastT: 300 }, 'a');
    ix = withMonth(ix, '2026-10', { rows: 2, firstT: 100, lastT: 150 }, 'b');
    assert.deepEqual(ix.months, ['2026-10', '2026-11']); assert.equal(ix.firstT, 100); assert.equal(ix.lastT, 300);
    assert.deepEqual(parseIndex(Buffer.from(JSON.stringify(ix)), 'EURUSD', 5), ix);
    assert.throws(() => parseIndex(Buffer.from(JSON.stringify(ix)), 'EURUSD', 3), { code: 'CORRUPT' });
    assert.throws(() => parseIndex(Buffer.from('x'), 'EURUSD', 5), { code: 'CORRUPT' });
  });
  it('lock is active for 2 hours, then stale', () => {
    const l = makeLock('me', NOW);
    assert.equal(isLockActive(l, NOW + 1000), true);
    assert.equal(isLockActive(l, NOW + LOCK_TTL_MS + 1), false);
    assert.equal(isLockActive(null, NOW), false);
  });
  it('masks secrets, JWTs and bearer tokens', () => {
    const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoic2VydmljZSJ9.abcdefghijklmnop';
    const out = maskSecrets(`key=supersecret123 ${jwt} Authorization: Bearer abcdefghijklmnopqrst sb_secret_xyz`, ['supersecret123']);
    assert.ok(!/supersecret123|eyJhbGci|abcdefghijklmnopqrst|sb_secret_xyz/.test(out), out);
  });
  it('paths and months', () => {
    assert.equal(paths('synthetic/', 'EURUSD').month('2026-11'), 'synthetic/EURUSD/2026-11.json.gz');
    assert.equal(paths('', 'EURUSD').index, 'EURUSD/index.json');
    assert.equal(catalogPath(''), 'symbols.json');
    assert.deepEqual(monthsBetween('2025-11', '2026-02'), ['2025-11', '2025-12', '2026-01', '2026-02']);
    assert.deepEqual(monthsFor('daily', {}, NOW), ['2026-10', '2026-11']);
    assert.deepEqual(parseCatalog(null).symbols, {});
  });
});

describe('candles importer run', () => {
  it('synthetic backfill writes month, index, catalog; a second daily run fetches nothing; no lock is left', async () => {
    const store = memStore();
    const source = createSource('synthetic');
    let calls = 0;
    const counting = Object.assign({}, source, { fetchDays: (...a) => { calls++; return source.fetchDays(...a); } });
    const r1 = await runImport({ store, source: counting, symbols: ['EURUSD'], months: ['2026-11'], mode: 'backfill', prefix: 'synthetic/', now: () => NOW, log: () => {} });
    assert.equal(r1.ok, true, JSON.stringify(r1));
    assert.equal(r1.symbols.EURUSD.months['2026-11'].status, 'written');
    const ix = JSON.parse(store.files.get('synthetic/EURUSD/index.json'));
    assert.deepEqual(ix.months, ['2026-11']);
    assert.equal(ix.files['2026-11'].complete, true);
    assert.equal(ix.files['2026-11'].days['07'].status, 'closed');        // Saturday
    assert.equal(ix.files['2026-11'].days['02'].status, 'ok');
    const doc = decodeMonth(store.files.get('synthetic/EURUSD/2026-11.json.gz'));
    assert.equal(validateMonth(doc, { digits: 5 }).ok, true);
    assert.ok(JSON.parse(store.files.get('synthetic/symbols.json')).symbols.EURUSD.months === 1);
    assert.equal(store.files.has('synthetic/EURUSD/_lock.json'), false);
    calls = 0;
    const r2 = await runImport({ store, source: counting, symbols: ['EURUSD'], months: ['2026-10', '2026-11'], mode: 'daily', prefix: 'synthetic/', now: () => NOW, log: () => {} });
    assert.equal(r2.ok, true);
    assert.equal(r2.symbols.EURUSD.months['2026-11'].status, 'complete');
    assert.equal(calls, 1);                                              // only October, November is complete
  });
  it('respects an active lock of another run', async () => {
    const store = memStore();
    await store.put('synthetic/EURUSD/_lock.json', Buffer.from(JSON.stringify(makeLock('other', NOW))));
    const r = await runImport({ store, source: createSource('synthetic'), symbols: ['EURUSD'], months: ['2026-11'], mode: 'daily', prefix: 'synthetic/', now: () => NOW, log: () => {} });
    assert.equal(r.symbols.EURUSD.status, 'locked');
    assert.equal(store.files.has('synthetic/EURUSD/index.json'), false);
  });
  it('a real source never imports a symbol with enabled:false (licence gate)', async () => {
    const store = memStore();
    const real = { id: 'test', kind: 'real', supports: () => true, fetchDays: async () => { throw new Error('must not be called'); } };
    const r = await runImport({ store, source: real, symbols: ['EURUSD'], months: ['2026-11'], mode: 'daily', prefix: '', now: () => NOW, log: () => {} });
    assert.equal(r.ok, true); assert.equal(r.symbols.EURUSD.status, 'skipped'); assert.equal(store.files.size, 0);
  });
  it('a month failing the quality check is not uploaded and the run fails', async () => {
    const store = memStore();
    const broken = { id: 'b', kind: 'real', supports: () => true, fetchDays: async () => [[T0, 1.1, 1.0, 1.2, 1.1]] };
    const r = await runImport({ store, source: broken, symbols: ['EURUSD'], months: ['2026-11'], mode: 'daily', prefix: '', allowDisabled: true, now: () => NOW, log: () => {} });
    assert.equal(r.ok, false); assert.equal(r.symbols.EURUSD.months['2026-11'].status, 'rejected');
    assert.equal(store.files.has('EURUSD/2026-11.json.gz'), false); assert.equal(store.files.has('EURUSD/index.json'), false);
  });
  it('source errors are masked in the report', async () => {
    const store = memStore();
    const leaky = { id: 'l', kind: 'real', secrets: ['tok_ABCDEF123'], supports: () => true, fetchDays: async () => { throw new Error('denied for tok_ABCDEF123'); } };
    const r = await runImport({ store, source: leaky, symbols: ['EURUSD'], months: ['2026-11'], mode: 'daily', prefix: '', allowDisabled: true, now: () => NOW, log: () => {} });
    assert.equal(r.ok, false);
    assert.ok(!JSON.stringify(r).includes('tok_ABCDEF123'));
  });
  it('local store writes inside its folder only', async () => {
    const dir = tmp();
    const st = createLocalStore(dir);
    await st.put('A/b.json', Buffer.from('1'));
    assert.equal((await st.get('A/b.json')).toString(), '1');
    assert.equal(await st.get('A/none.json'), null);
    await assert.rejects(() => st.put('../escape.json', Buffer.from('x')));
    fs.rmSync(dir, { recursive: true, force: true });
  });
  it('custom-http parses JSON and CSV payloads', () => {
    assert.deepEqual(parseRowsPayload('{"rows":[[1793577600000,1,2,0.5,1.5]]}', 'application/json'), [[1793577600, 1, 2, 0.5, 1.5]]);
    assert.deepEqual(parseRowsPayload('time,open,high,low,close\n2026-11-02T00:00:00Z,1,2,0.5,1.5', 'text/csv'), [[1793577600, 1, 2, 0.5, 1.5]]);
  });
});

// ---------------------------------------------------------------- browser source
function archiveEnv(files, extra = {}) {
  const { S, C, win } = loadBt(['symbols', 'candles'], { TextDecoder });
  const code = fs.readFileSync('public/interface/backtest/js/bt-archive.js', 'utf8');
  vm.runInContext(code, win, { filename: 'bt-archive.js' });
  const A = win.WwBtArchive;
  let downloads = [];
  const src = A.createArchiveSource(Object.assign({
    userId: 'u1', indexedDB: null, now: () => NOW,
    download: (p) => { downloads.push(p); if (!files.has(p)) { const e = new Error('Object not found'); e.code = 'NOT_FOUND'; throw e; } return new Uint8Array(files.get(p)); },
    gunzip: (u8) => Promise.resolve(new Uint8Array(zlib.gunzipSync(Buffer.from(u8))))
  }, extra));
  return { A, S, C, src, downloads: () => downloads };
}

async function archiveFiles() {
  const store = memStore();
  await runImport({ store, source: createSource('synthetic'), symbols: ['EURUSD'], months: ['2026-11'], mode: 'backfill', prefix: '', now: () => NOW, log: () => {}, allowDisabled: true });
  return store.files;                                                    // same layout as the real archive (prefix '')
}

describe('bt-archive: ArchiveSource', () => {
  it('coverage comes from index.json; months decode to Minutes in points', async () => {
    const files = await archiveFiles();
    const { src, downloads } = archiveEnv(files);
    const cov = await src.coverage('EURUSD');
    assert.equal(cov.symbol, 'EURUSD'); assert.deepEqual(Array.from(cov.months), ['2026-11']); assert.ok(cov.firstT > 0 && cov.lastT > cov.firstT);
    const m = await src.getMonthMinutes('EURUSD', '2026-11');
    assert.ok(m.n > 20000); assert.ok(Number.isInteger(m.o[0]) && m.o[0] > 100000);
    assert.equal(src.isCached('EURUSD', '2026-11'), true);
    await src.getMonthMinutes('EURUSD', '2026-11');
    assert.equal(downloads().filter((p) => p.endsWith('.json.gz')).length, 1);   // memory LRU
    const rows = await src.getMonth('EURUSD', '2026-11');
    assert.ok(Math.abs(rows[0][1] - m.o[0] / 1e5) < 1e-9);
  });
  it('the same data the browser generates synthetically (one generator for both)', async () => {
    const files = await archiveFiles();
    const { src } = archiveEnv(files);
    const { S, C, Y, D } = loadBt(['symbols', 'candles', 'synthetic', 'data']);
    const syn = await D.createSyntheticSource({ seed: 1, now: () => NOW }).getMonthMinutes('EURUSD', '2026-11');
    const arc = await src.getMonthMinutes('EURUSD', '2026-11');
    assert.equal(arc.n, syn.n); assert.deepEqual(Array.from(arc.c.slice(0, 100)), Array.from(syn.c.slice(0, 100)));
    void S; void C; void Y;
  });
  it('a month outside the index is NOT_FOUND; a missing symbol probes as missing', async () => {
    const files = await archiveFiles();
    const { src } = archiveEnv(files);
    await assert.rejects(() => src.getMonthMinutes('EURUSD', '2026-09'), { code: 'NOT_FOUND' });
    const p = await src.probe('XAUUSD');
    assert.equal(p.state, 'missing');
    assert.equal((await src.probe('EURUSD')).state, 'ready');
  });
  it('a month file with other digits than the page is CORRUPT', async () => {
    const files = await archiveFiles();
    files.set('EURUSD/2026-11.json.gz', encodeMonth({ symbol: 'EURUSD', month: '2026-11', digits: 4, source: 'x', rows: [[T0, 1.1, 1.1, 1.1, 1.1]] }));
    const { src } = archiveEnv(files);
    await assert.rejects(() => src.getMonthMinutes('EURUSD', '2026-11'), { code: 'CORRUPT' });
  });
  it('catalog: ready / empty / closed', async () => {
    const files = await archiveFiles();
    assert.equal((await archiveEnv(files).src.catalog()).state, 'ready');
    assert.equal((await archiveEnv(new Map()).src.catalog()).state, 'empty');
    const closed = archiveEnv(new Map(), { download: () => { const e = new Error('forbidden'); e.code = 'FORBIDDEN'; throw e; } });
    assert.equal((await closed.src.catalog()).state, 'closed');
  });
  it('checks the session once and retries once on a permission answer', async () => {
    const files = await archiveFiles();
    let n = 0, sessions = 0;
    const sb = { auth: { getSession: () => { sessions++; return Promise.resolve({ data: { session: { access_token: 't' } } }); } } };
    const { src } = archiveEnv(files, {
      sb, download: (p) => { n++; if (n === 1) { const e = new Error('jwt expired'); e.code = 'FORBIDDEN'; throw e; } return new Uint8Array(files.get(p)); }
    });
    await src.coverage('EURUSD');
    assert.equal(sessions, 1); assert.equal(n, 2);
  });
  it('maps storage errors to codes', () => {
    const { A } = archiveEnv(new Map());
    assert.equal(A.errorCode({ status: 404 }), 'NOT_FOUND');
    assert.equal(A.errorCode({ message: 'Object not found' }), 'NOT_FOUND');
    assert.equal(A.errorCode({ statusCode: 403 }), 'FORBIDDEN');
    assert.equal(A.errorCode({ message: 'fetch failed' }), 'NETWORK');
  });
});
