// ============================================================
// CALENDAR.JS - TAKVİM ÖZEL FONKSİYONLAR (OPTİMİZE EDİLMİŞ)
// ============================================================

wwLog.log('📅 calendar.js yükleniyor...');

// SPA: başka sayfaya geçilince CAL_PAGE.on ile eklenen dinleyiciler kaldırılır,
// CAL_PAGE.expose ile açılan global fonksiyonlar silinir (BaseHead.astro → wwPage)
var CAL_PAGE = window.wwPage.current();

// Çeviri: anahtar bulunamazsa (sözlük henüz yüklenmemiş / eksik) yedek metin döner.
// Not: i18n.t'nin 2. parametresi yedek metin DEĞİL, yer tutucu nesnesidir; eskiden
// i18n.t('anahtar', 'yedek') çağrıları sözlük yüklenmeden çizilince ham anahtarı gösteriyordu.
function calT(key, fallback, params) {
  try {
    if (typeof i18n !== 'undefined' && i18n && typeof i18n.t === 'function') {
      var v = i18n.t(key, params);
      if (v && v !== key) return v;
    }
  } catch (e) {}
  return fallback !== undefined ? fallback : key;
}

// ============================================================
// ⭐ TEMA KONTROLÜ - SAYFA YÜKLENİRKEN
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

  wwLog.log('🎨 [calendar.js] Tema ayarlandı:', savedTheme || 'dark');
})();

// ============================================================
// ⭐ TEMA DEĞİŞİMİNİ DİNLE
// ============================================================

(function listenThemeChanges() {
  wwLog.log('🎨 [Calendar] Tema izleyici başlatıldı...');

  CAL_PAGE.on(window, 'storage', function (e) {
    if (e.key === 'ww_theme' || e.key === 'ww_custom_theme') {
      wwLog.log('🔄 [Calendar] Tema değişikliği algılandı:', e.newValue);
      var isLight = localStorage.getItem('ww_theme') === 'light';
      document.body.classList.toggle('light-theme', isLight);

      if (window.WWTheme) window.WWTheme.apply();

      if (typeof renderCalendar === 'function') {
        renderCalendar();
      }
    }
  });

  CAL_PAGE.on(document, 'themeChanged', function (e) {
    wwLog.log('🔄 [Calendar] ThemeChanged event yakalandı');
    if (e.detail && e.detail.settings) {

      if (typeof renderCalendar === 'function') {
        renderCalendar();
      }
    }
  });

  CAL_PAGE.on(document, 'visibilitychange', function () {
    if (!document.hidden) {
      var savedTheme = localStorage.getItem('ww_theme');
      var isLight = savedTheme === 'light';
      document.body.classList.toggle('light-theme', isLight);

      if (typeof renderCalendar === 'function') {
        renderCalendar();
      }
    }
  });
})();

// ============================================================
// PnL & FORMAT YARDIMCILARI
// ============================================================

// Tek doğruluk kaynağı: interface/shared/trade-metrics.js
function calcTradePnL(t) {
  return window.WwMetrics.tradePnL(t);
}

