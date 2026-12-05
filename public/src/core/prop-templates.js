// ============================================================
// WAWE JOURNAL - PROP FIRM TEMPLATES
// File: public/src/core/prop-templates.js
// Description: Preset rule templates for Forex/CFD and Futures prop firms. Values re-checked against the firms'
//              official pages/help centers on 2026-12-03; phases the check could not confirm have verified: false.
// Format: Pure Vanilla JS / UMD (Loads via classic <script> in browser and vm in tests)
// Last Verified: 2026-12-05 (Alpha Capital reset, Topstep XFA, Apex PA, Tradeify payout, TPT EOD); others 2026-12-03
// ============================================================

(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (typeof root !== 'undefined') {
    root.PropTemplates = api;
  }
  if (typeof window !== 'undefined') {
    window.PropTemplates = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DEFAULT_STARTING_BALANCES = [5000, 10000, 25000, 50000, 100000, 200000];

  function makePhase(p) {
    return Object.assign({
      phase_index: 0,
      phase_name: 'Phase 1',
      // Bir faz yalnızca açıkça verified: true yazılırsa doğrulanmış sayılır; emin olunmayan fazlarda
      // "bu fazın kuralları doğrulanmadı" uyarısı çıkar.
      verified: false,
      profit_target_pct: null,
      daily_loss_limit_pct: 5,
      daily_loss_amount_base: 'initial_balance',
      daily_loss_basis: 'day_start_balance',
      daily_loss_type: 'equity_based',
      daily_loss_action: 'breach',
      max_loss_limit_pct: 10,
      max_loss_type: 'static',
      max_loss_trail_lock: 'none',
      min_trading_days: 0,
      min_day_profit_pct: null,
      min_day_profit_amount: null,
      max_trading_days: null,
      max_calendar_days: null,
      consistency_rule: { enabled: false, max_single_day_profit_pct: null, basis: 'positive_days' },
      reset_tz: 'UTC',
      reset_tz_required: false,
      default_time_shift_hours: 0,
      allow_custom: true
    }, p);
  }

  var PROP_TEMPLATES = {
    'ftmo-2step': {
      key: 'ftmo-2step',
      name: 'FTMO (2-Step)',
      firm: 'FTMO',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://ftmo.com/en/trading-objectives/',
      notes: 'Gece yarısı CE(S)T (Europe/Prague). Günlük limit başlangıç bakiyesinin %5\'i (sabit tutar), önceki gece yarısı bakiyesinden ölçülür, equity ile kontrol edilir. Max kayıp %10 statik. Hesaplar 10K–200K.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Europe/Prague',
      reset_tz_required: false,
      starting_balances: [10000, 25000, 50000, 100000, 200000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (Challenge)', verified: true, profit_target_pct: 10, daily_loss_limit_pct: 5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 4, reset_tz: 'Europe/Prague' }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2 (Verification)', verified: true, profit_target_pct: 5, daily_loss_limit_pct: 5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 4, reset_tz: 'Europe/Prague' }),
        makePhase({ phase_index: 2, phase_name: 'Funded (FTMO Trader)', verified: true, profit_target_pct: null, daily_loss_limit_pct: 5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Europe/Prague' })
      ]
    },

    'ftmo-1step': {
      key: 'ftmo-1step',
      name: 'FTMO (1-Step)',
      firm: 'FTMO',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://ftmo.com/en/1-step-challenge/',
      notes: 'Gece yarısı CE(S)T. Günlük %3 (başlangıç bakiyesine göre sabit). Max kayıp %10, gün sonu bakiyesinin zirvesini izler, kilitlenmez. Tutarlılık: en iyi gün toplam kârın en çok %50\'si (12 Ekim 2026 ve sonrası hesaplar; daha eskiler pozitif günlerin kârına göre). Aşmak ihlal değildir.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Europe/Prague',
      reset_tz_required: false,
      starting_balances: [10000, 25000, 50000, 100000, 200000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (Single Phase)', verified: true, profit_target_pct: 10, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'none', min_trading_days: 0, consistency_rule: { enabled: true, max_single_day_profit_pct: 50, basis: 'net_profit' }, reset_tz: 'Europe/Prague' }),
        makePhase({ phase_index: 1, phase_name: 'Funded (FTMO Trader)', verified: true, profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'none', min_trading_days: 0, consistency_rule: { enabled: true, max_single_day_profit_pct: 50, basis: 'net_profit' }, reset_tz: 'Europe/Prague' })
      ]
    },

    'fundednext-stellar-2step': {
      key: 'fundednext-stellar-2step',
      name: 'FundedNext (Stellar 2-Step)',
      firm: 'FundedNext',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge',
      notes: 'FundedNext günü MT5 sunucu saatinde (GMT+2 kış / GMT+3 yaz) bitirir; sunucu saatini seç, ör. Europe/Athens. Günlük limit başlangıç bakiyesine göre sabit tutardır, gün başı bakiyesinden ölçülür; gün içi kâr payı büyütür. Hesaplar 6K, 15K, 25K–200K.',
      estimated_rules: ['daily_loss'],
      reset_tz: null,
      reset_tz_required: true,
      starting_balances: [6000, 15000, 25000, 50000, 100000, 200000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', verified: true, profit_target_pct: 8, daily_loss_limit_pct: 5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 5, reset_tz: null, reset_tz_required: true }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', verified: true, profit_target_pct: 5, daily_loss_limit_pct: 5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 5, reset_tz: null, reset_tz_required: true }),
        makePhase({ phase_index: 2, phase_name: 'Funded', verified: true, profit_target_pct: null, daily_loss_limit_pct: 5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, reset_tz: null, reset_tz_required: true })
      ]
    },

    'fundednext-stellar-1step': {
      key: 'fundednext-stellar-1step',
      name: 'FundedNext (Stellar 1-Step)',
      firm: 'FundedNext',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://help.fundednext.com/en/articles/17252927-stellar-1-step-account',
      notes: 'FundedNext günü MT5 sunucu saatinde (GMT+2 kış / GMT+3 yaz) bitirir; sunucu saatini seç, ör. Europe/Athens. Günlük limit başlangıç bakiyesine göre sabit tutardır, gün başı bakiyesinden ölçülür; gün içi kâr payı büyütür. Hesaplar 6K, 15K, 25K–200K.',
      estimated_rules: ['daily_loss'],
      reset_tz: null,
      reset_tz_required: true,
      starting_balances: [6000, 15000, 25000, 50000, 100000, 200000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (Single Phase)', verified: true, profit_target_pct: 10, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 2, reset_tz: null, reset_tz_required: true }),
        makePhase({ phase_index: 1, phase_name: 'Funded', verified: true, profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 0, reset_tz: null, reset_tz_required: true })
      ]
    },

    'fundednext-stellar-lite': {
      key: 'fundednext-stellar-lite',
      name: 'FundedNext (Stellar Lite)',
      firm: 'FundedNext',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://help.fundednext.com/en/articles/17253939-stellar-lite-account',
      notes: 'FundedNext günü MT5 sunucu saatinde (GMT+2 kış / GMT+3 yaz) bitirir; sunucu saatini seç, ör. Europe/Athens. Günlük limit başlangıç bakiyesine göre sabit tutardır, gün başı bakiyesinden ölçülür; gün içi kâr payı büyütür. Min 2 işlem günü 12 Ekim 2026 ve sonrası alınan/sıfırlanan hesaplar için; daha eskilerde 5 gün.',
      estimated_rules: ['daily_loss'],
      reset_tz: null,
      reset_tz_required: true,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', verified: true, profit_target_pct: 8, daily_loss_limit_pct: 4, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 2, reset_tz: null, reset_tz_required: true }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', verified: true, profit_target_pct: 4, daily_loss_limit_pct: 4, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 2, reset_tz: null, reset_tz_required: true }),
        makePhase({ phase_index: 2, phase_name: 'Funded', verified: true, profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 0, reset_tz: null, reset_tz_required: true })
      ]
    },

    'fundingpips-2step-standard': {
      key: 'fundingpips-2step-standard',
      name: 'FundingPips (2-Step Standard)',
      firm: 'FundingPips',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://help.fundingpips.com/hc/en-us/articles/34501809112081-2-Step-Standard',
      notes: 'Platform saati gece yarısı (UTC+3 yaz / UTC+2 kış). Günlük limit gün başındaki bakiye ve equity\'den yüksek olanın %5\'i. %3 günlük seçeneğinde min işlem günü yok. Hesaplar 5K–100K. Firma sitesi otomatik erişimi engelledi; değerleri firmanla kontrol et.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Europe/Athens',
      reset_tz_required: false,
      starting_balances: [5000, 10000, 25000, 50000, 100000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (Student)', verified: false, profit_target_pct: 8, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, reset_tz: 'Europe/Athens' }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2 (Practitioner)', verified: false, profit_target_pct: 5, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, reset_tz: 'Europe/Athens' }),
        makePhase({ phase_index: 2, phase_name: 'Funded (Master)', verified: false, profit_target_pct: null, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Europe/Athens' })
      ]
    },

    'fundingpips-2step-pro': {
      key: 'fundingpips-2step-pro',
      name: 'FundingPips (2-Step Pro)',
      firm: 'FundingPips',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://help.fundingpips.com/hc/en-us/articles/34502027344017-2-Step-Pro-Model',
      notes: 'Platform saati gece yarısı (UTC+3 yaz / UTC+2 kış). Günlük %3 (gün başı bakiye/equity hangisi yüksekse). Min işlem günü yok (26 Ağustos 2026 ve sonrası hesaplar). Master\'da %35 tutarlılık yalnızca istek üzerine ödemede. Firma sitesi otomatik erişimi engelledi; değerleri firmanla kontrol et.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Europe/Athens',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (Student)', verified: false, profit_target_pct: 6, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Europe/Athens' }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2 (Practitioner)', verified: false, profit_target_pct: 6, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Europe/Athens' }),
        makePhase({ phase_index: 2, phase_name: 'Funded (Master)', verified: false, profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Europe/Athens' })
      ]
    },

    'bem-classic-2step': {
      key: 'bem-classic-2step',
      name: 'BEM Funding (Classic 2-Step)',
      firm: 'BEM Funding',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://bemfunding.com/',
      notes: 'Günlük reset 22:00 UTC (GMT+2; yaz saati bilgisi yok). Firma sitesi otomatik erişimi engelledi, değerler üçüncü taraf kaynaklardan; firmanla kontrol et. Sayılan işlem günü en az %0,5 kâr ister.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Etc/GMT-2',
      reset_tz_required: false,
      starting_balances: [5000, 10000, 25000, 50000, 100000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', verified: false, profit_target_pct: 9, daily_loss_limit_pct: 4.5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 9, max_loss_type: 'static', min_trading_days: 3, min_day_profit_pct: 0.5, reset_tz: 'Etc/GMT-2' }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', verified: false, profit_target_pct: 4.5, daily_loss_limit_pct: 4.5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 9, max_loss_type: 'static', min_trading_days: 3, min_day_profit_pct: 0.5, reset_tz: 'Etc/GMT-2' }),
        makePhase({ phase_index: 2, phase_name: 'Funded', verified: false, profit_target_pct: null, daily_loss_limit_pct: 4.5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 9, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Etc/GMT-2' })
      ]
    },

    'bem-one-1step': {
      key: 'bem-one-1step',
      name: 'BEM Funding (BEM One 1-Step)',
      firm: 'BEM Funding',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://bemfunding.com/',
      notes: 'Günlük reset 22:00 UTC (GMT+2; yaz saati bilgisi yok). Firma sitesi otomatik erişimi engelledi, değerler üçüncü taraf kaynaklardan; firmanla kontrol et. Max kayıp %6, bakiyeyi izler ve başlangıç bakiyesinde kilitlenir. Funded: en iyi gün toplam kârın en çok %35\'i (ödeme şartı, ihlal değil).',
      estimated_rules: ['daily_loss', 'max_loss'],
      reset_tz: 'Etc/GMT-2',
      reset_tz_required: false,
      starting_balances: [5000, 10000, 25000, 50000, 100000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (BEM One)', verified: false, profit_target_pct: 9, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'Etc/GMT-2' }),
        makePhase({ phase_index: 1, phase_name: 'Funded', verified: false, profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, consistency_rule: { enabled: true, max_single_day_profit_pct: 35, basis: 'net_profit' }, reset_tz: 'Etc/GMT-2' })
      ]
    },

    'bem-one-only-1step': {
      key: 'bem-one-only-1step',
      name: 'BEM Funding (One-Only 1-Step)',
      firm: 'BEM Funding',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://bemfunding.com/',
      notes: 'Günlük reset 22:00 UTC (GMT+2; yaz saati bilgisi yok). Firma sitesi otomatik erişimi engelledi, değerler üçüncü taraf kaynaklardan; firmanla kontrol et. Max kayıp %6 trailing (kilit seviyesi doğrulanmadı). Funded: en iyi gün toplam kârın en çok %30\'u (ödeme şartı).',
      estimated_rules: ['daily_loss', 'max_loss'],
      reset_tz: 'Etc/GMT-2',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (One-Only)', verified: false, profit_target_pct: 6, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'Etc/GMT-2' }),
        makePhase({ phase_index: 1, phase_name: 'Funded', verified: false, profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, consistency_rule: { enabled: true, max_single_day_profit_pct: 30, basis: 'net_profit' }, reset_tz: 'Etc/GMT-2' })
      ]
    },

    'the5ers-high-stakes-2step': {
      key: 'the5ers-high-stakes-2step',
      name: 'The5ers (High Stakes 2-Step)',
      firm: 'The5ers',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://the5ers.com/high-stakes/',
      notes: 'MT5 sunucu saatinde gece yarısı (GMT+2 kış / GMT+3 yaz). Günlük %5, önceki gün kapanış bakiyesi ve equity\'den yüksek olana göre. Max %10 statik. En az 3 kârlı gün (her biri başlangıç bakiyesinin %0,5\'i). Hesaplar 2.5K–100K.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Europe/Athens',
      reset_tz_required: false,
      starting_balances: [2500, 5000, 10000, 25000, 50000, 100000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Step 1', verified: true, profit_target_pct: 10, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, min_day_profit_pct: 0.5, reset_tz: 'Europe/Athens' }),
        makePhase({ phase_index: 1, phase_name: 'Step 2', verified: true, profit_target_pct: 5, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, min_day_profit_pct: 0.5, reset_tz: 'Europe/Athens' }),
        makePhase({ phase_index: 2, phase_name: 'Funded', verified: true, profit_target_pct: null, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Europe/Athens' })
      ]
    },

    'the5ers-bootcamp-3step': {
      key: 'the5ers-bootcamp-3step',
      name: 'The5ers (Bootcamp 3-Step)',
      firm: 'The5ers',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://the5ers.com/bootcamp/',
      notes: '3 değerlendirme adımı (%6 hedef, günlük limit yok, %5 statik max kayıp; adım bakiyeleri firmada küçük başlar). Funded: %3 günlük duraklatma (gece yarısı bakiye/equity hangisi yüksekse; hesap kapanmaz), %4 max kayıp. Sunucu saati GMT+2/+3.',
      estimated_rules: [],
      reset_tz: 'Europe/Athens',
      reset_tz_required: false,
      starting_balances: [20000, 100000, 250000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Step 1', verified: true, profit_target_pct: 6, daily_loss_limit_pct: null, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 5, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Europe/Athens' }),
        makePhase({ phase_index: 1, phase_name: 'Step 2', verified: true, profit_target_pct: 6, daily_loss_limit_pct: null, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 5, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Europe/Athens' }),
        makePhase({ phase_index: 2, phase_name: 'Step 3', verified: true, profit_target_pct: 6, daily_loss_limit_pct: null, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 5, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Europe/Athens' }),
        makePhase({ phase_index: 3, phase_name: 'Funded (Pro)', verified: true, profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 4, max_loss_type: 'static', daily_loss_action: 'pause', min_trading_days: 0, reset_tz: 'Europe/Athens' })
      ]
    },

    'alpha-pro-8-2step': {
      key: 'alpha-pro-8-2step',
      name: 'Alpha Capital (Alpha Pro 8%)',
      firm: 'Alpha Capital',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-05',
      source_url: 'https://help.alphacapitalgroup.uk/en/articles/8420429-alpha-pro-8-10',
      notes: 'Günlük reset 00:00 broker saati: GMT+2, ABD yaz saatinde GMT+3 (şartlar, Ek 1), yani her zaman 17:00 New York. Günlük %4, gün başı BAKİYESİNE göre (equity sayılmaz). Max %8 statik. %40 en iyi gün kuralı yalnızca istek üzerine ödemede.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      reset_hour: 17,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', verified: true, profit_target_pct: 8, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 3, reset_tz: 'America/New_York', reset_hour: 17 }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', verified: true, profit_target_pct: 5, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 3, reset_tz: 'America/New_York', reset_hour: 17 }),
        makePhase({ phase_index: 2, phase_name: 'Funded (Qualified)', verified: true, profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'America/New_York', reset_hour: 17 })
      ]
    },

    'alpha-pro-10-2step': {
      key: 'alpha-pro-10-2step',
      name: 'Alpha Capital (Alpha Pro 10%)',
      firm: 'Alpha Capital',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-05',
      source_url: 'https://help.alphacapitalgroup.uk/en/articles/8420429-alpha-pro-8-10',
      notes: 'Günlük reset 00:00 broker saati: GMT+2, ABD yaz saatinde GMT+3 (şartlar, Ek 1), yani her zaman 17:00 New York. Günlük %5, gün başı BAKİYESİNE göre (equity sayılmaz). Max %10 statik. %40 en iyi gün kuralı yalnızca istek üzerine ödemede.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      reset_hour: 17,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', verified: true, profit_target_pct: 10, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, reset_tz: 'America/New_York', reset_hour: 17 }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', verified: true, profit_target_pct: 5, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, reset_tz: 'America/New_York', reset_hour: 17 }),
        makePhase({ phase_index: 2, phase_name: 'Funded (Qualified)', verified: true, profit_target_pct: null, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'America/New_York', reset_hour: 17 })
      ]
    },

    'alpha-one-1step': {
      key: 'alpha-one-1step',
      name: 'Alpha Capital (Alpha One 10%)',
      firm: 'Alpha Capital',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-05',
      source_url: 'https://help.alphacapitalgroup.uk/en/articles/10097421-alpha-one-6-10-12',
      notes: 'Günlük reset 00:00 broker saati: GMT+2, ABD yaz saatinde GMT+3 (şartlar, Ek 1), yani her zaman 17:00 New York. Günlük %4 (gün başı bakiye/equity hangisi yüksekse). Max %6, en yüksek bakiyeyi izler, başlangıç bakiyesinde kilitlenir (gün sonu mu anlık mı belirtilmemiş). Min 1 işlem günü.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      reset_hour: 17,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (Alpha One)', verified: true, profit_target_pct: 10, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 1, reset_tz: 'America/New_York', reset_hour: 17 }),
        makePhase({ phase_index: 1, phase_name: 'Funded (Qualified)', verified: true, profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'America/New_York', reset_hour: 17 })
      ]
    },

    'e8-classic-1step': {
      key: 'e8-classic-1step',
      name: 'E8 Markets (E8 Classic)',
      firm: 'E8 Markets',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://intercom.help/e8/en/articles/18310577-e8-classic-v-2',
      notes: 'Gece yarısı sunucu saati (resmi ofset yayınlanmamış; genelde GMT+2/+3). Günlük limit başlangıç bakiyesinin yüzdesi olarak sabit tutardır, gün başı bakiyesinden ölçülür. Tek faz: %8 hedef, %2 günlük (satın alırken günlük limitsiz seçenek de var), %4 statik max kayıp. Hesaplar 2K–50K.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Europe/Athens',
      reset_tz_required: false,
      starting_balances: [2000, 5000, 10000, 25000, 50000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (Single Phase)', verified: true, profit_target_pct: 8, daily_loss_limit_pct: 2, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 4, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Europe/Athens' }),
        makePhase({ phase_index: 1, phase_name: 'Funded', verified: true, profit_target_pct: null, daily_loss_limit_pct: 2, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 4, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Europe/Athens' })
      ]
    },

    'e8-one-1step': {
      key: 'e8-one-1step',
      name: 'E8 Markets (E8 One)',
      firm: 'E8 Markets',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://intercom.help/e8/en/articles/11775980-e8-one',
      notes: 'Gece yarısı sunucu saati (resmi ofset yayınlanmamış; genelde GMT+2/+3). Günlük limit başlangıç bakiyesinin yüzdesi olarak sabit tutardır, gün başı bakiyesinden ölçülür. Drawdown satın alırken seçilir (hedef ona göre değişir); varsayılan %6 hedef, %3 günlük, %4 dinamik drawdown: kapanmış en yüksek bakiyeyi izler, başlangıç bakiyesinde kilitlenir. Funded: en iyi gün toplam kârın en çok %40\'ı (ödeme şartı). Kendi seçtiğin değerleri gir.',
      estimated_rules: ['daily_loss', 'max_loss'],
      reset_tz: 'Europe/Athens',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (E8 One)', verified: false, profit_target_pct: 6, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 4, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'Europe/Athens' }),
        makePhase({ phase_index: 1, phase_name: 'Funded', verified: false, profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 4, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, consistency_rule: { enabled: true, max_single_day_profit_pct: 40, basis: 'net_profit' }, reset_tz: 'Europe/Athens' })
      ]
    },

    'brightfunded-2step': {
      key: 'brightfunded-2step',
      name: 'BrightFunded (2-Step Bright)',
      firm: 'BrightFunded',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://brightfunded.com/2-step-bright',
      notes: 'Gün sonu 23:30–23:59 CET (Europe/Prague). Günlük limit başlangıç bakiyesinin yüzdesi (sabit tutar), gün sonu bakiye/equity hangisi yüksekse ondan ölçülür. İşlem günü: en az 60 sn açık kalan bir işlem. Firma sitesi otomatik erişimi engelledi; firmanla kontrol et.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Europe/Prague',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', verified: false, profit_target_pct: 8, daily_loss_limit_pct: 4, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 5, reset_tz: 'Europe/Prague' }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', verified: false, profit_target_pct: 5, daily_loss_limit_pct: 4, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 5, reset_tz: 'Europe/Prague' }),
        makePhase({ phase_index: 2, phase_name: 'Funded', verified: false, profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Europe/Prague' })
      ]
    },

    'brightfunded-1step': {
      key: 'brightfunded-1step',
      name: 'BrightFunded (1-Step)',
      firm: 'BrightFunded',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://brightfunded.com/1-step',
      notes: 'Gün sonu 23:30–23:59 CET (Europe/Prague). Günlük limit başlangıç bakiyesinin yüzdesi (sabit tutar), gün sonu bakiye/equity hangisi yüksekse ondan ölçülür. İşlem günü: en az 60 sn açık kalan bir işlem. Firma sitesi otomatik erişimi engelledi; firmanla kontrol et. Max kayıp %6, anlık equity zirvesini izler, başlangıç bakiyesinde kilitlenir.',
      estimated_rules: ['daily_loss', 'max_loss'],
      reset_tz: 'Europe/Prague',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (1-Step)', verified: false, profit_target_pct: 10, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 5, reset_tz: 'Europe/Prague' }),
        makePhase({ phase_index: 1, phase_name: 'Funded', verified: false, profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'Europe/Prague' })
      ]
    },

    'blueberry-prime-2step': {
      key: 'blueberry-prime-2step',
      name: 'Blueberry Funded (Prime 2-Step)',
      firm: 'Blueberry Funded',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://help.blueberryfunded.com/en/articles/12136509-what-is-the-prime-challenge',
      notes: 'Gün 17:00 New York saatinde biter. Günlük limit başlangıç bakiyesinin %4\'ü (sabit tutar), gün başı bakiye/equity hangisi yüksekse ondan ölçülür. Aktif gün: başlangıç bakiyesinin en az %0,5\'i kadar kapanmış kâr. Min 3 aktif gün 17 Ağustos 2026 ve sonrası hesaplar için (öncekilerde 5). Hesaplar 2.5K–200K.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      reset_hour: 17,
      starting_balances: [2500, 5000, 10000, 25000, 50000, 100000, 200000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', verified: true, profit_target_pct: 8, daily_loss_limit_pct: 4, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, min_day_profit_pct: 0.5, reset_tz: 'America/New_York', reset_hour: 17 }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', verified: true, profit_target_pct: 6, daily_loss_limit_pct: 4, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, min_day_profit_pct: 0.5, reset_tz: 'America/New_York', reset_hour: 17 }),
        makePhase({ phase_index: 2, phase_name: 'Funded', verified: true, profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'America/New_York', reset_hour: 17 })
      ]
    },

    'blueberry-1step': {
      key: 'blueberry-1step',
      name: 'Blueberry Funded (1-Step)',
      firm: 'Blueberry Funded',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://help.blueberryfunded.com/en/articles/12076313-overview-of-the-1-step-plan',
      notes: 'Gün 17:00 New York saatinde biter. Günlük limit başlangıç bakiyesinin %4\'ü (sabit tutar), gün başı bakiye/equity hangisi yüksekse ondan ölçülür. Aktif gün: başlangıç bakiyesinin en az %0,5\'i kadar kapanmış kâr. Max %6 statik.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      reset_hour: 17,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (1-Step)', verified: true, profit_target_pct: 10, daily_loss_limit_pct: 4, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 3, min_day_profit_pct: 0.5, reset_tz: 'America/New_York', reset_hour: 17 }),
        makePhase({ phase_index: 1, phase_name: 'Funded', verified: true, profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'America/New_York', reset_hour: 17 })
      ]
    },

    'maven-2step': {
      key: 'maven-2step',
      name: 'Maven Trading (2-Step)',
      firm: 'Maven Trading',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://maventrading.com/challenges/2-step',
      notes: 'Reset 00:00 UTC. Günlük %4, resetteki bakiye/equity hangisi yüksekse onun yüzdesi. Max %8 statik. En az 3 kârlı gün (her biri başlangıç bakiyesinin %0,5\'i). Hesaplar 2K–100K.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'UTC',
      reset_tz_required: false,
      starting_balances: [2000, 5000, 10000, 20000, 50000, 100000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', verified: true, profit_target_pct: 8, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 3, min_day_profit_pct: 0.5, reset_tz: 'UTC' }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', verified: true, profit_target_pct: 5, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 3, min_day_profit_pct: 0.5, reset_tz: 'UTC' }),
        makePhase({ phase_index: 2, phase_name: 'Funded', verified: true, profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'UTC' })
      ]
    },

    'maven-1step': {
      key: 'maven-1step',
      name: 'Maven Trading (1-Step)',
      firm: 'Maven Trading',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://maventrading.com/challenges/1-step',
      notes: 'Reset 00:00 UTC. Günlük %3 (resetteki bakiye/equity hangisi yüksekse). Max %5, anlık equity zirvesini izler; kilit seviyesi resmi sayfada belirtilmemiş (burada başlangıç bakiyesi varsayıldı). Hesaplar 2K–100K.',
      estimated_rules: ['daily_loss', 'max_loss'],
      reset_tz: 'UTC',
      reset_tz_required: false,
      starting_balances: [2000, 5000, 10000, 20000, 50000, 100000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (1-Step)', verified: false, profit_target_pct: 8, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 5, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'UTC' }),
        makePhase({ phase_index: 1, phase_name: 'Funded', verified: false, profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 5, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'UTC' })
      ]
    },

    'fxify-2step': {
      key: 'fxify-2step',
      name: 'FXIFY (2-Phase Classic)',
      firm: 'FXIFY',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://intercom.help/fxify/en/articles/14834680-the-2-phase-classic-account',
      notes: 'Gün 17:00 New York saatinde biter. Günlük %4, önceki günün 17:00 bakiyesine göre. Max %10 statik. Faz 1 hedefi %5, Faz 2 %10. Funded: en iyi gün toplam kârın en çok %25\'i (ödeme şartı).',
      estimated_rules: ['daily_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      reset_hour: 17,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', verified: true, profit_target_pct: 5, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 4, reset_tz: 'America/New_York', reset_hour: 17 }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', verified: true, profit_target_pct: 10, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 4, reset_tz: 'America/New_York', reset_hour: 17 }),
        makePhase({ phase_index: 2, phase_name: 'Funded', verified: true, profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, consistency_rule: { enabled: true, max_single_day_profit_pct: 25, basis: 'net_profit' }, reset_tz: 'America/New_York', reset_hour: 17 })
      ]
    },

    'fxify-1step': {
      key: 'fxify-1step',
      name: 'FXIFY (1-Phase)',
      firm: 'FXIFY',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://intercom.help/fxify/en/articles/14834059-the-1-phase-account',
      notes: 'Gün 17:00 New York saatinde biter. Günlük %3, önceki günün 17:00 bakiyesine göre. Max %6, en yüksek bakiyeyi izler; değerlendirmede kilitlenmez (başlangıç bakiyesinde kilit ilk ödeme isteğinde).',
      estimated_rules: ['daily_loss', 'max_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      reset_hour: 17,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (One Phase)', verified: false, profit_target_pct: 10, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'none', min_trading_days: 5, reset_tz: 'America/New_York', reset_hour: 17 }),
        makePhase({ phase_index: 1, phase_name: 'Funded', verified: false, profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'none', min_trading_days: 0, reset_tz: 'America/New_York', reset_hour: 17 })
      ]
    },

    'gft-2step': {
      key: 'gft-2step',
      name: 'Goat Funded Trader (2 Step GOAT)',
      firm: 'Goat Funded Trader',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://help.goatfundedtrader.com/2-step-goat.html',
      notes: 'Gün 17:00 New York saatinde biter. Günlük limit o anki bakiye/equity hangisi yüksekse onun yüzdesi. Kârlı gün: en az bir kapanmış işlem ve başlangıç bakiyesinin %0,5\'i kadar net kâr. Max %10 statik.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      reset_hour: 17,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', verified: true, profit_target_pct: 8, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, min_day_profit_pct: 0.5, reset_tz: 'America/New_York', reset_hour: 17 }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', verified: true, profit_target_pct: 6, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, min_day_profit_pct: 0.5, reset_tz: 'America/New_York', reset_hour: 17 }),
        makePhase({ phase_index: 2, phase_name: 'Funded', verified: true, profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'America/New_York', reset_hour: 17 })
      ]
    },

    'gft-1step': {
      key: 'gft-1step',
      name: 'Goat Funded Trader (1-Step)',
      firm: 'Goat Funded Trader',
      category: 'forex',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://help.goatfundedtrader.com/1-step.html',
      notes: 'Gün 17:00 New York saatinde biter. Günlük limit o anki bakiye/equity hangisi yüksekse onun yüzdesi. Kârlı gün: en az bir kapanmış işlem ve başlangıç bakiyesinin %0,5\'i kadar net kâr. Günlük %3 (satın alırken %2 seçeneği var), max %6 statik.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      reset_hour: 17,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (1-Step)', verified: true, profit_target_pct: 10, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 3, min_day_profit_pct: 0.5, reset_tz: 'America/New_York', reset_hour: 17 }),
        makePhase({ phase_index: 1, phase_name: 'Funded', verified: true, profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'America/New_York', reset_hour: 17 })
      ]
    },

    'topstep-combine': {
      key: 'topstep-combine',
      name: 'Topstep (Trading Combine)',
      firm: 'Topstep',
      category: 'futures',
      version: '2026.3',
      last_verified: '2026-12-05',
      source_url: 'https://help.topstep.com/en/articles/8284197-trading-combine-parameters',
      notes: 'İşlem günü 17:00 CT\'de başlar. Max Loss Limit 50K $2.000, 100K $3.000, 150K $4.500; gün sonu bakiyesini izler (anlık uygulanır), başlangıç bakiyesinde kilitlenir. Günlük limit isteğe bağlı ek (%2: $1.000/$2.000/$3.000; ihlal değil, günü durdurur). Tutarlılık: en iyi gün kâr hedefinin %55\'inden az olmalı; aşılırsa hedef yükselir. XFA: bakiye $0\'dan başlar (MLL -$2.000/-$3.000/-$4.500, gün sonu izler, $0\'da kilitlenir; ilk ödemeden sonra $0). Ödeme (Standard): en az $150 net kârlı 5 gün (ardışık olmayabilir); Consistency yolu (3 gün, en iyi gün kârın en çok %40\'ı) burada modellenmedi.',
      estimated_rules: [],
      reset_tz: 'America/Chicago',
      reset_tz_required: false,
      reset_hour: 17,
      starting_balances: [50000, 100000, 150000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Trading Combine', verified: true, profit_target_pct: 6, daily_loss_limit_pct: null, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 4, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 2, consistency_rule: { enabled: true, max_single_day_profit_pct: 55, basis: 'profit_target' }, size_overrides: { '50000': { max_loss_limit_pct: 4 }, '100000': { max_loss_limit_pct: 3 }, '150000': { max_loss_limit_pct: 3 } }, reset_tz: 'America/Chicago', reset_hour: 17 }),
        makePhase({ phase_index: 1, phase_name: 'Express Funded (XFA)', verified: true, balance_display: 'zero_based', payout_rule: { min_profit_days: 5, min_day_profit_amount: 150 }, profit_target_pct: null, daily_loss_limit_pct: null, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 4, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, size_overrides: { '50000': { max_loss_limit_pct: 4 }, '100000': { max_loss_limit_pct: 3 }, '150000': { max_loss_limit_pct: 3 } }, reset_tz: 'America/Chicago', reset_hour: 17 })
      ]
    },

    'apex-eod': {
      key: 'apex-eod',
      name: 'Apex Trader Funding (EOD)',
      firm: 'Apex Trader Funding',
      category: 'futures',
      version: '2026.3',
      last_verified: '2026-12-05',
      source_url: 'https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-evaluations/',
      notes: 'Firma sitesi otomatik erişimi engelledi, değerler resmi sayfaların arama özetlerinden (Apex 4.0); firmanla kontrol et. İşlem günü 18:00 ET\'de başlar. Drawdown 25K $1.000, 50K $2.000, 100K $3.000, 150K $4.000. Değerlendirme: gün sonu trailing (hedef seviyesine gelince kilitlenir, yani geçişte), günlük limit $500/$1.000/$1.500/$2.000 duraklatır, 30 takvim günü. PA (4.0, 1 Mart 2026 ve sonrası hesaplar): başlangıç + $100\'da kilitlenir; günlük limit seviyeye göre kademeli (gün başındaki kâra göre: 25K $500 / $2.000 kârdan sonra $1.250; 50K $1.000 / $3.000+ $2.000 / $6.000+ $3.000; 100K $1.750; 150K $2.500, üst kademeler görülemedi), aşılınca seans durur, hesap kapanmaz. Ödeme: 5 gün, günde en az $100/$250/$300/$350; en iyi gün son ödemeden beri kârın %50\'sinden az; talep için asgari bakiye $26.600/$52.600/$103.600.',
      estimated_rules: [],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      reset_hour: 18,
      starting_balances: [25000, 50000, 100000, 150000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Evaluation (EOD)', verified: false, profit_target_pct: 6, daily_loss_limit_pct: 2, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 4, max_loss_type: 'eod_trailing', daily_loss_action: 'pause', max_loss_trail_lock: 'none', min_trading_days: 0, max_calendar_days: 30, size_overrides: { '25000': { max_loss_limit_pct: 4, daily_loss_limit_pct: 2 }, '50000': { max_loss_limit_pct: 4, daily_loss_limit_pct: 2 }, '100000': { max_loss_limit_pct: 3, daily_loss_limit_pct: 1.5 }, '150000': { max_loss_limit_pct: 2.6666667, daily_loss_limit_pct: 1.3333333 } }, reset_tz: 'America/New_York', reset_hour: 18 }),
        makePhase({ phase_index: 1, phase_name: 'Performance Account (PA)', verified: false, profit_target_pct: null, daily_loss_limit_pct: null, daily_loss_action: 'pause', daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 4, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', max_loss_trail_lock_offset: 100, min_trading_days: 0, consistency_rule: { enabled: true, max_single_day_profit_pct: 50, basis: 'net_profit' }, size_overrides: { '25000': { max_loss_limit_pct: 4, daily_loss_tiers: [{ min_profit: 0, amount: 500 }, { min_profit: 2000, amount: 1250 }], payout_rule: { min_profit_days: 5, min_day_profit_amount: 100, min_balance: 26600 } }, '50000': { max_loss_limit_pct: 4, daily_loss_tiers: [{ min_profit: 0, amount: 1000 }, { min_profit: 3000, amount: 2000 }, { min_profit: 6000, amount: 3000 }], payout_rule: { min_profit_days: 5, min_day_profit_amount: 250, min_balance: 52600 } }, '100000': { max_loss_limit_pct: 3, daily_loss_tiers: [{ min_profit: 0, amount: 1750 }], payout_rule: { min_profit_days: 5, min_day_profit_amount: 300, min_balance: 103600 } }, '150000': { max_loss_limit_pct: 2.6666667, daily_loss_tiers: [{ min_profit: 0, amount: 2500 }], payout_rule: { min_profit_days: 5, min_day_profit_amount: 350 } } }, reset_tz: 'America/New_York', reset_hour: 18 })
      ]
    },

    'apex-intraday': {
      key: 'apex-intraday',
      name: 'Apex Trader Funding (Intraday)',
      firm: 'Apex Trader Funding',
      category: 'futures',
      version: '2026.3',
      last_verified: '2026-12-05',
      source_url: 'https://apextraderfunding.com/help-center/evaluation-accounts-ea/intraday-trailing-drawdown-evaluations/',
      notes: 'Firma sitesi otomatik erişimi engelledi, değerler resmi sayfaların arama özetlerinden (Apex 4.0); firmanla kontrol et. İşlem günü 18:00 ET\'de başlar. Drawdown 25K $1.000, 50K $2.000, 100K $3.000, 150K $4.000. Drawdown anlık (gerçekleşmemiş kâr dahil) zirveyi izler. Değerlendirmede günlük limit yok. PA (4.0): başlangıç + $100\'da kilitlenir; günlük limit EOD PA ile aynı kademeli (aşılınca seans durur). Ödeme: 5 gün, günde en az $100/$200/$250/$300; en iyi gün toplam kârın %50\'sinden az.',
      estimated_rules: ['max_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      reset_hour: 18,
      starting_balances: [25000, 50000, 100000, 150000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Evaluation (Intraday)', verified: false, profit_target_pct: 6, daily_loss_limit_pct: null, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 4, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'none', min_trading_days: 0, size_overrides: { '25000': { max_loss_limit_pct: 4 }, '50000': { max_loss_limit_pct: 4 }, '100000': { max_loss_limit_pct: 3 }, '150000': { max_loss_limit_pct: 2.6666667 } }, reset_tz: 'America/New_York', reset_hour: 18 }),
        makePhase({ phase_index: 1, phase_name: 'Performance Account (PA)', verified: false, profit_target_pct: null, daily_loss_limit_pct: null, daily_loss_action: 'pause', daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 4, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'at_starting_balance', max_loss_trail_lock_offset: 100, min_trading_days: 0, consistency_rule: { enabled: true, max_single_day_profit_pct: 50, basis: 'net_profit' }, size_overrides: { '25000': { max_loss_limit_pct: 4, daily_loss_tiers: [{ min_profit: 0, amount: 500 }, { min_profit: 2000, amount: 1250 }], payout_rule: { min_profit_days: 5, min_day_profit_amount: 100 } }, '50000': { max_loss_limit_pct: 4, daily_loss_tiers: [{ min_profit: 0, amount: 1000 }, { min_profit: 3000, amount: 2000 }, { min_profit: 6000, amount: 3000 }], payout_rule: { min_profit_days: 5, min_day_profit_amount: 200 } }, '100000': { max_loss_limit_pct: 3, daily_loss_tiers: [{ min_profit: 0, amount: 1750 }], payout_rule: { min_profit_days: 5, min_day_profit_amount: 250 } }, '150000': { max_loss_limit_pct: 2.6666667, daily_loss_tiers: [{ min_profit: 0, amount: 2500 }], payout_rule: { min_profit_days: 5, min_day_profit_amount: 300 } } }, reset_tz: 'America/New_York', reset_hour: 18 })
      ]
    },

    'myfundedfutures-pro': {
      key: 'myfundedfutures-pro',
      name: 'MyFundedFutures (Pro)',
      firm: 'MyFundedFutures',
      category: 'futures',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://myfundedfutures.com/plans/pro',
      notes: 'İşlem günü 18:00 ET\'de başlar. Max kayıp 50K $2.000, 100K $3.000, 150K $4.500; gün sonu zirvesini izler. Günlük limit yok. Değerlendirmede en iyi gün toplam kârın %50\'sinden az; min 2 gün. Sim Funded: ilk onaylı ödemeden sonra başlangıç + $100\'da kalıcı kilitlenir (ödemeden önce izlemeye devam eder).',
      estimated_rules: [],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      reset_hour: 18,
      starting_balances: [50000, 100000, 150000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Evaluation', verified: true, profit_target_pct: 6, daily_loss_limit_pct: null, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 4, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'none', min_trading_days: 2, consistency_rule: { enabled: true, max_single_day_profit_pct: 50, basis: 'net_profit' }, size_overrides: { '50000': { max_loss_limit_pct: 4 }, '100000': { max_loss_limit_pct: 3 }, '150000': { max_loss_limit_pct: 3 } }, reset_tz: 'America/New_York', reset_hour: 18 }),
        makePhase({ phase_index: 1, phase_name: 'Sim Funded', verified: false, profit_target_pct: null, daily_loss_limit_pct: null, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 4, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'none', min_trading_days: 0, size_overrides: { '50000': { max_loss_limit_pct: 4 }, '100000': { max_loss_limit_pct: 3 }, '150000': { max_loss_limit_pct: 3 } }, reset_tz: 'America/New_York', reset_hour: 18 })
      ]
    },

    'takeprofittrader-test': {
      key: 'takeprofittrader-test',
      name: 'Take Profit Trader (Classic)',
      firm: 'Take Profit Trader',
      category: 'futures',
      version: '2026.3',
      last_verified: '2026-12-03',
      source_url: 'https://takeprofittrader.com/',
      notes: 'Classic plan: Test\'te gün sonu trailing, PRO\'da anlık trailing; ikisi de başlangıç bakiyesinde kilitlenir. Drawdown 25K $1.000, 50K $2.000, 150K $4.500. Günlük limit yok. Min 3 gün; Test\'te %50 tutarlılık (aşmak ihlal değil; resmi kaynaklar toplam kâr mı hedef mi konusunda çelişiyor). Reset saati doğrulanmadı (18:00 ET varsayıldı). Yardım merkezi otomatik erişimi engelledi; firmanla kontrol et.',
      estimated_rules: ['max_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      reset_hour: 18,
      starting_balances: [25000, 50000, 150000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Test', verified: false, profit_target_pct: 6, daily_loss_limit_pct: null, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 4, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 3, consistency_rule: { enabled: true, max_single_day_profit_pct: 50, basis: 'net_profit' }, size_overrides: { '25000': { max_loss_limit_pct: 4 }, '50000': { max_loss_limit_pct: 4 }, '150000': { max_loss_limit_pct: 3 } }, reset_tz: 'America/New_York', reset_hour: 18 }),
        makePhase({ phase_index: 1, phase_name: 'PRO Account', verified: false, profit_target_pct: null, daily_loss_limit_pct: null, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 4, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, size_overrides: { '25000': { max_loss_limit_pct: 4 }, '50000': { max_loss_limit_pct: 4 }, '150000': { max_loss_limit_pct: 3 } }, reset_tz: 'America/New_York', reset_hour: 18 })
      ]
    },

    'takeprofittrader-eod': {
      key: 'takeprofittrader-eod',
      name: 'Take Profit Trader (EOD)',
      firm: 'Take Profit Trader',
      category: 'futures',
      version: '2026.3',
      last_verified: '2026-12-05',
      source_url: 'https://takeprofittraderhelp.zendesk.com/',
      notes: 'EOD planı (23 Kasım 2026 ve sonrası hesaplar). Drawdown gün sonu kapanış bakiyesiyle ölçülür, başlangıç bakiyesine gelince izlemeyi bırakır. PRO günlük limit $500 (25K) / $1.000 (50K) / $2.500 (150K), gerçekleşmemiş kâr/zarar ve komisyon dahil: bakiye başlangıcın üstündeyken aşılırsa yalnızca seans durur, başlangıcın altındayken aşılırsa hesap düşer. PRO günlük kâr sınırı $5.000 (modellenmedi). Test fazı Classic Test ile aynı varsayıldı. Reset saati doğrulanmadı (18:00 ET varsayıldı). Yardım merkezi otomatik erişimi engelledi, değerler resmi arama özetlerinden; firmanla kontrol et.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      reset_hour: 18,
      starting_balances: [25000, 50000, 150000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Test', verified: false, profit_target_pct: 6, daily_loss_limit_pct: null, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 4, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 3, consistency_rule: { enabled: true, max_single_day_profit_pct: 50, basis: 'net_profit' }, size_overrides: { '25000': { max_loss_limit_pct: 4 }, '50000': { max_loss_limit_pct: 4 }, '150000': { max_loss_limit_pct: 3 } }, reset_tz: 'America/New_York', reset_hour: 18 }),
        makePhase({ phase_index: 1, phase_name: 'PRO (EOD)', verified: false, profit_target_pct: null, daily_loss_limit_pct: 2, daily_loss_amount_base: 'initial_balance', daily_loss_action: 'pause_above_start', max_loss_limit_pct: 4, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, size_overrides: { '25000': { max_loss_limit_pct: 4, daily_loss_limit_pct: 2 }, '50000': { max_loss_limit_pct: 4, daily_loss_limit_pct: 2 }, '150000': { max_loss_limit_pct: 3, daily_loss_limit_pct: 1.6666667 } }, reset_tz: 'America/New_York', reset_hour: 18 })
      ]
    },

    'tradeify-growth': {
      key: 'tradeify-growth',
      name: 'Tradeify (Growth)',
      firm: 'Tradeify',
      category: 'futures',
      version: '2026.3',
      last_verified: '2026-12-05',
      source_url: 'https://help.tradeify.co/en/articles/10495915-growth-evaluation-accounts',
      notes: 'İşlem günü 17:00 CT (18:00 ET) başlar. Drawdown 25K $1.000, 50K $2.000, 100K $3.500, 150K $5.000; gün sonu trailing. Günlük limit $600/$1.250/$2.500/$3.750 günü durdurur (ihlal değil). Değerlendirmede kilit ve tutarlılık yok. Funded: başlangıç + $100\'da kilitlenir, en iyi gün toplam kârın en çok %35\'i (ödeme şartı). Ödeme: kârı $100/$150/$200/$250\'dan fazla 5+ gün (her ödemede sıfırlanır), asgari bakiye $26.500/$53.000/$104.500/$156.500. Yardım merkezi otomatik erişimi engelledi; firmanla kontrol et.',
      estimated_rules: [],
      reset_tz: 'America/Chicago',
      reset_tz_required: false,
      reset_hour: 17,
      starting_balances: [25000, 50000, 100000, 150000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Growth Evaluation', verified: false, profit_target_pct: 6, daily_loss_limit_pct: 2.5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 4, max_loss_type: 'eod_trailing', daily_loss_action: 'pause', max_loss_trail_lock: 'none', min_trading_days: 0, size_overrides: { '25000': { max_loss_limit_pct: 4, daily_loss_limit_pct: 2.4 }, '50000': { max_loss_limit_pct: 4, daily_loss_limit_pct: 2.5 }, '100000': { max_loss_limit_pct: 3.5, daily_loss_limit_pct: 2.5 }, '150000': { max_loss_limit_pct: 3.3333333, daily_loss_limit_pct: 2.5 } }, reset_tz: 'America/Chicago', reset_hour: 17 }),
        makePhase({ phase_index: 1, phase_name: 'Sim Funded', verified: false, profit_target_pct: null, daily_loss_limit_pct: 2.5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 4, max_loss_type: 'eod_trailing', daily_loss_action: 'pause', max_loss_trail_lock: 'at_starting_balance', max_loss_trail_lock_offset: 100, min_trading_days: 0, consistency_rule: { enabled: true, max_single_day_profit_pct: 35, basis: 'net_profit' }, size_overrides: { '25000': { max_loss_limit_pct: 4, daily_loss_limit_pct: 2.4, payout_rule: { min_profit_days: 5, min_day_profit_amount: 100, strictly_greater: true, min_balance: 26500 } }, '50000': { max_loss_limit_pct: 4, daily_loss_limit_pct: 2.5, payout_rule: { min_profit_days: 5, min_day_profit_amount: 150, strictly_greater: true, min_balance: 53000 } }, '100000': { max_loss_limit_pct: 3.5, daily_loss_limit_pct: 2.5, payout_rule: { min_profit_days: 5, min_day_profit_amount: 200, strictly_greater: true, min_balance: 104500 } }, '150000': { max_loss_limit_pct: 3.3333333, daily_loss_limit_pct: 2.5, payout_rule: { min_profit_days: 5, min_day_profit_amount: 250, strictly_greater: true, min_balance: 156500 } } }, reset_tz: 'America/Chicago', reset_hour: 17 })
      ]
    },

    'custom': {
      key: 'custom',
      name: 'Özel Şablon (Custom)',
      firm: 'Custom',
      category: 'custom',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: '',
      notes: 'Kullanıcı tarafından tamamen özelleştirilebilir prop hesabı şablonu.',
      estimated_rules: [],
      reset_tz: 'UTC',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({
          phase_index: 0,
          phase_name: 'Phase 1',
          verified: true,            // kullanıcının kendi kuralları: "doğrulanmadı" uyarısı gerekmez
          profit_target_pct: 10,
          daily_loss_limit_pct: 5,
          daily_loss_amount_base: 'initial_balance',
          daily_loss_type: 'balance_based',
          max_loss_limit_pct: 10,
          max_loss_type: 'static',
          max_loss_trail_lock: 'at_starting_balance',
          min_trading_days: 4,
          reset_tz: 'UTC'
        })
      ]
    }
  };

  /**
   * Returns a list of all prop firm templates.
   */
  function getPropTemplates() {
    return Object.values(PROP_TEMPLATES);
  }

  /**
   * Returns a single template by key or null.
   */
  function getPropTemplate(key) {
    return PROP_TEMPLATES[key] || null;
  }

  /**
   * Returns default rule config for given template key, phase index and optional startingBalance.
   */
  function getDefaultRules(templateKey, phaseIndex, startingBalance) {
    if (phaseIndex === undefined || phaseIndex === null) phaseIndex = 0;
    var template = getPropTemplate(templateKey);
    if (!template || !template.phases) return null;
    var rawPhase = template.phases.find(function (p) { return p.phase_index === phaseIndex; }) || template.phases[0];
    var phase = Object.assign({}, rawPhase);
    if (startingBalance !== undefined && startingBalance !== null && rawPhase.size_overrides) {
      var ov = rawPhase.size_overrides[String(Number(startingBalance))];
      if (ov && typeof ov === 'object') {
        phase = Object.assign(phase, ov);
      }
    }
    return {
      template_key: template.key,
      template_version: template.version,
      firm: template.firm,
      category: template.category || 'forex',
      last_verified: template.last_verified,
      source_url: template.source_url,
      notes: template.notes,
      estimated_rules: (template.estimated_rules || []).slice(),
      reset_tz: phase.reset_tz !== undefined ? phase.reset_tz : (template.reset_tz || null),
      reset_tz_required: Boolean(phase.reset_tz_required !== undefined ? phase.reset_tz_required : template.reset_tz_required),
      phase_index: phase.phase_index,
      phase_name: phase.phase_name,
      verified: Boolean(phase.verified),
      profit_target_pct: phase.profit_target_pct,
      daily_loss_limit_pct: phase.daily_loss_limit_pct,
      daily_loss_amount_base: phase.daily_loss_amount_base || 'initial_balance',
      daily_loss_basis: phase.daily_loss_basis || 'day_start_balance',
      daily_loss_type: phase.daily_loss_type || 'balance_based',
      daily_loss_action: phase.daily_loss_action || 'breach',
      max_loss_limit_pct: phase.max_loss_limit_pct,
      max_loss_type: phase.max_loss_type || 'static',
      max_loss_trail_lock: phase.max_loss_trail_lock || 'none',
      max_loss_trail_lock_offset: Number(phase.max_loss_trail_lock_offset) > 0 ? Number(phase.max_loss_trail_lock_offset) : 0,
      min_trading_days: phase.min_trading_days,
      min_day_profit_pct: phase.min_day_profit_pct !== undefined ? phase.min_day_profit_pct : null,
      min_day_profit_amount: phase.min_day_profit_amount !== undefined ? phase.min_day_profit_amount : null,
      max_trading_days: phase.max_trading_days,
      max_calendar_days: phase.max_calendar_days !== undefined ? phase.max_calendar_days : null,
      consistency_rule: Object.assign({ enabled: false, max_single_day_profit_pct: null, basis: 'positive_days' }, phase.consistency_rule || {}),
      daily_loss_tiers: Array.isArray(phase.daily_loss_tiers) ? phase.daily_loss_tiers.map(function (t) { return { min_profit: t.min_profit, amount: t.amount }; }) : null,
      payout_rule: phase.payout_rule ? Object.assign({}, phase.payout_rule) : null,
      balance_display: phase.balance_display === 'zero_based' ? 'zero_based' : 'standard',
      default_time_shift_hours: phase.default_time_shift_hours || 0,
      reset_hour: Number(phase.reset_hour) > 0 ? Number(phase.reset_hour) : 0,
      allow_custom: phase.allow_custom !== undefined ? phase.allow_custom : true
    };
  }

  /**
   * Returns branding info for a prop firm (official logo, symbol, badge CSS class, colors).
   * @param {string} firmOrKey - Firm name or template key
   */
  function getPropFirmInfo(firmOrKey) {
    var raw = String(firmOrKey || '').trim().toLowerCase();

    if (raw.indexOf('ftmo') !== -1) {
      return {
        id: 'ftmo', name: 'FTMO',
        logo: '/images/props/ftmo-symbol.svg', symbolLogo: '/images/props/ftmo-symbol.svg',
        badgeClass: 'prop-ftmo', accentColor: '#00d2ff',
        bgGradient: 'linear-gradient(135deg, rgba(8, 14, 37, 0.95), rgba(10, 24, 55, 0.85))'
      };
    }

    if (raw.indexOf('myfundedfutures') !== -1 || raw.indexOf('my funded futures') !== -1 || raw.indexOf('mff-') !== -1 || raw === 'mff') {
      return {
        id: 'myfundedfutures', name: 'MyFundedFutures',
        logo: '/images/props/mff-symbol.svg', symbolLogo: '/images/props/mff-symbol.svg',
        badgeClass: 'prop-mff', accentColor: '#06b6d4',
        bgGradient: 'linear-gradient(135deg, rgba(6, 24, 32, 0.95), rgba(8, 36, 48, 0.85))'
      };
    }

    if (raw.indexOf('fundednext') !== -1 || raw.indexOf('funded next') !== -1) {
      return {
        id: 'fundednext', name: 'FundedNext',
        logo: '/images/props/fundednext-symbol.svg', symbolLogo: '/images/props/fundednext-symbol.svg',
        badgeClass: 'prop-fundednext', accentColor: '#d946ef',
        bgGradient: 'linear-gradient(135deg, rgba(20, 9, 43, 0.95), rgba(30, 11, 60, 0.85))'
      };
    }

    if (raw.indexOf('fundingpips') !== -1 || raw.indexOf('funding pips') !== -1) {
      return {
        id: 'fundingpips', name: 'FundingPips',
        logo: '/images/props/fundingpips-symbol.svg', symbolLogo: '/images/props/fundingpips-symbol.svg',
        badgeClass: 'prop-fundingpips', accentColor: '#38bdf8',
        bgGradient: 'linear-gradient(135deg, rgba(6, 12, 29, 0.95), rgba(8, 20, 48, 0.85))'
      };
    }

    if (raw.indexOf('bem') !== -1) {
      return {
        id: 'bem', name: 'BEM Funding',
        logo: '/images/props/bem-symbol.svg', symbolLogo: '/images/props/bem-symbol.svg',
        badgeClass: 'prop-bem', accentColor: '#38bdf8',
        bgGradient: 'linear-gradient(135deg, rgba(8, 18, 38, 0.95), rgba(14, 28, 58, 0.85))'
      };
    }

    if (raw.indexOf('brightfunded') !== -1 || raw.indexOf('bright funded') !== -1) {
      return {
        id: 'brightfunded', name: 'BrightFunded',
        logo: '/images/props/brightfunded-symbol.svg', symbolLogo: '/images/props/brightfunded-symbol.svg',
        badgeClass: 'prop-brightfunded', accentColor: '#f59e0b',
        bgGradient: 'linear-gradient(135deg, rgba(28, 20, 6, 0.95), rgba(44, 30, 8, 0.85))'
      };
    }

    if (raw.indexOf('blueberry') !== -1) {
      return {
        id: 'blueberry', name: 'Blueberry Funded',
        logo: '/images/props/blueberry-symbol.svg', symbolLogo: '/images/props/blueberry-symbol.svg',
        badgeClass: 'prop-blueberry', accentColor: '#3b82f6',
        bgGradient: 'linear-gradient(135deg, rgba(8, 16, 40, 0.95), rgba(12, 24, 60, 0.85))'
      };
    }

    if (raw.indexOf('maven') !== -1) {
      return {
        id: 'maven', name: 'Maven Trading',
        logo: '/images/props/maven-symbol.svg', symbolLogo: '/images/props/maven-symbol.svg',
        badgeClass: 'prop-maven', accentColor: '#8b5cf6',
        bgGradient: 'linear-gradient(135deg, rgba(18, 10, 38, 0.95), rgba(28, 14, 58, 0.85))'
      };
    }

    if (raw.indexOf('fxify') !== -1) {
      return {
        id: 'fxify', name: 'FXIFY',
        logo: '/images/props/fxify-symbol.svg', symbolLogo: '/images/props/fxify-symbol.svg',
        badgeClass: 'prop-fxify', accentColor: '#10b981',
        bgGradient: 'linear-gradient(135deg, rgba(6, 26, 20, 0.95), rgba(8, 40, 30, 0.85))'
      };
    }

    if (raw.indexOf('gft') !== -1 || raw.indexOf('goat') !== -1) {
      return {
        id: 'gft', name: 'Goat Funded Trader',
        logo: '/images/props/gft-symbol.svg', symbolLogo: '/images/props/gft-symbol.svg',
        badgeClass: 'prop-gft', accentColor: '#f43f5e',
        bgGradient: 'linear-gradient(135deg, rgba(32, 8, 18, 0.95), rgba(48, 12, 26, 0.85))'
      };
    }

    if (raw.indexOf('apex') !== -1) {
      return {
        id: 'apex', name: 'Apex Trader Funding',
        logo: '/images/props/apex-symbol.svg', symbolLogo: '/images/props/apex-symbol.svg',
        badgeClass: 'prop-apex', accentColor: '#f97316',
        bgGradient: 'linear-gradient(135deg, rgba(28, 14, 6, 0.95), rgba(42, 18, 8, 0.85))'
      };
    }

    if (raw.indexOf('topstep') !== -1) {
      return {
        id: 'topstep', name: 'Topstep',
        logo: '/images/props/topstep-symbol.svg', symbolLogo: '/images/props/topstep-symbol.svg',
        badgeClass: 'prop-topstep', accentColor: '#eab308',
        bgGradient: 'linear-gradient(135deg, rgba(28, 22, 6, 0.95), rgba(42, 32, 8, 0.85))'
      };
    }

    if (raw.indexOf('takeprofit') !== -1 || raw.indexOf('take profit') !== -1 || raw === 'tpt') {
      return {
        id: 'takeprofittrader', name: 'Take Profit Trader',
        logo: '/images/props/tpt-symbol.svg', symbolLogo: '/images/props/tpt-symbol.svg',
        badgeClass: 'prop-tpt', accentColor: '#f97316',
        bgGradient: 'linear-gradient(135deg, rgba(30, 18, 6, 0.95), rgba(44, 24, 8, 0.85))'
      };
    }

    if (raw.indexOf('tradeify') !== -1) {
      return {
        id: 'tradeify', name: 'Tradeify',
        logo: '/images/props/tradeify-symbol.svg', symbolLogo: '/images/props/tradeify-symbol.svg',
        badgeClass: 'prop-tradeify', accentColor: '#d946ef',
        bgGradient: 'linear-gradient(135deg, rgba(26, 10, 34, 0.95), rgba(40, 14, 52, 0.85))'
      };
    }

    if (raw.indexOf('5ers') !== -1 || raw.indexOf('the5ers') !== -1 || raw.indexOf('five percent') !== -1) {
      return {
        id: 'the5ers', name: 'The5ers',
        logo: '/images/props/the5ers-symbol.svg', symbolLogo: '/images/props/the5ers-symbol.svg',
        badgeClass: 'prop-the5ers', accentColor: '#22c55e',
        bgGradient: 'linear-gradient(135deg, rgba(6, 26, 14, 0.95), rgba(8, 38, 20, 0.85))'
      };
    }

    if (raw.indexOf('e8') !== -1) {
      return {
        id: 'e8', name: 'E8 Markets',
        logo: '/images/props/e8-symbol.svg', symbolLogo: '/images/props/e8-symbol.svg',
        badgeClass: 'prop-e8', accentColor: '#4fe3a4',
        bgGradient: 'linear-gradient(135deg, rgba(6, 24, 22, 0.95), rgba(8, 36, 32, 0.85))'
      };
    }

    if (raw.indexOf('alpha') !== -1 || raw.indexOf('acg') !== -1) {
      return {
        id: 'alpha', name: 'Alpha Capital',
        logo: '/images/props/alpha-symbol.svg', symbolLogo: '/images/props/alpha-symbol.svg',
        badgeClass: 'prop-alpha', accentColor: '#f59e0b',
        bgGradient: 'linear-gradient(135deg, rgba(28, 20, 6, 0.95), rgba(38, 28, 8, 0.85))'
      };
    }

    return {
      id: 'custom', name: firmOrKey || 'Prop',
      logo: '/images/props/custom-symbol.svg', symbolLogo: '/images/props/custom-symbol.svg',
      badgeClass: 'prop-custom', accentColor: '#a855f7',
      bgGradient: 'linear-gradient(135deg, rgba(18, 14, 36, 0.95), rgba(30, 20, 55, 0.85))'
    };
  }

  if (typeof window !== 'undefined') {
    window.getPropFirmInfo = getPropFirmInfo;
  }

  return {
    DEFAULT_STARTING_BALANCES: DEFAULT_STARTING_BALANCES,
    PROP_TEMPLATES: PROP_TEMPLATES,
    getPropTemplates: getPropTemplates,
    getPropTemplate: getPropTemplate,
    getDefaultRules: getDefaultRules,
    getPropFirmInfo: getPropFirmInfo
  };
});
