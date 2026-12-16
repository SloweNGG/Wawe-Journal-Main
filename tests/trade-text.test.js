// AI'a gitmeden okunan yazılar (public/interface/quick-add/js/trade-text.js): tam anlaşılan okunur, gerisi AI'a kalır
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = {};
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('public/interface/quick-add/js/trade-text.js', 'utf8'), ctx);
const parse = (s, o = {}) => JSON.parse(JSON.stringify(ctx.WwTradeText.parse(s, { today: '2026-12-16', ...o })));
const one = (s, o) => { const r = parse(s, o); assert.ok(r && r.length === 1, 'not read: ' + s); return r[0]; };
const pick = (t) => [t.symbol, t.direction, t.lot, t.entry, t.exit, t.sl, t.tp];

describe('trade-text: sentences read without AI', () => {
  const cases = [
    ["Altın 0.5 lot long, 2350'den girdim 2365'te kapattım, stop 2340", ['XAUUSD', 'LONG', 0.5, 2350, 2365, 2340, null]],
    ['Gold 0.5 lot long, in at 2350, out at 2365, stop 2340', ['XAUUSD', 'LONG', 0.5, 2350, 2365, 2340, null]],
    ['Gold 0,5 Lot Kauf, Einstieg 2350, Ausstieg 2365, Stop 2340', ['XAUUSD', 'LONG', 0.5, 2350, 2365, 2340, null]],
    ['EURUSD short 1 lot 1.0850 1.0830 sl 1.0870 tp 1.0800', ['EURUSD', 'SHORT', 1, 1.085, 1.083, 1.087, 1.08]],
    ['eur/usd sell 0,10 lot giriş 1,0850 çıkış 1,0830', ['EURUSD', 'SHORT', 0.1, 1.085, 1.083, null, null]],
    ['BTCUSDT long 0.02 lot entry 65000 exit 65400', ['BTCUSDT', 'LONG', 0.02, 65000, 65400, null, null]],
    ['NAS100 SHORT 2 LOT GİRİŞ 21500 ÇIKIŞ 21450', ['NAS100', 'SHORT', 2, 21500, 21450, null, null]],
    ['USDJPY long 0.2 lot entry 154.200 exit 154.550', ['USDJPY', 'LONG', 0.2, 154.2, 154.55, null, null]],
    ['altın long giriş 2350 stop 2340 hedef 2380', ['XAUUSD', 'LONG', null, 2350, null, 2340, 2380]],
    ['gold long 2350 entry 2365 exit 2340 sl', ['XAUUSD', 'LONG', null, 2350, 2365, 2340, null]],
  ];
  for (const [text, want] of cases) it(text, () => assert.deepEqual(pick(one(text)), want));

  it('days, commission, recent symbols and one trade per line', () => {
    assert.equal(one('dün altın long 1 lot giriş 2350 çıkış 2360').close_time, '2026-12-15');
    assert.equal(one('15.12.2026 gold long 1 lot entry 2350 exit 2360').close_time, '2026-12-15');
    assert.equal(one('gold long 1 lot entry 2350 exit 2360').close_time, null);
    assert.equal(one('gold long 1 lot entry 2350 exit 2360 commission 7').commission, 7);
    assert.equal(parse('THYAO long 10 lot giriş 300 çıkış 310'), null);
    assert.equal(one('THYAO long 10 lot giriş 300 çıkış 310', { recentSymbols: ['THYAO'] }).symbol, 'THYAO');
    assert.equal(parse('gold long 1 lot entry 2350 exit 2360\neurusd short 1 lot entry 1.0850 exit 1.0830').length, 2);
    assert.equal(parse('gold long 1 lot entry 2350 exit 2360\nbugün kötüydüm'), null);
  });
});

describe('trade-text: anything unclear is left to the AI', () => {
  const unclear = [
    'altın 2350 2365',                                    // yön yok
    'altın long 0.5 2350 2365',                           // 0.5 etiketsiz
    'bitcoin long 1 lot giriş 67.500 çıkış 68.200',       // 67.5 mi 67500 mü
    'gold long then short 1 lot entry 2350 exit 2360',
    'gold and eurusd long 1 lot entry 2350 exit 2360',
    'gold long 1 lot entry 2350 exit 2360 made 50 dollars',
    'gold long 1 lot entry 2350 stop 2360',               // stop yanlış tarafta
    'gold long 1 lot entry 2350 exit 236',                // eksik hane
    'gold long 1 lot entry 2350 exit 2360 exit 2370',     // kısmi kapanış
    'gold long 1 lot 2350 2360 2370',
    '03/04/2026 gold long 1 lot entry 2350 exit 2360',    // gün/ay belirsiz
    '31.02.2026 gold long 1 lot entry 2350 exit 2360',
    'gram altın long 1 lot giriş 2350 çıkış 2360',
    '2340 stop 2365 hedef gold long entry 2350',
    'not gold long 1 lot entry 2350',
    'constructor long 1 lot entry 2350', '', '   ',
  ];
  for (const s of unclear) it(JSON.stringify(s), () => assert.equal(parse(s), null));
});