function formatCurrency(value) {
  try {
    if (typeof window.formatCurrency === 'function' && window.formatCurrency !== formatCurrency) {
      return window.formatCurrency(value);
    }
    var num = parseFloat(value) || 0;
    var currency = (typeof getCurrencySymbol === 'function') ? getCurrencySymbol() : '$';
    var absNum = Math.abs(num);
    var formatted = absNum.toLocaleString((window.WwTime && window.WwTime.numLocale ? window.WwTime.numLocale() : 'tr-TR'), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (num >= 0 ? '+' : '-') + currency + formatted;
  } catch (e) {
    var n = parseFloat(value) || 0;
    return (n >= 0 ? '+' : '-') + '$' + Math.abs(n).toFixed(2);
  }
}

// Gün hücresi için kısa tutar: para birimiyle ve uygulama diline göre ondalık ("+$165", "-$69", "+$61.9", "+$1.2K");
// eskiden birimsizdi ve "-69.0" gibi gereksiz sıfır kalıyordu
function formatShortPnL(value) {
  try {
    var num = parseFloat(value) || 0;
    var absVal = Math.abs(num);
    var loc = window.WwTime && window.WwTime.numLocale ? window.WwTime.numLocale() : 'tr-TR';
    var sym = (typeof getCurrencySymbol === 'function') ? getCurrencySymbol() : '$';
    var f = function (n, d) { return n.toLocaleString(loc, { minimumFractionDigits: 0, maximumFractionDigits: d, useGrouping: false }); };
    var formatted;
    if (absVal >= 1000000) {
      formatted = f(absVal / 1000000, 2) + 'M';
    } else if (absVal >= 1000) {
      formatted = f(absVal / 1000, 1) + 'K';
    } else if (absVal >= 100) {
      formatted = f(Math.round(absVal), 0);
    } else if (absVal >= 1) {
      formatted = f(absVal, 1);
    } else {
      formatted = f(absVal, 2);
    }
    return (num > 0 ? '+' : (num < 0 ? '-' : '')) + sym + formatted;
  } catch (e) {
    return '';
  }
}

function formatLocalDate(year, month, day) {
  var m = String(month + 1).padStart(2, '0');
  var d = String(day).padStart(2, '0');
  return year + '-' + m + '-' + d;
}

// Gün anahtarı tek yerden gelir (WwMetrics.dateKey): sadece-tarih değerler olduğu gibi,
// zaman damgalı değerler kullanıcının yerel gününe çevrilir (eskiden UTC günü alınıyordu).
function getTradeDateKey(rawDate) {
  return window.WwMetrics.dateKey(rawDate);
}

function formatDayLabel(dateStr, lang) {
  try {
    var parts = dateStr.split('-');
    if (parts.length === 3) {
      var d = parseInt(parts[2], 10);
      var m = parseInt(parts[1], 10) - 1;
      return d + ' ' + getMonthNameShort(m, lang);
    }
    var dt = new Date(dateStr + 'T00:00:00');
    return dt.getDate() + ' ' + getMonthNameShort(dt.getMonth(), lang);
  } catch (e) {
    return '';
  }
}

// ============================================================
// DİL FONKSİYONLARI
// ============================================================

function getMonthName(month, lang) {
  var names = {
    tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
  };
  return (names[lang] || names.en)[month];
}

function getMonthNameShort(month, lang) {
  var names = {
    tr: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    de: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez']
  };
  return (names[lang] || names.en)[month];
}

function getDayNames(lang) {
  var names = {
    tr: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
    en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    de: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
  };
  return names[lang] || names.en;
}

function sanitizeHTML(str) {
  if (!str) return '';
  var temp = document.createElement('div');
  temp.textContent = str;
  return temp.innerHTML;
}

// ============================================================
// SKELETON GÖSTER/GİZLE
// ============================================================

function showCalendarSkeleton() {
  var el1 = document.getElementById('cal-grid-skeleton');
  var el2 = document.getElementById('cal-grid');
  var el3 = document.getElementById('calendar-summary-skeleton');
  var el4 = document.getElementById('calendar-summary');

  if (el1) el1.style.display = 'grid';
  if (el2) el2.style.display = 'none';
  if (el3) el3.style.display = 'grid';
  if (el4) el4.style.display = 'none';
  // Renk açıklaması (#cal-legend) sabit metin: iskelet sırasında da görünür kalır (bkz. calendar.astro)
}

function hideCalendarSkeleton() {
  var el1 = document.getElementById('cal-grid-skeleton');
  var el2 = document.getElementById('cal-grid');
  var el3 = document.getElementById('calendar-summary-skeleton');
  var el4 = document.getElementById('calendar-summary');
  var el5 = document.getElementById('cal-legend');

  if (el1) el1.style.display = 'none';
  if (el2) el2.style.display = 'grid';
  if (el3) el3.style.display = 'none';
  if (el4) el4.style.display = 'grid';
  if (el5) el5.style.display = 'flex';
}

// ============================================================
// TAKVİM STATE & RENDER
// ============================================================

// "Bugün": Ayarlar > Görünüm > Saat ve Gün'deki saat dilimi ve gün başlangıcına göre (cihaz saati değil)
function calToday() {
  return window.WwTime.dateFromKey(window.WwTime.todayKey());
}

var calendarTrades = [];
var currentMonth = calToday().getMonth();
var currentYear = calToday().getFullYear();
var jumpPopoverYear = currentYear;
var lastNavDirection = null;
var tradesByDate = {};

function renderCalendar() {
  try {
    var lang = typeof i18n !== 'undefined' && i18n.getCurrentLanguage ? i18n.getCurrentLanguage() : 'tr';
    var monthLabel = document.getElementById('calendar-month-label');
    var dayNamesContainer = document.getElementById('cal-day-names');
    var grid = document.getElementById('cal-grid');

    var monthName = getMonthName(currentMonth, lang);
    if (monthLabel) monthLabel.textContent = monthName + ' ' + currentYear;

    var firstDay = new Date(currentYear, currentMonth, 1);
    var dayNames = getDayNames(lang);

    if (dayNamesContainer) {
      dayNamesContainer.innerHTML = dayNames.map(function (name, idx) {
        var weekendClass = (idx === 5 || idx === 6) ? ' weekend' : '';
        return '<div class="dname' + weekendClass + '">' + name + '</div>';
      }).join('');
    }

    var daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    var firstDayOfWeek = firstDay.getDay();
    // Monday as start of week: 0(Sun)->6, 1(Mon)->0, ..., 6(Sat)->5
    var startOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

    var html = '';
    var totalTrades = 0;
    var totalPnl = 0;
    var wins = 0;
    var bestDay = { date: '', pnl: -Infinity };
    var worstDay = { date: '', pnl: Infinity };
    var anyTradedDay = false;

    var now = calToday();
    var todayStr = formatLocalDate(now.getFullYear(), now.getMonth(), now.getDate());

    for (var i = 0; i < startOffset; i++) {
      html += '<div class="cal-day empty"><div class="day-texture"></div></div>';
    }

    for (var d = 1; d <= daysInMonth; d++) {
      var dateStr = formatLocalDate(currentYear, currentMonth, d);
      var isToday = (dateStr === todayStr);
      var dateObj = new Date(currentYear, currentMonth, d);
      var dow = dateObj.getDay();
      var isWeekend = (dow === 0 || dow === 6);

      var dayTrades = tradesByDate[dateStr] || [];
      var hasTrade = dayTrades.length > 0;

      var dayPnl = 0;
      for (var j = 0; j < dayTrades.length; j++) {
        var pnl = calcTradePnL(dayTrades[j]);
        dayPnl += pnl;
        if (pnl > 0) wins++; // kazanan İŞLEM sayısı (eskiden kazanan GÜN sayısı işlem sayısına bölünüyordu)
      }

      totalTrades += dayTrades.length;
      totalPnl += dayPnl;
      if (hasTrade) {
        anyTradedDay = true;
        if (dayPnl > bestDay.pnl) bestDay = { date: dateStr, pnl: dayPnl };
        if (dayPnl < worstDay.pnl) worstDay = { date: dateStr, pnl: dayPnl };
      }

      var colorClass = '';
      if (hasTrade && dayPnl > 0) {
        var absPnl = Math.abs(dayPnl);
        if (absPnl > 1000) colorClass = 'color-4';
        else if (absPnl > 500) colorClass = 'color-3';
        else if (absPnl > 100) colorClass = 'color-2';
        else colorClass = 'color-1';
      } else if (hasTrade && dayPnl < 0) {
        var absPnl2 = Math.abs(dayPnl);
        if (absPnl2 > 1000) colorClass = 'color-neg4';
        else if (absPnl2 > 500) colorClass = 'color-neg3';
        else if (absPnl2 > 100) colorClass = 'color-neg2';
        else colorClass = 'color-neg1';
      }

      var todayClass = isToday ? 'today' : '';
      var weekendClass2 = isWeekend ? 'weekend-cell' : '';

      var pnlDisplay = '';
      if (hasTrade && dayPnl !== 0) {
        pnlDisplay = formatShortPnL(dayPnl);
      }
      var pnlClass = dayPnl > 0 ? 'positive' : (dayPnl < 0 ? 'negative' : '');
      var barClass = dayPnl > 0 ? 'positive' : (dayPnl < 0 ? 'negative' : '');

      var tradeCountText = hasTrade ? (dayTrades.length + ' ' + (dayTrades.length === 1 ? calT('dashboard.trade_count_suffix_one', 'işlem') : calT('dashboard.trades_count_suffix', 'işlem'))) : '';
      var ariaLabel = d + ' ' + monthName + (hasTrade ? ', ' + dayTrades.length + ' işlem, ' + pnlDisplay : ', işlem yok');

      html += '<div class="cal-day ' + colorClass + ' ' + todayClass + ' ' + weekendClass2 + '" data-date="' + dateStr + '" role="button" tabindex="0" aria-label="' + ariaLabel + '" onclick="openDayModal(\'' + dateStr + '\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();openDayModal(\'' + dateStr + '\');}">' +
        '<div class="day-bg ' + (colorClass ? 'show' : '') + '"></div>' +
        '<div class="day-bg glow ' + (colorClass ? 'show' : '') + '"></div>' +
        '<div class="day-number">' + d + '</div>' +
        (pnlDisplay ? '<div class="day-pnl ' + pnlClass + '">' + pnlDisplay + '</div>' : '') +
        (tradeCountText ? '<div class="day-trade-count">' + tradeCountText + '</div>' : '') +
        '<div class="day-pnl-bar ' + (hasTrade ? 'show' : '') + ' ' + barClass + '"></div>' +
        '</div>';
    }

    if (grid) {
      grid.innerHTML = html;
      grid.classList.remove('anim-left', 'anim-right');
      if (lastNavDirection === 'left' || lastNavDirection === 'right') {
        void grid.offsetWidth;
        grid.classList.add(lastNavDirection === 'left' ? 'anim-left' : 'anim-right');
      }
      lastNavDirection = null;
    }

    var winRate = totalTrades > 0 ? Math.round((wins / totalTrades) * 100) : 0;
    // Görününce 0'dan sayar, ay değişince kayar (interface/shared/num-write.js)
    var putNum = function (el, text) { if (window.WwNum) window.WwNum.write(el, text); else el.textContent = text; };
    var tradesEl = document.getElementById('cal-summary-trades');
    if (tradesEl) putNum(tradesEl, totalTrades);

    var pnlEl = document.getElementById('cal-summary-pnl');
    if (pnlEl) {
      putNum(pnlEl, formatCurrency(totalPnl));
      pnlEl.className = 's-value' + (totalPnl >= 0 ? ' positive' : ' negative');
    }

    var winrateEl = document.getElementById('cal-summary-winrate');
    if (winrateEl) putNum(winrateEl, winRate + '%');

    var bestEl = document.getElementById('cal-summary-best');
    var bestDateEl = document.getElementById('cal-summary-best-date');
    if (bestEl) putNum(bestEl, anyTradedDay ? formatCurrency(bestDay.pnl) : '—');
    if (bestDateEl) bestDateEl.textContent = anyTradedDay ? formatDayLabel(bestDay.date, lang) : '';

    var worstEl = document.getElementById('cal-summary-worst');
    var worstDateEl = document.getElementById('cal-summary-worst-date');
    if (worstEl) putNum(worstEl, anyTradedDay ? formatCurrency(worstDay.pnl) : '—');
    if (worstDateEl) worstDateEl.textContent = anyTradedDay ? formatDayLabel(worstDay.date, lang) : '';

    hideCalendarSkeleton();
    calNewsAfterRender();
  } catch (e) {
    wwLog.warn('renderCalendar hatası:', e);
    hideCalendarSkeleton();
  }
}

// ============================================================
// GÜN DETAY MODAL & PERFORMANS HESAPLAMA (STRATEJİ PANELİ İLE AYNI)
// ============================================================

var currentModalDateStr = null;

function getDayPerformance(dateStr) {
  var trades = tradesByDate[dateStr] || [];
  var totalTrades = trades.length;
  // Metrikler ortak modülden (interface/shared/trade-metrics.js — testli; sıraya bağlı olanlar
  // kendi içinde eskiden yeniye sıralar). Liste görünümü mevcut sırasını korur.
  var m = window.WwMetrics.summarize(trades);
  var closedTrades = window.WwMetrics.closedTrades(trades);

  var instrumentMap = {};

  var processedTrades = closedTrades.map(function (t) {
    var pnl = calcTradePnL(t);

    var instKey = (t.instrument || 'forex') + ' ' + (t.symbol || 'UNKNOWN');
    if (!instrumentMap[instKey]) {
      instrumentMap[instKey] = { instrument: t.instrument || 'forex', symbol: t.symbol || '', trades: 0, wins: 0, pnl: 0 };
    }
    instrumentMap[instKey].trades++;
    if (pnl > 0) instrumentMap[instKey].wins++;
    instrumentMap[instKey].pnl += pnl;

    return {
      id: t.id,
      trade_date: t.trade_date || t.date || dateStr,
      symbol: t.symbol || '—',
      instrument: t.instrument || 'forex',
      direction: t.direction || 'BUY',
      entry_price: t.entry_price,
      exit_price: t.exit_price,
      lot: t.lot,
      pnl: pnl
    };
  });

  var round2 = function (v) { return v === null ? null : parseFloat(v.toFixed(2)); };

  var instrumentBreakdown = Object.values(instrumentMap).map(function (item) {
    return {
      instrument: item.instrument,
      symbol: item.symbol,
      trades: item.trades,
      winRate: item.trades > 0 ? Math.round((item.wins / item.trades) * 100) : 0,
      pnl: item.pnl
    };
  });

  return {
    totalTrades: totalTrades,
    closedTradesCount: m.total,
    winTrades: m.wins,
    lossTrades: m.losses,
    winRate: Math.round(m.winRate),
    profitFactor: round2(m.profitFactor),   // null → ∞
    // Ortalama kazanç / ortalama kayıp. Eskiden "Ort. R:R" etiketiyle gösteriliyordu; dashboard'lardaki
    // "Ort. R:R" ise girilen R:R ortalaması — aynı etiket iki farklı sayı gösteriyordu.
    payoff: round2(m.payoff),               // null → ∞
    maxDrawdown: m.maxDrawdown,             // pozitif büyüklük
    maxWinStreak: m.maxWinStreak,
    maxLossStreak: m.maxLossStreak,
    avgWin: m.avgWin,
    avgLoss: -m.avgLoss,                    // eksi işaretli (gösterim için)
    totalPnL: m.totalPnL,
    instrumentBreakdown: instrumentBreakdown,
    tradesDetail: processedTrades
  };
}

// ---- Paylaşım kartı (components/share-card): ilk tıklamada CSS + JS yüklenir
function loadShareCard() {
  if (!document.getElementById('ww-share-css')) {
    var l = document.createElement('link'); l.id = 'ww-share-css'; l.rel = 'stylesheet';
    l.href = '/components/share-card/share-card.css?v=__WW_BUILD_ID__'; document.head.appendChild(l);
  }
  if (window.WwShareCard) return Promise.resolve(window.WwShareCard);
  var url = '/components/share-card/share-card.js?v=__WW_BUILD_ID__';
  var p = (window.WwLazy && window.WwLazy.loadScriptOnce)
    ? window.WwLazy.loadScriptOnce(url, { test: function () { return !!window.WwShareCard; } })
    : new Promise(function (resolve, reject) { var s = document.createElement('script'); s.src = url; s.onload = resolve; s.onerror = reject; document.head.appendChild(s); });
  return p.then(function () { return window.WwShareCard; });
}

function shareDay(dateStr) {
  var trades = (tradesByDate[dateStr] || []).filter(function (t) { return t && t.platform_source !== 'backtest'; });
  var title = document.getElementById('day-detail-title');
  loadShareCard().then(function (SC) {
    if (!SC) return;
    SC.open({ kind: 'day', trades: trades, dayKey: dateStr, dateLabel: title ? title.textContent : '', formatMoney: formatCurrency });
  }).catch(function () {
    if (typeof window.showToast === 'function') window.showToast(calT('share.failed', 'Görsel oluşturulamadı.'), 'error');
  });
}

function openDayModal(dateStr) {
  try {
    currentModalDateStr = dateStr;
    var modal = document.getElementById('calendar-day-modal');
    var title = document.getElementById('day-detail-title');
    var dot = document.getElementById('day-detail-dot');
    var body = document.getElementById('day-modal-body');

    var date = new Date(dateStr + 'T00:00:00');
    var lang = typeof i18n !== 'undefined' && i18n.getCurrentLanguage ? i18n.getCurrentLanguage() : 'tr';
    var formattedDate = date.toLocaleDateString(lang === 'tr' ? 'tr-TR' : (lang === 'de' ? 'de-DE' : 'en-US'), { day: '2-digit', month: 'long', year: 'numeric' });
    if (title) title.textContent = formattedDate;

    var perf = getDayPerformance(dateStr);

    if (dot) {
      if (perf.closedTradesCount === 0) {
        dot.style.background = 'var(--accent)';
        dot.style.boxShadow = '0 0 8px var(--accent)';
      } else if (perf.totalPnL >= 0) {
        dot.style.background = 'var(--green)';
        dot.style.boxShadow = '0 0 8px rgba(34,197,94,0.4)';
      } else {
        dot.style.background = 'var(--red)';
        dot.style.boxShadow = '0 0 8px rgba(239,68,68,0.4)';
      }
    }

    if (body) {
      if (perf.totalTrades === 0) {
        var noTradesText = calT('calendar.no_trades', 'Bu güne ait işlem yok.');
        body.innerHTML = '<div class="detail-empty-note">' + noTradesText + '</div>';
      } else {
        var pfDisplay = (perf.profitFactor === null) ? '∞' : perf.profitFactor;
        var rrDisplay = window.WwMetrics.formatProfitFactor(perf.payoff);

        var tLblPF = calT('strategies.detail.profit_factor', 'PROFIT FACTOR');
        var tLblRR = calT('analytics_dash.kpi.payoff', 'Kazanç/Kayıp Oranı');
        var tLblDD = calT('strategies.detail.max_drawdown', 'MAX DRAWDOWN');
        var tLblWR = calT('strategies.detail.win_rate', 'WIN RATE');
        var tLblMWS = calT('strategies.detail.max_win_streak', 'MAX WIN STREAK');
        var tLblMLS = calT('strategies.detail.max_loss_streak', 'MAX LOSS STREAK');
        var tLblAW = calT('strategies.detail.avg_win', 'AVG WIN');
        var tLblAL = calT('strategies.detail.avg_loss', 'AVG LOSS');

        var metricsHtml = `
          <div class="detail-metrics-grid">
            <div class="detail-metric-box">
              <div class="detail-metric-lbl">${tLblPF}</div>
              <div class="detail-metric-val ${perf.profitFactor !== null && perf.profitFactor >= 1 ? 'pos' : (perf.profitFactor !== null && perf.profitFactor > 0 ? 'neg' : '')}">${pfDisplay}</div>
            </div>
            <div class="detail-metric-box">
              <div class="detail-metric-lbl">${tLblRR}</div>
              <div class="detail-metric-val">${rrDisplay}</div>
            </div>
            <div class="detail-metric-box">
              <div class="detail-metric-lbl">${tLblDD}</div>
              <div class="detail-metric-val ${perf.maxDrawdown > 0 ? 'neg' : ''}">${perf.maxDrawdown > 0 ? formatCurrency(-perf.maxDrawdown) : formatCurrency(0).replace(/^\+/, '')}</div>
            </div>
            <div class="detail-metric-box">
              <div class="detail-metric-lbl">${tLblWR}</div>
              <div class="detail-metric-val ${perf.winRate >= 50 ? 'pos' : 'neg'}">${perf.winRate}%</div>
            </div>
            <div class="detail-metric-box">
              <div class="detail-metric-lbl">${tLblMWS}</div>
              <div class="detail-metric-val pos">${perf.maxWinStreak}</div>
            </div>
            <div class="detail-metric-box">
              <div class="detail-metric-lbl">${tLblMLS}</div>
              <div class="detail-metric-val neg">${perf.maxLossStreak}</div>
            </div>
            <div class="detail-metric-box">
              <div class="detail-metric-lbl">${tLblAW}</div>
              <div class="detail-metric-val pos">${formatCurrency(perf.avgWin)}</div>
            </div>
            <div class="detail-metric-box">
              <div class="detail-metric-lbl">${tLblAL}</div>
              <div class="detail-metric-val ${perf.avgLoss < 0 ? 'neg' : ''}">${perf.avgLoss < 0 ? formatCurrency(perf.avgLoss) : '—'}</div>
            </div>
          </div>
        `;

        var tBreakdown = calT('strategies.detail.instrument_breakdown', 'Enstrüman Kırılımı');
        var tTradeList = calT('strategies.detail.trade_list', 'İşlem Listesi');
        var tInstrument = calT('strategies.detail.instrument', 'Enstrüman · Sembol');
        var tTrades = calT('strategies.detail.trades', 'İşlem');
        var tWinRate = calT('strategies.detail.win_rate', 'Win Rate');
        var tPnL = calT('strategies.detail.pnl', 'K/Z');
        var tDate = calT('strategies.detail.date', 'Tarih');
        var tSymbol = calT('strategies.detail.symbol', 'Sembol');
        var tDirection = calT('strategies.detail.direction', 'Yön');
        var tEntry = calT('strategies.detail.entry', 'Giriş');
        var tExit = calT('strategies.detail.exit', 'Çıkış');
        var tLot = calT('strategies.detail.lot', 'Lot');
        var tNoData = calT('strategies.detail.no_data', 'Veri yok');
        var tNoTradesInList = calT('strategies.detail.no_trades_in_list', 'İşlem yok');

        var instrumentRows = perf.instrumentBreakdown.map(function (ib) {
          var displayName = sanitizeHTML((ib.instrument || '') + ' ' + (ib.symbol || ''));
          return '<tr><td>' + displayName + '</td><td>' + ib.trades + '</td><td>' + ib.winRate + '%</td><td class="' + (ib.pnl >= 0 ? 'pos' : 'neg') + '">' + formatCurrency(ib.pnl) + '</td></tr>';
        }).join('');

        var instrumentHtml = `
          <div class="detail-section-title">${tBreakdown}</div>
          <div class="detail-table-wrap" style="max-height:160px;">
            <table class="detail-table">
              <thead>
                <tr>
                  <th>${tInstrument}</th>
                  <th>${tTrades}</th>
                  <th>${tWinRate}</th>
                  <th>${tPnL}</th>
                </tr>
              </thead>
              <tbody>
                ${instrumentRows || '<tr><td colspan="4" style="text-align:center;color:var(--muted);">' + tNoData + '</td></tr>'}
              </tbody>
            </table>
          </div>
        `;

        var tradeRows = perf.tradesDetail.map(function (t) {
          var dStr = t.trade_date ? t.trade_date.split('T')[0] : dateStr;
          return '<tr>' +
            '<td>' + dStr + '</td>' +
            '<td><strong>' + sanitizeHTML(t.symbol) + '</strong>' + calNewsTradeBadge(t.id) + '</td>' +
            '<td>' + sanitizeHTML(t.instrument) + '</td>' +
            '<td><span style="color:' + (t.direction === 'LONG' || t.direction === 'BUY' ? 'var(--green)' : 'var(--red)') + ';font-weight:700;">' + sanitizeHTML(t.direction) + '</span></td>' +
            '<td>' + (t.entry_price != null ? t.entry_price : '—') + '</td>' +
            '<td>' + (t.exit_price != null ? t.exit_price : '—') + '</td>' +
            '<td>' + (t.lot != null ? t.lot : '—') + '</td>' +
            '<td class="' + (t.pnl >= 0 ? 'pos' : 'neg') + '">' + formatCurrency(t.pnl) + '</td>' +
            '</tr>';
        }).join('');

        var tradesHtml = `
          <div class="detail-section-title">${tTradeList} (${perf.tradesDetail.length})</div>
          <div class="detail-table-wrap">
            <table class="detail-table">
              <thead>
                <tr>
                  <th>${tDate}</th>
                  <th>${tSymbol}</th>
                  <th>${tInstrument}</th>
                  <th>${tDirection}</th>
                  <th>${tEntry}</th>
                  <th>${tExit}</th>
                  <th>${tLot}</th>
                  <th>${tPnL}</th>
                </tr>
              </thead>
              <tbody>
                ${tradeRows || '<tr><td colspan="8" style="text-align:center;color:var(--muted);">' + tNoTradesInList + '</td></tr>'}
              </tbody>
            </table>
          </div>
        `;

        body.innerHTML = metricsHtml + instrumentHtml + tradesHtml;
      }
      appendDayNews(dateStr);
    }

    // Günün özetini paylaş: en az bir kapanmış canlı işlem varsa
    var shareBtn = document.getElementById('share-day-btn');
    if (shareBtn) {
      var shareable = (tradesByDate[dateStr] || []).some(function (t) { return t && t.platform_source !== 'backtest' && t.exit_price != null && t.exit_price !== ''; });
      shareBtn.style.display = shareable ? 'inline-flex' : 'none';
      shareBtn.onclick = function () { shareDay(dateStr); };
    }

    if (modal) {
      modal.classList.add('active');
      modal.style.display = 'flex';
    }
  } catch (e) {
    console.error('openDayModal error:', e);
  }
}

function closeDayModal() {
  var modal = document.getElementById('calendar-day-modal');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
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
    setTimeout(function () { URL.revokeObjectURL(url); }, 200);
  } catch (e) { }
}

