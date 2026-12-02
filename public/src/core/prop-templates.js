// ============================================================
// WAWE JOURNAL - PROP FIRM TEMPLATES
// File: public/src/core/prop-templates.js
// Description: Predefined templates for verified prop firm models
//              (Forex/CFD & Futures firms tracked on PropFirmMatch).
// Format: Pure Vanilla JS / UMD (Loads via classic <script> in browser and vm in tests)
// Last Verified: 2026-12-03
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
      verified: true,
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
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://ftmo.com/en/how-to-pass-ftmo-challenge/',
      notes: 'CE(S)T midnight reset (Europe/Prague). Günlük limit tutarı başlangıç bakiyesine göre sabittir (100K için 5.000$). Referans noktası gün başı bakiyesidir. Maksimum kayıp %10 sabit (static) zeminlidir.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Europe/Prague',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (Challenge)', profit_target_pct: 10, daily_loss_limit_pct: 5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 4, reset_tz: 'Europe/Prague' }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2 (Verification)', profit_target_pct: 5, daily_loss_limit_pct: 5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 4, reset_tz: 'Europe/Prague' }),
        makePhase({ phase_index: 2, phase_name: 'Funded (FTMO Trader)', profit_target_pct: null, daily_loss_limit_pct: 5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Europe/Prague' })
      ]
    },

    'ftmo-1step': {
      key: 'ftmo-1step',
      name: 'FTMO (1-Step)',
      firm: 'FTMO',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://ftmo.com/en/1-step-challenge/',
      notes: 'CE(S)T midnight reset (Europe/Prague). Günlük limit tutarı başlangıç bakiyesine göredir (100K için 3.000$). EOD trailing %10; Consistency: en iyi gün <= pozitif günlerin kâr toplamının %50\'si.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Europe/Prague',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (Single Phase)', profit_target_pct: 10, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'none', min_trading_days: null, consistency_rule: { enabled: true, max_single_day_profit_pct: 50, basis: 'positive_days' }, reset_tz: 'Europe/Prague' }),
        makePhase({ phase_index: 1, phase_name: 'Funded (FTMO Trader)', profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'none', min_trading_days: 0, consistency_rule: { enabled: true, max_single_day_profit_pct: 50, basis: 'positive_days' }, reset_tz: 'Europe/Prague' })
      ]
    },

    'fundednext-stellar-2step': {
      key: 'fundednext-stellar-2step',
      name: 'FundedNext (Stellar 2-Step)',
      firm: 'FundedNext',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://fundednext.com/cfds/stellar-2-step',
      notes: 'FundedNext günü server saatine göre bitirir; MT5\'inin server saatini seç, ör. Europe/Athens. Günlük tutar başlangıç bakiyesine göredir (100K için 5.000$).',
      estimated_rules: ['daily_loss'],
      reset_tz: null,
      reset_tz_required: true,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', profit_target_pct: 8, daily_loss_limit_pct: 5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 5, reset_tz: null, reset_tz_required: true }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', profit_target_pct: 5, daily_loss_limit_pct: 5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 5, reset_tz: null, reset_tz_required: true }),
        makePhase({ phase_index: 2, phase_name: 'Funded', profit_target_pct: null, daily_loss_limit_pct: 5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, reset_tz: null, reset_tz_required: true })
      ]
    },

    'fundednext-stellar-1step': {
      key: 'fundednext-stellar-1step',
      name: 'FundedNext (Stellar 1-Step)',
      firm: 'FundedNext',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://fundednext.com/cfds/stellar-1-step',
      notes: 'FundedNext günü server saatine göre bitirir; MT5\'inin server saatini seç, ör. Europe/Athens. Max %6 STATIC; consistency YOK. Günlük tutar başlangıç bakiyesine göredir.',
      estimated_rules: ['daily_loss'],
      reset_tz: null,
      reset_tz_required: true,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (Single Phase)', profit_target_pct: 10, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 2, reset_tz: null, reset_tz_required: true }),
        makePhase({ phase_index: 1, phase_name: 'Funded', profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 0, reset_tz: null, reset_tz_required: true })
      ]
    },

    'fundednext-stellar-lite': {
      key: 'fundednext-stellar-lite',
      name: 'FundedNext (Stellar Lite)',
      firm: 'FundedNext',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://fundednext.com/cfds/stellar-lite',
      notes: 'FundedNext günü server saatine göre bitirir; MT5\'inin server saatini seç, ör. Europe/Athens. Min 5 gün, günlük %4, maksimum %8 static.',
      estimated_rules: ['daily_loss'],
      reset_tz: null,
      reset_tz_required: true,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', profit_target_pct: 8, daily_loss_limit_pct: 4, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 5, reset_tz: null, reset_tz_required: true }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', profit_target_pct: 4, daily_loss_limit_pct: 4, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 5, reset_tz: null, reset_tz_required: true }),
        makePhase({ phase_index: 2, phase_name: 'Funded', profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 0, reset_tz: null, reset_tz_required: true })
      ]
    },

    'fundingpips-2step-standard': {
      key: 'fundingpips-2step-standard',
      name: 'FundingPips (2-Step Standard)',
      firm: 'FundingPips',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://fundingpips.com/2-step-standard',
      notes: 'Günlük limit tutarı GÜN BAŞI BAKİYESİNE dayanır (107K açılışta %5 × 107K = 5.350$). reset_tz Etc/GMT-3 (UTC+3).',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Etc/GMT-3',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (Student)', profit_target_pct: 8, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, reset_tz: 'Etc/GMT-3' }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2 (Practitioner)', profit_target_pct: 5, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, reset_tz: 'Etc/GMT-3' }),
        makePhase({ phase_index: 2, phase_name: 'Funded (Master)', profit_target_pct: null, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Etc/GMT-3' })
      ]
    },

    'fundingpips-2step-pro': {
      key: 'fundingpips-2step-pro',
      name: 'FundingPips (2-Step Pro)',
      firm: 'FundingPips',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://fundingpips.com/',
      notes: '6% / 6% hedef, %3 günlük (gün başı bakiyesi), %6 static max kayıp, min işlem günü şartı yok. reset_tz Etc/GMT-3 (UTC+3).',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Etc/GMT-3',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (Student)', profit_target_pct: 6, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Etc/GMT-3' }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2 (Practitioner)', profit_target_pct: 6, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Etc/GMT-3' }),
        makePhase({ phase_index: 2, phase_name: 'Funded (Master)', profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Etc/GMT-3' })
      ]
    },

    'fundingpips-1step': {
      key: 'fundingpips-1step',
      name: 'FundingPips (1-Step)',
      firm: 'FundingPips',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://fundingpips.com/',
      notes: 'Tek faz %10 kâr hedefi, %4 günlük kayıp (gün başı bakiyesi), %6 static max kayıp, min 3 işlem günü. reset_tz Etc/GMT-3 (UTC+3).',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Etc/GMT-3',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (Single Phase)', profit_target_pct: 10, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 3, reset_tz: 'Etc/GMT-3' }),
        makePhase({ phase_index: 1, phase_name: 'Funded (Master)', profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Etc/GMT-3' })
      ]
    },

    // ─── BEM FUNDING ───────────────────────────────────────────
    'bem-classic-2step': {
      key: 'bem-classic-2step',
      name: 'BEM Funding (Classic 2-Step)',
      firm: 'BEM Funding',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://bemfunding.com/',
      notes: 'Günlük reset 22:00 UTC (Etc/GMT-2). Faz 1 %9, Faz 2 %4.5 hedef; %4.5 günlük (başlangıç bakiyesi tabanlı), %9 static max kayıp. Her fazda >= %0.5 kârlı en az 3 gün.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Etc/GMT-2',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', profit_target_pct: 9, daily_loss_limit_pct: 4.5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 9, max_loss_type: 'static', min_trading_days: 3, min_day_profit_pct: 0.5, reset_tz: 'Etc/GMT-2' }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', profit_target_pct: 4.5, daily_loss_limit_pct: 4.5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 9, max_loss_type: 'static', min_trading_days: 3, min_day_profit_pct: 0.5, reset_tz: 'Etc/GMT-2' }),
        makePhase({ phase_index: 2, phase_name: 'Funded', profit_target_pct: null, daily_loss_limit_pct: 4.5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 9, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Etc/GMT-2' })
      ]
    },

    'bem-one-1step': {
      key: 'bem-one-1step',
      name: 'BEM Funding (BEM One 1-Step)',
      firm: 'BEM Funding',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://bemfunding.com/',
      notes: 'Günlük reset 22:00 UTC (Etc/GMT-2). %9 hedef, %3 günlük kayıp, %6 gün içi trailing (başlangıç bakiyesinde kilitlenir), min gün şartı yok.',
      estimated_rules: ['daily_loss', 'max_loss'],
      reset_tz: 'Etc/GMT-2',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (BEM One)', profit_target_pct: 9, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'Etc/GMT-2' }),
        makePhase({ phase_index: 1, phase_name: 'Funded', profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'Etc/GMT-2' })
      ]
    },

    'bem-one-only-1step': {
      key: 'bem-one-only-1step',
      name: 'BEM Funding (One-Only 1-Step)',
      firm: 'BEM Funding',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://bemfunding.com/',
      notes: 'Günlük reset 22:00 UTC (Etc/GMT-2). %6 hedef, %3 günlük kayıp, %6 gün içi trailing (başlangıçta kilitlenir), %30 net kâr tutarlılık kuralı.',
      estimated_rules: ['daily_loss', 'max_loss'],
      reset_tz: 'Etc/GMT-2',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (One-Only)', profit_target_pct: 6, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, consistency_rule: { enabled: true, max_single_day_profit_pct: 30, basis: 'net_profit' }, reset_tz: 'Etc/GMT-2' }),
        makePhase({ phase_index: 1, phase_name: 'Funded', profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, consistency_rule: { enabled: true, max_single_day_profit_pct: 30, basis: 'net_profit' }, reset_tz: 'Etc/GMT-2' })
      ]
    },

    // ─── THE5ERS ───────────────────────────────────────────────
    'the5ers-high-stakes-2step': {
      key: 'the5ers-high-stakes-2step',
      name: 'The5ers (High Stakes 2-Step)',
      firm: 'The5ers',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://the5ers.com/high-stakes/',
      notes: 'MT5 sunucu saatinde sıfırlanır (genelde Europe/Athens). Faz 1 %8, Faz 2 %5 hedef; %5 günlük (gün başı bakiye/equity), %10 static max kayıp. Her fazda >= %0.5 kârlı en az 3 gün.',
      estimated_rules: ['daily_loss'],
      reset_tz: null,
      reset_tz_required: true,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Step 1', profit_target_pct: 8, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, min_day_profit_pct: 0.5, reset_tz: null, reset_tz_required: true }),
        makePhase({ phase_index: 1, phase_name: 'Step 2', profit_target_pct: 5, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, min_day_profit_pct: 0.5, reset_tz: null, reset_tz_required: true }),
        makePhase({ phase_index: 2, phase_name: 'Funded', profit_target_pct: null, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, reset_tz: null, reset_tz_required: true })
      ]
    },

    'the5ers-bootcamp-3step': {
      key: 'the5ers-bootcamp-3step',
      name: 'The5ers (Bootcamp 3-Step)',
      firm: 'The5ers',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://the5ers.com/bootcamp/',
      notes: '3 değerlendirme aşaması (%6 hedef, günlük limit YOK, %5 static max kayıp). Funded aşamada %4 static max kayıp ve %3 günlük pause (hesabı yakmaz, o gün işlemi durdurur).',
      estimated_rules: [],
      reset_tz: null,
      reset_tz_required: true,
      starting_balances: [20000, 100000, 250000],
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Step 1', profit_target_pct: 6, daily_loss_limit_pct: null, max_loss_limit_pct: 5, max_loss_type: 'static', min_trading_days: 0, reset_tz: null, reset_tz_required: true }),
        makePhase({ phase_index: 1, phase_name: 'Step 2', profit_target_pct: 6, daily_loss_limit_pct: null, max_loss_limit_pct: 5, max_loss_type: 'static', min_trading_days: 0, reset_tz: null, reset_tz_required: true }),
        makePhase({ phase_index: 2, phase_name: 'Step 3', profit_target_pct: 6, daily_loss_limit_pct: null, max_loss_limit_pct: 5, max_loss_type: 'static', min_trading_days: 0, reset_tz: null, reset_tz_required: true }),
        makePhase({ phase_index: 3, phase_name: 'Funded (Pro)', profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', daily_loss_action: 'pause', max_loss_limit_pct: 4, max_loss_type: 'static', min_trading_days: 0, reset_tz: null, reset_tz_required: true })
      ]
    },

    // ─── ALPHA CAPITAL GROUP ───────────────────────────────────
    'alpha-pro-2step': {
      key: 'alpha-pro-2step',
      name: 'Alpha Capital (Alpha Pro 2-Step)',
      firm: 'Alpha Capital',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://alphacapitalgroup.uk/',
      notes: '00:00 GMT+2 (Etc/GMT-2) reset. Faz 1 %8, Faz 2 %5 hedef; %5 günlük (gün başı bakiyesi), %10 static max kayıp, min 3 gün. Funded fazda %40 net kâr tutarlılık kuralı.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Etc/GMT-2',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', profit_target_pct: 8, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, reset_tz: 'Etc/GMT-2' }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', profit_target_pct: 5, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, reset_tz: 'Etc/GMT-2' }),
        makePhase({ phase_index: 2, phase_name: 'Funded (Qualified)', profit_target_pct: null, daily_loss_limit_pct: 5, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, consistency_rule: { enabled: true, max_single_day_profit_pct: 40, basis: 'net_profit' }, reset_tz: 'Etc/GMT-2' })
      ]
    },

    'alpha-one-1step': {
      key: 'alpha-one-1step',
      name: 'Alpha Capital (Alpha One 1-Step)',
      firm: 'Alpha Capital',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://alphacapitalgroup.uk/',
      notes: '00:00 GMT+2 (Etc/GMT-2) reset. %10 hedef, %4 günlük (gün başı bakiyesi), %6 EOD trailing (başlangıçta kilitlenir), min 1 gün.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Etc/GMT-2',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (Alpha One)', profit_target_pct: 10, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 1, reset_tz: 'Etc/GMT-2' }),
        makePhase({ phase_index: 1, phase_name: 'Funded (Qualified)', profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'Etc/GMT-2' })
      ]
    },

    // ─── E8 MARKETS ────────────────────────────────────────────
    'e8-classic-2step': {
      key: 'e8-classic-2step',
      name: 'E8 Markets (2-Step)',
      firm: 'E8 Markets',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://e8markets.com/',
      notes: 'UTC reset. Faz 1 %8, Faz 2 %5 hedef; %4 günlük (gün başı bakiye/equity), %8 static max kayıp, min gün şartı yok.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'UTC',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', profit_target_pct: 8, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'UTC' }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', profit_target_pct: 5, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'UTC' }),
        makePhase({ phase_index: 2, phase_name: 'Funded (E8 Trader)', profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'UTC' })
      ]
    },

    'e8-one-1step': {
      key: 'e8-one-1step',
      name: 'E8 Markets (E8 One 1-Step)',
      firm: 'E8 Markets',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://e8markets.com/',
      notes: 'UTC reset. %9 hedef, %3 günlük (gün başı bakiye/equity), %6 EOD trailing (başlangıçta kilitlenir), min gün şartı yok.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'UTC',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (E8 One)', profit_target_pct: 9, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'UTC' }),
        makePhase({ phase_index: 1, phase_name: 'Funded (E8 Trader)', profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'eod_trailing', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'UTC' })
      ]
    },

    // ─── BRIGHTFUNDED ──────────────────────────────────────────
    'brightfunded-2step': {
      key: 'brightfunded-2step',
      name: 'BrightFunded (2-Step)',
      firm: 'BrightFunded',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://brightfunded.com/',
      notes: 'CE(S)T midnight reset (Europe/Prague). Faz 1 %8, Faz 2 %5 hedef; %4 günlük (gün başı bakiye/equity), %8 static max kayıp, min 5 işlem günü.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Europe/Prague',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', profit_target_pct: 8, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 5, reset_tz: 'Europe/Prague' }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', profit_target_pct: 5, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 5, reset_tz: 'Europe/Prague' }),
        makePhase({ phase_index: 2, phase_name: 'Funded', profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Europe/Prague' })
      ]
    },

    'brightfunded-1step': {
      key: 'brightfunded-1step',
      name: 'BrightFunded (1-Step Daily)',
      firm: 'BrightFunded',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://brightfunded.com/',
      notes: 'CE(S)T midnight reset (Europe/Prague). %10 hedef, %3 günlük (gün başı bakiye/equity), %6 gün içi trailing (başlangıçta kilitlenir).',
      estimated_rules: ['daily_loss', 'max_loss'],
      reset_tz: 'Europe/Prague',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (1-Step)', profit_target_pct: 10, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'Europe/Prague' }),
        makePhase({ phase_index: 1, phase_name: 'Funded', profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'Europe/Prague' })
      ]
    },

    // ─── BLUEBERRY FUNDED ──────────────────────────────────────
    'blueberry-2step': {
      key: 'blueberry-2step',
      name: 'Blueberry Funded (2-Step)',
      firm: 'Blueberry Funded',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://blueberryfunded.com/',
      notes: 'GMT+2 (Etc/GMT-2) rollover. Faz 1 %10, Faz 2 %5 hedef; %5 günlük (başlangıç bakiyesi tabanlı), %10 static max kayıp, min 3 işlem günü.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Etc/GMT-2',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', profit_target_pct: 10, daily_loss_limit_pct: 5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, reset_tz: 'Etc/GMT-2' }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', profit_target_pct: 5, daily_loss_limit_pct: 5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, reset_tz: 'Etc/GMT-2' }),
        makePhase({ phase_index: 2, phase_name: 'Funded', profit_target_pct: null, daily_loss_limit_pct: 5, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Etc/GMT-2' })
      ]
    },

    'blueberry-1step': {
      key: 'blueberry-1step',
      name: 'Blueberry Funded (1-Step)',
      firm: 'Blueberry Funded',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://blueberryfunded.com/',
      notes: 'GMT+2 (Etc/GMT-2) rollover. %10 hedef, %4 günlük (başlangıç bakiyesi tabanlı), %6 static max kayıp, min 3 işlem günü.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'Etc/GMT-2',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (1-Step)', profit_target_pct: 10, daily_loss_limit_pct: 4, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 3, reset_tz: 'Etc/GMT-2' }),
        makePhase({ phase_index: 1, phase_name: 'Funded', profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'initial_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'Etc/GMT-2' })
      ]
    },

    // ─── MAVEN TRADING ─────────────────────────────────────────
    'maven-2step': {
      key: 'maven-2step',
      name: 'Maven Trading (2-Step)',
      firm: 'Maven Trading',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://maventrading.com/',
      notes: '00:00 UTC reset. Faz 1 %8, Faz 2 %5 hedef; %4 günlük (gün başı bakiye), %8 static max kayıp, min gün şartı yok.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'UTC',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', profit_target_pct: 8, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'UTC' }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', profit_target_pct: 5, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'UTC' }),
        makePhase({ phase_index: 2, phase_name: 'Funded', profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 8, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'UTC' })
      ]
    },

    'maven-1step': {
      key: 'maven-1step',
      name: 'Maven Trading (1-Step)',
      firm: 'Maven Trading',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://maventrading.com/',
      notes: '00:00 UTC reset. %8 hedef, %3 günlük (gün başı bakiye), %5 gün içi trailing (başlangıçta kilitlenir), min gün şartı yok.',
      estimated_rules: ['daily_loss', 'max_loss'],
      reset_tz: 'UTC',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (1-Step)', profit_target_pct: 8, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 5, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'UTC' }),
        makePhase({ phase_index: 1, phase_name: 'Funded', profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 5, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'UTC' })
      ]
    },

    // ─── FXIFY ─────────────────────────────────────────────────
    'fxify-2step': {
      key: 'fxify-2step',
      name: 'FXIFY (2-Step Classic)',
      firm: 'FXIFY',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://fxify.com/',
      notes: 'ABD Doğu Saati rollover (America/New_York). Faz 1 %10, Faz 2 %5 hedef; %4 günlük (gün başı bakiyesi), %10 static max kayıp, min gün şartı yok.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', profit_target_pct: 10, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'America/New_York' }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', profit_target_pct: 5, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'America/New_York' }),
        makePhase({ phase_index: 2, phase_name: 'Funded', profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'America/New_York' })
      ]
    },

    'fxify-1step': {
      key: 'fxify-1step',
      name: 'FXIFY (1-Step)',
      firm: 'FXIFY',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://fxify.com/',
      notes: 'America/New_York rollover. %10 hedef, %3 günlük (gün başı bakiyesi), %6 gün içi trailing (başlangıçta kilitlenir).',
      estimated_rules: ['daily_loss', 'max_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (One Phase)', profit_target_pct: 10, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'America/New_York' }),
        makePhase({ phase_index: 1, phase_name: 'Funded', profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'trailing_equity', max_loss_trail_lock: 'at_starting_balance', min_trading_days: 0, reset_tz: 'America/New_York' })
      ]
    },

    // ─── GOAT FUNDED TRADER ────────────────────────────────────
    'gft-2step': {
      key: 'gft-2step',
      name: 'Goat Funded Trader (2-Step)',
      firm: 'Goat Funded Trader',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://goatfundedtrader.com/',
      notes: 'America/New_York rollover. Faz 1 %8, Faz 2 %5 hedef; %4 günlük (gün başı bakiye/equity), %10 static max kayıp, min 3 işlem günü.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1', profit_target_pct: 8, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, reset_tz: 'America/New_York' }),
        makePhase({ phase_index: 1, phase_name: 'Phase 2', profit_target_pct: 5, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 3, reset_tz: 'America/New_York' }),
        makePhase({ phase_index: 2, phase_name: 'Funded', profit_target_pct: null, daily_loss_limit_pct: 4, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 10, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'America/New_York' })
      ]
    },

    'gft-1step': {
      key: 'gft-1step',
      name: 'Goat Funded Trader (1-Step)',
      firm: 'Goat Funded Trader',
      category: 'forex',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://goatfundedtrader.com/',
      notes: 'America/New_York rollover. %10 hedef, %3 günlük (gün başı bakiye/equity), %6 static max kayıp, min 3 işlem günü.',
      estimated_rules: ['daily_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      starting_balances: DEFAULT_STARTING_BALANCES,
      phases: [
        makePhase({ phase_index: 0, phase_name: 'Phase 1 (1-Step)', profit_target_pct: 10, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 3, reset_tz: 'America/New_York' }),
        makePhase({ phase_index: 1, phase_name: 'Funded', profit_target_pct: null, daily_loss_limit_pct: 3, daily_loss_amount_base: 'day_start_balance', max_loss_limit_pct: 6, max_loss_type: 'static', min_trading_days: 0, reset_tz: 'America/New_York' })
      ]
    },

    // ─── FUTURES PROP FIRMS ────────────────────────────────────
    'topstep-combine': {
      key: 'topstep-combine',
      name: 'Topstep (Trading Combine)',
      firm: 'Topstep',
      category: 'futures',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://www.topstep.com/',
      notes: 'Futures (America/Chicago). %6 hedef, zorunlu günlük kayıp limiti yok, EOD trailing (başlangıçta kilitlenir; 50K %4, 100K/150K %3), %50 net kâr tutarlılık. Express Funded (XFA): ödeme için en az 5 kazanan gün (+$150).',
      estimated_rules: [],
      reset_tz: 'America/Chicago',
      reset_tz_required: false,
      starting_balances: [50000, 100000, 150000],
      phases: [
        makePhase({
          phase_index: 0,
          phase_name: 'Trading Combine',
          profit_target_pct: 6,
          daily_loss_limit_pct: null,
          max_loss_limit_pct: 4,
          max_loss_type: 'eod_trailing',
          max_loss_trail_lock: 'at_starting_balance',
          min_trading_days: 0,
          consistency_rule: { enabled: true, max_single_day_profit_pct: 50, basis: 'net_profit' },
          size_overrides: { '50000': { max_loss_limit_pct: 4 }, '100000': { max_loss_limit_pct: 3 }, '150000': { max_loss_limit_pct: 3 } },
          reset_tz: 'America/Chicago'
        }),
        makePhase({
          phase_index: 1,
          phase_name: 'Express Funded (XFA)',
          profit_target_pct: null,
          daily_loss_limit_pct: null,
          max_loss_limit_pct: 4,
          max_loss_type: 'eod_trailing',
          max_loss_trail_lock: 'at_starting_balance',
          min_trading_days: 5,
          min_day_profit_amount: 150,
          size_overrides: { '50000': { max_loss_limit_pct: 4 }, '100000': { max_loss_limit_pct: 3 }, '150000': { max_loss_limit_pct: 3 } },
          reset_tz: 'America/Chicago'
        })
      ]
    },

    'apex-eod': {
      key: 'apex-eod',
      name: 'Apex Trader Funding (EOD)',
      firm: 'Apex Trader Funding',
      category: 'futures',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://apextraderfunding.com/',
      notes: 'Futures (America/New_York). Günlük kayıp limiti yok, EOD trailing (başlangıçta kilitlenir; 25K %6, 50K %5, 100K %3, 150K %3.33). PA aşamasında %30 tutarlılık ve 5 gün.',
      estimated_rules: [],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      starting_balances: [25000, 50000, 100000, 150000],
      phases: [
        makePhase({
          phase_index: 0,
          phase_name: 'Evaluation (EOD)',
          profit_target_pct: 6,
          daily_loss_limit_pct: null,
          max_loss_limit_pct: 5,
          max_loss_type: 'eod_trailing',
          max_loss_trail_lock: 'at_starting_balance',
          min_trading_days: 0,
          size_overrides: { '25000': { max_loss_limit_pct: 6 }, '50000': { max_loss_limit_pct: 5 }, '100000': { max_loss_limit_pct: 3 }, '150000': { max_loss_limit_pct: 3.33 } },
          reset_tz: 'America/New_York'
        }),
        makePhase({
          phase_index: 1,
          phase_name: 'Performance Account (PA)',
          profit_target_pct: null,
          daily_loss_limit_pct: null,
          max_loss_limit_pct: 5,
          max_loss_type: 'eod_trailing',
          max_loss_trail_lock: 'at_starting_balance',
          min_trading_days: 5,
          consistency_rule: { enabled: true, max_single_day_profit_pct: 30, basis: 'net_profit' },
          size_overrides: { '25000': { max_loss_limit_pct: 6 }, '50000': { max_loss_limit_pct: 5 }, '100000': { max_loss_limit_pct: 3 }, '150000': { max_loss_limit_pct: 3.33 } },
          reset_tz: 'America/New_York'
        })
      ]
    },

    'apex-intraday': {
      key: 'apex-intraday',
      name: 'Apex Trader Funding (Intraday)',
      firm: 'Apex Trader Funding',
      category: 'futures',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://apextraderfunding.com/',
      notes: 'Futures (America/New_York). Günlük kayıp limiti yok, gün içi trailing (başlangıçta kilitlenir; 25K %6, 50K %5, 100K %3, 150K %3.33). PA aşamasında %30 tutarlılık ve 5 gün.',
      estimated_rules: ['max_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      starting_balances: [25000, 50000, 100000, 150000],
      phases: [
        makePhase({
          phase_index: 0,
          phase_name: 'Evaluation (Intraday)',
          profit_target_pct: 6,
          daily_loss_limit_pct: null,
          max_loss_limit_pct: 5,
          max_loss_type: 'trailing_equity',
          max_loss_trail_lock: 'at_starting_balance',
          min_trading_days: 0,
          size_overrides: { '25000': { max_loss_limit_pct: 6 }, '50000': { max_loss_limit_pct: 5 }, '100000': { max_loss_limit_pct: 3 }, '150000': { max_loss_limit_pct: 3.33 } },
          reset_tz: 'America/New_York'
        }),
        makePhase({
          phase_index: 1,
          phase_name: 'Performance Account (PA)',
          profit_target_pct: null,
          daily_loss_limit_pct: null,
          max_loss_limit_pct: 5,
          max_loss_type: 'trailing_equity',
          max_loss_trail_lock: 'at_starting_balance',
          min_trading_days: 5,
          consistency_rule: { enabled: true, max_single_day_profit_pct: 30, basis: 'net_profit' },
          size_overrides: { '25000': { max_loss_limit_pct: 6 }, '50000': { max_loss_limit_pct: 5 }, '100000': { max_loss_limit_pct: 3 }, '150000': { max_loss_limit_pct: 3.33 } },
          reset_tz: 'America/New_York'
        })
      ]
    },

    'myfundedfutures-core': {
      key: 'myfundedfutures-core',
      name: 'MyFundedFutures (Core)',
      firm: 'MyFundedFutures',
      category: 'futures',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://myfundedfutures.com/',
      notes: 'Futures (America/Chicago). %6 hedef, günlük limit yok, EOD trailing (başlangıçta kilitlenir; 50K %4, 100K/150K %3), %50 net kâr tutarlılık kuralı.',
      estimated_rules: [],
      reset_tz: 'America/Chicago',
      reset_tz_required: false,
      starting_balances: [50000, 100000, 150000],
      phases: [
        makePhase({
          phase_index: 0,
          phase_name: 'Evaluation',
          profit_target_pct: 6,
          daily_loss_limit_pct: null,
          max_loss_limit_pct: 4,
          max_loss_type: 'eod_trailing',
          max_loss_trail_lock: 'at_starting_balance',
          min_trading_days: 0,
          consistency_rule: { enabled: true, max_single_day_profit_pct: 50, basis: 'net_profit' },
          size_overrides: { '50000': { max_loss_limit_pct: 4 }, '100000': { max_loss_limit_pct: 3 }, '150000': { max_loss_limit_pct: 3 } },
          reset_tz: 'America/Chicago'
        }),
        makePhase({
          phase_index: 1,
          phase_name: 'Sim-Funded',
          profit_target_pct: null,
          daily_loss_limit_pct: null,
          max_loss_limit_pct: 4,
          max_loss_type: 'eod_trailing',
          max_loss_trail_lock: 'at_starting_balance',
          min_trading_days: 0,
          size_overrides: { '50000': { max_loss_limit_pct: 4 }, '100000': { max_loss_limit_pct: 3 }, '150000': { max_loss_limit_pct: 3 } },
          reset_tz: 'America/Chicago'
        })
      ]
    },

    'takeprofittrader-test': {
      key: 'takeprofittrader-test',
      name: 'Take Profit Trader',
      firm: 'Take Profit Trader',
      category: 'futures',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://takeprofittrader.com/',
      notes: 'Futures (America/New_York). Test fazı: %6 hedef, EOD trailing, min 5 gün, %50 tutarlılık. PRO fazı: gün içi trailing (başlangıçta kilitlenir).',
      estimated_rules: ['max_loss'],
      reset_tz: 'America/New_York',
      reset_tz_required: false,
      starting_balances: [25000, 50000, 75000, 100000, 150000],
      phases: [
        makePhase({
          phase_index: 0,
          phase_name: 'Test',
          profit_target_pct: 6,
          daily_loss_limit_pct: null,
          max_loss_limit_pct: 4,
          max_loss_type: 'eod_trailing',
          max_loss_trail_lock: 'at_starting_balance',
          min_trading_days: 5,
          consistency_rule: { enabled: true, max_single_day_profit_pct: 50, basis: 'net_profit' },
          size_overrides: { '25000': { max_loss_limit_pct: 6 }, '50000': { max_loss_limit_pct: 4 }, '75000': { max_loss_limit_pct: 3.33 }, '100000': { max_loss_limit_pct: 3 }, '150000': { max_loss_limit_pct: 3 } },
          reset_tz: 'America/New_York'
        }),
        makePhase({
          phase_index: 1,
          phase_name: 'PRO Account',
          profit_target_pct: null,
          daily_loss_limit_pct: null,
          max_loss_limit_pct: 4,
          max_loss_type: 'trailing_equity',
          max_loss_trail_lock: 'at_starting_balance',
          min_trading_days: 0,
          size_overrides: { '25000': { max_loss_limit_pct: 6 }, '50000': { max_loss_limit_pct: 4 }, '75000': { max_loss_limit_pct: 3.33 }, '100000': { max_loss_limit_pct: 3 }, '150000': { max_loss_limit_pct: 3 } },
          reset_tz: 'America/New_York'
        })
      ]
    },

    'tradeify-growth': {
      key: 'tradeify-growth',
      name: 'Tradeify (Growth)',
      firm: 'Tradeify',
      category: 'futures',
      version: '2026.2',
      last_verified: '2026-12-03',
      source_url: 'https://tradeify.co/',
      notes: 'Futures (America/Chicago). %6 hedef, günlük limit yok, EOD trailing (başlangıçta kilitlenir; 50K %4, 100K %3.5, 150K %3), %30 net kâr tutarlılık kuralı.',
      estimated_rules: [],
      reset_tz: 'America/Chicago',
      reset_tz_required: false,
      starting_balances: [50000, 100000, 150000],
      phases: [
        makePhase({
          phase_index: 0,
          phase_name: 'Growth Evaluation',
          profit_target_pct: 6,
          daily_loss_limit_pct: null,
          max_loss_limit_pct: 4,
          max_loss_type: 'eod_trailing',
          max_loss_trail_lock: 'at_starting_balance',
          min_trading_days: 0,
          consistency_rule: { enabled: true, max_single_day_profit_pct: 30, basis: 'net_profit' },
          size_overrides: { '50000': { max_loss_limit_pct: 4 }, '100000': { max_loss_limit_pct: 3.5 }, '150000': { max_loss_limit_pct: 3 } },
          reset_tz: 'America/Chicago'
        }),
        makePhase({
          phase_index: 1,
          phase_name: 'Sim-Funded',
          profit_target_pct: null,
          daily_loss_limit_pct: null,
          max_loss_limit_pct: 4,
          max_loss_type: 'eod_trailing',
          max_loss_trail_lock: 'at_starting_balance',
          min_trading_days: 0,
          size_overrides: { '50000': { max_loss_limit_pct: 4 }, '100000': { max_loss_limit_pct: 3.5 }, '150000': { max_loss_limit_pct: 3 } },
          reset_tz: 'America/Chicago'
        })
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
      min_trading_days: phase.min_trading_days,
      min_day_profit_pct: phase.min_day_profit_pct !== undefined ? phase.min_day_profit_pct : null,
      min_day_profit_amount: phase.min_day_profit_amount !== undefined ? phase.min_day_profit_amount : null,
      max_trading_days: phase.max_trading_days,
      max_calendar_days: phase.max_calendar_days !== undefined ? phase.max_calendar_days : null,
      consistency_rule: Object.assign({ enabled: false, max_single_day_profit_pct: null, basis: 'positive_days' }, phase.consistency_rule || {}),
      default_time_shift_hours: phase.default_time_shift_hours || 0,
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
