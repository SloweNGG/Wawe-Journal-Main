// ============================================================
// STRATEGIES.JS - STRATEJİ SAYFASI ÖZEL FONKSİYONLAR
// ⭐ MIGRATE: Chart.js → ApexCharts
//    - Sparkline: ApexCharts line (sparkline mode)
//    - Comparison: ApexCharts bar (distributed colors)
//    - Equity Curve: ApexCharts area
//    - Tema desteği (light/dark) tüm grafiklerde
// ⭐ i18n: Tüm hardcoded metinler i18n.t() çağrılarına dönüştürüldü
//    (plan badge, add/edit modalları, detay modal, CSV/PDF export,
//     toast mesajları, tablo başlıkları).
// ============================================================

wwLog.log('📊 strategies.js yükleniyor...');

// SPA: başka sayfaya geçilince STRAT_PAGE.on ile eklenen dinleyiciler kaldırılır,
// STRAT_PAGE.onLeave ile kaydedilenler çalışır (BaseHead.astro → wwPage)
var STRAT_PAGE = window.wwPage.current();

// ============================================================
// ⭐ TEMA KONTROLÜ
// ============================================================

(function initTheme() {
  var savedTheme = localStorage.getItem('ww_theme');

  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
  } else {
    document.body.classList.remove('light-theme');
  }

  if (window.WWTheme) window.WWTheme.applyFont();

  if (window.WWTheme) window.WWTheme.apply();

  wwLog.log('🎨 [strategies.js] Tema ayarlandı:', savedTheme || 'dark');
})();

// ============================================================
// TEMA DEĞİŞİMİNİ DİNLE
// ⭐ DEĞİŞİKLİK: ApexCharts instance'larını yeniden render etmek yerine
//    sadece tema değişkenleri güncellenir. Grafikler orijinal tema ile kalır.
//    (Kullanıcı isteği: "tema değişince grafikler yeniden render EDİLMEZ")
// ============================================================

(function listenThemeChanges() {
  wwLog.log('🎨 [Strategies] Tema izleyici başlatıldı...');

  function applyThemeFromStorage() {
    var savedTheme = localStorage.getItem('ww_theme');
    var isLight = savedTheme === 'light';
    document.body.classList.toggle('light-theme', isLight);

    if (window.WWTheme) window.WWTheme.apply();
  }

  STRAT_PAGE.on(window, 'storage', function(e) {
    if (e.key === 'ww_theme' || e.key === 'ww_custom_theme') {
      wwLog.log('🔄 [Strategies] Tema değişikliği algılandı:', e.newValue);
      applyThemeFromStorage();
      // ⭐ Grafikler yeniden render EDİLMEZ
    }
  });

  STRAT_PAGE.on(document, 'themeChanged', function(e) {
    wwLog.log('🔄 [Strategies] ThemeChanged event yakalandı');
    // ⭐ Grafikler yeniden render EDİLMEZ
  });

  STRAT_PAGE.on(document, 'visibilitychange', function() {
    if (!document.hidden) {
      var savedTheme = localStorage.getItem('ww_theme');
      var isLight = savedTheme === 'light';
      document.body.classList.toggle('light-theme', isLight);
      // ⭐ Grafikler yeniden render EDİLMEZ
    }
  });

  wwLog.log('✅ [Strategies] Tema izleyici yüklendi!');
})();

// ============================================================
// APEXCHARTS TEMA YARDIMCISI
// ============================================================
function getStrategiesApexTheme() {
  var isLight = document.body.classList.contains('light-theme');
  return {
    mode: isLight ? 'light' : 'dark',
    textColor: isLight ? '#475569' : '#e8e8f0',
    gridColor: isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.04)'
  };
}

// Ortak grafik görünümü (window.WwChart, shared/chart-theme.js): Geist, ortak boyut/renkte eksen yazıları,
// sadece yatay soluk ızgara, siyah ipucu kartı. WwChart yoksa (eski önbellekli sayfa) aynı değerlere
// yakın yerel bir görünüme düşer. Renkler çizim anında okunur (temayı izler).
function getStrategiesChartLook() {
  var theme = getStrategiesApexTheme();
  if (window.WwChart) {
    var c = WwChart.colors();
    return { mode: theme.mode, muted: c.muted, grid: c.grid, up: c.up, down: c.down, axis: WwChart.axisLabels(), radius: WwChart.BAR.borderRadius };
  }
  return {
    mode: theme.mode,
    muted: theme.textColor,
    grid: theme.gridColor,
    up: '#22c55e',
    down: '#ef4444',
    axis: { colors: theme.textColor, fontSize: '11px', fontFamily: "'Geist', system-ui, sans-serif", fontWeight: 500 },
    radius: 4
  };
}

// Ortak varsayılanlarla birleştir (grafiğin kendi ayarları kazanır)
function strategiesApexOptions(opts) {
  return window.WwChart ? WwChart.apex(opts) : opts;
}

// Çubuk kalınlığı: 2-3 strateji dev bloklar olmasın diye en fazla 44px
function strategiesBarWidth(el, count) {
  if (!window.WwChart) return '45%';
  return WwChart.barSize(el ? el.clientWidth : 0, count);
}

