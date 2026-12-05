// ============================================================
// WAWE JOURNAL - PROP FIRM CALCULATOR ENGINE
// File: public/src/utils/prop-calculator.js
// Description: Pure, UI-independent calculation engine for
//              evaluating prop account rules, drawdown,
//              daily limits, consistency, and targets.
// Format: Pure Vanilla JS / UMD (Loads via classic <script> in browser and vm in tests)
// ============================================================

(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (typeof root !== 'undefined') {
    root.PropCalculator = api;
  }
  if (typeof window !== 'undefined') {
    window.PropCalculator = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /**
   * Checks if a date string has an explicit time component.
   * Format handling:
   * - 'YYYY-MM-DD' -> false
   * - 'YYYY-MM-DDT00:00:00+00:00', 'YYYY-MM-DDT00:00:00.000Z', 'YYYY-MM-DD 00:00:00' -> false (exact midnight UTC is treated as date-only)
   * - 'YYYY-MM-DDTHH:mm:ss+00:00' or 'YYYY-MM-DD HH:mm:ss' (non-midnight) -> true (timed trade)
   */
  function hasTimeComponent(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return false;
    var str = dateStr.trim();

    // Pure date 'YYYY-MM-DD'
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      return false;
    }

    // Exact midnight timestamps (e.g. 00:00:00, 00:00:00.000Z, 00:00:00+00:00)
    // These represent date-only data stored in Postgres or imported without clock time.
    var midnightMatch = /^\d{4}-\d{2}-\d{2}[T\s]00:00(?::00(?:\.0+)?)?(?:Z|[+-]00:?00)?$/.test(str);
    if (midnightMatch) {
      return false;
    }

    // Check if it contains an actual non-midnight time component
    return /[T\s]\d{1,2}:\d{2}/.test(str);
  }

  /**
   * Parses a date/time string reliably into milliseconds UTC.
   */
  function parseTradeDateTime(dateStr) {
    if (!dateStr) return null;
    if (dateStr instanceof Date) return dateStr.getTime();
    if (typeof dateStr !== 'string') return null;

    var str = dateStr.trim();

    // If already standard ISO with Z or offset:
    if (str.includes('T') && (str.endsWith('Z') || /[+-]\d{2}:?\d{2}$/.test(str))) {
      var ms = Date.parse(str);
      if (!isNaN(ms)) return ms;
    }

    // Handle "YYYY-MM-DD HH:mm:ss" or "YYYY-MM-DDTHH:mm:ss" without offset as UTC
    var match = str.match(/^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2}))?(?:\.(\d+))?/);
    if (match) {
      return Date.UTC(+match[1], +match[2] - 1, +match[3], +match[4], +match[5], +(match[6] || 0), +(match[7] ? match[7].slice(0, 3) : 0));
    }

    var parsed = Date.parse(str);
    return isNaN(parsed) ? null : parsed;
  }

  /**
   * Formats a millisecond timestamp to 'YYYY-MM-DD' in specified IANA timezone.
   */
  function formatYMDInTz(ms, timeZone) {
    if (!timeZone) {
      throw new Error('MISSING_RESET_TZ: Timezone is required for date calculation.');
    }
    var formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    return formatter.format(new Date(ms));
  }

  /**
   * Computes the prop trading day ('YYYY-MM-DD') for a trade.
   * CRITICAL RULE:
   * If trade_date does NOT have a time component (pure date or midnight UTC),
   * time_shift_hours is NOT applied; the date is preserved directly to prevent incorrect date jumps.
   */
  function getPropTradeDate(trade, timeShiftHours, resetTz) {
    if (timeShiftHours === undefined || timeShiftHours === null) timeShiftHours = 0;
    if (!resetTz) {
      throw new Error('MISSING_RESET_TZ: reset_tz is required and cannot be null.');
    }
    var rawDate = trade ? (trade.close_time || trade.trade_date || trade.open_time) : null;
    if (!rawDate) return null;

    var dateStr = String(rawDate).trim();

    // Date-only without time (or exact midnight UTC): DO NOT shift hours
    if (!hasTimeComponent(dateStr)) {
      var match = dateStr.match(/^\d{4}-\d{2}-\d{2}/);
      return match ? match[0] : dateStr.slice(0, 10);
    }

    // Has time component: parse UTC ms, apply timeShiftHours, then format in resetTz
    var ms = parseTradeDateTime(dateStr);
    if (ms == null) return dateStr.slice(0, 10);

    var shiftedMs = ms + (Number(timeShiftHours) || 0) * 3600 * 1000;
    return formatYMDInTz(shiftedMs, resetTz);
  }

  /**
   * Main calculation engine. Pure function, UI-independent.
   *
   * @param {Object} params
   * @param {Object} params.account - Prop account record { starting_balance, start_date, rules, reset_tz, ... }
   * @param {Array}  params.trades  - List of trades { trade_date, pnl, close_time, open_time }
   * @param {string} [params.timezone] - Timezone override (optional preview)
   * @param {Date|string} [params.currentDate] - Current date reference (defaults to now)
   * @returns {Object} Comprehensive prop status object
   */
  function calculatePropStatus(params) {
    if (!params) params = {};
    var account = params.account || {};
    var trades = params.trades || [];
    var rules = account.rules || {};
    
    // reset_tz strictly required: NO silent UTC fallback!
    var resetTz = account.reset_tz || rules.reset_tz || params.timezone;
    if (!resetTz) {
      throw new Error('MISSING_RESET_TZ: Prop account reset_tz is required and cannot be null.');
    }

    // Input Validation: starting_balance (> 0)
    var startingBalance = 100000;
    if (account.starting_balance !== undefined) {
      var rawBalance = account.starting_balance;
      if (rawBalance === null || rawBalance === '') {
        return { overall_status: 'invalid_rules', error_code: 'INVALID_STARTING_BALANCE', error_message: 'starting_balance is required' };
      }
      startingBalance = Number(rawBalance);
      if (isNaN(startingBalance) || startingBalance <= 0) {
        return { overall_status: 'invalid_rules', error_code: 'INVALID_STARTING_BALANCE', error_message: 'starting_balance must be greater than 0' };
      }
    }

    // Input Validation: daily_loss_limit_pct (optional: null/'' means no daily loss limit; otherwise 0 < pct <= 100)
    var dailyLossLimitPct = 5;
    var hasDailyLimit = true;
    if (rules.daily_loss_limit_pct !== undefined) {
      var rawDailyLoss = rules.daily_loss_limit_pct;
      if (rawDailyLoss === null || rawDailyLoss === '') {
        dailyLossLimitPct = null;
        hasDailyLimit = false;
      } else {
        dailyLossLimitPct = Number(rawDailyLoss);
        if (isNaN(dailyLossLimitPct) || dailyLossLimitPct <= 0 || dailyLossLimitPct > 100) {
          return { overall_status: 'invalid_rules', error_code: 'INVALID_DAILY_LOSS_PCT', error_message: 'daily_loss_limit_pct must be between 0 and 100' };
        }
      }
    }

    // daily_loss_tiers: dolar tutarlı kademeli günlük limit (ör. Apex PA): [{ min_profit, amount }]. Günün kademesi gün
    // başındaki (önceki seans kapanışı) kâra göre seçilir: en yüksek min_profit <= kâr; kâr ilk kademenin altındaysa ilk
    // kademe geçerlidir (kademe 1'in altına inilmez). Varsa yüzde limitinin yerine geçer.
    var dailyTiers = null;
    if (Array.isArray(rules.daily_loss_tiers) && rules.daily_loss_tiers.length) {
      dailyTiers = rules.daily_loss_tiers
        .map(function (t) { return { min_profit: Number(t && t.min_profit) || 0, amount: Number(t && t.amount) }; })
        .filter(function (t) { return isFinite(t.amount) && t.amount > 0; })
        .sort(function (a, b) { return a.min_profit - b.min_profit; });
      if (!dailyTiers.length) {
        return { overall_status: 'invalid_rules', error_code: 'INVALID_DAILY_LOSS_TIERS', error_message: 'daily_loss_tiers needs at least one positive amount' };
      }
      hasDailyLimit = true;
    }

    // Input Validation: max_loss_limit_pct (0 - 100)
    var maxLossLimitPct = 10;
    if (rules.max_loss_limit_pct !== undefined) {
      var rawMaxLoss = rules.max_loss_limit_pct;
      if (rawMaxLoss === null || rawMaxLoss === '') {
        return { overall_status: 'invalid_rules', error_code: 'INVALID_MAX_LOSS_PCT', error_message: 'max_loss_limit_pct is required' };
      }
      maxLossLimitPct = Number(rawMaxLoss);
      if (isNaN(maxLossLimitPct) || maxLossLimitPct <= 0 || maxLossLimitPct > 100) {
        return { overall_status: 'invalid_rules', error_code: 'INVALID_MAX_LOSS_PCT', error_message: 'max_loss_limit_pct must be between 0 and 100' };
      }
    }

    // Input Validation: profit_target_pct (0 - 100 if present)
    var profitTargetPct = null;
    if (rules.profit_target_pct !== undefined && rules.profit_target_pct !== null && rules.profit_target_pct !== '') {
      profitTargetPct = Number(rules.profit_target_pct);
      if (isNaN(profitTargetPct) || profitTargetPct <= 0 || profitTargetPct > 100) {
        return { overall_status: 'invalid_rules', error_code: 'INVALID_PROFIT_TARGET_PCT', error_message: 'profit_target_pct must be between 0 and 100' };
      }
    }

    // Input Validation: min_trading_days (non-negative if present)
    var minTradingDays = null;
    if (rules.min_trading_days !== undefined && rules.min_trading_days !== null && rules.min_trading_days !== '') {
      minTradingDays = Number(rules.min_trading_days);
      if (isNaN(minTradingDays) || minTradingDays < 0) {
        return { overall_status: 'invalid_rules', error_code: 'INVALID_MIN_TRADING_DAYS', error_message: 'min_trading_days must be non-negative' };
      }
    }

    // Input Validation: consistency rule
    var consistencyRule = rules.consistency_rule || { enabled: false, max_single_day_profit_pct: null };
    if (consistencyRule && consistencyRule.enabled) {
      var rawCon = consistencyRule.max_single_day_profit_pct;
      var conPct = Number(rawCon);
      if (isNaN(conPct) || conPct <= 0 || conPct > 100) {
        return { overall_status: 'invalid_rules', error_code: 'INVALID_CONSISTENCY_PCT', error_message: 'consistency max_single_day_profit_pct must be between 0 and 100' };
      }
    }

    var rawStartDate = account.start_date ? String(account.start_date).slice(0, 10) : '1970-01-01';
    
    // Time shift hours: parseFloat support (-14 .. 14, NaN safe)
    var rawShift = account.time_shift_hours !== undefined ? account.time_shift_hours : (rules.default_time_shift_hours || 0);
    var parsedShift = parseFloat(rawShift);
    if (isNaN(parsedShift)) parsedShift = 0;
    var timeShiftHours = Math.min(14, Math.max(-14, parsedShift));
    // reset_hour: işlem günü reset_tz'de bu saatte başlar (ör. futures 18:00 New York, forex 17:00 New York).
    // 18:00'den sonraki işlem ertesi güne yazılır; "bugün" de aynı kuralla bulunur. 0/boş = gece yarısı.
    var resetHour = Number(rules.reset_hour);
    var dayShiftHours = (isFinite(resetHour) && resetHour > 0 && resetHour < 24) ? 24 - resetHour : 0;

    // Rule parameters
    var dailyLossAmountBase = rules.daily_loss_amount_base || 'initial_balance';
    // 'breach': limit hesabı bozar. 'pause': yalnızca günü durdurur. 'pause_above_start' (ör. Take Profit Trader EOD PRO):
    // limite değildiği anda bakiye başlangıç bakiyesinde ya da üstündeyse günü durdurur, altındaysa hesap bozulur.
    var dailyLossAction = (rules.daily_loss_action === 'pause' || rules.daily_loss_action === 'pause_above_start')
      ? rules.daily_loss_action : 'breach';
    function isSoftDailyHit(balanceAtHit) {
      if (dailyLossAction === 'pause') return true;
      if (dailyLossAction === 'pause_above_start') return balanceAtHit >= startingBalance - 0.0001;
      return false;
    }
    // Günün limit tutarı ve yüzde dayanağı (kademeli limitte başlangıç bakiyesi)
    function dailyLimitBaseFor(dayStartBal) {
      if (dailyTiers) return startingBalance;
      return (dailyLossAmountBase === 'day_start_balance') ? dayStartBal : startingBalance;
    }
    function dailyLimitFor(dayStartBal) {
      if (dailyTiers) {
        var profitAtStart = dayStartBal - startingBalance;
        var amt = dailyTiers[0].amount;
        for (var ti = 0; ti < dailyTiers.length; ti++) {
          if (profitAtStart >= dailyTiers[ti].min_profit - 0.0001) amt = dailyTiers[ti].amount;
        }
        return Math.round(amt * 100) / 100;
      }
      return Math.round(dailyLimitBaseFor(dayStartBal) * (dailyLossLimitPct / 100) * 100) / 100;
    }
    var maxLossType = rules.max_loss_type || 'static';
    var isIntradayTrailing = (maxLossType === 'trailing_equity' || maxLossType === 'intraday_trailing');
    var isEodTrailing = (maxLossType === 'eod_trailing' || maxLossType === 'trailing_eod');
    var trailLock = rules.max_loss_trail_lock || rules.trail_lock || 'none';
    // Kilit seviyesi: başlangıç bakiyesi + sabit tutar (ör. Apex PA, Tradeify funded: başlangıç + $100). Varsayılan 0.
    var trailLockOffset = Number(rules.max_loss_trail_lock_offset);
    if (!isFinite(trailLockOffset) || trailLockOffset < 0) trailLockOffset = 0;
    // Boş string/NaN "limit yok" demektir (Number('') === 0 olduğu için eskiden ilk işlemde MAX_TRADING_DAYS_EXCEEDED çıkıyordu)
    var maxTradingDays = null;
    if (rules.max_trading_days !== undefined && rules.max_trading_days !== null && rules.max_trading_days !== '') {
      var parsedMaxDays = Number(rules.max_trading_days);
      maxTradingDays = isNaN(parsedMaxDays) ? null : parsedMaxDays;
    }
    var maxCalendarDays = null;
    if (rules.max_calendar_days !== undefined && rules.max_calendar_days !== null && rules.max_calendar_days !== '') {
      var parsedCalDays = Number(rules.max_calendar_days);
      if (!isNaN(parsedCalDays) && parsedCalDays > 0) maxCalendarDays = Math.floor(parsedCalDays);
    }
    var minDayProfitPct = (rules.min_day_profit_pct !== undefined && rules.min_day_profit_pct !== null && rules.min_day_profit_pct !== '' && Number(rules.min_day_profit_pct) > 0)
      ? Number(rules.min_day_profit_pct) : null;
    var minDayProfitAmount = (rules.min_day_profit_amount !== undefined && rules.min_day_profit_amount !== null && rules.min_day_profit_amount !== '' && Number(rules.min_day_profit_amount) > 0)
      ? Number(rules.min_day_profit_amount) : null;
    var minDayThreshold = minDayProfitAmount !== null
      ? minDayProfitAmount
      : (minDayProfitPct !== null ? Math.round(startingBalance * (minDayProfitPct / 100) * 100) / 100 : null);

    // 1. Trade Filtering: ONLY trades where propDate >= account.start_date
    var validTrades = [];
    for (var i = 0; i < trades.length; i++) {
      var trade = trades[i];
      if (!trade) continue;
      var propDate = getPropTradeDate(trade, timeShiftHours + dayShiftHours, resetTz);
      if (!propDate) continue;
      if (propDate >= rawStartDate) {
        var rawD = trade.close_time || trade.trade_date || trade.open_time;
        validTrades.push({
          rawTrade: trade,
          trade_date: trade.trade_date,
          close_time: trade.close_time,
          open_time: trade.open_time,
          _propDate: propDate,
          _pnl: Number(trade.pnl) || 0,
          _hasTime: hasTimeComponent(String(rawD)),
          _timeMs: parseTradeDateTime(rawD) || 0
        });
      }
    }

    // 2. Sort trades chronologically
    validTrades.sort(function (a, b) {
      if (a._timeMs !== b._timeMs) return a._timeMs - b._timeMs;
      return (a._propDate || '').localeCompare(b._propDate || '');
    });

    // 3. Group trades by prop trading day
    var dailyMap = new Map();
    for (var j = 0; j < validTrades.length; j++) {
      var vt = validTrades[j];
      var dKey = vt._propDate;
      if (!dailyMap.has(dKey)) {
        dailyMap.set(dKey, { date: dKey, pnl: 0, trades: [] });
      }
      var group = dailyMap.get(dKey);
      group.pnl = Math.round((group.pnl + vt._pnl) * 100) / 100;
      group.trades.push(vt);
    }

    var sortedDays = Array.from(dailyMap.keys()).sort();

    // 4. Daily Progression & Historical Drawdown Evaluation
    var runningBalance = startingBalance;
    var peakEodBalance = startingBalance;
    var peakIntradayBalance = startingBalance;
    var trailDistance = Math.round(startingBalance * (maxLossLimitPct / 100) * 100) / 100;
    
    // Initial hard stop level (zemin)
    var initialStopLevel = Math.round(startingBalance * (1 - maxLossLimitPct / 100) * 100) / 100;
    var stopLevel = initialStopLevel;
    
    var worstDailyLoss = 0; // Negative or 0
    var worstDailyLossDay = null;
    var worstDailyLossPct = 0; // limitin dayanağına (başlangıç/gün başı bakiye) göre en kötü gün %
    var closedDailyBreach = false;
    var softDailyPause = false;
    var closedBalanceBreach = false;
    var intradayOrderUnknown = false;
    var dailyHistory = [];

    for (var k = 0; k < sortedDays.length; k++) {
      var day = sortedDays[k];
      var dayGroup = dailyMap.get(day);
      var startOfDayBalance = runningBalance;
      var dayPnl = dayGroup.pnl;

      // Check if any trade on this day is date-only (or exact midnight UTC)
      var hasAnyDateOnly = dayGroup.trades.some(function (t) { return !t._hasTime; });
      if (hasAnyDateOnly && dayGroup.trades.length > 1) {
        intradayOrderUnknown = true;
      }

      // Daily limit calculation:
      // - 'day_start_balance': % * startOfDayBalance (e.g. FundingPips 107K * 3% = 3,210)
      // - 'initial_balance': % * startingBalance (e.g. FTMO 100K * 5% = 5,000 always)
      var dayLimitBase = 0;
      var dayLimitAmount = null;
      var dayLossFloor = null;
      if (hasDailyLimit) {
        dayLimitBase = dailyLimitBaseFor(startOfDayBalance);
        dayLimitAmount = dailyLimitFor(startOfDayBalance);
        dayLossFloor = Math.round((startOfDayBalance - dayLimitAmount) * 100) / 100;
      }
      var dayDailyBreach = false; // bu günde günlük kayıp limiti (gün içi dahil) aşıldı mı
      var dayBreachKind = null;   // 'soft' (gün durdu) | 'hard' (hesap bozuldu): limite İLK değilen andaki karar

      // INTRADAY SEQUENTIAL EVALUATION (Günün içi sıralı değerlendirme)
      if (!hasAnyDateOnly) {
        // All trades on this day have clock timestamps: evaluate running low point
        var runningIntradayBalance = startOfDayBalance;
        var runningIntradayPnl = 0;
        var dayWorstIntradayPnl = 0;

        for (var m = 0; m < dayGroup.trades.length; m++) {
          var tr = dayGroup.trades[m];
          runningIntradayBalance = Math.round((runningIntradayBalance + tr._pnl) * 100) / 100;
          runningIntradayPnl = Math.round((runningIntradayPnl + tr._pnl) * 100) / 100;

          if (runningIntradayPnl < dayWorstIntradayPnl) {
            dayWorstIntradayPnl = runningIntradayPnl;
          }

          if (isIntradayTrailing) {
            if (runningIntradayBalance > peakIntradayBalance) {
              peakIntradayBalance = runningIntradayBalance;
            }
            var intradayCand = Math.round((peakIntradayBalance - trailDistance) * 100) / 100;
            if (trailLock === 'at_starting_balance' && intradayCand > startingBalance + trailLockOffset) {
              intradayCand = startingBalance + trailLockOffset;
            }
            if (intradayCand > stopLevel) {
              stopLevel = intradayCand;
            }
          }

          // Daily loss breach at this exact trade moment:
          if (hasDailyLimit && !dayDailyBreach && runningIntradayPnl < -dayLimitAmount - 0.0001) {
            dayDailyBreach = true;
            dayBreachKind = isSoftDailyHit(runningIntradayBalance) ? 'soft' : 'hard';
            if (dayBreachKind === 'soft') softDailyPause = true;
            else closedDailyBreach = true;
          }
          // Max loss breach at this exact trade moment:
          if (runningIntradayBalance < stopLevel - 0.0001) {
            closedBalanceBreach = true;
          }
        }

        if (dayWorstIntradayPnl < worstDailyLoss) {
          worstDailyLoss = dayWorstIntradayPnl;
          worstDailyLossDay = day;
        }
        if (hasDailyLimit && dayLimitBase > 0) {
          worstDailyLossPct = Math.max(worstDailyLossPct, Math.abs(dayWorstIntradayPnl) / dayLimitBase * 100);
        }
      } else {
        // Date-only trades: sequence is unknown, evaluate only net EOD result
        if (hasDailyLimit && dayPnl < -dayLimitAmount - 0.0001) {
          dayDailyBreach = true;
          // sıra bilinmiyor: karar gün sonu bakiyesiyle verilir
          dayBreachKind = isSoftDailyHit(Math.round((startOfDayBalance + dayPnl) * 100) / 100) ? 'soft' : 'hard';
          if (dayBreachKind === 'soft') softDailyPause = true;
          else closedDailyBreach = true;
        }
        if (dayPnl < worstDailyLoss) {
          worstDailyLoss = dayPnl;
          worstDailyLossDay = day;
        }
        if (hasDailyLimit && dayLimitBase > 0 && dayPnl < 0) {
          worstDailyLossPct = Math.max(worstDailyLossPct, Math.abs(dayPnl) / dayLimitBase * 100);
        }
      }

      runningBalance = Math.round((runningBalance + dayPnl) * 100) / 100;

      // Zirve bakiye her max-loss tipinde izlenir (current_drawdown için); yalnızca trailing'de stop'u etkiler
      if (runningBalance > peakEodBalance) {
        peakEodBalance = runningBalance;
      }

      // Max loss EOD check and stop level update for next day
      if (isIntradayTrailing) {
        if (runningBalance > peakIntradayBalance) {
          peakIntradayBalance = runningBalance;
        }
        var eodIntradayCand = Math.round((peakIntradayBalance - trailDistance) * 100) / 100;
        if (trailLock === 'at_starting_balance' && eodIntradayCand > startingBalance + trailLockOffset) {
          eodIntradayCand = startingBalance + trailLockOffset;
        }
        stopLevel = Math.max(stopLevel, eodIntradayCand);
        if (runningBalance < stopLevel - 0.0001) {
          closedBalanceBreach = true;
        }
      } else if (isEodTrailing) {
        var candidateStop = Math.round((peakEodBalance - trailDistance) * 100) / 100;

        if (trailLock === 'at_starting_balance' && candidateStop > startingBalance + trailLockOffset) {
          candidateStop = startingBalance + trailLockOffset;
        }
        stopLevel = Math.max(stopLevel, candidateStop);

        if (runningBalance < stopLevel - 0.0001) {
          closedBalanceBreach = true;
        }
      } else {
        // Static max loss
        stopLevel = Math.round(startingBalance * (1 - maxLossLimitPct / 100) * 100) / 100;
        if (runningBalance < stopLevel - 0.0001) {
          closedBalanceBreach = true;
        }
      }

      var dayMarginEod = hasDailyLimit ? Math.max(0, Math.round((runningBalance - dayLossFloor) * 100) / 100) : null;

      dailyHistory.push({
        date: day,
        pnl: dayPnl,
        trades_count: dayGroup.trades.length,
        balance_start: startOfDayBalance,
        balance_eod: runningBalance,
        daily_loss_limit: dayLimitAmount,
        daily_loss_floor: dayLossFloor,
        margin_eod: dayMarginEod,
        stop_level_eod: stopLevel,
        // Yüzde, limitin hesaplandığı dayanağa (başlangıç veya gün başı bakiye) göre verilir
        daily_loss_pct: (hasDailyLimit && dayLimitBase > 0) ? Math.round((Math.abs(Math.min(0, dayPnl)) / dayLimitBase) * 10000) / 100 : 0,
        // Gün içinde limit aşılıp günü toparlasa bile ihlaldir (daily_loss.is_violated ile tutarlı)
        is_violation: dayDailyBreach || (hasDailyLimit && dayPnl < -dayLimitAmount - 0.0001),
        breach_kind: dayBreachKind
      });
    }

    // 5. Total Balance & Profit Metrics
    var currentBalance = runningBalance;
    var totalPnl = Math.round((currentBalance - startingBalance) * 100) / 100;
    var totalPnlPct = Math.round((totalPnl / startingBalance) * 10000) / 100;

    var targetAmount = null;
    var targetBalance = null;
    var profitTargetReached = true;
    var profitTargetRemaining = 0;
    var profitTargetProgressPct = 100;

    if (profitTargetPct !== null) {
      targetAmount = Math.round(startingBalance * (profitTargetPct / 100) * 100) / 100;
      targetBalance = Math.round((startingBalance + targetAmount) * 100) / 100;
      profitTargetReached = totalPnl >= targetAmount - 0.0001;
      profitTargetRemaining = Math.max(0, Math.round((targetAmount - totalPnl) * 100) / 100);
      profitTargetProgressPct = targetAmount > 0
        ? Math.min(100, Math.max(0, Math.round((totalPnl / targetAmount) * 10000) / 100))
        : 0;
    }

    // 6. Trading Days
    var tradingDaysCount = minDayThreshold !== null
      ? dailyHistory.filter(function (d) { return d.pnl >= minDayThreshold - 0.0001; }).length
      : dailyHistory.length;
    var minTradingDaysReached = minTradingDays === null || tradingDaysCount >= minTradingDays;
    var tradingDaysRemaining = minTradingDays !== null ? Math.max(0, minTradingDays - tradingDaysCount) : 0;
    // Üst sınır işlem yapılan HER günü sayar; min_day_profit yalnızca min gün şartı için nitelikli günü belirler
    // (aksi halde düşük kârlı/zararlı günler max işlem günü sınırını hiç doldurmazdı).
    var maxTradingDaysExceeded = maxTradingDays !== null && dailyHistory.length > maxTradingDays;

    // 7. Today's Daily Loss Status (Bugünün marj hesabı)
    var todayStr;
    if (typeof params.currentDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(params.currentDate)) {
      todayStr = params.currentDate;
    } else {
      var cDate = params.currentDate ? new Date(params.currentDate) : new Date();
      todayStr = formatYMDInTz(cDate.getTime() + dayShiftHours * 3600 * 1000, resetTz);
    }

    var calendarDaysElapsed = 0;
    var maxCalendarDaysExceeded = false;
    if (maxCalendarDays !== null && /^\d{4}-\d{2}-\d{2}$/.test(rawStartDate) && /^\d{4}-\d{2}-\d{2}$/.test(todayStr)) {
      var sp = rawStartDate.split('-'), tp = todayStr.split('-');
      var startUtc = Date.UTC(+sp[0], +sp[1] - 1, +sp[2]);
      var todayUtc = Date.UTC(+tp[0], +tp[1] - 1, +tp[2]);
      calendarDaysElapsed = Math.max(0, Math.round((todayUtc - startUtc) / 86400000));
      maxCalendarDaysExceeded = calendarDaysElapsed > maxCalendarDays;
      // Hedef süre bitmeden tutturulduysa (hedef bakiye + min işlem günü, ikisi de son günde ya da önce) takvim
      // limiti ihlal değildir: faz o gün geçilmiştir. Hedefe süre bittikten sonra ulaşmak ise yine ihlaldir.
      if (maxCalendarDaysExceeded && targetBalance !== null && profitTargetReached && minTradingDaysReached) {
        var deadlineUtc = startUtc + maxCalendarDays * 86400000;
        var qualDays = 0;
        for (var cd = 0; cd < dailyHistory.length; cd++) {
          var ch = dailyHistory[cd], chp = ch.date.split('-');
          if (Date.UTC(+chp[0], +chp[1] - 1, +chp[2]) > deadlineUtc) break;
          if (minDayThreshold === null || ch.pnl >= minDayThreshold - 0.0001) qualDays++;
          if (ch.balance_eod >= targetBalance - 0.0001 && (minTradingDays === null || qualDays >= minTradingDays)) {
            maxCalendarDaysExceeded = false;
            break;
          }
        }
      }
    }

    var todayRecord = dailyHistory.find(function (d) { return d.date === todayStr; });
    var todayPnl = todayRecord ? todayRecord.pnl : 0;

    var todayStartBalance = todayRecord ? todayRecord.balance_start : currentBalance;
    var todayLimitAmount = null;
    var todayRemainingMargin = null;
    var todayDailyLossViolated = false;

    if (hasDailyLimit) {
      todayLimitAmount = dailyLimitFor(todayStartBalance);
      // Marj = anlık_kapanmış_bakiye - zemin = (todayStartBalance + todayPnl) - (todayStartBalance - todayLimitAmount) = todayLimitAmount + todayPnl
      // Math.min(limit, ...) sınırlaması YOKTUR: gün içi kâr marjı genişletir!
      todayRemainingMargin = Math.max(0, Math.round((todayLimitAmount + todayPnl) * 100) / 100);
      if (todayPnl < -todayLimitAmount - 0.0001) {
        // pause_above_start: karar günün geçmiş kaydında (limite ilk değilen an) verildi
        var todaySoft = dailyLossAction === 'pause_above_start'
          ? !(todayRecord && todayRecord.breach_kind === 'hard')
          : dailyLossAction === 'pause';
        if (todaySoft) softDailyPause = true;
        else todayDailyLossViolated = true;
      }
    }

    // 8. Consistency Rule Check
    // Formula:
    //   - basis === 'positive_days' (default, e.g. FTMO 1-Step): en_iyi_gün_kâr / (pozitif günlerin kâr toplamı)
    //   - basis === 'net_profit' (e.g. FTMO 1-Step, Apex, Alpha Capital): en_iyi_gün_kâr / net_toplam_kâr
    //   - basis === 'profit_target' (e.g. Topstep): en_iyi_gün_kâr / kâr_hedefi. Aşılırsa hedef fiilen en_iyi_gün / oran
    //     olur: toplam kâr o tutara ulaşınca kural sağlanmış sayılır.
    // CRITICAL SPEC: Exceeding ratio is NOT a failure!
    var consistencyRuleExceeded = false;
    var consistencyBasis = (consistencyRule && (consistencyRule.basis === 'net_profit' || consistencyRule.basis === 'profit_target'))
      ? consistencyRule.basis : 'positive_days';
    var bestDayProfit = 0;
    var positiveDaysProfitSum = 0;
    var bestDayProfitPct = 0;
    var requiredAdditionalProfit = 0;

    if (consistencyRule.enabled && consistencyRule.max_single_day_profit_pct !== null) {
      var maxAllowedPct = Number(consistencyRule.max_single_day_profit_pct);
      for (var p = 0; p < dailyHistory.length; p++) {
        var dHist = dailyHistory[p];
        if (dHist.pnl > 0) {
          positiveDaysProfitSum = Math.round((positiveDaysProfitSum + dHist.pnl) * 100) / 100;
          if (dHist.pnl > bestDayProfit) {
            bestDayProfit = dHist.pnl;
          }
        }
      }

      var consDenominator = consistencyBasis === 'net_profit' ? totalPnl
        : consistencyBasis === 'profit_target' ? (targetAmount || 0) : positiveDaysProfitSum;
      if (consistencyBasis === 'profit_target') {
        if (consDenominator > 0 && bestDayProfit > 0 && maxAllowedPct > 0) {
          bestDayProfitPct = Math.round((bestDayProfit / consDenominator) * 10000) / 100;
          var raisedTarget = Math.round((bestDayProfit / (maxAllowedPct / 100)) * 100) / 100;
          if (bestDayProfitPct > maxAllowedPct + 0.0001 && totalPnl < raisedTarget - 0.0001) {
            consistencyRuleExceeded = true;
            requiredAdditionalProfit = Math.max(0, Math.round((raisedTarget - totalPnl) * 100) / 100);
          }
        }
      } else if (consDenominator > 0 && bestDayProfit > 0) {
        bestDayProfitPct = Math.round((bestDayProfit / consDenominator) * 10000) / 100;
        if (bestDayProfitPct > maxAllowedPct + 0.0001) {
          consistencyRuleExceeded = true;
          var limitFraction = maxAllowedPct / 100;
          if (limitFraction > 0) {
            requiredAdditionalProfit = Math.round(((bestDayProfit / limitFraction) - consDenominator) * 100) / 100;
            if (requiredAdditionalProfit < 0) requiredAdditionalProfit = 0;
          }
        }
      }
    }

    // 8b. Payout eligibility (funded phases, e.g. Topstep XFA: 5 days of $150+; Apex PA: 5 days of $100-350 by size)
    // rules.payout_rule: { min_profit_days, min_day_profit_amount, strictly_greater, min_balance }. Days are counted from
    // the phase start date (the journal does not know when the last payout was taken). The consistency rule of the phase
    // (if any) must also be met, and the phase must be in profit.
    var payoutRule = (rules.payout_rule && typeof rules.payout_rule === 'object') ? rules.payout_rule : null;
    var payout = { enabled: false };
    if (payoutRule) {
      var pDaysReq = Math.max(0, Math.floor(Number(payoutRule.min_profit_days) || 0));
      var pDayAmt = Math.max(0, Number(payoutRule.min_day_profit_amount) || 0);
      var pStrict = payoutRule.strictly_greater === true;
      var pMinBal = Number(payoutRule.min_balance) > 0 ? Number(payoutRule.min_balance) : null;
      var pCount = dailyHistory.filter(function (d) {
        if (pDayAmt <= 0) return d.pnl > 0;
        return pStrict ? d.pnl > pDayAmt + 0.0001 : d.pnl >= pDayAmt - 0.0001;
      }).length;
      var pBalOk = pMinBal === null || currentBalance >= pMinBal - 0.0001;
      var pConsOk = !consistencyRule.enabled || !consistencyRuleExceeded;
      payout = {
        enabled: true,
        profit_days: pCount,
        required_days: pDaysReq,
        days_remaining: Math.max(0, pDaysReq - pCount),
        day_threshold: pDayAmt,
        strictly_greater: pStrict,
        min_balance: pMinBal,
        balance_ok: pBalOk,
        consistency_ok: pConsOk,
        eligible: pCount >= pDaysReq && pBalOk && pConsOk && totalPnl > 0
      };
    }

    // 9. Fail Reasons & Warnings
    var failReasons = [];
    if (closedDailyBreach || todayDailyLossViolated) {
      failReasons.push('DAILY_LOSS_EXCEEDED');
    }
    if (closedBalanceBreach) {
      failReasons.push('MAX_LOSS_EXCEEDED');
    }
    if (maxTradingDaysExceeded) {
      failReasons.push('MAX_TRADING_DAYS_EXCEEDED');
    }
    if (maxCalendarDaysExceeded) {
      failReasons.push('MAX_CALENDAR_DAYS_EXCEEDED');
    }

    var hasEquityBasedDailyLoss = Boolean(
      (hasDailyLimit && rules.daily_loss_type === 'equity_based') ||
      (rules.estimated_rules && rules.estimated_rules.includes('daily_loss'))
    );
    var hasEquityBasedMaxLoss = Boolean(
      isIntradayTrailing ||
      (rules.estimated_rules && rules.estimated_rules.includes('max_loss'))
    );

    var intradayBreachPossible = !closedBalanceBreach && Boolean(hasEquityBasedDailyLoss || hasEquityBasedMaxLoss) && (validTrades.length > 0);

    var warnings = [];
    if (hasEquityBasedDailyLoss || hasEquityBasedMaxLoss) {
      warnings.push('EQUITY_BASED_ESTIMATED');
    }
    if (intradayBreachPossible) {
      warnings.push('INTRADAY_BREACH_POSSIBLE');
    }
    if (intradayOrderUnknown) {
      warnings.push('INTRADAY_ORDER_UNKNOWN');
    }
    if (softDailyPause) {
      warnings.push('DAILY_PAUSE_TRIGGERED');
    }
    if (consistencyRule.enabled && consistencyRuleExceeded) {
      warnings.push('CONSISTENCY_NOT_MET');
    }

    // 10. Overall Status Determination
    var overallStatus = 'in_progress';
    if (failReasons.length > 0) {
      overallStatus = 'failed';
    } else if (
      // Kâr hedefi olmayan faz (ör. Funded) "geçildi" sayılmaz: geçilecek bir hedef yok, hesap devam eder.
      // (Eskiden hedef yokken is_reached=true olduğu için 0 işlemle bile 'passed' dönüyor ve
      // her funded hesapta "Hedefe ulaşıldı" bildirimi çıkıyordu.)
      profitTargetPct !== null &&
      profitTargetReached &&
      minTradingDaysReached &&
      (!consistencyRule.enabled || !consistencyRuleExceeded)
    ) {
      overallStatus = 'passed';
    }

    // Faz içi işlem özeti (yalnızca start_date'ten sonraki, bu faza ait işlemler)
    var statWins = 0, statLosses = 0, statBreakeven = 0;
    for (var q = 0; q < validTrades.length; q++) {
      var qp = validTrades[q]._pnl;
      if (qp > 0) statWins++; else if (qp < 0) statLosses++; else statBreakeven++;
    }
    var statTotal = validTrades.length;

    var distanceToStop = Math.round((currentBalance - stopLevel) * 100) / 100;
    var distanceToStopPct = Math.round((distanceToStop / startingBalance) * 10000) / 100;
    var effectivePeak = isIntradayTrailing ? Math.max(peakEodBalance, peakIntradayBalance) : peakEodBalance;
    var currentDrawdownAmount = Math.max(0, Math.round((effectivePeak - currentBalance) * 100) / 100);

    return {
      account: {
        starting_balance: startingBalance,
        start_date: rawStartDate,
        reset_tz: resetTz,
        time_shift_hours: timeShiftHours,
        phase_index: rules.phase_index !== undefined ? rules.phase_index : 0,
        // balance_display 'zero_based' (Topstep XFA): the firm shows the balance from $0, so screens subtract this
        // from balances and levels. The rules are evaluated on the real starting balance either way.
        display_offset: rules.balance_display === 'zero_based' ? startingBalance : 0
      },
      current_balance: currentBalance,
      total_pnl: totalPnl,
      total_pnl_pct: totalPnlPct,
      profit_target: {
        target_pct: profitTargetPct,
        target_amount: targetAmount,
        target_balance: targetBalance,
        remaining_amount: profitTargetRemaining,
        progress_pct: profitTargetProgressPct,
        is_reached: profitTargetReached
      },
      daily_loss: {
        limit_pct: dailyLossLimitPct,
        amount_base: dailyLossAmountBase,
        action: dailyLossAction,
        limit_amount: todayLimitAmount,
        today_pnl: todayPnl,
        remaining_margin: todayRemainingMargin,
        is_violated: closedDailyBreach || todayDailyLossViolated,
        today_violated: todayDailyLossViolated,
        tiers: dailyTiers ? dailyTiers.map(function (t) { return { min_profit: t.min_profit, amount: t.amount }; }) : null,
        soft_breach: softDailyPause,
        worst_daily_loss: worstDailyLoss,
        worst_daily_loss_pct: Math.round(worstDailyLossPct * 100) / 100,
        worst_daily_loss_day: worstDailyLossDay
      },
      max_loss: {
        type: maxLossType,
        trail_lock: trailLock,
        trail_lock_level: trailLock === 'at_starting_balance' ? startingBalance + trailLockOffset : null,
        limit_pct: maxLossLimitPct,
        hard_stop_level: stopLevel,
        distance_to_stop: distanceToStop,
        distance_to_stop_pct: distanceToStopPct,
        current_drawdown: currentDrawdownAmount,
        closed_balance_breach: closedBalanceBreach,
        intraday_breach_possible: intradayBreachPossible,
        is_violated: closedBalanceBreach
      },
      trading_days: {
        count: tradingDaysCount,
        total_active_days: dailyHistory.length,
        min_required: minTradingDays,
        min_day_profit_pct: minDayProfitPct,
        min_day_profit_amount: minDayProfitAmount,
        remaining: tradingDaysRemaining,
        is_reached: minTradingDaysReached,
        max_allowed: maxTradingDays,
        max_calendar_days: maxCalendarDays,
        calendar_days_elapsed: calendarDaysElapsed
      },
      consistency: {
        enabled: Boolean(consistencyRule.enabled),
        basis: consistencyBasis,
        max_allowed_pct: consistencyRule.max_single_day_profit_pct,
        best_day_profit: bestDayProfit,
        positive_days_profit_sum: positiveDaysProfitSum,
        best_day_profit_pct: bestDayProfitPct,
        is_met: !consistencyRuleExceeded,
        required_additional_profit: requiredAdditionalProfit
      },
      stats: {
        trades_count: statTotal,
        wins: statWins,
        losses: statLosses,
        breakeven: statBreakeven,
        win_rate_pct: statTotal > 0 ? Math.round((statWins / statTotal) * 10000) / 100 : 0
      },
      payout: payout,
      overall_status: overallStatus,
      fail_reasons: failReasons,
      warnings: warnings,
      daily_history: dailyHistory
    };
  }

  return {
    hasTimeComponent: hasTimeComponent,
    parseTradeDateTime: parseTradeDateTime,
    formatYMDInTz: formatYMDInTz,
    getPropTradeDate: getPropTradeDate,
    calculatePropStatus: calculatePropStatus
  };
});