describe('trade-text: pasted tables', () => {
  const t = (s) => ctx.WwTradeText.looksLikeTable(s);
  it('tab, semicolon and comma tables; sentences are not tables', () => {
    assert.equal(t('Symbol\tType\tVolume\tPrice\nXAUUSD\tbuy\t1\t2350'), true);
    assert.equal(t('Symbol;Type;Volume;Price\nXAUUSD;buy;1;2350\n'), true);
    assert.equal(t('gold long, in at 2350, out at 2365, stop 2340'), false);
    assert.equal(t('gold long 1 lot\neurusd short'), false);
  });
});

describe('trade-text: last check of what the AI read', () => {
  const check = (tr, instrument = 'forex') => JSON.parse(JSON.stringify(ctx.WwTradeText.check(tr, { instrument, today: '2026-12-16' })));
  const base = { symbol: 'EURUSD', direction: 'LONG', status: 'closed', lot: 1, unit: 'lots', entry: 1.08, exit: 1.09, pnl: 1000 };

  it('units and money become a lot size; a stake does not', () => {
    assert.equal(check({ ...base, lot: 10000, unit: 'units' }).trade.lot, 0.1);
    assert.equal(check({ ...base, symbol: 'XAUUSD', lot: 50, unit: 'units' }, 'gold').trade.lot, 0.5);
    assert.equal(check({ ...base, symbol: 'AAPL', lot: 50, unit: 'units' }, 'other').trade.lot, 50);
    const usdt = check({ ...base, symbol: 'BTCUSDT', lot: 6500, unit: 'money', entry: 65000, exit: 66000 }, 'crypto');
    assert.equal(usdt.trade.lot, 0.1);
    assert.equal(usdt.size, 'money');
    assert.deepEqual(check({ ...base, lot: 25, unit: 'money' }).missing, ['lot']);
  });

  it('a gross P&L becomes net only when the screen says the costs stand beside it', () => {
    const r = check({ ...base, pnl: 100, pnl_net: false, commission: -7, swap: -1 }).trade;
    assert.equal(r.pnl, 92);
    assert.equal(r.gross_pnl, 100);
    assert.equal(check({ ...base, pnl: 100, commission: -7 }).trade.pnl, 100);
    assert.equal(check({ ...base, pnl: 100, commission: -7, pnl_net: true }).trade.pnl, 100);
  });

  it('contradictions are marked, never corrected', () => {
    const wrongSide = check({ ...base, direction: 'SHORT' });
    assert.deepEqual(wrongSide.flags, ['direction']);
    assert.equal(wrongSide.trade.direction, 'SHORT');
    assert.deepEqual(check({ ...base, exit: 1.0801, pnl: -3, commission: -7 }).flags, []);      // costs explain a small loss
    assert.deepEqual(check({ ...base, sl: 1.1, tp: 1.07 }).flags, ['sl', 'tp']);
    assert.deepEqual(check({ ...base, sl: 1.085 }).flags, []);                                    // stop moved into profit
    assert.deepEqual(check({ ...base, exit: 10.9, pnl: null }).flags, ['exit']);
    assert.deepEqual(check({ ...base, close_time: '2027-01-02 10:00' }).flags, ['close_time']);
    assert.deepEqual(check({ ...base, open_time: '2026-12-02 10:00', close_time: '2026-12-01 10:00' }).flags, ['close_time']);
    assert.deepEqual(check(base).flags, []);
  });

  it('says what is missing; an open position needs no exit', () => {
    assert.deepEqual(check({ symbol: 'AUDJPY', direction: 'LONG', status: 'closed', lot: 0.1, pnl: 0.77 }).missing, ['entry', 'exit']);
    const open = check({ symbol: 'EURUSD', direction: 'LONG', status: 'open', lot: 1, entry: 1.08, exit: null });
    assert.equal(open.open, true);
    assert.deepEqual(open.missing, []);
    assert.equal(check({ ...base, status: null, exit: null }).open, true);
    assert.equal(check({ ...base, exit: null }).open, false);
  });
});
