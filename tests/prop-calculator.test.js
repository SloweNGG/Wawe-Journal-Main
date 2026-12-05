// ============================================================
// WAWE JOURNAL - PROP CALCULATOR TEST SUITE
// File: tests/prop-calculator.test.js
// Runner: Node.js Built-in Test Runner (node --test)
// Loader: Browser simulation using node:vm (No CommonJS / No export)
// ============================================================

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

// Browser context simulation via node:vm
function loadScriptInVm(filePath, windowMock = {}) {
  const code = fs.readFileSync(filePath, 'utf8');
  const sandbox = {
    window: windowMock,
    globalThis: windowMock,
    module: undefined,
    exports: undefined,
    Intl,
    Date,
    Math,
    Number,
    String,
    Array,
    Map,
    Error,
    TypeError,
    RegExp,
    Boolean,
    console
  };
  sandbox.window.window = sandbox.window;
  sandbox.window.globalThis = sandbox.window;
  vm.runInNewContext(code, sandbox);
  return sandbox.window;
}

const templatesPath = path.resolve('public/src/core/prop-templates.js');
const calculatorPath = path.resolve('public/src/utils/prop-calculator.js');

const browserWindow = {};
loadScriptInVm(templatesPath, browserWindow);
loadScriptInVm(calculatorPath, browserWindow);

const {
  PROP_TEMPLATES,
  getPropTemplates,
  getPropTemplate,
  getDefaultRules,
  getPropFirmInfo
} = browserWindow.PropTemplates;

const {
  hasTimeComponent,
  parseTradeDateTime,
  formatYMDInTz,
  getPropTradeDate,
  calculatePropStatus
} = browserWindow.PropCalculator;

