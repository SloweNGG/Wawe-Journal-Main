// ============================================================
// News performance (_shared/news-perf.ts): which trades are news trades, the totals per release kind / currency, the
// coach's short version and the member's active hours.
// Runner: node --test tests/*.test.js
// ============================================================
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { timedTrade, tradeSpan, newsHits, newsPerformance, coachNewsPerformance, activeHours, kindKey, NEWS_MIN_N, HOURS_MIN_TRADES, newsRuleMinutes, propNewsViolations } from '../supabase/functions/_shared/news-perf.ts';

const ev = (id, currency, title, at, impact = 'high', impacts) => ({ id, currency, title, impact, event_at: at, forecast: null, previous: null, impacts: impacts || { ff: impact } });
const NFP1 = ev('nfp1', 'USD', 'Non-Farm Employment Change', '2026-11-20T13:30:00.000Z');
const NFP2 = ev('nfp2', 'USD', 'Non-Farm Employment Change', '2026-11-27T13:30:00.000Z');
const CPI = ev('cpi', 'GBP', 'CPI y/y', '2026-11-18T07:00:00.000Z');
const MED = ev('med', 'USD', 'Building Permits', '2026-11-19T13:30:00.000Z', 'medium');
const OIL = ev('oil', 'USD', 'Distillate Stocks', '2026-11-19T15:30:00.000Z', 'high', { ee: 'high' });
const EVENTS = [NFP2, CPI, NFP1, MED, OIL];

let n = 0;
const tr = (symbol, close, pnl, extra = {}) => ({ id: 't' + (++n), symbol, trade_date: close, exit_date: close, pnl, exit_price: 1.1, platform_source: 'ctrader', ...extra });

describe('news-perf: which trades count', () => {
  it('needs a closed live trade with a real time', () => {
    assert.equal(timedTrade(tr('EURUSD', '2026-11-20T13:40:00.000Z', 5)), true);
    assert.equal(timedTrade(tr('EURUSD', '2026-11-20T00:00:00.000Z', 5)), false, 'date-only (UTC midnight)');
    assert.equal(timedTrade(tr('EURUSD', '2026-11-20T13:40:00.000Z', 5, { exit_price: null })), false, 'open trade');
    assert.equal(timedTrade(tr('EURUSD', '2026-11-20T13:40:00.000Z', 5, { platform_source: 'backtest' })), false);
    assert.equal(timedTrade(tr('EURUSD', 'soon', 5)), false);
  });
  it('uses the whole span when the exit is later, the instant otherwise', () => {
    assert.deepEqual(tradeSpan({ trade_date: '2026-11-20T12:00:00Z', exit_date: '2026-11-20T14:00:00Z' }), [Date.parse('2026-11-20T12:00:00Z'), Date.parse('2026-11-20T14:00:00Z')]);
    const a = Date.parse('2026-11-20T12:00:00Z');
    assert.deepEqual(tradeSpan({ trade_date: '2026-11-20T12:00:00Z', exit_date: '2026-11-20T11:00:00Z' }), [a, a]);
    assert.deepEqual(tradeSpan({ trade_date: '2026-11-20T12:00:00Z' }), [a, a]);
  });
  it('a close from 15 min before to 30 min after a high-impact release that moves the pair', () => {
    const sorted = EVENTS.slice().sort((x, y) => Date.parse(x.event_at) - Date.parse(y.event_at));
    assert.deepEqual(newsHits(tr('EURUSD', '2026-11-20T13:15:00.000Z', 1), sorted).map((e) => e.id), ['nfp1'], '15 min before');
    assert.deepEqual(newsHits(tr('EURUSD', '2026-11-20T14:00:00.000Z', 1), sorted).map((e) => e.id), ['nfp1'], '30 min after');
    assert.deepEqual(newsHits(tr('EURUSD', '2026-11-20T13:14:00.000Z', 1), sorted), [], '16 min before');
    assert.deepEqual(newsHits(tr('EURUSD', '2026-11-20T14:01:00.000Z', 1), sorted), [], '31 min after');
    assert.deepEqual(newsHits(tr('EURJPY', '2026-11-20T13:35:00.000Z', 1), sorted), [], 'NFP does not move EUR/JPY');
    assert.deepEqual(newsHits(tr('XAUUSD', '2026-11-20T13:35:00.000Z', 1), sorted).map((e) => e.id), ['nfp1'], 'USD news moves gold');
    assert.deepEqual(newsHits(tr('EURUSD', '2026-11-19T13:35:00.000Z', 1), sorted), [], 'medium impact does not count');
    assert.deepEqual(newsHits(tr('EURUSD', '2026-11-19T15:40:00.000Z', 1), sorted), [], 'energy-only news does not move EUR/USD');
    assert.deepEqual(newsHits(tr('USOIL', '2026-11-19T15:40:00.000Z', 1), sorted).map((e) => e.id), ['oil']);
    // a manual trade held across the release
    assert.deepEqual(newsHits({ symbol: 'GBPUSD', trade_date: '2026-11-18T05:00:00Z', exit_date: '2026-11-18T09:00:00Z' }, sorted).map((e) => e.id), ['cpi']);
    assert.deepEqual(newsHits(tr('UNKNOWNSYM', '2026-11-20T13:35:00.000Z', 1), sorted), []);
  });
});