function csvEscape(val) {
  var s = (val === null || val === undefined) ? '' : String(val);
  return '"' + s.replace(/"/g, '""') + '"';
}

function exportDayCSV(dateStr) {
  try {
    var targetDate = dateStr || currentModalDateStr;
    if (!targetDate) return;
    var perf = getDayPerformance(targetDate);
    var rows = [[
      'Tarih', 'Sembol', 'Enstrüman', 'Yön', 'Giriş', 'Çıkış', 'Lot', 'K/Z'
    ]];
    perf.tradesDetail.forEach(function (t) {
      rows.push([t.trade_date, t.symbol, t.instrument, t.direction, t.entry_price, t.exit_price, t.lot, t.pnl.toFixed(2)]);
    });
    rows.push([]);
    var pfDisplay = (perf.profitFactor === null) ? '∞' : perf.profitFactor;
    rows.push(['GÜNLÜK ÖZET']);
    rows.push(['Toplam İşlem', perf.totalTrades]);
    rows.push(['Win Rate', perf.winRate + '%']);
    rows.push(['Toplam K/Z', perf.totalPnL.toFixed(2)]);
    rows.push(['Profit Factor', pfDisplay]);
    rows.push(['Maks. Drawdown', (perf.maxDrawdown > 0 ? -perf.maxDrawdown : 0).toFixed(2)]);

    var csvContent = rows.map(function (r) { return r.map(csvEscape).join(','); }).join('\r\n');
    downloadBlob('\uFEFF' + csvContent, targetDate + '_islemler.csv', 'text/csv;charset=utf-8;');
    if (typeof showToast === 'function') showToast(calT('toast.csv_exported', 'CSV indirildi!'));
  } catch (e) {
    if (typeof showToast === 'function') showToast('CSV export error', 'error');
  }
}

async function exportDayPDF(dateStr) {
  try {
    var targetDate = dateStr || currentModalDateStr;
    if (!targetDate) return;
    if (typeof window.jspdf === 'undefined' && typeof jsPDF === 'undefined') {
      if (typeof window.loadJsPDF === 'function') {
        await window.loadJsPDF(true);
      }
    }
    var PDFConstructor = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (typeof jsPDF !== 'undefined' ? jsPDF : null);
    if (!PDFConstructor) {
      window.print();
      return;
    }
    var perf = getDayPerformance(targetDate);
    var doc = new PDFConstructor({ unit: 'mm', format: 'a4' });
    var pageW = doc.internal.pageSize.getWidth();
    var margin = 12;
    var y = margin + 5;

    doc.setFillColor(10, 10, 15);
    doc.rect(0, 0, pageW, 6, 'F');
    doc.setFillColor(139, 92, 246);
    doc.rect(0, 0, pageW, 3, 'F');
    doc.setTextColor(30, 30, 40);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Wawe Journal - Günlük Rapor: ' + targetDate, margin, y);
    y += 10;

    var pfDisplay = (perf.profitFactor === null) ? '∞' : perf.profitFactor;
    var summaryRows = [
      ['Toplam İşlem', String(perf.totalTrades), 'Win Rate', perf.winRate + '%'],
      ['Toplam K/Z', formatCurrency(perf.totalPnL), 'Profit Factor', String(pfDisplay)],
      ['Maks. Drawdown', formatCurrency(perf.maxDrawdown > 0 ? -perf.maxDrawdown : 0), 'Maks. Win/Loss Seri', perf.maxWinStreak + ' / ' + perf.maxLossStreak]
    ];

    if (doc.autoTable) {
      doc.autoTable({
        startY: y,
        head: [['Metrik', 'Değer', 'Metrik', 'Değer']],
        body: summaryRows,
        theme: 'striped',
        headStyles: { fillColor: [139, 92, 246], textColor: [255, 255, 255], fontSize: 8 },
        styles: { fontSize: 8, cellPadding: 2 },
        margin: { left: margin, right: margin }
      });
      y = doc.lastAutoTable.finalY + 8;

      var tradeTableRows = perf.tradesDetail.map(function (t) {
        return [
          t.trade_date ? t.trade_date.split('T')[0] : targetDate,
          t.symbol,
          t.instrument,
          t.direction,
          t.entry_price != null ? String(t.entry_price) : '—',
          t.exit_price != null ? String(t.exit_price) : '—',
          t.lot != null ? String(t.lot) : '—',
          formatCurrency(t.pnl)
        ];
      });

      doc.autoTable({
        startY: y,
        head: [['Tarih', 'Sembol', 'Enstrüman', 'Yön', 'Giriş', 'Çıkış', 'Lot', 'K/Z']],
        body: tradeTableRows.length ? tradeTableRows : [['—', '—', '—', '—', '—', '—', '—', 'İşlem yok']],
        theme: 'grid',
        headStyles: { fillColor: [30, 30, 46], textColor: [255, 255, 255], fontSize: 7 },
        styles: { fontSize: 7, cellPadding: 1.5 },
        margin: { left: margin, right: margin }
      });
    }

    doc.save(targetDate + '_rapor.pdf');
    if (typeof showToast === 'function') showToast(calT('toast.pdf_exported', 'PDF indirildi!'));
  } catch (e) {
    console.error('PDF export error:', e);
    window.print();
  }
}

// Global aliases
window.openDayPopup = openDayModal;
window.openDayModal = openDayModal;
window.closeDayPopup = closeDayModal;
window.closeDayModal = closeDayModal;
window.exportDayCSV = exportDayCSV;
window.exportDayPDF = exportDayPDF;

// ============================================================
// AY GEÇİŞİ
// ============================================================

function goToMonth(month, year, direction) {
  currentMonth = month;
  currentYear = year;
  lastNavDirection = direction || null;
  renderCalendar();
}

// Takvim yalnızca KAPANMIŞ işlemleri gösterir ('açık işlem' kavramı yok)
function loadCalendarTrades(trades) {
  calendarTrades = window.WwMetrics.closedTrades(trades);
  tradesByDate = {};
  calendarTrades.forEach(function (t) {
    var dKey = getTradeDateKey(t.trade_date || t.date);
    if (dKey) {
      if (!tradesByDate[dKey]) tradesByDate[dKey] = [];
      tradesByDate[dKey].push(t);
    }
  });
  renderCalendar();
}

// ============================================================
// DB'DEN İŞLEMLERİ YÜKLE
// ============================================================

async function loadCalendarTradesFromDB(userId) {
  var jid = window.journal ? window.journal.getActiveJournalId() : null;
  if (!jid) {
    jid = localStorage.getItem('ww_active_journal_id') || localStorage.getItem('activeJournalId');
  }
  if (!jid) {
    if (typeof wwLog !== 'undefined') wwLog.warn('Aktif journal yok, veri yüklenmiyor');
    return [];
  }

  // Kapsam: defterin trade_scope ayarı (varsayılan 'live': backtest takvime girmez)
  var tScope = await window.WwTrades.resolveJournalScope(jid);

  // ⚡ SWR Önbellek Kontrolü: trades_calendar, trades veya trades_dashboard varsa 0ms beklemeden dön
  if (typeof window !== 'undefined' && window.wwCache) {
    var calCols = ['id', 'trade_date', 'entry_price', 'exit_price', 'stop_loss', 'take_profit', 'lot', 'direction', 'instrument', 'multiplier', 'symbol', 'pnl', 'platform_source'];
    var cachedTrades = tScope === 'live'
      ? (window.wwCache.get('trades_calendar', userId, jid, calCols) ||
         window.wwCache.get('trades', userId, jid, calCols) ||
         window.wwCache.get('trades_dashboard', userId, jid, calCols))
      // kapsamlı listeler çapraz beslenmez: yalnızca kendi '@kapsam' anahtarı (cache.js sözleşmesi)
      : window.wwCache.get(window.WwTrades.cacheKey('trades_calendar', tScope), userId, jid, calCols);
    if (cachedTrades && cachedTrades.length > 0) {
      // Arka planda sessizce taze verileri kontrol et (SWR revalidate)
      fetchFreshCalendarTrades(userId, jid);
      return window.WwTrades.filterScope(cachedTrades, tScope);   // savunma katmanı
    }
  }

  return await fetchFreshCalendarTrades(userId, jid, true);
}

function tradesSignature(list) {
  var sum = 0;
  (list || []).forEach(function (t) { sum += window.WwMetrics.tradePnL(t); });
  var n = (list || []).length;
  return n + '|' + sum.toFixed(2) + '|' + (n ? list[0].id + '|' + list[n - 1].id : '');
}

async function fetchFreshCalendarTrades(userId, jid, isInitialLoad) {
  var allTrades = [];

  try {
    // Kapsam: defterin trade_scope ayarı (takvim ve gün PDF/CSV'si); sayfalama fetchAll içinde
    var tScope = window.WwTrades.journalScope(jid);
    var res = await window.WwTrades.fetchAll({
      userId: userId,
      journalId: jid,
      columns: 'id,trade_date,entry_price,exit_price,stop_loss,take_profit,lot,direction,instrument,multiplier,symbol,pnl,platform_source',
      scope: tScope,
      ascending: false
    });

    if (res.error) {
      if (isInitialLoad && typeof showToast === 'function') {
        var errMsg = calT('toast.load_error', 'Veri yüklenemedi: ');
        showToast(errMsg + res.error.message, 'error');
      }
      return [];
    }
    allTrades = res.data;

    // ⚡ Sonucu önbelleğe kaydet
    if (typeof window !== 'undefined' && window.wwCache) {
      // Yalnızca kendi anahtarına yaz; ortak 'trades' anahtarına eksik kolonlu liste yazılmaz
      // (çapraz besleme cache.js içinde kolon farkındalığıyla yapılır).
      window.wwCache.set(window.WwTrades.cacheKey('trades_calendar', tScope), userId, jid, allTrades);
    }

    if (!isInitialLoad && calendarTrades) {
      // SWR Revalidation: veri (sayı, id'ler veya PnL'ler) değiştiyse takvimi güncelle.
      // (Eskiden tanımsız `trades` değişkeni yüzünden ReferenceError ile hiç çalışmıyordu.)
      if (tradesSignature(calendarTrades) !== tradesSignature(window.WwMetrics.closedTrades(allTrades))) {
        loadCalendarTrades(allTrades);
      }
    }
  } catch (err) {
    console.error('fetchFreshCalendarTrades hatası:', err);
  }

  return allTrades;
}

// ============================================================
// INIT CALENDAR
// ============================================================

var isCalendarInitialized = false;
var calUserId = null;

async function initCalendar() {
  if (isCalendarInitialized) return;
  isCalendarInitialized = true;

  try {
    wwLog.log('📅 Calendar başlatılıyor...');

    if (typeof sb === 'undefined' || !sb) {
      console.error('❌ Supabase client (sb) tanımlı değil!');
      hideCalendarSkeleton();
      return;
    }

    // Navigation buttons
    var prevBtn = document.getElementById('cal-prev');
    var nextBtn = document.getElementById('cal-next');
    var todayBtn = document.getElementById('cal-today');

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (currentMonth === 0) {
          goToMonth(11, currentYear - 1, 'right');
        } else {
          goToMonth(currentMonth - 1, currentYear, 'right');
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (currentMonth === 11) {
          goToMonth(0, currentYear + 1, 'left');
        } else {
          goToMonth(currentMonth + 1, currentYear, 'left');
        }
      });
    }

    if (todayBtn) {
      todayBtn.addEventListener('click', function () {
        var now = calToday();
        var m = now.getMonth();
        var y = now.getFullYear();
        var dir = (y > currentYear || (y === currentYear && m > currentMonth)) ? 'left' : (y < currentYear || (y === currentYear && m < currentMonth)) ? 'right' : null;
        goToMonth(m, y, dir);
      });
    }

    // Modal buttons
    var closeBtn = document.getElementById('close-day-modal');
    var closeBtn2 = document.getElementById('close-day-modal-btn');
    var modalOverlay = document.getElementById('calendar-day-modal');
    var dayCsvBtn = document.getElementById('day-export-csv');
    var dayPdfBtn = document.getElementById('day-export-pdf');

    if (closeBtn) closeBtn.addEventListener('click', closeDayModal);
    if (closeBtn2) closeBtn2.addEventListener('click', closeDayModal);
    if (modalOverlay) {
      modalOverlay.addEventListener('click', function (e) {
        if (e.target === modalOverlay) closeDayModal();
      });
    }
    if (dayCsvBtn) dayCsvBtn.addEventListener('click', function () { exportDayCSV(); });
    if (dayPdfBtn) dayPdfBtn.addEventListener('click', function () { exportDayPDF(); });

    CAL_PAGE.on(document, 'keydown', function (e) {
      if (e.key === 'Escape') closeDayModal();
    });

    // Touch events for mobile swipe
    var grid = document.getElementById('cal-grid');
    if (grid) {
      var touchStartX = 0, touchStartY = 0, touching = false;

      grid.addEventListener('touchstart', function (e) {
        if (!e.touches || !e.touches.length) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touching = true;
      }, { passive: true });

      grid.addEventListener('touchend', function (e) {
        if (!touching) return;
        touching = false;
        var touch = (e.changedTouches && e.changedTouches[0]) || null;
        if (!touch) return;
        var dx = touch.clientX - touchStartX;
        var dy = touch.clientY - touchStartY;
        if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
        if (dx < 0) {
          if (nextBtn) nextBtn.click();
        } else {
          if (prevBtn) prevBtn.click();
        }
      }, { passive: true });
    }

    // Month / Year Jump popover
    var titleBtn = document.getElementById('cal-title-btn');
    var popover = document.getElementById('cal-jump-popover');
    var yearLabel = document.getElementById('jump-year-label');
    var monthsGrid = document.getElementById('jump-months-grid');
    var yearPrev = document.getElementById('jump-year-prev');
    var yearNext = document.getElementById('jump-year-next');

    if (titleBtn && popover) {
      function renderMonthsGrid() {
        if (!yearLabel || !monthsGrid) return;
        yearLabel.textContent = jumpPopoverYear;
        var lang = typeof i18n !== 'undefined' && i18n.getCurrentLanguage ? i18n.getCurrentLanguage() : 'tr';
        var html = '';
        for (var m = 0; m < 12; m++) {
          var isCurrent = (m === currentMonth && jumpPopoverYear === currentYear);
          html += '<button type="button" class="jump-month-btn' + (isCurrent ? ' current' : '') + '" data-month="' + m + '">' + getMonthNameShort(m, lang) + '</button>';
        }
        monthsGrid.innerHTML = html;
      }

      function openPopover() {
        jumpPopoverYear = currentYear;
        renderMonthsGrid();
        popover.classList.add('open');
        titleBtn.classList.add('open');
        titleBtn.setAttribute('aria-expanded', 'true');
      }

      function closePopover() {
        popover.classList.remove('open');
        titleBtn.classList.remove('open');
        titleBtn.setAttribute('aria-expanded', 'false');
      }

      titleBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (popover.classList.contains('open')) closePopover(); else openPopover();
      });

      CAL_PAGE.on(document, 'click', function (e) {
        if (!e.target.closest('#cal-jump-popover') && !e.target.closest('#cal-title-btn')) closePopover();
      });
      popover.addEventListener('click', function (e) { e.stopPropagation(); });

      if (yearPrev) yearPrev.addEventListener('click', function () { jumpPopoverYear--; renderMonthsGrid(); });
      if (yearNext) yearNext.addEventListener('click', function () { jumpPopoverYear++; renderMonthsGrid(); });

      if (monthsGrid) {
        monthsGrid.addEventListener('click', function (e) {
          var btn = e.target.closest('button[data-month]');
          if (!btn) return;
          var m = parseInt(btn.getAttribute('data-month'), 10);
          var y = jumpPopoverYear;
          var dir = (y > currentYear || (y === currentYear && m > currentMonth)) ? 'left' : (y < currentYear || (y === currentYear && m < currentMonth)) ? 'right' : null;
          goToMonth(m, y, dir);
          closePopover();
        });
      }
    }

    // Skeleton ve veri yükleme
    showCalendarSkeleton();

    if (typeof requireAuth !== 'function') {
      console.warn('⚠️ requireAuth tanımlı değil');
      hideCalendarSkeleton();
      return;
    }

    var user = await requireAuth();
    if (!user) {
      hideCalendarSkeleton();
      return;
    }
    calUserId = user.id;

    var jid = (window.journal && typeof window.journal.getActiveJournalId === 'function')
      ? window.journal.getActiveJournalId()
      : (localStorage.getItem('ww_active_journal_id') || localStorage.getItem('activeJournalId'));

    if (!jid && window.journal && typeof window.journal.ensureActiveJournal === 'function') {
      try {
        await window.journal.ensureActiveJournal(user.id);
      } catch (e) { }
    } else if (window.journal && typeof window.journal.ensureActiveJournal === 'function') {
      window.journal.ensureActiveJournal(user.id).catch(function () {});
    }

    // Over-Trade bildirimleri (arka planda bloklamayan)
    try {
      if (typeof updateOvertradeBell === 'function') {
        updateOvertradeBell().catch(function () {});
      }
    } catch (e) { }

    // Verileri çek ve takvimi çiz
    var tradesData = await loadCalendarTradesFromDB(user.id);
    loadCalendarTrades(tradesData || []);

    // Sözlük ilk yüklemede dinleyicileri tetiklemez; takvim ondan önce çizildiyse metinler yedekte kalırdı
    if (window.i18nReady && typeof window.i18nReady.then === 'function') {
      window.i18nReady.then(function () { if (CAL_PAGE.alive) renderCalendar(); });
    }

    // i18n değişimlerini dinle
    if (typeof i18n !== 'undefined' && i18n.onChange) {
      CAL_PAGE.onI18nChange(function () {
        renderCalendar();
        if (typeof i18n.apply === 'function') i18n.apply();
      });
    }

    wwLog.log('✅ Calendar başlatıldı!');
  } catch (e) {
    console.error('❌ Calendar init hatası:', e);
    hideCalendarSkeleton();
  }
}