describe('1. Şablon Doğrulaması (Prop Templates - Browser VM)', () => {
  // 2026-12-03'te resmi sayfalarla yeniden kontrol edildi (yarınyapılacaklar.md "3 Aralık: prop firma şablonları")
  const EXPECTED_KEYS = [
    'ftmo-2step', 'ftmo-1step',
    'fundednext-stellar-2step', 'fundednext-stellar-1step', 'fundednext-stellar-lite',
    'fundingpips-2step-standard', 'fundingpips-2step-pro',
    'bem-classic-2step', 'bem-one-1step', 'bem-one-only-1step',
    'the5ers-high-stakes-2step', 'the5ers-bootcamp-3step',
    'alpha-pro-8-2step', 'alpha-pro-10-2step', 'alpha-one-1step',
    'e8-classic-1step', 'e8-one-1step',
    'brightfunded-2step', 'brightfunded-1step',
    'blueberry-prime-2step', 'blueberry-1step',
    'maven-2step', 'maven-1step',
    'fxify-2step', 'fxify-1step',
    'gft-2step', 'gft-1step',
    'topstep-combine', 'apex-eod', 'apex-intraday', 'myfundedfutures-pro', 'takeprofittrader-test', 'takeprofittrader-eod', 'tradeify-growth',
    'custom'
  ];

  it('34 firma şablonu + özel şablon; kategoriler ve logolar eksiksiz', () => {
    const templates = getPropTemplates();
    assert.equal(templates.length, 35);
    assert.equal(Object.keys(PROP_TEMPLATES).sort().join(','), [...EXPECTED_KEYS].sort().join(','));
    for (const key of EXPECTED_KEYS) {
      const tmpl = PROP_TEMPLATES[key];
      assert.equal(tmpl.key, key);
      assert.ok(['2026-12-03', '2026-12-05'].includes(tmpl.last_verified), key + ' ' + tmpl.last_verified);
      assert.ok(typeof tmpl.notes === 'string' && tmpl.notes.length > 0);
      assert.ok(Array.isArray(tmpl.estimated_rules));
      assert.ok(['forex', 'futures', 'custom'].includes(tmpl.category), `Geçersiz kategori: ${key}`);
      if (key !== 'custom') {
        const info = getPropFirmInfo(key);
        assert.ok(info && info.logo, `Logo tanımı eksik: ${key}`);
        assert.ok(fs.existsSync(path.resolve('public', info.logo.replace(/^\//, ''))), `Logo dosyası yok: ${info.logo}`);
      }
    }
    // 17 firma (pazarlama metni bu sayıyı kullanır)
    assert.equal(new Set(templates.filter((t) => t.key !== 'custom').map((t) => t.firm)).size, 17);
  });

  it('pazarlama/SSS metnindeki şablon ve firma sayıları şablonlarla aynı (EN/TR/DE + sayfa)', () => {
    const list = getPropTemplates().filter((t) => t.key !== 'custom');
    const n = list.length, firms = new Set(list.map((t) => t.firm)).size;
    const i18n = fs.readFileSync('public/index-i18n.js', 'utf8'), page = fs.readFileSync('src/pages/prop-firm-tracker.astro', 'utf8');
    assert.equal((i18n.match(new RegExp(`${n} ready (rule )?presets across ${firms} `, 'g')) || []).length, 2, 'EN');
    assert.equal((i18n.match(new RegExp(`${firms} Forex.{0,40}${n} hazır`, 'g')) || []).length, 2, 'TR');
    assert.equal((i18n.match(new RegExp(`${n} fertige (Regel-)?Presets für ${firms} `, 'g')) || []).length, 2, 'DE');
    assert.equal((page.match(new RegExp(`${n} ready (rule )?presets across ${firms} `, 'g')) || []).length, 2, 'prop-firm-tracker.astro');
  });

  it('satılmayan ürünler kaldırıldı', () => {
    for (const k of ['fundingpips-1step', 'e8-classic-2step', 'blueberry-2step', 'myfundedfutures-core', 'alpha-pro-2step']) {
      assert.equal(PROP_TEMPLATES[k], undefined, k);
    }
  });

  it('verified yalnızca açıkça yazılırsa true; doğrulanamayan firmalar false', () => {
    // makePhase varsayılanı false olmalı: her faz verified alanını açıkça taşır ya da doğrulanmamış sayılır
    const src = fs.readFileSync('public/src/core/prop-templates.js', 'utf8');
    assert.match(src, /function makePhase[\s\S]*?verified: false,/);
    for (const key of ['fundingpips-2step-standard', 'fundingpips-2step-pro', 'bem-classic-2step', 'bem-one-1step', 'bem-one-only-1step',
      'apex-eod', 'apex-intraday', 'brightfunded-2step', 'brightfunded-1step', 'tradeify-growth', 'takeprofittrader-test', 'takeprofittrader-eod', 'e8-one-1step', 'maven-1step', 'fxify-1step']) {
      for (const p of PROP_TEMPLATES[key].phases) assert.equal(getDefaultRules(key, p.phase_index).verified, false, key + ' ' + p.phase_name);
    }
    for (const key of ['ftmo-2step', 'ftmo-1step', 'fundednext-stellar-lite', 'the5ers-high-stakes-2step', 'alpha-pro-8-2step', 'topstep-combine', 'custom']) {
      for (const p of PROP_TEMPLATES[key].phases) assert.equal(getDefaultRules(key, p.phase_index).verified, true, key + ' ' + p.phase_name);
    }
    assert.equal(getDefaultRules('myfundedfutures-pro', 0).verified, true);
    assert.equal(getDefaultRules('myfundedfutures-pro', 1).verified, false);   // kilit "ilk ödemeden sonra": yaklaşık
  });

  it('ftmo-1step: EOD trailing kilitsiz, tutarlılık toplam kârın %50si, 5K yok', () => {
    const rules = getDefaultRules('ftmo-1step', 0);
    assert.equal(rules.max_loss_type, 'eod_trailing');
    assert.equal(rules.max_loss_trail_lock, 'none');
    assert.equal(rules.daily_loss_amount_base, 'initial_balance');
    assert.equal(rules.consistency_rule.enabled, true);
    assert.equal(rules.consistency_rule.max_single_day_profit_pct, 50);
    assert.equal(rules.consistency_rule.basis, 'net_profit');
    assert.equal(rules.source_url, 'https://ftmo.com/en/1-step-challenge/');
    assert.equal(PROP_TEMPLATES['ftmo-1step'].starting_balances.includes(5000), false);
  });

  it('FundedNext: sunucu saati seçimi zorunlu, Lite min 2 gün, Stellar 6K/15K boyutları', () => {
    const one = getDefaultRules('fundednext-stellar-1step', 0);
    assert.equal(one.max_loss_type, 'static');
    assert.equal(one.max_loss_limit_pct, 6);
    assert.equal(one.consistency_rule.enabled, false);
    assert.equal(one.reset_tz, null);
    assert.equal(one.reset_tz_required, true);
    assert.equal(PROP_TEMPLATES['fundednext-stellar-2step'].starting_balances.join(','), '6000,15000,25000,50000,100000,200000');
    assert.equal(getDefaultRules('fundednext-stellar-lite', 0).min_trading_days, 2);
    assert.equal(getDefaultRules('fundednext-stellar-lite', 1).min_trading_days, 2);
  });

  it('düzeltilen değerler: FXIFY, GFT, The5ers, Alpha Pro, Blueberry, Maven', () => {
    assert.equal(getDefaultRules('fxify-2step', 0).profit_target_pct, 5);
    assert.equal(getDefaultRules('fxify-2step', 1).profit_target_pct, 10);
    assert.equal(getDefaultRules('fxify-2step', 0).min_trading_days, 4);
    assert.equal(getDefaultRules('fxify-1step', 0).min_trading_days, 5);
    assert.equal(getDefaultRules('gft-2step', 1).profit_target_pct, 6);
    for (const k of ['gft-2step', 'gft-1step', 'maven-2step', 'blueberry-prime-2step', 'blueberry-1step', 'the5ers-high-stakes-2step']) {
      assert.equal(getDefaultRules(k, 0).min_day_profit_pct, 0.5, k);
      assert.equal(getDefaultRules(k, 0).min_trading_days, 3, k);
    }
    assert.equal(getDefaultRules('brightfunded-2step', 0).min_day_profit_pct, null);   // 60 sn kuralı, kâr eşiği yok
    assert.equal(getDefaultRules('the5ers-high-stakes-2step', 0).profit_target_pct, 10);
    const a8 = getDefaultRules('alpha-pro-8-2step', 0), a10 = getDefaultRules('alpha-pro-10-2step', 0);
    assert.deepEqual([a8.profit_target_pct, a8.daily_loss_limit_pct, a8.max_loss_limit_pct], [8, 4, 8]);
    assert.deepEqual([a10.profit_target_pct, a10.daily_loss_limit_pct, a10.max_loss_limit_pct], [10, 5, 10]);
    const prime = getDefaultRules('blueberry-prime-2step', 1);
    assert.deepEqual([prime.profit_target_pct, prime.daily_loss_limit_pct, prime.max_loss_limit_pct], [6, 4, 10]);
    assert.equal(PROP_TEMPLATES['maven-2step'].starting_balances.join(','), '2000,5000,10000,20000,50000,100000');
    const bem = getDefaultRules('bem-classic-2step', 0);
    assert.equal(bem.reset_tz, 'Etc/GMT-2');
    assert.equal(bem.min_day_profit_pct, 0.5);
  });

  it('17:00 / 18:00 New York gün sınırı ve UTC+2/+3 sunucu saati', () => {
    for (const k of ['fxify-2step', 'gft-2step', 'blueberry-1step']) {
      const r = getDefaultRules(k, 0);
      assert.equal(r.reset_tz, 'America/New_York', k); assert.equal(r.reset_hour, 17, k);
    }
    assert.equal(getDefaultRules('apex-eod', 0).reset_hour, 18);
    assert.equal(getDefaultRules('topstep-combine', 0).reset_tz, 'America/Chicago');
    assert.equal(getDefaultRules('topstep-combine', 0).reset_hour, 17);
    assert.equal(getDefaultRules('e8-one-1step', 0).reset_tz, 'Europe/Athens');
    assert.equal(getDefaultRules('ftmo-2step', 0).reset_hour, 0);
    // Alpha Capital: 00:00 broker saati = GMT+2, ABD yaz saatinde GMT+3 = her zaman 17:00 New York
    for (const k of ['alpha-pro-8-2step', 'alpha-pro-10-2step', 'alpha-one-1step']) {
      for (const p of PROP_TEMPLATES[k].phases) {
        const r = getDefaultRules(k, p.phase_index);
        assert.equal(r.reset_tz, 'America/New_York', k); assert.equal(r.reset_hour, 17, k);
      }
    }
  });

  it('ABD yaz saatli sunucu: 8-28 Mart 2027 arasında New York 17:00 ile Europe/Athens bir saat ayrışır', () => {
    // 2027-03-15 21:30 UTC: New York EDT (UTC-4) 17:30 -> sunucu (NY+7) 00:30, ertesi gün. Athens hâlâ EET (UTC+2): 23:30, aynı gün.
    const t = { trade_date: '2027-03-15T21:30:00Z', pnl: 1 };
    const day = (tz, hour) => calculatePropStatus({ account: { starting_balance: 10000, start_date: '2027-03-01', reset_tz: tz,
      rules: { daily_loss_limit_pct: 5, max_loss_limit_pct: 10, reset_hour: hour } }, trades: [t], currentDate: '2027-03-20' }).daily_history[0].date;
    assert.equal(day('America/New_York', 17), '2027-03-16');
    assert.equal(day('Europe/Athens', 0), '2027-03-15');
    // 2027-04-15: ikisi de UTC+3 -> aynı gün
    const t2 = { trade_date: '2027-04-15T21:30:00Z', pnl: 1 };
    const day2 = (tz, hour) => calculatePropStatus({ account: { starting_balance: 10000, start_date: '2027-03-01', reset_tz: tz,
      rules: { daily_loss_limit_pct: 5, max_loss_limit_pct: 10, reset_hour: hour } }, trades: [t2], currentDate: '2027-04-20' }).daily_history[0].date;
    assert.equal(day2('America/New_York', 17), day2('Europe/Athens', 0));
  });

  it('futures: hesap büyüklüğüne göre dolar limitleri, Topstep hedefe göre tutarlılık, +$100 kilit', () => {
    const amt = (key, ph, size, f) => Math.round(size * getDefaultRules(key, ph, size)[f] / 100);
    assert.deepEqual([25000, 50000, 100000, 150000].map((s) => amt('apex-eod', 0, s, 'max_loss_limit_pct')), [1000, 2000, 3000, 4000]);
    assert.deepEqual([25000, 50000, 100000, 150000].map((s) => amt('apex-eod', 0, s, 'daily_loss_limit_pct')), [500, 1000, 1500, 2000]);
    assert.equal(getDefaultRules('apex-eod', 0).daily_loss_action, 'pause');
    assert.equal(getDefaultRules('apex-eod', 1).max_loss_trail_lock_offset, 100);
    assert.equal(getDefaultRules('apex-eod', 1).consistency_rule.max_single_day_profit_pct, 50);
    assert.deepEqual([50000, 100000, 150000].map((s) => amt('topstep-combine', 0, s, 'max_loss_limit_pct')), [2000, 3000, 4500]);
    const ts = getDefaultRules('topstep-combine', 0);
    assert.equal(ts.daily_loss_limit_pct, null);
    assert.equal(ts.min_trading_days, 2);
    assert.equal(ts.consistency_rule.basis, 'profit_target');
    assert.equal(ts.consistency_rule.max_single_day_profit_pct, 55);
    assert.deepEqual([25000, 50000, 100000, 150000].map((s) => amt('tradeify-growth', 0, s, 'max_loss_limit_pct')), [1000, 2000, 3500, 5000]);
    assert.equal(getDefaultRules('tradeify-growth', 0).max_loss_trail_lock, 'none');
    assert.equal(getDefaultRules('tradeify-growth', 0).consistency_rule.enabled, false);
    assert.equal(PROP_TEMPLATES['takeprofittrader-test'].starting_balances.join(','), '25000,50000,150000');
    assert.equal(amt('takeprofittrader-test', 0, 25000, 'max_loss_limit_pct'), 1000);
    assert.equal(getDefaultRules('takeprofittrader-test', 0).min_trading_days, 3);
  });

  it('Apex PA kademeli günlük limit, Topstep XFA $0 gösterimi, ödeme günleri, TPT EOD', () => {
    const pa = getDefaultRules('apex-eod', 1, 50000);
    assert.equal(pa.daily_loss_action, 'pause');
    assert.equal(JSON.stringify(pa.daily_loss_tiers.map((t) => [t.min_profit, t.amount])), '[[0,1000],[3000,2000],[6000,3000]]');
    assert.deepEqual([25000, 50000, 100000, 150000].map((s) => getDefaultRules('apex-eod', 1, s).payout_rule.min_day_profit_amount), [100, 250, 300, 350]);
    assert.deepEqual([25000, 50000, 100000, 150000].map((s) => getDefaultRules('apex-intraday', 1, s).payout_rule.min_day_profit_amount), [100, 200, 250, 300]);
    assert.equal(getDefaultRules('apex-eod', 1, 50000).payout_rule.min_balance, 52600);
    assert.equal(getDefaultRules('apex-eod', 0, 50000).daily_loss_tiers, null);   // değerlendirme: sabit limit
    const xfa = getDefaultRules('topstep-combine', 1, 50000);
    assert.equal(xfa.balance_display, 'zero_based');
    assert.equal(JSON.stringify(xfa.payout_rule), '{"min_profit_days":5,"min_day_profit_amount":150}');
    assert.equal(getDefaultRules('topstep-combine', 0, 50000).balance_display, 'standard');
    const tf = getDefaultRules('tradeify-growth', 1, 100000).payout_rule;
    assert.equal(tf.min_day_profit_amount, 200); assert.equal(tf.strictly_greater, true); assert.equal(tf.min_balance, 104500);
    const tpt = getDefaultRules('takeprofittrader-eod', 1, 150000);
    assert.equal(tpt.daily_loss_action, 'pause_above_start');
    assert.equal(Math.round(150000 * tpt.daily_loss_limit_pct / 100), 2500);
    assert.equal(Math.round(25000 * getDefaultRules('takeprofittrader-eod', 1, 25000).daily_loss_limit_pct / 100), 500);
    assert.equal(PROP_TEMPLATES['takeprofittrader-eod'].starting_balances.join(','), '25000,50000,150000');
  });
});

describe('Kademeli günlük limit, yumuşak/sert limit, ödeme günleri, $0 gösterimi', () => {
  const run = (key, ph, size, trades, currentDate) => {
    const rules = getDefaultRules(key, ph, size);
    return calculatePropStatus({ account: { starting_balance: size, start_date: '2026-11-01', reset_tz: rules.reset_tz, rules }, trades, currentDate });
  };
  const at = (d, pnl) => ({ trade_date: `2026-11-${String(d).padStart(2, '0')}T15:00:00Z`, pnl });

  it('kademe gün başındaki kâra göre seçilir; kârsız günde ilk kademe', () => {
    let s = run('apex-eod', 1, 50000, [at(2, 3500), at(3, -1500)], '2026-11-03');
    assert.equal(s.daily_loss.limit_amount, 2000);
    assert.equal(s.daily_loss.remaining_margin, 500);
    assert.equal(s.daily_history[1].daily_loss_limit, 2000);
    s = run('apex-eod', 1, 50000, [at(2, -300), at(3, -200)], '2026-11-03');
    assert.equal(s.daily_loss.limit_amount, 1000);      // kademe 1'in altına inilmez
    s = run('apex-eod', 1, 50000, [at(2, 6500), at(3, -100)], '2026-11-03');
    assert.equal(s.daily_loss.limit_amount, 3000);
  });

  it('kademeli limit aşılınca (pause) yalnızca gün durur', () => {
    const s = run('apex-eod', 1, 50000, [at(3, -1200)], '2026-11-03');
    assert.equal(s.overall_status, 'in_progress');
    assert.ok(s.warnings.includes('DAILY_PAUSE_TRIGGERED'));
    assert.equal(s.daily_loss.is_violated, false);
  });

  it('geçersiz kademe listesi invalid_rules döner', () => {
    const s = calculatePropStatus({ account: { starting_balance: 50000, start_date: '2026-11-01', reset_tz: 'UTC',
      rules: { daily_loss_limit_pct: null, max_loss_limit_pct: 4, daily_loss_tiers: [{ min_profit: 0, amount: 0 }] } }, trades: [] });
    assert.equal(s.error_code, 'INVALID_DAILY_LOSS_TIERS');
  });

  it('pause_above_start: başlangıcın üstünde yumuşak, altında hesap düşer', () => {
    let s = run('takeprofittrader-eod', 1, 50000, [at(2, 1500), at(3, -1100)], '2026-11-03');
    assert.equal(s.overall_status, 'in_progress');
    assert.equal(s.daily_loss.soft_breach, true);
    assert.equal(s.daily_history[1].breach_kind, 'soft');
    s = run('takeprofittrader-eod', 1, 50000, [at(3, -1100)], '2026-11-03');
    assert.equal(s.overall_status, 'failed');
    assert.equal(s.fail_reasons.join(','), 'DAILY_LOSS_EXCEEDED');
    assert.equal(s.daily_loss.today_violated, true);
    assert.equal(s.daily_history[0].breach_kind, 'hard');
  });

  it('pause_above_start: karar limite ilk değilen andaki bakiyeyle verilir', () => {
    // 50.600 ile başlayan gün: -1.050 ile limit aşılır, bakiye 49.550 (< 50.000) -> sert
    const t = (h, pnl) => ({ trade_date: `2026-11-03T${h}:00:00Z`, pnl });
    let s = run('takeprofittrader-eod', 1, 50000, [at(2, 600), t('14', -1050), t('15', 900)], '2026-11-03');
    assert.equal(s.overall_status, 'failed');
    // 52.000 ile başlayan gün: limit aşıldığında bakiye 50.950 -> yumuşak, sonra daha da düşse de karar değişmez
    // (50.650 hâlâ 50.000 olan maksimum kayıp tabanının üstünde)
    s = run('takeprofittrader-eod', 1, 50000, [at(2, 2000), t('14', -1050), t('15', -300)], '2026-11-03');
    assert.equal(s.daily_loss.is_violated, false);
    assert.equal(s.overall_status, 'in_progress');
  });

  it('ödeme günleri: Topstep $150 ve üstü, Tradeify tutarından fazla, asgari bakiye ve tutarlılık', () => {
    let s = run('topstep-combine', 1, 50000, [150, 200, 90, 160, 300, 149.99].map((p, i) => at(i + 2, p)));
    assert.equal(s.payout.profit_days, 4);
    assert.equal(s.payout.days_remaining, 1);
    assert.equal(s.payout.eligible, false);
    s = run('topstep-combine', 1, 50000, [150, 200, 90, 160, 300, 155].map((p, i) => at(i + 2, p)));
    assert.equal(s.payout.eligible, true);
    // Tradeify 50K: tam $150 sayılmaz ("greater than"); bakiye 53.000 altındaysa uygun değil
    s = run('tradeify-growth', 1, 50000, [150, 151, 151, 151, 151, 151].map((p, i) => at(i + 2, p)));
    assert.equal(s.payout.profit_days, 5);
    assert.equal(s.payout.balance_ok, false);
    assert.equal(s.payout.eligible, false);
    // Apex PA: %50 tutarlılık karşılanmazsa ödeme yok
    s = run('apex-eod', 1, 50000, [2000, 260, 260, 260, 260].map((p, i) => at(i + 2, p)));
    assert.equal(s.payout.profit_days, 5);
    assert.equal(s.payout.consistency_ok, false);
    assert.equal(s.payout.eligible, false);
    // ödeme kuralı olmayan faz
    assert.equal(run('ftmo-2step', 2, 100000, []).payout.enabled, false);
  });

  it('XFA: kurallar gerçek başlangıç bakiyesiyle, gösterim farkı display_offset', () => {
    const s = run('topstep-combine', 1, 50000, [at(2, 500)]);
    assert.equal(s.account.display_offset, 50000);
    assert.equal(s.max_loss.hard_stop_level, 48500);   // firmanın ekranında -1.500
    assert.equal(run('topstep-combine', 0, 50000, []).account.display_offset, 0);
  });
});

describe('2. Gerçek Veri Formatları & hasTimeComponent Doğrulaması', () => {
  it('hasTimeComponent gece yarısı UTC formatlarını tarih-only, saatli formatları saatli tanımalıdır', () => {
    // Tarih-only (gece yarısı UTC veya saatsiz):
    assert.equal(hasTimeComponent('2026-05-10'), false);
    assert.equal(hasTimeComponent('2026-05-10T00:00:00+00:00'), false);
    assert.equal(hasTimeComponent('2026-05-10T00:00:00.000Z'), false);
    assert.equal(hasTimeComponent('2026-05-10 00:00:00'), false);
    assert.equal(hasTimeComponent('2026-05-10T00:00:00Z'), false);

    // Saatli işlemler:
    assert.equal(hasTimeComponent('2026-05-10THH:mm:ss+00:00'), false); // Geçersiz string
    assert.equal(hasTimeComponent('2026-05-10T14:30:00+00:00'), true);
    assert.equal(hasTimeComponent('2026-05-10 14:30:00'), true);
    assert.equal(hasTimeComponent('2026-05-10T09:15:00.000Z'), true);
    assert.equal(hasTimeComponent('2026-05-10 00:01:00'), true);
    assert.equal(hasTimeComponent('2026-05-10 23:59:00'), true);
  });
});

describe('3. Zaman Dilimi, DST Geçişi & Gün Sınırı Doğruluğu', () => {
  it('Europe/Prague 2026-10-25 DST geçiş gecesinde 23:30 UTC öncesi ve sonrası doğru güne düşmelidir', () => {
    const tBeforeMidnight = { trade_date: '2026-10-25T22:30:00Z' };
    const tAfterMidnight = { trade_date: '2026-10-25T23:30:00Z' };

    assert.equal(getPropTradeDate(tBeforeMidnight, 0, 'Europe/Prague'), '2026-10-25');
    assert.equal(getPropTradeDate(tAfterMidnight, 0, 'Europe/Prague'), '2026-10-26');
  });

  it('23:59 / 00:01 gün sınırı hem Europe/Prague hem Etc/GMT-3 için doğru çalışmalıdır', () => {
    // Europe/Prague (kışın CET = UTC+1)
    // 22:59 UTC = 23:59 Prag (10 Ocak)
    // 23:01 UTC = 00:01 Prag (11 Ocak)
    assert.equal(getPropTradeDate({ trade_date: '2026-01-10T22:59:00Z' }, 0, 'Europe/Prague'), '2026-01-10');
    assert.equal(getPropTradeDate({ trade_date: '2026-01-10T23:01:00Z' }, 0, 'Europe/Prague'), '2026-01-11');

    // Etc/GMT-3 (UTC+3; IANA standardında işaret tersidir)
    // 20:59 UTC = 23:59 Etc/GMT-3 (10 Ocak)
    // 21:01 UTC = 00:01 Etc/GMT-3 (11 Ocak)
    assert.equal(getPropTradeDate({ trade_date: '2026-01-10T20:59:00Z' }, 0, 'Etc/GMT-3'), '2026-01-10');
    assert.equal(getPropTradeDate({ trade_date: '2026-01-10T21:01:00Z' }, 0, 'Etc/GMT-3'), '2026-01-11');
  });

  it('Calculator reset_tz null gelirse sessizce UTCye düşmemeli, MISSING_RESET_TZ hatası fırlatmalıdır', () => {
    const account = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: null,
      rules: { reset_tz: null }
    };

    assert.throws(() => {
      calculatePropStatus({ account, trades: [{ trade_date: '2026-05-01 10:00:00', pnl: 100 }] });
    }, /MISSING_RESET_TZ/);
  });
});

describe('4. Tarih Filtreleme & Saatsiz Veri Güvenliği', () => {
  it('(d) Saatli işlemde time_shift_hours uygulanıyor, saatsizde uygulanmıyor', () => {
    // Saatsiz işlem: shift ne olursa olsun gün aynı kalır
    const tradeDateOnly = { trade_date: '2026-05-10' };
    assert.equal(getPropTradeDate(tradeDateOnly, 6, 'Europe/Prague'), '2026-05-10');
    assert.equal(getPropTradeDate(tradeDateOnly, -8, 'Europe/Prague'), '2026-05-10');

    // Tam gece yarısı UTC (tarih-only): shift uygulanmaz
    const tradeMidnight = { trade_date: '2026-05-10T00:00:00+00:00' };
    assert.equal(getPropTradeDate(tradeMidnight, 5, 'Europe/Prague'), '2026-05-10');

    // Saatli işlem: shift uygulanır (22:00 UTC + 4 saat = ertesi gün 02:00)
    const tradeTimed = { trade_date: '2026-05-10 22:00:00' };
    assert.equal(getPropTradeDate(tradeTimed, 4, 'UTC'), '2026-05-11');
  });

  it('start_date öncesi işlemler bakiye ve kurallardan tamamen dışlanmalıdır', () => {
    const account = {
      starting_balance: 100000,
      start_date: '2026-05-10',
      reset_tz: 'Europe/Prague',
      rules: { profit_target_pct: 10, min_trading_days: 1 }
    };

    const trades = [
      { trade_date: '2026-05-08 14:00:00', pnl: -6000 }, // start_date öncesi
      { trade_date: '2026-05-10 10:00:00', pnl: 1000 }
    ];

    const res = calculatePropStatus({ account, trades });
    assert.equal(res.current_balance, 101000);
    assert.equal(res.total_pnl, 1000);
    assert.equal(res.trading_days.count, 1);
  });
});

describe('5. Günlük Limit Modeli & Marj Hesabı (FTMO vs FundingPips)', () => {
  it('FTMO 100Kda hesap 110Kya çıktıktan sonraki gün limit tutarı hâlâ 5000 olmalıdır (initial_balance)', () => {
    const account = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'Europe/Prague',
      rules: {
        daily_loss_limit_pct: 5,
        daily_loss_amount_base: 'initial_balance'
      }
    };

    const trades = [
      // 1. Gün: +10,000$ -> Bakiye 110,000$ oldu
      { trade_date: '2026-05-01 10:00:00', pnl: 10000 },
      // 2. Gün: İşlem yapıldı
      { trade_date: '2026-05-02 10:00:00', pnl: 0 }
    ];

    const res = calculatePropStatus({ account, trades, currentDate: '2026-05-02' });
    const day2 = res.daily_history.find(d => d.date === '2026-05-02');
    assert.equal(day2.balance_start, 110000);
    // FTMO'da limit tutarı başlangıç bakiyesine göre sabittir: 5,000$
    assert.equal(day2.daily_loss_limit, 5000);
    assert.equal(day2.daily_loss_floor, 105000);
  });

  it('FundingPips 100Kda hesap 110Kya çıktıktan sonraki gün limit tutarı 5% x 110K = 5500 olmalıdır (day_start_balance)', () => {
    const account = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'Etc/GMT-3',
      rules: {
        daily_loss_limit_pct: 5,
        daily_loss_amount_base: 'day_start_balance'
      }
    };

    const trades = [
      // 1. Gün: +10,000$ -> Bakiye 110,000$ oldu
      { trade_date: '2026-05-01 10:00:00', pnl: 10000 },
      // 2. Gün: İşlem yapıldı
      { trade_date: '2026-05-02 10:00:00', pnl: 0 }
    ];

    const res = calculatePropStatus({ account, trades, currentDate: '2026-05-02' });
    const day2 = res.daily_history.find(d => d.date === '2026-05-02');
    assert.equal(day2.balance_start, 110000);
    // FundingPips'te limit tutarı gün başı bakiyesine göredir: 5% * 110,000 = 5,500$
    assert.equal(day2.daily_loss_limit, 5500);
    assert.equal(day2.daily_loss_floor, 104500);
  });

  it('(c) fundednext-2step 100Kda gün içi +2K kâr sonrası o günün kullanılabilir zarar limiti 7K olmalıdır', () => {
    const account = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'Europe/Athens',
      rules: {
        daily_loss_limit_pct: 5,
        daily_loss_amount_base: 'initial_balance',
        max_loss_limit_pct: 10
      }
    };

    const trades = [
      { trade_date: '2026-05-01 14:00:00', pnl: 2000 }
    ];

    const res = calculatePropStatus({ account, trades, currentDate: '2026-05-01' });
    // Marj = bakiye - zemin = (100K + 2K) - (100K - 5K) = 102K - 95K = 7,000$
    assert.equal(res.daily_loss.limit_amount, 5000);
    assert.equal(res.daily_loss.today_pnl, 2000);
    assert.equal(res.daily_loss.remaining_margin, 7000);
    assert.equal(res.daily_loss.is_violated, false);
  });

  it('(f) Günlük zarar -5000 ihlal değil, -5001 ihlal olmalıdır', () => {
    const account = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'Europe/Prague',
      rules: {
        profit_target_pct: 10,
        min_trading_days: 1,
        daily_loss_limit_pct: 5,
        daily_loss_amount_base: 'initial_balance',
        max_loss_limit_pct: 10
      }
    };

    const resLimit = calculatePropStatus({
      account,
      trades: [{ trade_date: '2026-05-01 10:00:00', pnl: -5000 }],
      currentDate: '2026-05-01'
    });
    assert.equal(resLimit.daily_loss.is_violated, false);
    assert.equal(resLimit.daily_loss.remaining_margin, 0);

    const resBreach = calculatePropStatus({
      account,
      trades: [{ trade_date: '2026-05-01 10:00:00', pnl: -5001 }],
      currentDate: '2026-05-01'
    });
    assert.equal(resBreach.daily_loss.is_violated, true);
    assert.ok(resBreach.fail_reasons.includes('DAILY_LOSS_EXCEEDED'));
    assert.equal(resBreach.overall_status, 'failed');
  });
});