// Eksen yazıları için kısa para formatı (kuruşsuz, 4K / 1.2M); ipucunda tam değer kalır
function formatAxisCurrency(value) {
  var symbol = typeof getCurrencySymbol === 'function' ? getCurrencySymbol() : '$';
  var num = parseFloat(value) || 0;
  var abs = Math.abs(num);
  var compact;
  if (abs >= 1e9) {
    compact = (abs / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
  } else if (abs >= 1e6) {
    compact = (abs / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  } else if (abs >= 1e3) {
    compact = (abs / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  } else if (abs % 1 === 0) {
    compact = String(abs);
  } else {
    // küçük aralıklarda (0.5 adımlı) yuvarlama aynı etiketi tekrarlamasın
    compact = abs.toFixed(2).replace(/\.?0+$/, '');
  }
  return (num < 0 && compact !== '0' ? '-' : '') + symbol + compact;
}

// ============================================================
// GÜVENLİK: HTML SANITIZE
// ============================================================
function sanitizeHTML(str) {
  if (!str) return '';
  var temp = document.createElement('div');
  temp.textContent = str;
  return temp.innerHTML;
}

// ============================================================
// GLOBAL DEĞİŞKENLER
// ============================================================
var currentUser = null;
var strategiesList = [];
var allTradesForStats = [];
var sparkCharts = {};
var currentTimeRange = 'all';
var equityChartInstance = null;
var currentDetailStrategyId = null;

// ⭐ PERFORMANS: Strateji verilerini cache'le
var strategyDataCache = {};
var strategyDataCacheTime = 0;
var STRATEGY_DATA_CACHE_TTL = 30000;

// ⭐ PERFORMANS: Tüm işlemleri strateji bazında grupla
var tradesByStrategy = {};

// ============================================================
// SKELETON GÖSTER/GİZLE
// ============================================================
function showStrategySkeleton() {
  var el1 = document.getElementById('summary-stats-skeleton');
  var el2 = document.getElementById('summary-stats-bar');
  var el3 = document.getElementById('strategies-grid-skeleton');
  var el4 = document.getElementById('strategies-list-container');
  var el5 = document.getElementById('comparison-skeleton');
  var el6 = document.getElementById('comparison-section');

  if (el1) el1.style.display = 'grid';
  if (el2) el2.style.display = 'none';
  if (el3) el3.style.display = 'grid';
  if (el4) el4.style.display = 'none';
  if (el5) el5.style.display = 'block';
  if (el6) el6.style.display = 'none';
}

function hideStrategySkeleton() {
  var el1 = document.getElementById('summary-stats-skeleton');
  var el2 = document.getElementById('summary-stats-bar');
  var el3 = document.getElementById('strategies-grid-skeleton');
  var el4 = document.getElementById('strategies-list-container');
  var el5 = document.getElementById('comparison-skeleton');
  var el6 = document.getElementById('comparison-section');

  if (el1) el1.style.display = 'none';
  if (el3) el3.style.display = 'none';
  if (el4) el4.style.display = 'block';
  if (el5) el5.style.display = 'none';

  if (strategiesList && strategiesList.length > 0) {
    if (el2) el2.style.display = 'grid';
    if (el6) el6.style.display = 'block';
  } else {
    if (el2) el2.style.display = 'none';
    if (el6) el6.style.display = 'none';
  }
}

// ============================================================
// NAVBAR AVATAR
// ============================================================
async function updateNavbarAvatar() {
  var userAvatar = document.getElementById('user-avatar');
  if (!userAvatar) return;
  try {
    var { data: { user } } = await sb.auth.getUser();
    if (!user) return;
    var { data: profile } = await sb.from('user_profiles').select('avatar_url').eq('id', user.id).single();
    if (profile && profile.avatar_url) {
      userAvatar.innerHTML = '<img src="' + sanitizeHTML(profile.avatar_url) + '" alt="avatar">';
    } else {
      var initial = (user.user_metadata && user.user_metadata.username) ? user.user_metadata.username.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase();
      userAvatar.textContent = initial;
    }
  } catch(e) {}
}

// ============================================================
// PLAN BADGE GÜNCELLEME
// ============================================================

// ⭐ DEĞİŞTİ: Plan rozeti sorumluluğu navbar.js'e taşındı (DRY + race fix)
async function updatePlanBadge() {
  if (typeof window.updateNavbarBadge === 'function') {
    await window.updateNavbarBadge();
  }
}

// ============================================================
// TRADE PNL YARDIMCI FONKSİYONLARI
// ============================================================
// Tek doğruluk kaynağı: interface/shared/trade-metrics.js. Eskiden kayıtlı net pnl'i yok sayıp
// fiyattan brüt PnL hesaplıyordu (komisyon/swap/broker PnL'i yansımıyordu).
function getTradePnL(t) {
  return window.WwMetrics.tradePnL(t);
}

// ============================================================
// i18n HELPER
// ============================================================
// Çeviri: anahtar bulunamazsa (sözlük henüz yüklenmemiş / eksik) yedek metin döner.
// i18n.t'nin 2. parametresi yedek metin değil, yer tutucu nesnesidir.
function _t(key, fallback) {
  if (typeof i18n !== 'undefined' && typeof i18n.t === 'function') {
    var v = i18n.t(key);
    if (v && v !== key) return v;
  }
  return fallback || key;
}

// ============================================================
// ZAMAN ARALIĞI FİLTRESİ (DASHBOARD İLE AYNI)
// ============================================================
window._stratCustomRangeStart = null;
window._stratCustomRangeEnd = null;

// Aralık filtresi GÜN ANAHTARI ('YYYY-MM-DD') üzerinden çalışır (Ayarlar > Görünüm > Saat ve Gün):
// kullanıcının saat dilimi/gün başlangıcı uygulanır, sadece-tarih işlemler kaymaz.
function filterTradesByRange(trades, range) {
  if (!range || range === 'all') return trades;
  var WT = window.WwTime, WM = window.WwMetrics;
  var startKey = null, endKey = null;
  var today = WT.todayKey();
  if (range === 'custom') {
    if (!window._stratCustomRangeStart || !window._stratCustomRangeEnd) return trades;
    startKey = String(window._stratCustomRangeStart).slice(0, 10);
    endKey = String(window._stratCustomRangeEnd).slice(0, 10);
  } else if (range === 'week' || range === '7d') {
    startKey = WT.addDays(today, -6);          // bugün dahil 7 gün
  } else if (range === 'month') {
    startKey = today.slice(0, 8) + '01';       // bu takvim ayı
  } else if (range === '30d') {
    startKey = WT.addDays(today, -29);
  } else if (range === '90d') {
    startKey = WT.addDays(today, -89);
  } else if (range === 'year') {
    startKey = today.slice(0, 4) + '-01-01';
  } else {
    return trades;
  }
  return trades.filter(function(t) {
    var k = WM.dateKey(t);
    return k && k >= startKey && (!endKey || k <= endKey);
  });
}

// ============================================================
// getStrategyPerformance
// ============================================================
function getStrategyPerformance(strategyId) {
  var now = Date.now();
  if (strategyDataCache[strategyId] && (now - strategyDataCacheTime) < STRATEGY_DATA_CACHE_TTL) {
    return strategyDataCache[strategyId];
  }

  try {
    var strategyTrades = tradesByStrategy[strategyId] || [];
    var filteredTrades = filterTradesByRange(strategyTrades, currentTimeRange);
    // K/Z, win rate, profit factor, drawdown ve seriler ortak modülden (interface/shared/trade-metrics.js — testli)
    var m = window.WwMetrics.summarize(filteredTrades);
    var openTrades = filteredTrades.length - window.WwMetrics.closedTrades(filteredTrades).length;
    var longCount = 0, shortCount = 0;
    filteredTrades.forEach(function(t) {
      var dir = (t.direction || '').toLowerCase();
      if (dir === 'long' || dir === 'buy') longCount++; else shortCount++;
    });

    var total = m.total;
    var winRate = parseFloat(m.winRate.toFixed(1));

    var pnlSeries = [];
    var tradesDetail = [];
    var instrumentMap = {};

    window.WwMetrics.equityCurve(filteredTrades).forEach(function(point) {
      var t = point.trade;
      var pnl = point.pnl;
      pnlSeries.push(point.equity);

      // Kırılım sembole göre: "forex EURUSD" yerine "EURUSD"; varlık sınıfı işlem listesinde kendi sütununda.
      // Sembolü olmayan işlem varlık sınıfıyla gruplanır.
      var instrumentKey = (t.instrument || 'Diğer');
      var symbolKey = (t.symbol || t.instrument || '—');
      var key = symbolKey;

      if (!instrumentMap[key]) {
        instrumentMap[key] = {
          instrument: instrumentKey,
          symbol: symbolKey,
          trades: 0,
          wins: 0,
          pnl: 0,
          count: 0
        };
      }
      instrumentMap[key].trades++;
      instrumentMap[key].pnl += pnl;
      if (pnl > 0) instrumentMap[key].wins++;
      instrumentMap[key].count++;

      tradesDetail.push({
        trade_date: t.trade_date,
        instrument: t.instrument || '—',
        symbol: t.symbol || '—',
        direction: t.direction || '—',
        entry_price: t.entry_price,
        exit_price: t.exit_price,
        lot: t.lot,
        pnl: pnl
      });
    });

    var instrumentBreakdown = Object.keys(instrumentMap).map(function(k) {
      var d = instrumentMap[k];
      return {
        instrument: d.instrument,
        symbol: d.symbol,
        trades: d.trades,
        pnl: d.pnl,
        winRate: d.trades ? parseFloat(((d.wins / d.trades) * 100).toFixed(1)) : 0
      };
    }).sort(function(a, b) { return b.pnl - a.pnl; });

    var bestInstrument = instrumentBreakdown.length ? instrumentBreakdown[0] : null;
    var worstInstrument = instrumentBreakdown.length ? instrumentBreakdown[instrumentBreakdown.length - 1] : null;

    var round2 = function(v) { return v === null ? null : parseFloat(v.toFixed(2)); };

    var result = {
      totalTrades: total,
      // 'Açık işlem' kavramı yok: gösterilen işlem sayısı yalnızca kapanmış işlemlerdir (win rate ile aynı payda)
      totalTradesWithOpen: total,
      wins: m.wins,
      losses: m.losses,
      openTrades: openTrades,
      totalPnL: m.totalPnL,
      winRate: winRate,
      pnlSeries: pnlSeries,
      longCount: longCount,
      shortCount: shortCount,
      profitFactor: round2(m.profitFactor),
      avgWin: m.avgWin,
      avgLoss: m.avgLoss,       // pozitif büyüklük — gösterirken eksiyle yazılır
      // Ortalama kazanç / ortalama kayıp. Eskiden "Ort. R:R" diye etiketleniyordu; dashboard'lardaki
      // "Ort. R:R" ise girilen R:R ortalaması — aynı etiket iki farklı sayı gösteriyordu.
      payoff: round2(m.payoff),
      maxWinStreak: m.maxWinStreak,
      maxLossStreak: m.maxLossStreak,
      maxDrawdown: m.maxDrawdown, // pozitif büyüklük
      instrumentBreakdown: instrumentBreakdown,
      bestInstrument: bestInstrument,
      worstInstrument: worstInstrument,
      tradesDetail: tradesDetail
    };

    strategyDataCache[strategyId] = result;
    strategyDataCacheTime = now;

    return result;
  } catch(e) {
    return {
      totalTrades: 0, totalTradesWithOpen: 0, wins: 0, losses: 0, openTrades: 0, totalPnL: 0, winRate: 0,
      pnlSeries: [], longCount: 0, shortCount: 0, profitFactor: 0, avgWin: 0, avgLoss: 0, payoff: 0,
      maxWinStreak: 0, maxLossStreak: 0, maxDrawdown: 0, instrumentBreakdown: [], bestInstrument: null,
      worstInstrument: null, tradesDetail: []
    };
  }
}

// ============================================================
// FORMATLAMA FONKSİYONLARI
// ============================================================
function formatCurrencyFixed(value) {
  var num = parseFloat(value) || 0;
  var currency = typeof getCurrencySymbol === 'function' ? getCurrencySymbol() : '$';
  var formatted = Math.abs(num).toLocaleString((window.WwTime && window.WwTime.numLocale ? window.WwTime.numLocale() : 'tr-TR'), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (num < 0) {
    return '-' + currency + formatted;
  }
  return currency + formatted;
}

var formatCurrencySafe = (typeof formatCurrency === 'function') ? formatCurrency : formatCurrencyFixed;

function fmtDate(dateStr) {
  try {
    // Seçili dil ve saat dilimi; sadece-tarih işlemler kaymaz
    return window.WwTime.formatDate(dateStr, undefined, { day: '2-digit', month: '2-digit', year: 'numeric' }) || '—';
  } catch(e) { return dateStr || '—'; }
}

// ============================================================
// APEXCHARTS READY HELPER (Non-blocking) — gecikmeli yükleme (perf 2b)
// ============================================================
// ApexCharts sayfa açılışında inmez. whenApexReady(cb, el): kütüphane varsa cb hemen çalışır; yoksa
// cb sıraya alınır ve `el` (grafik kapsayıcısı / listesi) ekrana 300px yaklaşınca kütüphane yüklenir.
// `el` verilmezse (ör. kullanıcının açtığı equity modalı) hemen yüklenir. Adres: shared/lazy-load.js.
var _apexReadyCallbacks = [];
var _apexLoading = false;
var _apexWatchCancels = [];   // bekleyen görünürlük izleyicileri (sayfadan çıkınca iptal)

function _flushApexCallbacks() {
  var cbs = _apexReadyCallbacks.slice();
  _apexReadyCallbacks = [];
  cbs.forEach(function(cb) {
    try { cb(); } catch(e) { console.error('whenApexReady callback error:', e); }
  });
}

function _loadApexNow() {
  if (_apexLoading) return;
  _apexLoading = true;
  window.WwLazy.loadLib('apexcharts').then(function() {
    _apexLoading = false;
    _flushApexCallbacks();
  }, function(err) {
    _apexLoading = false;
    console.error('ApexCharts yüklenemedi:', err);
  });
}

// Kartlar ekrandayken tetiklenen yükleme ilk boyamadan SONRA başlar: ApexCharts'ın ~3 sn'lik (yavaş mobil) değerlendirmesi
// strateji kartlarının boyanmasını (LCP) geciktirmesin. Sparkline'lar bir an sonra çizilir.
function _loadApexAfterPaint() {
  if (_apexLoading || typeof window.ApexCharts !== 'undefined') return _loadApexNow();
  var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  raf(function () { raf(function () {
    if ('requestIdleCallback' in window) window.requestIdleCallback(_loadApexNow, { timeout: 1500 });
    else setTimeout(_loadApexNow, 200);
  }); });
}

function whenApexReady(callback, el) {
  if (typeof window.ApexCharts !== 'undefined') {
    callback();
    return;
  }
  _apexReadyCallbacks.push(callback);
  var els = (Array.isArray(el) ? el : [el]).filter(Boolean);
  if (els.length) _apexWatchCancels.push(window.WwLazy.whenVisible(els, _loadApexAfterPaint, { rootMargin: '300px' }));
  else _loadApexNow();
}

// ============================================================
// DRAW SPARKLINE - kütüphanesiz SVG
// ============================================================
// Kart grafikleri eskiden ApexCharts ile çiziliyordu: kartlar ilk ekranda olduğu için 210 KB'lık kütüphane
// sayfa açılır açılmaz iniyor ve tek parça uzun bir görev (yavaş telefonda ~0,8 sn takılma) yaratıyordu.
// Aynı görünüm (yumuşak çizgi, 2 px, alttan solan dolgu, soldan açılma) birkaç satır SVG ile çizilir;
// ApexCharts yalnızca karşılaştırma grafikleri ekrana yaklaşınca ya da equity penceresi açılınca iner.
var SVG_NS = 'http://www.w3.org/2000/svg';
var _sparkSeq = 0;

// Monoton kübik eğri (Fritsch-Carlson): noktalar arasında taşma yapmaz, ApexCharts 'smooth' görünümüne yakın
function sparkPath(pts) {
  var n = pts.length;
  if (n < 2) return '';
  var dx = [], m = [], t = [];
  for (var i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1][0] - pts[i][0];
    m[i] = dx[i] ? (pts[i + 1][1] - pts[i][1]) / dx[i] : 0;
  }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (var k = 1; k < n - 1; k++) t[k] = (m[k - 1] * m[k] <= 0) ? 0 : (m[k - 1] + m[k]) / 2;
  for (var j = 0; j < n - 1; j++) {
    if (!m[j]) { t[j] = 0; t[j + 1] = 0; continue; }
    var a = t[j] / m[j], b = t[j + 1] / m[j], h = a * a + b * b;
    if (h > 9) { var r = 3 / Math.sqrt(h); t[j] = r * a * m[j]; t[j + 1] = r * b * m[j]; }
  }
  var f = function (v) { return Math.round(v * 100) / 100; };
  var d = 'M' + f(pts[0][0]) + ',' + f(pts[0][1]);
  for (var q = 0; q < n - 1; q++) {
    var c = dx[q] / 3;
    d += 'C' + f(pts[q][0] + c) + ',' + f(pts[q][1] + t[q] * c) + ' ' +
         f(pts[q + 1][0] - c) + ',' + f(pts[q + 1][1] - t[q + 1] * c) + ' ' +
         f(pts[q + 1][0]) + ',' + f(pts[q + 1][1]);
  }
  return d;
}

function drawSparkline(containerId, data, color) {
  try {
    var container = document.getElementById(containerId);
    if (!container) return;
    if (sparkCharts[containerId]) {
      try { sparkCharts[containerId].destroy(); } catch(e) {}
      sparkCharts[containerId] = null;
    }
    container.innerHTML = '';

    var plotData = (data && data.length === 1) ? [0, data[0]] : (data || []);
    plotData = plotData.map(function (v) { return Number(v) || 0; });
    if (!plotData.length) return;

    var isNeg = plotData[plotData.length - 1] < 0;
    var lineColor = isNeg ? '#ef4444' : (color || '#8b5cf6');

    // viewBox genişliği 100, yükseklik 42; preserveAspectRatio=none ile karta yayılır, çizgi kalınlığı sabit kalır.
    // Dikey ölçek verinin gerçek aralığı (ApexCharts "yuvarlak" eksene genişletip çizgiyi basıklaştırıyordu); üst/alt boşluk 5 px.
    var W = 100, H = 42, PAD = 5;
    var min = Math.min.apply(null, plotData), max = Math.max.apply(null, plotData);
    var span = max - min;
    var pts = plotData.map(function (v, i) {
      var x = plotData.length > 1 ? (i / (plotData.length - 1)) * W : 0;
      var y = span ? PAD + (1 - (v - min) / span) * (H - 2 * PAD) : H / 2;
      return [x, y];
    });
    var line = sparkPath(pts);
    var gid = 'spark-grad-' + (++_sparkSeq);

    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'sc-spark-svg');
    // Boyut özniteliği de yazılır: CSS gecikse ya da eski önbellekten gelse bile SVG kutuyu aşmaz (viewBox oranıyla büyümez)
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');

    var defs = document.createElementNS(SVG_NS, 'defs');
    var grad = document.createElementNS(SVG_NS, 'linearGradient');
    grad.setAttribute('id', gid);
    grad.setAttribute('x1', '0'); grad.setAttribute('y1', '0'); grad.setAttribute('x2', '0'); grad.setAttribute('y2', '1');
    [['0%', '0.38'], ['100%', '0.02']].forEach(function (st) {
      var stop = document.createElementNS(SVG_NS, 'stop');
      stop.setAttribute('offset', st[0]);
      stop.setAttribute('stop-color', lineColor);
      stop.setAttribute('stop-opacity', st[1]);
      grad.appendChild(stop);
    });
    defs.appendChild(grad);
    svg.appendChild(defs);

    var area = document.createElementNS(SVG_NS, 'path');
    area.setAttribute('d', line + 'L' + W + ',' + H + 'L0,' + H + 'Z');
    area.setAttribute('fill', 'url(#' + gid + ')');
    svg.appendChild(area);

    var stroke = document.createElementNS(SVG_NS, 'path');
    stroke.setAttribute('d', line);
    stroke.setAttribute('fill', 'none');
    stroke.setAttribute('stroke', lineColor);
    stroke.setAttribute('stroke-width', '2');
    stroke.setAttribute('stroke-linecap', 'round');
    stroke.setAttribute('stroke-linejoin', 'round');
    stroke.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.appendChild(stroke);

    container.appendChild(svg);
    sparkCharts[containerId] = { destroy: function () { if (svg.parentNode) svg.parentNode.removeChild(svg); } };
  } catch(e) {
    console.warn('drawSparkline error:', e);
  }
}

// ============================================================
// RENDER STRATEGIES GRID
// ============================================================
function renderStrategiesGrid() {
  var container = document.getElementById('strategies-list-container');
  if (!container) return;
  container.style.display = 'block';

  if (strategiesList.length === 0) {
    var compSection = document.getElementById('comparison-section');
    var statsBar = document.getElementById('summary-stats-bar');
    if (compSection) compSection.style.display = 'none';
    if (statsBar) statsBar.style.display = 'none';
    container.innerHTML = '\n      <div class="empty-strategies">\n        <div class="empty-icon">\n          <i data-lucide="target">\n            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">\n              <circle cx="12" cy="12" r="10"></circle>\n              <circle cx="12" cy="12" r="6"></circle>\n              <circle cx="12" cy="12" r="2"></circle>\n            </svg>\n          </i>\n        </div>\n        <h3 data-i18n="strategies.empty.title">' + (typeof _t === 'function' ? _t('strategies.empty.title', 'Henüz strateji eklenmemiş') : 'Henüz strateji eklenmemiş') + '</h3>\n        <p data-i18n="strategies.empty.desc">' + (typeof _t === 'function' ? _t('strategies.empty.desc', '"Yeni Strateji Ekle" butonu ile ilk stratejini oluştur.') : '"Yeni Strateji Ekle" butonu ile ilk stratejini oluştur.') + '</p>\n      </div>';
    if (typeof i18n !== 'undefined' && i18n.apply) i18n.apply();
    if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
    return;
  }

  var compSection2 = document.getElementById('comparison-section');
  var statsBar2 = document.getElementById('summary-stats-bar');
  if (compSection2) compSection2.style.display = 'block';
  if (statsBar2) statsBar2.style.display = 'grid';

  var totalTradeCount = 0, bestWR = 0, totalPnLAll = 0;
  strategiesList.forEach(function(s) {
    var p = getStrategyPerformance(s.id);
    if (!p) return;
    totalTradeCount += p.totalTradesWithOpen;
    if (p.winRate > bestWR) bestWR = p.winRate;
    totalPnLAll += p.totalPnL;
  });

  var totalStrategiesEl = document.getElementById('stat-total-strategies');
  var totalTradesEl = document.getElementById('stat-total-trades');
  var bestWrEl = document.getElementById('stat-best-wr');
  var pnlEl = document.getElementById('stat-total-pnl');

  // Görününce 0'dan sayar, değişince kayar (interface/shared/num-write.js)
  var putNum = function (el, text) { if (window.WwNum) window.WwNum.write(el, text); else el.textContent = text; };
  if (totalStrategiesEl) putNum(totalStrategiesEl, strategiesList.length);
  if (totalTradesEl) putNum(totalTradesEl, totalTradeCount);
  if (bestWrEl) putNum(bestWrEl, bestWR + '%');
  if (pnlEl) {
    putNum(pnlEl, formatCurrencySafe(totalPnLAll));
    pnlEl.className = 'stat-value ' + (totalPnLAll >= 0 ? 'pos' : 'neg');
  }

  var cards = strategiesList.map(function(s) {
    var perf = getStrategyPerformance(s.id);
    var sparkId = 'spark-' + s.id;
    var hasData = perf && perf.totalTrades > 0;

    var safeName = sanitizeHTML(s.name);
    var safeColor = sanitizeHTML(s.color || '#8b5cf6');
    var safeDescription = sanitizeHTML(s.description || '');

    var descriptionHtml = '';
    if (safeDescription) {
      descriptionHtml = '<div class="sc-desc">' + (safeDescription.length > 40 ? safeDescription.substring(0,40) + '…' : safeDescription) + '</div>';
    } else {
      descriptionHtml = '<div class="sc-desc" style="opacity:.4" data-i18n="strategies.card.no_description">' + _t('strategies.card.no_description', 'Açıklama Yok') + '</div>';
    }

    var instrumentTagHtml = '';
    if (hasData && perf.bestInstrument) {
      var bi = perf.bestInstrument;
      var displayName = sanitizeHTML(bi.symbol);
      instrumentTagHtml = '<div class="sc-instrument-tag" title="' + _t('strategies.card.best_instrument', 'En iyi enstrüman') + '">' +
        '<span style="display:flex;align-items:center;gap:5px;">' +
          '<svg class="tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>' +
          '<span class="tag-name">' + displayName + '</span>' +
        '</span>' +
        '<span class="tag-pnl ' + (bi.pnl >= 0 ? 'pos' : 'neg') + '">' + formatCurrencySafe(bi.pnl) + '</span>' +
        '</div>';
    }

    var sparkHtml = '';
    if (hasData && perf.pnlSeries.length >= 1) {
      sparkHtml = '<div class="sc-spark clickable" data-id="' + s.id + '" title="' + _t('strategies.card.enlarge_equity', "Equity curve'yi büyüt") + '"><span class="sc-spark-hint">' + _t('strategies.card.enlarge', 'büyüt ⤢') + '</span><div id="' + sparkId + '" style="width:100%;height:100%;"></div></div>';
    } else {
      var safeGradId = 'empty-spark-grad-' + String(s.id).replace(/[^a-zA-Z0-9_-]/g, '');
      sparkHtml = '<div class="sc-spark sc-spark-empty" title="' + _t('strategies.card.no_data', 'Veri Yok') + '">' +
        '<svg class="sc-spark-empty-svg" viewBox="0 0 280 42" preserveAspectRatio="none" aria-hidden="true">' +
          '<defs>' +
            '<linearGradient id="' + safeGradId + '" x1="0" y1="0" x2="0" y2="1">' +
              '<stop offset="0%" stop-color="' + safeColor + '" stop-opacity="0.22"/>' +
              '<stop offset="100%" stop-color="' + safeColor + '" stop-opacity="0"/>' +
            '</linearGradient>' +
          '</defs>' +
          '<line x1="0" y1="14" x2="280" y2="14" stroke="rgba(255,255,255,0.04)" stroke-dasharray="3,3" stroke-width="1"/>' +
          '<line x1="0" y1="28" x2="280" y2="28" stroke="rgba(255,255,255,0.04)" stroke-dasharray="3,3" stroke-width="1"/>' +
          '<path d="M 0,26 C 45,26 70,16 110,21 C 150,26 185,15 225,20 C 250,24 268,18 280,19 L 280,42 L 0,42 Z" fill="url(#' + safeGradId + ')"/>' +
          '<path d="M 0,26 C 45,26 70,16 110,21 C 150,26 185,15 225,20 C 250,24 268,18 280,19" fill="none" stroke="' + safeColor + '" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="4,3" opacity="0.4"/>' +
        '</svg>' +
        '<div class="sc-spark-empty-badge">' +
          '<svg class="sc-spark-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
            '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>' +
          '</svg>' +
          '<span data-i18n="strategies.card.no_data">' + _t('strategies.card.no_data', 'Veri Yok') + '</span>' +
        '</div>' +
      '</div>';
    }

    var wrDotClass = hasData ? (perf.winRate >= 50 ? 'pos' : 'neg') : '';
    var wrDotHtml = hasData
      ? '<span class="sc-wr-dot ' + wrDotClass + '" title="' + _t('strategies.card.win_rate', 'Win Rate') + ': ' + perf.winRate + '%"></span>'
      : '<span style="font-size:13px;color:var(--muted);padding-right:4px;">—</span>';

    var longPill = (perf && perf.longCount > 0)
      ? '<span class="dp dp-long"><svg class="dp-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg> Long ' + perf.longCount + '</span>'
      : '';
    var shortPill = (perf && perf.shortCount > 0)
      ? '<span class="dp dp-short"><svg class="dp-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/></svg> Short ' + perf.shortCount + '</span>'
      : '';

    return '\n      <div class="strategy-card" data-id="' + s.id + '">\n        <div class="sc-top">\n          <div class="sc-header">\n            <div class="sc-name-row">\n              <div class="sc-color-bar" style="background:' + safeColor + '"></div>\n              <div>\n                <div class="sc-name">' + safeName + '</div>\n                ' + descriptionHtml + '\n              </div>\n            </div>\n            ' + wrDotHtml + '\n          </div>\n\n          <div class="sc-stats">\n            <div class="sc-stat">\n              <div class="sc-stat-lbl" data-i18n="strategies.card.trades">' + _t('strategies.card.trades', 'İşlem') + '</div>\n              <div class="sc-stat-val" data-num>' + (perf ? perf.totalTradesWithOpen : 0) + '</div>\n            </div>\n            <div class="sc-stat">\n              <div class="sc-stat-lbl" data-i18n="strategies.card.win_rate">' + _t('strategies.card.win_rate', 'Win Rate') + '</div>\n              <div class="sc-stat-val" data-num>' + (hasData ? perf.winRate + '%' : '—') + '</div>\n            </div>\n            <div class="sc-stat">\n              <div class="sc-stat-lbl" data-i18n="strategies.card.pnl">' + _t('strategies.card.pnl', 'K/Z') + '</div>\n              <div class="sc-stat-val" data-num>' + (hasData ? formatCurrencySafe(perf.totalPnL) : '—') + '</div>\n            </div>\n          </div>\n\n          ' + instrumentTagHtml + '\n          ' + sparkHtml + '\n        </div>\n\n        <div class="sc-footer">\n          <div class="dir-pills">\n            ' + longPill + '\n            ' + shortPill + '\n            ' + (!perf || (perf.longCount === 0 && perf.shortCount === 0) ? '<span style="font-size:11px;color:var(--muted)">—</span>' : '') + '\n          </div>\n          <div class="sc-actions">\n            <button class="sc-btn edit-strategy-btn" data-id="' + s.id + '" aria-label="' + _t('common.edit', 'Düzenle') + '"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>\n            <button class="sc-btn danger delete-strategy-btn" data-id="' + s.id + '" aria-label="' + _t('common.delete', 'Sil') + '"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg></button>\n          </div>\n        </div>\n      </div>';
  });

  cards.push('\n    <div class="strategy-card-add" id="add-card-shortcut">\n      <div class="add-icon">\n        <svg width="18" height="18" viewBox="0 0 14 14" fill="none">\n          <path d="M7 1v12M1 7h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>\n        </svg>\n      </div>\n      <span class="add-label" data-i18n="strategies.add_button">' + _t('strategies.add_button', 'Yeni Strateji Ekle') + '</span>\n    </div>');

  container.innerHTML = '<div class="strategies-grid">' + cards.join('') + '</div>';
  if (window.WwNum) window.WwNum.intro(container);

  // ⭐ Sparkline'ları çiz (SVG, kütüphanesiz)
  for (var sIdx = 0; sIdx < strategiesList.length; sIdx++) {
    var s = strategiesList[sIdx];
    var perf = getStrategyPerformance(s.id);
    var sparkId = 'spark-' + s.id;

    if (perf && perf.totalTrades > 0 && perf.pnlSeries.length >= 1) {
      drawSparkline(sparkId, perf.pnlSeries, s.color);
    }
  }

  var editBtns = document.querySelectorAll('.edit-strategy-btn');
  editBtns.forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      openEditModal(this.dataset.id);
    });
  });

  var deleteBtns = document.querySelectorAll('.delete-strategy-btn');
  deleteBtns.forEach(function(btn) {
    btn.addEventListener('click', async function(e) {
      e.stopPropagation();
      var sid = this.dataset.id;
      var msg = i18n.t('strategies.delete_confirm');
      // Temaya uyan onay penceresi (Layout.astro → window.wwConfirm); yoksa tarayıcının confirm()'ü
      var yes = typeof window.wwConfirm === 'function'
        ? await window.wwConfirm({ message: msg, confirmText: i18n.t('common.delete'), danger: true })
        : confirm(msg);
      if (yes) {
        var ok = await deleteStrategy(sid);
        if (window.wwCache) window.wwCache.invalidate('strategies');
        try { window.dispatchEvent(new CustomEvent('strategy-deleted')); } catch(ev) {}
        if (ok) await loadAllData();
      }
    });
  });

  var strategyCards = document.querySelectorAll('.strategy-card');
  strategyCards.forEach(function(cardEl) {
    cardEl.addEventListener('click', function(e) {
      if (e.target.closest('.sc-btn')) return;
      if (e.target.closest('.sc-spark.clickable')) {
        openEquityModal(this.dataset.id);
        return;
      }
      openDetailModal(this.dataset.id);
    });
  });

  var addShortcut = document.getElementById('add-card-shortcut');
  if (addShortcut) {
    addShortcut.addEventListener('click', function() {
      openAddStrategyModal();
    });
  }

  if (typeof i18n !== 'undefined') i18n.apply();
}