// ============================================================
// EKONOMİK HABERLER (navbar'daki takvim: public/components/econ-calendar/econ-calendar.js → window.WWEcon)
// Ay görünümünde her güne o günün haber noktaları (yüksek / orta etki sayısı), gün penceresinde o günün haber
// listesi ("Koça sor" ile). Filtreler navbar takvimindekiyle aynı (etki + pariteler). Saat ve gün: uygulamanın saat
// dilimi ayarı (WwTime). Haberler sunucuda 2026-11-15'ten beri birikiyor; daha eski aylarda haber yok.
// ============================================================
var calNews = { key: '', events: [], loading: '', openId: null };   // openId: the news whose detail is open in the day modal

function calNewsApi() { return window.WWEcon && typeof window.WWEcon.range === 'function' ? window.WWEcon : null; }

// haber işlemi rozeti (haber performansı: yüksek etkili ve paritesini etkileyen haberin 15 dk öncesi - 30 dk sonrası):
// gün penceresindeki işlem satırında ve ay görünümünde o günün hücresinde
function calNewsTradeBadge(id) {
  var api = calNewsApi(), tag = api && typeof api.newsTag === 'function' ? api.newsTag(id) : null;
  if (!tag) return '';
  return ' <span class="cal-news-trade" title="' + sanitizeHTML(calT('trades.news_badge_tip', '{news} haberinin yakınında', { news: tag.t })) + '">' + sanitizeHTML(calT('trades.news_badge', 'Haber')) + '</span>';
}