describe('6. Günün İçi Sıralı Değerlendirme (Intraday Sequential Low vs Date-Only)', () => {
  it('Saatli işlemlerde -6000 sonra +4000 (aynı gün): gün sonu toparlasa bile gün içi dip patladığı için ihlal olmalıdır', () => {
    const account = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'Europe/Prague',
      rules: {
        daily_loss_limit_pct: 5, // 5,000$ limit
        daily_loss_amount_base: 'initial_balance'
      }
    };

    // 10:00'da -6000$ (limit patladı!) -> 14:00'te +4000$ -> Gün sonu net: -2000$
    const tradesTimed = [
      { trade_date: '2026-05-01 10:00:00', pnl: -6000 },
      { trade_date: '2026-05-01 14:00:00', pnl: 4000 }
    ];

    const res = calculatePropStatus({ account, trades: tradesTimed });
    assert.equal(res.total_pnl, -2000);
    assert.equal(res.daily_loss.worst_daily_loss, -6000);
    assert.equal(res.daily_loss.is_violated, true);
    assert.ok(res.fail_reasons.includes('DAILY_LOSS_EXCEEDED'));
    assert.equal(res.overall_status, 'failed');
  });

  it('Saatsiz (tarih-only) işlemlerde sıra bilinemediği için net -2000 ihlal sayılmamalı, INTRADAY_ORDER_UNKNOWN uyarısı eklenmelidir', () => {
    const account = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'Europe/Prague',
      rules: {
        profit_target_pct: 10,
        min_trading_days: 1,
        daily_loss_limit_pct: 5,
        daily_loss_amount_base: 'initial_balance'
      }
    };

    // Aynı işlemler saatsiz (tarih-only)
    const tradesDateOnly = [
      { trade_date: '2026-05-01', pnl: -6000 },
      { trade_date: '2026-05-01', pnl: 4000 }
    ];

    const res = calculatePropStatus({ account, trades: tradesDateOnly });
    assert.equal(res.total_pnl, -2000);
    assert.equal(res.daily_loss.is_violated, false);
    assert.equal(res.overall_status, 'in_progress');
    assert.ok(res.warnings.includes('INTRADAY_ORDER_UNKNOWN'));
  });
});

