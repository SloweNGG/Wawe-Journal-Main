// Share card (public/components/share-card/share-card.js): verified badge rules, R multiple, privacy modes
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function load() {
  const win = { Math, Number, String, Array, Object, JSON, isFinite, Date, RegExp, Promise };
  win.window = win; win.globalThis = win;
  vm.createContext(win);
  vm.runInContext(fs.readFileSync('public/components/share-card/share-card.js', 'utf8'), win, { filename: 'share-card.js' });
  return win.WwShareCard;
}
const SC = load();
const plain = (x) => JSON.parse(JSON.stringify(x));
const T = (o) => Object.assign({ symbol: 'EURUSD', direction: 'LONG', entry_price: 1.1, exit_price: 1.102, stop_loss: 1.099, pnl: 200, trade_date: '2026-11-30T10:00:00Z' }, o);

describe('share card: verified badge', () => {
  it('only broker-synced trades are verified', () => {
    assert.equal(SC.verifiedPlatform(T({ platform_source: 'ctrader' })), 'ctrader');
    assert.equal(SC.verifiedPlatform(T({ platform_source: 'MT5' })), 'mt5');
    assert.equal(SC.verifiedPlatform(T({ platform_source: 'mt4' })), 'mt4');
    for (const s of [null, '', 'manual', 'csv', 'backtest', 'ai']) assert.equal(SC.verifiedPlatform(T({ platform_source: s })), null, String(s));
    assert.equal(SC.prepareTrade(T({ platform_source: 'ctrader' })).verifiedLabel, 'cTrader');
    assert.equal(SC.prepareTrade(T({ platform_source: null })).verifiedLabel, null);
  });
  it('a day is verified only when every closed trade is broker-synced', () => {
    assert.equal(SC.prepareDay([T({ platform_source: 'mt5' }), T({ platform_source: 'mt5' })], '2026-11-30').verifiedLabel, 'MT5');
    assert.equal(SC.prepareDay([T({ platform_source: 'mt5' }), T({ platform_source: 'ctrader' })], '2026-11-30').verifiedLabel, 'Broker');
    assert.equal(SC.prepareDay([T({ platform_source: 'mt5' }), T({ platform_source: null })], '2026-11-30').verifiedLabel, null);
    // an open manual trade does not break the badge (only closed trades are on the card)
    assert.equal(SC.prepareDay([T({ platform_source: 'ctrader' }), T({ platform_source: null, exit_price: null })], 'd').verifiedLabel, 'cTrader');
  });
});

describe('share card: R multiple and pips', () => {
  it('R = move / risk in the trade direction', () => {
    assert.equal(SC.rMultiple(T()), 2);                                              // +20 pips / 10 pips risk
    assert.equal(SC.rMultiple(T({ direction: 'SHORT', entry_price: 1.1, stop_loss: 1.101, exit_price: 1.0975 })), 2.5);
    assert.equal(SC.rMultiple(T({ exit_price: 1.0995 })), -0.5);
  });
  it('no R without a usable stop', () => {
    assert.equal(SC.rMultiple(T({ stop_loss: null })), null);
    assert.equal(SC.rMultiple(T({ stop_loss: 0 })), null);
    assert.equal(SC.rMultiple(T({ stop_loss: 1.1 })), null);                         // stop at entry
    assert.equal(SC.rMultiple(T({ stop_loss: 1.2 })), null);                         // stop on the wrong side
    assert.equal(SC.prepareTrade(T({ stop_loss: null })).modes.r, false);
  });
  it('pips for forex (JPY quote 0.01), points otherwise', () => {
    assert.deepEqual(plain(SC.pipMove(T())), { value: 20, unit: 'pips' });
    assert.deepEqual(plain(SC.pipMove(T({ symbol: 'USDJPY', entry_price: 150.1, exit_price: 150.55 }))), { value: 45, unit: 'pips' });
    assert.deepEqual(plain(SC.pipMove(T({ symbol: 'XAUUSD', direction: 'SHORT', entry_price: 2400.5, exit_price: 2390.25 }))), { value: 10.25, unit: 'points' });
  });
  it('open trades cannot be shared', () => {
    assert.equal(SC.prepareTrade(T({ exit_price: null })), null);
    assert.equal(SC.prepareDay([T({ exit_price: null })], 'd'), null);
  });
});

describe('share card: privacy modes', () => {
  const money = (n) => (n >= 0 ? '+' : '-') + '$' + Math.abs(n).toFixed(2);
  it('amount mode shows money; R and pips modes never do', () => {
    const d = SC.prepareTrade(T({ pnl: 420.5 }));
    assert.equal(SC.headline(d, 'amount', money), '+$420.50');
    assert.equal(SC.headline(d, 'r', money), '+2.00R');
    assert.equal(SC.headline(d, 'pips', money), '+20 pips');
    assert.ok(!/\$/.test(SC.headline(d, 'r', money)) && !/\$/.test(SC.headline(d, 'pips', money)));
  });
  it('day: R only when every trade has R; pips mode is the win rate', () => {
    const day = SC.prepareDay([T({ pnl: 200 }), T({ pnl: -100, exit_price: 1.0995 }), T({ pnl: 50, exit_price: 1.1005 })], '2026-11-30');
    assert.equal(day.count, 3); assert.equal(day.wins, 2); assert.equal(day.losses, 1); assert.equal(day.winRate, 67);
    assert.equal(day.pnl, 150); assert.equal(day.r, 2); assert.equal(day.modes.r, true);
    assert.equal(SC.headline(day, 'pips'), '67%');
    assert.equal(SC.headline(day, 'r'), '+2.00R');
    const noR = SC.prepareDay([T(), T({ stop_loss: null })], 'd');
    assert.equal(noR.r, null); assert.equal(noR.modes.r, false);
    assert.equal(SC.headline(noR, 'r', money), money(noR.pnl));                     // falls back, the UI disables the mode
  });
  it('sizes are 1200x630 and 1080x1080', () => {
    assert.deepEqual(plain(SC.SIZES), { wide: { w: 1200, h: 630 }, square: { w: 1080, h: 1080 } });
  });
});

describe('share card: price display', () => {
  it('prices are shown without float noise', () => {
    const d = SC.prepareTrade(T({ exit_price: 1.1099999999999999, entry_price: 1.1 }));
    assert.equal(d.exit, 1.11);
    assert.deepEqual(plain(SC.pipMove(T({ entry_price: 1.1, exit_price: 1.1099999999999999 }))), { value: 100, unit: 'pips' });
  });
});