// ============================================================
// RENDER COMPARISON CHARTS - ApexCharts
// ============================================================
function renderComparisonCharts() {
  whenApexReady(function() {
    _renderComparisonChartsActual();
  }, [document.getElementById('winrate-comparison-chart'), document.getElementById('pnl-comparison-chart')]);
}

// Karşılaştırma verisi (son çizimden): kart grafikleri ve büyütülmüş görünüm aynı ayarları kullanır
var comparisonData = null;

function collectComparisonData() {
  var d = { labels: [], fullNames: [], wrData: [], pnlData: [], colors: [] };
  for (var i = 0; i < strategiesList.length; i++) {
    var s = strategiesList[i];
    var perf = getStrategyPerformance(s.id);
    if (perf && perf.totalTrades > 0) {
      d.labels.push(s.name.length > 12 ? s.name.slice(0,10) + '..' : s.name);
      d.fullNames.push(s.name);
      d.wrData.push(perf.winRate);
      d.pnlData.push(perf.totalPnL);
      d.colors.push(s.color || '#8b5cf6');
    }
  }
  return d.wrData.length ? d : null;
}

// kind: 'winrate' | 'pnl'. el: grafiğin kutusu (bar kalınlığı ondan hesaplanır).
// height: kartta '100%', büyütülmüş görünümde kutunun piksel yüksekliği; full: orada tam ad gösterilir.
function buildComparisonOptions(kind, el, height, full) {
  var d = comparisonData;
  var look = getStrategiesChartLook();
  var isWr = kind === 'winrate';
  var data = isWr ? d.wrData : d.pnlData;

  // İpucu: strateji adı (kendi renginde nokta) + değer, ortak siyah kart
  function comparisonTip(metricLabel, value, valueCls, i) {
    return WwChart.tipHtml({
      title: metricLabel,
      value: value,
      valueCls: valueCls,
      rows: [{ label: d.fullNames[i], color: d.colors[i] }]
    });
  }

  var options = strategiesApexOptions({
    series: [{ name: isWr ? 'Win Rate' : 'K/Z', data: data }],
    chart: {
      type: 'bar',
      height: height,
      width: '100%',
      toolbar: { show: false },
      background: 'transparent',
      fontFamily: "'Geist', system-ui, sans-serif",
      animations: { enabled: true, speed: 500 }
    },
    plotOptions: {
      bar: {
        borderRadius: look.radius,
        borderRadiusApplication: 'end',
        columnWidth: strategiesBarWidth(el, data.length),
        distributed: true
      }
    },
    colors: isWr ? d.colors : d.pnlData.map(function(v) { return v >= 0 ? '#22c55e' : '#ef4444'; }),
    dataLabels: { enabled: false },
    grid: {
      borderColor: look.grid,
      strokeDashArray: 0,
      position: 'back',
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } }
    },
    xaxis: {
      categories: full ? d.fullNames : d.labels,
      labels: {
        style: look.axis,
        rotate: 0,
        hideOverlappingLabels: true,
        trim: true
      },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: isWr ? {
      max: 100,
      labels: {
        style: look.axis,
        formatter: function(v) { return v.toFixed(0) + '%'; }
      }
    } : {
      labels: {
        style: look.axis,
        // eksende kısa format (kuruşsuz), ipucunda tam değer
        formatter: function(v) { return formatAxisCurrency(v); }
      }
    },
    tooltip: {
      theme: look.mode,
      y: {
        formatter: isWr ? function(v) { return v.toFixed(1) + '%'; } : function(v) { return formatCurrencySafe(v); }
      },
      style: {
        fontFamily: "'Geist', system-ui, sans-serif",
        fontSize: '11px'
      }
    },
    legend: { show: false }
  });
  if (window.WwChart) {
    options.tooltip.custom = function(o) {
      var v = Number(data[o.dataPointIndex]) || 0;
      return isWr
        ? comparisonTip(_t('strategies.card.win_rate', 'Win Rate'), v.toFixed(1) + '%', '', o.dataPointIndex)
        : comparisonTip(_t('strategies.card.pnl', 'K/Z'), formatCurrencySafe(v), v >= 0 ? 'up' : 'down', o.dataPointIndex);
    };
  }
  return options;
}

