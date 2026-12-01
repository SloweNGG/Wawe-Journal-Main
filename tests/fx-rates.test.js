// Cross-pair P&L conversion (public/interface/shared/fx-rates.js, window.WwFx)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const SRC = fs.readFileSync('public/interface/shared/fx-rates.js', 'utf8');
function load({ stored = null, currency = '$', fetchImpl } = {}) {
  const mem = { ww_currency: currency };
  if (stored) mem.ww_fx_rates_v1 = JSON.stringify(stored);
  const win = {
    Math, Number, String, Array, Object, JSON, isFinite, Date, RegExp, Promise, setTimeout, clearTimeout,
    localStorage: { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } },
    navigator: { onLine: true }, location: { search: '', protocol: 'https:' }
  };
  if (fetchImpl) win.fetch = fetchImpl;
  win.window = win; win.globalThis = win;
  vm.createContext(win);
  vm.runInContext(SRC, win, { filename: 'fx-rates.js' });
  return { Fx: win.WwFx, mem };
}
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`);

describe('WwFx: pairs and currencies', () => {
  const { Fx } = load();
  it('parses forex pairs with broker suffixes and rejects metals, crypto, indices', () => {
    assert.deepEqual({ ...Fx.parseForexPair('EURJPY') }, { base: 'EUR', quote: 'JPY' });
    assert.deepEqual({ ...Fx.parseForexPair('gbpjpy.r') }, { base: 'GBP', quote: 'JPY' });
    assert.deepEqual({ ...Fx.parseForexPair('EUR/GBP') }, { base: 'EUR', quote: 'GBP' });
    assert.deepEqual({ ...Fx.parseForexPair('AUDCADm') }, { base: 'AUD', quote: 'CAD' });
    for (const s of ['XAUUSD', 'BTCUSD', 'EURUSDT', 'US30', 'NAS100', 'GER40', '', null]) assert.equal(Fx.parseForexPair(s), null, String(s));
  });
  it('normalizes currency symbols', () => {
    assert.equal(Fx.normalizeCurrencyCode('€'), 'EUR');
    assert.equal(Fx.normalizeCurrencyCode('₺'), 'TRY');
    assert.equal(Fx.normalizeCurrencyCode('£'), 'GBP');
    assert.equal(Fx.normalizeCurrencyCode('chf'), 'CHF');
    assert.equal(Fx.normalizeCurrencyCode(''), 'USD');
  });
});

describe('WwFx: toAccountPnL', () => {
  it('quote currency = account currency: unchanged (EURUSD on a USD account)', () => {
    const { Fx } = load();
    assert.equal(Fx.toAccountPnL(120, 'EURUSD', 1.1, 'USD'), 120);
  });
  it('base currency = account currency: divided by the exit price (USDJPY on USD, EURUSD on EUR)', () => {
    const { Fx } = load();
    near(Fx.toAccountPnL(15000, 'USDJPY', 150, 'USD'), 100);
    near(Fx.toAccountPnL(110, 'EURUSD', 1.1, 'EUR'), 100);
  });
  it('cross pair on a USD account uses the rate table (EURJPY: JPY → USD, not 150x)', () => {
    const { Fx } = load();
    const usd = Fx.toAccountPnL(15450, 'EURJPY', 165, 'USD');
    near(usd, 15450 / Fx.DEFAULT_PER_USD.JPY, 1e-9);
    assert.ok(usd > 90 && usd < 110);
  });
  it('cross pair on EUR, GBP and TRY accounts', () => {
    const { Fx } = load();
    const R = Fx.DEFAULT_PER_USD;
    near(Fx.toAccountPnL(100, 'GBPUSD', 1.27, 'EUR'), 100 * R.EUR, 1e-9);           // USD → EUR
    near(Fx.toAccountPnL(100, 'EURJPY', 165, 'GBP'), 100 * R.GBP / R.JPY, 1e-9);    // JPY → GBP
    near(Fx.toAccountPnL(10, 'AUDCAD', 0.9, 'TRY'), 10 * R.TRY / R.CAD, 1e-9);       // CAD → TRY
  });
  it('the account currency comes from ww_currency when not given', () => {
    const { Fx } = load({ currency: '€' });
    assert.equal(Fx.accountCurrencyCode(), 'EUR');
    near(Fx.toAccountPnL(110, 'EURUSD', 1.1), 100);
  });
  it('non-forex symbols and zero stay as they are', () => {
    const { Fx } = load();
    assert.equal(Fx.toAccountPnL(55, 'XAUUSD', 2400, 'EUR'), 55);
    assert.equal(Fx.toAccountPnL(0, 'EURJPY', 165, 'USD'), 0);
  });
});

describe('WwFx: rate cache', () => {
  it('uses fresh stored rates over the built-in table', () => {
    const { Fx } = load({ stored: { base: 'USD', ts: Date.now(), rates: { JPY: 100 } } });
    near(Fx.toAccountPnL(1000, 'EURJPY', 160, 'USD'), 10);
  });
  it('a fresh cache makes no network request; a stale one refreshes and stores', async () => {
    let calls = 0;
    const fetchImpl = () => { calls++; return Promise.resolve({ ok: true, json: () => Promise.resolve({ rates: { JPY: 200, EUR: 0.5 } }) }); };
    const fresh = load({ stored: { base: 'USD', ts: Date.now(), rates: { JPY: 100 } }, fetchImpl });
    await fresh.Fx.refreshIfStale();
    assert.equal(calls, 0);
    const stale = load({ stored: { base: 'USD', ts: Date.now() - 2 * 86400000, rates: { JPY: 100 } }, fetchImpl });
    await stale.Fx.refreshIfStale();
    assert.equal(calls, 1);
    assert.equal(JSON.parse(stale.mem.ww_fx_rates_v1).rates.JPY, 200);
    near(stale.Fx.convert(200, 'JPY', 'USD'), 1);
  });
  it('offline or failing fetch keeps the built-in table', async () => {
    const { Fx } = load({ fetchImpl: () => Promise.reject(new Error('offline')) });
    await Fx.refreshIfStale({ force: true });
    near(Fx.convert(Fx.DEFAULT_PER_USD.JPY, 'JPY', 'USD'), 1);
  });
});
