// Execution lists: the model copies the rows, fill-pairs.ts pairs them (Add with AI)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { pairFills, readSide } from '../supabase/functions/_shared/fill-pairs.ts';
import { readExtraction } from '../supabase/functions/_shared/trade-extract.ts';

const read = (fills) => readExtraction(JSON.stringify({ screen: 'fills', trades: [], fills })).trades;

describe('fill-pairs: the words of a row', () => {
  it('bought / sold and opening / closing in several platforms and languages', () => {
    const cases = {
      'buy, in': [true, 'open'], 'sell, out': [false, 'close'], 'BUY TO OPEN': [true, 'open'], 'SELL TO CLOSE': [false, 'close'],
      'Close Long': [false, 'close'], 'Close Short': [true, 'close'], 'Open Long': [true, 'open'], 'Open Short': [false, 'open'],
      'Sell Exit': [false, 'close'], 'Buy Entry': [true, 'open'], BOT: [true, null], SLD: [false, null], BTO: [true, 'open'], STC: [false, 'close'],
      'SATIŞ': [false, null], 'Alış': [true, null], Verkauf: [false, null], 'Sell short': [false, 'open'], 'Buy to cover': [true, 'close'],
      'Закрыть лонг': [false, 'close'], 'Открыть лонг': [true, 'open'], Продажа: [false, null], '平多': [false, 'close'], '开空': [false, 'open'], '新規 買': [true, 'open'], '決済 売': [false, 'close'], 'Kapanış Satış': [false, 'close'],
    };
    for (const [words, [buy, effect]] of Object.entries(cases)) assert.deepEqual(readSide(words, 1), { buy, effect }, words);
  });
  it('no word: the sign of the size, otherwise unknown', () => {
    assert.equal(readSide('', -2).buy, false);
    assert.equal(readSide(undefined, 2).buy, true);
    assert.equal(readSide('', null).buy, null);
  });
});