describe('7. Maksimum Kayıp & Zemin Testleri (4a, 4b & Kapanmış/Intraday Ayrımı)', () => {
  it('(a) ftmo-1step 100K: 1. gün sonu 104K ise zemin 94K, sonra 102K düşüp 106K bitirirse zemin 96K', () => {
    const account = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'Europe/Prague',
      rules: {
        max_loss_type: 'eod_trailing',
        max_loss_limit_pct: 10,
        max_loss_trail_lock: 'none'
      }
    };

    // 1. Gün: +4K -> Kapanış 104K. Zemin = 104K - 10K = 94K
    const tradesDay1 = [{ trade_date: '2026-05-01 10:00:00', pnl: 4000 }];
    const res1 = calculatePropStatus({ account, trades: tradesDay1 });
    assert.equal(res1.current_balance, 104000);
    assert.equal(res1.max_loss.hard_stop_level, 94000);

    // 2. Gün: -2K -> Kapanış 102K. Zemin 94K'da kalır (ratchet)
    const tradesDay2 = [...tradesDay1, { trade_date: '2026-05-02 10:00:00', pnl: -2000 }];
    const res2 = calculatePropStatus({ account, trades: tradesDay2 });
    assert.equal(res2.current_balance, 102000);
    assert.equal(res2.max_loss.hard_stop_level, 94000);

    // 3. Gün: +4K -> Kapanış 106K. En yüksek gün sonu 106K, zemin = 106K - 10K = 96K
    const tradesDay3 = [...tradesDay2, { trade_date: '2026-05-03 10:00:00', pnl: 4000 }];
    const res3 = calculatePropStatus({ account, trades: tradesDay3 });
    assert.equal(res3.current_balance, 106000);
    assert.equal(res3.max_loss.hard_stop_level, 96000);
    assert.equal(res3.max_loss.closed_balance_breach, false);
    assert.equal(res3.max_loss.is_violated, false);
  });

  it('(b) ftmo-2step zemin hep 90K olmalıdır (static max loss)', () => {
    const account = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'Europe/Prague',
      rules: {
        max_loss_type: 'static',
        max_loss_limit_pct: 10
      }
    };

    const trades = [
      { trade_date: '2026-05-01 10:00:00', pnl: 4000 },
      { trade_date: '2026-05-02 10:00:00', pnl: -2000 },
      { trade_date: '2026-05-03 10:00:00', pnl: 4000 }
    ];

    const res = calculatePropStatus({ account, trades });
    assert.equal(res.current_balance, 106000);
    assert.equal(res.max_loss.hard_stop_level, 90000);
    for (const d of res.daily_history) {
      assert.equal(d.stop_level_eod, 90000);
    }
  });

  it('Max loss için closed_balance_breach ve intraday_breach_possible ayrımı doğru çalışmalıdır', () => {
    const accountEquity = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'Europe/Prague',
      rules: {
        daily_loss_type: 'equity_based',
        estimated_rules: ['daily_loss'],
        max_loss_type: 'static',
        max_loss_limit_pct: 10
      }
    };

    // Zemin delinmedi (98K > 90K) ama equity kuralı var:
    const resSafe = calculatePropStatus({
      account: accountEquity,
      trades: [{ trade_date: '2026-05-01 10:00:00', pnl: -2000 }]
    });
    assert.equal(resSafe.max_loss.closed_balance_breach, false);
    assert.equal(resSafe.max_loss.intraday_breach_possible, true);
    assert.equal(resSafe.max_loss.is_violated, false);
    assert.ok(resSafe.warnings.includes('INTRADAY_BREACH_POSSIBLE'));

    // Zemin delindi (89K < 90K):
    const resBreach = calculatePropStatus({
      account: accountEquity,
      trades: [{ trade_date: '2026-05-01 10:00:00', pnl: -11000 }]
    });
    assert.equal(resBreach.max_loss.closed_balance_breach, true);
    assert.equal(resBreach.max_loss.intraday_breach_possible, false);
    assert.equal(resBreach.max_loss.is_violated, true);
    assert.ok(resBreach.fail_reasons.includes('MAX_LOSS_EXCEEDED'));
  });
});