// ayın günleri + iki gün pay (saat dilimi farkı); ay ekrandayken bir kez istenir, WWEcon 5 dk önbellekler
function calNewsAfterRender() {
  var api = calNewsApi();
  if (!api) return;
  var key = currentYear + '-' + currentMonth;
  if (calNews.key === key) { decorateNewsCells(); return; }
  if (calNews.loading === key) return;
  calNews.loading = key;
  var from = Date.UTC(currentYear, currentMonth, 1) - 2 * 86400e3, to = Date.UTC(currentYear, currentMonth + 1, 1) + 2 * 86400e3;
  api.range(from, to).then(function (events) {
    if (calNews.loading === key) calNews.loading = '';
    if (!CAL_PAGE.alive || key !== currentYear + '-' + currentMonth) return;
    calNews.key = key; calNews.events = events || [];
    decorateNewsCells();
    if (currentModalDateStr) refreshDayNews(currentModalDateStr);
  });
}

function newsOfDays() {
  var api = calNewsApi(), out = {};
  if (!api) return out;
  api.visible(calNews.events).forEach(function (e) {
    var k = api.dayKey(Date.parse(e.event_at));
    (out[k] = out[k] || []).push(e);
  });
  return out;
}

function decorateNewsCells() {
  var grid = document.getElementById('cal-grid');
  if (!grid) return;
  var days = newsOfDays(), api = calNewsApi();
  grid.querySelectorAll('.cal-day[data-date]').forEach(function (cell) {
    var old = cell.querySelector('.day-news');
    if (old) old.remove();
    var oldT = cell.querySelector('.day-news-trades');
    if (oldT) oldT.remove();
    // the day's news trades (news performance): a small mark with their count
    var dayTrades = tradesByDate[cell.getAttribute('data-date')] || [];
    var nt = api && typeof api.newsTag === 'function' ? dayTrades.filter(function (t) { return api.newsTag(t.id); }) : [];
    if (nt.length) {
      var m = document.createElement('div');
      m.className = 'day-news-trades';
      m.textContent = calT('calendar.news.trades', 'Haber işlemi: {n}', { n: nt.length });
      m.title = nt.map(function (t) { return (t.symbol || '') + ' · ' + api.newsTag(t.id).t; }).join('\n');
      cell.appendChild(m);
    }
    var list = days[cell.getAttribute('data-date')];
    if (!list || !list.length) return;
    var hi = list.filter(function (e) { return e.impact === 'high'; }).length, md = list.filter(function (e) { return e.impact === 'medium'; }).length;
    var other = list.length - hi - md;
    var el = document.createElement('div');
    el.className = 'day-news';
    el.title = list.slice(0, 8).map(function (e) { var d = calNewsApi().describe(e); return d.time + ' ' + d.ccy + ' ' + e.title; }).join('\n') + (list.length > 8 ? '\n…' : '');
    el.innerHTML = (hi ? '<span class="dn hi"><i></i>' + hi + '</span>' : '') + (md ? '<span class="dn md"><i></i>' + md + '</span>' : '') +
      (!hi && !md && other ? '<span class="dn lo"><i></i>' + other + '</span>' : '');
    cell.appendChild(el);
  });
}

