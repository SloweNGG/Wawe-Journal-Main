// ============================================================
// WAWE JOURNAL - PERFORMANS KARTI (STANDART HESAP) TEST SUITE
// File: tests/prop-card-v2.test.js
// Runner: node --test tests/*.test.js
// Kapsam: public/interface/dashboard/js/prop-card-v2.js — renderStandard kutu grafikleri
// (en iyi/en kötü işlem çubukları, beklenti ve payoff çizgileri).
// ============================================================

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const code = fs.readFileSync(path.resolve('public/interface/dashboard/js/prop-card-v2.js'), 'utf8');

function load() {
  const window = {};
  vm.runInNewContext(code, { window, Object, Math });
  return window.WWPropCardV2;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const box = (label) => ({ label, text: '0', cls: 'up', sub: '' });

function ctx(pnls) {
  return {
    esc,
    title: 'Performans & Edge', goalBtnLabel: 'Hedef', goalBtnTitle: 'Hedef', goalLabel: 'Aylık Hedef',
    pnlText: '+$0', targetText: '$5.000', goalPct: 0, goalPctText: '0%',
    best: box('En İyi İşlem'), worst: { ...box('En Kötü İşlem'), cls: 'down' },
    exp: box('Beklenti'), payoff: { ...box('Payoff Ratio'), cls: 'info' },
    spark: pnls && { pnls, fmtMoney: (v) => '$' + v.toFixed(2), fmtRatio: (v) => v.toFixed(2) + 'x', tradeLabel: 'İşlem' }
  };
}

const sparks = (html) => html.match(/<svg class="pc2-spark[^"]*"/g) || [];

describe('runningEdge', () => {
  it('her işlemden sonraki beklentiyi verir', () => {
    const { exp } = load().runningEdge([100, -50, 30]);
    assert.deepEqual([...exp], [100, 25, 80 / 3]);
  });

  it('payoff hem kazanç hem kayıp olana kadar null kalır', () => {
    const { payoff } = load().runningEdge([100, 50, -25, -75]);
    assert.deepEqual([...payoff.slice(0, 2)], [null, null]);
    assert.equal(payoff[2], 75 / 25);
    assert.equal(payoff[3], 75 / 50);
  });

  it('sıfır K/Z işlemi ne kazanç ne kayıp sayılır', () => {
    const { payoff } = load().runningEdge([0, 10, -10]);
    assert.deepEqual([...payoff], [null, null, 1]);
  });
});

describe('renderStandard grafikleri', () => {
  it('5 işlemden azsa grafik çizmez', () => {
    assert.equal(sparks(load().renderStandard(ctx([10, -5, 20, -1]))).length, 0);
  });

  it('spark verisi yoksa eski kartı aynen çizer', () => {
    assert.equal(sparks(load().renderStandard(ctx(null))).length, 0);
  });

  it('dört kutuya da grafik ekler', () => {
    const html = load().renderStandard(ctx([10, -5, 20, -1, 7]));
    assert.deepEqual(sparks(html), [
      '<svg class="pc2-spark bars"', '<svg class="pc2-spark bars"',
      '<svg class="pc2-spark up"', '<svg class="pc2-spark info"'
    ]);
  });

  it('en iyi ve en kötü işlemi kendi kutusunda vurgular', () => {
    const html = load().renderStandard(ctx([10, -5, 20, -40, 7]));
    const svgs = html.split('<svg class="pc2-spark').slice(1);
    assert.match(svgs[0], /<title>İşlem 3: \$20\.00<\/title>.*class="bar up hi"/);
    assert.doesNotMatch(svgs[0], /bar down hi/);
    assert.match(svgs[1], /<title>İşlem 4: \$-40\.00<\/title>.*class="bar down hi"/);
    assert.doesNotMatch(svgs[1], /bar up hi/);
  });

  it('en iyi kutusu yalnız kazançları, en kötü kutusu yalnız kayıpları çizer', () => {
    const [best, worst] = load().renderStandard(ctx([10, -5, 20, -40, 7])).split('<svg class="pc2-spark').slice(1);
    assert.equal((best.match(/class="bar up/g) || []).length, 3);
    assert.doesNotMatch(best, /class="bar down/);
    assert.equal((worst.match(/class="bar down/g) || []).length, 2);
    assert.doesNotMatch(worst, /class="bar up/);
  });

  it('hiç kazanç yoksa en iyi kutusunda grafik olmaz', () => {
    assert.deepEqual(sparks(load().renderStandard(ctx([-10, -5, -20, -40, -7]))), [
      '<svg class="pc2-spark bars"', '<svg class="pc2-spark up"'
    ]);
  });

  it('uzun geçmişi en fazla 60 çubuğa toplar, uç değeri kaybetmez', () => {
    const pnls = Array.from({ length: 250 }, (_, i) => (i % 2 ? -1 : 1) * (i % 17));
    pnls[173] = 999;
    const best = load().renderStandard(ctx(pnls)).split('<svg class="pc2-spark')[1];
    assert.ok((best.match(/class="hit"/g) || []).length <= 60);
    assert.equal((best.match(/bar up hi/g) || []).length, 1);
    assert.match(best, /\$999\.00<\/title>/);
  });

  it('payoff çizgisi tanımlı olduğu ilk işlemden başlar', () => {
    const html = load().renderStandard(ctx([10, 20, 30, -10, 5, -5]));
    const payoff = html.split('<svg class="pc2-spark').slice(1)[3];
    assert.doesNotMatch(payoff, /İşlem [123]:/);
    assert.match(payoff, /İşlem 4: 2\.00x/);
  });

  it('beklenti sıfırı geçiyorsa sıfır çizgisini gösterir', () => {
    const cross = load().renderStandard(ctx([-10, -10, 50, 5, 5])).split('<svg class="pc2-spark up"')[1];
    const positive = load().renderStandard(ctx([10, 10, 50, 5, 5])).split('<svg class="pc2-spark up"')[1];
    assert.match(cross, /class="zero"/);
    assert.doesNotMatch(positive, /class="zero"/);
  });
});

describe('render kapsam notu', () => {
  const propCtx = (extra) => ({
    t: (k) => k, esc, fmtPlain: String, fmtDelta: String, fmtPct: String,
    firmName: 'FTMO', phaseName: 'Phase 1', startBal: 5000, balNow: 5026, ...extra
  });

  it('scopeNote verilince kartın altına küçük not yazar', () => {
    const html = load().render(propCtx({ scopeNote: 'Yalnızca normal işlemler sayılır' }));
    assert.match(html, /<p class="pc2-scope-note">Yalnızca normal işlemler sayılır<\/p>/);
  });

  it('scopeNote yoksa not çizmez', () => {
    assert.doesNotMatch(load().render(propCtx({})), /pc2-scope-note/);
  });
});

describe('prop card: pass probability line', () => {
  const card = (odds, lang = 'tr') => load().render({
    t: (k, p) => k + (p ? JSON.stringify(p) : ''), esc, fmtPlain: (v) => String(v), fmtDelta: (v) => String(v), fmtPct: (v) => v + '%',
    localeStr: 'tr-TR', curLang: lang, firmName: 'FTMO', phaseName: 'Phase 1', phaseIndex: 0, phaseCount: 2, warningsCount: 0,
    st: 'in_progress', statusIcon: '', statusText: 'x', targetAmount: 1000, targetRem: 500, targetPct: 50, startBal: 10000, balNow: 10500,
    maxStop: 9000, maxDist: 1500, maxAllowed: 1000, dailyLimit: 500, dailyRem: 500, dailyToday: 0, dayCount: 2, dayMin: 4,
    totalPnl: 500, totalTrades: 10, wrPct: 50, tradesLabel: 'İşlem', odds,
  });
  it('shows the chance, colored, with the smaller-risk hint when there is one', () => {
    const h = card({ pass: 38.4, runs: 1000, better: 61.2, cut: 50 });
    assert.match(h, /pc2-odds warn/); assert.match(h, /<b>%38<\/b>/); assert.match(h, /prop\.v2_odds_better\{&quot;cut&quot;:&quot;%50&quot;,&quot;better&quot;:&quot;%61&quot;\}/);
    assert.match(card({ pass: 72, runs: 1000, better: null, cut: null }, 'en'), /pc2-odds ok[^>]*><span>prop\.v2_odds<\/span><b>72%<\/b><\/div>/);
    assert.match(card({ pass: 12, runs: 1000 }), /pc2-odds bad/);
  });
  it('no odds (not enough trades, passed, failed, engine missing): no line', () => {
    assert.ok(!/pc2-odds/.test(card(null))); assert.ok(!/pc2-odds/.test(card(undefined)));
  });
});

describe('prop card: payout days and $0-based balance (Topstep XFA)', () => {
  const card = (extra) => load().render({
    t: (k, p) => k + (p ? JSON.stringify(p) : ''), esc, fmtPlain: (v) => String(v), fmtDelta: (v) => String(v), fmtPct: (v) => v + '%',
    localeStr: 'en-US', curLang: 'en', firmName: 'Topstep', phaseName: 'XFA', phaseIndex: 1, phaseCount: 2, warningsCount: 0,
    st: 'in_progress', statusIcon: '', statusText: 'x', targetAmount: 0, startBal: 50000, balNow: 50700,
    maxStop: 48700, maxDist: 2000, maxAllowed: 2000, dayCount: 6, dayMin: 0, totalTrades: 8, wrPct: 60, tradesLabel: 'Trades', ...extra,
  });
  it('a payout rule replaces the day chip with payout days and explains it in the tooltip', () => {
    const h = card({ payout: { required_days: 5, profit_days: 3, day_threshold: 150, eligible: false, consistency_ok: true } });
    assert.match(h, /<em>prop\.v2_payout<\/em> 3 \/ 5<\/span>/);
    assert.match(h, /title="prop\.v2_payout_tip\{&quot;days&quot;:5,&quot;amount&quot;:&quot;150&quot;\}"/);
    assert.doesNotMatch(h, /<em>prop\.day<\/em>/);
    const done = card({ payout: { required_days: 5, profit_days: 7, day_threshold: 150, strictly_greater: true, min_balance: 53000, eligible: true, consistency_ok: true } });
    assert.match(done, /pc2-chip done" title="prop\.v2_payout_tip_gt[^"]*prop\.v2_payout_min_bal[^"]*prop\.v2_payout_ready"><em>prop\.v2_payout<\/em> 5 \/ 5/);
    assert.match(card({}), /<em>prop\.day<\/em> 6<\/span>/);
  });
  it('displayOffset shows the balance and stop from $0; the change stays the same', () => {
    const h = card({ displayOffset: 50000 });
    assert.match(h, /pc2-balance-num">700<\/span>/);
    assert.match(h, /prop\.stop_level: -1300/);
    assert.match(h, /pc2-delta up">700 /);
    assert.match(card({}), /pc2-balance-num">50700<\/span>/);
  });
});