describe('8. Temel Hedef ve Min Gün Senaryoları', () => {
  const baseAccount = {
    starting_balance: 100000,
    start_date: '2026-05-01',
    reset_tz: 'Europe/Prague',
    rules: {
      profit_target_pct: 10, // 10,000$
      daily_loss_limit_pct: 5,
      max_loss_limit_pct: 10,
      min_trading_days: 4
    }
  };

  it('(a) Hedef ulaşıldı + min gün sağlandı -> passed olmalıdır', () => {
    const trades = [
      { trade_date: '2026-05-01 10:00:00', pnl: 2500 },
      { trade_date: '2026-05-02 10:00:00', pnl: 2500 },
      { trade_date: '2026-05-03 10:00:00', pnl: 2500 },
      { trade_date: '2026-05-04 10:00:00', pnl: 2500 }
    ];

    const res = calculatePropStatus({ account: baseAccount, trades });
    assert.equal(res.current_balance, 110000);
    assert.equal(res.total_pnl, 10000);
    assert.equal(res.profit_target.is_reached, true);
    assert.equal(res.trading_days.is_reached, true);
    assert.equal(res.overall_status, 'passed');
  });

  it('(b) Hedefe 500$ kaldıysa -> in_progress, kalan 500 olmalıdır', () => {
    const trades = [
      { trade_date: '2026-05-01 10:00:00', pnl: 3000 },
      { trade_date: '2026-05-02 10:00:00', pnl: 3000 },
      { trade_date: '2026-05-03 10:00:00', pnl: 3500 }
    ];

    const res = calculatePropStatus({ account: baseAccount, trades });
    assert.equal(res.total_pnl, 9500);
    assert.equal(res.profit_target.is_reached, false);
    assert.equal(res.profit_target.remaining_amount, 500);
    assert.equal(res.overall_status, 'in_progress');
  });

  it('(c) Hedef tamam ama min gün eksik -> in_progress olmalıdır', () => {
    const trades = [
      { trade_date: '2026-05-01 10:00:00', pnl: 5000 },
      { trade_date: '2026-05-02 10:00:00', pnl: 5000 }
    ];

    const res = calculatePropStatus({ account: baseAccount, trades });
    assert.equal(res.profit_target.is_reached, true);
    assert.equal(res.trading_days.is_reached, false);
    assert.equal(res.trading_days.remaining, 2);
    assert.equal(res.overall_status, 'in_progress');
  });
});

