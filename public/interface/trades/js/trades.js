// ============================================================
// TRADES - ANA JS DOSYASI
// ============================================================
// Bu dosyada değişen bölümler:
//  - DEĞİŞİKLİK 1: renderStats() — stat kartlarında değer uzunluğuna
//    göre "value-long" / "value-xlong" class'ı eklenir.
//  - DEĞİŞİKLİK 2: initMobileFilterSheets() — mobilde 3 filtre için
//    bottom sheet paneli, çiplerle senkron çalışır.
//  - DEĞİŞİKLİK 3: renderTable() iki kola ayrıldı — buildDesktopTableHTML()
//    ve buildMobileCardsHTML() + toggleCardDetail().
//  - TEMİZLİK: initTrades() içindeki ölü #export-csv ve #export-pdf
//    blokları SİLİNDİ.
//  - i18n: Tüm hardcoded metinler i18n.t() çağrılarına dönüştürüldü
//  - i18n v2: _t() defansif wrapper + tüm hardcoded string'ler
//    (Açık, Düzenle, Sil, Notu göster, 📝 Not:, Not eklenmemiş,
//     Veritabanı bağlantısı yok, Veriler yüklenemedi) i18n'e taşındı
//  - PnL FIX: getTradePnL() artık önce DB'deki gerçek t.pnl değerini
//    kullanır; yoksa hesaplamaya fallback yapar. Edit-kaydetme akışında
//    ise entry/exit/lot/direction değişmediyse orijinal pnl korunur.
// ============================================================