function _renderComparisonChartsActual() {
  try {
    if (!strategiesList.length) return;
    comparisonData = collectComparisonData();
    if (!comparisonData) return;

    // ⭐ WİN RATE KARŞILAŞTIRMASI (Bar)
    var winEl = document.getElementById('winrate-comparison-chart');
    if (winEl) {
      if (window.winrateChart) {
        try { window.winrateChart.destroy(); } catch(e) {}
        window.winrateChart = null;
      }
      winEl.innerHTML = '';
      window.winrateChart = new ApexCharts(winEl, buildComparisonOptions('winrate', winEl, '100%', false));
      window.winrateChart.render();
    }

    // ⭐ TOPLAM K/Z KARŞILAŞTIRMASI (Bar)
    var pnlEl = document.getElementById('pnl-comparison-chart');
    if (pnlEl) {
      if (window.pnlChart) {
        try { window.pnlChart.destroy(); } catch(e) {}
        window.pnlChart = null;
      }
      pnlEl.innerHTML = '';
      window.pnlChart = new ApexCharts(pnlEl, buildComparisonOptions('pnl', pnlEl, '100%', false));
      window.pnlChart.render();
    }
  } catch(e) {
    console.error('renderComparisonCharts hatası:', e);
  }
}

// ⭐ BÜYÜTME — karşılaştırma kartına tıklayınca ortak görüntüleyicide (shared/chart-viewer.js) açılır
function openComparisonViewer(kind) {
  if (!window.WwChartViewer || !comparisonData || typeof ApexCharts === 'undefined') return;
  var items = [
    { key: 'winrate', title: _t('strategies.comparison.win_rate', 'Win Rate Karşılaştırması') },
    { key: 'pnl', title: _t('strategies.comparison.pnl', 'Toplam K/Z Karşılaştırması') }
  ];
  window.WwChartViewer.open({
    items: items,
    index: kind === 'pnl' ? 1 : 0,
    render: function(el, item, size) {
      if (!comparisonData) return null;
      var chart = new ApexCharts(el, buildComparisonOptions(item.key, el, size.height, true));
      chart.render();
      return chart;
    }
  });
}

STRAT_PAGE.on(document, 'click', function(e) {
  var card = e.target && e.target.closest && e.target.closest('#comparison-section .comparison-card');
  if (!card) return;
  var kind = card.querySelector('#pnl-comparison-chart') ? 'pnl' : 'winrate';
  openComparisonViewer(kind);
});
STRAT_PAGE.onLeave(function() {
  if (window.WwChartViewer) window.WwChartViewer.close();
});

// ============================================================
// STRATEJİ EKLEME MODALI
// ============================================================
function openAddStrategyModal() {
  var nameEl = document.getElementById('new-strategy-name');
  var descEl = document.getElementById('new-strategy-desc');
  var colorEl = document.getElementById('new-strategy-color');
  var modalEl = document.getElementById('add-strategy-modal');
  if (nameEl) nameEl.value = '';
  if (descEl) descEl.value = '';
  if (colorEl) colorEl.value = '#8b5cf6';
  if (modalEl) modalEl.style.display = 'flex';
}

async function confirmAddStrategy() {
  var nameEl = document.getElementById('new-strategy-name');
  var descEl = document.getElementById('new-strategy-desc');
  var colorEl = document.getElementById('new-strategy-color');

  var name = nameEl ? nameEl.value.trim() : '';
  if (!name) {
    showToast(i18n.t('strategies.error_name_required'), 'error');
    return;
  }

  var desc = descEl ? descEl.value.trim() : '';
  var color = colorEl ? colorEl.value : '#8b5cf6';

  try {
    await addStrategy(name, desc, color);
    if (window.wwCache) window.wwCache.invalidate('strategies');
    document.getElementById('add-strategy-modal').style.display = 'none';
    await loadAllData();

    try {
      window.dispatchEvent(new CustomEvent('strategy-saved'));
    } catch (evErr) {}
    if (typeof window.refreshOnboardingTasks === 'function') {
      window.refreshOnboardingTasks();
    }

    var urlParams = new URLSearchParams(window.location.search);
    var isFromOnboarding = urlParams.get('action') === 'new' || sessionStorage.getItem('wj_from_onboarding') === 'true';
    if (isFromOnboarding) {
      sessionStorage.removeItem('wj_from_onboarding');
      sessionStorage.setItem('wj_strategy_just_completed', 'true');
      var successMsg = (typeof i18n !== 'undefined' && typeof i18n.t === 'function')
        ? i18n.t('onboarding.task_strategy_toast')
        : 'Strateji başarıyla eklendi! Görev tamamlandı.';
      showToast(successMsg, 'success');
      setTimeout(function() {
        window.location.href = '/dashboard';
      }, 1200);
    } else {
      showToast(i18n.t('strategies.added'));
    }
  } catch (e) {
    showToast(i18n.t('strategies.error_add') + e.message, 'error');
  }
}