describe('news-perf: totals', () => {
  it('splits news and other trades of the same period, per release kind and currency', () => {
    const trades = [
      tr('EURUSD', '2026-11-20T13:35:00.000Z', -100),
      tr('XAUUSD', '2026-11-20T13:50:00.000Z', -50),
      tr('EURUSD', '2026-11-27T13:31:00.000Z', 30),
      tr('GBPUSD', '2026-11-18T07:10:00.000Z', -20),
      tr('EURUSD', '2026-11-21T10:00:00.000Z', 40),             // no news
      tr('EURUSD', '2026-11-22T10:00:00.000Z', 0),              // no news, breakeven
      tr('EURUSD', '2026-11-10T13:35:00.000Z', -999),           // before the history: not judged
      tr('EURUSD', '2026-11-20T00:00:00.000Z', -999),           // date only
    ];
    const p = newsPerformance(trades, EVENTS);
    assert.equal(p.timed_trades, 6);
    assert.deepEqual(p.news, { n: 4, wins: 1, losses: 3, pnl: -140, win_rate: 25, thin: false });
    assert.deepEqual(p.other, { n: 2, wins: 1, losses: 0, pnl: 40, win_rate: 100, thin: true });
    const nfp = p.by_kind[kindKey(NFP1)];
    assert.equal(nfp.n, 3); assert.equal(nfp.events, 2); assert.equal(nfp.pnl, -120); assert.equal(nfp.last_at, NFP2.event_at); assert.equal(nfp.thin, false);
    assert.equal(p.by_kind[kindKey(CPI)].thin, true);
    assert.equal(p.by_currency.USD.n, 3);
    assert.equal(p.by_currency.GBP.n, 1);
    assert.equal(Object.keys(p.tagged).length, 4);
    assert.deepEqual(p.tagged[trades[0].id], { e: 'nfp1', t: 'USD Non-Farm Employment Change' });
    assert.equal(p.tagged[trades[4].id], undefined);
    assert.equal(NEWS_MIN_N, 3);
  });
  it('a trade touching two releases of one currency counts once for the currency', () => {
    const a = ev('a', 'USD', 'CPI m/m', '2026-11-25T13:30:00.000Z'), b = ev('b', 'USD', 'Core CPI m/m', '2026-11-25T13:30:00.000Z');
    const p = newsPerformance([tr('EURUSD', '2026-11-25T13:40:00.000Z', 10)], [a, b]);
    assert.equal(p.news.n, 1);
    assert.equal(p.by_currency.USD.n, 1);
    assert.equal(Object.keys(p.by_kind).length, 2);
  });
  it('the coach version keeps only groups with enough trades and flags thin totals', () => {
    const p = newsPerformance([tr('EURUSD', '2026-11-20T13:35:00.000Z', -100)], EVENTS);
    const c = coachNewsPerformance(p);
    assert.equal(c.news_trades.trades, 1);
    assert.match(c.note, /too few/);
    assert.equal(c.by_release, undefined);
    assert.equal(c.since, '2026-11-15');
    const many = [];
    for (let i = 0; i < 4; i++) many.push(tr('EURUSD', '2026-11-20T13:3' + i + ':00.000Z', 10));
    const c2 = coachNewsPerformance(newsPerformance(many, EVENTS));
    assert.equal(c2.note, undefined);
    assert.deepEqual(c2.by_release[0], { release: 'USD Non-Farm Employment Change', trades: 4, wins: 4, losses: 0, win_rate: 100, net: 40 });
    assert.equal(c2.by_currency[0].currency, 'USD');
  });
  it('no events, no trades: empty but well formed', () => {
    const p = newsPerformance([], []);
    assert.equal(p.news.n, 0); assert.equal(p.news.win_rate, null); assert.deepEqual(p.by_kind, {});
  });
});