describe('9. Tutarlılık Kuralı (Consistency: Pozitif Günler & İhlal Olmayan Uyarı) (4d & 4g)', () => {
  it('(d) Consistency oranı aşılınca BU BİR İHLAL DEĞİLDİR: in_progress kalır, CONSISTENCY_NOT_MET uyarısı üretir', () => {
    const account = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'Europe/Prague',
      rules: {
        profit_target_pct: 10,
        min_trading_days: 3,
        consistency_rule: {
          enabled: true,
          max_single_day_profit_pct: 50
        }
      }
    };

    // Pozitif günler toplamı: 6000 + 2000 + 2000 = 10,000$. En iyi gün: 6,000$ (%60 > %50)
    const trades = [
      { trade_date: '2026-05-01 10:00:00', pnl: 6000 },
      { trade_date: '2026-05-02 10:00:00', pnl: -1000 },
      { trade_date: '2026-05-03 10:00:00', pnl: 2000 },
      { trade_date: '2026-05-04 10:00:00', pnl: 2000 }
    ];

    const res = calculatePropStatus({ account, trades });
    assert.equal(res.consistency.best_day_profit, 6000);
    assert.equal(res.consistency.positive_days_profit_sum, 10000);
    assert.equal(res.consistency.best_day_profit_pct, 60);
    assert.equal(res.consistency.is_met, false);
    assert.equal(res.consistency.required_additional_profit, 2000);

    // İhlal DEĞİLDİR: fail_reasons boş olmalı
    assert.equal(res.fail_reasons.length, 0);
    assert.notEqual(res.overall_status, 'failed');
    assert.equal(res.overall_status, 'in_progress');
    assert.ok(res.warnings.includes('CONSISTENCY_NOT_MET'));
  });

  it('(g) Consistency ihlali sonrası ek kârla oran düzelince passed olabilir', () => {
    const account = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'Europe/Prague',
      rules: {
        profit_target_pct: 10,
        min_trading_days: 3,
        consistency_rule: {
          enabled: true,
          max_single_day_profit_pct: 50
        }
      }
    };

    // 2000$ ek kâr yapıldı -> Pozitif toplam: 12,000$, En iyi gün: 6,000$ (%50 <= %50)
    const trades = [
      { trade_date: '2026-05-01 10:00:00', pnl: 6000 },
      { trade_date: '2026-05-02 10:00:00', pnl: -1000 },
      { trade_date: '2026-05-03 10:00:00', pnl: 2000 },
      { trade_date: '2026-05-04 10:00:00', pnl: 2000 },
      { trade_date: '2026-05-05 10:00:00', pnl: 2000 }
    ];

    const res = calculatePropStatus({ account, trades });
    assert.equal(res.consistency.is_met, true);
    assert.equal(res.consistency.best_day_profit_pct, 50);
    assert.equal(res.consistency.required_additional_profit, 0);
    assert.equal(res.overall_status, 'passed');
    assert.equal(res.warnings.includes('CONSISTENCY_NOT_MET'), false);
  });
});

describe('10. FundingPips Estimated Uyarısı (4e)', () => {
  it('(e) fundingpips higher_of_open_balance_equity referansı EQUITY_BASED_ESTIMATED uyarısı üretmelidir', () => {
    const account = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'Etc/GMT-3',
      rules: getDefaultRules('fundingpips-2step-standard', 0)
    };

    const res = calculatePropStatus({
      account,
      trades: [{ trade_date: '2026-05-01 10:00:00', pnl: 1000 }]
    });
    assert.ok(res.warnings.includes('EQUITY_BASED_ESTIMATED'));
  });
});

describe('11. Girdi Doğrulama & Bozuk Rules Güvenliği (Aşama 4 Madde 4 & 1)', () => {
  it('starting_balance <= 0 veya geçersiz string gelirse throw etmemeli, invalid_rules dönmelidir', () => {
    const resNegative = calculatePropStatus({
      account: {
        starting_balance: -100000,
        reset_tz: 'Europe/Prague',
        rules: getDefaultRules('ftmo-2step', 0)
      },
      trades: []
    });
    assert.equal(resNegative.overall_status, 'invalid_rules');
    assert.equal(resNegative.error_code, 'INVALID_STARTING_BALANCE');

    const resNaN = calculatePropStatus({
      account: {
        starting_balance: 'gecersiz',
        reset_tz: 'Europe/Prague',
        rules: getDefaultRules('ftmo-2step', 0)
      },
      trades: []
    });
    assert.equal(resNaN.overall_status, 'invalid_rules');
    assert.equal(resNaN.error_code, 'INVALID_STARTING_BALANCE');
  });

  it('daily_loss_limit_pct negatif, NaN veya >100 gelirse invalid_rules dönmelidir', () => {
    const badDailyRules = Object.assign({}, getDefaultRules('ftmo-2step', 0), { daily_loss_limit_pct: -5 });
    const res = calculatePropStatus({
      account: {
        starting_balance: 100000,
        reset_tz: 'Europe/Prague',
        rules: badDailyRules
      },
      trades: []
    });
    assert.equal(res.overall_status, 'invalid_rules');
    assert.equal(res.error_code, 'INVALID_DAILY_LOSS_PCT');

    const badDailyOver100 = Object.assign({}, getDefaultRules('ftmo-2step', 0), { daily_loss_limit_pct: 120 });
    const res2 = calculatePropStatus({
      account: {
        starting_balance: 100000,
        reset_tz: 'Europe/Prague',
        rules: badDailyOver100
      },
      trades: []
    });
    assert.equal(res2.overall_status, 'invalid_rules');
    assert.equal(res2.error_code, 'INVALID_DAILY_LOSS_PCT');
  });

  it('max_loss_limit_pct veya profit_target_pct bozuk girilirse throw etmemeli, invalid_rules dönmelidir', () => {
    const badMax = Object.assign({}, getDefaultRules('ftmo-2step', 0), { max_loss_limit_pct: 'bozuk' });
    const resMax = calculatePropStatus({
      account: { starting_balance: 100000, reset_tz: 'Europe/Prague', rules: badMax },
      trades: []
    });
    assert.equal(resMax.overall_status, 'invalid_rules');
    assert.equal(resMax.error_code, 'INVALID_MAX_LOSS_PCT');

    const badTarget = Object.assign({}, getDefaultRules('ftmo-2step', 0), { profit_target_pct: -15 });
    const resTarget = calculatePropStatus({
      account: { starting_balance: 100000, reset_tz: 'Europe/Prague', rules: badTarget },
      trades: []
    });
    assert.equal(resTarget.overall_status, 'invalid_rules');
    assert.equal(resTarget.error_code, 'INVALID_PROFIT_TARGET_PCT');
  });

  it('time_shift_hours yarım saatlik (parseFloat: 3.5, -4.5) değerleri desteklemeli ve NaN durumunda 0a düşmelidir', () => {
    const account = {
      starting_balance: 100000,
      reset_tz: 'UTC',
      time_shift_hours: 3.5,
      rules: getDefaultRules('ftmo-2step', 0)
    };
    const trade = { trade_date: '2026-05-01 21:00:00', pnl: 500 };
    // 21:00 + 3.5 saat = ertesi gün 00:30 UTC
    const tradeDate = getPropTradeDate(trade, account.time_shift_hours, 'UTC');
    assert.equal(tradeDate, '2026-05-02');

    // NaN time shift -> 0 kabul edilmeli
    const nanAccount = {
      starting_balance: 100000,
      reset_tz: 'UTC',
      time_shift_hours: 'abc',
      rules: getDefaultRules('ftmo-2step', 0)
    };
    const res = calculatePropStatus({ account: nanAccount, trades: [trade] });
    assert.equal(res.account.time_shift_hours, 0);
  });
});