function closeAddStrategyModal() {
  document.getElementById('add-strategy-modal').style.display = 'none';
}

// ============================================================
// DÜZENLEME MODALI
// ============================================================
function openEditModal(strategyId) {
  try {
    var s = strategiesList.find(function(x) { return x.id === strategyId; });
    if (!s) return;
    var idEl = document.getElementById('edit-strategy-id');
    var nameEl = document.getElementById('edit-strategy-name');
    var descEl = document.getElementById('edit-strategy-desc');
    var colorEl = document.getElementById('edit-strategy-color');
    var modalEl = document.getElementById('edit-strategy-modal');

    if (idEl) idEl.value = s.id;
    if (nameEl) nameEl.value = sanitizeHTML(s.name);
    if (descEl) descEl.value = sanitizeHTML(s.description || '');
    if (colorEl) colorEl.value = sanitizeHTML(s.color || '#8b5cf6');
    if (modalEl) modalEl.style.display = 'flex';
  } catch(e) {}
}

async function confirmEditStrategy() {
  var idEl = document.getElementById('edit-strategy-id');
  var nameEl = document.getElementById('edit-strategy-name');
  var descEl = document.getElementById('edit-strategy-desc');
  var colorEl = document.getElementById('edit-strategy-color');

  var id = idEl ? idEl.value : '';
  var name = nameEl ? nameEl.value.trim() : '';
  if (!name) {
    showToast(i18n.t('strategies.error_name_required'), 'error');
    return;
  }
  var desc = descEl ? descEl.value.trim() : '';
  var color = colorEl ? colorEl.value : '#8b5cf6';

  try {
    await updateStrategy(id, { name: name, description: desc, color: color });
    if (window.wwCache) window.wwCache.invalidate('strategies');
    try { window.dispatchEvent(new CustomEvent('strategy-saved')); } catch(ev) {}
    document.getElementById('edit-strategy-modal').style.display = 'none';
    await loadAllData();
    showToast(i18n.t('strategies.updated'));
  } catch (e) {
    showToast(i18n.t('strategies.error_update') + e.message, 'error');
  }
}

function closeEditStrategyModal() {
  document.getElementById('edit-strategy-modal').style.display = 'none';
}

// ============================================================
// DETAY MODALI
// ============================================================
function openDetailModal(strategyId) {
  try {
    var s = strategiesList.find(function(x) { return x.id === strategyId; });
    if (!s) return;
    currentDetailStrategyId = strategyId;
    var perf = getStrategyPerformance(strategyId);

    var nameEl = document.getElementById('detail-strategy-name');
    var dotEl = document.getElementById('detail-color-dot');
    if (nameEl) nameEl.textContent = sanitizeHTML(s.name);
    if (dotEl) dotEl.style.background = sanitizeHTML(s.color || '#8b5cf6');

    var body = document.getElementById('detail-modal-body');
    if (!body) return;

    if (perf.totalTrades === 0) {
      body.innerHTML = '<div class="detail-empty-note">' + i18n.t('strategies.detail.no_closed_trades') + '</div>';
      var modalEl = document.getElementById('strategy-detail-modal');
      if (modalEl) modalEl.style.display = 'flex';
      return;
    }

    var pfDisplay = (perf.profitFactor === null) ? '∞' : perf.profitFactor;
    var payoffDisplay = window.WwMetrics.formatProfitFactor(perf.payoff);
    var zeroMoney = formatCurrencySafe(0).replace(/^\+/, '');
    var ddDisplay = perf.maxDrawdown > 0 ? formatCurrencySafe(-perf.maxDrawdown) : zeroMoney;
    var avgWinDisplay = perf.wins ? formatCurrencySafe(perf.avgWin) : '—';
    var avgLossDisplay = perf.losses ? formatCurrencySafe(-perf.avgLoss) : '—';

    var metricsHtml = '\n      <div class="detail-metrics-grid">\n        <div class="detail-metric-box"><div class="detail-metric-lbl" data-i18n="strategies.detail.profit_factor">Profit Factor</div><div class="detail-metric-val ' + (perf.profitFactor !== null && perf.profitFactor >= 1 ? 'pos' : (perf.profitFactor !== null ? 'neg' : 'pos')) + '">' + pfDisplay + '</div></div>\n        <div class="detail-metric-box"><div class="detail-metric-lbl" data-i18n="analytics_dash.kpi.payoff">' + _t('analytics_dash.kpi.payoff', 'Kazanç/Kayıp Oranı') + '</div><div class="detail-metric-val">' + payoffDisplay + '</div></div>\n        <div class="detail-metric-box"><div class="detail-metric-lbl" data-i18n="strategies.detail.max_drawdown">Maks. Drawdown</div><div class="detail-metric-val' + (perf.maxDrawdown > 0 ? ' neg' : '') + '">' + ddDisplay + '</div></div>\n        <div class="detail-metric-box"><div class="detail-metric-lbl" data-i18n="strategies.detail.win_rate">Win Rate</div><div class="detail-metric-val ' + (perf.winRate >= 50 ? 'pos' : 'neg') + '">' + perf.winRate + '%</div></div>\n        <div class="detail-metric-box"><div class="detail-metric-lbl" data-i18n="strategies.detail.max_win_streak">Maks. Kazanma Serisi</div><div class="detail-metric-val pos">' + perf.maxWinStreak + '</div></div>\n        <div class="detail-metric-box"><div class="detail-metric-lbl" data-i18n="strategies.detail.max_loss_streak">Maks. Kaybetme Serisi</div><div class="detail-metric-val neg">' + perf.maxLossStreak + '</div></div>\n        <div class="detail-metric-box"><div class="detail-metric-lbl" data-i18n="strategies.detail.avg_win">Ort. Kazanç</div><div class="detail-metric-val' + (perf.wins ? ' pos' : '') + '">' + avgWinDisplay + '</div></div>\n        <div class="detail-metric-box"><div class="detail-metric-lbl" data-i18n="strategies.detail.avg_loss">Ort. Kayıp</div><div class="detail-metric-val' + (perf.losses ? ' neg' : '') + '">' + avgLossDisplay + '</div></div>\n      </div>';

    var instrumentRows = perf.instrumentBreakdown.map(function(ib) {
      var displayName = sanitizeHTML(ib.symbol);
      return '<tr><td>' + displayName + '</td><td>' + ib.trades + '</td><td>' + ib.winRate + '%</td><td class="' + (ib.pnl >= 0 ? 'pos' : 'neg') + '">' + formatCurrencySafe(ib.pnl) + '</td></tr>';
    }).join('');

    var instrumentHtml = '\n      <div class="detail-section-title" data-i18n="strategies.detail.instrument_breakdown">Enstrüman Kırılımı</div>\n      <div class="detail-table-wrap" style="max-height:160px;">\n        <table class="detail-table">\n          <thead><tr><th data-i18n="strategies.detail.symbol">Sembol</th><th data-i18n="strategies.detail.trades">İşlem</th><th data-i18n="strategies.detail.win_rate">Win Rate</th><th data-i18n="strategies.detail.pnl">K/Z</th></tr></thead>\n          <tbody>' + (instrumentRows || '<tr><td colspan="4" style="text-align:center;color:var(--muted);">' + i18n.t('strategies.detail.no_data') + '</td></tr>') + '</tbody>\n        </table>\n      </div>';

    var tradeRows = perf.tradesDetail.slice().reverse().map(function(t) {
      return '<tr>' +
        '<td>' + fmtDate(t.trade_date) + '</td>' +
        '<td>' + sanitizeHTML(t.symbol) + '</td>' +
        '<td>' + sanitizeHTML(t.instrument) + '</td>' +
        '<td>' + sanitizeHTML(t.direction) + '</td>' +
        '<td>' + (t.entry_price != null ? t.entry_price : '—') + '</td>' +
        '<td>' + (t.exit_price != null ? t.exit_price : '—') + '</td>' +
        '<td>' + (t.lot != null ? t.lot : '—') + '</td>' +
        '<td class="' + (t.pnl >= 0 ? 'pos' : 'neg') + '">' + formatCurrencySafe(t.pnl) + '</td>' +
        '</tr>';
    }).join('');

    var tradesHtml = '\n      <div class="detail-section-title" data-i18n="strategies.detail.trade_list">İşlem Listesi (' + perf.tradesDetail.length + ')</div>\n      <div class="detail-table-wrap">\n        <table class="detail-table">\n          <thead><tr><th data-i18n="strategies.detail.date">Tarih</th><th data-i18n="strategies.detail.symbol">Sembol</th><th data-i18n="strategies.detail.instrument">Enstrüman</th><th data-i18n="strategies.detail.direction">Yön</th><th data-i18n="strategies.detail.entry">Giriş</th><th data-i18n="strategies.detail.exit">Çıkış</th><th data-i18n="strategies.detail.lot">Lot</th><th data-i18n="strategies.detail.pnl">K/Z</th></tr></thead>\n          <tbody>' + (tradeRows || '<tr><td colspan="8" style="text-align:center;color:var(--muted);">' + i18n.t('strategies.detail.no_trades_in_list') + '</td></tr>') + '</tbody>\n        </table>\n      </div>';

    body.innerHTML = metricsHtml + instrumentHtml + tradesHtml;

    var modalEl2 = document.getElementById('strategy-detail-modal');
    if (modalEl2) modalEl2.style.display = 'flex';

    if (typeof i18n !== 'undefined') i18n.apply();
  } catch(e) {}
}

