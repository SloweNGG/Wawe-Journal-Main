// ============================================================
// WAWE JOURNAL - ÇAPRAZ PARİTE KUR DÖNÜŞÜMÜ (window.WwFx)
// ============================================================
// Fiyat farkı × lot × çarpan her zaman paritenin KOTASYON (2.) para birimindedir
// (ör. EURUSD → USD, USDJPY → JPY, EURJPY → JPY, AUDCAD → CAD, EURGBP → GBP).
//   1) Kotasyon === hesap para birimi (USD hesapta EURUSD) → olduğu gibi kalır.
//   2) Baz === hesap para birimi (USD hesapta USDJPY/USDCAD/USDCHF, EUR hesapta EURUSD)
//      → işlemin kendi çıkış fiyatına bölünür (kesin dönüşüm, dış kur gerekmez).
//   3) Çapraz parite (USD hesapta EURJPY, GBPJPY, AUDCAD, EURGBP; EUR hesapta GBPUSD vb.)
//      → günlük önbellekli (localStorage, 24 saat) referans kurlarla hesap para birimine çevrilir;
//      ağ kapalıysa veya ilk açılışta yerleşik referans tablosu kullanılır (EURJPY'de 150x sapmayı önler).
// Ağ isteği açılışta ASLA atılmaz; yalnızca çapraz parite gerçekten hesaplanırken önbellek bayatsa arka planda yenilenir.
// ============================================================
(function (global) {
  'use strict';

  var STORAGE_KEY = 'ww_fx_rates_v1';
  var TTL_MS = 24 * 60 * 60 * 1000; // 24 saat
  var ENDPOINT = 'https://api.frankfurter.dev/v1/latest?base=USD';

  var CURRENCY_CODES = {
    '$': 'USD', '€': 'EUR', '£': 'GBP', '₺': 'TRY', '¥': 'JPY',
    'CHF': 'CHF', 'CAD': 'CAD', 'AUD': 'AUD', 'NZD': 'NZD'
  };

  var FIAT_SET = {
    EUR: 1, USD: 1, GBP: 1, JPY: 1, CHF: 1, CAD: 1, AUD: 1, NZD: 1,
    TRY: 1, ZAR: 1, MXN: 1, SEK: 1, NOK: 1, PLN: 1, SGD: 1, HKD: 1,
    CNH: 1, CNY: 1, CZK: 1, HUF: 1, DKK: 1, THB: 1, ILS: 1, RUB: 1
  };

  // 1 USD karşılığı birim kurlar (çevrimdışı / ilk yükleme yedeği)
  var DEFAULT_PER_USD = {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
    JPY: 154.5,
    CHF: 0.88,
    CAD: 1.39,
    AUD: 1.53,
    NZD: 1.69,
    TRY: 34.8,
    ZAR: 18.1,
    MXN: 20.2,
    SEK: 10.8,
    NOK: 11.0,
    PLN: 4.05,
    SGD: 1.34,
    HKD: 7.78,
    CNH: 7.24,
    CNY: 7.24,
    CZK: 23.8,
    HUF: 375.0,
    DKK: 6.86,
    THB: 34.5,
    ILS: 3.72,
    RUB: 98.0
  };

  var _memRates = null;
  var _memTs = 0;
  var _inflight = null;

  function normalizeCurrencyCode(raw) {
    if (!raw) return 'USD';
    var c = String(raw).trim();
    if (CURRENCY_CODES[c]) return CURRENCY_CODES[c];
    var up = c.toUpperCase();
    if (CURRENCY_CODES[up]) return CURRENCY_CODES[up];
    if (/^[A-Z]{3}$/.test(up)) return up;
    return 'USD';
  }

  function accountCurrencyCode(explicitCurr) {
    if (explicitCurr) return normalizeCurrencyCode(explicitCurr);
    var c = '$';
    try {
      c = (typeof global.getCurrencySymbol === 'function' ? global.getCurrencySymbol() : '') ||
          (global.localStorage ? global.localStorage.getItem('ww_currency') : '') || '$';
    } catch (e) {}
    return normalizeCurrencyCode(c);
  }

  // 'EURJPY', 'GBPJPY.r', 'EUR/GBP', 'USDJPYm' → { base: 'EUR', quote: 'JPY' } | null
  function parseForexPair(symbol) {
    if (!symbol) return null;
    var raw = String(symbol).toUpperCase().trim();
    if (/(XAU|GOLD|XAG|SILVER|XPT|PLATINUM|XPD|BTC|ETH|SOL|USDT|USDC|US30|NAS|SPX|DAX|GER40|UK100|JP225)/.test(raw)) {
      return null;
    }
    var slash = raw.match(/^([A-Z]{3})\s*[/._-]\s*([A-Z]{3})\b/);
    if (slash && FIAT_SET[slash[1]] && FIAT_SET[slash[2]] && slash[1] !== slash[2]) {
      return { base: slash[1], quote: slash[2] };
    }
    var letters = raw.replace(/[^A-Z]/g, '');
    if (letters.length >= 6) {
      var b = letters.slice(0, 3);
      var q = letters.slice(3, 6);
      // EURJPYm, GBPJPYi gibi tek harfli broker soneklerini kabul et; EURUSDT gibi uzun ekleri reddet
      var rest = letters.slice(6);
      if (FIAT_SET[b] && FIAT_SET[q] && b !== q && rest.length <= 2 && rest !== 'DT' && rest !== 'DC') {
        return { base: b, quote: q };
      }
    }
    return null;
  }

  function loadRates() {
    if (_memRates) return _memRates;
    var merged = {};
    for (var k in DEFAULT_PER_USD) {
      if (Object.prototype.hasOwnProperty.call(DEFAULT_PER_USD, k)) merged[k] = DEFAULT_PER_USD[k];
    }
    try {
      var saved = global.localStorage ? global.localStorage.getItem(STORAGE_KEY) : null;
      if (saved) {
        var parsed = JSON.parse(saved);
        if (parsed && parsed.rates && typeof parsed.rates === 'object') {
          for (var rk in parsed.rates) {
            var v = Number(parsed.rates[rk]);
            if (v > 0 && isFinite(v)) merged[rk.toUpperCase()] = v;
          }
          if (merged.CNY && !parsed.rates.CNH) merged.CNH = merged.CNY;
          _memTs = Number(parsed.ts) || 0;
        }
      }
    } catch (e) {}
    merged.USD = 1;
    _memRates = merged;
    return _memRates;
  }

  function setRates(ratesObj, ts) {
    var base = loadRates();
    for (var k in ratesObj) {
      if (Object.prototype.hasOwnProperty.call(ratesObj, k)) {
        var v = Number(ratesObj[k]);
        if (v > 0 && isFinite(v)) base[k.toUpperCase()] = v;
      }
    }
    if (base.CNY && !ratesObj.CNH) base.CNH = base.CNY;
    base.USD = 1;
    _memRates = base;
    _memTs = ts != null ? Number(ts) : Date.now();
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify({ base: 'USD', ts: _memTs, rates: base }));
      }
    } catch (e) {}
    return base;
  }

  function canFetchLive() {
    if (typeof fetch !== 'function' || typeof window === 'undefined') return false;
    try {
      if (global.navigator && global.navigator.onLine === false) return false;
      if (global.navigator && global.navigator.connection && global.navigator.connection.saveData) return false;
      if (global.location && (/test=1/.test(global.location.search || '') || global.location.protocol === 'file:')) return false;
    } catch (e) {}
    return true;
  }

  function refreshIfStale(opts) {
    loadRates();
    var now = Date.now();
    var force = !!(opts && opts.force);
    if (!force && _memTs > 0 && (now - _memTs) < TTL_MS) return Promise.resolve(_memRates);
    if (_inflight) return _inflight;
    if (!canFetchLive()) return Promise.resolve(_memRates);

    var fetchImpl = (opts && opts.fetch) || fetch;
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 3500) : null;

    _inflight = fetchImpl(ENDPOINT, ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (res) {
        if (!res || !res.ok) return _memRates;
        return res.json();
      })
      .then(function (json) {
        if (json && json.rates && typeof json.rates === 'object') {
          setRates(json.rates, Date.now());
          try {
            if (typeof global.CustomEvent === 'function' && global.dispatchEvent) {
              global.dispatchEvent(new CustomEvent('ww-fx-updated'));
            }
          } catch (e) {}
        }
        return _memRates;
      })
      .catch(function () { return _memRates; })
      .finally(function () {
        if (timer) clearTimeout(timer);
        _inflight = null;
      });

    return _inflight;
  }

  // amount `fromCurr` cinsinden → `toCurr` cinsine çevirir.
  // İsteğe bağlı pairContext = { base, quote, exit }: kotasyon kuru tabloda yoksa baz × çıkış fiyatından türetir.
  function convert(amount, fromCurr, toCurr, pairContext) {
    var n = Number(amount);
    if (!isFinite(n) || n === 0) return 0;
    var from = normalizeCurrencyCode(fromCurr);
    var to = normalizeCurrencyCode(toCurr);
    if (from === to) return n;

    var rates = loadRates();
    var perUsdFrom = rates[from];
    var perUsdTo = rates[to];

    if (!perUsdFrom && pairContext && pairContext.exit > 0 && pairContext.quote === from && rates[pairContext.base]) {
      perUsdFrom = rates[pairContext.base] * Number(pairContext.exit);
    }
    if (!(perUsdFrom > 0) || !(perUsdTo > 0)) return n;

    return n * (perUsdTo / perUsdFrom);
  }

  // Ham K/Z (fiyat farkı × lot × çarpan) → hesap para birimi K/Z
  function toAccountPnL(rawPnl, symbol, exitPrice, explicitCurr) {
    var raw = Number(rawPnl);
    if (!isFinite(raw) || raw === 0) return 0;
    var pair = parseForexPair(symbol);
    if (!pair) return raw;

    var acc = accountCurrencyCode(explicitCurr);
    var exit = Number(exitPrice);

    // 1. Kotasyon zaten hesap para birimi (ör. USD hesapta EURUSD, GBPUSD)
    if (pair.quote === acc) return raw;

    // 2. Baz hesap para birimi (ör. USD hesapta USDJPY, USDCAD, USDCHF; EUR hesapta EURUSD, EURGBP)
    if (pair.base === acc && exit > 0) return raw / exit;

    // 3. Çapraz parite (ör. USD hesapta EURJPY, GBPJPY, AUDCAD, EURGBP)
    refreshIfStale();
    return convert(raw, pair.quote, acc, { base: pair.base, quote: pair.quote, exit: exit });
  }

  global.WwFx = {
    STORAGE_KEY: STORAGE_KEY,
    DEFAULT_PER_USD: DEFAULT_PER_USD,
    normalizeCurrencyCode: normalizeCurrencyCode,
    accountCurrencyCode: accountCurrencyCode,
    parseForexPair: parseForexPair,
    loadRates: loadRates,
    setRates: setRates,
    refreshIfStale: refreshIfStale,
    convert: convert,
    toAccountPnL: toAccountPnL
  };
})(typeof window !== 'undefined' ? window : globalThis);