describe('11. Adım 5 düzeltmeleri: funded durumu, zirve drawdown, gün içi ihlal, yüzde dayanağı, faz istatistikleri', () => {
  const fundedAccount = {
    starting_balance: 100000,
    start_date: '2026-05-01',
    reset_tz: 'Europe/Prague',
    rules: { daily_loss_limit_pct: 5, max_loss_limit_pct: 10, profit_target_pct: null, min_trading_days: 0 }
  };

  it('Kâr hedefi olmayan (funded) faz: 0 işlemle bile passed OLMAMALI', () => {
    const res = calculatePropStatus({ account: fundedAccount, trades: [], currentDate: '2026-05-10' });
    assert.equal(res.overall_status, 'in_progress');
  });

  it('Kâr hedefi olmayan (funded) faz: kârda da kayıpta da (ihlal yoksa) in_progress kalmalı', () => {
    const win = calculatePropStatus({ account: fundedAccount, trades: [{ trade_date: '2026-05-02 10:00:00', pnl: 3000 }], currentDate: '2026-05-10' });
    const loss = calculatePropStatus({ account: fundedAccount, trades: [{ trade_date: '2026-05-02 10:00:00', pnl: -100 }], currentDate: '2026-05-10' });
    assert.equal(win.overall_status, 'in_progress');
    assert.equal(loss.overall_status, 'in_progress');
  });

  it('Hedefli faz hedefe ulaşınca hâlâ passed olmalı (regresyon)', () => {
    const acc = { ...fundedAccount, rules: { ...fundedAccount.rules, profit_target_pct: 8, min_trading_days: 0 } };
    const res = calculatePropStatus({ account: acc, trades: [{ trade_date: '2026-05-02 10:00:00', pnl: 8000 }], currentDate: '2026-05-10' });
    assert.equal(res.overall_status, 'passed');
  });

  it('Static max loss hesabında current_drawdown zirveden hesaplanmalı (+5000 sonra -2000 => 2000)', () => {
    const acc = { ...fundedAccount, rules: { ...fundedAccount.rules, max_loss_type: 'static' } };
    const res = calculatePropStatus({
      account: acc,
      trades: [
        { trade_date: '2026-05-02 10:00:00', pnl: 5000 },
        { trade_date: '2026-05-03 10:00:00', pnl: -2000 }
      ],
      currentDate: '2026-05-10'
    });
    assert.equal(res.current_balance, 103000);
    assert.equal(res.max_loss.current_drawdown, 2000);
  });

  it('Gün içi limit aşılıp gün toparlansa bile daily_history.is_violation true olmalı', () => {
    const res = calculatePropStatus({
      account: fundedAccount,
      trades: [
        { trade_date: '2026-05-02 09:00:00', pnl: -6000 },
        { trade_date: '2026-05-02 15:00:00', pnl: 6000 }
      ],
      currentDate: '2026-05-10'
    });
    assert.equal(res.daily_loss.is_violated, true);
    assert.equal(res.overall_status, 'failed');
    assert.equal(res.daily_history[0].pnl, 0);
    assert.equal(res.daily_history[0].is_violation, true);
  });

  it('daily_loss_pct limitin dayanağına göre verilmeli (day_start_balance: 110K başlangıçta -4000 => %3.64)', () => {
    const acc = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'Europe/Prague',
      rules: { daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 20 }
    };
    const res = calculatePropStatus({
      account: acc,
      trades: [
        { trade_date: '2026-05-02 10:00:00', pnl: 10000 },
        { trade_date: '2026-05-03 10:00:00', pnl: -4000 }
      ],
      currentDate: '2026-05-10'
    });
    const day2 = res.daily_history.find(d => d.date === '2026-05-03');
    assert.equal(day2.balance_start, 110000);
    assert.equal(day2.daily_loss_pct, 3.64);
    assert.equal(res.daily_loss.worst_daily_loss_pct, 3.64);
  });

  it("max_trading_days boş string ('') 'limit yok' demek: işlem MAX_TRADING_DAYS_EXCEEDED üretmemeli", () => {
    const acc = { ...fundedAccount, rules: { ...fundedAccount.rules, max_trading_days: '' } };
    const res = calculatePropStatus({ account: acc, trades: [{ trade_date: '2026-05-02 10:00:00', pnl: 100 }], currentDate: '2026-05-10' });
    assert.equal(res.fail_reasons.includes('MAX_TRADING_DAYS_EXCEEDED'), false);
  });

  it('stats: yalnızca faz içi (start_date sonrası) işlemleri sayar; break-even ayrı', () => {
    const res = calculatePropStatus({
      account: fundedAccount,
      trades: [
        { trade_date: '2026-04-20 10:00:00', pnl: 9999 },   // faz öncesi: sayılmaz
        { trade_date: '2026-05-02 10:00:00', pnl: 100 },
        { trade_date: '2026-05-03 10:00:00', pnl: -50 },
        { trade_date: '2026-05-04 10:00:00', pnl: 0 }
      ],
      currentDate: '2026-05-10'
    });
    // (vm bağlamından gelen nesne olduğu için alan alan karşılaştırılır)
    assert.equal(res.stats.trades_count, 3);
    assert.equal(res.stats.wins, 1);
    assert.equal(res.stats.losses, 1);
    assert.equal(res.stats.breakeven, 1);
    assert.equal(res.stats.win_rate_pct, 33.33);
  });
});