function dayNewsHtml(dateStr) {
  var api = calNewsApi();
  if (!api) return '';
  // önce açıklanacaklar (saat sırasıyla), sonra açıklananlar (o günün akışı gibi saat sırasıyla; geçmiş günlerde hepsi bu)
  var dayList = newsOfDays()[dateStr] || [], parts = api.split ? api.split(dayList) : { upcoming: dayList, released: [] };
  var asc = function (a, b) { return a.event_at < b.event_at ? -1 : a.event_at > b.event_at ? 1 : 0; };
  var upcoming = parts.upcoming.slice().sort(asc), released = parts.released.slice().sort(asc);
  var list = upcoming.concat(released);
  var title = calT('calendar.news.title', 'Ekonomik takvim');
  var head = '<div class="detail-section-title"><span>' + title + (list.length ? ' (' + list.length + ')' : '') + '</span>' +
    '<button type="button" class="cal-news-filter" data-econ-panel title="' + sanitizeHTML(calT('calendar.news.change_filter', 'Filtreyi değiştir')) + '">' + sanitizeHTML(api.filterLabel()) + '</button></div>';
  if (calNews.key !== currentYear + '-' + currentMonth && !list.length) return head + '<div class="cal-news-empty">' + calT('econ.loading', 'Yükleniyor…') + '</div>';
  if (!list.length) return head + '<div class="cal-news-empty">' + calT('calendar.news.none', 'Bu gün filtrene uyan haber yok.') + '</div>';
  var ask = api.canAsk();
  var askLabel = calAskCoachLabel();
  var row = function (e, past) {
    var d = api.describe(e), vals = [];
    if (e.forecast) vals.push(calT('econ.forecast', 'Bkl') + ' ' + e.forecast);
    if (e.previous) vals.push(calT('econ.previous', 'Önc') + ' ' + e.previous);
    var open = calNews.openId === e.id && typeof api.detail === 'function';
    return '<div class="cal-news-row imp-' + e.impact + (past ? ' past' : '') + (open ? ' open' : '') + '" data-econ-detail="' + sanitizeHTML(e.id) + '" role="button" tabindex="0" aria-expanded="' + open + '">' +
      '<span class="cal-news-time">' + sanitizeHTML(d.time) + '</span>' +
      '<span class="cal-news-dot" title="' + sanitizeHTML(d.impactLabel) + '"></span>' +
      '<span class="cal-news-ccy">' + sanitizeHTML(e.currency === 'ALL' ? '🌐' : e.currency) + '</span>' +
      '<span class="cal-news-title">' + sanitizeHTML(e.title) +
        (d.market ? '<em class="cal-news-mkt cal-news-mkt-' + d.market + '" title="' + sanitizeHTML(d.sites.join(', ')) + '">' + sanitizeHTML(d.marketLabel) + '</em>' : '') +
        (vals.length ? '<small>' + sanitizeHTML(vals.join(' · ')) + '</small>' : '') +
        (d.pairs.length ? '<span class="cal-news-pairs">' + d.pairs.slice(0, 4).map(function (l) { return '<b>' + sanitizeHTML(l) + '</b>'; }).join('') + '</span>' : '') +
      '</span>' +
      (ask && e.impact !== 'holiday' ? '<button type="button" class="cal-news-ask" data-econ-ask="' + sanitizeHTML(e.id) + '" title="' + sanitizeHTML(askLabel) + '">' + sanitizeHTML(askLabel) + '</button>' : '') +
      '</div>' +
      (open ? api.detail(e) : '');   // the detail (econ-calendar.js): what it is, how to read it, forecast/previous, source link
  };
  var rows = upcoming.map(function (e) { return row(e, false); }).join('') +
    (upcoming.length && released.length ? '<div class="cal-news-sep">' + calT('econ.released', 'Açıklananlar') + '</div>' : '') +
    released.map(function (e) { return row(e, upcoming.length > 0); }).join('');
  return head + '<div class="cal-news-list">' + rows + '</div><div class="cal-news-note">' + calT('calendar.news.note', 'Kaynak: Forex Factory, CryptoCraft, MetalsMine, EnergyExch. Açıklanan sonuçlar (actual) yok; haberler 15 Kasım 2026\'dan beri kaydediliyor.') + '</div>';
}