// ============================================================
// EQUITY MODAL - ApexCharts
// ============================================================
function openEquityModal(strategyId) {
  try {
    var s = strategiesList.find(function(x) { return x.id === strategyId; });
    if (!s) return;
    var perf = getStrategyPerformance(s.id);
    if (!perf.pnlSeries.length) return;

    var nameEl = document.getElementById('equity-strategy-name');
    var dotEl = document.getElementById('equity-color-dot');
    if (nameEl) nameEl.textContent = sanitizeHTML(s.name) + ' — Equity Curve';
    if (dotEl) dotEl.style.background = sanitizeHTML(s.color || '#8b5cf6');

    var modalEl = document.getElementById('equity-curve-modal');
    if (modalEl) modalEl.style.display = 'flex';

    whenApexReady(function() {
      var equityEl = document.getElementById('equity-curve-canvas');
      if (!equityEl) return;

      if (equityChartInstance) {
        try { equityChartInstance.destroy(); } catch(e) {}
        equityChartInstance = null;
      }
      equityEl.innerHTML = '';

    var look = getStrategiesChartLook();
    var labels = perf.tradesDetail.map(function(t, i) { return fmtDate(t.trade_date); });
    // Eksende kısa tarih (gün.ay); tam tarih (yıl dahil) ipucunda. Tam tarih eksene sığmıyor, telefonda "0…" diye kesiliyordu.
    var shortLabels = perf.tradesDetail.map(function(t) {
      try { return window.WwTime.formatDate(t.trade_date, undefined, { day: '2-digit', month: '2-digit', year: undefined }) || ''; } catch(e) { return ''; }
    });
    var isNeg = perf.pnlSeries[perf.pnlSeries.length - 1] < 0;
    var lineColor = isNeg ? '#ef4444' : (s.color || '#8b5cf6');

    var equityOptions = strategiesApexOptions({
      series: [{ name: 'Kümülatif K/Z', data: perf.pnlSeries }],
      chart: {
        type: 'area',
        height: '100%',
        width: '100%',
        toolbar: { show: false },
        background: 'transparent',
        fontFamily: "'Geist', system-ui, sans-serif",
        animations: { enabled: true, speed: 500 },
        zoom: { enabled: false }
      },
      stroke: {
        curve: 'smooth',
        width: 2,
        colors: [lineColor]
      },
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.35,
          opacityTo: 0.02,
          stops: [0, 100]
        }
      },
      colors: [lineColor],
      dataLabels: { enabled: false },
      markers: {
        size: 3,
        colors: [lineColor],
        strokeColors: lineColor,
        strokeWidth: 0,
        hover: { size: 6 }
      },
      grid: {
        borderColor: look.grid,
        strokeDashArray: 0,
        position: 'back',
        xaxis: { lines: { show: false } },
        yaxis: { lines: { show: true } }
      },
      xaxis: {
        categories: shortLabels,
        // Etiket sayısı genişliğe göre (her etikete ~64 px): telefonda 4 civarı, masaüstünde 8. Kırpma kapalı,
        // tam "gün.ay" görünür; eskiden sabit 8 etiket + kırpma telefonda "0…" yazıyordu.
        tickAmount: Math.max(2, Math.min(8, Math.floor(((equityEl.clientWidth || 600) - 70) / 64), shortLabels.length - 1)),
        labels: {
          style: look.axis,
          rotate: 0,
          hideOverlappingLabels: true,
          trim: false
        },
        axisBorder: { show: false },
        axisTicks: { show: false }
      },
      yaxis: {
        labels: {
          style: look.axis,
          // eksende kısa format (kuruşsuz), ipucunda tam değer
          formatter: function(v) { return formatAxisCurrency(v); }
        }
      },
      tooltip: {
        theme: look.mode,
        x: {
          formatter: function(v, o) { return (o && labels[o.dataPointIndex]) || v; }
        },
        y: {
          formatter: function(v) { return formatCurrencySafe(v); }
        },
        style: {
          fontFamily: "'Geist', system-ui, sans-serif",
          fontSize: '11px'
        }
      },
      legend: { show: false }
    });
    if (window.WwChart) {
      // İpucu: tarih + kümülatif K/Z, ortak siyah kart (pano kümülatif grafiğiyle aynı)
      equityOptions.tooltip.custom = function(o) {
        var v = Number(perf.pnlSeries[o.dataPointIndex]) || 0;
        return WwChart.tipHtml({
          title: labels[o.dataPointIndex] || '',
          value: formatCurrencySafe(v),
          valueCls: v >= 0 ? 'up' : 'down'
        });
      };
    }

    equityChartInstance = new ApexCharts(equityEl, equityOptions);
    equityChartInstance.render();
    });
  } catch(e) {
    console.error('openEquityModal hatası:', e);
  }
}

// ============================================================
// DETAY VE EQUITY MODAL KAPATMA
// ============================================================
function setupDetailAndEquityModals() {
  var detailModal = document.getElementById('strategy-detail-modal');
  var equityModal = document.getElementById('equity-curve-modal');

  ['close-detail-modal', 'close-detail-modal-btn'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', function() { if (detailModal) detailModal.style.display = 'none'; });
  });
  ['close-equity-modal', 'close-equity-modal-btn'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', function() {
      if (equityModal) equityModal.style.display = 'none';
      // ⭐ Equity modalı kapanınca chart'ı temizle
      if (equityChartInstance) {
        try { equityChartInstance.destroy(); } catch(e) {}
        equityChartInstance = null;
      }
    });
  });
  if (detailModal) {
    detailModal.addEventListener('click', function(e) { if (e.target === detailModal) detailModal.style.display = 'none'; });
  }
  if (equityModal) {
    equityModal.addEventListener('click', function(e) {
      if (e.target === equityModal) {
        equityModal.style.display = 'none';
        if (equityChartInstance) {
          try { equityChartInstance.destroy(); } catch(e) {}
          equityChartInstance = null;
        }
      }
    });
  }

  var detailCsvBtn = document.getElementById('detail-export-csv');
  if (detailCsvBtn) {
    detailCsvBtn.addEventListener('click', function() {
      if (currentDetailStrategyId) exportStrategyCSV(currentDetailStrategyId);
    });
  }
  var detailPdfBtn = document.getElementById('detail-export-pdf');
  if (detailPdfBtn) {
    detailPdfBtn.addEventListener('click', function() {
      if (currentDetailStrategyId) exportStrategyPDF(currentDetailStrategyId);
    });
  }
}

// ============================================================
// CSV / PDF EXPORT
// ============================================================
function downloadBlob(content, filename, mimeType) {
  try {
    var blob = new Blob([content], { type: mimeType });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function() { URL.revokeObjectURL(url); }, 200);
  } catch(e) {}
}

