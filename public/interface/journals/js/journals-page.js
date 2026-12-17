// ============================================================
// JOURNALS (HESAPLAR) SAYFASI — sayfa script'i (journals-page.js)
// ============================================================
// Eskiden src/pages/journals.astro içinde satır içi <script is:inline> bloğuydu; HTML küçülsün, kod küçültülsün (minify)
// ve kalıcı önbelleğe (immutable, ?v=<içerik hash'i>) girsin diye buraya AYNEN taşındı.
// Sayfada bloğun eski yerinde yüklenir: <script src="/interface/journals/js/journals-page.js" is:inline data-page-script>.
// defer/async YOK: engelleyici klasik script olarak satır içiyle aynı anda çalışır (üstündeki DOM hazır, defer
// script'ler henüz çalışmadı). Üst seviye adlar global kalır (minify üst seviyeyi yeniden adlandırmaz).
// data-page-script ŞART: SPA router (SpaRouter.astro) bu dosyayı sayfaya her girişte yeniden çalıştırır, satır içi
// script'ler gibi. Bu yüzden üst seviyede const/let/class YAZMAYIN (ikinci girişte "already declared" hatası);
// var / function kullanın (tests/page-scripts.test.js kontrol eder).
// ============================================================
  // SPA: bu script'in global dinleyicileri sayfadan çıkınca kaldırılır (BaseHead.astro → wwPage)
  var JOURNALS_PAGE = window.wwPage.current();

  var i18n = window.i18n || {
    t: function(k, params) {
      if (window.i18n && typeof window.i18n.t === 'function') {
        return window.i18n.t(k, params);
      }
      return k;
    }
  };
  var COLORS = ['#7c6dfa','#22c55e','#ef4444','#f59e0b','#3b82f6','#ec4899','#14b8a6','#f97316'];

  // ---- cTrader kartı: bakiye + son senkron gösterimi ----
  var CT_CURRENCY_SYMBOLS = { USD: '$', EUR: '€', GBP: '£', TRY: '₺', JPY: '¥', AUD: 'A$', CAD: 'C$', CHF: 'CHF ', PLN: 'zł ', RUB: '₽' };

  // Bakiye, hesabın KENDİ para biriminde gösterilir (PnL gibi tr-TR biçimi: 12.337,79). Birim bilinmiyorsa uygulama sembolü.
  // i18n yardımcıları: anahtar yoksa yedek metin; pencerenin tüm metinleri seçili dile göre gelir
  function jt(key, fallback, params) {
    // yedek metindeki {x} yer tutucuları da doldurulur (çeviri henüz yüklenmemişken "{time}" ekrana çıkmasın)
    function fill(s) {
      if (typeof s !== 'string' || !params) return s;
      for (var k in params) s = s.split('{' + k + '}').join(String(params[k]));
      return s;
    }
    try {
      var v = window.i18n ? window.i18n.t(key, params) : key;
      return (v && v !== key) ? v : fill(fallback);
    } catch (e) { return fill(fallback); }
  }
  function uiLocale() {
    var l = window.i18n && window.i18n.getCurrentLanguage ? window.i18n.getCurrentLanguage() : 'tr';
    return l === 'en' ? 'en-GB' : (l === 'de' ? 'de-DE' : 'tr-TR');
  }
  function hoursText(v) { return jt('journal.wiz.hours', (v > 0 ? '+' + v : v) + ' saat', { n: (v > 0 ? '+' + v : String(v)) }); }

  function formatAccountBalance(value, code) {
    var num = Number(value);
    if (!isFinite(num)) return '—';
    var c = String(code || '').toUpperCase();
    var crypto = (c === 'BTC' || c === 'ETH');
    var txt = Math.abs(num).toLocaleString((window.WwTime && window.WwTime.numLocale ? window.WwTime.numLocale() : 'tr-TR'), { minimumFractionDigits: 2, maximumFractionDigits: crypto ? 8 : 2 });
    var sign = num < 0 ? '-' : '';
    if (!c) {
      var sym = '$';
      try { sym = localStorage.getItem('ww_currency') || '$'; } catch (e) {}
      return sign + sym + txt;
    }
    if (CT_CURRENCY_SYMBOLS[c]) return sign + CT_CURRENCY_SYMBOLS[c] + txt;
    return sign + txt + ' ' + c;
  }

  function relativeTimeTr(iso) {
    var t = new Date(iso).getTime();
    if (!isFinite(t)) return '';
    var sec = Math.max(0, Math.round((Date.now() - t) / 1000));
    if (sec < 60) return 'az önce';
    var min = Math.floor(sec / 60);
    if (min < 60) return min + ' dk önce';
    var hr = Math.floor(min / 60);
    if (hr < 24) return hr + ' sa önce';
    return Math.floor(hr / 24) + ' gün önce';
  }

  // Mutlak zaman (kullanıcının Ayarlar > Görünüm saat dilimine göre)
  function absoluteTime(iso) {
    try {
      if (window.WwTime && typeof window.WwTime.formatDateTime === 'function') {
        var out = window.WwTime.formatDateTime(iso);
        if (out) return out;
      }
    } catch (e) {}
    var d = new Date(iso);
    return isFinite(d.getTime()) ? d.toLocaleString() : '';
  }
  
  var journalsData = [];
  var isPro = false;
  var deleteId = null;
  var currentModalMode = 'create';
  
  function getSelectedStartingBalance() {
    var balSel = document.getElementById('prop-balance-select');
    var customBal = document.getElementById('prop-custom-balance');
    if (!balSel) return 100000;
    if (balSel.value === 'custom') {
      var cv = Number(customBal && customBal.value);
      return cv > 0 ? cv : 100000;
    }
    var bv = Number(balSel.value);
    return bv > 0 ? bv : 100000;
  }

  function populatePropTemplates() {
    var sel = document.getElementById('prop-template-select');
    if (!sel || !window.PropTemplates) return;
    sel.innerHTML = '';
    var templates = window.PropTemplates.getPropTemplates();
    var groups = [
      { key: 'forex', label: jt('prop.cat_forex', 'Forex / CFD Prop Firms') },
      { key: 'futures', label: jt('prop.cat_futures', 'Futures Prop Firms') },
      { key: 'custom', label: jt('prop.cat_custom', 'Özel / Custom') }
    ];
    groups.forEach(function(g) {
      var list = templates.filter(function(t) { return (t.category || 'forex') === g.key; });
      if (!list.length) return;
      var grp = document.createElement('optgroup');
      grp.label = g.label;
      list.forEach(function(tmpl) {
        var opt = document.createElement('option');
        opt.value = tmpl.key;
        opt.textContent = tmpl.name;
        grp.appendChild(opt);
      });
      sel.appendChild(grp);
    });
  }

  function populatePropBalances(tmpl, preserveBal) {
    var balSel = document.getElementById('prop-balance-select');
    var customBal = document.getElementById('prop-custom-balance');
    if (!balSel) return;
    var balances = (tmpl && Array.isArray(tmpl.starting_balances) && tmpl.starting_balances.length)
      ? tmpl.starting_balances
      : [5000, 10000, 25000, 50000, 100000, 200000];
    var isCustomSelected = balSel.value === 'custom';
    balSel.innerHTML = '';
    balances.forEach(function(amt) {
      var opt = document.createElement('option');
      opt.value = String(amt);
      opt.textContent = Number(amt).toLocaleString('en-US') + ' $';
      balSel.appendChild(opt);
    });
    var customOpt = document.createElement('option');
    customOpt.value = 'custom';
    customOpt.setAttribute('data-i18n', 'prop.custom_amount');
    customOpt.textContent = jt('prop.custom_amount', 'Özel Tutar...');
    balSel.appendChild(customOpt);

    if (isCustomSelected && preserveBal > 0) {
      balSel.value = 'custom';
      if (customBal) {
        customBal.style.display = 'block';
        customBal.value = String(preserveBal);
      }
      return;
    }

    var nextBal = null;
    if (preserveBal && balances.indexOf(Number(preserveBal)) !== -1) {
      nextBal = Number(preserveBal);
    } else if (balances.indexOf(100000) !== -1) {
      nextBal = 100000;
    } else if (balances.indexOf(50000) !== -1) {
      nextBal = 50000;
    } else {
      nextBal = balances[0];
    }
    balSel.value = String(nextBal);
    if (customBal) customBal.style.display = 'none';
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getSelectedPhase() {
    var tmplSel = document.getElementById('prop-template-select');
    var phaseSel = document.getElementById('prop-phase-select');
    if (!tmplSel || !phaseSel || !window.PropTemplates) return null;
    var tmpl = window.PropTemplates.getPropTemplate(tmplSel.value);
    if (!tmpl || !tmpl.phases) return null;
    var pIdx = parseInt(phaseSel.value, 10) || 0;
    return tmpl.phases.find(function(p) { return p.phase_index === pIdx; }) || tmpl.phases[0];
  }

  function syncAdvancedRulesInputs(phaseRules) {
    if (!phaseRules) return;
    var targetEl = document.getElementById('prop-rule-target');
    var dailyEl = document.getElementById('prop-rule-daily');
    var dailyBaseEl = document.getElementById('prop-rule-daily-base');
    var maxEl = document.getElementById('prop-rule-max');
    var maxTypeEl = document.getElementById('prop-rule-max-type');
    var minDaysEl = document.getElementById('prop-rule-min-days');
    var consistencyEl = document.getElementById('prop-rule-consistency');

    if (targetEl) targetEl.value = (phaseRules.profit_target_pct !== null && phaseRules.profit_target_pct !== undefined) ? phaseRules.profit_target_pct : '';
    if (dailyEl) dailyEl.value = (phaseRules.daily_loss_limit_pct !== null && phaseRules.daily_loss_limit_pct !== undefined && phaseRules.daily_loss_limit_pct !== '') ? phaseRules.daily_loss_limit_pct : '';
    if (dailyBaseEl) dailyBaseEl.value = phaseRules.daily_loss_amount_base || 'initial_balance';
    if (maxEl) maxEl.value = (phaseRules.max_loss_limit_pct !== null && phaseRules.max_loss_limit_pct !== undefined) ? phaseRules.max_loss_limit_pct : 10;
    if (maxTypeEl) maxTypeEl.value = phaseRules.max_loss_type || 'static';
    if (minDaysEl) minDaysEl.value = (phaseRules.min_trading_days !== null && phaseRules.min_trading_days !== undefined) ? phaseRules.min_trading_days : 0;
    if (consistencyEl) {
      var cPct = (phaseRules.consistency_rule && phaseRules.consistency_rule.enabled) ? phaseRules.consistency_rule.max_single_day_profit_pct : '';
      consistencyEl.value = cPct || '';
    }
    // haber kuralı: şablonlarda yok (firmaların kuralı değişiyor, üye kendisi yazar); şablon değişince silinmez
    var newsEl = document.getElementById('prop-rule-news');
    if (newsEl && phaseRules.news_rule !== undefined) {
      newsEl.value = (phaseRules.news_rule && phaseRules.news_rule.enabled && phaseRules.news_rule.minutes) ? phaseRules.news_rule.minutes : '';
    }
    checkIsCustomized();
  }
  // "Haber kuralı (dk)": 1-30 dakika = haberden o kadar önce ve sonra işlem yok; boş / 0 = kural yok
  function readNewsRule() {
    var v = Math.round(Number(document.getElementById('prop-rule-news')?.value));
    return v >= 1 && v <= 30 ? { enabled: true, minutes: v } : { enabled: false, minutes: null };
  }

  // Saat dilimi seçimi "tz|saat" taşıyabilir: America/New_York|17 = işlem günü 17:00 New York'ta başlar (forex günü ve
  // ABD yaz saatine uyan UTC+2/+3 MT5 sunucu saati), America/New_York|18 ve America/Chicago|17 = futures. Kayıtta tz
  // reset_tz'ye, saat rules.reset_hour'a gider; şablonun saati yalnızca kendi saat dilimiyle birlikte uygulanır.
  function parseTzChoice(v) {
    var m = /^(.+)\|(\d{1,2})$/.exec(String(v || ''));
    return m ? { tz: m[1], hour: Number(m[2]) } : { tz: String(v || ''), hour: 0 };
  }
  function setTzChoice(sel, tz, hour) {
    if (!sel) return;
    var h = Number(hour) > 0 && Number(hour) < 24 ? Number(hour) : 0;
    var v = tz ? (h ? tz + '|' + h : tz) : '';
    if (v && !Array.from(sel.options).some(function (o) { return o.value === v; })) {
      var o = document.createElement('option');
      o.value = v;
      o.textContent = h ? tz + ' ' + (h < 10 ? '0' : '') + h + ':00' : tz;
      sel.appendChild(o);
    }
    sel.value = v;
  }

  function checkIsCustomized() {
    var tmplSel = document.getElementById('prop-template-select');
    var phaseSel = document.getElementById('prop-phase-select');
    var badge = document.getElementById('prop-customized-badge');
    if (!tmplSel || !phaseSel || !window.PropTemplates) return false;

    var tmplKey = tmplSel.value;
    var phaseIdx = parseInt(phaseSel.value, 10) || 0;
    var def = window.PropTemplates.getDefaultRules(tmplKey, phaseIdx, getSelectedStartingBalance());
    if (!def) return false;

    if (tmplKey === 'custom') {
      if (badge) badge.style.display = 'inline-block';
      return true;
    }

    var targetVal = document.getElementById('prop-rule-target')?.value;
    var curTarget = (targetVal === '' || targetVal === null) ? null : Number(targetVal);
    var dailyVal = document.getElementById('prop-rule-daily')?.value;
    var curDaily = (dailyVal === '' || dailyVal === null || dailyVal === undefined) ? null : Number(dailyVal);
    var curDailyBase = document.getElementById('prop-rule-daily-base')?.value;
    var curMax = Number(document.getElementById('prop-rule-max')?.value);
    var curMaxType = document.getElementById('prop-rule-max-type')?.value;
    var curMinDays = Number(document.getElementById('prop-rule-min-days')?.value);
    var conVal = document.getElementById('prop-rule-consistency')?.value;
    var curCon = conVal ? Number(conVal) : null;

    var defDaily = (def.daily_loss_limit_pct !== null && def.daily_loss_limit_pct !== undefined && def.daily_loss_limit_pct !== '') ? Number(def.daily_loss_limit_pct) : null;
    var defCon = (def.consistency_rule && def.consistency_rule.enabled) ? def.consistency_rule.max_single_day_profit_pct : null;

    var isDiff = (
      curTarget !== def.profit_target_pct ||
      curDaily !== defDaily ||
      curDailyBase !== def.daily_loss_amount_base ||
      curMax !== def.max_loss_limit_pct ||
      curMaxType !== def.max_loss_type ||
      curMinDays !== def.min_trading_days ||
      curCon !== defCon
    );

    if (badge) badge.style.display = isDiff ? 'inline-block' : 'none';
    return isDiff;
  }

  function onPropPhaseChange() {
    var phase = getSelectedPhase();
    if (!phase) return;

    // verified: false warning
    var unverifiedAlert = document.getElementById('prop-unverified-alert');
    if (unverifiedAlert) {
      unverifiedAlert.style.display = (phase.verified === false) ? 'flex' : 'none';
    }

    var tmplSel = document.getElementById('prop-template-select');
    var effective = (tmplSel && window.PropTemplates)
      ? (window.PropTemplates.getDefaultRules(tmplSel.value, phase.phase_index, getSelectedStartingBalance()) || phase)
      : phase;
    syncAdvancedRulesInputs(effective);
  }

  function onPropTemplateChange() {
    var tmplSel = document.getElementById('prop-template-select');
    var phaseSel = document.getElementById('prop-phase-select');
    var tzSel = document.getElementById('prop-reset-tz-select');
    var tzAlert = document.getElementById('prop-tz-required-alert');
    var estAlert = document.getElementById('prop-estimated-alert');

    if (!tmplSel || !window.PropTemplates) return;
    var tmplKey = tmplSel.value;
    var tmpl = window.PropTemplates.getPropTemplate(tmplKey);
    if (!tmpl) return;

    populatePropBalances(tmpl, getSelectedStartingBalance());

    // Phases
    phaseSel.innerHTML = '';
    (tmpl.phases || []).forEach(function(p) {
      var opt = document.createElement('option');
      opt.value = p.phase_index;
      opt.textContent = p.phase_name + (p.profit_target_pct ? ' ' + jt('prop.phase_target_suffix', '(%{pct} Hedef)', { pct: p.profit_target_pct }) : '');
      phaseSel.appendChild(opt);
    });

    // Reset timezone defaults & requirements
    if (tmpl.reset_tz_required) {
      if (tzAlert) tzAlert.style.display = 'flex';
      // FundedNext requires broker server timezone. Do not carry over fixed timezones; leave empty to force selection (Europe/Athens suggested in note).
      tzSel.value = '';
    } else {
      if (tzAlert) tzAlert.style.display = 'none';
      if (tmpl.reset_tz) {
        setTzChoice(tzSel, tmpl.reset_tz, tmpl.reset_hour);
      }
    }

    // Estimated rules alert (daily loss or max loss equity based)
    var hasEst = (tmpl.estimated_rules && tmpl.estimated_rules.length > 0);
    if (estAlert) estAlert.style.display = hasEst ? 'flex' : 'none';

    onPropPhaseChange();
    updateTimeShiftPreview();
  }

  // Başlangıç tarihi notu: prop kartı start_date'ten önceki işlemleri saymaz (prop-calculator.js).
  // Düzenlemede bu hesapta kaç işlemin dışarıda kaldığını söyler ve ilk işlem tarihine tek tıkla çeker.
  var startNoteTrades = { jid: null, list: null };
  var startNoteSeq = 0;
  async function updateStartDateNote(journalId) {
    var note = document.getElementById('prop-start-date-note');
    var textEl = document.getElementById('prop-start-date-note-text');
    var btn = document.getElementById('prop-start-date-note-btn');
    if (!note || !textEl || !btn) return;
    var seq = ++startNoteSeq;
    var jId = journalId || (document.getElementById('journal-id') ? document.getElementById('journal-id').value : null);
    var startDate = (document.getElementById('prop-start-date') || {}).value || '';
    if (!jId || !startDate || !window.WwTrades || !window.PropCalculator) { note.hidden = true; return; }

    if (startNoteTrades.jid !== jId) {
      try {
        var res = await window.WwTrades.fetchAll({ journalId: jId, columns: 'trade_date,entry_price,exit_price,pnl', scope: 'live', ascending: true });
        if (seq !== startNoteSeq) return;
        // Prop yalnızca kapanmış işlemleri sayar (prop-service.js ile aynı tanım)
        startNoteTrades = {
          jid: jId,
          list: res.error ? [] : (res.data || []).filter(function (t) { return window.WwMetrics.isClosed(t); })
        };
      } catch (e) {
        if (seq === startNoteSeq) note.hidden = true;
        return;
      }
    }

    var parsedShift = parseFloat((document.getElementById('prop-time-shift-num') || {}).value);
    var shift = isNaN(parsedShift) ? 0 : Math.min(14, Math.max(-14, parsedShift));
    var tzChoice = parseTzChoice((document.getElementById('prop-reset-tz-select') || {}).value);
    var tz = tzChoice.tz || 'UTC';
    var dayShift = tzChoice.hour > 0 ? 24 - tzChoice.hour : 0;   // gün reset saatinde başlar (prop-calculator.js ile aynı)
    var before = 0, first = null;
    startNoteTrades.list.forEach(function (t) {
      var d = null;
      try { d = window.PropCalculator.getPropTradeDate(t, shift + dayShift, tz); } catch (e) { }
      if (!d || d >= startDate) return;
      before++;
      if (!first || d < first) first = d;
    });
    if (seq !== startNoteSeq) return;
    if (!before) { note.hidden = true; return; }

    textEl.textContent = jt('prop.start_date_note', 'Bu tarihten önce bu hesapta {count} işlem var, prop takibinde sayılmıyor.', { count: before });
    var firstText = first;
    try {
      firstText = new Intl.DateTimeFormat(uiLocale(), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(first + 'T00:00:00Z'));
    } catch (e) { }
    btn.textContent = jt('prop.start_date_note_btn', 'İlk işlem tarihinden başlat ({date})', { date: firstText });
    btn.setAttribute('data-date', first);
    note.hidden = false;
  }

  async function updateTimeShiftPreview(journalId) {
    var previewList = document.getElementById('prop-time-shift-preview-list');
    var shiftEl = document.getElementById('prop-time-shift-num');
    var tzSel = document.getElementById('prop-reset-tz-select');
    if (!previewList) return;

    var parsedShift = parseFloat(shiftEl ? shiftEl.value : 0);
    var shiftHours = isNaN(parsedShift) ? 0 : Math.min(14, Math.max(-14, parsedShift));
    var targetTz = (tzSel && tzSel.value) ? parseTzChoice(tzSel.value).tz : 'UTC';

    // Başlıktaki {tz} yer tutucusu: data-i18n-params dil değişince de doldurulur
    var previewTitle = document.getElementById('prop-time-shift-preview-title');
    if (previewTitle) {
      previewTitle.setAttribute('data-i18n-params', JSON.stringify({ tz: targetTz }));
      previewTitle.textContent = jt('prop.time_shift_preview_title', 'Son 3 işlemin bu ayarla görünümü ({tz}):', { tz: targetTz });
    }

    var trades = [];
    var jId = journalId || (document.getElementById('journal-id') ? document.getElementById('journal-id').value : null);

    if (jId && window.wwCache) {
      var uId = (window.currentUser && window.currentUser.id) || (window.__wwUserProfile && window.__wwUserProfile.id);
      if (uId) {
        var previewCols = ['trade_date', 'pnl', 'platform_source'];
        var cached = window.wwCache.get('trades_dashboard', uId, jId, previewCols) || window.wwCache.get('trades', uId, jId, previewCols);
        if (cached && Array.isArray(cached) && cached.length > 0) {
          // Yalnızca canlı işlemler; önbellek listesi ASC ya da DESC olabilir -> tarihe göre en yeni 3
          // (eskiden DESC 'trades' listesinde slice(-3) EN ESKİ 3 işlemi gösteriyordu)
          trades = window.WwTrades.filterScope(cached, 'live').slice().sort(function (a, b) {
            return (Date.parse(b.trade_date) || 0) - (Date.parse(a.trade_date) || 0);
          }).slice(0, 3);
        }
      }
    }

    if (trades.length === 0 && jId && window.sb) {
      try {
        // Prop zaman kaydırma önizlemesi: yalnızca canlı işlemler
        var previewQuery = window.sb
          .from('trades')
          .select('trade_date, pnl, platform_source')
          .eq('journal_id', jId);
        var res = await window.WwTrades.applyScope(previewQuery, 'live')
          .order('trade_date', { ascending: false })
          .limit(3);
        if (res.data && res.data.length > 0) {
          trades = res.data;
        }
      } catch (e) {}
    }

    if (!trades || trades.length === 0) {
      var now = new Date();
      var shiftedSample = new Date(now.getTime() + (shiftHours * 3600000));
      var sampleStr;
      try {
        sampleStr = new Intl.DateTimeFormat(uiLocale(), {
          timeZone: targetTz,
          month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit'
        }).format(shiftedSample);
      } catch (e) {
        sampleStr = shiftedSample.toISOString().slice(11, 16);
      }
      previewList.innerHTML = `
        <div style="font-style:italic;color:var(--muted);">${jt('prop.time_shift_no_trades', 'Henüz işlem bulunmuyor.')} ${jt('prop.time_shift_sample', '(Örnek: şu anki saat {shift}h ➔ {sample} {tz})', { shift: (shiftHours >= 0 ? '+' + shiftHours : shiftHours), sample: sampleStr, tz: targetTz })}</div>
      `;
      return;
    }

    var html = '';
    trades.forEach(function(t) {
      var origDate = new Date(t.trade_date);
      var shiftedDate = new Date(origDate.getTime() + (shiftHours * 3600000));
      var shiftedFormatted;
      try {
        shiftedFormatted = new Intl.DateTimeFormat('tr-TR', {
          timeZone: targetTz,
          year: 'numeric', month: '2-digit', day: '2-digit',
          hour: '2-digit', minute: '2-digit'
        }).format(shiftedDate);
      } catch (e) {
        shiftedFormatted = shiftedDate.toISOString().replace('T', ' ').slice(0, 16);
      }
      var origRaw = String(t.trade_date).replace('T', ' ').slice(0, 16);
      html += `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:2px 0;">
          <span style="opacity:0.7;">${escapeHtml(origRaw)} (ham)</span>
          <span style="font-weight:600;color:var(--accent);">➔ ${escapeHtml(shiftedFormatted)} (${escapeHtml(targetTz)})</span>
        </div>
      `;
    });
    previewList.innerHTML = html;
  }

  function initModals() {
    var cGrid = document.getElementById('color-grid');
    COLORS.forEach(function(c) {
      var btn = document.createElement('div');
      btn.className = 'journal-color-btn';
      btn.style.backgroundColor = c;
      btn.dataset.color = c;
      btn.onclick = function() {
        document.querySelectorAll('.journal-color-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        syncColorHintDot();
      };
      cGrid.appendChild(btn);
    });
    
    // Prop template setup
    populatePropTemplates();

    var tmplSel = document.getElementById('prop-template-select');
    if (tmplSel) tmplSel.addEventListener('change', onPropTemplateChange);

    var phaseSel = document.getElementById('prop-phase-select');
    if (phaseSel) phaseSel.addEventListener('change', onPropPhaseChange);

    var tzSel = document.getElementById('prop-reset-tz-select');
    if (tzSel) {
      tzSel.addEventListener('change', function() { updateTimeShiftPreview(); updateStartDateNote(); });
    }

    var startDateEl = document.getElementById('prop-start-date');
    if (startDateEl) {
      if (window.WwDatePicker) window.WwDatePicker.attach(startDateEl);
      startDateEl.addEventListener('change', function() { updateStartDateNote(); });
    }
    var startNoteBtn = document.getElementById('prop-start-date-note-btn');
    if (startNoteBtn) {
      startNoteBtn.addEventListener('click', function() {
        var d = startNoteBtn.getAttribute('data-date');
        if (!d || !startDateEl) return;
        startDateEl.value = d;
        startDateEl.dispatchEvent(new Event('change', { bubbles: true }));
      });
    }

    var timeSlider = document.getElementById('prop-time-shift');
    var timeNum = document.getElementById('prop-time-shift-num');
    var timeDisplay = document.getElementById('prop-time-shift-display');
    if (timeSlider && timeNum) {
      function onTimeShiftInput(val) {
        var v = parseFloat(val);
        if (isNaN(v)) v = 0;
        if (v < -14) v = -14;
        if (v > 14) v = 14;
        timeSlider.value = v;
        timeNum.value = v;
        if (timeDisplay) timeDisplay.textContent = hoursText(v);
        updateTimeShiftPreview();
        updateStartDateNote();
      }
      timeSlider.addEventListener('input', function() { onTimeShiftInput(timeSlider.value); });
      timeNum.addEventListener('input', function() { onTimeShiftInput(timeNum.value); });
    }

    var advInputs = [
      'prop-rule-target', 'prop-rule-daily', 'prop-rule-daily-base',
      'prop-rule-max', 'prop-rule-max-type', 'prop-rule-min-days', 'prop-rule-consistency'
    ];
    advInputs.forEach(function(inpId) {
      var el = document.getElementById(inpId);
      if (el) el.addEventListener('input', checkIsCustomized);
    });

    var balSel = document.getElementById('prop-balance-select');
    var customBal = document.getElementById('prop-custom-balance');
    function onBalanceInputChange() {
      var badge = document.getElementById('prop-customized-badge');
      var wasCustom = badge && badge.style.display !== 'none';
      if (!wasCustom) {
        onPropPhaseChange();
      } else {
        checkIsCustomized();
      }
    }
    if (balSel) {
      balSel.addEventListener('change', function() {
        if (balSel.value === 'custom') {
          customBal.style.display = 'block';
          customBal.focus();
        } else {
          customBal.style.display = 'none';
        }
        onBalanceInputChange();
      });
    }
    if (customBal) {
      customBal.addEventListener('input', onBalanceInputChange);
    }

    var propToggle = document.getElementById('journal-prop-toggle');
    var propSection = document.getElementById('journal-prop-section');
    var inactiveCard = document.getElementById('prop-inactive-card');
    if (propToggle) {
      propToggle.addEventListener('change', async function() {
        if (propToggle.checked) {
          if (currentModalMode === 'create' && window.PropService) {
            try {
              var quota = await window.PropService.checkPropAccountQuota();
              if (!quota.canCreate) {
                var quotaWarn = document.getElementById('prop-quota-warning');
                if (quotaWarn) quotaWarn.style.display = 'flex';
                propToggle.checked = false;
                if (inactiveCard) inactiveCard.style.display = 'block';
                if (window.showToast) {
                  window.showToast(jt('prop.err_quota_reached', 'Prop hesabı kotasına ulaştın. ({count}/{limit})', { count: quota.count, limit: quota.limit }), 'warning');
                }
                return;
              }
            } catch (qErr) {}
          }
          propSection.classList.add('active');
          if (inactiveCard) inactiveCard.style.display = 'none';
          if (typeof lucide !== 'undefined') lucide.createIcons();
          updateTimeShiftPreview();
        } else {
          propSection.classList.remove('active');
          if (inactiveCard) inactiveCard.style.display = 'block';
        }
      });
    }
  }

  // Hangi işlemler görünsün? (journals.trade_scope: live | backtest | all)
  function getSelectedScope() {
    var r = document.querySelector('input[name="journal-trade-scope"]:checked');
    return r ? r.value : 'live';
  }
  function setSelectedScope(scope) {
    var v = (scope === 'backtest' || scope === 'all') ? scope : 'live';
    document.querySelectorAll('input[name="journal-trade-scope"]').forEach(function (r) { r.checked = (r.value === v); });
  }

  function getSelectedColor() {
    var active = document.querySelector('.journal-color-btn.active');
    return active ? active.dataset.color : COLORS[0];
  }

  // İkon seçimi kaldırıldı (hesabı artık renk noktası / bağlı logo temsil ediyor). `icon` sütunu geriye uyumluluk için
  // korunur: düzenlemede mevcut değeri, yeni hesapta 'folder' gönderilir.
  function getSelectedIcon() {
    var id = document.getElementById('journal-id')?.value;
    var cur = id ? journalsData.find(function(x) { return x.id === id; }) : null;
    return (cur && cur.icon) || 'folder';
  }

  // Renk seçiciyle açıklamadaki örnek nokta aynı renkte kalsın
  function syncColorHintDot() {
    var dot = document.getElementById('color-hint-dot');
    if (!dot) return;
    var c = getSelectedColor();
    dot.style.setProperty('--mk', c);
    dot.style.setProperty('--mk-ring', c + '40');
  }

  var currentWizardStep = 1;
  var selectedBrokerChoice = 'none';

  function goToWizardStep(step) {
    if (step === currentWizardStep) return;

    // Oluşturma modunda adımları sırayla geçmeye zorla & validasyon yap
    if (currentModalMode === 'create') {
      if (step > 1) {
        var nameVal = (document.getElementById('journal-name')?.value || '').trim();
        if (!nameVal) {
          if (window.showToast) window.showToast(jt('journal.wiz.err_name_first', 'Lütfen önce hesap adını gir.'), 'warning');
          document.getElementById('journal-name')?.focus();
          return;
        }
      }

      if (step > 2) {
        var isPropOn = document.getElementById('journal-prop-toggle')?.checked;
        if (isPropOn) {
          var balSelVal = document.getElementById('prop-balance-select')?.value;
          var startBal = balSelVal === 'custom' 
            ? Number(document.getElementById('prop-custom-balance')?.value) 
            : Number(balSelVal);
          var sDate = document.getElementById('prop-start-date')?.value;
          var rTz = document.getElementById('prop-reset-tz-select')?.value;

          if (!startBal || startBal <= 0 || isNaN(startBal)) {
            if (window.showToast) window.showToast(jt('prop.err_invalid_balance', 'Lütfen geçerli bir başlangıç bakiyesi gir.'), 'warning');
            return;
          }
          if (!sDate) {
            if (window.showToast) window.showToast(jt('prop.err_select_start_date', 'Lütfen başlangıç tarihi seç.'), 'warning');
            return;
          }
          var todayStr = (window.WwTime ? window.WwTime.todayKey() : new Date().toISOString().slice(0, 10));
          if (sDate > todayStr) {
            if (window.showToast) window.showToast(jt('prop.err_future_start_date', 'Başlangıç tarihi bugünden ileri bir tarih olamaz.'), 'warning');
            return;
          }
          if (!rTz) {
            if (window.showToast) window.showToast(jt('prop.err_select_reset_tz', 'Lütfen gün sonu / reset saat dilimini seç.'), 'warning');
            return;
          }
        }
      }
    }

    currentWizardStep = step;
    updateWizardUI();
  }

  function wizardNextStep() {
    if (currentWizardStep < 3) {
      goToWizardStep(currentWizardStep + 1);
    }
  }

  function wizardPrevStep() {
    if (currentWizardStep > 1) {
      goToWizardStep(currentWizardStep - 1);
    }
  }

  function updateWizardUI() {
    [1, 2, 3].forEach(function(s) {
      var tab = document.getElementById('wizard-step-tab-' + s);
      var panel = document.getElementById('wizard-panel-' + s);
      if (!tab || !panel) return;

      tab.classList.remove('active', 'completed');
      if (s === currentWizardStep) {
        tab.classList.add('active');
        panel.classList.add('active');
      } else if (s < currentWizardStep) {
        tab.classList.add('completed');
        panel.classList.remove('active');
      } else {
        panel.classList.remove('active');
      }
    });

    var line1 = document.getElementById('wizard-step-line-1');
    var line2 = document.getElementById('wizard-step-line-2');
    if (line1) {
      if (currentWizardStep > 1) line1.classList.add('active');
      else line1.classList.remove('active');
    }
    if (line2) {
      if (currentWizardStep > 2) line2.classList.add('active');
      else line2.classList.remove('active');
    }

    var btnPrev = document.getElementById('wizard-btn-prev');
    var btnCancel = document.getElementById('wizard-btn-cancel');
    var btnNext = document.getElementById('wizard-btn-next');
    var btnSave = document.getElementById('journal-modal-save');

    if (currentModalMode === 'edit') {
      // Düzenleme modunda: her adımda serbest geçiş ve doğrudan kaydetme
      if (btnPrev) btnPrev.style.display = currentWizardStep > 1 ? 'inline-flex' : 'none';
      if (btnCancel) btnCancel.style.display = 'inline-flex';
      if (btnNext) btnNext.style.display = currentWizardStep < 3 ? 'inline-flex' : 'none';
      if (btnSave) {
        btnSave.style.display = 'inline-flex';
        btnSave.textContent = jt('journal.wiz.save_changes', 'Değişiklikleri Kaydet');
      }
    } else {
      // Oluşturma modunda: adımlı sihirbaz
      if (btnPrev) btnPrev.style.display = currentWizardStep > 1 ? 'inline-flex' : 'none';
      if (btnCancel) btnCancel.style.display = currentWizardStep === 1 ? 'inline-flex' : 'none';

      if (currentWizardStep < 3) {
        if (btnNext) btnNext.style.display = 'inline-flex';
        if (btnSave) btnSave.style.display = 'none';
      } else {
        if (btnNext) btnNext.style.display = 'none';
        if (btnSave) {
          btnSave.style.display = 'inline-flex';
          btnSave.textContent = createButtonText(selectedBrokerChoice);
        }
      }
    }

    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function selectBrokerChoice(choice) {
    selectedBrokerChoice = choice;
    document.querySelectorAll('#wizard-broker-selection-section .broker-choice-card').forEach(function(c) {
      c.classList.remove('active');
    });
    var activeCard = document.getElementById('choice-' + choice);
    if (activeCard) activeCard.classList.add('active');

    var subpanel = document.getElementById('wizard-ctrader-subpanel');
    if (subpanel) {
      subpanel.style.display = (choice === 'ctrader') ? 'block' : 'none';
    }
    var mt5Panel = document.getElementById('wizard-mt5-subpanel');
    if (mt5Panel) {
      mt5Panel.style.display = (choice === 'mt5' || choice === 'mt4') ? 'block' : 'none';
      var mt5Note = mt5Panel.querySelector('[data-i18n="mt5.wiz.note"]');
      if (mt5Note) {
        var noteText = jt('mt5.wiz.note', 'Hesap oluşturulunca MT5 bağlama adımları açılır: WaweSync\'i MT5\'e ekleyip grafikte çıkan 6 haneli kodu girmeniz yeterli.');
        mt5Note.textContent = (choice === 'mt4' && window.WwMt5) ? window.WwMt5.forPlatform(noteText, 'mt4') : noteText;
      }
    }

    if (currentModalMode === 'create' && currentWizardStep === 3) {
      var btnSave = document.getElementById('journal-modal-save');
      if (btnSave) btnSave.textContent = createButtonText(choice);
    }
  }

  function createButtonText(choice) {
    if (choice === 'ctrader') return jt('journal.wiz.create_connect', 'Hesabı Oluştur & cTrader\'a Bağlan');
    if (choice === 'mt5') return jt('mt5.wiz.create_connect', 'Hesabı Oluştur & MT5\'e Bağlan');
    if (choice === 'mt4') return jt('mt4.wiz.create_connect', 'Hesabı Oluştur & MT4\'e Bağlan');
    return jt('journal.wiz.create', 'Hesabı Oluştur');
  }

  // ---- MetaTrader 5 (WaweSync EA) ----
  // 2026-11-09'da yayına alındı (önce ?mt5=1 betasıydı): WwMt5.enabled() hep true. applyMt5Beta yalnızca broker
  // penceresindeki MetaTrader kutusunu tıklanabilir yapar ve eski "Yakında" kartını gizli tutar.
  var mt5AccountsByJournal = {};
  var mt5Accounts = [];

  function mt5Enabled() { return !!(window.WwMt5 && window.WwMt5.enabled()); }

  function applyMt5Beta() {
    var on = mt5Enabled();
    var soon = document.getElementById('choice-mt');
    var card = document.getElementById('choice-mt5');
    var card4 = document.getElementById('choice-mt4');
    if (soon) soon.hidden = on;
    if (card) card.hidden = !on;
    if (card4) card4.hidden = !on;
    // "Hesabı platforma bağla" penceresi: MT5/MT4 kartı bu pencereyi kapatıp WaweSync bağlama penceresini açar
    ['mt5', 'mt4'].forEach(function(pf) {
      var bmCard = document.getElementById('bm-choice-' + pf);
      if (!bmCard) return;
      bmCard.hidden = !on;
      bmCard.onclick = function() {
        var jid = currentBrokerJournalIdForMt5();
        if (!jid) return;
        var jn = (document.getElementById('broker-modal-journal-name') || {}).textContent || '';
        if (typeof window.closeBrokerModal === 'function') window.closeBrokerModal();
        openMt5(jid, jn, pf);
      };
    });
  }

  function currentBrokerJournalIdForMt5() { return window.__wwBrokerJournalId || null; }

  function relTimeUi(iso) {
    var ms = Date.parse(iso);
    if (!isFinite(ms)) return '';
    var sec = Math.round((ms - Date.now()) / 1000);
    try {
      var rtf = new Intl.RelativeTimeFormat(uiLocale(), { numeric: 'auto' });
      var a = Math.abs(sec);
      if (a < 60) return rtf.format(sec, 'second');
      if (a < 3600) return rtf.format(Math.round(sec / 60), 'minute');
      if (a < 86400) return rtf.format(Math.round(sec / 3600), 'hour');
      return rtf.format(Math.round(sec / 86400), 'day');
    } catch (e) { return relativeTimeTr(iso); }
  }

  // MT5 metni, hesap MT4 ise MT4 diliyle ("MT5 bağlantısını kes" -> "MT4 bağlantısını kes")
  function mt5Text(acc, key, fallback) {
    var s = jt(key, fallback);
    return (window.WwMt5 && acc) ? window.WwMt5.forPlatform(s, window.WwMt5.platformOf(acc)) : s;
  }

  function setMt5Accounts(list) {
    mt5Accounts = Array.isArray(list) ? list : [];
    mt5AccountsByJournal = window.WwMt5 ? window.WwMt5.mapByJournal(mt5Accounts) : {};
  }

  // platform: 'mt5' | 'mt4' | undefined (pencere bağlı hesabın platformuyla, yoksa MT5 sekmesiyle açılır)
  function openMt5(journalId, journalName, platform) {
    if (!window.WwMt5 || !journalId) return;
    var ctMap = {};
    (window._allCtraderAccounts || []).forEach(function(a) { if (a && a.journal_id) ctMap[a.journal_id] = true; });
    window.WwMt5.open({
      sb: window.sb,
      journalId: journalId,
      journalName: journalName,
      accounts: mt5Accounts,
      hasCtrader: !!ctMap[journalId],
      platform: platform,
      onDone: function() { renderJournals(); }
    });
  }

  // ---- cTrader hesap seçici (sihirbaz + "cTrader bağla" penceresi) ----
  // Açılır liste yerine kartlar: Live/Demo, broker, numara, bakiye, son senkron ve bağlı olduğu defter.
  // Değer gizli <select>'te tutulur (kaydetme kodu select.value okur). Başka deftere bağlı bir hesap seçilince
  // önce sorulur: bir hesap aynı anda tek deftere bağlanabilir (uq_ctrader_accounts_journal_id), devam edilirse
  // eski defterden ayrılır. Onaylanmadan değer değişmez.
  // opts: { select, host, accounts, journals, journalId, includeNew, defaultValue, onChange(value) }
  function renderCtPicker(opts) {
    var select = opts.select, host = opts.host;
    if (!select || !host) return;
    var accounts = opts.accounts || [];
    var journals = opts.journals || [];
    var journalId = opts.journalId || null;
    var NEW = 'new_oauth';

    function journalNameOf(a) {
      if (a.journal_name) return a.journal_name;
      var jm = journals.find(function(x) { return x.id === a.journal_id; });
      return jm ? jm.name : jt('journal.wiz.other_journal', 'Başka defter');
    }
    function isOther(a) { return !!(a && a.journal_id && a.journal_id !== journalId); }
    function relTime(iso) {
      var t = new Date(iso).getTime();
      if (!isFinite(t)) return '';
      try {
        var rtf = new Intl.RelativeTimeFormat(uiLocale(), { numeric: 'auto', style: 'short' });
        var sec = Math.round((t - Date.now()) / 1000), abs = Math.abs(sec);
        if (abs < 60) return rtf.format(0, 'minute');
        if (abs < 3600) return rtf.format(Math.round(sec / 60), 'minute');
        if (abs < 86400) return rtf.format(Math.round(sec / 3600), 'hour');
        return rtf.format(Math.round(sec / 86400), 'day');
      } catch (e) { return relativeTimeTr(iso); }
    }
    function byId(id) { return accounts.find(function(a) { return a.id === id; }); }

    // gizli select: kaydetme kodunun okuduğu değer
    select.innerHTML = '';
    accounts.forEach(function(a) {
      var o = document.createElement('option');
      o.value = a.id;
      o.textContent = (a.broker_name || 'cTrader') + ' #' + (a.trader_login || a.ctid_trader_account_id);
      o.disabled = a.access_revoked === true;
      select.appendChild(o);
    });
    if (opts.includeNew) {
      var on = document.createElement('option');
      on.value = NEW;
      on.textContent = jt('journal.wiz.new_oauth', '+ Yeni bir cTrader hesabı bağla (OAuth)');
      select.appendChild(on);
    }
    select.classList.add('ct-pick-native');

    var value = opts.defaultValue !== undefined ? opts.defaultValue : '';
    var pending = null;            // başka deftere bağlı, onay bekleyen hesap
    var confirmedMove = false;     // seçili hesap için taşıma onaylandı
    function commit(v) {
      value = v || '';
      select.value = value;
      if (typeof opts.onChange === 'function') opts.onChange(value);
    }
    commit(value);

    function tagHtml(a) {
      if (a.access_revoked === true) return '<span class="ct-pick-tag revoked">' + escapeHtml(jt('ctrader.card.revoked', 'Erişim izni yok')) + '</span>';
      if (!a.journal_id) return '<span class="ct-pick-tag free">' + escapeHtml(jt('ctrader.pick.free', 'Boşta')) + '</span>';
      if (!isOther(a)) return '<span class="ct-pick-tag here">' + escapeHtml(jt('ctrader.pick.here', 'Bu deftere bağlı')) + '</span>';
      return '<span class="ct-pick-tag other" title="' + escapeHtml(jt('ctrader.pick.linked_to', '"{name}" defterine bağlı', { name: journalNameOf(a) })) + '">' +
        '<i data-lucide="link-2"></i>' + escapeHtml(journalNameOf(a)) + '</span>';
    }

    function render() {
      var html = '<div class="ct-pick-list" role="radiogroup" aria-label="' + escapeHtml(jt('journal.wiz.existing_label', 'Mevcut cTrader Hesaplarından Biriyle Eşle:')) + '">';
      accounts.forEach(function(a) {
        var sel = value === a.id, dis = a.access_revoked === true, pend = pending === a.id;
        var hasBal = a.balance !== null && a.balance !== undefined && isFinite(Number(a.balance));
        var sub = a.last_sync_at
          ? jt('ctrader.pick.last_sync', 'Son senkron · {time}', { time: relTime(a.last_sync_at) })
          : jt('ctrader.pick.never', 'Henüz senkronlanmadı');
        html += '<button type="button" role="radio" aria-checked="' + (sel ? 'true' : 'false') + '"' + (dis ? ' disabled' : '') +
          ' class="ct-pick-item' + (sel ? ' selected' : '') + (pend ? ' pending' : '') + (dis ? ' disabled' : '') + '" data-v="' + escapeHtml(a.id) + '">' +
          '<span class="ct-pick-radio" aria-hidden="true"></span>' +
          '<span class="ct-pick-main">' +
            '<span class="ct-pick-top"><em class="ct-env ' + (a.is_live ? 'live' : 'demo') + '">' + (a.is_live ? 'LIVE' : 'DEMO') + '</em>' +
            '<b>' + escapeHtml(a.broker_name || 'cTrader') + '</b><span class="ct-pick-login">#' + escapeHtml(String(a.trader_login || a.ctid_trader_account_id)) + '</span></span>' +
            '<span class="ct-pick-sub">' + escapeHtml(sub) + '</span>' +
          '</span>' +
          '<span class="ct-pick-side">' +
            '<span class="ct-pick-bal' + (hasBal ? '' : ' muted') + '" title="' + escapeHtml(jt('ctrader.pick.balance_tip', 'Son senkrondaki bakiye (açık pozisyon K/Z dahil değil)')) + '">' +
              (hasBal ? escapeHtml(formatAccountBalance(a.balance, a.balance_currency)) : '—') + '</span>' +
            tagHtml(a) +
          '</span>' +
        '</button>';
      });
      if (opts.includeNew) {
        html += '<button type="button" role="radio" aria-checked="' + (value === NEW ? 'true' : 'false') + '" class="ct-pick-item ct-pick-new' + (value === NEW ? ' selected' : '') + '" data-v="' + NEW + '">' +
          '<span class="ct-pick-radio" aria-hidden="true"></span>' +
          '<span class="ct-pick-main"><span class="ct-pick-top"><b>' + escapeHtml(jt('ctrader.pick.new', 'Yeni bir cTrader hesabı bağla')) + '</b></span>' +
          '<span class="ct-pick-sub">' + escapeHtml(jt('ctrader.pick.new_sub', 'cTrader yetkilendirme ekranına gidilir; dönüşte hangi hesabın bağlanacağını seçersin.')) + '</span></span>' +
          '<span class="ct-pick-side"><i data-lucide="external-link"></i></span>' +
        '</button>';
      }
      html += '</div>';

      // onay kutusu: başka deftere bağlı hesap
      var pa = pending ? byId(pending) : null;
      var sa = (!pending && confirmedMove) ? byId(value) : null;
      if (pa) {
        html += '<div class="ct-pick-warn" role="alertdialog" aria-live="polite">' +
          '<div class="ct-pick-warn-title"><i data-lucide="alert-triangle"></i>' +
            escapeHtml(jt('ctrader.pick.warn_title', 'Bu hesap zaten "{name}" defterine bağlı. Bu deftere de bağlamak istiyor musun?', { name: journalNameOf(pa) })) + '</div>' +
          '<p>' + escapeHtml(jt('ctrader.pick.warn_text', 'Bir cTrader hesabı aynı anda tek deftere bağlanabilir. Devam edersen hesap "{name}" defterinden ayrılır; oradaki işlemler silinmez, hesabın son işlemleri bu deftere de aktarılır (iki defterde aynı işlemler olur).', { name: journalNameOf(pa) })) + '</p>' +
          '<div class="ct-pick-warn-actions">' +
            '<button type="button" class="ct-pick-yes">' + escapeHtml(jt('ctrader.pick.warn_yes', 'Evet, bu deftere bağla')) + '</button>' +
            '<button type="button" class="ct-pick-no">' + escapeHtml(jt('ctrader.pick.warn_no', 'Vazgeç')) + '</button>' +
          '</div></div>';
      } else if (sa && isOther(sa)) {
        html += '<div class="ct-pick-warn compact"><i data-lucide="info"></i>' +
          escapeHtml(jt('ctrader.pick.will_move', 'Kaydettiğinde hesap "{name}" defterinden ayrılıp bu deftere bağlanacak.', { name: journalNameOf(sa) })) + '</div>';
      }
      host.innerHTML = html;
      host.hidden = false;

      host.querySelectorAll('.ct-pick-item').forEach(function(btn) {
        btn.addEventListener('click', function() {
          if (btn.disabled) return;
          var v = btn.getAttribute('data-v');
          var a = byId(v);
          if (a && isOther(a) && value !== v) { pending = v; render(); var w = host.querySelector('.ct-pick-yes'); if (w) w.focus(); return; }
          pending = null; confirmedMove = false;
          commit(v); render();
        });
      });
      var yes = host.querySelector('.ct-pick-yes'), no = host.querySelector('.ct-pick-no');
      if (yes) yes.addEventListener('click', function() { var v = pending; pending = null; confirmedMove = true; commit(v); render(); });
      if (no) no.addEventListener('click', function() { pending = null; render(); });
      if (typeof lucide !== 'undefined') try { lucide.createIcons(); } catch (e) {}
    }
    render();
    // dil sözlüğü henüz inmediyse, inince aynı seçimle yeniden çiz (yoksa yedek Türkçe metin kalır)
    if (window.i18nReady && typeof window.i18nReady.then === 'function') {
      window.i18nReady.then(function() { if (host.isConnected && host.firstChild) render(); }, function() {});
    }
  }

  function ctPickerDefault(accounts, journalId, fallback) {
    var here = accounts.find(function(a) { return journalId && a.journal_id === journalId && a.access_revoked !== true; });
    if (here) return here.id;
    return typeof fallback === 'function' ? fallback() : fallback;
  }

  function populateWizardCtraderAccounts(journalId) {
    var accounts = window._allCtraderAccounts || [];
    var select = document.getElementById('wizard-existing-ctrader-select');
    var wrap = document.getElementById('wizard-existing-accounts-wrap');
    if (!select || !wrap) return;
    if (!accounts.length) { wrap.style.display = 'none'; select.innerHTML = ''; return; }
    // varsayılan: bu deftere bağlı hesap, yoksa "yeni hesap bağla". (Eskiden listedeki İLK hesap seçili geliyordu:
    // başka deftere bağlıysa kaydetmek onu sessizce o defterden koparıyordu.)
    renderCtPicker({
      select: select,
      host: document.getElementById('wizard-ct-pick'),
      accounts: accounts,
      journals: window._allJournalsList || [],
      journalId: journalId,
      includeNew: true,
      defaultValue: ctPickerDefault(accounts, journalId, 'new_oauth')
    });
    wrap.style.display = 'block';
  }

  // Temaya uyan onay penceresi (Layout.astro → window.wwConfirm); yoksa tarayıcının confirm()'ü
  function askDisconnect(message) {
    var o = { message: message, confirmText: jt('feedback.disconnect', 'Bağlantıyı kes'), danger: true };
    return typeof window.wwConfirm === 'function' ? window.wwConfirm(o) : Promise.resolve(window.confirm(message));
  }

  window.unlinkCurrentJournalCtrader = async function() {
    var jId = document.getElementById('journal-id')?.value;
    if (!jId) return;
    var linkedAcc = (window._allCtraderAccounts || []).find(function(a) { return a.journal_id === jId; });
    if (!linkedAcc) return;

    if (!(await askDisconnect(jt('journal.wiz.unlink_confirm', 'cTrader hesabının bu defterle olan bağlantısını kesmek istediğine emin misin? (İşlemlerin silinmez)')))) {
      return;
    }

    try {
      var res = await window.sb.rpc('unlink_ctrader_account', { p_account_id: linkedAcc.id });
      if (res && res.data && res.data.success) {
        if (window.showToast) window.showToast(jt('journal.wiz.unlink_done', 'cTrader bağlantısı kesildi.'), 'success');
        linkedAcc.journal_id = null;
        var banner = document.getElementById('wizard-already-linked-banner');
        if (banner) banner.style.display = 'none';
        var sec = document.getElementById('wizard-broker-selection-section');
        if (sec) sec.style.display = 'block';
        selectBrokerChoice('none');
        populateWizardCtraderAccounts(jId);
        renderJournals();
      } else {
        throw new Error(res?.data?.error || jt('journal.wiz.unlink_failed', 'Bağlantı kesilemedi.'));
      }
    } catch(e) {
      if (window.showToast) window.showToast(e.message, 'error');
    }
  };

  window.goToWizardStep = goToWizardStep;
  window.wizardNextStep = wizardNextStep;
  window.wizardPrevStep = wizardPrevStep;
  window.selectBrokerChoice = selectBrokerChoice;

  async function openModal(mode, id) {
    currentModalMode = mode;
    currentWizardStep = 1;
    selectedBrokerChoice = 'none';
    applyMt5Beta();

    var titleEl = document.getElementById('journal-modal-title');
    var idEl = document.getElementById('journal-id');
    var nameEl = document.getElementById('journal-name');
    var descEl = document.getElementById('journal-desc');
    var propToggle = document.getElementById('journal-prop-toggle');
    var propSection = document.getElementById('journal-prop-section');
    var inactiveCard = document.getElementById('prop-inactive-card');
    var propAccountIdEl = document.getElementById('prop-account-id');
    var propQuotaWarn = document.getElementById('prop-quota-warning');
    var propBalSel = document.getElementById('prop-balance-select');
    var propCustomBal = document.getElementById('prop-custom-balance');
    var propStartDate = document.getElementById('prop-start-date');
    var propTmplSel = document.getElementById('prop-template-select');
    var propPhaseSel = document.getElementById('prop-phase-select');
    var propTzSel = document.getElementById('prop-reset-tz-select');

    document.querySelectorAll('.journal-color-btn').forEach(b => b.classList.remove('active'));
    if (propQuotaWarn) propQuotaWarn.style.display = 'none';
    if (propCustomBal) propCustomBal.style.display = 'none';
    if (propAccountIdEl) propAccountIdEl.value = '';

    var linkedBanner = document.getElementById('wizard-already-linked-banner');
    var brokerSec = document.getElementById('wizard-broker-selection-section');

    // Senkron sonrası işlemler değişmiş olabilir: not her açılışta yeniden hesaplanır
    startNoteTrades = { jid: null, list: null };
    startNoteSeq++;
    var startNoteEl = document.getElementById('prop-start-date-note');
    if (startNoteEl) startNoteEl.hidden = true;

    if (mode === 'create') {
      titleEl.textContent = i18n.t('journal.create_title');
      titleEl.setAttribute('data-i18n', 'journal.create_title');
      idEl.value = '';
      nameEl.value = '';
      descEl.value = '';
      document.querySelector('.journal-color-btn[data-color="' + COLORS[0] + '"]')?.classList.add('active');
      syncColorHintDot();
      setSelectedScope('live');

      if (propToggle) {
        propToggle.checked = false;
        propToggle.disabled = false;
      }
      if (propSection) propSection.classList.remove('active');
      if (inactiveCard) inactiveCard.style.display = 'block';
      if (propStartDate) {
        propStartDate.value = (window.WwTime ? window.WwTime.todayKey() : new Date().toISOString().slice(0, 10));
        propStartDate.max = (window.WwTime ? window.WwTime.todayKey() : new Date().toISOString().slice(0, 10));
      }
      if (propBalSel) propBalSel.value = '100000';
      
      var timeSlider = document.getElementById('prop-time-shift');
      var timeNum = document.getElementById('prop-time-shift-num');
      var timeDisplay = document.getElementById('prop-time-shift-display');
      if (timeSlider) timeSlider.value = 0;
      if (timeNum) timeNum.value = 0;
      if (timeDisplay) timeDisplay.textContent = hoursText(0);

      var advBox = document.getElementById('prop-advanced-rules-box');
      if (advBox) advBox.open = false;

      if (propTmplSel) {
        propTmplSel.value = 'ftmo-2step';
        onPropTemplateChange();
      }
      updateTimeShiftPreview();

      // Step 3 hazırlığı
      if (linkedBanner) linkedBanner.style.display = 'none';
      if (brokerSec) brokerSec.style.display = 'block';
      selectBrokerChoice('none');
      populateWizardCtraderAccounts(null);

      // Kota kontrolü
      if (window.PropService) {
        window.PropService.checkPropAccountQuota().then(function(quota) {
          if (!quota.canCreate && propQuotaWarn) {
            propQuotaWarn.style.display = 'flex';
            var desc = document.getElementById('prop-quota-desc');
            if (desc) {
              desc.textContent = quota.isPro 
                ? (window.i18n ? window.i18n.t('prop.quota_pro_desc') : 'Pro planda maksimum 10 aktif prop hesabı açabilirsin.') 
                : (window.i18n ? window.i18n.t('prop.quota_desc') : 'Free planda 1 aktif prop hesabı oluşturabilirsin. Daha fazla hesap için Pro\'ya yükselt.');
            }
          }
        }).catch(function() {});
      }

    } else {
      // DÜZENLEME MODU (EDIT)
      titleEl.textContent = i18n.t('journal.edit_title');
      titleEl.setAttribute('data-i18n', 'journal.edit_title');
      var j = journalsData.find(x => x.id === id);
      if (j) {
        idEl.value = j.id;
        nameEl.value = j.name;
        descEl.value = j.description || '';
        setSelectedScope(j.trade_scope);
        
        var cBtn = document.querySelector('.journal-color-btn[data-color="' + (j.color || COLORS[0]) + '"]');
        if (cBtn) cBtn.classList.add('active');
        else document.querySelector('.journal-color-btn[data-color="' + COLORS[0] + '"]')?.classList.add('active');
        
        syncColorHintDot();

        // Prop hesabı durumu
        if (propToggle) propToggle.disabled = false;
        if (window.PropService) {
          try {
            var propAcc = await window.PropService.getPropAccountByJournalId(j.id);
            if (propAcc) {
              if (inactiveCard) inactiveCard.style.display = 'none';
              if (propAccountIdEl) propAccountIdEl.value = propAcc.id;
              if (propToggle) propToggle.checked = true;
              if (propSection) propSection.classList.add('active');

              if (propTmplSel && propAcc.template_key) {
                propTmplSel.value = propAcc.template_key;
                onPropTemplateChange();
              }
              if (propPhaseSel && propAcc.phase_index !== undefined) {
                propPhaseSel.value = propAcc.phase_index;
              }
              if (propStartDate && propAcc.start_date) {
                propStartDate.value = String(propAcc.start_date).slice(0, 10);
                propStartDate.max = (window.WwTime ? window.WwTime.todayKey() : new Date().toISOString().slice(0, 10));
              }
              if (propTzSel && propAcc.reset_tz) {
                setTzChoice(propTzSel, propAcc.reset_tz, propAcc.rules && propAcc.rules.reset_hour);
              }

              var timeSlider = document.getElementById('prop-time-shift');
              var timeNum = document.getElementById('prop-time-shift-num');
              var timeDisplay = document.getElementById('prop-time-shift-display');
              var shiftVal = propAcc.time_shift_hours !== undefined ? propAcc.time_shift_hours : 0;
              if (timeSlider) timeSlider.value = shiftVal;
              if (timeNum) timeNum.value = shiftVal;
              if (timeDisplay) timeDisplay.textContent = hoursText(shiftVal);

              var balVal = String(Number(propAcc.starting_balance) || 100000);
              var hasBalOpt = propBalSel && Array.from(propBalSel.options).some(function(o) { return o.value === balVal && o.value !== 'custom'; });
              if (hasBalOpt) {
                if (propBalSel) propBalSel.value = balVal;
                if (propCustomBal) propCustomBal.style.display = 'none';
              } else {
                if (propBalSel) propBalSel.value = 'custom';
                if (propCustomBal) {
                  propCustomBal.style.display = 'block';
                  propCustomBal.value = balVal;
                }
              }

              var newsInp = document.getElementById('prop-rule-news');
              if (newsInp) newsInp.value = '';
              if (propAcc.rules) {
                syncAdvancedRulesInputs(propAcc.rules);
              }
              checkIsCustomized();
              updateTimeShiftPreview(j.id);
              updateStartDateNote(j.id);
            } else {
              if (inactiveCard) inactiveCard.style.display = 'block';
              if (propToggle) propToggle.checked = false;
              if (propSection) propSection.classList.remove('active');
            }
          } catch (propErr) {
            if (inactiveCard) inactiveCard.style.display = 'block';
            if (propToggle) propToggle.checked = false;
            if (propSection) propSection.classList.remove('active');
          }
        }

        // Step 3 Broker durumu (Düzenleme modu)
        var ctAcc = (window._allCtraderAccounts || []).find(function(a) { return a.journal_id === j.id; });
        if (ctAcc) {
          if (linkedBanner) {
            linkedBanner.style.display = 'block';
            var titleLinked = document.getElementById('wizard-linked-title');
            if (titleLinked) { titleLinked.removeAttribute('data-i18n'); titleLinked.textContent = 'cTrader ' + (ctAcc.is_live ? 'Live' : 'Demo') + ' (#' + (ctAcc.trader_login || ctAcc.ctid_trader_account_id) + ')'; }
            var subLinked = document.getElementById('wizard-linked-sub');
            if (subLinked) { subLinked.removeAttribute('data-i18n'); subLinked.textContent = jt('journal.wiz.linked_sub', '{broker} • Son senkron: {time}', { broker: (ctAcc.broker_name || 'cTrader'), time: (ctAcc.last_sync_at ? new Date(ctAcc.last_sync_at).toLocaleTimeString(uiLocale()) : jt('journal.wiz.never_synced', 'Henüz yapılmadı')) }); }
            var dotLinked = document.getElementById('wizard-linked-dot');
            if (dotLinked) dotLinked.className = 'ctrader-status-dot ' + (ctAcc.is_live ? 'live' : 'demo');
          }
          if (brokerSec) brokerSec.style.display = 'none';
        } else {
          if (linkedBanner) linkedBanner.style.display = 'none';
          if (brokerSec) brokerSec.style.display = 'block';
          selectBrokerChoice('none');
          populateWizardCtraderAccounts(j.id);
        }
      }
    }
    
    currentWizardStep = 1;
    updateWizardUI();

    if (window.i18n && window.i18n.apply) window.i18n.apply();
    document.getElementById('journal-modal').classList.add('active');
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function closeModal() {
    document.getElementById('journal-modal').classList.remove('active');
  }
  
  function showUpgradeModal() {
    wwLog.log('Show upgrade modal');
    if (typeof window.openUpgradeModal === 'function') {
      window.openUpgradeModal({ feature: 'journal' });
    } else {
      window.location.href = '/settings#panel-plan';
    }
  }
  
  var _isRenderingJournals = false;

  async function ensureDependencies() {
    var attempts = 0;
    while ((!window.sb || !window.journal || typeof window.journal.listJournals !== 'function') && attempts < 25) {
      await new Promise(function(r) { setTimeout(r, 30); });
      attempts++;
    }
    return Boolean(window.sb && window.journal && typeof window.journal.listJournals === 'function');
  }

  async function getAuthenticatedUser() {
    if (window.location.search.includes('test=')) {
      return { id: 'mock-test-user', email: 'test@wawe.com' };
    }
    if (window.currentUser && window.currentUser.id) return window.currentUser;
    if (window.__wwUserProfile && window.__wwUserProfile.id) return window.__wwUserProfile;

    try {
      var cachedProf = sessionStorage.getItem('ww_cached_profile');
      if (cachedProf) {
        var cp = JSON.parse(cachedProf);
        if (cp && cp.id) {
          window.currentUser = cp;
          return cp;
        }
      }
    } catch (e) {}

    if (typeof window.requireAuth === 'function') {
      try {
        var user = await window.requireAuth();
        if (user) {
          window.currentUser = user;
          return user;
        }
      } catch (e) {}
    }

    if (window.sb && window.sb.auth) {
      try {
        var sess = await window.sb.auth.getSession();
        if (sess && sess.data && sess.data.session && sess.data.session.user) {
          window.currentUser = sess.data.session.user;
          return sess.data.session.user;
        }
      } catch (e) {}
    }

    return null;
  }

  function drawJournalsGrid(list, propAccountsMap, ctraderAccountsMap, isPrem, profile) {
    journalsData = list || [];
    var count = journalsData.length;
    var maxJournals = (count > 0 && journalsData[0].max_journals !== undefined) 
                      ? Math.max(journalsData[0].max_journals, isPrem ? 10 : 2) 
                      : Math.max(profile?.max_journals || 0, isPrem ? 10 : 2);
    
    var usageTmpl = (i18n && typeof i18n.t === 'function') ? i18n.t('journal.usage') : '{used} / {limit} hesap';
    var usageTxt = usageTmpl.replace('{used}', count).replace('{limit}', maxJournals);
    var usageEl = document.getElementById('usage-text');
    if (usageEl) usageEl.innerHTML = '<strong>' + usageTxt + '</strong>';
    
    var btnNew = document.getElementById('btn-new-journal');
    if (btnNew) {
      if (count >= maxJournals) {
        btnNew.onclick = showUpgradeModal;
        btnNew.title = (i18n && typeof i18n.t === 'function') ? i18n.t('journal.err_quota') : 'Kota dolu';
      } else {
        btnNew.onclick = () => openModal('create');
        btnNew.title = '';
      }
    }
    
    var grid = document.getElementById('journals-grid');
    if (!grid) return;
    grid.innerHTML = '';
    
    if (journalsData.length === 0) {
      grid.innerHTML = '<div style="color:var(--muted);padding:2rem 1rem;text-align:center;">' + ((i18n && typeof i18n.t === 'function') ? i18n.t('journal.empty') : 'Henüz bir hesap bulunmuyor.') + '</div>';
      return;
    }
    
    journalsData.forEach(function(j) {
      var card = document.createElement('div');
      card.className = 'journal-card';
      card.dataset.id = j.id;
      card.style.setProperty('--journal-color', j.color || '#7c6dfa');
      
      card.onclick = function(e) {
        if (e.target.closest('.journal-menu-btn') || e.target.closest('.journal-menu-dropdown') || e.target.closest('.btn-card-sync') || e.target.closest('.ct-auto') || e.target.closest('.journal-card-connect')) return;
        if (typeof window.switchJournalWithAnimation === 'function') {
          window.switchJournalWithAnimation(j, '/dashboard');
        } else {
          if (window.journal && typeof window.journal.setActiveJournalId === 'function') {
            window.journal.setActiveJournalId(j.id);
          }
          window.location.href = '/dashboard';
        }
      };
      
      var formatCurrencyFn = window.formatCurrency || (val => Number(val).toFixed(2));
      var pnl = Number(j.total_pnl || 0);
      var pnlClass = pnl > 0 ? 'positive' : (pnl < 0 ? 'negative' : 'neutral');
      // Sıfır da para birimi ve dil ayracıyla ("$0.00" / "$0,00"), işaretsiz; eskiden çıplak "0.00" yazıyordu
      var pnlText = pnl === 0 ? String(formatCurrencyFn(0)).replace(/^\+/, '') : formatCurrencyFn(pnl);
      
      var defaultBadge = j.is_default ? `<div class="journal-card-badge"><i data-lucide="star" style="width:12px;height:12px;fill:currentColor;"></i> ${i18n.t('journal.default_badge')}</div>` : '';
      var tradesTxt = (i18n && typeof i18n.t === 'function') ? i18n.t('journal.trades_count').replace('{count}', j.trade_count || 0) : ((j.trade_count || 0) + ' işlem');

      // Prop firm branding & badge on card
      var propBadge = '';
      var propAcc = propAccountsMap ? propAccountsMap.get(j.id) : null;
      var propInfo = null;
      if (propAcc) {
        var tmplKey = propAcc.template_key;
        var tmpl = window.PropTemplates ? window.PropTemplates.getPropTemplate(tmplKey) : null;
        var firmName = tmpl ? tmpl.firm : (propAcc.rules?.firm || 'Prop');
        
        var resolver = window.getPropFirmInfo || (window.PropTemplates && window.PropTemplates.getPropFirmInfo);
        if (typeof resolver === 'function') {
          propInfo = resolver(firmName || tmplKey);
        }
        if (!propInfo) {
          propInfo = {
            id: 'custom',
            name: firmName || 'Prop',
            logo: '/images/props/custom.svg',
            symbolLogo: '/images/props/custom.svg',
            badgeClass: 'prop-custom',
            accentColor: '#a855f7'
          };
        }

        var phaseNum = (propAcc.phase_index !== undefined ? propAcc.phase_index + 1 : 1);
        var phaseLabel = (propAcc.rules && propAcc.rules.phase_name) 
          ? propAcc.rules.phase_name 
          : (window.i18n ? window.i18n.t('prop.phase_num', { n: phaseNum }) : ('Faz ' + phaseNum));
        var isCustomized = Boolean(propAcc.rules && propAcc.rules.is_customized);
        var custLabel = isCustomized ? (' (' + (window.i18n ? window.i18n.t('prop.customized') : 'Özelleştirildi') + ')') : '';

        var badgeClass = propInfo.badgeClass || 'prop-custom';
        var miniLogo = propInfo.symbolLogo || propInfo.logo;
        var displayFirm = propInfo.name || firmName;

        propBadge = `
          <div class="journal-card-prop-badge ${badgeClass}" title="${escapeHtml(displayFirm)} - ${escapeHtml(phaseLabel)}">
            <img src="${miniLogo}" class="prop-badge-mini-logo" alt="${escapeHtml(displayFirm)}" loading="lazy" />
            <span class="prop-badge-firm">${escapeHtml(displayFirm)}</span>
            <span class="prop-badge-sep">•</span>
            <span class="prop-badge-phase">${escapeHtml(phaseLabel)}${custLabel ? ` <span style="opacity:0.75">${escapeHtml(custLabel)}</span>` : ''}</span>
          </div>
        `;

      }
      
      var safeName = escapeHtml(j.name);
      var safeDesc = escapeHtml(j.description || '');

      // Hesap işareti: hesabın renginde nokta; prop firma veya broker bağlıysa yanıp söner
      var ctAcc = ctraderAccountsMap ? ctraderAccountsMap.get(j.id) : null;
      var mt5Acc = mt5AccountsByJournal[j.id] || null;
      var topIconHtml = `
        <div class="journal-icon-wrap">
          ${window.WwJournalMark ? window.WwJournalMark.html({ color: j.color, prop: (propAcc && propInfo) ? propInfo : null, broker: !!(ctAcc || mt5Acc), dotSize: 14 }) : ''}
        </div>
      `;

      // MetaTrader 5 çubuğu (WaweSync EA) + menü: bağlıysa "bağlantıyı kes", beta açıksa "MT5 bağla"
      var mt5BarHtml = (mt5Acc && window.WwMt5)
        ? window.WwMt5.barHtml(mt5Acc, { rel: relTimeUi, abs: absoluteTime, balance: formatAccountBalance })
        : '';
      var mt5MenuHtml = mt5Acc
        ? `<button class="journal-menu-item danger btn-mt5-disconnect" data-acid="${escapeHtml(mt5Acc.id)}"><i data-lucide="unlink"></i> ${escapeHtml(mt5Text(mt5Acc, 'mt5.menu.disconnect', 'MT5 bağlantısını kes'))}</button>`
        : (mt5Enabled() ? `<button class="journal-menu-item btn-mt5-connect"><i data-lucide="plug"></i> ${escapeHtml(jt('mt5.menu.connect', 'MetaTrader 5 bağla'))}</button>` : '');

      var ctBarHtml = '';
      var ctMenuHtml = '';

      if (ctAcc) {
        var dotCls = ctAcc.is_live ? 'live' : 'demo';
        var typeTxt = ctAcc.is_live ? 'Live' : 'Demo';
        var loginTxt = ctAcc.trader_login || ctAcc.ctid_trader_account_id;

        // Son senkron durumu: senkronlanıyor / hata / zaman / hiç yapılmadı
        var syncStateHtml;
        var accessRevoked = ctAcc.access_revoked === true;
        if (accessRevoked) {
          syncStateHtml = '<span class="ct-sync-state error" title="' + escapeHtml(jt('ctrader.card.revoked_tip', 'cTrader son yetkilendirmede bu hesaba izin vermedi. Yetkilendir\'e bas ve cTrader ekranında bu hesabı da işaretle.')) + '">⚠ ' + escapeHtml(jt('ctrader.card.revoked', 'Erişim izni yok')) + '</span>';
        } else if (ctAcc.is_syncing) {
          syncStateHtml = '<span class="ct-sync-state syncing">Senkronlanıyor…</span>';
        } else if (ctAcc.last_error) {
          // last_sync_at yalnızca BAŞARILI senkronda güncellenir; yani gösterilen zaman son başarılı olandır
          var lastOk = ctAcc.last_sync_at ? ' · ' + relativeTimeTr(ctAcc.last_sync_at) : '';
          syncStateHtml = '<span class="ct-sync-state error" title="' + escapeHtml('Son senkron başarısız: ' + ctAcc.last_error + (ctAcc.last_sync_at ? ' (son başarılı: ' + absoluteTime(ctAcc.last_sync_at) + ')' : '')) + '">⚠ Senkron başarısız' + escapeHtml(lastOk) + '</span>';
        } else if (ctAcc.last_sync_at) {
          syncStateHtml = '<span class="ct-sync-state" title="' + escapeHtml(absoluteTime(ctAcc.last_sync_at)) + '">Son senkron · <b>' + escapeHtml(relativeTimeTr(ctAcc.last_sync_at)) + '</b></span>';
        } else {
          syncStateHtml = '<span class="ct-sync-state">Henüz senkronlanmadı</span>';
        }

        // Bakiye: senkron sırasında cTrader'dan alınır; henüz yoksa ipucu göster
        var hasBalance = ctAcc.balance !== null && ctAcc.balance !== undefined && isFinite(Number(ctAcc.balance));
        var balanceHtml = hasBalance
          ? '<span class="ct-balance" title="' + escapeHtml(ctAcc.balance_updated_at ? 'Bakiye ' + absoluteTime(ctAcc.balance_updated_at) + ' itibarıyla (açık pozisyon K/Z dahil değil)' : 'Açık pozisyon K/Z dahil değil') + '">Bakiye <b>' + escapeHtml(formatAccountBalance(ctAcc.balance, ctAcc.balance_currency)) + '</b></span>'
          : '<span class="ct-balance muted" title="' + (ctAcc.last_sync_at ? 'Bakiye henüz alınamadı. Senkronla\'ya bastığında sunucu yeni sürümdeyse güncellenir.' : 'Bakiye ilk senkronda alınır') + '">Bakiye <b>—</b></span>';

        ctBarHtml = `
          <div class="journal-card-ctrader-bar" data-recon-kind="ctrader" data-recon-id="${escapeHtml(ctAcc.id)}">
            <img class="ct-logo" src="/images/platforms/ctrader_icon.png" alt="cTrader" width="22" height="22" />
            <div class="ct-info">
              <span class="ct-name">cTrader <em class="ct-env ${dotCls}">${typeTxt}</em></span>
              <span class="ct-login">#${loginTxt}</span>
            </div>
            ${accessRevoked
              ? `<button class="btn-card-sync reauth" type="button" data-reauth-journal="${escapeHtml(j.id)}" title="${escapeHtml(jt('ctrader.card.reauth_tip', 'cTrader yetkilendirme ekranına gider'))}">
              <i data-lucide="key-round"></i>
              <span>${escapeHtml(jt('ctrader.card.reauth', 'Yetkilendir'))}</span>
            </button>`
              : `<button class="btn-card-sync" type="button" onclick="window.wwSyncCtrader(event, '${ctAcc.ctid_trader_account_id}', '${j.id}', this)" title="Son senkron: ${ctAcc.last_sync_at ? new Date(ctAcc.last_sync_at).toLocaleTimeString() : 'Henüz yapılmadı'}">
              <i data-lucide="refresh-cw"></i>
              <span>Senkronla</span>
            </button>`}
            <div class="ct-meta">
              ${balanceHtml}
              ${syncStateHtml}
            </div>
            ${('auto_sync' in ctAcc && !accessRevoked) ? `<label class="ct-auto" title="${escapeHtml(jt('ctrader.card.auto_tip', 'Açıksa siteyi açtığında son senkronun üzerinden 30 dakika geçmişse yeni kapanan işlemler arka planda aktarılır.'))}">
              <input type="checkbox" class="ct-auto-input" data-acid="${escapeHtml(ctAcc.id)}" ${ctAcc.auto_sync ? 'checked' : ''} />
              <span class="ct-switch" aria-hidden="true"></span>
              <span class="ct-auto-text">${escapeHtml(jt('ctrader.card.auto', 'Siteye girdiğimde otomatik senkronla'))}</span>
            </label>` : ''}
          </div>
        `;
        ctMenuHtml = `<button class="journal-menu-item danger btn-unlink-ctrader" data-acid="${ctAcc.id}"><i data-lucide="unlink"></i> cTrader Bağlantısını Kes</button>`;
      } else {
        ctBarHtml = '';
        ctMenuHtml = '';
      }

      // Broker bağlı değilse boşluk yerine ince "Broker bağla" satırı (kartlar aynı hizada kalır)
      var connectHtml = (!ctAcc && !mt5Acc)
        ? `<button type="button" class="journal-card-connect" data-connect-journal="${escapeHtml(j.id)}">
            <span class="jcc-logos" aria-hidden="true">
              <img src="/images/platforms/ctrader_icon.png" alt="" width="16" height="16" loading="lazy" />
              <img src="/images/platforms/mt5.png" alt="" width="16" height="16" loading="lazy" />
              <img src="/images/platforms/mt4.png" alt="" width="16" height="16" loading="lazy" />
            </span>
            <span>${escapeHtml(jt('journal.card.connect', 'Broker bağla'))}</span>
            <i data-lucide="plus"></i>
          </button>`
        : '';

      card.innerHTML = `
        <div class="journal-card-top">
          ${topIconHtml}
          <div class="journal-card-title">
            <div class="journal-card-name" title="${safeName}">${safeName}</div>
            ${safeDesc ? `<div class="journal-card-desc" title="${safeDesc}">${safeDesc}</div>` : ''}
          </div>
          <div class="journal-card-actions">
            ${defaultBadge}
            <div class="journal-menu-wrap">
              <button class="journal-menu-btn" data-id="${escapeHtml(j.id)}" aria-label="Menü">
                <i data-lucide="more-vertical"></i>
              </button>
              <div class="journal-menu-dropdown">
                ${!j.is_default ? `<button class="journal-menu-item btn-make-default"><i data-lucide="check-circle"></i> ${i18n.t('journal.set_default')}</button>` : ''}
                <button class="journal-menu-item btn-edit"><i data-lucide="edit"></i> ${i18n.t('journal.edit')}</button>
                ${ctMenuHtml}
                ${mt5MenuHtml}
                ${!j.is_default ? `<button class="journal-menu-item danger btn-delete"><i data-lucide="trash-2"></i> ${i18n.t('journal.delete')}</button>` : ''}
              </div>
            </div>
          </div>
        </div>
        
        ${propBadge}

        <!-- Alt blok: broker çubuğu (ya da "Broker bağla") üstte, işlem sayısı + kâr/zarar HER ZAMAN en altta -->
        <div class="journal-card-bottom">
          ${ctBarHtml}
          ${mt5BarHtml}
          ${connectHtml}
          <div class="journal-card-stats">
            <span class="journal-card-count">${escapeHtml(tradesTxt).replace(/\d+/, function (m) { return '<b data-num>' + m + '</b>'; })}</span>
            <span class="journal-card-pnl ${pnlClass}" data-num>${pnlText}</span>
          </div>
        </div>
      `;
      
      grid.appendChild(card);
      
      // Events
      var moreBtnEl = card.querySelector('.journal-menu-btn');
      var dropdown = card.querySelector('.journal-menu-dropdown');
      moreBtnEl.onclick = function(e) {
        e.stopPropagation();
        document.querySelectorAll('.journal-menu-dropdown.open').forEach(el => {
          if (el !== dropdown) el.classList.remove('open');
        });
        dropdown.classList.toggle('open');
      };

      var btnUnlink = card.querySelector('.btn-unlink-ctrader');
      if (btnUnlink) {
        btnUnlink.onclick = async function(e) {
          e.stopPropagation();
          dropdown.classList.remove('open');
          var acid = btnUnlink.dataset.acid;
          if (await askDisconnect(jt('journal.wiz.unlink_confirm', 'cTrader hesabının bu defterle olan bağlantısını kesmek istediğine emin misin? (İşlemlerin silinmez)'))) {
            try {
              await window.sb.rpc('unlink_ctrader_account', { p_account_id: acid });
              if (window.showToast) window.showToast('Bağlantı kesildi.', 'success');
              renderJournals();
            } catch(err) {
              if (window.showToast) window.showToast('Hata: ' + err.message, 'error');
            }
          }
        };
      }
      
      var btnConnect = card.querySelector('.journal-card-connect');
      if (btnConnect) {
        btnConnect.onclick = function(e) {
          e.stopPropagation();
          if (typeof window.openBrokerModal === 'function') window.openBrokerModal(j.id, j.name);
        };
      }

      var btnMt5Connect = card.querySelector('.btn-mt5-connect');
      if (btnMt5Connect) {
        btnMt5Connect.onclick = function(e) {
          e.stopPropagation();
          dropdown.classList.remove('open');
          openMt5(j.id, j.name);
        };
      }
      var btnMt5Disc = card.querySelector('.btn-mt5-disconnect');
      if (btnMt5Disc) {
        btnMt5Disc.onclick = async function(e) {
          e.stopPropagation();
          dropdown.classList.remove('open');
          if (!(await askDisconnect(mt5Text(mt5Acc, 'mt5.menu.disconnect_confirm', 'MT5 bağlantısı kesilsin mi? WaweSync bu hesaptan işlem göndermeyi bırakır; aktarılmış işlemler defterde kalır.')))) return;
          try {
            await window.WwMt5.disconnect(window.sb, btnMt5Disc.dataset.acid);
            if (window.showToast) window.showToast(mt5Text(mt5Acc, 'mt5.menu.disconnected', 'MT5 bağlantısı kesildi.'), 'success');
            renderJournals();
          } catch (err) {
            if (window.showToast) window.showToast(jt('mt5.err.generic', 'Bağlanamadı. Lütfen tekrar dene.') + ' (' + (err && err.message) + ')', 'error');
          }
        };
      }

      // Otomatik senkron anahtarı: anında kaydedilir; hata olursa geri alınır
      var autoInput = card.querySelector('.ct-auto-input');
      if (autoInput) {
        autoInput.addEventListener('change', async function() {
          var wrap = autoInput.closest('.ct-auto');
          var want = autoInput.checked;
          if (wrap) wrap.classList.add('busy');
          try {
            var res = await window.sb.rpc('set_ctrader_auto_sync', { p_account_id: autoInput.dataset.acid, p_enabled: want });
            if (res && res.error) throw new Error(res.error.message);
            if (!res || !res.data || res.data.success !== true) throw new Error((res && res.data && res.data.error) || '');
            if (ctAcc) ctAcc.auto_sync = want;
            if (window.showToast) window.showToast(want
              ? jt('ctrader.card.auto_on', 'Otomatik senkron açıldı. Siteyi açtığında yeni işlemler kendiliğinden aktarılır.')
              : jt('ctrader.card.auto_off', 'Otomatik senkron kapatıldı.'), 'success');
            try { var cm = JSON.parse(localStorage.getItem('ww_cached_ctrader_map') || 'null'); if (cm && cm[j.id]) { cm[j.id].auto_sync = want; localStorage.setItem('ww_cached_ctrader_map', JSON.stringify(cm)); } } catch (e2) {}
          } catch (err) {
            autoInput.checked = !want;
            if (window.showToast) window.showToast(jt('ctrader.card.auto_failed', 'Ayar kaydedilemedi. Lütfen tekrar dene.') + (err && err.message ? ' (' + err.message + ')' : ''), 'error');
          } finally {
            if (wrap) wrap.classList.remove('busy');
          }
        });
      }

      // Erişim izni kalkmış hesap: cTrader yetkilendirmesine bu defterle git (dönüşte hesap seçimi sorulur)
      var btnReauth = card.querySelector('[data-reauth-journal]');
      if (btnReauth) {
        btnReauth.onclick = function(e) {
          e.stopPropagation();
          try { localStorage.setItem('ww_ctrader_target_journal', j.id); } catch (e2) {}
          if (window.CTRADER_CONFIG && typeof window.CTRADER_CONFIG.getAuthUrl === 'function') {
            window.location.href = window.CTRADER_CONFIG.getAuthUrl();
          }
        };
      }

      var btnEdit = card.querySelector('.btn-edit');
      if (btnEdit) {
        btnEdit.onclick = function(e) { e.stopPropagation(); dropdown.classList.remove('open'); openModal('edit', j.id); };
      }
      
      var btnDef = card.querySelector('.btn-make-default');
      if (btnDef) {
        btnDef.onclick = async function(e) {
          e.stopPropagation(); dropdown.classList.remove('open');
          try {
            await window.journal.switchDefaultJournal(j.id);
            if (window.showToast) window.showToast('Varsayılan hesap değiştirildi.', 'success');
            renderJournals();
          } catch (err) {
            if (window.showToast) window.showToast(err.message, 'error');
          }
        };
      }
      
      var btnDel = card.querySelector('.btn-delete');
      if (btnDel) {
        btnDel.onclick = function(e) {
          e.stopPropagation(); dropdown.classList.remove('open');
          deleteId = j.id;
          // trade_count yalnızca CANLI işlemleri sayar (list_journals, Migration 05). delete_journal backtest
          // aynalarını da siler; sayıları tıklama anında HEAD count ile okunur (satır indirilmez).
          var msgEl = document.getElementById('delete-modal-msg');
          var baseMsg = i18n.t('journal.delete_message').replace('{tradeCount}', j.trade_count || 0).replace('{strategyCount}', j.strategy_count || 0);
          msgEl.textContent = baseMsg;
          document.getElementById('delete-modal').classList.add('active');
          var askedFor = j.id;
          if (window.WwTrades) {
            window.WwTrades.count({ journalId: j.id, scope: 'backtest' }).then(function (r) {
              if (deleteId !== askedFor || !r || r.error || !r.count) return;
              var extra = i18n.t('journal.delete_message_backtest', { count: r.count });
              if (!extra || extra === 'journal.delete_message_backtest') extra = 'Ayrıca ' + r.count + ' backtest işlemi silinecek.';
              msgEl.textContent = baseMsg + ' ' + extra;
            });
          }
        };
      }
    });
    
    if (typeof lucide !== 'undefined') lucide.createIcons();
    if (window.WwNum) window.WwNum.intro(grid);   // işlem sayısı ve kâr/zarar ilk çizimde 0'dan sayar
    if (window.WwRecon) window.WwRecon.decorate(grid);
  }

  function tryRenderCachedJournals() {
    try {
      var rawJ = localStorage.getItem('ww_cached_journals_list');
      var rawProps = localStorage.getItem('ww_cached_props_map');
      var rawCt = localStorage.getItem('ww_cached_ctrader_map');
      if (rawJ) {
        var parsedJ = JSON.parse(rawJ);
        if (Array.isArray(parsedJ) && parsedJ.length > 0) {
          var pMap = new Map();
          if (rawProps) {
            var po = JSON.parse(rawProps);
            Object.keys(po).forEach(function(k) { pMap.set(k, po[k]); });
          }
          var cMap = new Map();
          if (rawCt) {
            var co = JSON.parse(rawCt);
            Object.keys(co).forEach(function(k) { cMap.set(k, co[k]); });
          }
          if (window.WwMt5 && !mt5Accounts.length) setMt5Accounts(window.WwMt5.cached() || []);
          drawJournalsGrid(parsedJ, pMap, cMap, isPro, window.__wwUserProfile || null);
        }
      }
    } catch(e) {}
  }

  // Önceki bilinen cTrader hesapları: bu oturumda çekilen liste, yoksa localStorage önbelleği
  function previousCtraderAccounts() {
    if (Array.isArray(window._allCtraderAccounts) && window._allCtraderAccounts.length) return window._allCtraderAccounts;
    try {
      var m = JSON.parse(localStorage.getItem('ww_cached_ctrader_map') || 'null');
      if (m && typeof m === 'object') return Object.keys(m).map(function(k) { return m[k]; });
    } catch (e) {}
    return [];
  }

  // cTrader durumunu çeker. Zaman aşımı / RPC hatası / bozuk cevapta BOŞ liste dönmez (eskiden dönüyordu: kartlardan
  // cTrader çubuğu ve bakiye kayboluyor, boş liste önbelleğe de yazılıyordu); önceki bilinen hesaplar korunur.
  async function fetchCtraderStatusSafe(timeoutMs) {
    var fallback = { data: { accounts: previousCtraderAccounts() }, stale: true };
    if (!window.sb || typeof window.sb.rpc !== 'function') return fallback;
    try {
      var res = await Promise.race([
        window.sb.rpc('get_ctrader_status'),
        new Promise(function(resolve) { setTimeout(function() { resolve(null); }, timeoutMs); })
      ]);
      if (!res || res.error || !res.data || !Array.isArray(res.data.accounts)) return fallback;
      return res;
    } catch (e) {
      return fallback;
    }
  }

  async function renderJournals() {
    // ⚡ 0ms SWR ÖNBELLEK: Önce RAM/localStorage'daki veriyi hemen bas
    tryRenderCachedJournals();

    if (_isRenderingJournals) return;
    _isRenderingJournals = true;

    try {
      await ensureDependencies();

      var user = await getAuthenticatedUser();
      if (!user) {
        var gridEl = document.getElementById('journals-grid');
        if (gridEl && (!journalsData || journalsData.length === 0)) gridEl.innerHTML = '';
        return;
      }

      // 🚀 PARALEL SORGULAMA: Profil, Defterler, Prop Hesapları ve cTrader verilerini tek turda eşzamanlı çek!
      var profilePromise = (async function() {
        if (window.__wwUserProfile) return { data: window.__wwUserProfile };
        if (!window.sb) return { data: null };
        try {
          var res = await window.sb.from('user_profiles').select('plan, max_journals').eq('id', user.id).maybeSingle();
          return res || { data: null };
        } catch (e) {
          return { data: null };
        }
      })();

      var journalsPromise = (async function() {
        if (!window.journal || typeof window.journal.listJournals !== 'function') return null;
        try {
          var res = await window.journal.listJournals();
          return Array.isArray(res) ? res : null;
        } catch (e) {
          console.warn('listJournals hatası:', e);
          return null;
        }
      })();

      var propPromise = (async function() {
        if (!window.PropService || typeof window.PropService.getActivePropAccounts !== 'function') return [];
        try {
          var res = await window.PropService.getActivePropAccounts();
          return Array.isArray(res) ? res : [];
        } catch (e) {
          return [];
        }
      })();

      var ctraderPromise = fetchCtraderStatusSafe(1500);
      var mt5Promise = window.WwMt5 ? window.WwMt5.fetchStatus(window.sb, 1500) : Promise.resolve({ accounts: [] });

      var [profRes, jListData, activeProps, ctRes, mt5Res] = await Promise.all([
        profilePromise,
        journalsPromise,
        propPromise,
        ctraderPromise,
        mt5Promise
      ]);
      setMt5Accounts(mt5Res && mt5Res.accounts);
      applyMt5Beta();

      var profile = profRes ? profRes.data : null;
      isPro = profile?.plan === 'premium';
      if (jListData !== null) {
        journalsData = jListData;
      }

      if (window.location.search.includes('test=') && (!journalsData || journalsData.length === 0)) {
        journalsData = [
          { id: 'j-ftmo', name: 'FTMO Challenge 100K', icon: 'briefcase', total_pnl: 4320.50, trade_count: 24, is_default: true, max_journals: 10 },
          { id: 'j-fn', name: 'FundedNext Stellar 50K', icon: 'zap', total_pnl: -1250.00, trade_count: 18, is_default: false, max_journals: 10 },
          { id: 'j-fp', name: 'FundingPips Master 100K', icon: 'target', total_pnl: 8120.00, trade_count: 42, is_default: false, max_journals: 10 },
          { id: 'j-pers', name: 'Personal Swing Account', icon: 'trending-up', total_pnl: 1450.20, trade_count: 15, is_default: false, max_journals: 10 }
        ];
      }

      // Active prop accounts lookup
      var propAccountsMap = new Map();
      if (window.location.search.includes('test=')) {
        propAccountsMap.set('j-ftmo', { journal_id: 'j-ftmo', template_key: 'ftmo-2step', phase_index: 0, rules: { firm: 'FTMO', phase_name: 'Phase 1 (Challenge)' } });
        propAccountsMap.set('j-fn', { journal_id: 'j-fn', template_key: 'fundednext-stellar-1step', phase_index: 0, rules: { firm: 'FundedNext', phase_name: 'Phase 1' } });
        propAccountsMap.set('j-fp', { journal_id: 'j-fp', template_key: 'fundingpips-2step', phase_index: 1, rules: { firm: 'FundingPips', phase_name: 'Phase 2 (Evaluation)' } });
      } else if (Array.isArray(activeProps)) {
        activeProps.forEach(function(pa) {
          if (pa && pa.journal_id) {
            propAccountsMap.set(pa.journal_id, pa);
          }
        });
      }

      // ⭐ cTrader hesap eşlemelerini yükle
      var ctraderAccountsMap = new Map();
      var allCtraderAccounts = [];
      if (ctRes && ctRes.data && Array.isArray(ctRes.data.accounts)) {
        allCtraderAccounts = ctRes.data.accounts;
        allCtraderAccounts.forEach(function(acc) {
          if (acc.journal_id) {
            ctraderAccountsMap.set(acc.journal_id, acc);
          }
        });
      }
      window._allCtraderAccounts = allCtraderAccounts;
      window._allJournalsList = journalsData;

      // Izgarayı taze verilerle güncelle; bakiye de taze olduğu için eşleşme yeniden okunur
      if (window.WwRecon) window.WwRecon.invalidate();
      drawJournalsGrid(journalsData, propAccountsMap, ctraderAccountsMap, isPro, profile);

      // Cache'e yaz (sadece başarılı bir liste alındığında)
      if (jListData !== null) {
        try {
          localStorage.setItem('ww_cached_journals_list', JSON.stringify(journalsData));
          var pObj = {};
          propAccountsMap.forEach(function(v, k) { pObj[k] = v; });
          localStorage.setItem('ww_cached_props_map', JSON.stringify(pObj));
          var cObj = {};
          ctraderAccountsMap.forEach(function(v, k) { cObj[k] = v; });
          localStorage.setItem('ww_cached_ctrader_map', JSON.stringify(cObj));
        } catch(e) {}
      }

      if (typeof lucide !== 'undefined') lucide.createIcons();
      
    } catch(err) {
      wwLog.error(err);
    } finally {
      _isRenderingJournals = false;
    }
  }
  
  function bootJournals() {
    initModals();

    JOURNALS_PAGE.on(document, 'click', function(e) {
      if (!e.target.closest('.journal-menu-dropdown')) {
        document.querySelectorAll('.journal-menu-dropdown.open').forEach(function(el) {
          el.classList.remove('open');
        });
      }
    });
    
    var cancelBtn = document.getElementById('wizard-btn-cancel') || document.getElementById('journal-modal-cancel');
    if (cancelBtn) cancelBtn.onclick = closeModal;
    
    window.saveJournalModal = async function() {
      var id = document.getElementById('journal-id')?.value;
      var name = (document.getElementById('journal-name')?.value || '').trim();
      var desc = (document.getElementById('journal-desc')?.value || '').trim();
      var color = getSelectedColor();
      var icon = getSelectedIcon();
      var tradeScope = getSelectedScope();

      var isProp = document.getElementById('journal-prop-toggle')?.checked;
      var propAccountId = document.getElementById('prop-account-id')?.value;
      var propTmplKey = document.getElementById('prop-template-select')?.value;
      var propPhaseIdx = Number(document.getElementById('prop-phase-select')?.value) || 0;
      var propBalSelVal = document.getElementById('prop-balance-select')?.value;
      var propStartingBal = propBalSelVal === 'custom' 
        ? Number(document.getElementById('prop-custom-balance')?.value) 
        : Number(propBalSelVal);
      var propStartDate = document.getElementById('prop-start-date')?.value;
      var propTzChoice = parseTzChoice(document.getElementById('prop-reset-tz-select')?.value);
      var propResetTz = propTzChoice.tz;
      
      if (!name) {
        if (window.showToast) window.showToast(i18n.t('journal.err_invalid_name'), 'error');
        goToWizardStep(1);
        return;
      }

      if (isProp) {
        if (!propStartingBal || propStartingBal <= 0 || isNaN(propStartingBal)) {
          if (window.showToast) window.showToast(i18n.t('prop.err_invalid_balance'), 'error');
          goToWizardStep(2);
          return;
        }
        if (!propStartDate) {
          if (window.showToast) window.showToast(i18n.t('prop.err_select_start_date'), 'error');
          goToWizardStep(2);
          return;
        }
        var todayStr = (window.WwTime ? window.WwTime.todayKey() : new Date().toISOString().slice(0, 10));
        if (propStartDate > todayStr) {
          if (window.showToast) window.showToast(i18n.t('prop.err_future_start_date'), 'error');
          goToWizardStep(2);
          return;
        }
        if (!propResetTz) {
          if (window.showToast) window.showToast(i18n.t('prop.err_select_reset_tz'), 'error');
          goToWizardStep(2);
          return;
        }
      }
      
      var btn = document.getElementById('journal-modal-save');
      if (btn) {
        btn.disabled = true;
        btn.textContent = '...';
      }

      try {
        var journalId = id;
        
        if (id) {
          await window.journal.updateJournal(id, { name, description: desc, color, icon, trade_scope: tradeScope });
        } else {
          var newJ = await window.journal.createJournal({ name, description: desc, color, icon, trade_scope: tradeScope });
          journalId = (newJ && newJ.id) ? newJ.id : (typeof newJ === 'string' ? newJ : null);
          if (!journalId) {
            var refreshedList = await window.journal.listJournals(true);
            var found = refreshedList.find(function(x) { return x.name === name; });
            if (found) journalId = found.id;
          }
        }

        // Manage prop account record
        if (window.PropService && journalId) {
          if (isProp) {
            var rawShift = parseFloat(document.getElementById('prop-time-shift-num')?.value);
            var propTimeShift = isNaN(rawShift) ? 0 : Math.min(14, Math.max(-14, rawShift));
            var defaultRules = (window.PropTemplates && propTmplKey !== 'custom') 
              ? window.PropTemplates.getDefaultRules(propTmplKey, propPhaseIdx, propStartingBal) 
              : {};
            var isCustomized = checkIsCustomized();
            var propRules = Object.assign({}, defaultRules);

            if (isCustomized || propTmplKey === 'custom') {
              propRules.is_customized = true;
              var targetVal = document.getElementById('prop-rule-target')?.value;
              propRules.profit_target_pct = (targetVal === '' || targetVal === null) ? null : Number(targetVal);
              var dailyVal = document.getElementById('prop-rule-daily')?.value;
              propRules.daily_loss_limit_pct = (dailyVal === '' || dailyVal === null || dailyVal === undefined) ? null : Number(dailyVal);
              // Kendi günlük yüzdeni yazdıysan şablonun dolar kademeleri (Apex PA) onun yerine geçmesin
              if (propRules.daily_loss_tiers && propRules.daily_loss_limit_pct !== (defaultRules ? defaultRules.daily_loss_limit_pct : null)) {
                propRules.daily_loss_tiers = null;
              }
              propRules.daily_loss_amount_base = document.getElementById('prop-rule-daily-base')?.value || 'initial_balance';
              propRules.max_loss_limit_pct = Number(document.getElementById('prop-rule-max')?.value) || 10;
              propRules.max_loss_type = document.getElementById('prop-rule-max-type')?.value || 'static';
              propRules.min_trading_days = Number(document.getElementById('prop-rule-min-days')?.value) || 0;
              
              var prevBasis = (defaultRules && defaultRules.consistency_rule && defaultRules.consistency_rule.basis) ? defaultRules.consistency_rule.basis : 'positive_days';
              var conVal = document.getElementById('prop-rule-consistency')?.value;
              if (conVal && Number(conVal) > 0) {
                propRules.consistency_rule = { enabled: true, max_single_day_profit_pct: Number(conVal), basis: prevBasis };
              } else {
                propRules.consistency_rule = { enabled: false, max_single_day_profit_pct: null, basis: prevBasis };
              }
            } else {
              propRules.is_customized = false;
            }
            propRules.reset_tz = propResetTz;
            propRules.reset_hour = propTzChoice.hour;
            propRules.phase_index = propPhaseIdx;
            propRules.news_rule = readNewsRule();

            var chosenPhase = getSelectedPhase();
            if (chosenPhase) {
              propRules.verified = Boolean(chosenPhase.verified);
              propRules.phase_name = chosenPhase.phase_name;
            }

            var propPayload = {
              journal_id: journalId,
              template_key: propTmplKey,
              starting_balance: propStartingBal,
              start_date: propStartDate,
              reset_tz: propResetTz,
              time_shift_hours: propTimeShift,
              phase_index: propPhaseIdx,
              rules: propRules
            };

            if (propAccountId) {
              await window.PropService.updatePropAccount(propAccountId, propPayload);
            } else {
              var existing = await window.PropService.getPropAccountByJournalId(journalId);
              if (existing) {
                await window.PropService.updatePropAccount(existing.id, propPayload);
              } else {
                await window.PropService.createPropAccount(propPayload);
              }
            }
          } else {
            // Prop mode was turned OFF
            if (propAccountId) {
              await window.PropService.deletePropAccount(propAccountId);
            } else if (id) {
              var existingAcc = await window.PropService.getPropAccountByJournalId(id);
              if (existingAcc) {
                await window.PropService.deletePropAccount(existingAcc.id);
              }
            }
          }
        }

        // Step 3: Broker Bağlantısı İşlemleri
        if (selectedBrokerChoice === 'ctrader' && journalId) {
          var select = document.getElementById('wizard-existing-ctrader-select');
          var chosenVal = select ? select.value : null;

          if (chosenVal && chosenVal !== 'new_oauth') {
            try {
              await window.sb.rpc('link_ctrader_account', {
                p_account_id: chosenVal,
                p_journal_id: journalId
              });
              if (window.showToast) {
                window.showToast(jt('journal.wiz.saved_linked', 'Hesap kaydedildi ve cTrader hesabın bağlandı!'), 'success');
              }
            } catch (ctLinkErr) {
              if (window.showToast) window.showToast(jt('journal.wiz.saved_link_failed', 'Hesap kaydedildi fakat broker bağlanamadı: {error}', { error: ctLinkErr.message }), 'warning');
            }
          } else {
            // Yeni cTrader OAuth yetkilendirmesi
            localStorage.setItem('ww_ctrader_target_journal', journalId);
            if (window.showToast) {
              window.showToast(jt('journal.wiz.redirecting', 'Hesap oluşturuldu! cTrader yetkilendirme ekranına yönlendiriliyorsun...'), 'info');
            }
            if (window.CTRADER_CONFIG && typeof window.CTRADER_CONFIG.getAuthUrl === 'function') {
              setTimeout(function() {
                window.location.href = window.CTRADER_CONFIG.getAuthUrl();
              }, 600);
              return;
            }
          }
        } else {
          if (window.showToast) {
            window.showToast(i18n.t(id ? 'prop.account_updated' : 'prop.account_created'), 'success');
          }
        }

        closeModal();
        renderJournals();
        // MT5: defter hazır, bağlama penceresi bu defterle açılır (kod girilince EA'ya teslim edilir)
        if ((selectedBrokerChoice === 'mt5' || selectedBrokerChoice === 'mt4') && journalId && mt5Enabled()) openMt5(journalId, name, selectedBrokerChoice);
      } catch (err) {
        if (err.code === 'QUOTA_EXCEEDED' || err.code === 'PROP_LIMIT_EXCEEDED') {
          if (typeof window.openUpgradeModal === 'function') {
            window.openUpgradeModal({ feature: 'journal' });
          } else if (window.showToast) {
            window.showToast(i18n.t('prop.err_quota_exceeded', { limit: err.limit || 1 }), 'error');
          }
        } else if (err.code === 'INVALID_TZ') {
          if (window.showToast) window.showToast(i18n.t('prop.err_invalid_tz'), 'error');
        } else {
          var msgKey = err.code ? 'journal.err_' + err.code.toLowerCase() : 'journal.err_generic';
          var msg = i18n.t(msgKey);
          if (msg === msgKey) msg = err.message;
          if (window.showToast) window.showToast(msg, 'error');
        }
      } finally {
        var btn = document.getElementById('journal-modal-save');
        if (btn) {
          btn.disabled = false;
          btn.textContent = (currentModalMode === 'edit') ? jt('journal.wiz.save_changes', 'Değişiklikleri Kaydet') : createButtonText(selectedBrokerChoice);
        }
      }
    };
    
    document.getElementById('delete-modal-cancel').onclick = function() {
      document.getElementById('delete-modal').classList.remove('active');
      deleteId = null;
    };
    
    document.getElementById('delete-modal-confirm').onclick = async function() {
      if (!deleteId) return;
      try {
        var btn = document.getElementById('delete-modal-confirm');
        btn.disabled = true;
        btn.textContent = '...';

        // Soft-delete prop account if linked
        if (window.PropService) {
          try {
            var linkedProp = await window.PropService.getPropAccountByJournalId(deleteId);
            if (linkedProp) {
              await window.PropService.deletePropAccount(linkedProp.id);
            }
          } catch (pDelErr) {}
        }
        
        await window.journal.deleteJournal(deleteId);
        if (window.showToast) window.showToast(i18n.t('prop.account_deleted'), 'success');
        
        document.getElementById('delete-modal').classList.remove('active');
        deleteId = null;
        renderJournals();
      } catch (err) {
        var msgKey = err.code ? 'journal.err_' + err.code.toLowerCase() : 'journal.err_generic';
        var msg = i18n.t(msgKey);
        if (msg === msgKey) msg = err.message;
        if (window.showToast) window.showToast(msg, 'error');
      } finally {
        var btn = document.getElementById('delete-modal-confirm');
        btn.disabled = false;
        btn.textContent = i18n.t('journal.delete_confirm');
      }
    };

    // ⭐ cTrader Broker Modal İşlemleri
    var currentBrokerJournalId = null;

    // İki görünüm: 'pick' (platform kartları) ve 'ct' (cTrader adımı). MT5/MT4 kartları kendi penceresini açar (applyMt5Beta).
    function showBrokerView(view) {
      var pick = document.getElementById('bm-view-pick'), ct = document.getElementById('bm-view-ct');
      if (pick) pick.hidden = view !== 'pick';
      if (ct) ct.hidden = view !== 'ct';
      if (view === 'ct') renderBrokerCt();
      var focus = view === 'ct' ? document.getElementById('bm-back') : document.getElementById('bm-choice-ctrader');
      if (focus) try { focus.focus({ preventScroll: true }); } catch (e) {}
    }

    // cTrader adımı: erişimi olan hesaplar listede; erişimi kalkanlar tek satır not. Tek ana düğme: mevcut hesap varsa
    // "Bu hesabı bağla" ana, yeni hesap yetkilendirme çerçeveli ikincil; hiç hesap yoksa yetkilendirme ana düğme.
    function renderBrokerCt() {
      var journalId = currentBrokerJournalId;
      var existingWrap = document.getElementById('existing-ctrader-wrap');
      var existingSelect = document.getElementById('existing-ctrader-select');
      var oauthBtn = document.getElementById('btn-oauth-ctrader');
      var oauthLabel = document.getElementById('btn-oauth-ctrader-label');
      var revokedNote = document.getElementById('bm-revoked-note');
      var accounts = window._allCtraderAccounts || [];
      var journals = window._allJournalsList || [];
      var usable = accounts.filter(function(a) { return a.access_revoked !== true; });
      var revokedN = accounts.length - usable.length;
      var hasExisting = usable.length > 0 && !!existingSelect && !!existingWrap;

      if (hasExisting) {
        var linkBtn = document.getElementById('btn-link-existing-ctrader');
        // varsayılan: bu deftere bağlı hesap, yoksa ilk boştaki hesap; ikisi de yoksa seçim yok (başka deftere bağlı
        // bir hesap ancak onaylanarak seçilir)
        renderCtPicker({
          select: existingSelect,
          host: document.getElementById('broker-ct-pick'),
          accounts: usable,
          journals: journals,
          journalId: journalId,
          includeNew: false,
          defaultValue: ctPickerDefault(usable, journalId, function() {
            var free = usable.find(function(a) { return !a.journal_id; });
            return free ? free.id : '';
          }),
          onChange: function(v) { if (linkBtn) linkBtn.disabled = !v; }
        });
        existingWrap.style.display = 'block';
      } else if (existingWrap) {
        existingWrap.style.display = 'none';
      }
      if (revokedNote) {
        revokedNote.hidden = !(hasExisting && revokedN > 0);
        if (!revokedNote.hidden) revokedNote.textContent = jt('journal.broker.revoked_note', '{n} hesabın erişim izni kalkmış. Yeni hesap yetkilendirerek geri getirebilirsin.', { n: revokedN });
      }
      if (oauthBtn) {
        oauthBtn.className = hasExisting ? 'broker-modal-btn-secondary' : 'broker-modal-btn-primary';
      }
      if (oauthLabel) {
        var key = hasExisting ? 'journal.broker.oauth_new' : 'journal.broker.oauth';
        oauthLabel.setAttribute('data-i18n', key);
        oauthLabel.textContent = hasExisting ? jt(key, 'Yeni bir cTrader hesabı yetkilendir') : jt(key, 'cTrader ile Yetkilendir ve Bağla');
      }
      if (typeof lucide !== 'undefined') try { lucide.createIcons(); } catch (e) {}
    }

    window.openBrokerModal = function(journalId, journalName) {
      currentBrokerJournalId = journalId;
      window.__wwBrokerJournalId = journalId;
      applyMt5Beta();
      var modal = document.getElementById('broker-modal');
      var nameEl = document.getElementById('broker-modal-journal-name');
      if (nameEl) nameEl.textContent = journalName || '';
      var ctNameEl = document.getElementById('bm-ct-journal-name');
      if (ctNameEl) ctNameEl.textContent = journalName || '';

      var ctCard = document.getElementById('bm-choice-ctrader');
      if (ctCard) ctCard.onclick = function() { showBrokerView('ct'); };
      var back = document.getElementById('bm-back');
      if (back) back.onclick = function() { showBrokerView('pick'); };

      if (modal) modal.classList.add('active');
      showBrokerView('pick');
      if (typeof lucide !== 'undefined') lucide.createIcons();
    };

    window.closeBrokerModal = function() {
      var modal = document.getElementById('broker-modal');
      if (modal) modal.classList.remove('active');
      currentBrokerJournalId = null;
    };

    var btnLinkExisting = document.getElementById('btn-link-existing-ctrader');
    if (btnLinkExisting) {
      btnLinkExisting.onclick = async function() {
        var select = document.getElementById('existing-ctrader-select');
        var accId = select ? select.value : null;
        if (!accId || !currentBrokerJournalId) return;

        btnLinkExisting.disabled = true;
        btnLinkExisting.textContent = jt('journal.broker.linking', 'Bağlanıyor…');

        try {
          var res = await window.sb.rpc('link_ctrader_account', {
            p_account_id: accId,
            p_journal_id: currentBrokerJournalId
          });
          if (res && res.data && res.data.success) {
            if (window.showToast) window.showToast(jt('journal.broker.linked_ok', 'cTrader hesabı deftere bağlandı.'), 'success');
            closeBrokerModal();
            renderJournals();
          } else {
            throw new Error(res?.data?.error || jt('journal.broker.link_failed', 'Bağlantı kurulamadı.'));
          }
        } catch(e) {
          if (window.showToast) window.showToast(e.message, 'error');
        } finally {
          btnLinkExisting.disabled = false;
          btnLinkExisting.textContent = jt('journal.broker.link_existing', 'Bu Hesabı Deftere Bağla');
        }
      };
    }

    var btnOauth = document.getElementById('btn-oauth-ctrader');
    if (btnOauth) {
      btnOauth.onclick = function() {
        if (!currentBrokerJournalId) return;
        localStorage.setItem('ww_ctrader_target_journal', currentBrokerJournalId);
        if (window.CTRADER_CONFIG && typeof window.CTRADER_CONFIG.getAuthUrl === 'function') {
          window.location.href = window.CTRADER_CONFIG.getAuthUrl();
        } else {
          if (window.showToast) window.showToast(jt('journal.broker.no_config', 'cTrader ayarları yüklenemedi. Sayfayı yenileyip tekrar dene.'), 'error');
        }
      };
    }
    
    // Anında render et (gecikmesiz)
    renderJournals();
    if (window.i18nReady) {
      window.i18nReady.then(function() {
        if (window.i18n && typeof window.i18n.apply === 'function') window.i18n.apply();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootJournals);
  } else {
    bootJournals();
  }
  
  JOURNALS_PAGE.on(document, 'journal-changed', renderJournals);

  // cTrader senkronu (navbar.js wwSyncCtrader, otomatik senkron) sayfayı yenilemez: 'trade-saved' gönderir, diğer
  // sayfalar onunla tazelenir. Bu sayfa o olayı dinlemez; senkron burada window.loadTrades()'i doğrudan çağırır
  // (kartlardaki "son senkron" ve bakiye yeni işlem olmasa da değişir).
  JOURNALS_PAGE.expose('loadTrades', renderJournals);
  