// "Atlas'a sor": seçili koçun adı (ai-coach.js → WwAiCoach). Türkçede yönelme eki isme göre değiştiği için her koçun kendi anahtarı var ("{coach}'a sor"); ad dil dosyasında yazmaz.
function calAskCoachLabel() {
  var c = window.WwAiCoach, id = null, name = null;
  try { id = c && c.coachId && c.coachId(); name = c && c.coachName && c.coachName(); } catch (e) { /* koç paneli yok */ }
  if (!id || !name) return calT('econ.ask', 'Koça sor');
  return calT('econ.ask_coach.' + id, calT('econ.ask_named', '{coach} sor', { coach: name }), { coach: name });
}

function appendDayNews(dateStr) {
  var body = document.getElementById('day-modal-body');
  if (!body || !calNewsApi()) return;
  calNews.openId = null;   // a new day opens with every detail closed
  var box = document.createElement('div');
  box.className = 'cal-news';
  box.id = 'cal-day-news';
  box.innerHTML = dayNewsHtml(dateStr);
  // işlem yoksa haberler üstte, varsa metriklerin altında
  var metrics = body.querySelector('.detail-metrics-grid');
  if (metrics && metrics.nextSibling) body.insertBefore(box, metrics.nextSibling);
  else if (metrics) body.appendChild(box);
  else body.insertBefore(box, body.firstChild);
  if (!body.__econBound) {
    body.__econBound = true;
    body.addEventListener('click', function (ev) {
      var a = ev.target.closest('[data-econ-ask]'), f = ev.target.closest('[data-econ-panel]'), r = ev.target.closest('[data-econ-detail]'), api = calNewsApi();
      if (!api) return;
      if (a) {
        var id = a.getAttribute('data-econ-ask'), e = calNews.events.filter(function (x) { return x.id === id; })[0];
        if (e && api.ask(e)) closeDayModal();
      } else if (f) {
        closeDayModal();
        ev.stopPropagation();
        setTimeout(function () { if (window.WWEcon) window.WWEcon.open(); }, 0);
      } else if (r && currentModalDateStr) {
        // a click on a news row opens / closes its detail below the row
        var did = r.getAttribute('data-econ-detail');
        calNews.openId = calNews.openId === did ? null : did;
        refreshDayNews(currentModalDateStr);
        var row = body.querySelector('[data-econ-detail="' + did + '"]');
        if (row) {
          if (ev.detail === 0) row.focus({ preventScroll: true });    // keyboard: keep the focus on the row
          if (typeof api.reveal === 'function') api.reveal(body, row, 0);   // the detail into view, the row stays visible
        }
      }
    });
    body.addEventListener('keydown', function (ev) {
      var r = ev.target.closest && ev.target.closest('[data-econ-detail]');
      if (r && ev.target === r && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); r.click(); }
    });
  }
}