describe('fill-pairs: pairing', () => {
  it('options bought and sold are LONG, newest row first (thinkorswim)', () => {
    const t = read([
      { symbol: 'NVDA 17MAY24 795P', side: 'SELL TO CLOSE', lot: -1, unit: 'contracts', price: 0.48, time: '2024-05-13 09:59' },
      { symbol: 'NVDA 17MAY24 795P', side: 'BUY TO OPEN', lot: 1, unit: 'contracts', price: 0.63, time: '2024-05-13 09:57' },
    ]);
    assert.equal(t.length, 1);
    assert.deepEqual([t[0].direction, t[0].entry, t[0].exit, t[0].status, t[0].close_time, t[0].uncertain],
      ['LONG', 0.63, 0.48, 'closed', '2024-05-13 09:59', []]);
  });
  it('several positions of one symbol: the closing row takes the open row of its size (MetaTrader deals)', () => {
    const t = read([
      { symbol: 'EURUSD', side: 'buy, in', lot: 0.57, price: 1.12, time: '2026-06-26 16:54' },
      { symbol: 'EURUSD', side: 'sell, in', lot: 1, price: 1.13, time: '2026-06-26 16:55' },
      { symbol: 'EURUSD', side: 'buy, in', lot: 1, price: 1.14, time: '2026-06-26 16:56' },
      { symbol: 'EURUSD', side: 'sell, out', lot: 1, price: 1.15, time: '2026-06-26 17:00', pnl: 1000 },
      { symbol: 'EURUSD', side: 'sell, out', lot: 0.57, price: 1.16, time: '2026-06-26 17:05', pnl: 2280 },
    ]);
    assert.deepEqual(t.filter((x) => x.status === 'closed').map((x) => [x.direction, x.lot, x.entry, x.exit, x.pnl]),
      [['LONG', 1, 1.14, 1.15, 1000], ['LONG', 0.57, 1.12, 1.16, 2280]]);
    assert.deepEqual(t.filter((x) => x.status === 'open').map((x) => [x.direction, x.entry]), [['SHORT', 1.13]]);
  });
  it('one opening closed in steps is one trade: average exit, summed P&L and fees', () => {
    const t = read([
      { symbol: 'ES', side: 'Buy Entry', lot: 3, price: 100, time: '2026-06-01 10:00', fee: -3 },
      { symbol: 'ES', side: 'Sell Exit', lot: 1, price: 101, time: '2026-06-01 10:05', pnl: 50, fee: -1 },
      { symbol: 'ES', side: 'Sell Exit', lot: 2, price: 104, time: '2026-06-01 10:09', pnl: 400, fee: -2 },
    ]);
    assert.equal(t.length, 1);
    assert.deepEqual([t[0].lot, t[0].entry, t[0].exit, t[0].pnl, t[0].commission, t[0].close_time], [3, 100, 103, 450, -6, '2026-06-01 10:09']);
  });
  it('several fills on each side without open/close words: paired in time, side marked', () => {
    const t = read([
      { symbol: 'LTCUSDT', side: 'Sell', lot: 2, price: 76, time: '2026-06-01 11:00' },
      { symbol: 'LTCUSDT', side: 'Buy', lot: 1, price: 75, time: '2026-06-01 10:01' },
      { symbol: 'LTCUSDT', side: 'Buy', lot: 1, price: 74, time: '2026-06-01 10:00' },
    ]);
    assert.equal(t.length, 1);
    assert.deepEqual([t[0].direction, t[0].lot, t[0].entry, t[0].exit, t[0].uncertain], ['LONG', 2, 74.5, 76, ['direction']]);
  });
  it('a close without its opening keeps exit and P&L; a realized P&L alone marks a close', () => {
    const t = read([
      { symbol: 'SNXUSDT', side: 'Sell', lot: 10, price: 2.5, time: '2026-06-01 11:00', pnl: 4 },
      { symbol: 'AAVEUSDT', side: 'Close Short', lot: 1, price: 90, time: '2026-06-01 10:00' },
    ]);
    assert.deepEqual(t.map((x) => [x.symbol, x.direction, x.entry, x.exit, x.pnl]),
      [['AAVEUSDT', 'SHORT', null, 90, null], ['SNXUSDT', 'LONG', null, 2.5, 4]]);
  });
  it('turning a position around closes it and opens the rest', () => {
    const t = pairFills([
      { symbol: 'NQ', buy: true, effect: null, qty: 1, price: 10, time: '2026-06-01 10:00', pnl: null, fee: null, unit: null },
      { symbol: 'NQ', buy: false, effect: null, qty: 3, price: 12, time: '2026-06-01 10:10', pnl: null, fee: null, unit: null },
    ]);
    assert.deepEqual(t.map((x) => [x.status, x.direction, x.lot, x.entry]), [['closed', 'LONG', 1, 10], ['open', 'SHORT', 2, 12]]);
  });
  it('same second: the row with a P&L closes, the one with an empty P&L opens (MotiveWave)', () => {
    const t = read([
      { symbol: 'ESU9', side: 'BOT', lot: 1, price: 3012, time: '2026-07-30 15:36:53', pnl: -25 },
      { symbol: 'ESU9', side: 'SLD', lot: 1, price: 3011.5, time: '2026-07-30 15:36:28', pnl: -25 },
      { symbol: 'ESU9', side: 'SLD', lot: 1, price: 3011.5, time: '2026-07-30 15:36:28' },
      { symbol: 'ESU9', side: 'BOT', lot: 1, price: 3012, time: '2026-07-30 15:35:55' },
    ]);
    assert.deepEqual(t.map((x) => [x.direction, x.entry, x.exit, x.pnl, x.close_time, x.uncertain]),
      [['LONG', 3012, 3011.5, -25, '2026-07-30 15:36', []], ['SHORT', 3011.5, 3012, -25, '2026-07-30 15:36', []]]);
  });
  it('a close larger than the openings in view keeps its own size (Binance)', () => {
    const t = read([
      { symbol: 'ETCUSDT', side: 'Close Long', lot: 11, price: 5.349, time: '2026-06-01 19:23:44', pnl: -0.792 },
      { symbol: 'ETCUSDT', side: 'Open Long', lot: 10.84, price: 5.421, time: '2026-06-01 10:53:13', pnl: 0 },
    ]);
    assert.deepEqual(t.map((x) => [x.lot, x.entry, x.exit, x.status]), [[11, 5.421, 5.349, 'closed']]);
  });
  it('a result misread onto an opening row: two closing rows in a row are one trade (tastytrade)', () => {
    const t = read([
      { symbol: 'M6AM3', side: 'Bought 1', lot: 1, price: 0.6671, time: '2023-03-27 18:17', pnl: -2 },
      { symbol: 'M6AM3', side: 'Sold 1', lot: -1, price: 0.6669, time: '2023-03-27 18:17', pnl: -2 },
      { symbol: 'M6AM3', side: 'Sold 1', lot: -1, price: 0.6669, time: '2023-03-27 18:15', pnl: -2 },
      { symbol: 'M6AM3', side: 'Bought 1', lot: 1, price: 0.6671, time: '2023-03-27 18:15', pnl: 0 },
    ]);
    assert.deepEqual(t.map((x) => [x.direction, x.entry, x.exit, x.pnl, x.close_time]),
      [['LONG', 0.6671, 0.6669, -2, '2023-03-27 18:15'], ['SHORT', 0.6669, 0.6671, -2, '2023-03-27 18:17']]);
  });
  it('a result of 0 on the price of the open row is a close; elsewhere a row without a result opens', () => {
    const even = read([
      { symbol: 'ES', side: 'SLD', lot: 1, price: 5000, time: '2026-06-01 10:09', pnl: 50 },
      { symbol: 'ES', side: 'BOT', lot: 1, price: 4999, time: '2026-06-01 10:07', pnl: 0 },
      { symbol: 'ES', side: 'SLD', lot: 1, price: 4990, time: '2026-06-01 10:05', pnl: 0 },
      { symbol: 'ES', side: 'BOT', lot: 1, price: 4990, time: '2026-06-01 10:00', pnl: 0 },
    ]);
    assert.deepEqual(even.map((x) => [x.direction, x.entry, x.exit, x.pnl]), [['LONG', 4990, 4990, 0], ['LONG', 4999, 5000, 50]]);
  });
  it('no open/close words and no results: a list that only ends flat without its oldest row starts inside a trade', () => {
    const t = read([
      { symbol: 'MESZ6', side: 'SELL', lot: 1, price: 7877.75, time: '2026-10-06 12:29:13' },
      { symbol: 'MESZ6', side: 'BUY', lot: 1, price: 7875.75, time: '2026-10-06 12:27:06' },
      { symbol: 'MESZ6', side: 'BUY', lot: 1, price: 7882.25, time: '2026-10-06 11:15:50' },
      { symbol: 'MESZ6', side: 'SELL', lot: 1, price: 7888.25, time: '2026-10-06 11:15:35' },
      { symbol: 'MESZ6', side: 'BUY', lot: 1, price: 7892.5, time: '2026-10-06 10:31:12' },
    ]);
    assert.deepEqual(t.map((x) => [x.direction, x.entry, x.exit, x.uncertain]), [
      ['SHORT', null, 7892.5, ['direction']], ['SHORT', 7888.25, 7882.25, ['direction']], ['LONG', 7875.75, 7877.75, ['direction']]]);
    // an even list is read as it stands
    const flat = read([
      { symbol: 'MESZ6', side: 'SELL', lot: 1, price: 7888.25, time: '2026-10-06 11:15:35' },
      { symbol: 'MESZ6', side: 'BUY', lot: 1, price: 7892.5, time: '2026-10-06 10:31:12' },
    ]);
    assert.deepEqual(flat.map((x) => [x.direction, x.entry, x.exit]), [['LONG', 7892.5, 7888.25]]);
  });
  it('no times: the open/close words give the order of the list', () => {
    const t = read([
      { symbol: 'ES', side: 'Buy Exit', lot: 1, price: 1889.75 }, { symbol: 'ES', side: 'Sell Entry', lot: 1, price: 1889.5 },
      { symbol: 'ES', side: 'Sell Exit', lot: 1, price: 1889.5 }, { symbol: 'ES', side: 'Buy Entry', lot: 1, price: 1889.75 },
    ]);
    assert.deepEqual(t.map((x) => [x.direction, x.entry, x.exit]), [['LONG', 1889.75, 1889.5], ['SHORT', 1889.5, 1889.75]]);
  });
});