function csvEscape(val) {
  var s = (val === null || val === undefined) ? '' : String(val);
  return '"' + s.replace(/"/g, '""') + '"';
}

function getCurrentLanguage() {
  try {
    if (typeof i18n !== 'undefined' && i18n.getCurrentLanguage) {
      return i18n.getCurrentLanguage();
    }
  } catch(e) {}
  return 'en';
}

function exportStrategyCSV(strategyId) {
  try {
    var s = strategiesList.find(function(x) { return x.id === strategyId; });
    var perf = getStrategyPerformance(strategyId);
    var rows = [[
      i18n.t('strategies.detail.date'), i18n.t('strategies.detail.symbol'),
      i18n.t('strategies.detail.instrument'), i18n.t('strategies.detail.direction'),
      i18n.t('strategies.detail.entry'), i18n.t('strategies.detail.exit'),
      i18n.t('strategies.detail.lot'), i18n.t('strategies.detail.pnl')
    ]];
    perf.tradesDetail.forEach(function(t) {
      rows.push([fmtDate(t.trade_date), sanitizeHTML(t.symbol), sanitizeHTML(t.instrument), sanitizeHTML(t.direction), t.entry_price, t.exit_price, t.lot, t.pnl.toFixed(2)]);
    });
    rows.push([]);
    var pfDisplay = (perf.profitFactor === null) ? '∞' : perf.profitFactor;
    rows.push([i18n.t('strategies.detail.trade_list')]);
    rows.push([i18n.t('strategies.detail.trades'), perf.totalTradesWithOpen]);
    rows.push([i18n.t('strategies.detail.win_rate'), perf.winRate + '%']);
    rows.push([i18n.t('strategies.detail.pnl'), perf.totalPnL.toFixed(2)]);
    rows.push([i18n.t('strategies.detail.profit_factor'), pfDisplay]);
    rows.push([i18n.t('strategies.detail.max_drawdown'), (perf.maxDrawdown > 0 ? -perf.maxDrawdown : 0).toFixed(2)]);

    var csvContent = rows.map(function(r) { return r.map(csvEscape).join(','); }).join('\r\n');
    downloadBlob('\uFEFF' + csvContent, (s ? sanitizeHTML(s.name) : 'strateji') + '_islemler.csv', 'text/csv;charset=utf-8;');
    showToast(i18n.t('toast.csv_exported'));
  } catch(e) { showToast(i18n.t('toast.csv_export_error'), 'error'); }
}

function exportAllStrategiesCSV() {
  try {
    var rows = [[
      i18n.t('trades.th_strategy'), i18n.t('strategies.summary.total_trades'),
      i18n.t('strategies.detail.win_rate'), i18n.t('strategies.summary.total_pnl'),
      i18n.t('strategies.detail.profit_factor'), i18n.t('analytics_dash.kpi.payoff'),
      i18n.t('strategies.detail.max_drawdown'), i18n.t('strategies.detail.instrument_breakdown')
    ]];
    strategiesList.forEach(function(s) {
      var perf = getStrategyPerformance(s.id);
      var bestInst = perf.bestInstrument ? perf.bestInstrument.symbol : '—';
      rows.push([
        sanitizeHTML(s.name),
        perf.totalTradesWithOpen,
        perf.winRate + '%',
        perf.totalPnL.toFixed(2),
        perf.profitFactor === null ? '∞' : perf.profitFactor,
        perf.payoff === null ? '∞' : perf.payoff,
        (perf.maxDrawdown > 0 ? -perf.maxDrawdown : 0).toFixed(2),
        sanitizeHTML(bestInst)
      ]);
    });
    var csvContent = rows.map(function(r) { return r.map(csvEscape).join(','); }).join('\r\n');
    downloadBlob('\uFEFF' + csvContent, 'strateji_ozeti.csv', 'text/csv;charset=utf-8;');
    showToast(i18n.t('toast.csv_exported'));
  } catch(e) { showToast(i18n.t('toast.csv_export_error'), 'error'); }
}

// PDF: Türkçe karakterler için DM Sans gömülür (/fonts/pdf, dashboard.js ve pdf-report.js ile aynı yöntem);
// yüklenemezse Helvetica'ya düşülür ve ş/ğ/ı/İ sadeleştirilir.
var pdfFontCache = null;   // [regular, bold] base64; false = yüklenemedi

async function loadPdfFonts() {
  if (pdfFontCache !== null) return pdfFontCache;
  try {
    var bufs = await Promise.all(['Regular', 'Bold'].map(function (w) {
      return fetch('/fonts/pdf/DMSans-' + w + '.ttf?v=__WW_BUILD_ID__').then(function (r) { if (!r.ok) throw new Error('font'); return r.arrayBuffer(); });
    }));
    pdfFontCache = bufs.map(function (buf) {
      var bytes = new Uint8Array(buf), bin = '';
      for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      return btoa(bin);
    });
  } catch (e) {
    pdfFontCache = false;
  }
  return pdfFontCache;
}

function usePdfFonts(doc, fonts) {
  if (!fonts) return 'helvetica';
  doc.addFileToVFS('DMSans-Regular.ttf', fonts[0]); doc.addFont('DMSans-Regular.ttf', 'DMSans', 'normal');
  doc.addFileToVFS('DMSans-Bold.ttf', fonts[1]); doc.addFont('DMSans-Bold.ttf', 'DMSans', 'bold');
  return 'DMSans';
}

// DM Sans'ta ₺ yok; Helvetica'da ş/ğ/ı/İ yok
function pdfText(fonts) {
  var plain = { 'ş': 's', 'Ş': 'S', 'ğ': 'g', 'Ğ': 'G', 'ı': 'i', 'İ': 'I' };
  return function (str) {
    str = String(str === null || str === undefined ? '' : str).replace(/₺/g, 'TL ').replace(/−/g, '-');
    return fonts ? str : str.replace(/[şŞğĞıİ]/g, function (ch) { return plain[ch]; });
  };
}

// Dashboard PDF'iyle aynı görünüm (dashboard.js generatePDF): siyah sayfa, mor üst şerit, kart renginde başlık satırı,
// zebra satırlar, K/Z yeşil / kırmızı, her sayfada alt bilgi. Tablo autoTable ile çizilir; yeni sayfalar willDrawPage'de boyanır.
var PDF_COLORS = { bg: [0, 0, 0], card: [10, 10, 12], row: [8, 8, 10], line: [34, 34, 40], text: [232, 232, 240], muted: [138, 138, 154],
  accent: [139, 92, 246], up: [34, 197, 94], down: [239, 68, 68] };

function strategyPdfLayout(doc, FONT, T) {
  var C = PDF_COLORS, W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 14;
  var lang = i18n.getCurrentLanguage();
  function fill(c) { doc.setFillColor(c[0], c[1], c[2]); }
  function color(c) { doc.setTextColor(c[0], c[1], c[2]); }
  function font(style, size) { doc.setFont(FONT, style); doc.setFontSize(size); }
  function paintPage() { fill(C.bg); doc.rect(0, 0, W, H, 'F'); fill(C.accent); doc.rect(0, 0, W, 2.5, 'F'); }
  function day(key) { return key ? window.WwTime.formatDate(key, lang, { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'; }
  var title = '';
  return {
    day: day,
    // başlık: sol üstte marka ve rapor adı, sağda oluşturulma tarihi; tablonun başlayacağı y döner
    header: function (reportTitle) {
      title = reportTitle;
      paintPage();
      font('bold', 14); color(C.text); doc.text('WAWE JOURNAL', M, 15);
      font('normal', 9); color(C.muted); doc.text(T(reportTitle), M, 21);
      font('normal', 7.5);
      doc.text(T(i18n.t('analytics_dash.report.generated') + ': ' + day(window.WwTime.todayKey())), W - M, 15, { align: 'right' });
      return 30;
    },
    // pnl: gövde satırı başına K/Z değeri (renk için), right: sağa yaslı sütunlar
    table: function (startY, head, body, opts) {
      var columnStyles = {};
      (opts.right || []).forEach(function (i) { columnStyles[i] = { halign: 'right' }; });
      doc.autoTable({
        startY: startY,
        head: [head.map(T)],
        body: body.map(function (r) { return r.map(T); }),
        theme: 'plain',
        margin: { left: M, right: M, top: 15, bottom: 16 },
        styles: { font: FONT, fontSize: 7.5, textColor: C.text, cellPadding: { top: 1.8, right: 2.5, bottom: 1.8, left: 2.5 } },
        headStyles: { fillColor: C.card, textColor: C.muted, fontStyle: 'bold', fontSize: 6.8 },
        alternateRowStyles: { fillColor: C.row },
        columnStyles: columnStyles,
        willDrawPage: function (data) {                 // yeni sayfa: zemin boyanır, üstte küçük başlık
          if (data.pageNumber === 1) return;
          paintPage();
          font('bold', 7); color(C.muted); doc.text(T('WAWE JOURNAL  ·  ' + title), M, 11);
        },
        didParseCell: function (data) {
          if (data.section === 'head' && columnStyles[data.column.index]) data.cell.styles.halign = 'right';   // columnStyles yalnızca gövdeye uygulanır
          if (data.section !== 'body' || data.column.index !== opts.pnlCol) return;
          var v = opts.pnl[data.row.index];
          data.cell.styles.textColor = v > 0 ? C.up : (v < 0 ? C.down : C.text);
          data.cell.styles.fontStyle = 'bold';
        }
      });
    },
    footer: function () {
      var pages = doc.internal.getNumberOfPages();
      for (var p = 1; p <= pages; p++) {
        doc.setPage(p);
        doc.setDrawColor(C.line[0], C.line[1], C.line[2]); doc.setLineWidth(0.2); doc.line(M, H - 11, W - M, H - 11);
        font('bold', 7); color(C.accent); doc.text('Wawe Journal', M, H - 6);
        var brandW = doc.getTextWidth('Wawe Journal');
        font('normal', 6.8); color(C.muted); doc.text('wawejournal.com', M + brandW + 3, H - 6);
        doc.text(T(i18n.t('analytics_dash.report.page').replace('{x}', p).replace('{y}', pages)), W - M, H - 6, { align: 'right' });
      }
    }
  };
}

async function exportStrategyPDF(strategyId) {
  try {
    if (typeof window.jspdf === 'undefined' && typeof jsPDF === 'undefined') {
      if (typeof window.loadJsPDF === 'function') {
        await window.loadJsPDF(true);
      }
    }
    var PDFConstructor = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (typeof jsPDF !== 'undefined' ? jsPDF : null);
    if (!PDFConstructor) {
      showToast(i18n.t('toast.pdf_export_error') || 'PDF library error', 'error');
      return;
    }
    var s = strategiesList.find(function(x) { return x.id === strategyId; });
    var doc = new PDFConstructor({ unit: 'mm', format: 'a4' });
    var fonts = await loadPdfFonts();
    var FONT = usePdfFonts(doc, fonts), T = pdfText(fonts);
    var pdf = strategyPdfLayout(doc, FONT, T);
    var y = pdf.header(i18n.t('strategies.title') + ': ' + sanitizeHTML(s.name));

    var trades = allTradesForStats.filter(function(t) { return t.strategy_id === strategyId && window.WwMetrics.isClosed(t); }).slice(0, 30);
    var pnls = trades.map(getTradePnL);
    var tableData = trades.map(function(t, i) {
      return [
        pdf.day(window.WwMetrics.dateKey(t)),
        t.symbol || '-',
        (t.direction || '-').toUpperCase(),
        t.entry_price || '-',
        t.exit_price || '-',
        formatCurrency(pnls[i]),
        t.rr_ratio ? t.rr_ratio + 'R' : '-'
      ];
    });

    pdf.table(y, [
      i18n.t('trades.table.date'),
      i18n.t('trades.table.symbol'),
      i18n.t('trades.table.direction'),
      i18n.t('trades.table.entry'),
      i18n.t('trades.table.exit'),
      i18n.t('trades.table.pnl'),
      'R:R'
    ], tableData, { right: [3, 4, 5, 6], pnlCol: 5, pnl: pnls });
    pdf.footer();
    doc.save((s ? sanitizeHTML(s.name) : 'strateji') + '_rapor.pdf');
    showToast(i18n.t('toast.pdf_exported'));
  } catch(e) { showToast(i18n.t('toast.pdf_export_error'), 'error'); }
}

async function exportAllStrategiesPDF() {
  try {
    if (typeof window.jspdf === 'undefined' && typeof jsPDF === 'undefined') {
      if (typeof window.loadJsPDF === 'function') {
        await window.loadJsPDF(true);
      }
    }
    var PDFConstructor = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (typeof jsPDF !== 'undefined' ? jsPDF : null);
    if (!PDFConstructor) {
      showToast(i18n.t('toast.pdf_export_error') || 'PDF library error', 'error');
      return;
    }
    var doc = new PDFConstructor({ unit: 'mm', format: 'a4' });
    var fonts = await loadPdfFonts();
    var FONT = usePdfFonts(doc, fonts), T = pdfText(fonts);
    var pdf = strategyPdfLayout(doc, FONT, T);
    var y = pdf.header(i18n.t('strategies.title'));

    var perfs = strategiesList.map(function(s) { return getStrategyPerformance(s.id); });
    var tableData = strategiesList.map(function(s, i) {
      var perf = perfs[i];
      return [
        sanitizeHTML(s.name),
        perf.totalTradesWithOpen,
        perf.winRate + '%',
        formatCurrencySafe(perf.totalPnL),
        perf.profitFactor === null ? '∞' : perf.profitFactor
      ];
    });

    pdf.table(y, [
      i18n.t('trades.th_strategy'), i18n.t('strategies.detail.trades'),
      i18n.t('strategies.detail.win_rate'), i18n.t('strategies.detail.pnl'),
      i18n.t('strategies.detail.profit_factor')
    ], tableData, { right: [1, 2, 3, 4], pnlCol: 3, pnl: perfs.map(function(p) { return p.totalPnL; }) });
    pdf.footer();
    doc.save('tum_stratejiler_ozet.pdf');
    showToast(i18n.t('toast.pdf_exported'));
  } catch(e) { showToast(i18n.t('toast.pdf_export_error'), 'error'); }
}

function setupExportButtons() {
  var csvBtn = document.getElementById('export-all-csv');
  if (csvBtn) csvBtn.addEventListener('click', exportAllStrategiesCSV);
  var pdfBtn = document.getElementById('export-all-pdf');
  if (pdfBtn) pdfBtn.addEventListener('click', exportAllStrategiesPDF);
}

// ============================================================
// LOAD ALL DATA
// ============================================================
function applyTradesByStrategy() {
  tradesByStrategy = {};
  allTradesForStats.forEach(function(t) {
    var sid = t.strategy_id || 'unassigned';
    if (!tradesByStrategy[sid]) tradesByStrategy[sid] = [];
    tradesByStrategy[sid].push(t);
  });
  strategyDataCache = {};
  strategyDataCacheTime = 0;
}

async function loadAllData() {
  try {
    var jid = (window.journal && typeof window.journal.getActiveJournalId === 'function')
      ? window.journal.getActiveJournalId()
      : (localStorage.getItem('ww_active_journal_id') || localStorage.getItem('activeJournalId'));

    if (!jid && window.journal && typeof window.journal.ensureActiveJournal === 'function' && currentUser) {
      try {
        jid = await window.journal.ensureActiveJournal(currentUser.id);
      } catch(e) {}
    }

    if (!jid) {
      if (typeof wwLog !== 'undefined') wwLog.warn('Aktif journal yok, veri yüklenmiyor');
      hideStrategySkeleton();
      return;
    }

    // ⚡ Strateji listesi defter kapsamına bağlı değil: kapsam çözülürken (önbellekte yoksa bir ağ turu) beklemeden
    // hemen istenir; eskiden kapsam → stratejiler+işlemler sıralıydı ve ilk boyamaya bir tur ekliyordu (mobil LCP).
    var fetchStrategiesPromise = sb
      .from('strategies')
      .select('id, name, description, color, user_id, is_active, created_at')
      .eq('user_id', currentUser.id)
      .eq('journal_id', jid)
      .order('name');

    // ⚡ SWR Önbellek Kontrolü: Stratejiler ve işlemler önbellekte varsa 0ms'de render et!
    var cachedStrategies = (window.wwCache && window.wwCache.get) ? window.wwCache.get('strategies', currentUser.id, jid) : null;
    // Kapsam: defterin trade_scope ayarı (varsayılan 'live': backtest işlemleri strateji istatistiklerine girmez; WwTrades)
    var tScope = await window.WwTrades.resolveJournalScope(jid);
    var STRAT_TRADE_COLS = ['id', 'symbol', 'direction', 'instrument', 'lot', 'entry_price', 'exit_price', 'trade_date', 'pnl', 'strategy_id', 'multiplier', 'platform_source'];
    var cachedTrades = null;
    if (window.wwCache && window.wwCache.get) {
      cachedTrades = tScope === 'live'
        ? (window.wwCache.get('trades_strategies', currentUser.id, jid, STRAT_TRADE_COLS) || window.wwCache.get('trades', currentUser.id, jid, STRAT_TRADE_COLS))
        // kapsamlı listeler çapraz beslenmez: yalnızca kendi '@kapsam' anahtarı (cache.js sözleşmesi)
        : window.wwCache.get(window.WwTrades.cacheKey('trades_strategies', tScope), currentUser.id, jid, STRAT_TRADE_COLS);
    }
    if (cachedTrades) cachedTrades = window.WwTrades.filterScope(cachedTrades, tScope);

    var renderedFromCache = false;
    if (cachedStrategies && Array.isArray(cachedStrategies)) {
      strategiesList = cachedStrategies;
      allTradesForStats = cachedTrades || [];
      applyTradesByStrategy();
      renderStrategiesGrid();
      renderComparisonCharts();
      hideStrategySkeleton();
      renderedFromCache = true;
    }

    // ⚡ Paralel Veri Çekimi: Strategies (yukarıda başladı) ve Trades eşzamanlı
    var fetchTradesPromise = (renderedFromCache && cachedTrades && cachedTrades.length > 0)
      ? Promise.resolve({ data: cachedTrades })
      : (async function() {
          // Sayfalama WwTrades.fetchAll içinde; hata olursa o ana kadarki satırlar döner (eski 'break' davranışı)
          var res = await window.WwTrades.fetchAll({
            userId: currentUser.id,
            journalId: jid,
            columns: STRAT_TRADE_COLS.join(','),
            scope: tScope,
            ascending: false
          });
          if (res.error) {
            console.error('Strateji işlemleri yüklenirken hata:', res.error);
            if (typeof showToast === 'function' && !renderedFromCache) {
              showToast('Strateji verileri yüklenemedi: ' + res.error.message, 'error');
            }
          }
          return { data: res.data };
        })();

    var [stratRes, tradesRes] = await Promise.all([fetchStrategiesPromise, fetchTradesPromise]);

    var freshStrategies = (stratRes && stratRes.data) ? stratRes.data : strategiesList;
    var freshTrades = (tradesRes && tradesRes.data) ? tradesRes.data : allTradesForStats;

    // Önbellekten render edilmişse ve veriler BİREBİR AYNIYSA gereksiz 2. render'ı engelle!
    var dataChanged = !renderedFromCache;
    if (renderedFromCache) {
      if (freshStrategies.length !== strategiesList.length || freshTrades.length !== allTradesForStats.length) {
        dataChanged = true;
      } else {
        for (var si = 0; si < freshStrategies.length; si++) {
          var fs = freshStrategies[si], cs = strategiesList[si];
          if (!cs || fs.id !== cs.id || fs.name !== cs.name || fs.color !== cs.color || fs.description !== cs.description) {
            dataChanged = true;
            break;
          }
        }
        if (!dataChanged) {
          var checkCount = Math.min(freshTrades.length, 50);
          for (var ti = 0; ti < checkCount; ti++) {
            var ft = freshTrades[ti], ct = allTradesForStats[ti];
            if (!ct || ft.id !== ct.id || ft.exit_price !== ct.exit_price || ft.pnl !== ct.pnl || ft.strategy_id !== ct.strategy_id) {
              dataChanged = true;
              break;
            }
          }
        }
      }
    }

    if (stratRes && stratRes.data && window.wwCache) {
      window.wwCache.set('strategies', currentUser.id, jid, stratRes.data);
    }
    if (tradesRes && tradesRes.data && tradesRes.data.length > 0 && window.wwCache) {
      window.wwCache.set(window.WwTrades.cacheKey('trades_strategies', tScope), currentUser.id, jid, tradesRes.data);
    }

    if (dataChanged) {
      strategiesList = freshStrategies;
      allTradesForStats = freshTrades;
      applyTradesByStrategy();
      strategyDataCache = {};
      strategyDataCacheTime = 0;
      renderStrategiesGrid();
      renderComparisonCharts();
    }

    hideStrategySkeleton();
  } catch(e) {
    console.error('loadAllData hatası:', e);
    hideStrategySkeleton();
  }
}

function setupTimeFilterButtons() {
  var btns = document.querySelectorAll('.time-filter-btn');
  var customPanel = document.getElementById('custom-range-panel');
  var customApplyBtn = document.getElementById('custom-range-apply');
  var startInput = document.getElementById('custom-range-start');
  var endInput = document.getElementById('custom-range-end');

  btns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      var range = this.dataset.range;
      if (range === 'custom') {
        if (customPanel) {
          var isHidden = (customPanel.style.display === 'none' || !customPanel.style.display);
          customPanel.style.display = isHidden ? 'flex' : 'none';
          if (isHidden && startInput && endInput && (!startInput.value || !endInput.value)) {
            var now = window.WwTime.dateFromKey(window.WwTime.todayKey());
            var firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
            var toYmd = function(d) {
              return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
            };
            if (!startInput.value) startInput.value = toYmd(firstDay);
            if (!endInput.value) endInput.value = toYmd(now);
          }
        }
        return;
      }

      if (customPanel) customPanel.style.display = 'none';
      btns.forEach(function(b) { b.classList.remove('active'); });
      this.classList.add('active');
      currentTimeRange = range;

      strategyDataCache = {};
      strategyDataCacheTime = 0;

      renderStrategiesGrid();
      renderComparisonCharts();
    });
  });

  if (customApplyBtn) {
    customApplyBtn.addEventListener('click', function() {
      var sVal = startInput ? startInput.value : '';
      var eVal = endInput ? endInput.value : '';
      if (!sVal || !eVal) {
        if (typeof showToast === 'function') {
          showToast(_t('dashboard.custom_range_required', 'Lütfen başlangıç ve bitiş tarihi seç.'), 'error');
        }
        return;
      }
      currentTimeRange = 'custom';
      window._stratCustomRangeStart = sVal;
      window._stratCustomRangeEnd = eVal;

      btns.forEach(function(b) { b.classList.toggle('active', b.dataset.range === 'custom'); });
      if (customPanel) customPanel.style.display = 'none';

      strategyDataCache = {};
      strategyDataCacheTime = 0;

      renderStrategiesGrid();
      renderComparisonCharts();
    });
  }
}