function refreshDayNews(dateStr) {
  var box = document.getElementById('cal-day-news');
  if (box) box.innerHTML = dayNewsHtml(dateStr);
}

// navbar takviminin filtresi değişti / veri geldi; modül sonradan yüklendiyse ayın haberleri şimdi istenir
// news trades arrived (econ-calendar { perf: true }): the cells' marks and an open day's trade list
CAL_PAGE.on(window, 'ww:econ-perf', function () { decorateNewsCells(); var dm = document.getElementById('calendar-day-modal'); if (currentModalDateStr && dm && dm.classList.contains('active')) openDayModal(currentModalDateStr); });
CAL_PAGE.on(window, 'ww:econ-ready', function () { var a = calNewsApi(); if (a && a.loadPerf) a.loadPerf(); });
if (calNewsApi() && calNewsApi().loadPerf) calNewsApi().loadPerf();
CAL_PAGE.on(window, 'ww:econ-change', function () { decorateNewsCells(); if (currentModalDateStr && document.getElementById('cal-day-news')) refreshDayNews(currentModalDateStr); });
CAL_PAGE.on(window, 'ww:econ-ready', function () { calNewsAfterRender(); });

// ============================================================
// ⭐ START CALENDAR - DEPENDENCY KONTROLLÜ BAŞLATMA
// ============================================================

var calendarCheckAttempts = 0;
var MAX_CALENDAR_CHECK_ATTEMPTS = 160; // 160 * 50ms = 8 saniye max

function startCalendar() {
  if (!CAL_PAGE.alive) return;
  var isSbReady = typeof window.sb !== 'undefined';
  var isAuthReady = typeof window.requireAuth === 'function';
  var isJournalReady = typeof window.journal !== 'undefined';

  if (!isSbReady || !isAuthReady || !isJournalReady) {
    calendarCheckAttempts++;
    if (calendarCheckAttempts >= MAX_CALENDAR_CHECK_ATTEMPTS) {
      if (typeof wwLog !== 'undefined') {
        wwLog.warn('⚠️ [Calendar] Bağımlılıklar zaman aşımına uğradı');
      }
      hideCalendarSkeleton();
      return;
    }
    setTimeout(startCalendar, 50);
    return;
  }

  if (typeof lucide !== 'undefined') {
    try { lucide.createIcons(); } catch (e) { }
  }

  if (typeof loadNavbar === 'function') {
    var container = document.getElementById('navbar-container');
    if (container && container.innerHTML.trim() === '') {
      try { loadNavbar('navbar-container'); } catch (e) { }
    }
  }

  initCalendar();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startCalendar);
} else {
  startCalendar();
}

// ⭐ Global
window.initCalendar = initCalendar;
window.startCalendar = startCalendar;
window.renderCalendar = renderCalendar;
window.calcTradePnL = calcTradePnL;
window.formatCurrency = formatCurrency;
window.formatShortPnL = formatShortPnL;
// ⭐ YERİNDE TAZELEME: işlem eklendi/silindi ya da hesap senkronlandı → sayfa yenilenmeden veriyi yeniden çek.
// (Eskiden loadTrades/refresh = initCalendar idi; o da ikinci çağrıda hemen döndüğü için takvim hiç tazelenmiyordu.)
// Aynı anda gelen çağrılar (trade-saved olayı + quick-add'in loadTrades/refresh çağrıları) tek isteğe birleşir.
var calReloadTimer = null;
function reloadCalendarData() {
  if (!isCalendarInitialized || !calUserId) return;
  if (calReloadTimer) clearTimeout(calReloadTimer);
  calReloadTimer = setTimeout(function () {
    calReloadTimer = null;
    if (!CAL_PAGE.alive) return;
    var jid = window.journal && typeof window.journal.getActiveJournalId === 'function'
      ? window.journal.getActiveJournalId()
      : localStorage.getItem('ww_active_journal_id');
    if (!jid) return;
    if (window.wwCache) window.wwCache.invalidate('trades');
    // isInitialLoad=false: veri değiştiyse (imza karşılaştırması) takvimi yeniden çizer
    fetchFreshCalendarTrades(calUserId, jid, false);
  }, 150);
}
CAL_PAGE.on(window, 'trade-saved', reloadCalendarData);
CAL_PAGE.on(window, 'trade-deleted', reloadCalendarData);
CAL_PAGE.onLeave(function () { if (calReloadTimer) { clearTimeout(calReloadTimer); calReloadTimer = null; } });
CAL_PAGE.expose('loadTrades', reloadCalendarData);
CAL_PAGE.expose('refresh', reloadCalendarData);

wwLog.log('✅ calendar.js yüklendi! (OPTİMİZE EDİLDİ)');
CAL_PAGE.on(document, 'journal-changed', () => {
  if (window.__wj_journal_transitioning) return;
  window.location.reload();
});