describe('news-perf: active hours', () => {
  it('null with too few timed trades, else the traded UTC hours ±1', () => {
    assert.equal(activeHours([tr('EURUSD', '2026-11-20T13:35:00.000Z', 1)]), null);
    const list = [];
    for (let i = 0; i < HOURS_MIN_TRADES; i++) list.push(tr('EURUSD', '2026-11-2' + (i % 9) + 'T13:' + String(10 + i).padStart(2, '0') + ':00.000Z', 1));
    const h = activeHours(list);
    assert.equal(h.length, 24);
    assert.deepEqual(h.map((v, i) => v ? i : null).filter((v) => v != null), [12, 13, 14]);
    // a held trade covers its hours
    list.push({ symbol: 'EURUSD', trade_date: '2026-11-20T20:10:00Z', exit_date: '2026-11-20T22:30:00Z', exit_price: 1, pnl: 1 });
    assert.deepEqual(activeHours(list).map((v, i) => v ? i : null).filter((v) => v != null), [12, 13, 14, 19, 20, 21, 22, 23]);
  });
});

describe('news-perf: prop firm news rule', () => {
  it('reads rules.news_rule: 1-30 minutes when enabled, else 0', () => {
    assert.equal(newsRuleMinutes({ news_rule: { enabled: true, minutes: 2 } }), 2);
    assert.equal(newsRuleMinutes({ news_rule: { enabled: false, minutes: 2 } }), 0);
    assert.equal(newsRuleMinutes({ news_rule: { enabled: true, minutes: 0 } }), 0);
    assert.equal(newsRuleMinutes({ news_rule: { enabled: true, minutes: 45 } }), 0);
    assert.equal(newsRuleMinutes({}), 0);
    assert.equal(newsRuleMinutes(null), 0);
  });
  it('the account journal\'s trades from the start date that touch ±N minutes of a high-impact release moving the pair', () => {
    const acc = { id: 'p1', journal_id: 'j1', start_date: '2026-11-18', rules: { news_rule: { enabled: true, minutes: 2 } } };
    const trades = [
      tr('EURUSD', '2026-11-20T13:31:00.000Z', -10, { journal_id: 'j1' }),   // 1 min after NFP: broke it
      tr('EURUSD', '2026-11-20T13:33:00.000Z', 10, { journal_id: 'j1' }),    // 3 min after: fine with 2 min
      tr('EURUSD', '2026-11-20T13:30:00.000Z', 10, { journal_id: 'j2' }),    // another journal
      tr('GBPUSD', '2026-11-18T06:59:00.000Z', 10, { journal_id: 'j1' }),    // GBP CPI, on the start day
      tr('EURUSD', '2026-11-17T13:30:30.000Z', 10, { journal_id: 'j1' }),    // before the start date
      { id: 'held', journal_id: 'j1', symbol: 'XAUUSD', trade_date: '2026-11-27T12:00:00Z', exit_date: '2026-11-27T15:00:00Z', exit_price: 1, pnl: 5 },   // held over NFP 2
    ];
    const r = propNewsViolations(acc, trades, EVENTS);
    assert.equal(r.minutes, 2); assert.equal(r.count, 3);
    assert.deepEqual(r.violations.map((v) => v.trade_id), ['held', trades[0].id, trades[3].id]);
    assert.equal(r.violations[1].event, 'USD Non-Farm Employment Change');
    assert.equal(propNewsViolations({ ...acc, rules: {} }, trades, EVENTS), null);
  });
});