(function() {
  'use strict';

  // SPA: başka sayfaya geçilince PAGE.alive false olur, PAGE.on ile eklenen
  // dinleyiciler kaldırılır ve PAGE.onLeave ile kaydedilenler çalışır (BaseHead.astro)
  var PAGE = window.wwPage.current();

  // ============================================================
  // ⭐ i18n GÜVENLİ ERİŞİM WRAPPER'I
  // ============================================================
  function _t(key, params) {
    try {
      if (typeof i18n !== 'undefined' && i18n && typeof i18n.t === 'function') {
        return i18n.t(key, params);
      }
      if (window.i18n && typeof window.i18n.t === 'function') {
        return window.i18n.t(key, params);
      }
    } catch (e) {}
    return key;
  }

  function _lang() {
    try {
      if (typeof i18n !== 'undefined' && i18n && typeof i18n.getCurrentLanguage === 'function') {
        return i18n.getCurrentLanguage() || 'en';
      }
      if (window.i18n && typeof window.i18n.getCurrentLanguage === 'function') {
        return window.i18n.getCurrentLanguage() || 'en';
      }
    } catch (e) {}
    return 'en';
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
    
    wwLog.log('🎨 [trades.js] Tema ayarlandı:', savedTheme || 'dark');
  })();

  // ============================================================
  // ⭐ TEMA DEĞİŞİMİNİ DİNLE
  // ============================================================
  
  (function listenThemeChanges() {
    wwLog.log('🎨 [Trades] Tema izleyici başlatıldı...');
    
    PAGE.on(window, 'storage', function(e) {
      if (e.key === 'ww_theme' || e.key === 'ww_custom_theme') {
        wwLog.log('🔄 [Trades] Tema değişikliği algılandı:', e.newValue);
        var isLight = localStorage.getItem('ww_theme') === 'light';
        document.body.classList.toggle('light-theme', isLight);
        
        if (window.WWTheme) window.WWTheme.apply();
        
        if (typeof applyFiltersAndSort === 'function') {
          setTimeout(function() { applyFiltersAndSort(); }, 100);
        }
      }
    });
    
    PAGE.on(document, 'themeChanged', function(e) {
      wwLog.log('🔄 [Trades] ThemeChanged event yakalandı');
      if (e.detail && e.detail.settings) {
        
        if (typeof applyFiltersAndSort === 'function') {
          setTimeout(function() { applyFiltersAndSort(); }, 100);
        }
      }
    });
    
    wwLog.log('✅ [Trades] Tema izleyici yüklendi!');
  })();

  // ============================================================
  // GÜVENLİ ELEMENT ALICI
  // ============================================================
  
  function safeEl(id) {
    // Sayfadan çıkıldıysa geç gelen async işler yeni sayfanın DOM'una yazmasın
    // (dashboard'da da aynı id'ler var: stat-grid vb.)
    if (!PAGE.alive) return null;
    var el = document.getElementById(id);
    if (!el) {
      wwLog.warn('⚠️ Element bulunamadı:', id);
    }
    return el;
  }

  // ============================================================
  // STATE
  // ============================================================
  
  var allTrades = [];
  var filteredTrades = [];
  var lastFilteredAll = [];   // filtrelenmiş + sıralanmış TÜM liste (sayfalamadan önce): CSV ve gün toplamları
  var dayTotals = {};         // 'YYYY-MM-DD' -> { n, pnl } (filtrelenmiş listenin tamamı üzerinden)
  var searchQuery = '';
  var selectedTrades = new Set();
  var strategyNames = {};
  var strategiesList = [];
  var expandedNotes = new Set();

  var strategyNamesCache = {};
  var strategyNamesCacheTime = 0;
  var STRATEGY_NAMES_CACHE_TTL = 300000;

  // ============================================================
  // PAGINATION DEĞİŞKENLERİ
  // ============================================================
  var PAGE_SIZE = 20;
  var currentPage = 1;
  var totalPages = 1;
  var totalItems = 0;

  var _lastIsMobile = window.innerWidth <= 768;

  // ============================================================
  // KAYNAK KAPSAMI (Canlı / Backtest / Tümü) — Backtest v2
  // ============================================================
  // Liste 'all' kapsamıyla çekilir (düzenleme her satırı bulabilsin); görünüm, sayfalama ve
  // stat kartları seçili kapsama göre süzülür. Varsayılan filtre defterin trade_scope ayarıdır
  // (journals.trade_scope: live | backtest | all; varsayılan 'live', R20); kullanıcı filtreyi elle değiştirebilir,
  // bu seçim yalnızca bu oturumda ve o defter için hatırlanır (sessionStorage).
  var SCOPE_KEY = 'ww_trades_scope';
  function scopeStoreKey(jid) { return SCOPE_KEY + ':' + (jid || ''); }
  function resolveScopeFilter(jid) {
    var dflt = (window.WwTrades && window.WwTrades.journalScope) ? window.WwTrades.journalScope(jid) : 'live';
    try {
      var s = sessionStorage.getItem(scopeStoreKey(jid));
      return (s === 'live' || s === 'backtest' || s === 'all') ? s : dflt;
    } catch (e) { return dflt; }
  }
  var scopeFilter = resolveScopeFilter(window.journal && window.journal.getActiveJournalId ? window.journal.getActiveJournalId() : null);
  function saveScope(s) {
    try { sessionStorage.setItem(scopeStoreKey(window.journal ? window.journal.getActiveJournalId() : null), s); } catch (e) {}
  }
  function isBacktestRow(t) { return window.WwTrades.isBacktest(t); }
  // Broker'dan gelen işlem: fiyat, lot, tarih ve K/Z broker'ındır (DB: trg_trades_broker_lock); not, strateji, SL/TP düzenlenir
  var BROKER_SOURCES = { ctrader: 'cTrader', mt4: 'MT4', mt5: 'MT5', tradovate: 'Tradovate' };
  function isBrokerRow(t) { return !!t && Object.prototype.hasOwnProperty.call(BROKER_SOURCES, t.platform_source); }
  // trade_edits (DB tetikleyicisi yazar): trade_id → [{ changes, edited_at }], en yeni önce
  var editHistory = {};
  function findTrade(id) { return allTrades.find(function (x) { return x.id === id; }); }
  // _t() anahtar eksikse anahtarın kendisini döndürür: JS'te üretilen metinler için yedekli sürüm
  function _tf(key, fallback, params) { var s = _t(key, params); return (s && s !== key) ? s : fallback; }
  function escAttr(s) { return sanitizeHTML(String(s == null ? '' : s)).replace(/"/g, '&quot;'); }

  var TRADES_COLS = 'id,symbol,direction,lot,entry_price,exit_price,stop_loss,take_profit,trade_date,pnl,gross_pnl,commission,swap,platform_source,rr_ratio,notes,strategy_id,instrument,multiplier';

  // ============================================================
  // SKELETON GÖSTER/GİZLE
  // ============================================================
  
  function showTableSkeleton() {
    var el1 = safeEl('stat-skeleton');
    var el2 = safeEl('stat-grid');
    var el3 = safeEl('table-skeleton');
    var el4 = safeEl('table-wrap');
    var el5 = safeEl('pagination-wrap');
    
    if (el1) el1.style.display = 'grid';
    if (el2) el2.style.display = 'none';
    if (el3) el3.style.display = 'block';
    if (el4) el4.style.display = 'none';
    if (el5) el5.style.display = 'none';
  }

  // İskelet gidince içerik bir anda belirmesin: hafifçe yükselerek gelsin (styles.css → .ww-reveal).
  // stagger: doğrudan çocuklar (kartlar) sırayla gelir. Bitince sınıf kaldırılır.
  function revealIn(el, delayMs, stagger) {
    if (!el) return;
    var cls = stagger ? 'ww-reveal-stagger' : 'ww-reveal';
    el.style.setProperty('--ww-d', delayMs + 'ms');
    if (stagger) {
      Array.prototype.forEach.call(el.children, function (child, i) { child.style.setProperty('--ww-i', i); });
    }
    el.classList.add(cls);
    var total = delayMs + (stagger ? el.children.length * 60 : 0) + 700;
    setTimeout(function () { el.classList.remove(cls); }, total);
  }

  function hideTableSkeleton() {
    var el1 = safeEl('stat-skeleton');
    var el2 = safeEl('stat-grid');
    var el3 = safeEl('table-skeleton');
    var el4 = safeEl('table-wrap');
    var el5 = safeEl('pagination-wrap');
    // renderTable her sayfa/filtre değişiminde burayı çağırır; animasyon yalnızca iskeletten ilk geçişte
    var wasLoading = !!(el3 && el3.style.display !== 'none');

    if (el1) el1.style.display = 'none';
    if (el2) el2.style.display = 'grid';
    if (el3) el3.style.display = 'none';
    if (el4) el4.style.display = 'block';
    if (el5) el5.style.display = 'flex';

    if (wasLoading) {
      revealIn(el2, 0, true);       // 4 stat kartı sırayla
      revealIn(el4, 140, false);    // tablo
      revealIn(el5, 220, false);    // sayfalama
    }
  }

  // ============================================================
  // UTILITY FUNCTIONS
  // ============================================================
  
  function sanitizeHTML(str) {
    if (typeof window.sanitizeHTML === 'function') {
      return window.sanitizeHTML(str);
    }
    if (!str) return '';
    var temp = document.createElement('div');
    temp.textContent = str;
    return temp.innerHTML;
  }

  function formatCurrency(value) {
    if (typeof window.formatCurrency === 'function') {
      return window.formatCurrency(value);
    }
    var num = parseFloat(value) || 0;
    var symbol = typeof getCurrencySymbol === 'function' ? getCurrencySymbol() : '$';
    var formatted = Math.abs(num).toLocaleString((window.WwTime && window.WwTime.numLocale ? window.WwTime.numLocale() : 'tr-TR'), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (num >= 0 ? '+' : '-') + symbol + formatted;
  }

  function showToast(msg, type) {
    if (typeof window.showToast === 'function') {
      window.showToast(msg, type);
    } else {
      wwLog.log('📢 Toast:', msg, type);
    }
  }

  function getTradePnL(t) {
    try {
      if (!window.WwMetrics.isClosed(t)) return null;

      var storedPnl = parseFloat(t.pnl);
      if (t.pnl !== null && t.pnl !== undefined && !isNaN(storedPnl)) {
        return storedPnl;
      }

      if (typeof window.calcPnL === 'function') {
        return window.calcPnL(t.entry_price, t.exit_price, t.lot, t.direction, t.instrument, t.multiplier);
      }
      var mult = t.multiplier || 100000;
      var dir = (t.direction === 'LONG' || t.direction === 'BUY') ? 1 : -1;
      return dir * (parseFloat(t.exit_price) - parseFloat(t.entry_price)) * parseFloat(t.lot) * mult;
    } catch(e) {
      return null;
    }
  }

  // Tarih/saat Ayarlar > Görünüm > Saat ve Gün'e göre gösterilir (saat dilimi, 12/24 saat).
  // Saati olmayan (sadece-tarih) işlemlerde yalnızca tarih yazılır ve gün kaymaz.
  function formatDateTime(dateStr) {
    if (!dateStr) return '—';
    try {
      var out = window.WwTime.formatDateTime(dateStr, _lang(), { day: 'numeric' });
      return out || String(dateStr);
    } catch(e) {
      return '—';
    }
  }

  // ============================================================
  // ⭐ OPTİMİZE EDİLMİŞ STRATEJİ LİSTESİ
  // ============================================================
  
  async function loadStrategyNames() {
    try {
      var now = Date.now();
      if (strategyNamesCacheTime > 0 && (now - strategyNamesCacheTime) < STRATEGY_NAMES_CACHE_TTL) {
        strategiesList = strategyNamesCache.list || [];
        strategyNames = strategyNamesCache.map || {};
        updateStrategySelect();
        return;
      }

      if (typeof requireAuth !== 'function') return;
      var user = await requireAuth();
      if (!user) return;

  if (!window.journal) {
    if (typeof wwLog !== 'undefined') wwLog.warn('journal.js henüz yüklenmedi, atlanıyor');
    return;
  }
  await window.journal.ensureActiveJournal(user.id);
      
      if (typeof sb === 'undefined') return;
      
      var { data, error } = await sb
        .from('strategies')
        .select('id, name')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('name', { ascending: true });
      
      if (!error && data) {
        strategiesList = data;
        strategyNames = {};
        data.forEach(function(s) { strategyNames[s.id] = s.name; });
        
        strategyNamesCache = {
          list: strategiesList,
          map: strategyNames
        };
        strategyNamesCacheTime = now;
      }
      
      updateStrategySelect();
    } catch (e) {
      wwLog.warn('loadStrategyNames hatası:', e);
    }
  }

  function updateStrategySelect() {
    refreshStrategyFilterOptions();
    var strategySelect = safeEl('edit-strategy');
    if (!strategySelect) return;
    
    strategySelect.innerHTML = '<option value="">' + _t('addtrade.select_strategy') + '</option>';
    strategiesList.forEach(function(s) {
      var option = document.createElement('option');
      option.value = s.id;
      option.textContent = sanitizeHTML(s.name);
      strategySelect.appendChild(option);
    });
  }

  // ============================================================
  // DEĞİŞİKLİK 1: Stat değeri için font boyutu uygulayıcı
  // ============================================================
  function applyStatValueSize(el, text, extraCls) {
    if (!el) return;
    if (window.WwNum) window.WwNum.write(el, text); else el.textContent = text;   // görününce 0'dan sayar, filtre değişince kayar
    var base = 'stat-card-value' + (extraCls ? ' ' + extraCls : '');
    var len = (text || '').length;
    var sizeCls = '';
    if (len >= 13) sizeCls = ' value-xlong';
    el.className = base + sizeCls;
  }

  // ============================================================
  // STATS
  // ============================================================
  
  function renderStats(trades) {
    try {
      var closed = trades.filter(function(t) { return window.WwMetrics.isClosed(t); });
      var pnls = closed.map(function(t) { return getTradePnL(t); });
      var total = pnls.reduce(function(s, v) { return s + (v || 0); }, 0);
      var wins = pnls.filter(function(v) { return v > 0; }).length;
      var wr = closed.length ? wins / closed.length * 100 : 0;
      // Profit Factor = kazançların toplamı / kayıpların toplamı (SL/TP gerektirmez, her zaman hesaplanır)
      var grossWin = 0, grossLoss = 0, winN = 0, lossN = 0;
      pnls.forEach(function(v) {
        if (v > 0) { grossWin += v; winN++; }
        else if (v < 0) { grossLoss += -v; lossN++; }
      });

      var totalEl = safeEl('stat-total');
      if (totalEl) {
        // sıfır K/Z işaretsiz "$0.00" (Panel ve Klasörler ile aynı)
        var totalStr = !closed.length ? '—' : total === 0 ? String(formatCurrency(0)).replace(/^\+/, '') : formatCurrency(total);
        var totalCls = total > 0 ? 'positive' : total < 0 ? 'negative' : '';
        applyStatValueSize(totalEl, totalStr, totalCls);
      }

      var wrEl = safeEl('stat-wr');
      if (wrEl) {
        // Dashboard ile aynı: tek ondalık, %50 ve üstü yeşil, altı kırmızı
        var wrStr = closed.length ? wr.toFixed(1) + '%' : '—';
        applyStatValueSize(wrEl, wrStr, closed.length ? (wr >= 50 ? 'positive' : 'negative') : '');
      }

      var countEl = safeEl('stat-count');
      if (countEl) {
        applyStatValueSize(countEl, String(trades.length), '');
      }

      var pfEl = safeEl('stat-pf');
      if (pfEl) {
        var pfStr = '—', pfCls = '';
        if (grossLoss > 0) {
          var pf = grossWin / grossLoss;
          pfStr = pf.toFixed(2);
          pfCls = pf >= 1 ? 'positive' : 'negative';
        } else if (grossWin > 0) {
          pfStr = '∞';
          pfCls = 'positive';
        }
        applyStatValueSize(pfEl, pfStr, pfCls);
      }
      var pfSub = safeEl('stat-pf-sub');
      if (pfSub) {
        // ortalama kazanç / ortalama kayıp
        if (winN || lossN) {
          pfSub.innerHTML = '<span title="' + escAttr(_tf('trades.stats.avg_win', 'Ort. kazanç')) + '" class="positive">' + (winN ? formatCurrency(grossWin / winN) : '—') + '</span>' +
            ' <span class="stat-card-sub-sep">/</span> ' +
            '<span title="' + escAttr(_tf('trades.stats.avg_loss', 'Ort. kayıp')) + '" class="negative">' + (lossN ? formatCurrency(-grossLoss / lossN) : '—') + '</span>';
        } else {
          pfSub.textContent = '';
        }
      }
    } catch(e) {
      wwLog.warn('renderStats hatası:', e);
    }
  }

  // ============================================================
  // NOTE TOGGLE (masaüstü — tablo not satırı)
  // ============================================================
  
  function toggleNote(tradeId) {
    var noteRow = safeEl('note-row-' + tradeId);
    if (!noteRow) return;
    if (expandedNotes.has(tradeId)) {
      noteRow.style.display = 'none';
      expandedNotes.delete(tradeId);
    } else {
      noteRow.style.display = 'table-row';
      expandedNotes.add(tradeId);
    }
  }
  window.toggleNote = toggleNote;

  // ============================================================
  // DEĞİŞİKLİK 3: Kart detayı toggle (mobil)
  // ============================================================
  function toggleCardDetail(id, btn) {
    var el = document.getElementById('card-detail-' + id);
    if (!el) return;
    var isOpen = el.classList.contains('open');
    if (isOpen) {
      el.classList.remove('open');
      if (btn) btn.classList.remove('open');
    } else {
      el.classList.add('open');
      if (btn) btn.classList.add('open');
    }
  }
  window.toggleCardDetail = toggleCardDetail;

  // ============================================================
  // SEÇİM ÇUBUĞU
  // ============================================================
  
  function updateSelBar() {
    var bar = safeEl('sel-bar');
    var cnt = selectedTrades.size;
    if (cnt > 0) {
      if (bar) bar.classList.add('visible');
      var countEl = safeEl('sel-count-text');
      if (countEl) countEl.textContent = cnt;
      var labelEl = safeEl('sel-label-text');
      if (labelEl) {
        var fullText = _t('trades.selected_count_text', { count: cnt });
        var strippedText = fullText.replace(String(cnt), '').trim();
        labelEl.textContent = strippedText || fullText;
      }
    } else {
      if (bar) bar.classList.remove('visible');
    }
  }

  function toggleSelect(id, checked) {
    if (checked) selectedTrades.add(id);
    else selectedTrades.delete(id);
    updateSelBar();
  }
  window.toggleSelect = toggleSelect;

  function toggleSelectAll(checkbox) {
    var allCheckboxes = document.querySelectorAll('.trade-checkbox');
    allCheckboxes.forEach(function(cb) {
      var id = cb.getAttribute('data-id');
      if (id) {
        cb.checked = checkbox.checked;
        if (checkbox.checked) selectedTrades.add(id);
        else selectedTrades.delete(id);
      }
    });
    updateSelBar();
  }
  window.toggleSelectAll = toggleSelectAll;

  // ============================================================
  // PAGINATION RENDER
  // ============================================================
  
  function renderPagination() {
    var controls = safeEl('pagination-controls');
    var start = (currentPage - 1) * PAGE_SIZE + 1;
    var end = Math.min(currentPage * PAGE_SIZE, totalItems);

    var infoEl = safeEl('pagination-info');
    var showingText = _t('trades.pagination.showing') || 'Gösterilen';
    var ofText = _t('trades.pagination.of') || '/';
    var tradesText = _t('trades.pagination.trades') || 'işlem';
    
    if (infoEl) {
      if (totalItems > 0) {
        infoEl.innerHTML = showingText + ' <strong>' + start + '</strong> - <strong>' + end + '</strong> ' + ofText + ' <strong>' + totalItems + '</strong> ' + tradesText;
      } else {
        infoEl.innerHTML = showingText + ' <strong>0</strong> - <strong>0</strong> ' + ofText + ' <strong>0</strong> ' + tradesText;
      }
    }

    var html = '';
    var prevText = _t('trades.pagination.prev') || '←';
    var nextText = _t('trades.pagination.next') || '→';
    
    html += '<button class="page-btn arrow" id="page-prev" ' + (currentPage <= 1 ? 'disabled' : '') + '>' + prevText + '</button>';
    
    var maxVisible = 5;
    var startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    var endPage = Math.min(totalPages, startPage + maxVisible - 1);
    
    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    if (startPage > 1) {
      html += '<button class="page-btn" data-page="1">1</button>';
      if (startPage > 2) html += '<span class="page-btn ellipsis">…</span>';
    }

    for (var p = startPage; p <= endPage; p++) {
      html += '<button class="page-btn ' + (p === currentPage ? 'active' : '') + '" data-page="' + p + '">' + p + '</button>';
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) html += '<span class="page-btn ellipsis">…</span>';
      html += '<button class="page-btn" data-page="' + totalPages + '">' + totalPages + '</button>';
    }

    html += '<button class="page-btn arrow" id="page-next" ' + (currentPage >= totalPages ? 'disabled' : '') + '>' + nextText + '</button>';

    if (controls) controls.innerHTML = html;

    controls.querySelectorAll('.page-btn[data-page]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var page = parseInt(this.dataset.page);
        if (page !== currentPage) {
          currentPage = page;
          applyFiltersAndSort();
        }
      });
    });

    var prevBtn = safeEl('page-prev');
    if (prevBtn) {
      prevBtn.addEventListener('click', function() {
        if (currentPage > 1) {
          currentPage--;
          applyFiltersAndSort();
        }
      });
    }

    var nextBtn = safeEl('page-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', function() {
        if (currentPage < totalPages) {
          currentPage++;
          applyFiltersAndSort();
        }
      });
    }
  }

  // ============================================================
  // ⭐ OPTİMİZE EDİLMİŞ FİLTRELEME VE SIRALAMA
  // ============================================================
  
  // ---- Ek filtreler: arama, tarih aralığı, sembol, strateji ----
  function tradeDayKey(t) {
    try { return t.trade_date ? window.WwTime.dateKey(t.trade_date) : ''; } catch (e) { return ''; }
  }
  function normSym(s) { return String(s || '').trim().toUpperCase(); }
  // [başlangıç, bitiş] gün anahtarları (ikisi de dahil); null = sınır yok
  function dateRangeKeys() {
    var sel = safeEl('date-filter');
    var v = sel ? sel.value : 'all';
    var WT = window.WwTime;
    var today = WT.todayKey();
    if (v === 'today') return [today, today];
    if (v === '7d') return [WT.addDays(today, -6), today];
    if (v === '30d') return [WT.addDays(today, -29), today];
    if (v === 'month') return [today.slice(0, 8) + '01', today];
    if (v === 'year') return [today.slice(0, 4) + '-01-01', today];
    if (v === 'custom') {
      var f = (safeEl('date-from') || {}).value || null;
      var to = (safeEl('date-to') || {}).value || null;
      if (f && to && f > to) { var x = f; f = to; to = x; }
      return [f, to];
    }
    return [null, null];
  }
  function applyExtraFilters(trades) {
    var range = dateRangeKeys();
    if (range[0] || range[1]) {
      trades = trades.filter(function(t) {
        var k = tradeDayKey(t);
        if (!k) return false;
        return (!range[0] || k >= range[0]) && (!range[1] || k <= range[1]);
      });
    }
    var symSel = safeEl('symbol-filter');
    var sym = symSel ? symSel.value : 'all';
    if (sym && sym !== 'all') trades = trades.filter(function(t) { return normSym(t.symbol) === sym; });
    var stSel = safeEl('strategy-filter');
    var st = stSel ? stSel.value : 'all';
    if (st === 'none') trades = trades.filter(function(t) { return !t.strategy_id; });
    else if (st && st !== 'all') trades = trades.filter(function(t) { return t.strategy_id === st; });
    var q = searchQuery.trim().toLocaleLowerCase();
    if (q) {
      trades = trades.filter(function(t) {
        var stName = t.strategy_id ? (strategyNames[t.strategy_id] || '') : '';
        return (String(t.symbol || '') + ' ' + String(t.notes || '') + ' ' + stName).toLocaleLowerCase().indexOf(q) !== -1;
      });
    }
    return trades;
  }
  // Sembol listesi kapsamdaki işlemlerden (çok kullanılan önce değil, alfabetik); seçili sembol korunur
  var _symbolOptsSig = '';
  function refreshSymbolOptions(scoped) {
    var sel = safeEl('symbol-filter');
    if (!sel) return;
    var seen = {}, label = {};
    scoped.forEach(function(t) {
      var s = normSym(t.symbol);
      if (!s) return;
      seen[s] = (seen[s] || 0) + 1;
      if (!label[s]) label[s] = String(t.symbol).trim();   // listede kullanıcının yazdığı haliyle (US30.cash)
    });
    var syms = Object.keys(seen).sort();
    var cur = sel.value;
    if (cur && cur !== 'all' && !seen[cur]) syms.push(cur);   // seçili sembol bu kapsamda yoksa da listede kalsın
    var sig = syms.join(',');
    if (sig === _symbolOptsSig) return;
    _symbolOptsSig = sig;
    var first = sel.options[0];
    sel.innerHTML = '';
    if (first) sel.appendChild(first);
    syms.forEach(function(s) {
      var o = document.createElement('option');
      o.value = s;
      o.textContent = (label[s] || s) + (seen[s] ? ' (' + seen[s] + ')' : '');
      sel.appendChild(o);
    });
    sel.value = cur && (cur === 'all' || syms.indexOf(cur) !== -1) ? cur : 'all';
  }
  function refreshStrategyFilterOptions() {
    var sel = safeEl('strategy-filter');
    if (!sel) return;
    var cur = sel.value;
    var keep = Array.prototype.slice.call(sel.options, 0, 2);   // Tümü + Stratejisiz
    sel.innerHTML = '';
    keep.forEach(function(o) { sel.appendChild(o); });
    strategiesList.forEach(function(st) {
      var o = document.createElement('option');
      o.value = st.id;
      o.textContent = st.name;
      sel.appendChild(o);
    });
    sel.value = Array.prototype.some.call(sel.options, function(o) { return o.value === cur; }) ? cur : 'all';
  }
  function filtersActive() {
    var ids = ['dir-filter', 'result-filter', 'date-filter', 'symbol-filter', 'strategy-filter'];
    for (var i = 0; i < ids.length; i++) { var e = safeEl(ids[i]); if (e && e.value !== 'all') return true; }
    return !!searchQuery.trim();
  }
  function syncClearFiltersBtn() {
    var b = safeEl('clear-filters');
    if (b) b.hidden = !filtersActive();
    var wrap = safeEl('date-custom-wrap');
    var df = safeEl('date-filter');
    if (wrap) wrap.hidden = !(df && df.value === 'custom');
  }
  function clearFilters() {
    ['dir-filter', 'result-filter', 'date-filter', 'symbol-filter', 'strategy-filter'].forEach(function(id) {
      var e = safeEl(id);
      if (e) { e.value = 'all'; e.dispatchEvent(new Event('change', { bubbles: true })); }
    });
    var f = safeEl('date-from'); if (f) f.value = '';
    var to = safeEl('date-to'); if (to) to.value = '';
    var si = safeEl('trade-search'); if (si) si.value = '';
    searchQuery = '';
    currentPage = 1;
    applyFiltersAndSort();
  }

  // ---- CSV dışa aktarma: filtrelenmiş listenin tamamı (yalnızca görünen sayfa değil) ----
  function exportCsv() {
    var list = lastFilteredAll || [];
    if (!list.length) {
      showToast(_tf('trades.export_empty', 'Dışa aktarılacak işlem yok.'), 'warning');
      return;
    }
    var WT = window.WwTrades;
    var head = ['date', 'symbol', 'instrument', 'direction', 'lot', 'entry_price', 'exit_price', 'stop_loss', 'take_profit',
      'commission', 'swap', 'pnl', 'rr_ratio', 'strategy', 'source', 'notes'];
    var lines = [head.join(',')];
    list.forEach(function(t) {
      var pnl = getTradePnL(t);
      lines.push([
        WT.csvDate(t.trade_date), t.symbol || '', WT.instrumentText(t), t.direction || '', t.lot, t.entry_price, t.exit_price, t.stop_loss, t.take_profit,
        t.commission, t.swap, pnl === null ? '' : Number(pnl.toFixed(2)), t.rr_ratio,
        t.strategy_id ? (strategyNames[t.strategy_id] || '') : '', isBacktestRow(t) ? 'backtest' : 'live', t.notes || ''
      ].map(WT.csvCell).join(','));
    });
    var blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    // Bağlantı sayfaya EKLENMEZ: SPA yönlendiricisi belgedeki <a> tıklamalarını yakalayıp blob adresine "sayfa geçişi" yapıyordu
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'wawe-trades-' + window.WwTime.todayKey() + '.csv';
    a.rel = 'noopener';
    a.click();
    setTimeout(function() { URL.revokeObjectURL(a.href); }, 1500);
    showToast(_tf('trades.export_done', '{count} işlem indirildi.', { count: list.length }).replace('{count}', list.length), 'success');
  }

  // ---- Gün başlığı: tarih sıralamasında her günün ilk satırının üstünde (o günün tüm filtrelenmiş işlemleri) ----
  function dayGroupingOn() {
    var s = safeEl('sort-select');
    var v = s ? s.value : 'date_desc';
    return v === 'date_desc' || v === 'date_asc';
  }
  function dayLabel(key) {
    var WT = window.WwTime;
    var today = WT.todayKey();
    if (key === today) return _tf('trades.day_today', 'Bugün');
    if (key === WT.addDays(today, -1)) return _tf('trades.day_yesterday', 'Dün');
    try {
      var opts = { weekday: 'long', day: 'numeric', month: 'long' };
      if (key.slice(0, 4) !== today.slice(0, 4)) opts.year = 'numeric';
      return WT.formatDate(key, _lang(), opts);
    } catch (e) { return key; }
  }
  function dayHeaderInner(key) {
    var d = dayTotals[key] || { n: 0, pnl: 0 };
    var cls = d.pnl > 0 ? 'positive' : d.pnl < 0 ? 'negative' : '';
    var countTxt = (d.n === 1 ? _tf('trades.day_count_one', '1 işlem', { count: 1 }) : _tf('trades.day_count', '{count} işlem', { count: d.n })).replace('{count}', d.n);
    return '<span class="trade-day-label">' + sanitizeHTML(dayLabel(key)) + '</span>' +
      '<span class="trade-day-meta"><span class="trade-day-count">' + sanitizeHTML(countTxt) + '</span>' +
      '<span class="trade-day-pnl ' + cls + '">' + formatCurrency(d.pnl) + '</span></span>';
  }

  function applyFiltersAndSort() {
    try {
      var sortSelect = safeEl('sort-select');
      var dirFilter = safeEl('dir-filter');
      var resultFilter = safeEl('result-filter');
      
      var sort = sortSelect ? sortSelect.value : 'date_desc';
      var dir = dirFilter ? dirFilter.value : 'all';
      var result = resultFilter ? resultFilter.value : 'all';
      
      // Kaynak kapsamı ÖNCE: toplamlar, sayfalama ve stat kartları seçili kapsama göre (D6)
      var trades = window.WwTrades.filterScope(allTrades, scopeFilter);
      refreshSymbolOptions(trades);
      trades = applyExtraFilters(trades);
      
      if (dir !== 'all') trades = trades.filter(function(t) { return t.direction === dir; });
      if (result === 'win') trades = trades.filter(function(t) { return getTradePnL(t) > 0; });
      else if (result === 'loss') trades = trades.filter(function(t) { return getTradePnL(t) < 0; });
      else if (result === 'open') trades = trades.filter(function(t) { return !window.WwMetrics.isClosed(t); });
      
      switch (sort) {
        case 'date_desc': 
          trades.sort(function(a,b) { 
            var da = a.trade_date ? (window.WwTime.parseMs(a.trade_date) || 0) : 0;
            var db = b.trade_date ? (window.WwTime.parseMs(b.trade_date) || 0) : 0;
            return db - da; 
          }); 
          break;
        case 'date_asc': 
          trades.sort(function(a,b) { 
            var da = a.trade_date ? (window.WwTime.parseMs(a.trade_date) || 0) : 0;
            var db = b.trade_date ? (window.WwTime.parseMs(b.trade_date) || 0) : 0;
            return da - db; 
          }); 
          break;
        case 'pnl_desc': 
          trades.sort(function(a,b) { return (getTradePnL(b)||0) - (getTradePnL(a)||0); }); 
          break;
        case 'pnl_asc': 
          trades.sort(function(a,b) { return (getTradePnL(a)||0) - (getTradePnL(b)||0); }); 
          break;
        case 'symbol_asc': 
          trades.sort(function(a,b) { return (a.symbol||'').localeCompare(b.symbol||''); }); 
          break;
      }

      lastFilteredAll = trades;
      dayTotals = {};
      trades.forEach(function(t) {
        var k = tradeDayKey(t);
        if (!k) return;
        var d = dayTotals[k] || (dayTotals[k] = { n: 0, pnl: 0 });
        d.n++;
        var v = getTradePnL(t);
        if (v !== null && !isNaN(v)) d.pnl += v;
      });
      syncClearFiltersBtn();

      totalItems = trades.length;
      totalPages = Math.ceil(totalItems / PAGE_SIZE) || 1;
      
      if (currentPage > totalPages) currentPage = totalPages;
      if (currentPage < 1) currentPage = 1;

      renderStats(trades);

      var start = (currentPage - 1) * PAGE_SIZE;
      var end = Math.min(start + PAGE_SIZE, totalItems);
      filteredTrades = trades.slice(start, end);

      renderTable(filteredTrades);
    } catch(e) {
      console.error('Filtreleme hatası:', e);
    }
  }

  // ============================================================
  // DEĞİŞİKLİK 3: Masaüstü tablo HTML üretici
  // ============================================================
  function buildDesktopTableHTML(trades) {
    var rows = '';
    var anySelectable = false; // sayfada seçilebilir (canlı) satır yoksa "tümünü seç" kutusu da gösterilmez
    var grouping = dayGroupingOn();
    var lastDay = null;
    for (var i = 0; i < trades.length; i++) {
      var t = trades[i];
      var pnl = getTradePnL(t);
      var isWin = pnl !== null && pnl > 0;
      var isOpen = !window.WwMetrics.isClosed(t);
      var indClass = isOpen ? 'open' : isWin ? 'win' : 'loss';
      if (grouping) {
        var dk = tradeDayKey(t);
        if (dk && dk !== lastDay) {
          rows += '\n        <tr class="trade-day-row"><td colspan="13"><div class="trade-day-head">' + dayHeaderInner(dk) + '</div></td></tr>';
        }
        lastDay = dk;
      }
      
      // ⭐ i18n: 'Açık' → _t('trades.open')
      var pnlStr = isOpen 
        ? '<span class="pnl-open" style="color:var(--muted);">' + _t('trades.open') + '</span>' 
        : '<span style="font-family:var(--font);font-variant-numeric:tabular-nums;font-weight:600;" class="' + (isWin ? 'positive' : 'negative') + '">' + formatCurrency(pnl) + '</span>';
      
      var rrStr = t.rr_ratio ? '<span style="color:var(--accent2);font-variant-numeric:tabular-nums;">1:' + t.rr_ratio + '</span>' : '—';
      var strategyName = t.strategy_id ? (strategyNames[t.strategy_id] || '—') : '—';
      var dateTimeStr = formatDateTime(t.trade_date);
      var hasNote = t.notes && t.notes.trim().length > 0;
      
      var safeSymbol = sanitizeHTML(t.symbol || '—');
      var safeStrategy = sanitizeHTML(strategyName);
      var safeNotes = sanitizeHTML(t.notes || '');
      
      // ⭐ i18n: title attribute'ları
      var editTitle = _t('trades.edit');
      var deleteTitle = _t('trades.delete');
      var notesLabel = _t('trades.notes_label');
      var noNotesText = _t('trades.no_notes');

      // Backtest aynası: rozet; seçim kutusu YOK (toplu silmeye girmez); silme düğmesi YOK
      var isBt = isBacktestRow(t);
      if (!isBt) anySelectable = true;
      var selectCell = isBt
        ? '<td style="width:36px;"></td>'
        : '<td style="width:36px;" onclick="event.stopPropagation()">\n            <input type="checkbox" class="trade-checkbox" data-id="' + t.id + '" onchange="toggleSelect(\'' + t.id + '\', this.checked)">\n          </td>';
      var btBadge = isBt
        ? '<span class="badge-backtest" title="' + escAttr(_tf('trades.backtest_readonly_hint', 'Backtest hesabından aktarıldı. Yalnızca not ve strateji düzenlenebilir.')) + '" data-i18n="trades.badge_backtest">Backtest</span>'
        : brokerBadgeHtml(t);
      var delBtn = isBt ? '' : '<button type="button" class="btn-icon del" onclick="deleteTrade(\'' + t.id + '\')" title="' + deleteTitle + '" aria-label="' + deleteTitle + '"><i data-lucide="trash-2"></i></button>';
      // Paylaş: yalnızca kapanmış canlı işlemler (backtest aynaları gerçek işlem gibi paylaşılmasın)
      var shareTitle = escAttr(_tf('trades.share', 'Paylaş'));
      var shareBtn = (isBt || isOpen) ? '' : '<button type="button" class="btn-icon ww-share-trigger" onclick="shareTrade(\'' + t.id + '\')" title="' + shareTitle + '" aria-label="' + shareTitle + '"><i data-lucide="share-2"></i></button>';

      rows += '\n        <tr data-tid="' + t.id + '" onclick="toggleNote(\'' + t.id + '\')">\n          ' + selectCell + '\n          <td>\n            <div class="symbol-cell">\n              <span class="row-indicator ' + indClass + '"></span>\n              <span class="symbol-text">' + safeSymbol + '</span>' + btBadge + '\n            </div>\n          </td>\n          <td>' + (t.direction === 'LONG' || t.direction === 'BUY' ? '<span class="badge-long">LONG</span>' : '<span class="badge-short">SHORT</span>') + '</td>\n          <td style="font-variant-numeric:tabular-nums;">' + (t.lot ?? '—') + '</td>\n          <td style="font-variant-numeric:tabular-nums;">' + (t.entry_price ?? '—') + '</td>\n          <td style="font-variant-numeric:tabular-nums;">' + (t.exit_price ?? '—') + '</td>\n          <td style="font-variant-numeric:tabular-nums;">' + (t.stop_loss ?? '—') + '</td>\n          <td style="font-variant-numeric:tabular-nums;">' + (t.take_profit ?? '—') + '</td>\n          <td>' + pnlStr + '</td>\n          <td>' + rrStr + '</td>\n          <td>' + (strategyName !== '—' ? '<span class="strategy-badge" title="' + safeStrategy + '">' + safeStrategy + '</span>' : '—') + '</td>\n          <td class="trade-date-time" style="font-variant-numeric:tabular-nums;">' + dateTimeStr + '</td>\n          <td onclick="event.stopPropagation()">\n            <div class="tt-actions">\n              ' + shareBtn + '<button type="button" class="btn-icon" onclick="openEdit(\'' + t.id + '\')" title="' + editTitle + '" aria-label="' + editTitle + '"><i data-lucide="pencil"></i></button>\n              ' + delBtn + '\n            </div>\n          </td>\n        </tr>\n        <tr id="note-row-' + t.id + '" style="display:none;" class="trade-note-row">\n          <td colspan="13">\n            <strong class="trade-note-label"><i data-lucide="sticky-note"></i>' + notesLabel + '</strong>\n            ' + (hasNote ? safeNotes : '<span style="opacity:0.5;">' + noNotesText + '</span>') + '\n          </td>\n        </tr>\n      ';
    }
    return '\n      <div style="overflow-x:auto;">\n        <table class="ww-table">\n          <thead>\n            <tr>\n              <th style="width:36px;">' + (anySelectable ? '<input type="checkbox" class="trade-checkbox" id="select-all-checkbox" onchange="toggleSelectAll(this)">' : '') + '</th>\n              <th>' + _t('trades.th_symbol') + '</th><th>' + _t('trades.th_direction') + '</th><th>' + _t('trades.th_lot') + '</th><th>' + _t('trades.th_entry') + '</th><th>' + _t('trades.th_exit') + '</th><th>' + _t('trades.th_sl') + '</th><th>' + _t('trades.th_tp') + '</th><th>' + _t('trades.th_pnl') + '</th><th>' + _t('trades.th_rr') + '</th><th>' + _t('trades.th_strategy') + '</th><th>' + _t('trades.th_date') + '</th><th style="width:104px;"></th>\n            </tr>\n          </thead>\n          <tbody>' + rows + '</tbody>\n        </table>\n      </div>\n    ';
  }

  // ============================================================
  // DEĞİŞİKLİK 3: Mobil kart HTML üretici
  // ============================================================
  function buildMobileCardsHTML(trades) {
    var html = '<div class="trades-mobile-cards">';
    var mGrouping = dayGroupingOn();
    var mLastDay = null;
    for (var i = 0; i < trades.length; i++) {
      var t = trades[i];
      var pnl = getTradePnL(t);
      var isWin = pnl !== null && pnl > 0;
      var isOpen = !window.WwMetrics.isClosed(t);
      var indClass = isOpen ? 'open' : isWin ? 'win' : 'loss';

      var safeSymbol = sanitizeHTML(t.symbol || '—');
      var strategyName = t.strategy_id ? (strategyNames[t.strategy_id] || '—') : '—';
      var safeStrategy = sanitizeHTML(strategyName);
      var safeNotes = sanitizeHTML(t.notes || '');
      var hasNote = t.notes && t.notes.trim().length > 0;
      var dateTimeStr = formatDateTime(t.trade_date);
      var rrStr = t.rr_ratio ? '1:' + t.rr_ratio : '—';

      // ⭐ i18n: 'Açık' → _t('trades.open')
      var pnlStr;
      if (isOpen) {
        pnlStr = '<span class="trade-card-pnl pnl-open">' + _t('trades.open') + '</span>';
      } else {
        pnlStr = '<span class="trade-card-pnl ' + (isWin ? 'positive' : 'negative') + '">' + formatCurrency(pnl) + '</span>';
      }

      var dirBadge = (t.direction === 'LONG' || t.direction === 'BUY')
        ? '<span class="badge-long">LONG</span>'
        : '<span class="badge-short">SHORT</span>';

      // ⭐ i18n: 'Not eklenmemiş' → _t('trades.no_notes')
      var noNotesText = _t('trades.no_notes');
      var notesDisplay = hasNote ? safeNotes : '<span style="opacity:0.5;">' + noNotesText + '</span>';
      var isBtCard = isBacktestRow(t);

      if (mGrouping) {
        var mdk = tradeDayKey(t);
        if (mdk && mdk !== mLastDay) html += '<div class="trade-day-head trade-day-head-m">' + dayHeaderInner(mdk) + '</div>';
        mLastDay = mdk;
      }
      html += '<div class="trade-card" data-id="' + t.id + '">';
      html +=   '<div class="trade-card-header">';
      if (!isBtCard) html +=     '<input type="checkbox" class="trade-checkbox trade-card-checkbox" data-id="' + t.id + '" onchange="toggleSelect(\'' + t.id + '\', this.checked)" onclick="event.stopPropagation()">';
      html +=     '<span class="row-indicator ' + indClass + '"></span>';
      html +=     '<span class="symbol-text">' + safeSymbol + '</span>';
      if (isBtCard) html += '<span class="badge-backtest" data-i18n="trades.badge_backtest">Backtest</span>';
      else html += brokerBadgeHtml(t);
      html +=     dirBadge;
      html +=     '<span class="trade-card-date">' + dateTimeStr + '</span>';
      html +=   '</div>';
      html +=   '<div class="trade-card-body">';
      html +=     pnlStr;
      html +=     '<button type="button" class="trade-card-toggle" onclick="toggleCardDetail(\'' + t.id + '\', this)" aria-label="Detaylar">';
      html +=       '<span data-i18n="trades.card_details">Detaylar</span>';
      html +=       '<span class="arrow">▾</span>';
      html +=     '</button>';
      html +=   '</div>';
      html +=   '<div class="trade-card-detail" id="card-detail-' + t.id + '">';
      html +=     '<div class="trade-card-detail-inner">';
      html +=       '<div class="trade-card-grid">';
      html +=         '<div class="trade-card-field"><label data-i18n="trades.lot">Lot</label><span>' + (t.lot ?? '—') + '</span></div>';
      html +=         '<div class="trade-card-field"><label data-i18n="trades.entry_price">Giriş</label><span>' + (t.entry_price ?? '—') + '</span></div>';
      html +=         '<div class="trade-card-field"><label data-i18n="trades.exit_price">Çıkış</label><span>' + (t.exit_price ?? '—') + '</span></div>';
      html +=         '<div class="trade-card-field"><label data-i18n="trades.stop_loss">SL</label><span>' + (t.stop_loss ?? '—') + '</span></div>';
      html +=         '<div class="trade-card-field"><label data-i18n="trades.take_profit">TP</label><span>' + (t.take_profit ?? '—') + '</span></div>';
      html +=         '<div class="trade-card-field"><label>R/R</label><span>' + rrStr + '</span></div>';
      html +=         '<div class="trade-card-field trade-card-field-full"><label data-i18n="trades.strategy">Strateji</label><span>' + (strategyName !== '—' ? safeStrategy : '—') + '</span></div>';
      html +=         '<div class="trade-card-field trade-card-field-full"><label data-i18n="trades.notes">Not</label><span>' + notesDisplay + '</span></div>';
      html +=       '</div>';
      html +=       '<div class="trade-card-actions">';
      if (!isBtCard && !isOpen) html +=         '<button type="button" class="trade-card-btn ww-share-trigger" onclick="event.stopPropagation();shareTrade(\'' + t.id + '\')"><i data-lucide="share-2"></i><span data-i18n="trades.share">Paylaş</span></button>';
      html +=         '<button type="button" class="trade-card-btn edit" onclick="event.stopPropagation();openEdit(\'' + t.id + '\')"><i data-lucide="pencil"></i><span data-i18n="common.edit">Düzenle</span></button>';
      if (!isBtCard) html +=         '<button type="button" class="trade-card-btn del" onclick="event.stopPropagation();deleteTrade(\'' + t.id + '\')"><i data-lucide="trash-2"></i><span data-i18n="common.delete">Sil</span></button>';
      html +=       '</div>';
      html +=     '</div>';
      html +=   '</div>';
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  // ============================================================
  // TABLO RENDER
  // ============================================================
  
  // Dinamik üretilen <i data-lucide> etiketlerini SVG'ye çevirir
  function refreshIcons() {
    try { if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons(); } catch (e) {}
  }

  function renderTable(trades) {
    var wrap = safeEl('table-wrap');
    if (!wrap) return;
    
    selectedTrades.clear();
    expandedNotes.clear();
    updateSelBar();
    
    hideTableSkeleton();
    
    if ((!trades || !trades.length) && scopeFilter === 'backtest') {
      wrap.innerHTML = '<p style="color:var(--muted);text-align:center;padding:2rem;">' + sanitizeHTML(_tf('trades.no_backtest_trades', 'Bu hesapta backtest işlemi yok.')) +
        ' <a href="/backtest" style="color:var(--accent);">' + sanitizeHTML(_tf('trades.go_backtest', 'Backtest sayfasına git →')) + '</a></p>';
      renderPagination();
      return;
    }

    if (!trades || !trades.length) {
      var noText = _t('trades.no_trades') || 'Henüz işlem yok.';
      var addFirstText = _t('trades.add_first') || 'İlk işlemi ekle →';
      wrap.innerHTML = '<p style="color:var(--muted);text-align:center;padding:2rem;">' + noText + ' <button type="button" onclick="if(typeof quickAddOpen===\'function\')quickAddOpen()" style="color:var(--accent);background:none;border:none;cursor:pointer;padding:0;font-family:inherit;">' + addFirstText + '</button></p>';
      if (typeof i18n !== 'undefined' && i18n.apply) i18n.apply();
      renderPagination();
      return;
    }

    var isMobile = window.innerWidth <= 768;
    if (isMobile) {
      wrap.innerHTML = buildMobileCardsHTML(trades);
    } else {
      wrap.innerHTML = buildDesktopTableHTML(trades);
    }
    
    if (typeof i18n !== 'undefined' && i18n.apply) i18n.apply();
    refreshIcons();
    renderPagination();
    decorateNewsTrades();
    decorateEditedTrades();
  }

  // Haber işlemi etiketi (ekonomik takvim, haber performansı): yüksek etkili ve paritesini etkileyen bir haberin 15 dk
  // öncesi ile 30 dk sonrası arasında kapanan / açık olan işlemler. Liste WWEcon.newsTag ile işaretlenir; veri gelince
  // ('ww:econ-perf') tablo yeniden çizilmeden yerinde eklenir (seçim ve açık notlar korunur).
  function decorateNewsTrades() {
    var E = window.WWEcon;
    if (!E || typeof E.newsTag !== 'function') return;
    var wrap = safeEl('table-wrap');
    if (!wrap) return;
    var label = _tf('trades.news_badge', 'Haber');
    wrap.querySelectorAll('tr[data-tid], .trade-card[data-id]').forEach(function (el) {
      var id = el.getAttribute('data-tid') || el.getAttribute('data-id');
      var tag = E.newsTag(id), host = el.querySelector('.symbol-cell') || el.querySelector('.trade-card-header');
      if (!host || !tag || host.querySelector('.badge-news')) return;
      var b = document.createElement('span');
      b.className = 'badge-news';
      b.textContent = label;
      b.title = _tf('trades.news_badge_tip', '{news} haberinin yakınında', { news: tag.t });
      var sym = host.querySelector('.symbol-text');
      if (sym && sym.nextSibling) host.insertBefore(b, sym.nextSibling); else host.appendChild(b);
    });
  }
  PAGE.on(window, 'ww:econ-perf', decorateNewsTrades);

  function brokerBadgeHtml(t) {
    if (!isBrokerRow(t)) return '';
    return '<span class="badge-broker" title="' + escAttr(_tf('trades.broker_readonly_hint', 'Broker\'dan aktarıldı. Fiyat, lot, tarih ve K/Z değiştirilemez; not, strateji ve SL/TP düzenlenebilir.')) + '">' +
      '<i data-lucide="lock"></i>' + sanitizeHTML(BROKER_SOURCES[t.platform_source]) + '</span>';
  }

  // "Düzenlendi" etiketi: ilk 10 dakikadan sonra fiyat/lot/tarih/K/Z'si değişen işlemler (DB trades_audit).
  // Geçmiş tablodan sonra gelir; tablo yeniden çizilmeden yerinde eklenir (decorateNewsTrades ile aynı yol).
  function decorateEditedTrades() {
    var wrap = safeEl('table-wrap');
    if (!wrap) return;
    var label = _tf('trades.edited_badge', 'Düzenlendi');
    wrap.querySelectorAll('tr[data-tid], .trade-card[data-id]').forEach(function (el) {
      var id = el.getAttribute('data-tid') || el.getAttribute('data-id');
      var list = editHistory[id], host = el.querySelector('.symbol-cell') || el.querySelector('.trade-card-header');
      if (!host || !list || !list.length || host.querySelector('.badge-edited')) return;
      var b = document.createElement('span');
      b.className = 'badge-edited';
      b.textContent = label;
      var when = formatDateTime(list[0].edited_at);
      b.title = _tf('trades.edited_tip', '{count} kez düzenlendi · son: {date}', { count: list.length, date: when })
        .replace('{count}', list.length).replace('{date}', when);   // _tf yedeği parametre doldurmaz
      var sym = host.querySelector('.symbol-text');
      if (sym && sym.nextSibling) host.insertBefore(b, sym.nextSibling); else host.appendChild(b);
    });
  }

  async function loadEditHistory() {
    if (typeof sb === 'undefined') return;
    var res = await sb.from('trade_edits').select('trade_id,changes,edited_at')
      .eq('action', 'update').order('edited_at', { ascending: false }).limit(2000);
    if (!PAGE.alive) return;
    if (res.error) {
      // Migration henüz uygulanmadıysa tablo yoktur: etiketler gösterilmez, sayfa çalışmaya devam eder
      console.warn('trade_edits okunamadı:', res.error.message);
      return;
    }
    var map = {};
    (res.data || []).forEach(function (r) { (map[r.trade_id] = map[r.trade_id] || []).push(r); });
    editHistory = map;
    decorateEditedTrades();
  }

  var HISTORY_FIELD_KEYS = {
    symbol: 'trades.symbol', direction: 'trades.direction', instrument: 'trades.instrument', lot: 'trades.lot',
    multiplier: 'trades.custom_multiplier', entry_price: 'trades.entry_price', exit_price: 'trades.exit_price',
    stop_loss: 'trades.stop_loss', take_profit: 'trades.take_profit', pnl: 'trades.history_pnl',
    gross_pnl: 'trades.history_gross_pnl', commission: 'trades.commission', swap: 'trades.swap',
    trade_date: 'trades.date', exit_date: 'trades.history_exit_date'
  };
  function historyValue(field, v) {
    if (v === null || v === undefined || v === '') return '—';
    if (field === 'trade_date' || field === 'exit_date') return formatDateTime(v);
    return String(v);
  }
  function renderEditHistory(id) {
    var box = safeEl('edit-history'), listEl = safeEl('edit-history-list');
    if (!box || !listEl) return;
    var list = editHistory[id] || [];
    box.hidden = !list.length;
    listEl.innerHTML = list.map(function (r) {
      var parts = Object.keys(r.changes || {}).map(function (f) {
        var pair = r.changes[f] || [];
        var key = HISTORY_FIELD_KEYS[f];
        return '<span class="eh-change"><b>' + sanitizeHTML(key ? _tf(key, f) : f) + '</b> ' +
          sanitizeHTML(historyValue(f, pair[0])) + ' → ' + sanitizeHTML(historyValue(f, pair[1])) + '</span>';
      });
      return '<li><time>' + sanitizeHTML(formatDateTime(r.edited_at)) + '</time>' + parts.join('') + '</li>';
    }).join('');
  }
  PAGE.on(window, 'ww:econ-ready', function () { if (window.WWEcon && window.WWEcon.loadPerf) window.WWEcon.loadPerf(); });
  if (window.WWEcon && window.WWEcon.loadPerf) window.WWEcon.loadPerf();

  // ============================================================
  // İŞLEM SİLME
  // ============================================================
  
  var pendingDeleteId = null;

  function deleteTrade(id) {
    var target = findTrade(id);
    if (target && isBacktestRow(target)) {
      showToast(_tf('trades.backtest_delete_blocked', 'Backtest işlemleri buradan silinemez; Backtest sayfasından yönetilir.'), 'warning');
      return;
    }
    var modal = safeEl('del-modal');
    if (!modal) return;
    pendingDeleteId = id;
    var txt = safeEl('del-confirm-text');
    if (txt) txt.textContent = isBrokerRow(target)
      ? _tf('trades.broker_delete_confirm', 'Bu işlem broker\'dan geldi. Silersen bir sonraki senkronda geri gelmez ve hesap kartında bakiye farkı görünür. Silme kaydı tutulur.')
      : _tf('trades.delete_confirm', 'Bu işlemi silmek istediğine emin misin?');
    modal.classList.add('active');
    refreshIcons();
  }

  function closeDelModal() {
    var modal = safeEl('del-modal');
    if (modal) modal.classList.remove('active');
    pendingDeleteId = null;
  }

  async function confirmDeleteTrade() {
    var id = pendingDeleteId;
    closeDelModal();
    if (!id) return;

    try {
      if (typeof sb === 'undefined') {
        showToast(_t('common.db_connection_error'), 'error');
        return;
      }
      // Savunma: canlı kapsam filtresiyle backtest satırı bu yoldan asla silinmez
      var { error } = await window.WwTrades.applyScope(sb.from('trades').delete().eq('id', id), 'live');
      if (error) { 
        showToast(_t('trades.delete_error') + error.message, 'error'); 
        return; 
      }
      
      showToast(_t('trades.deleted'));
      
      allTrades = allTrades.filter(function(t) { return t.id !== id; });
      totalItems = allTrades.length;
      totalPages = Math.ceil(totalItems / PAGE_SIZE) || 1;
      if (currentPage > totalPages) currentPage = totalPages;
      applyFiltersAndSort();
      try { window.dispatchEvent(new CustomEvent('trade-deleted')); window.dispatchEvent(new CustomEvent('trade-saved')); } catch(e) {}
    } catch (e) {
      console.error('Delete hatası:', e);
      showToast(_t('common.unexpected_error'), 'error');
    }
  }
  window.deleteTrade = deleteTrade;

  async function bulkDelete() {
    var count = selectedTrades.size;
    if (count === 0) {
      showToast(_t('trades.no_selection_error'), 'error');
      return;
    }
    
    var confirmText = _t('trades.bulk_confirm_text', { count: count }) || (count + ' işlemi silmek istediğine emin misin?');
    
    var countEl = safeEl('bulk-count-text');
    if (countEl) countEl.textContent = confirmText;
    
    var modal = safeEl('bulk-modal');
    if (modal) modal.classList.add('active');
  }

  async function confirmBulkDelete() {
    var ids = Array.from(selectedTrades).filter(function(id) {
      if (!id || typeof id !== 'string' || id.trim() === '') return false;
      var row = findTrade(id);
      return !(row && isBacktestRow(row));   // backtest aynaları toplu silinmez
    });
    
    if (ids.length === 0) {
      showToast(_t('trades.no_valid_selection_error'), 'error');
      var modal = safeEl('bulk-modal');
      if (modal) modal.classList.remove('active');
      return;
    }
    
    try {
      if (typeof sb === 'undefined') {
        showToast(_t('common.db_connection_error'), 'error');
        return;
      }
      var { error } = await window.WwTrades.applyScope(sb.from('trades').delete().in('id', ids), 'live');
      
      if (error) { 
        showToast(_t('trades.delete_error') + error.message, 'error'); 
        var modal2 = safeEl('bulk-modal');
        if (modal2) modal2.classList.remove('active');
        return; 
      }
      
      showToast(_t('trades.bulk_deleted', { count: ids.length }));
      
      var deletedIds = new Set(ids);
      allTrades = allTrades.filter(function(t) { return !deletedIds.has(t.id); });
      selectedTrades.clear();
      
      totalItems = allTrades.length;
      totalPages = Math.ceil(totalItems / PAGE_SIZE) || 1;
      if (currentPage > totalPages) currentPage = totalPages;
      
      applyFiltersAndSort();
      try { window.dispatchEvent(new CustomEvent('trade-deleted')); window.dispatchEvent(new CustomEvent('trade-saved')); } catch(e) {}
      var modal3 = safeEl('bulk-modal');
      if (modal3) modal3.classList.remove('active');
    } catch (e) {
      console.error('Bulk delete hatası:', e);
      showToast(_t('common.unexpected_error'), 'error');
    }
  }

  // ============================================================
  // DÜZENLEME
  // ============================================================
  
  // Düzenle → Kaydet: veritabanına yalnızca GERÇEKTEN değişen alanlar gider. DB her rakam değişikliğini trade_edits'e yazar
  // (trades_audit) ve listede "Düzenlendi" gösterir; değişmeyen değerleri yeniden yazmak (boş çarpanı varsayılanla doldurmak,
  // boş komisyonu 0 yazmak) kullanıcının yapmadığı bir düzenleme kaydı bırakırdı. Testi: tests/trade-edit-diff.test.js
  var EDIT_NUM_FIELDS = { lot: 1, entry_price: 1, exit_price: 1, stop_loss: 1, take_profit: 1, gross_pnl: 1, commission: 1, swap: 1, pnl: 1, rr_ratio: 1, multiplier: 1 };
  var EDIT_EMPTY_IS_ZERO = { commission: 1, swap: 1 };   // sütun varsayılanı 0: boş ile 0 aynı şeydir
  function editBlank(v) { return v === null || v === undefined || v === ''; }
  function sameEditValue(field, a, b) {
    if (EDIT_NUM_FIELDS[field]) {
      var x = editBlank(a) ? null : Number(a), y = editBlank(b) ? null : Number(b);
      if (EDIT_EMPTY_IS_ZERO[field]) { if (x === null) x = 0; if (y === null) y = 0; }
      if (x === null || y === null) return x === y;
      return Math.abs(x - y) < 1e-9;
    }
    if (field === 'trade_date') {
      var ta = Date.parse(a), tb = Date.parse(b);
      if (!isNaN(ta) && !isNaN(tb)) return ta === tb;
    }
    return (editBlank(a) ? null : String(a)) === (editBlank(b) ? null : String(b));
  }
  function changedEditFields(orig, next) {
    var patch = {};
    Object.keys(next).forEach(function (k) { if (!orig || !sameEditValue(k, orig[k], next[k])) patch[k] = next[k]; });
    return patch;
  }

  function openEdit(id) {
    var t = allTrades.find(function(x) { return x.id === id; });
    if (!t) return;
    
    var idEl = safeEl('edit-id');
    var instrumentEl = safeEl('edit-instrument');
    var symbolEl = safeEl('edit-symbol');
    var directionEl = safeEl('edit-direction');
    var lotEl = safeEl('edit-lot');
    var entryEl = safeEl('edit-entry');
    var exitEl = safeEl('edit-exit');
    var slEl = safeEl('edit-sl');
    var tpEl = safeEl('edit-tp');
    var dateEl = safeEl('edit-date');
    var notesEl = safeEl('edit-notes');
    var multiplierEl = safeEl('edit-multiplier');
    var strategyEl = safeEl('edit-strategy');
    var customWrap = safeEl('edit-custom-wrap');
    var commEl = safeEl('edit-commission');
    var swapEl = safeEl('edit-swap');
    var errEl = safeEl('edit-err');
    
    if (idEl) idEl.value = t.id;
    if (instrumentEl) instrumentEl.value = t.instrument || 'forex';
    if (symbolEl) symbolEl.value = t.symbol || '';
    if (directionEl) directionEl.value = t.direction === 'BUY' ? 'LONG' : t.direction === 'SELL' ? 'SHORT' : (t.direction || 'LONG');   // içe aktarılan eski kayıtlarda BUY/SELL olabilir
    if (lotEl) lotEl.value = t.lot ?? '';
    if (entryEl) entryEl.value = t.entry_price ?? '';
    if (exitEl) exitEl.value = t.exit_price ?? '';
    if (slEl) slEl.value = t.stop_loss ?? '';
    if (tpEl) tpEl.value = t.take_profit ?? '';
    if (commEl) commEl.value = t.commission ?? '';
    if (swapEl) swapEl.value = t.swap ?? '';
    if (dateEl) {
      // Tarih alanı YYYY-MM-DD ister: zaman damgalı işlemlerde işlem günü gösterilir. Kullanıcı tarihi
      // DEĞİŞTİRMEZSE kayıtta orijinal zaman damgası (saat dahil) korunur (eskiden alan boş kalıyordu).
      var shownKey = window.WwMetrics.dateKey(t);
      dateEl.value = shownKey || '';
      dateEl.dataset.shownKey = shownKey || '';
      dateEl.dataset.originalDate = t.trade_date || '';
    }
    if (notesEl) notesEl.value = t.notes || '';
    if (multiplierEl) multiplierEl.value = t.multiplier ?? '';
    if (strategyEl) strategyEl.value = t.strategy_id || '';
    if (customWrap) customWrap.style.display = (t.instrument === 'other') ? 'flex' : 'none';
    if (errEl) errEl.style.display = 'none';
    
    setEditLimited(isBacktestRow(t) ? 'backtest' : (isBrokerRow(t) ? 'broker' : null));
    renderEditHistory(t.id);

    var modal = safeEl('edit-modal');
    if (modal) modal.classList.add('active');
    refreshIcons();
  }
  window.openEdit = openEdit;

  // ---- Paylaşım kartı (components/share-card): ilk tıklamada CSS + JS yüklenir, sayfa açılışını etkilemez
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

  function shareTrade(id) {
    var t = null;
    for (var i = 0; i < allTrades.length; i++) if (String(allTrades[i].id) === String(id)) { t = allTrades[i]; break; }
    if (!t) return;
    loadShareCard().then(function (SC) {
      if (!PAGE.alive || !SC) return;
      SC.open({ kind: 'trade', trade: t, formatMoney: formatCurrency });
    }).catch(function () {
      if (typeof window.showToast === 'function') window.showToast(_tf('share.failed', 'Görsel oluşturulamadı.'), 'error');
    });
  }
  window.shareTrade = shareTrade;

  // Kısıtlı düzenleme. mode 'backtest': yalnızca not + strateji (para/fiyat alanları motorundur; trg_calc_pnl dokunmaz).
  // mode 'broker': ayrıca SL/TP (broker verisinde çoğu zaman yok; trader'ın planı). Kilidi DB de uygular.
  var EDIT_LOCKED_IDS = ['edit-instrument', 'edit-multiplier', 'edit-symbol', 'edit-direction', 'edit-lot', 'edit-entry', 'edit-exit', 'edit-sl', 'edit-tp', 'edit-commission', 'edit-swap', 'edit-date'];
  var BROKER_EDITABLE_IDS = { 'edit-sl': true, 'edit-tp': true };
  function setEditLimited(mode) {
    EDIT_LOCKED_IDS.forEach(function (id) {
      var el = safeEl(id);
      if (el) el.disabled = !!mode && !(mode === 'broker' && BROKER_EDITABLE_IDS[id]);
    });
    var btNote = safeEl('edit-bt-note');
    if (btNote) btNote.style.display = mode === 'backtest' ? 'block' : 'none';
    var brNote = safeEl('edit-broker-note');
    if (brNote) brNote.style.display = mode === 'broker' ? 'block' : 'none';
    var modal = safeEl('edit-modal');
    if (modal) modal.classList.toggle('is-locked', !!mode);
  }

  async function saveTradeMeta(id, mode) {
    var notes = ((safeEl('edit-notes') || {}).value || '').trim();
    var strategyId = (safeEl('edit-strategy') || {}).value || null;
    var patch = { notes: notes || null, strategy_id: strategyId };
    if (mode === 'broker') {
      patch.stop_loss = parseFloat((safeEl('edit-sl') || {}).value) || null;
      patch.take_profit = parseFloat((safeEl('edit-tp') || {}).value) || null;
    }
    var errEl = safeEl('edit-err');
    if (errEl) errEl.style.display = 'none';
    try {
      if (typeof sb === 'undefined') {
        showToast(_t('common.db_connection_error'), 'error');
        return;
      }
      var q = sb.from('trades').update(patch).eq('id', id);
      q = mode === 'broker' ? q.in('platform_source', Object.keys(BROKER_SOURCES)) : q.eq('platform_source', 'backtest');
      var { data, error } = await q.select('rr_ratio');
      if (error) {
        if (errEl) {
          errEl.textContent = /BROKER_TRADE_LOCKED/.test(error.message || '')
            ? _tf('trades.broker_locked_error', 'Broker işleminin fiyat, lot, tarih ve K/Z değerleri değiştirilemez.')
            : _t('trades.update_error') + error.message;
          errEl.style.display = 'block';
        }
        return;
      }
      if (data && data.length) patch.rr_ratio = data[0].rr_ratio;   // trg_calc_pnl SL/TP'den yeniden hesaplar
      var idx = allTrades.findIndex(function (x) { return x.id === id; });
      if (idx > -1) allTrades[idx] = Object.assign({}, allTrades[idx], patch);
      showToast(_t('trades.updated'));
      closeModal();
      applyFiltersAndSort();
      try { window.dispatchEvent(new CustomEvent('trade-saved')); } catch (e) {}
    } catch (e) {
      console.error('Save hatası:', e);
      showToast(_t('common.unexpected_error'), 'error');
    }
  }

  function closeModal() { 
    var modal = safeEl('edit-modal');
    if (modal) modal.classList.remove('active');
  }
  
  function closeBulkModal() { 
    var modal = safeEl('bulk-modal');
    if (modal) modal.classList.remove('active');
  }

  // ============================================================
  // PLAN BADGE GÜNCELLEME
  // ============================================================

  async function updatePlanBadge() {
    if (typeof window.updateNavbarBadge === 'function') {
      await window.updateNavbarBadge();
    }
  }

  // ============================================================
  // ⭐ OPTİMİZE EDİLMİŞ LOAD TRADES
  // ============================================================
  
  // Önbellekten hemen çizilen liste arka planda yeniden çekilir; fark varsa (örn. backtest senkronuyla gelen
  // yeni satırlar) liste sessizce güncellenir. Hata sessizce yutulur: önbellekli liste zaten görünüyor.
  function tradesSignature(list) {
    return (list || []).map(function (t) { return t.id + ':' + (t.exit_price == null ? '' : t.exit_price) + ':' + (t.pnl == null ? '' : t.pnl) + ':' + (t.platform_source || ''); }).join('|');
  }
  async function revalidateTrades(userId, jid, shown) {
    try {
      var WT = window.WwTrades;
      var res = await WT.fetchAll({ userId: userId, journalId: jid, columns: TRADES_COLS, scope: 'all', ascending: false, unassignedFallback: !!jid });
      if (!PAGE.alive || !res || res.error || !Array.isArray(res.data)) return;
      var current = window.journal ? window.journal.getActiveJournalId() : null;
      if (jid && current && current !== jid) return;   // defter bu arada değişti
      if (tradesSignature(res.data) === tradesSignature(shown)) return;
      if (window.wwCache) {
        window.wwCache.set(WT.cacheKey('trades', 'all'), userId, jid, res.data);
        window.wwCache.set('trades', userId, jid, WT.filterScope(res.data, 'live'));
      }
      if (allTrades !== shown) return;   // sayfa bu arada yeniden yüklendi: o kendi listesini taşıyor
      allTrades = res.data;
      applyFiltersAndSort();
    } catch (e) { /* sessiz */ }
  }

  async function loadTrades(userId) {
    var jid = window.journal ? window.journal.getActiveJournalId() : null;
    if (!jid && window.journal && typeof window.journal.ensureActiveJournal === 'function') {
      try {
        jid = await window.journal.ensureActiveJournal(userId);
      } catch (e) { }
    }

    // Varsayılan kaynak filtresi = defterin trade_scope ayarı (elle yapılan seçim bu oturumda önceliklidir)
    try { if (jid && window.WwTrades.resolveJournalScope) await window.WwTrades.resolveJournalScope(jid); } catch (e) {}
    scopeFilter = resolveScopeFilter(jid);
    try { var scopeSel = safeEl('scope-filter'); if (scopeSel) scopeSel.value = scopeFilter; } catch (e) {}

    // Bu sayfa TÜM kapsamları çeker (Canlı / Backtest / Tümü süzgeci + düzenleme). Karışık liste yalnızca
    // 'trades@all' anahtarında tutulur (cache.js: çapraz beslenmez); 'trades' anahtarına canlı alt küme yazılır.
    var WT = window.WwTrades;
    var ALL_KEY = WT.cacheKey('trades', 'all');

    // ⚡ SWR Önbellek Kontrolü: Varsa hemen önbellekten dön (0ms gecikme)
    if (typeof window !== 'undefined' && window.wwCache) {
      var cachedTrades = window.wwCache.get(ALL_KEY, userId, jid, TRADES_COLS.split(','));
      if (cachedTrades && cachedTrades.length > 0) {
        revalidateTrades(userId, jid, cachedTrades);   // önbellek bayat olabilir (başka sekmede/sayfa değişirken yazılan senkron)
        return cachedTrades;
      }
    }

    try {
      var res = await WT.fetchAll({
        userId: userId,
        journalId: jid,
        columns: TRADES_COLS,
        scope: 'all',
        ascending: false,
        unassignedFallback: !!jid
      });
      if (res.error) {
        showToast(_t('common.load_error') + res.error.message, 'error');
        return [];
      }
      var result = res.data;

      // ⚡ Sonucu önbelleğe kaydet
      if (typeof window !== 'undefined' && window.wwCache) {
        window.wwCache.set(ALL_KEY, userId, jid, result);                           // karışık: yalnızca bu sayfa
        window.wwCache.set('trades', userId, jid, WT.filterScope(result, 'live'));  // canlı: diğer sayfalarla paylaşılır
      }

      return result;
    } catch (e) {
      console.error('trades.js loadTrades catch hatası:', e);
      return [];
    }
  }

  // ============================================================
  // DEĞİŞİKLİK 2: MOBİL FİLTRE BOTTOM SHEET
  // ============================================================
  function initMobileFilterSheets() {
    var overlay = safeEl('mobile-filter-overlay');
    var sheet = safeEl('mobile-filter-sheet');
    var optionsEl = safeEl('mobile-filter-options');
    var titleEl = safeEl('mobile-filter-title');
    var chips = document.querySelectorAll('.mobile-filter-chip');

    if (!overlay || !sheet || !optionsEl || !titleEl) return;

    var FILTER_MAP = {
      scope: { selectId: 'scope-filter', titleKey: 'trades.scope_title', fallbackTitle: 'Kaynak' },
      sort: { selectId: 'sort-select', titleKey: 'trades.sort_title', fallbackTitle: 'Sıralama' },
      dir: { selectId: 'dir-filter', titleKey: 'trades.filter_title', fallbackTitle: 'Yön' },
      result: { selectId: 'result-filter', titleKey: 'trades.result_title', fallbackTitle: 'Sonuç' },
      date: { selectId: 'date-filter', titleKey: 'trades.date_title', fallbackTitle: 'Tarih' },
      symbol: { selectId: 'symbol-filter', titleKey: 'trades.symbol_title', fallbackTitle: 'Sembol' },
      strategy: { selectId: 'strategy-filter', titleKey: 'trades.strategy_title', fallbackTitle: 'Strateji' }
    };

    function getOptionText(opt) {
      return (opt.textContent || '').trim();
    }

    function syncChipLabels() {
      chips.forEach(function(chip) {
        var key = chip.dataset.filter;
        var cfg = FILTER_MAP[key];
        if (!cfg) return;
        var sel = document.getElementById(cfg.selectId);
        if (!sel) return;
        var selectedOpt = sel.options[sel.selectedIndex];
        var txt = selectedOpt ? getOptionText(selectedOpt) : '';
        var span = chip.querySelector('.mobile-filter-chip-text');
        if (span && txt) span.textContent = txt;
      });
    }

    function openSheet(key) {
      var cfg = FILTER_MAP[key];
      if (!cfg) return;
      var sel = document.getElementById(cfg.selectId);
      if (!sel) return;

      var titleText = _t(cfg.titleKey) || cfg.fallbackTitle;
      titleEl.textContent = titleText;

      optionsEl.innerHTML = '';
      Array.prototype.forEach.call(sel.options, function(opt) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mobile-filter-option';
        btn.dataset.value = opt.value;
        btn.textContent = getOptionText(opt);
        if (opt.value === sel.value) btn.classList.add('selected');
        btn.addEventListener('click', function() {
          sel.value = opt.value;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
          syncChipLabels();
          closeSheet();
        });
        optionsEl.appendChild(btn);
      });

      overlay.classList.add('active');
      sheet.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function closeSheet() {
      overlay.classList.remove('active');
      sheet.classList.remove('active');
      document.body.style.overflow = '';
    }

    chips.forEach(function(chip) {
      chip.addEventListener('click', function() {
        openSheet(chip.dataset.filter);
      });
    });

    overlay.addEventListener('click', closeSheet);

    ['scope-filter', 'sort-select', 'dir-filter', 'result-filter', 'date-filter', 'symbol-filter', 'strategy-filter'].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('change', syncChipLabels);
    });

    PAGE.on(document, 'keydown', function(e) {
      if (e.key === 'Escape' && sheet.classList.contains('active')) {
        closeSheet();
      }
    });

    syncChipLabels();
    setTimeout(syncChipLabels, 300);
    setTimeout(syncChipLabels, 800);

    if (typeof i18n !== 'undefined' && i18n.onChange) {
      i18n.onChange(function() {
        setTimeout(syncChipLabels, 80);
      });
    }

    PAGE.on(window, 'resize', function() {
      if (window.innerWidth > 768 && sheet.classList.contains('active')) {
        closeSheet();
      }
    });
  }

  // ============================================================
  // INIT
  // ============================================================
  
  async function initTrades() {
    try {
      showTableSkeleton();
      
      if (typeof requireAuth !== 'function') {
        wwLog.warn('⚠️ requireAuth fonksiyonu bulunamadı, script.js yüklenmemiş olabilir.');
        hideTableSkeleton();
        return;
      }
      
      var user = await requireAuth();
      if (!user) {
        hideTableSkeleton();
        return;
      }

  if (!window.journal) {
    if (typeof wwLog !== 'undefined') wwLog.warn('journal.js henüz yüklenmedi, atlanıyor');
    return;
  }
  await window.journal.ensureActiveJournal(user.id);
      
      if (typeof isAdmin === 'function' && isAdmin(user)) {
        var adminLink = safeEl('admin-link');
        var adminLinkMobile = safeEl('admin-link-mobile');
        if (adminLink) adminLink.style.display = 'inline';
        if (adminLinkMobile) adminLinkMobile.style.display = 'block';
      }
      
      await loadStrategyNames();
      
      try {
        await updatePlanBadge();
      } catch (e) {}

      try {
          if (typeof updateOvertradeBell === 'function') {
              await updateOvertradeBell();
          }
      } catch(e) {
          wwLog.warn('Over-Trade bildirimi kontrol edilemedi:', e);
      }
      
      if (typeof sb === 'undefined') {
        console.error('❌ sb (Supabase) tanımlı değil!');
        var wrap = safeEl('table-wrap');
        if (wrap) wrap.innerHTML = '<p style="color:var(--red);text-align:center;padding:2rem;">' + _t('common.db_connection_error') + '</p>';
        hideTableSkeleton();
        return;
      }
      
      var tradesData = await loadTrades(user.id);
      if (tradesData === null) {
        hideTableSkeleton();
        return;
      }
      
      allTrades = tradesData;
      loadEditHistory();
      totalItems = allTrades.length;
      totalPages = Math.ceil(totalItems / PAGE_SIZE) || 1;
      currentPage = 1;
      
      // ⚠️ Arayüz dinleyicileri YALNIZCA BİR KEZ bağlanır. 'trade-saved' olayı initTrades()'i yeniden
      // çalıştırıyor; eskiden her çalıştırmada kaydet/toplu-sil/filtre/Escape/i18n dinleyicileri tekrar
      // ekleniyordu ve N. düzenlemede N kez güncelleme, toast ve yeniden yükleme oluyordu.
      // İşaret, sayfaya özel statik bir elemanın üzerinde tutulur (SPA ile DOM yenilenince sıfırlanır).
      var uiMarker = safeEl('modal-save');
      var uiAlreadyBound = !!(uiMarker && uiMarker.__wwTradesUiBound);
      if (!uiAlreadyBound) {
        if (uiMarker) uiMarker.__wwTradesUiBound = true;
        var sortSelect = safeEl('sort-select');
        if (sortSelect) {
          sortSelect.addEventListener('change', function() {
            currentPage = 1;
            applyFiltersAndSort();
          });
        }
      
        var dirFilter = safeEl('dir-filter');
        if (dirFilter) {
          dirFilter.addEventListener('change', function() {
            currentPage = 1;
            applyFiltersAndSort();
          });
        }
      
        var resultFilter = safeEl('result-filter');
        if (resultFilter) {
          resultFilter.addEventListener('change', function() {
            currentPage = 1;
            applyFiltersAndSort();
          });
        }

        var scopeSelect = safeEl('scope-filter');
        if (scopeSelect) {
          scopeSelect.value = scopeFilter;
          scopeSelect.addEventListener('change', function() {
            scopeFilter = window.WwTrades.normScope(this.value);
            saveScope(scopeFilter);
            currentPage = 1;
            applyFiltersAndSort();
          });
        }

        // Tarih / sembol / strateji filtreleri, özel aralık, arama, temizle, CSV
        ['date-filter', 'symbol-filter', 'strategy-filter', 'date-from', 'date-to'].forEach(function(id) {
          var fe = safeEl(id);
          if (!fe) return;
          fe.addEventListener('change', function() {
            if (id === 'date-filter' && this.value === 'custom') {
              syncClearFiltersBtn();
              var from = safeEl('date-from');
              if (from && !from.value) { try { from.focus(); if (from.showPicker) from.showPicker(); } catch (e) {} }
            }
            currentPage = 1;
            applyFiltersAndSort();
          });
        });
        var searchInput = safeEl('trade-search');
        if (searchInput) {
          var searchTimer = null;
          searchInput.addEventListener('input', function() {
            var v = this.value;
            clearTimeout(searchTimer);
            searchTimer = setTimeout(function() {
              searchQuery = v;
              currentPage = 1;
              applyFiltersAndSort();
            }, 150);
          });
          searchInput.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && this.value) { e.stopPropagation(); this.value = ''; searchQuery = ''; currentPage = 1; applyFiltersAndSort(); }
          });
        }
        var clearBtn = safeEl('clear-filters');
        if (clearBtn) clearBtn.addEventListener('click', clearFilters);
        var exportBtn = safeEl('export-csv');
        if (exportBtn) exportBtn.addEventListener('click', exportCsv);
      
        var editInstrument = safeEl('edit-instrument');
        if (editInstrument) {
          editInstrument.addEventListener('change', function() {
            var customWrap = safeEl('edit-custom-wrap');
            if (customWrap) customWrap.style.display = this.value === 'other' ? 'flex' : 'none';
          });
        }
      
        var cancelBtn = safeEl('modal-cancel');
        if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
      
        var bulkCancel = safeEl('bulk-cancel');
        if (bulkCancel) bulkCancel.addEventListener('click', closeBulkModal);
      
        var bulkDeleteBtn = safeEl('bulk-delete-btn');
        if (bulkDeleteBtn) bulkDeleteBtn.addEventListener('click', bulkDelete);
      
        var bulkConfirm = safeEl('bulk-confirm');
        if (bulkConfirm) bulkConfirm.addEventListener('click', confirmBulkDelete);
      
        var selClear = safeEl('sel-clear-btn');
        if (selClear) {
          selClear.addEventListener('click', function() {
            selectedTrades.clear();
            document.querySelectorAll('.trade-checkbox').forEach(function(cb) { cb.checked = false; });
            updateSelBar();
          });
        }
      
        var editModal = safeEl('edit-modal');
        if (editModal) {
          editModal.addEventListener('click', function(e) {
            if (e.target === this) closeModal();
          });
        }
      
        var delModal = safeEl('del-modal');
        if (delModal) {
          delModal.addEventListener('click', function(e) {
            if (e.target === this) closeDelModal();
          });
        }
        var delCancel = safeEl('del-cancel');
        if (delCancel) delCancel.addEventListener('click', closeDelModal);
        var delConfirm = safeEl('del-confirm');
        if (delConfirm) delConfirm.addEventListener('click', confirmDeleteTrade);
        var editClose = safeEl('edit-close');
        if (editClose) editClose.addEventListener('click', closeModal);

        var bulkModal = safeEl('bulk-modal');
        if (bulkModal) {
          bulkModal.addEventListener('click', function(e) {
            if (e.target === this) closeBulkModal();
          });
        }
      
        PAGE.on(document, 'keydown', function(e) { 
          if (e.key === 'Escape') { 
            closeModal(); 
            closeBulkModal(); 
            closeDelModal();
          } 
        });
      
        var saveBtn = safeEl('modal-save');
        if (saveBtn) {
          saveBtn.addEventListener('click', async function() {
            var id = safeEl('edit-id')?.value;
            var btOriginal = findTrade(id);
            if (btOriginal && isBacktestRow(btOriginal)) {
              await saveTradeMeta(id, 'backtest');
              return;
            }
            if (btOriginal && isBrokerRow(btOriginal)) {
              await saveTradeMeta(id, 'broker');
              return;
            }
            var instrument = safeEl('edit-instrument')?.value;
            var symbol = safeEl('edit-symbol')?.value.trim().toUpperCase();
            var direction = safeEl('edit-direction')?.value;
            var lot = parseFloat(safeEl('edit-lot')?.value);
            var entry = parseFloat(safeEl('edit-entry')?.value);
            var exit = parseFloat(safeEl('edit-exit')?.value) || null;
            var sl = parseFloat(safeEl('edit-sl')?.value) || null;
            var tp = parseFloat(safeEl('edit-tp')?.value) || null;
            var commission = parseFloat(safeEl('edit-commission')?.value) || 0;
            var swap = parseFloat(safeEl('edit-swap')?.value) || 0;
            var tradeDate = safeEl('edit-date')?.value;
            var editDateEl = safeEl('edit-date');
            if (editDateEl && tradeDate && tradeDate === editDateEl.dataset.shownKey && editDateEl.dataset.originalDate) {
              tradeDate = editDateEl.dataset.originalDate;   // tarih değişmedi: saati koru
            }
            var notes = safeEl('edit-notes')?.value.trim();
            var strategyId = safeEl('edit-strategy')?.value || null;
            var errEl = safeEl('edit-err');
            if (errEl) errEl.style.display = 'none';
          
            var mult = 100000;
            if (typeof INSTRUMENT_MULTIPLIERS !== 'undefined' && INSTRUMENT_MULTIPLIERS[instrument]) {
              mult = INSTRUMENT_MULTIPLIERS[instrument];
            }
            if (instrument === 'other') {
              mult = parseFloat(safeEl('edit-multiplier')?.value);
              if (!mult || isNaN(mult)) { 
                if (errEl) {
                  errEl.textContent = _t('trades.custom_multiplier_required');
                  errEl.style.display = 'block';
                }
                return; 
              }
            }
            // fiyatsız, yalnızca K/Z'siyle kaydedilmiş işlem (WwMetrics.isClosed): fiyat yazılmadıkça sonucu korunur
            var editedTrade = allTrades.find(function(x) { return x.id === id; });
            var resultOnly = !!editedTrade && editedTrade.entry_price == null && editedTrade.pnl != null && !(entry && exit);
            if (!symbol || !direction || !lot || (!entry && !resultOnly) || !tradeDate) {
              if (errEl) {
                errEl.textContent = _t('trades.required_fields');
                errEl.style.display = 'block';
              }
              return; 
            }
          
            // ── PnL koruma mantığı ──────────────────────────────
            var originalTrade = allTrades.find(function(x) { return x.id === id; });
            var storedPnl = originalTrade ? parseFloat(originalTrade.pnl) : NaN;
            var pnl, recalculated = false;
            var gross_pnl = originalTrade ? originalTrade.gross_pnl : null;

            var entryUnchanged  = originalTrade && (parseFloat(originalTrade.entry_price) === entry);
            var exitUnchanged   = originalTrade && ((originalTrade.exit_price === null && exit === null) ||
                                                     (parseFloat(originalTrade.exit_price) === exit));
            var lotUnchanged    = originalTrade && (parseFloat(originalTrade.lot) === lot);
            var dirUnchanged    = originalTrade && (originalTrade.direction === direction);
            var commUnchanged   = originalTrade && ((parseFloat(originalTrade.commission) || 0) === commission);
            var swapUnchanged   = originalTrade && ((parseFloat(originalTrade.swap) || 0) === swap);

            if (originalTrade && originalTrade.pnl !== null && originalTrade.pnl !== undefined &&
                !isNaN(storedPnl) && resultOnly) {
              pnl = storedPnl;
            } else if (originalTrade && originalTrade.pnl !== null && originalTrade.pnl !== undefined &&
                !isNaN(storedPnl) && entryUnchanged && exitUnchanged && lotUnchanged && dirUnchanged && commUnchanged && swapUnchanged) {
              pnl = storedPnl;
            } else if (exit) {
              recalculated = true;
              var raw = window.calcPnL(entry, exit, lot, direction, 'other', mult);
              var curr = (typeof window.getCurrencySymbol === 'function' ? window.getCurrencySymbol() : '') || localStorage.getItem('ww_currency') || '$';
              var gross = ((curr === '€' || curr === 'EUR') && /^EURUSD/.test(String(symbol).toUpperCase().replace(/[^A-Z]/g, '')) && exit > 0) ? (raw / exit) : raw;
              gross_pnl = parseFloat(gross.toFixed(2));
              pnl = parseFloat((gross_pnl - commission + swap).toFixed(2));
            } else {
              pnl = null;
              gross_pnl = null;
            }
            // ─────────────────────────────────────────────────────
          
            var rr = (sl && tp) ? parseFloat(window.calcRR(entry, sl, tp, direction)) : null;
          
            try {
              if (typeof sb === 'undefined') {
                showToast(_t('common.db_connection_error'), 'error');
                return;
              }
              var patch = changedEditFields(originalTrade, {
                instrument: instrument, symbol: symbol, direction: direction, lot: lot,
                entry_price: isNaN(entry) ? null : entry, exit_price: exit,
                stop_loss: sl, take_profit: tp,
                gross_pnl: gross_pnl, commission: commission, swap: swap,
                trade_date: tradeDate, notes: notes || null,
                pnl: pnl, rr_ratio: rr, multiplier: mult, strategy_id: strategyId
              });
              // Çarpan yalnızca K/Z hesabında kullanılır: K/Z yeniden hesaplanmadıysa ve enstrüman aynıysa yazılmaz
              // ('other' hariç: orada kullanıcı çarpanı kendisi girer)
              if (!recalculated && instrument !== 'other' && !('instrument' in patch)) delete patch.multiplier;
              var error = null;
              if (Object.keys(patch).length) {
                error = (await sb.from('trades').update(patch).eq('id', id)).error;
              }
            
              if (error) {
                if (errEl) {
                  errEl.textContent = _t('trades.update_error') + error.message;
                  errEl.style.display = 'block';
                }
                return;
              }
            
              var idx = allTrades.findIndex(function(x) { return x.id === id; });
              if (idx > -1) {
                // Object.assign: platform_source (ör. 'ctrader') ve diğer kolonlar korunur
                allTrades[idx] = Object.assign({}, allTrades[idx], {
                  id: id, instrument: instrument, symbol: symbol, direction: direction, lot: lot,
                  entry_price: isNaN(entry) ? null : entry, exit_price: exit, stop_loss: sl, take_profit: tp,
                  gross_pnl: gross_pnl, commission: commission, swap: swap,
                  trade_date: tradeDate, notes: notes, pnl: pnl, rr_ratio: rr,
                  multiplier: mult, strategy_id: strategyId
                });
              }
            
              showToast(_t('trades.updated'));
              closeModal();
              applyFiltersAndSort();
              try { window.dispatchEvent(new CustomEvent('trade-saved')); } catch(e) {}
            } catch (e) {
              console.error('Save hatası:', e);
              showToast(_t('common.unexpected_error'), 'error');
            }
          });
        }
      
        if (typeof i18n !== 'undefined' && i18n.onChange) {
          i18n.onChange(function() {
            updateSelBar();
            renderPagination();
          });
        }
      
        if (typeof applyDecimalFix === 'function') {
          applyDecimalFix(['edit-lot','edit-entry','edit-exit','edit-sl','edit-tp','edit-multiplier']);
        }

        initMobileFilterSheets();
      }
      
      applyFiltersAndSort();
      
    } catch (e) {
      console.error('Trades init error:', e);
      hideTableSkeleton();
    }
  }

  // ============================================================
  // DEĞİŞİKLİK 3: Breakpoint geçişinde otomatik yeniden render
  // ============================================================
  (function listenBreakpointChanges() {
    var resizeTimer;
    PAGE.on(window, 'resize', function() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function() {
        var nowMobile = window.innerWidth <= 768;
        if (nowMobile !== _lastIsMobile) {
          _lastIsMobile = nowMobile;
          if (allTrades && allTrades.length) {
            applyFiltersAndSort();
          }
        }
      }, 200);
    });
  })();

  // ============================================================
  // DOM READY
  // ============================================================
  
  function startTrades() {
    if (typeof lucide !== 'undefined') {
      var tradeIcons = document.querySelectorAll('.trades-page [data-lucide]');
      if (tradeIcons.length > 0) {
        lucide.createIcons();
      }
    }
    
    initTrades();
  }

  var loadTradesExport = async function() {
    if (window.wwCache) {
      window.wwCache.invalidate('trades');
    }
    await initTrades();
  };
  window.loadTrades = loadTradesExport;
  PAGE.onLeave(function() {
    if (window.loadTrades === loadTradesExport) delete window.loadTrades;
  });

  PAGE.on(window, 'trade-saved', function() {
    if (window.wwCache) {
      window.wwCache.invalidate('trades');
    }
    if (typeof window.loadTrades === 'function') {
      window.loadTrades();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startTrades);
  } else {
    startTrades();
  }

})();

wwLog.log('✅ trades.js yüklendi! (DEĞİŞİKLİK 1+2+3 + tam i18n + PnL fix uygulandı)');
window.wwPage.current().on(document, 'journal-changed', () => {
  if (window.__wj_journal_transitioning) return;
  window.location.reload();
});