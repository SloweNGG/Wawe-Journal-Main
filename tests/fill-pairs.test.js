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
  it('no times: the open/close words give the order of the list', () => {
    const t = read([
      { symbol: 'ES', side: 'Buy Exit', lot: 1, price: 1889.75 }, { symbol: 'ES', side: 'Sell Entry', lot: 1, price: 1889.5 },
      { symbol: 'ES', side: 'Sell Exit', lot: 1, price: 1889.5 }, { symbol: 'ES', side: 'Buy Entry', lot: 1, price: 1889.75 },
    ]);
    assert.deepEqual(t.map((x) => [x.direction, x.entry, x.exit]), [['LONG', 1889.75, 1889.5], ['SHORT', 1889.5, 1889.75]]);
  });
});