describe('11. 2026.2 Motor Güncellemeleri (Opsiyonel Günlük Limit, Pause, Intraday Trailing, Net Profit Tutarlılık, Min Gün Kârı, Takvim Günü)', () => {
  it('public/ ve supabase/functions/_shared/ prop-calculator kopyaları birebir aynı olmalıdır', () => {
    assert.equal(
      fs.readFileSync('supabase/functions/_shared/prop-calculator.js', 'utf8'),
      fs.readFileSync('public/src/utils/prop-calculator.js', 'utf8')
    );
  });

  it('daily_loss_limit_pct: null limit yok demektir; -5 veya 120 hala INVALID_DAILY_LOSS_PCT vermelidir', () => {
    const noDailyAcc = {
      starting_balance: 50000,
      start_date: '2026-05-01',
      reset_tz: 'America/Chicago',
      rules: { profit_target_pct: 6, daily_loss_limit_pct: null, max_loss_limit_pct: 4, max_loss_type: 'eod_trailing' }
    };
    const okRes = calculatePropStatus({ account: noDailyAcc, trades: [{ trade_date: '2026-05-02 10:00:00', pnl: -1500 }], currentDate: '2026-05-05' });
    assert.notEqual(okRes.overall_status, 'invalid_rules');
    assert.equal(okRes.daily_loss.is_violated, false);
    assert.equal(okRes.daily_loss.limit_amount, null);

    const negRes = calculatePropStatus({ account: { ...noDailyAcc, rules: { ...noDailyAcc.rules, daily_loss_limit_pct: -5 } }, trades: [], currentDate: '2026-05-05' });
    assert.equal(negRes.overall_status, 'invalid_rules');
    assert.equal(negRes.error_code, 'INVALID_DAILY_LOSS_PCT');

    const bigRes = calculatePropStatus({ account: { ...noDailyAcc, rules: { ...noDailyAcc.rules, daily_loss_limit_pct: 120 } }, trades: [], currentDate: '2026-05-05' });
    assert.equal(bigRes.overall_status, 'invalid_rules');
    assert.equal(bigRes.error_code, 'INVALID_DAILY_LOSS_PCT');
  });

  it('daily_loss_action: pause yumuşak duraklatma verir, sert ihlal oluşturmaz', () => {
    const pauseAcc = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'Europe/Athens',
      rules: { profit_target_pct: 8, daily_loss_limit_pct: 4, daily_loss_action: 'pause', max_loss_limit_pct: 10, max_loss_type: 'static' }
    };
    const res = calculatePropStatus({
      account: pauseAcc,
      trades: [{ trade_date: '2026-05-02 10:00:00', pnl: -4500 }],
      currentDate: '2026-05-02'
    });
    assert.equal(res.overall_status, 'in_progress');
    assert.equal(res.daily_loss.is_violated, false);
    assert.equal(res.daily_loss.soft_breach, true);
    assert.equal(res.warnings.includes('DAILY_PAUSE_TRIGGERED'), true);
  });

  it('trailing_equity gün içi zirveyi takip eder ve at_starting_balance kilidine uyar', () => {
    const intradayAcc = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'UTC',
      rules: { profit_target_pct: 9, daily_loss_limit_pct: null, max_loss_limit_pct: 6, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'at_starting_balance' }
    };
    const res1 = calculatePropStatus({
      account: intradayAcc,
      trades: [
        { trade_date: '2026-05-02 10:00:00', pnl: 4000 },
        { trade_date: '2026-05-02 12:00:00', pnl: -2000 }
      ],
      currentDate: '2026-05-03'
    });
    assert.equal(res1.max_loss.current_drawdown, 2000);
    assert.equal(res1.max_loss.hard_stop_level, 98000);

    const resLock = calculatePropStatus({
      account: intradayAcc,
      trades: [
        { trade_date: '2026-05-02 10:00:00', pnl: 8000 },
        { trade_date: '2026-05-02 12:00:00', pnl: -2000 }
      ],
      currentDate: '2026-05-03'
    });
    assert.equal(resLock.max_loss.current_drawdown, 2000);
    assert.equal(resLock.max_loss.hard_stop_level, 100000);
  });

  it('consistency_rule.basis === net_profit paydada net toplam kârı kullanır', () => {
    const acc = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'UTC',
      rules: {
        profit_target_pct: 6,
        daily_loss_limit_pct: 4,
        max_loss_limit_pct: 6,
        consistency_rule: { enabled: true, max_single_day_profit_pct: 50, basis: 'net_profit' }
      }
    };
    // +4000, +3000, -1000 -> pozitif günler toplamı 7000 (4000/7000=57%), net kâr 6000 (4000/6000=66.67%)
    const res = calculatePropStatus({
      account: acc,
      trades: [
        { trade_date: '2026-05-02 10:00:00', pnl: 4000 },
        { trade_date: '2026-05-03 10:00:00', pnl: 3000 },
        { trade_date: '2026-05-04 10:00:00', pnl: -1000 }
      ],
      currentDate: '2026-05-05'
    });
    assert.equal(res.consistency.is_met, false);
    assert.equal(res.consistency.best_day_profit_pct, 66.67);
  });

  it('min_day_profit_pct / min_day_profit_amount yalnızca eşiği geçen günleri nitelikli sayar', () => {
    const acc = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'Etc/GMT-2',
      rules: { profit_target_pct: 9, daily_loss_limit_pct: 4.5, max_loss_limit_pct: 9, min_trading_days: 3, min_day_profit_pct: 0.5 }
    };
    const res = calculatePropStatus({
      account: acc,
      trades: [
        { trade_date: '2026-05-02 10:00:00', pnl: 200 },  // %0.2 < %0.5 -> niteliksiz
        { trade_date: '2026-05-03 10:00:00', pnl: 600 },  // %0.6 >= %0.5 -> nitelikli
        { trade_date: '2026-05-04 10:00:00', pnl: 500 }   // %0.5 >= %0.5 -> nitelikli
      ],
      currentDate: '2026-05-05'
    });
    assert.equal(res.trading_days.total_active_days, 3);
    assert.equal(res.trading_days.count, 2);
    assert.equal(res.trading_days.is_reached, false);
  });

  it('max_calendar_days aşıldığında MAX_CALENDAR_DAYS_EXCEEDED ile ihlal olmalıdır', () => {
    const acc = {
      starting_balance: 100000,
      start_date: '2026-05-01',
      reset_tz: 'UTC',
      rules: { profit_target_pct: 8, daily_loss_limit_pct: 5, max_loss_limit_pct: 10, max_calendar_days: 30 }
    };
    const res = calculatePropStatus({
      account: acc,
      trades: [{ trade_date: '2026-06-05 10:00:00', pnl: 1000 }],
      currentDate: '2026-06-05'
    });
    assert.equal(res.overall_status, 'failed');
    assert.equal(res.fail_reasons.includes('MAX_CALENDAR_DAYS_EXCEEDED'), true);
  });

  it('tutarlılık basis profit_target (Topstep): en iyi gün hedefin %55ini geçerse hedef en_iyi_gün/0,55 olur', () => {
    const acc = {
      starting_balance: 50000, start_date: '2026-05-01', reset_tz: 'America/Chicago',
      rules: { profit_target_pct: 6, max_loss_limit_pct: 4, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 2,
        consistency_rule: { enabled: true, max_single_day_profit_pct: 55, basis: 'profit_target' } }
    };
    // hedef $3.000; en iyi gün $2.000 > $1.650 → yeni hedef $2.000 / 0,55 = $3.636,36
    const t = (d, pnl) => ({ trade_date: d + ' 15:00:00', pnl });
    let res = calculatePropStatus({ account: acc, trades: [t('2026-05-04', 2000), t('2026-05-05', 1100)], currentDate: '2026-05-05' });
    assert.equal(res.consistency.basis, 'profit_target');
    assert.equal(res.consistency.best_day_profit_pct, 66.67);
    assert.equal(res.consistency.is_met, false);
    assert.equal(res.consistency.required_additional_profit, 536.36);
    assert.equal(res.overall_status, 'in_progress');
    res = calculatePropStatus({ account: acc, trades: [t('2026-05-04', 2000), t('2026-05-05', 1100), t('2026-05-06', 600)], currentDate: '2026-05-06' });
    assert.equal(res.consistency.is_met, true);
    assert.equal(res.overall_status, 'passed');
    // en iyi gün $1.600 < $1.650: hedefte geçer
    res = calculatePropStatus({ account: acc, trades: [t('2026-05-04', 1600), t('2026-05-05', 1500)], currentDate: '2026-05-05' });
    assert.equal(res.overall_status, 'passed');
  });

  it('reset_hour: gün reset_tz saatinde 18:00de başlar (futures), bugün de aynı kuralla bulunur', () => {
    const acc = { starting_balance: 50000, start_date: '2026-05-01', reset_tz: 'America/New_York',
      rules: { profit_target_pct: 6, daily_loss_limit_pct: 2, daily_loss_action: 'breach', max_loss_limit_pct: 4, reset_hour: 18 } };
    // 2026-05-04 17:59 ET (21:59Z) → 4 Mayıs; 18:01 ET (22:01Z) → 5 Mayıs
    const trades = [{ trade_date: '2026-05-04T21:59:00Z', pnl: -600 }, { trade_date: '2026-05-04T22:01:00Z', pnl: -600 }];
    const res = calculatePropStatus({ account: acc, trades, currentDate: new Date('2026-05-04T22:30:00Z') });
    assert.equal(res.daily_history.map((d) => d.date).join(','), '2026-05-04,2026-05-05');
    assert.equal(res.daily_loss.today_pnl, -600);           // "bugün" 18:00 ET'den sonra 5 Mayıs
    assert.equal(res.overall_status, 'in_progress');        // iki ayrı gün: -$1.000 limiti hiçbir günde aşılmadı
    const midnight = calculatePropStatus({ account: { ...acc, rules: { ...acc.rules, reset_hour: 0 } }, trades, currentDate: new Date('2026-05-04T22:30:00Z') });
    assert.equal(midnight.overall_status, 'failed');        // gece yarısı sınırında ikisi aynı gün: -$1.200
  });

  it('max_loss_trail_lock_offset: trailing stop başlangıç + $100 seviyesinde kilitlenir', () => {
    const base = { starting_balance: 50000, start_date: '2026-05-01', reset_tz: 'UTC',
      rules: { profit_target_pct: null, max_loss_limit_pct: 4, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance' } };
    const trades = [{ trade_date: '2026-05-04 10:00:00', pnl: 3000 }];
    const plain = calculatePropStatus({ account: base, trades, currentDate: '2026-05-04' });
    assert.equal(plain.max_loss.hard_stop_level, 50000);
    const off = calculatePropStatus({ account: { ...base, rules: { ...base.rules, max_loss_trail_lock_offset: 100 } }, trades, currentDate: '2026-05-04' });
    assert.equal(off.max_loss.hard_stop_level, 50100);
    assert.equal(off.max_loss.trail_lock_level, 50100);
    const intra = calculatePropStatus({ account: { ...base, rules: { ...base.rules, max_loss_type: 'trailing_equity', max_loss_trail_lock_offset: 100 } }, trades, currentDate: '2026-05-04' });
    assert.equal(intra.max_loss.hard_stop_level, 50100);
  });

  it('max_trading_days min_day_profit varken de işlem yapılan her günü sayar', () => {
    const acc = {
      starting_balance: 100000, start_date: '2026-05-01', reset_tz: 'UTC',
      rules: { profit_target_pct: 8, daily_loss_limit_pct: 5, max_loss_limit_pct: 10, max_trading_days: 3, min_trading_days: 3, min_day_profit_pct: 0.5 }
    };
    const trades = ['2026-05-04', '2026-05-05', '2026-05-06', '2026-05-07'].map((d) => ({ trade_date: d + ' 10:00:00', pnl: 100 }));
    const res = calculatePropStatus({ account: acc, trades, currentDate: '2026-05-07' });
    assert.equal(res.trading_days.count, 0);               // hiçbiri %0,5 kârlı değil: min gün şartı için sayılmaz
    assert.ok(res.fail_reasons.includes('MAX_TRADING_DAYS_EXCEEDED'));   // ama 4 işlem günü > 3
  });

  it('max_calendar_days: hedef süre içinde tutturulduysa süre geçince de ihlal sayılmaz', () => {
    const acc = {
      starting_balance: 100000, start_date: '2026-05-01', reset_tz: 'UTC',
      rules: { profit_target_pct: 8, daily_loss_limit_pct: 5, max_loss_limit_pct: 10, max_calendar_days: 30, min_trading_days: 2 }
    };
    const trades = [{ trade_date: '2026-05-10 10:00:00', pnl: 5000 }, { trade_date: '2026-05-20 10:00:00', pnl: 3500 }];
    const res = calculatePropStatus({ account: acc, trades, currentDate: '2026-06-20' });
    assert.equal(res.fail_reasons.includes('MAX_CALENDAR_DAYS_EXCEEDED'), false);
    assert.equal(res.overall_status, 'passed');
  });

  it('max_calendar_days: min işlem günü süre bittikten sonra tamamlandıysa yine ihlaldir', () => {
    const acc = {
      starting_balance: 100000, start_date: '2026-05-01', reset_tz: 'UTC',
      rules: { profit_target_pct: 8, daily_loss_limit_pct: 5, max_loss_limit_pct: 10, max_calendar_days: 30, min_trading_days: 2 }
    };
    const trades = [{ trade_date: '2026-05-10 10:00:00', pnl: 8500 }, { trade_date: '2026-06-03 10:00:00', pnl: 100 }];
    const res = calculatePropStatus({ account: acc, trades, currentDate: '2026-06-05' });
    assert.equal(res.overall_status, 'failed');
    assert.ok(res.fail_reasons.includes('MAX_CALENDAR_DAYS_EXCEEDED'));
  });

  it('max_calendar_days: hedefe ulaşıp sonra altına düşen hesap süre geçince ihlaldir', () => {
    const acc = {
      starting_balance: 100000, start_date: '2026-05-01', reset_tz: 'UTC',
      rules: { profit_target_pct: 8, daily_loss_limit_pct: 5, max_loss_limit_pct: 10, max_calendar_days: 30 }
    };
    const trades = [{ trade_date: '2026-05-10 10:00:00', pnl: 8500 }, { trade_date: '2026-05-12 10:00:00', pnl: -1000 }];
    const res = calculatePropStatus({ account: acc, trades, currentDate: '2026-06-05' });
    assert.equal(res.overall_status, 'failed');
    assert.ok(res.fail_reasons.includes('MAX_CALENDAR_DAYS_EXCEEDED'));
  });
});