describe('fill-pairs: a list that does not end flat', () => {
  it('a close seconds later beats one weeks later (TradeStation)', () => {
    const f = (buy, price, time) => ({ symbol: 'M6AM23', buy, effect: null, qty: 1, price, time, pnl: null, fee: null, unit: 'contracts' });
    const r = pairFills([f(true, 0.6688, '2023-04-02 22:56:19'), f(false, 0.6687, '2023-04-02 22:56:38'), f(true, 0.6624, '2023-04-28 11:38:17')]);
    assert.deepEqual(r.map((t) => [t.direction, t.status, t.entry, t.exit]), [['LONG', 'closed', 0.6688, 0.6687], ['LONG', 'open', 0.6624, null]]);
  });
});

// Random flat-to-flat episodes on a one-way account, each in its own price band so that every returned trade can be
// traced back. Whatever the split into fills, the listing order or the kind of hint: side, size, average prices and
// result of every fully visible episode must come out. (Left out: lists nobody could read, such as no times and no words.)
describe('fill-pairs: random episodes', () => {
  it('pairs 4,000 generated lists exactly', () => {
    let seed = 20261216;
    const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    const pad = (n) => String(n).padStart(2, '0');
    const split = (total) => { const parts = []; let left = total; while (left > 0) { const x = rnd() < 0.6 ? left : ri(1, left); parts.push(x); left -= x; } return parts; };
    let checked = 0;
    for (let i = 0; i < 4000; i++) {
      const mode = ['hard', 'soft', 'none'][i % 3], withTime = rnd() < 0.8, newestFirst = rnd() < 0.7, sameSecond = rnd() < 0.3;
      const fills = [], truth = [];
      let t = 36000;
      for (let k = 0, n = ri(1, 5); k < n; k++) {
        const long = rnd() < 0.5, q = ri(1, 4), base = 1000 * (k + 1), o = split(q), c = split(q);
        const time = () => { t += sameSecond && rnd() < 0.4 ? 0 : ri(1, 90); return withTime ? `2026-06-01 ${pad(Math.floor(t / 3600))}:${pad(Math.floor(t / 60) % 60)}:${pad(t % 60)}` : null; };
        const first = fills.length;
        let entry = 0, exit = 0, pnl = 0;
        o.forEach((x) => { const p = base + ri(0, 40) / 4; entry += p * x / q; fills.push({ symbol: 'ES', buy: long, effect: mode === 'hard' ? 'open' : null, qty: x, price: p, time: time(), pnl: mode === 'soft' && rnd() < 0.5 ? 0 : null, fee: null, unit: null, ep: k }); });
        c.forEach((x) => { const p = base + 100 + ri(0, 40) / 4, r = ri(1, 50) * (rnd() < 0.5 ? -1 : 1); exit += p * x / q; pnl += r; fills.push({ symbol: 'ES', buy: !long, effect: mode === 'hard' ? 'close' : null, qty: x, price: p, time: time(), pnl: mode === 'none' ? null : r, fee: null, unit: null, ep: k }); });
        truth.push({ long, q, entry, exit, pnl, first });
      }
      const cut = rnd() < 0.3 ? ri(1, Math.min(3, fills.length - 1)) : 0;
      if (mode === 'none' && (cut || sameSecond || !withTime && !newestFirst)) continue;   // nothing tells the order or the start
      if (!withTime && (cut || mode === 'soft' && !newestFirst)) continue;
      if (cut && sameSecond) continue;
      const shown = fills.slice(cut);
      const got = pairFills((newestFirst ? shown.slice().reverse() : shown).map(({ ep, ...f }) => f));
      checked++;
      truth.forEach((tr, e) => {
        if (tr.first < cut) return;                                                         // partly or fully off screen
        const mine = got.filter((x) => Math.floor((x.entry ?? x.exit) / 1000) - 1 === e);
        const lot = mine.reduce((a, x) => a + x.lot, 0), where = `run ${i} (${mode}) episode ${e}`;
        assert.ok(mine.length && mine.every((x) => x.status === 'closed' && x.entry !== null && x.direction === (tr.long ? 'LONG' : 'SHORT')), where + ': side or pairing');
        assert.ok(Math.abs(lot - tr.q) < 1e-6, where + ': size');
        assert.ok(Math.abs(mine.reduce((a, x) => a + x.lot * x.entry, 0) / lot - tr.entry) < 1e-6 && Math.abs(mine.reduce((a, x) => a + x.lot * x.exit, 0) / lot - tr.exit) < 1e-6, where + ': prices');
        if (mode !== 'none') assert.equal(mine.reduce((a, x) => a + (x.pnl || 0), 0), tr.pnl, where + ': result');
      });
    }
    assert.ok(checked > 2500, 'most lists are checked: ' + checked);
  });
});