// ============================================================
// INIT STRATEGIES
// ============================================================
var isStrategiesInitialized = false;

async function initStrategies() {
  if (isStrategiesInitialized) return;
  isStrategiesInitialized = true;

  try {
    wwLog.log('📊 Strategies başlatılıyor...');

    if (typeof sb === 'undefined' || !sb) {
      console.error('❌ Supabase client (sb) tanımlı değil!');
      hideStrategySkeleton();
      return;
    }

    showStrategySkeleton();

    currentUser = await requireAuth();
    if (!currentUser) {
      hideStrategySkeleton();
      return;
    }

    // Aktif defteri arka planda garanti et (varsa bekletme)
    if (window.journal && typeof window.journal.ensureActiveJournal === 'function') {
      var existingJid = window.journal.getActiveJournalId ? window.journal.getActiveJournalId() : localStorage.getItem('ww_active_journal_id');
      if (!existingJid) {
        try { await window.journal.ensureActiveJournal(currentUser.id); } catch(e) {}
      } else {
        window.journal.ensureActiveJournal(currentUser.id).catch(function() {});
      }
    }

    // Navbar ve bildirimleri arka planda güncelle (skeleton süresini ASLA geciktirmesin)
    updateNavbarAvatar().catch(function() {});
    updatePlanBadge().catch(function() {});
    try {
      if (typeof updateOvertradeBell === 'function') {
        var bellPromise = updateOvertradeBell();
        if (bellPromise && typeof bellPromise.catch === 'function') bellPromise.catch(function() {});
      }
    } catch(e) {}

    if (typeof isAdmin === 'function' && isAdmin(currentUser)) {
      var adminLink = document.getElementById('admin-link');
      if (adminLink) adminLink.style.display = 'inline';
      var adminLinkMobile = document.getElementById('admin-link-mobile');
      if (adminLinkMobile) adminLinkMobile.style.display = 'block';
    }

    // Avatar menüsü ve çıkış navbar.js'te (onclick + initNavEvents); burada ikinci kez
    // bağlanırsa aynı tıklamada menü açılıp hemen kapanıyordu

    // Strateji ekleme modal event'leri
    var openAddBtn = document.getElementById('open-add-strategy-modal');
    if (openAddBtn) openAddBtn.addEventListener('click', openAddStrategyModal);

    var confirmAddBtn = document.getElementById('confirm-add-strategy');
    if (confirmAddBtn) confirmAddBtn.addEventListener('click', confirmAddStrategy);

    var cancelAddBtn = document.getElementById('cancel-add-strategy');
    if (cancelAddBtn) cancelAddBtn.addEventListener('click', closeAddStrategyModal);

    var closeAddBtn = document.getElementById('close-add-modal');
    if (closeAddBtn) closeAddBtn.addEventListener('click', closeAddStrategyModal);

    // Düzenleme modal event'leri
    var confirmEditBtn = document.getElementById('confirm-edit-strategy');
    if (confirmEditBtn) confirmEditBtn.addEventListener('click', confirmEditStrategy);

    var cancelEditBtn = document.getElementById('cancel-edit-strategy');
    if (cancelEditBtn) cancelEditBtn.addEventListener('click', closeEditStrategyModal);

    var closeEditBtn = document.getElementById('close-edit-modal');
    if (closeEditBtn) closeEditBtn.addEventListener('click', closeEditStrategyModal);

    // Modal üzerine tıklayınca kapat
    var addModal = document.getElementById('add-strategy-modal');
    if (addModal) {
      addModal.addEventListener('click', function(e) {
        if (e.target === addModal) closeAddStrategyModal();
      });
    }
    var editModal = document.getElementById('edit-strategy-modal');
    if (editModal) {
      editModal.addEventListener('click', function(e) {
        if (e.target === editModal) closeEditStrategyModal();
      });
    }

    // İşlem ekleme / silme olaylarını dinle (başka yerden işlem eklenirse strateji verilerini tazele)
    STRAT_PAGE.on(window, 'trade-saved', function() {
      if (currentUser) loadAllData();
    });
    STRAT_PAGE.on(window, 'trade-deleted', function() {
      if (currentUser) loadAllData();
    });

    await loadAllData();
    setupTimeFilterButtons();
    setupExportButtons();
    setupDetailAndEquityModals();

    // Dil değişimini dinle
    if (typeof i18n !== 'undefined' && i18n.onChange) {
      STRAT_PAGE.onI18nChange(function() {
        renderStrategiesGrid();
        renderComparisonCharts();
        if (typeof i18n.apply === 'function') i18n.apply();
      });
    }

    wwLog.log('✅ Strategies başlatıldı!');

    // Onboarding veya parametre ile strateji ekleme modalını otomatik aç
    try {
      var urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('action') === 'new' || window.location.hash === '#add-strategy' || sessionStorage.getItem('wj_from_onboarding') === 'true') {
        setTimeout(function() {
          openAddStrategyModal();
        }, 250);
      }
    } catch(e) {}
  } catch(e) {
    console.error('❌ Strategies init hatası:', e);
    hideStrategySkeleton();
  }
}

// ============================================================
// ⭐ START STRATEGIES - DEPENDENCY KONTROLLÜ BAŞLATMA
// ============================================================
var strategiesCheckAttempts = 0;
var MAX_STRATEGIES_CHECK_ATTEMPTS = 160;

function startStrategies() {
  if (!STRAT_PAGE.alive) return;
  var isSbReady = typeof window.sb !== 'undefined';
  var isAuthReady = typeof window.requireAuth === 'function';
  var isJournalReady = typeof window.journal !== 'undefined';

  if (!isSbReady || !isAuthReady || !isJournalReady) {
    strategiesCheckAttempts++;
    if (strategiesCheckAttempts >= MAX_STRATEGIES_CHECK_ATTEMPTS) {
      if (typeof wwLog !== 'undefined') {
        wwLog.warn('⚠️ [Strategies] Bağımlılıklar zaman aşımına uğradı');
      }
      hideStrategySkeleton();
      return;
    }
    setTimeout(startStrategies, 30);
    return;
  }

  if (typeof loadNavbar === 'function') {
    var container = document.getElementById('navbar-container');
    if (container && container.innerHTML.trim() === '') {
      try { loadNavbar('navbar-container'); } catch(e) {}
    }
  }

  initStrategies();

  // İkonlar ilk veri isteği yola çıktıktan sonra: tüm DOM taraması mobilde ilk isteği geciktiriyordu
  if (typeof lucide !== 'undefined') {
    (window.requestAnimationFrame || setTimeout)(function () { try { lucide.createIcons(); } catch(e) {} });
  }
}

// Sayfadan çıkarken zamanlayıcı ve grafikleri temizle
STRAT_PAGE.onLeave(function() {
  _apexWatchCancels.forEach(function(cancel) { try { cancel(); } catch(e) {} });
  _apexWatchCancels = [];
  _apexReadyCallbacks = [];
  Object.keys(sparkCharts).forEach(function(id) {
    try { sparkCharts[id].destroy(); } catch(e) {}
  });
  sparkCharts = {};
  [window.winrateChart, window.pnlChart, equityChartInstance].forEach(function(chart) {
    if (chart) { try { chart.destroy(); } catch(e) {} }
  });
  window.winrateChart = null;
  window.pnlChart = null;
  equityChartInstance = null;
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startStrategies);
} else {
  startStrategies();
}

// ⭐ Global
window.initStrategies = initStrategies;
window.startStrategies = startStrategies;
window.renderStrategiesGrid = renderStrategiesGrid;
window.renderComparisonCharts = renderComparisonCharts;
window.openEditModal = openEditModal;
window.openDetailModal = openDetailModal;
window.openEquityModal = openEquityModal;
window.exportStrategyCSV = exportStrategyCSV;
window.exportStrategyPDF = exportStrategyPDF;
window.openAddStrategyModal = openAddStrategyModal;

wwLog.log('✅ strategies.js yüklendi!');
STRAT_PAGE.on(document, 'journal-changed', () => {
  if (window.__wj_journal_transitioning) return;
  window.location.reload();
});
