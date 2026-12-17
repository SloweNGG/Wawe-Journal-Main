// ============================================================
// QUICK ADD MODAL - İŞLEM EKLEME
// ⭐ Emoji temizlendi, tüm ikonlar SVG (Lucide tarzı)
// ⭐ Custom Date Picker - dark/light tema uyumlu
// ⭐ i18n entegrasyonu tam
// ⭐ Broker CSV parser desteği (Türkçe brokerlar, MT4/5, cTrader, Binance, Bybit, Coinbase)
// ⭐ Excel (.xlsx/.xls) ve HTML (.htm/.html) dosya desteği
// ⭐ Drag & Drop ile dosya bırakma
// ⭐ INLINE CSV parser (build sorunundan bağımsız)
// ⭐ FIX: _qaInlineParse idx.direction içindeki 'islemacilisyoru' typo'su
//    'islemacilisyonu' olarak düzeltildi.
// ⭐ FIX: showBrokerPreview'a P&L sütunu eklendi.
// ⭐ FIX: fileToCsvText artık sheet_to_csv yerine sheet_to_json(raw:true)
//    kullanıyor. Böylece xlsx'teki "Net $" gibi para birimi başlıklı
//    sütunların ham sayı değerleri (locale yeniden biçimlendirmesi
//    devreye girmeden) parser'a ulaşır.
// ⭐ FIX: executeCsvImport içindeki PnL seçimi sıkılaştırıldı:
//    boş string, $ / ₺ / € sembolü, sonda boşluk gibi durumları da
//    güvenle temizleyip number'a çevirir. Broker'ın gerçek Net $
//    değeri varsa onu kullanır, yoksa calcPnL fallback'i çalışır.
// ============================================================

// ============================================================
// ⭐ INLINE CSV PARSER
// ============================================================

function _qaNormHeader(h) {
  return String(h || '')
    .replace(/^\uFEFF/, '')
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/ş/g, 's')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]/g, '');
}

function _qaSplitLine(line, delim) {
  var out = [], cur = '', q = false;
  for (var i = 0; i < line.length; i++) {
    var c = line[i], n = line[i + 1];
    if (c === '"') {
      if (q && n === '"') { cur += '"'; i++; }
      else { q = !q; }
    } else if (c === delim && !q) {
      out.push(cur.trim()); cur = '';
    } else {
      cur += c;
    }
  }
  out.push(cur.trim());
  return out;
}

function _qaDetectDelim(line) {
  var a = (line.match(/,/g) || []).length;
  var b = (line.match(/;/g) || []).length;
  var c = (line.match(/\t/g) || []).length;
  if (c >= a && c >= b) return '\t';
  if (b > a) return ';';
  return ',';
}

function _qaDate(raw) {
  if (!raw) return new Date().toISOString();
  raw = String(raw).trim();

  // Tercih edilen yol: BrokerDictionary.parseDate (içe aktarma saat dilimi ayarı, AM/PM, MM/DD-DD/MM takası).
  // Tam gün (UTC gece yarısı) sonuçlar sadece-tarih olarak ('YYYY-MM-DD') döner.
  if (typeof BrokerDictionary !== 'undefined' && typeof BrokerDictionary.parseDate === 'function') {
    var pd = BrokerDictionary.parseDate(raw);
    if (pd && !isNaN(pd.getTime())) {
      return (pd.getTime() % 86400000 === 0) ? pd.toISOString().slice(0, 10) : pd.toISOString();
    }
  }

  var hasOffset = /(?:Z|[+-]\d{2}(?::?\d{2})?)$/i.test(raw);

  var mIsoTime = raw.match(/^(\d{4})[-/.](\d{2})[-/.](\d{2})[T ](\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (mIsoTime) {
    if (hasOffset) {
      var parsedOffset = new Date(raw);
      if (!isNaN(parsedOffset.getTime())) return parsedOffset.toISOString();
    }
    var localDate = new Date(+mIsoTime[1], +mIsoTime[2] - 1, +mIsoTime[3], +mIsoTime[4], +mIsoTime[5], +(mIsoTime[6] || 0));
    if (!isNaN(localDate.getTime())) return localDate.toISOString();
  }

  var mDmyTime = raw.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})[T ](\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (mDmyTime) {
    var d1 = +mDmyTime[1], mo1 = +mDmyTime[2];
    if (mo1 > 12 && d1 <= 12) { var tmp = d1; d1 = mo1; mo1 = tmp; }
    if (hasOffset) {
      var isoStr = mDmyTime[3] + '-' + String(mo1).padStart(2, '0') + '-' + String(d1).padStart(2, '0') + 'T' +
                   mDmyTime[4].padStart(2, '0') + ':' + mDmyTime[5].padStart(2, '0') + ':' +
                   (mDmyTime[6] || '00').padStart(2, '0') + (raw.match(/(?:Z|[+-]\d{2}(?::?\d{2})?)$/i)?.[0] || '');
      var parsedDmyOffset = new Date(isoStr);
      if (!isNaN(parsedDmyOffset.getTime())) return parsedDmyOffset.toISOString();
    }
    var localDmy = new Date(+mDmyTime[3], mo1 - 1, d1, +mDmyTime[4], +mDmyTime[5], +(mDmyTime[6] || 0));
    if (!isNaN(localDmy.getTime())) return localDmy.toISOString();
  }

  var m1 = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (m1) return m1[3] + '-' + m1[2] + '-' + m1[1];
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  var m2 = raw.match(/^(\d{4})\.(\d{2})\.(\d{2})/);
  if (m2) return m2[1] + '-' + m2[2] + '-' + m2[3];
  var m3 = raw.match(/^(\d{2})\.(\d{2})\.(\d{4})/);
  if (m3) return m3[3] + '-' + m3[2] + '-' + m3[1];
  var d = new Date(raw);
  if (!isNaN(d.getTime())) return d.toISOString();
  return new Date().toISOString();
}

function _qaDir(raw) {
  if (!raw) return 'LONG';
  var v = String(raw).toUpperCase().trim();
  if (v === 'BUY' || v === 'LONG' || v === 'B' || v === 'L' || v === 'AL' || v === 'ALIŞ' || v === 'ALIS' || v === 'ALIM') return 'LONG';
  if (v === 'SELL' || v === 'SHORT' || v === 'S' || v === 'SH' || v === 'SAT' || v === 'SATIŞ' || v === 'SATIS' || v === 'SATIM') return 'SHORT';
  return 'LONG';
}

// Sıkı yön eşlemesi: tanınmayan değer (ör. "XYZ") LONG/SHORT'a SESSİZCE düşmez, null döner.
function _qaStrictDir(raw) {
  if (raw === null || raw === undefined || String(raw).trim() === '') return null;
  if (typeof BrokerDictionary !== 'undefined' && typeof BrokerDictionary.normalizeDirection === 'function') {
    return BrokerDictionary.normalizeDirection(raw);
  }
  var v = String(raw).toUpperCase().trim();
  if (['BUY', 'LONG', 'B', 'L', 'AL', 'ALIŞ', 'ALIS', 'ALIM'].indexOf(v) >= 0) return 'LONG';
  if (['SELL', 'SHORT', 'S', 'SH', 'SAT', 'SATIŞ', 'SATIS', 'SATIM'].indexOf(v) >= 0) return 'SHORT';
  return null;
}

function _qaSym(raw) {
  if (!raw) return '';
  return String(raw).toUpperCase().replace(/[\/\-_ ]/g, '').replace(/[^A-Z0-9]/g, '');
}

function _qaNum(v) {
  if (v === null || v === undefined) return NaN;
  var s = String(v).trim().replace(/\s/g, '').replace(',', '.');
  return parseFloat(s);
}

function _qaInlineParse(text, broker) {
  var lines = text.split(/\r?\n/).filter(function(l) { return l.trim(); });
  if (lines.length < 2) return { rows: [], errors: ['Dosya boş'], detected: 'unknown' };

  var delim = _qaDetectDelim(lines[0]);
  var headers = _qaSplitLine(lines[0], delim).map(_qaNormHeader);

  function fi() {
    for (var a = 0; a < arguments.length; a++) {
      var t = _qaNormHeader(arguments[a]);
      for (var b = 0; b < headers.length; b++) {
        if (headers[b] === t || headers[b].indexOf(t) >= 0) return b;
      }
    }
    return -1;
  }

  var idx = {
    symbol:     fi('sembol', 'symbol', 'enstruman', 'parite', 'item'),
    direction:  fi('islemacilisyonu', 'islemyonu', 'yon', 'direction', 'side', 'type'),
    date:       fi('kapatmazamani', 'kapaniszamani', 'closedatetime', 'closetime', 'tarih', 'date', 'time', 'opentime'),
    entry:      fi('girisfiyati', 'openprice', 'entryprice', 'entry', 'giris', 'price'),
    exit:       fi('kapanisfiyati', 'closeprice', 'cikisfiyati', 'exitprice', 'exit', 'cikis'),
    lot:        fi('kapanismiktari', 'miktar', 'lot', 'size', 'volume', 'qty', 'quantity'),
    pnl:        fi('totalpnl', 'net', 'net$', 'kz', 'kar', 'profit', 'pnl'),
    gross_pnl:  fi('positionpnl', 'grosspnl', 'gross', 'brut'),
    commission: fi('commission', 'komisyon', 'fee', 'ucret'),
    swap:       fi('swap', 'rollover', 'faiz'),
    comment:    fi('comment', 'yorum', 'aciklama', 'not', 'notes'),
    ticket:     fi('positionid', 'ticket', 'position', 'orderid'),
    sl:         fi('sl', 'stoploss', 'zarardurdur'),
    tp:         fi('tp', 'takeprofit', 'karal')
  };

  if (idx.symbol < 0) return { rows: [], errors: ['Sembol kolonu bulunamadı'], detected: 'unknown' };
  if (idx.entry < 0)  return { rows: [], errors: ['Giriş fiyatı kolonu bulunamadı'], detected: 'unknown' };

  var rows = [], errors = [];

  for (var i = 1; i < lines.length; i++) {
    var v = _qaSplitLine(lines[i], delim);
    if (v.length < 3) continue;

    var sym = _qaSym(v[idx.symbol]);
    if (!sym) { errors.push('Satır ' + (i+1) + ': Sembol yok'); continue; }

    var lot = idx.lot >= 0 ? _qaNum(v[idx.lot]) : NaN;
    if (isNaN(lot) || lot <= 0) { errors.push('Satır ' + (i+1) + ': Lot geçersiz'); continue; }

    var entry = _qaNum(v[idx.entry]);
    if (isNaN(entry) || entry === 0) { errors.push('Satır ' + (i+1) + ': Giriş geçersiz'); continue; }

    var exit = idx.exit >= 0 ? _qaNum(v[idx.exit]) : null;
    var sl = idx.sl >= 0 ? _qaNum(v[idx.sl]) : null;
    var tp = idx.tp >= 0 ? _qaNum(v[idx.tp]) : null;

    var comm = idx.commission >= 0 ? _qaNum(v[idx.commission]) : 0;
    if (isNaN(comm)) comm = 0;
    comm = Math.abs(comm);

    var sw = idx.swap >= 0 ? _qaNum(v[idx.swap]) : 0;
    if (isNaN(sw)) sw = 0;

    var grossPnl = idx.gross_pnl >= 0 ? _qaNum(v[idx.gross_pnl]) : null;
    if (isNaN(grossPnl)) grossPnl = null;

    var pnl = null;
    if (idx.pnl >= 0) {
      var pp = _qaNum(v[idx.pnl]);
      if (!isNaN(pp)) pnl = pp;
    }

    var cmt = idx.comment >= 0 && v[idx.comment] ? String(v[idx.comment]).trim() : '';
    var tkt = idx.ticket >= 0 && v[idx.ticket] ? String(v[idx.ticket]).trim() : '';

    rows.push({
      symbol: sym,
      direction: _qaDir(v[idx.direction]),
      lot: lot,
      entry_price: entry,
      exit_price: (exit === null || isNaN(exit)) ? null : exit,
      stop_loss: (sl === null || isNaN(sl)) ? null : sl,
      take_profit: (tp === null || isNaN(tp)) ? null : tp,
      trade_date: _qaDate(v[idx.date]),
      notes: cmt || 'CSV Import',
      pnl: pnl,
      gross_pnl: grossPnl,
      commission: comm,
      swap: sw,
      ticket: tkt || null
    });
  }

  return { rows: rows, errors: errors, detected: broker || 'generic' };
}

function ensureCsvParsers() {
  if (typeof window.parseCsvByBroker !== 'function') {
    window.parseCsvByBroker = function(text, broker) {
      return _qaInlineParse(text, broker);
    };
  }
  return Promise.resolve();
}

// ============================================================
// TEMA BAŞLATMA / TEMA DEĞİŞİMİNİ DİNLE → quick-add-boot.js
// (perf parça 2a: bu dosya artık ilk açılışta yükleniyor; sayfa açılışında çalışması gereken
// tema kodu her zaman yüklenen quick-add-boot.js'e taşındı)
// ============================================================

// ============================================================
// DATE PICKER STİLLERİ - HEAD'E INJECT EDİLİR
// ============================================================

(function injectDatePickerStyles() {
  if (document.getElementById('qa-date-picker-styles')) return;
  var style = document.createElement('style');
  style.id = 'qa-date-picker-styles';
  style.textContent = `
.qa-date-input-wrap { position: relative; }
.qa-date-input-wrap input { width: 100%; padding-right: 36px !important; cursor: pointer; }
.qa-date-input-icon { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); color: var(--qa-muted, #6b6b80); pointer-events: none; display: flex; align-items: center; justify-content: center; width: 16px; height: 16px; }
.qa-date-input-icon svg { width: 16px; height: 16px; stroke: currentColor; fill: none; }
.qa-date-picker-overlay { position: fixed; inset: 0; z-index: 9999; background: transparent; display: none; }
.qa-date-picker-overlay.open { display: block; }
.qa-date-picker { position: fixed; z-index: 10000; background: var(--qa-surface, #111118); border: 1px solid var(--qa-border-strong, rgba(255,255,255,0.12)); border-radius: 14px; padding: 14px; box-shadow: 0 20px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(var(--ac-b1-rgb),0.08); width: 300px; font-family: var(--qa-font-body); color: var(--qa-text, #e8e8f0); opacity: 0; visibility: hidden; transform: translateY(-6px) scale(0.97); transition: opacity 0.18s ease, transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), visibility 0.18s; pointer-events: none; user-select: none; -webkit-user-select: none; }
.qa-date-picker.open { opacity: 1; visibility: visible; transform: translateY(0) scale(1); pointer-events: auto; }
.qa-date-picker-header { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid var(--qa-border, rgba(255,255,255,0.06)); }
.qa-dp-nav { width: 32px; height: 32px; flex-shrink: 0; border-radius: 8px; background: transparent; border: 1px solid var(--qa-border, rgba(255,255,255,0.06)); color: var(--qa-muted, #6b6b80); cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.15s ease; padding: 0; }
.qa-dp-nav svg { width: 16px; height: 16px; stroke: currentColor; fill: none; stroke-width: 2; }
.qa-dp-nav:hover { border-color: var(--qa-accent, var(--ac-b1)); color: var(--qa-accent, var(--ac-b1)); background: rgba(var(--ac-b1-rgb),0.08); }
.qa-dp-nav:active { transform: scale(0.94); }
.qa-dp-title { flex: 1; background: transparent; border: none; color: var(--qa-text, #e8e8f0); font-family: var(--font); font-weight: 600; font-size: 13px; padding: 6px 10px; border-radius: 8px; cursor: default; text-align: center; }
.qa-date-picker-weekdays { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; margin-bottom: 4px; }
.qa-dp-weekday { text-align: center; font-size: 10px; font-weight: 600; color: var(--qa-muted, #6b6b80); padding: 6px 0; text-transform: uppercase; letter-spacing: 0.05em; }
.qa-date-picker-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; }
.qa-dp-day { aspect-ratio: 1 / 1; min-height: 34px; border-radius: 8px; background: transparent; border: 1px solid transparent; color: var(--qa-text, #e8e8f0); font-family: inherit; font-size: 12px; font-weight: 500; cursor: pointer; transition: all 0.12s ease; display: flex; align-items: center; justify-content: center; padding: 0; }
.qa-dp-day:hover { background: rgba(var(--ac-b1-rgb),0.12); color: var(--qa-accent-light, var(--ac-l1)); }
.qa-dp-day:active { transform: scale(0.94); }
.qa-dp-day.other-month { color: var(--qa-muted, #6b6b80); opacity: 0.4; }
.qa-dp-day.today { border-color: var(--qa-accent, var(--ac-b1)); color: var(--qa-accent, var(--ac-b1)); font-weight: 700; }
.qa-dp-day.selected { background: linear-gradient(135deg, var(--ac), var(--ac-l1)); color: #fff; border-color: transparent; box-shadow: 0 4px 12px rgba(var(--ac-rgb),0.4); font-weight: 700; }
.qa-dp-day.selected:hover { color: #fff; transform: scale(1.04); }
.qa-date-picker-footer { display: flex; gap: 6px; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--qa-border, rgba(255,255,255,0.06)); }
.qa-dp-footer-btn { flex: 1; padding: 7px 10px; border-radius: 8px; background: transparent; border: 1px solid var(--qa-border, rgba(255,255,255,0.06)); color: var(--qa-muted, #6b6b80); font-family: inherit; font-size: 11px; font-weight: 600; cursor: pointer; transition: all 0.15s ease; }
.qa-dp-footer-btn:hover { border-color: var(--qa-accent, var(--ac-b1)); color: var(--qa-accent, var(--ac-b1)); background: rgba(var(--ac-b1-rgb),0.06); }
.qa-dp-footer-btn:active { transform: scale(0.96); }
body.light-theme .qa-date-picker { background: #ffffff; border-color: rgba(0,0,0,0.08); box-shadow: 0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(var(--ac-b1-rgb),0.06); color: #1a1a2e; }
body.light-theme .qa-date-picker-header { border-bottom-color: rgba(0,0,0,0.06); }
body.light-theme .qa-dp-nav { border-color: rgba(0,0,0,0.08); color: #6b6b80; }
body.light-theme .qa-dp-nav:hover { border-color: var(--ac-b1); color: var(--ac-b1); background: rgba(var(--ac-b1-rgb),0.06); }
body.light-theme .qa-dp-title { color: #1a1a2e; }
body.light-theme .qa-dp-weekday { color: #9999aa; }
body.light-theme .qa-dp-day { color: #1a1a2e; }
body.light-theme .qa-dp-day:hover { background: rgba(var(--ac-b1-rgb),0.1); color: var(--ac-b1); }
body.light-theme .qa-dp-day.other-month { color: #bbbbcc; }
body.light-theme .qa-dp-day.today { border-color: var(--ac-b1); color: var(--ac-b1); }
body.light-theme .qa-dp-day.selected { background: linear-gradient(135deg, var(--ac-b1), var(--ac-b3)); color: #fff; border-color: transparent; box-shadow: 0 4px 12px rgba(var(--ac-b1-rgb),0.35); }
body.light-theme .qa-date-picker-footer { border-top-color: rgba(0,0,0,0.06); }
body.light-theme .qa-dp-footer-btn { border-color: rgba(0,0,0,0.08); color: #6b6b80; }
body.light-theme .qa-dp-footer-btn:hover { border-color: var(--ac-b1); color: var(--ac-b1); background: rgba(var(--ac-b1-rgb),0.06); }
@media (max-width: 480px) {
  .qa-date-picker { width: calc(100vw - 32px); max-width: 320px; }
  .qa-dp-day { min-height: 40px; font-size: 13px; }
}
`;
  document.head.appendChild(style);
})();

// ============================================================
// SHEETJS LAZY LOADER (Excel desteği)
// ============================================================

let _xlsxLoading = null;
function loadXLSX() {
  if (typeof XLSX !== 'undefined') return Promise.resolve();
  if (_xlsxLoading) return _xlsxLoading;
  _xlsxLoading = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
  return _xlsxLoading;
}

async function fileToCsvText(file) {
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls')) {
    await loadXLSX();
    const wb = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: false, cellNF: false, cellText: false });
    const sheet = wb.Sheets[wb.SheetNames[0]];

    // ⭐ FIX: sheet_to_csv yerine sheet_to_json kullan — böylece "Net $"
    // gibi para birimi başlıklı sütunlardaki değerler ham sayı olarak gelir,
    // locale yeniden biçimlendirmesi devreye girmez.
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: true, defval: '' });

    if (!rows || rows.length === 0) return '';

    function esc(v) {
      if (v === null || v === undefined) return '';
      var s = String(v);
      if (s.indexOf(',') !== -1 || s.indexOf('"') !== -1 || s.indexOf('\n') !== -1) {
        return '"' + s.replace(/"/g, '""') + '"';
      }
      return s;
    }

    return rows.map(function(row) {
      return (row || []).map(esc).join(',');
    }).join('\n');
  }

  if (lowerName.endsWith('.htm') || lowerName.endsWith('.html')) {
    const text = await file.text();
    const doc = new DOMParser().parseFromString(text, 'text/html');
    const tables = doc.querySelectorAll('table');
    if (!tables.length) return text;

    let bestTable = tables[0];
    let bestRowCount = 0;
    tables.forEach(function(t) {
      const rc = t.querySelectorAll('tr').length;
      if (rc > bestRowCount) { bestRowCount = rc; bestTable = t; }
    });

    const rows = Array.from(bestTable.querySelectorAll('tr')).map(function(tr) {
      return Array.from(tr.querySelectorAll('th,td')).map(function(td) {
        const t = (td.textContent || '').trim().replace(/\s+/g, ' ');
        return '"' + t.replace(/"/g, '""') + '"';
      }).join(',');
    });
    return rows.join('\n');
  }

  return await file.text();
}

// ============================================================
// ANA MODÜL
// ============================================================

(function() {
  'use strict';

  function t(key, params) {
    try {
      if (typeof quickI18n !== 'undefined' && typeof quickI18n.t === 'function') {
        return quickI18n.t(key, params);
      }
    } catch(e) {}
    return key;
  }

  const CHUNK_SIZE = 500;
  const MULTIPLIER_MAP = { forex: 100000, gold: 100, index: 10, crypto: 1, other: 1 };

  // Fiyat farkı × lot × çarpan, paritenin KOTASYON para birimindedir (USDJPY → JPY). Hesap para birimi paritenin baz
  // para birimiyse (USD hesapta USDJPY/USDCAD/USDCHF, EUR hesapta EURUSD/EURGBP) sonuç çıkış fiyatına bölünerek hesap para
  // birimine çevrilir: kesin dönüşüm, kur gerekmez. Çapraz paritede (USD hesapta EURJPY) kur bilinmediği için çevrilmez.
  const CURRENCY_CODES = { '$': 'USD', '€': 'EUR', '£': 'GBP', '₺': 'TRY', '¥': 'JPY' };
  function accountCurrencyCode() {
    let c = '$';
    try { c = (typeof window.getCurrencySymbol === 'function' ? window.getCurrencySymbol() : '') || localStorage.getItem('ww_currency') || '$'; } catch (e) {}
    c = String(c).trim();
    return CURRENCY_CODES[c] || (/^[A-Za-z]{3}$/.test(c) ? c.toUpperCase() : 'USD');
  }
  function toAccountCurrency(raw, symbol, exit) {
    const s = String(symbol || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (!(exit > 0) || s.length < 6 || guessInstrument(s) !== 'forex') return raw;
    const acc = accountCurrencyCode();
    const base = s.slice(0, 3), quote = s.slice(3, 6);
    if (quote === acc) return raw;
    if (base === acc) return raw / exit;
    if (typeof window !== 'undefined' && window.WwFx && typeof window.WwFx.toAccountPnL === 'function') {
      return window.WwFx.toAccountPnL(raw, symbol, exit, acc);
    }
    return raw;
  }

  function guessInstrument(symbol) {
    if (typeof BrokerDictionary !== 'undefined' && typeof BrokerDictionary.guessInstrument === 'function') {
      return BrokerDictionary.guessInstrument(symbol);
    }
    const s = String(symbol || '').toUpperCase().trim();
    const letters = s.replace(/[^A-Z]/g, '');
    const FIAT = 'EUR|USD|GBP|JPY|CHF|CAD|AUD|NZD|TRY|ZAR|MXN|SEK|NOK|PLN|SGD|HKD|CNH|CZK|HUF|DKK|THB|ILS|RUB|CNY';
    // BrokerDictionary.guessInstrument ile aynı mantık: forex önce, kripto sabitlenmiş eşleşme
    if (/(XAU|GOLD|XAG|SILVER|XPT|PLATINUM|XPD)/.test(s)) return 'gold';
    if (new RegExp('^(' + FIAT + ')(' + FIAT + ')(?![A-Z]{4,})').test(letters)) return 'forex';
    if (/^(XBT|BTC|ETH|SOL|ADA|XRP|DOGE|BNB|LTC|TRX|MATIC|AVAX|DOT|LINK|SHIB|NEAR|FTM)/.test(letters) || /(USDT|USDC|BUSD)$/.test(letters)) return 'crypto';
    if (/(US30|NAS|NAS100|SPX|SP500|DAX|UK100|JP225|USTEC|GER40|GER30|FRA40|DE40|DE30|DJ30|WS30|US100|US500|NIKKEI|FTSE)/.test(s)) return 'index';
    if (letters.length === 6) return 'forex';
    return 'other';
  }

  // ⭐ YENİ: Broker'ın gerçek Net $ değerini (varsa) sıkıca okuyup number
  // döndürür. Boş string, null, undefined, $ / ₺ / € sembolleri, sonda
  // boşluk, Türkçe ondalık virgül gibi tüm durumları güvenle temizler.
  // Geçerli bir sayı yoksa null döner.
  function parseStoredPnl(raw) {
    if (raw === null || raw === undefined) return null;
    var s = String(raw).trim();
    if (s === '' || s === '-' || s === '—') return null;
    // Para birimi sembolleri ve boşlukları sil
    s = s.replace(/[$₺€£¥\s]/g, '');
    // Türkçe ondalık virgül → nokta
    s = s.replace(',', '.');
    var n = parseFloat(s);
    if (isNaN(n) || !isFinite(n)) return null;
    return n;
  }

  const ICONS = {
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    buy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 17 9 11 13 15 21 6"/><polyline points="15 6 21 6 21 12"/></svg>',
    sell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 7 9 13 13 9 21 18"/><polyline points="15 18 21 18 21 12"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
    fileLarge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="24" height="24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M9 6h11"/><path d="M9 12h11"/><path d="M9 18h11"/><path d="M4 6h.01"/><path d="M4 12h.01"/><path d="M4 18h.01"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><polyline points="20 6 9 17 4 12"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M12 3v12"/><path d="m7 8 5-5 5 5"/><path d="M5 21h14"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    spinner: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14" style="animation:qaSpin 0.6s linear infinite;"><circle cx="12" cy="12" r="9" opacity="0.25"/><path d="M21 12a9 9 0 0 0-9-9"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    arrowUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>',
    arrowDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    reorder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16"/><path d="M4 7l3-3 3 3"/><path d="M17 20V4"/><path d="M14 17l3 3 3-3"/></svg>',
    chevronLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" width="13" height="13"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>'
  };

  function badgeIcon(type) {
    const map = {
      loading: { icon: ICONS.spinner, color: 'var(--accent, #7c6dfa)' },
      success: { icon: ICONS.check, color: 'var(--green, #22c55e)' },
      error: { icon: ICONS.close, color: 'var(--red, #ef4444)' },
      warning: { icon: ICONS.alert, color: 'var(--red, #ef4444)' }
    };
    const m = map[type] || map.loading;
    return '<span style="display:inline-flex;color:' + m.color + ';">' + m.icon + '</span>';
  }

  function logTag(type) {
    if (type === 'warning') {
      return '<span style="color:var(--accent2,#9b8bfa);font-weight:600;">!</span>';
    }
    return '<span style="color:var(--red,#ef4444);font-weight:600;">×</span>';
  }

  function chunkArray(arr, size) {
    var chunks = [];
    for (var i = 0; i < arr.length; i += size) {
      chunks.push(arr.slice(i, i + size));
    }
    return chunks;
  }

  // ============================================================
  // STATE
  // ============================================================
  let currentSide = 'BUY';
  let currentTab = 'price';
  let strategiesList = [];
  let isSubmitting = false;
  let csvFile = null;
  let isImporting = false;
  let currentInstrument = 'forex';
  let currentMultiplier = 100000;
  let csvPreviewData = null;
  // Tradovate Cash History ({ name, text }): işlem dosyasıyla birlikte seçilen ya da sonradan bırakılan komisyon dosyası
  let csvCash = null;

  let datePickerState = { isOpen: false, viewYear: 2026, viewMonth: 0, selectedDate: null };
  let datePickerTargetInput = null;

  function el(id) { return document.getElementById(id); }
  function qsa(selector) { return document.querySelectorAll(selector); }

  function checkGlobals() {
    const required = {
      'sb': typeof sb !== 'undefined',
      'requireAuth': typeof requireAuth === 'function',
      'calcPnL': typeof calcPnL === 'function',
      'calcRR': typeof calcRR === 'function',
      'formatCurrency': typeof formatCurrency === 'function',
      'showToast': typeof showToast === 'function'
    };
    const missing = Object.keys(required).filter(k => !required[k]);
    if (missing.length > 0) {
      wwLog.warn('Eksik global bağımlılıklar:', missing.join(', '));
      return false;
    }
    return true;
  }

  function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ============================================================
  // DATE PICKER HELPERS
  // ============================================================

  function isoDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  // "Bugün" (varsayılan işlem tarihi): Ayarlar > Görünüm > Saat ve Gün'deki saat dilimi ve gün başlangıcına
  // göre. (Eskiden cihaz saati veya UTC günü kullanılıyordu: UTC+3'te 00:00-03:00 arası dünün tarihi çıkıyordu.)
  function todayIso() {
    return (window.WwTime && typeof window.WwTime.todayKey === 'function') ? window.WwTime.todayKey() : isoDate(new Date());
  }

  function getLocale(lang) {
    return lang === 'tr' ? 'tr-TR' : lang === 'de' ? 'de-DE' : 'en-US';
  }

  function formatDateDisplay(iso, lang) {
    if (!iso) return '';
    try {
      const l = lang || (typeof quickI18n !== 'undefined' ? quickI18n.getCurrentLanguage() : 'tr');
      const d = new Date(iso + 'T00:00:00');
      if (isNaN(d.getTime())) return iso;
      return new Intl.DateTimeFormat(getLocale(l), { day: 'numeric', month: 'short', year: 'numeric' }).format(d);
    } catch(e) { return iso; }
  }

  function getWeekdayNames(lang) {
    try {
      const ref = new Date(2024, 0, 1);
      const names = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(ref);
        d.setDate(ref.getDate() + i);
        names.push(new Intl.DateTimeFormat(getLocale(lang), { weekday: 'short' }).format(d));
      }
      return names;
    } catch(e) { return ['Mo','Tu','We','Th','Fr','Sa','Su']; }
  }

  function getMonthTitle(year, month, lang) {
    try {
      const l = lang || (typeof quickI18n !== 'undefined' ? quickI18n.getCurrentLanguage() : 'tr');
      const d = new Date(year, month, 1);
      const monthName = new Intl.DateTimeFormat(getLocale(l), { month: 'long' }).format(d);
      return monthName.charAt(0).toUpperCase() + monthName.slice(1) + ' ' + year;
    } catch(e) { return year + '-' + (month + 1); }
  }

  function renderDatePicker() {
    const grid = el('qa-dp-grid');
    const title = el('qa-dp-title');
    const weekdays = el('qa-dp-weekdays');
    if (!grid || !title || !weekdays) return;

    const lang = (typeof quickI18n !== 'undefined') ? quickI18n.getCurrentLanguage() : 'tr';
    const year = datePickerState.viewYear;
    const month = datePickerState.viewMonth;

    title.textContent = getMonthTitle(year, month, lang);

    const dayNames = getWeekdayNames(lang);
    weekdays.innerHTML = dayNames.map(n => '<div class="qa-dp-weekday">' + escapeHtml(n) + '</div>').join('');

    const firstOfMonth = new Date(year, month, 1);
    const firstDayOfWeek = (firstOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = isoDate(today);
    const selectedIso = datePickerState.selectedDate;

    const cells = [];
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      cells.push({ day, date: new Date(year, month - 1, day), otherMonth: true });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({ day, date: new Date(year, month, day), otherMonth: false });
    }
    const remaining = 42 - cells.length;
    for (let i = 1; i <= remaining; i++) {
      cells.push({ day: i, date: new Date(year, month + 1, i), otherMonth: true });
    }

    grid.innerHTML = cells.map(cell => {
      const iso = isoDate(cell.date);
      const isToday = iso === todayStr;
      const isSelected = iso === selectedIso;
      const classes = ['qa-dp-day'];
      if (cell.otherMonth) classes.push('other-month');
      if (isToday) classes.push('today');
      if (isSelected) classes.push('selected');
      return '<button type="button" class="' + classes.join(' ') + '" data-date="' + iso + '">' + cell.day + '</button>';
    }).join('');
  }

  function openDatePicker(input) {
    if (!input) return;
    datePickerTargetInput = input;

    let iso = input.getAttribute('data-iso') || '';
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
      iso = todayIso();
    }

    let baseDate;
    try { baseDate = new Date(iso + 'T00:00:00'); } catch(e) { baseDate = new Date(); }
    if (isNaN(baseDate.getTime())) baseDate = new Date();

    datePickerState.viewYear = baseDate.getFullYear();
    datePickerState.viewMonth = baseDate.getMonth();
    datePickerState.selectedDate = iso;
    datePickerState.isOpen = true;

    renderDatePicker();

    const picker = el('qa-date-picker');
    const overlay = el('qa-date-picker-overlay');
    if (!picker) return;

    const rect = input.getBoundingClientRect();
    const pickerWidth = 300;
    const pickerHeight = 360;
    const viewportH = window.innerHeight;
    const viewportW = window.innerWidth;
    const margin = 8;

    let top = rect.bottom + margin;
    let left = rect.left;

    if (top + pickerHeight > viewportH - margin) {
      const above = rect.top - pickerHeight - margin;
      top = above >= margin ? above : Math.max(margin, viewportH - pickerHeight - margin);
    }
    if (left + pickerWidth > viewportW - margin) left = viewportW - pickerWidth - margin;
    if (left < margin) left = margin;

    picker.style.top = top + 'px';
    picker.style.left = left + 'px';
    picker.classList.add('open');
    if (overlay) overlay.classList.add('open');
  }

  function closeDatePicker() {
    const picker = el('qa-date-picker');
    const overlay = el('qa-date-picker-overlay');
    if (picker) picker.classList.remove('open');
    if (overlay) overlay.classList.remove('open');
    datePickerState.isOpen = false;
    datePickerTargetInput = null;
  }

  function selectDate(iso) {
    const input = datePickerTargetInput;
    if (input) {
      input.value = formatDateDisplay(iso);
      input.setAttribute('data-iso', iso);
    }
    datePickerState.selectedDate = iso;
    closeDatePicker();
  }

  function prevMonth() {
    datePickerState.viewMonth--;
    if (datePickerState.viewMonth < 0) { datePickerState.viewMonth = 11; datePickerState.viewYear--; }
    renderDatePicker();
  }

  function nextMonth() {
    datePickerState.viewMonth++;
    if (datePickerState.viewMonth > 11) { datePickerState.viewMonth = 0; datePickerState.viewYear++; }
    renderDatePicker();
  }

  // ============================================================
  // MODAL HTML
  // ============================================================

  function getModalHTML() {
    const today = todayIso();
    const todayDisplay = formatDateDisplay(today);

    return `
      <div class="quick-add-overlay" id="quick-add-overlay">
        <div class="quick-add-modal">

          <div class="quick-add-header">
            <h2 data-quick-i18n="quickmodal.title">İşlem Ekle</h2>
            <button type="button" class="close-btn" id="quick-add-close" aria-label="Close">${ICONS.close}</button>
          </div>

          <div class="quick-add-tabs" id="quick-tabs">
            <button type="button" class="quick-tab active" data-tab="price" data-quick-i18n-title="quickmodal.tab_reorder_hint">${ICONS.edit}<span data-quick-i18n="quickmodal.tab_price">Fiyattan Hesapla</span></button>
            <button type="button" class="quick-tab" data-tab="csv" data-quick-i18n-title="quickmodal.tab_reorder_hint">${ICONS.file}<span data-quick-i18n="quickmodal.tab_csv">CSV İçe Aktar</span></button>
            <button type="button" class="quick-tab" data-tab="bulk" data-quick-i18n-title="quickmodal.tab_reorder_hint">${ICONS.list}<span data-quick-i18n="quickmodal.tab_bulk">Toplu Metin</span></button>
            <button type="button" class="quick-tab qa-tab-ai" data-tab="ai" data-quick-i18n-title="quickmodal.tab_reorder_hint">${ICONS.sparkle}<span data-quick-i18n="quickmodal.tab_ai">AI ile Ekle</span></button>
            <button type="button" class="qa-tab-order-btn" id="qa-tab-order-btn" aria-haspopup="true" aria-expanded="false" aria-controls="qa-tab-order-pop" data-quick-i18n-title="quickmodal.tab_order_title" title="Sekme sırası">${ICONS.reorder}</button>
          </div>

          <!-- Sekme sırası (initTabReorder): ↑/↓ ile taşı, ilk sekme açılışta seçili gelir -->
          <div class="qa-tab-order-pop" id="qa-tab-order-pop" role="dialog" aria-labelledby="qa-tab-order-head" hidden>
            <div class="qa-tab-order-head" id="qa-tab-order-head" data-quick-i18n="quickmodal.tab_order_title">Sekme sırası</div>
            <ol class="qa-tab-order-list" id="qa-tab-order-list"></ol>
            <div class="qa-tab-order-foot">
              <span class="qa-tab-order-note" data-quick-i18n="quickmodal.tab_order_note">İlk sıradaki sekme açılışta seçili gelir.</span>
              <button type="button" class="qa-tab-order-reset" id="qa-tab-order-reset" data-quick-i18n="quickmodal.tab_order_reset">Sıfırla</button>
            </div>
          </div>

          <div class="quick-add-body">
            <div class="quick-add-error" id="quick-add-error">
              ${ICONS.alert}
              <span id="quick-add-error-text"></span>
            </div>

            <div class="quick-tab-content active" id="tab-price">
              <div class="qa-grid-layout">
                <!-- Sol Kolon: İşlem Temel Bilgileri -->
                <div class="qa-col-left">
                  <div class="quick-add-row qa-row-sym-side">
                    <div class="quick-add-field">
                      <label for="price-symbol" data-quick-i18n="quickmodal.symbol">Sembol *</label>
                      <div class="qa-sym-wrap">
                        <input type="text" id="price-symbol" placeholder="EURUSD" style="text-transform:uppercase;" autofocus
                               autocomplete="off" spellcheck="false" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="qa-sym-list">
                        <div class="qa-sym-list" id="qa-sym-list" role="listbox" hidden></div>
                      </div>
                    </div>
                    <div class="quick-add-field">
                      <label data-quick-i18n="quickmodal.side">Yön *</label>
                      <div class="quick-add-side-toggle">
                        <button type="button" class="quick-add-side-btn active-buy" data-side="BUY" id="price-side-buy">${ICONS.buy}<span data-quick-i18n="quickmodal.buy">Alış</span></button>
                        <button type="button" class="quick-add-side-btn" data-side="SELL" id="price-side-sell">${ICONS.sell}<span data-quick-i18n="quickmodal.sell">Satış</span></button>
                      </div>
                    </div>
                  </div>

                  <div class="quick-add-field">
                    <label data-quick-i18n="quickmodal.instrument">Enstrüman *</label>
                    <div class="quick-add-instrument-grid">
                      <button type="button" class="quick-add-instrument-btn active" data-instrument="forex" data-multiplier="100000" data-quick-i18n="quickmodal.instrument_forex">Forex</button>
                      <button type="button" class="quick-add-instrument-btn" data-instrument="gold" data-multiplier="100" data-quick-i18n="quickmodal.instrument_gold">Altın</button>
                      <button type="button" class="quick-add-instrument-btn" data-instrument="index" data-multiplier="10" data-quick-i18n="quickmodal.instrument_index">Endeks</button>
                      <button type="button" class="quick-add-instrument-btn" data-instrument="crypto" data-multiplier="1" data-quick-i18n="quickmodal.instrument_crypto">Kripto</button>
                      <button type="button" class="quick-add-instrument-btn" data-instrument="other" data-multiplier="1" data-quick-i18n="quickmodal.instrument_other">Diğer</button>
                    </div>
                  </div>

                  <div class="quick-add-field" id="price-custom-multiplier-wrap" style="display:none;">
                    <label for="price-custom-multiplier" data-quick-i18n="quickmodal.custom_multiplier">Manuel Çarpan *</label>
                    <input type="text" inputmode="decimal" id="price-custom-multiplier" placeholder="1000">
                  </div>

                  <div class="quick-add-row">
                    <div class="quick-add-field">
                      <label for="price-lot" data-quick-i18n="quickmodal.lot">Lot *</label>
                      <div class="quick-add-lot-wrap">
                        <input type="text" inputmode="decimal" id="price-lot" placeholder="0.10" value="1.00">
                        <div class="lot-presets">
                          <button type="button" class="lot-preset" data-lot="0.01">0.01</button>
                          <button type="button" class="lot-preset" data-lot="0.10">0.1</button>
                          <button type="button" class="lot-preset active" data-lot="1.00">1</button>
                        </div>
                      </div>
                    </div>
                    <div class="quick-add-field">
                      <label for="price-date" data-quick-i18n="quickmodal.date">Tarih</label>
                      <div class="qa-date-input-wrap">
                        <input type="text" id="price-date" readonly
                               data-iso="${today}"
                               value="${todayDisplay}"
                               data-quick-i18n-placeholder="quickmodal.date_placeholder"
                               placeholder="Tarih seç">
                        <span class="qa-date-input-icon">${ICONS.calendar}</span>
                      </div>
                    </div>
                  </div>

                  <div class="quick-add-field">
                    <label for="price-strategy" data-quick-i18n="quickmodal.strategy">Strateji</label>
                    <div class="quick-add-strategy-wrap">
                      <select id="price-strategy">
                        <option value="" data-quick-i18n="quickmodal.no_strategy">— Strateji Yok —</option>
                      </select>
                      <button type="button" class="create-strategy-btn" id="price-create-strategy" data-quick-i18n-title="quickmodal.create_strategy" title="Yeni">${ICONS.plus}</button>
                    </div>
                  </div>
                </div>

                <!-- Sağ Kolon: Fiyatlar ve Canlı Hesaplama Terminali -->
                <div class="qa-col-right">
                  <div class="quick-add-row">
                    <div class="quick-add-field">
                      <label for="price-entry" data-quick-i18n="quickmodal.entry_price">Giriş Fiyatı *</label>
                      <input type="text" inputmode="decimal" id="price-entry" placeholder="1.08500">
                    </div>
                    <div class="quick-add-field">
                      <label for="price-exit" data-quick-i18n="quickmodal.exit_price">Çıkış Fiyatı</label>
                      <input type="text" inputmode="decimal" id="price-exit" placeholder="1.09000">
                    </div>
                  </div>

                  <div class="quick-add-row">
                    <div class="quick-add-field">
                      <label for="price-sl" class="qa-dot-label"><span class="qa-dot qa-dot-sl" aria-hidden="true"></span><span data-quick-i18n="quickmodal.stop_loss">Stop Loss</span></label>
                      <input type="text" inputmode="decimal" id="price-sl" placeholder="1.08000">
                    </div>
                    <div class="quick-add-field">
                      <label for="price-tp" class="qa-dot-label"><span class="qa-dot qa-dot-tp" aria-hidden="true"></span><span data-quick-i18n="quickmodal.take_profit">Take Profit</span></label>
                      <input type="text" inputmode="decimal" id="price-tp" placeholder="1.09500">
                    </div>
                  </div>

                  <div class="quick-add-row qa-row-comm">
                    <div class="quick-add-field">
                      <div class="qa-label-row">
                        <label for="price-commission" data-quick-i18n="quickmodal.commission">Komisyon</label>
                        <button type="button" class="qa-comm-btn-gear" id="qa-comm-gear-btn" data-quick-i18n-title="quickmodal.comm_modal_title" title="Komisyon ve Swap Şablonları">
                          ${ICONS.settings}
                        </button>
                      </div>
                      <div class="qa-comm-input-wrap-main">
                        <input type="text" inputmode="decimal" id="price-commission" placeholder="0.00">
                        <span id="price-comm-badge" class="qa-comm-auto-badge" style="display:none;" data-quick-i18n="quickmodal.comm_auto_hint">Otomatik</span>
                      </div>
                    </div>
                    <div class="quick-add-field">
                      <label for="price-swap" data-quick-i18n="quickmodal.swap">Swap</label>
                      <input type="text" inputmode="decimal" id="price-swap" placeholder="0.00">
                    </div>
                  </div>

                  <!-- Canlı Hesaplama Önizleme Kartı -->
                  <div class="quick-add-preview visible" id="price-preview">
                    <div class="preview-rail"></div>

                    <div class="preview-items-row">
                      <div class="preview-item">
                        <span class="p-label" data-quick-i18n="quickmodal.estimated_pnl">Net K/Z</span>
                        <span class="p-val" id="preview-pnl">—</span>
                      </div>
                      <div class="preview-divider"></div>
                      <div class="preview-item">
                        <span class="p-label" data-quick-i18n="quickmodal.risk_reward">Risk / Reward</span>
                        <span class="p-val accent" id="preview-rr">—</span>
                      </div>
                    </div>

                    <div class="preview-breakdown" id="preview-breakdown" style="display:none;">
                      <div class="breakdown-item">
                        <span class="breakdown-lbl" data-quick-i18n="quickmodal.gross">Brüt</span>:
                        <span class="breakdown-val" id="preview-gross">—</span>
                      </div>
                      <span class="breakdown-sep">·</span>
                      <div class="breakdown-item">
                        <span class="breakdown-lbl" data-quick-i18n="quickmodal.commission">Komisyon</span>:
                        <span class="breakdown-val" id="preview-comm">—</span>
                      </div>
                      <span class="breakdown-sep">·</span>
                      <div class="breakdown-item">
                        <span class="breakdown-lbl" data-quick-i18n="quickmodal.swap">Swap</span>:
                        <span class="breakdown-val" id="preview-swap">—</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Tam genişlik: not + duygu çipleri (note-tools.js çubuğu textarea'nın altına ekler) -->
              <div class="quick-add-field quick-add-notes qa-notes-section">
                <label for="price-notes" data-quick-i18n="quickmodal.notes">Notlar</label>
                <textarea id="price-notes" rows="2" data-quick-i18n-placeholder="quickmodal.notes_placeholder" placeholder="Notlar…"></textarea>
              </div>
            </div>

            <div class="quick-tab-content" id="tab-csv">
              <div class="qa-csv-wrap">
                <!-- Bırakma alanı: tıklayınca da dosya seçici açılır -->
                <div class="quick-import-area" id="quick-import-dropzone" role="button" tabindex="0">
                  <div class="qa-drop-hint">${ICONS.upload}<span data-quick-i18n="quickmodal.csv_drop_hint">Dosyayı bırak</span></div>

                  <div class="quick-import-icon">${ICONS.fileLarge}</div>
                  <div class="qa-drop-title" data-quick-i18n="quickmodal.csv_drop_title">Dosyayı sürükleyip bırak</div>
                  <p data-quick-i18n="quickmodal.csv_import_desc">MT4/MT5 veya Excel'den dışa aktardığın CSV dosyasını yükle</p>
                  <button type="button" class="quick-import-btn" id="quick-csv-select">${ICONS.upload}<span data-quick-i18n="quickmodal.csv_choose_file">Dosya Seç</span></button>
                  <div class="qa-drop-formats">CSV · XLSX · XLS · HTML · TXT</div>
                </div>
                <input type="file" id="quick-csv-file" accept=".csv,.xlsx,.xls,.htm,.html,.txt" multiple hidden>


                <div class="quick-import-status" id="quick-csv-status" style="display:none;">
                  <span class="status-icon">${ICONS.file}</span>
                  <span class="status-text" id="quick-csv-filename"></span>
                  <span class="status-badge" id="quick-csv-badge"></span>
                </div>

                <div class="quick-import-log" id="quick-csv-log" style="display:none;"></div>
                <div id="qa-map-container" style="display:none;"></div>
                <div id="qa-fix-container" style="display:none;"></div>
                <div id="csv-preview-container" style="display:none;"></div>
              </div>
            </div>

            <div class="quick-tab-content" id="tab-bulk">
              <div class="quick-bulk-area">
                <div class="qa-bulk-guide">
                  <div class="qa-bulk-guide-head">
                    <p data-quick-i18n="quickmodal.bulk_desc">Her satıra bir işlem gelecek şekilde aşağıdaki formatta gir:</p>
                    <button type="button" class="qa-bulk-example-btn" id="quick-bulk-example">${ICONS.plus}<span data-quick-i18n="quickmodal.bulk_use_example">Örneği ekle</span></button>
                  </div>
                  <div class="qa-bulk-line is-format"><span class="qa-bulk-k" data-quick-i18n="quickmodal.bulk_format_label">Format</span><code data-quick-i18n="quickmodal.bulk_format">sembol,yön,lot,giriş,çıkış,tarih,not</code></div>
                  <div class="qa-bulk-line"><span class="qa-bulk-k" data-quick-i18n="quickmodal.bulk_example_label">Örnek</span><code data-quick-i18n="quickmodal.bulk_example">EURUSD,LONG,0.10,1.08500,1.09000,2026-01-15,İlk işlem</code></div>
                </div>
                <div class="qa-bulk-editor">
                  <textarea id="quick-bulk-textarea" rows="7" spellcheck="false" data-quick-i18n-placeholder="quickmodal.bulk_placeholder" placeholder="EURUSD,LONG,0.10,1.08500,1.09000,2026-01-15,İlk işlem"></textarea>
                  <span class="qa-bulk-count" id="quick-bulk-count"></span>
                </div>
                <div id="quick-bulk-today" style="display:none;align-items:center;gap:6px;flex-wrap:wrap;margin-top:6px;font-size:11px;color:var(--muted);"></div>
                <div class="quick-bulk-progress" id="quick-bulk-progress" style="display:none;">
                  <span id="quick-bulk-status"></span>
                  <div class="quick-bulk-bar"><div class="quick-bulk-fill" id="quick-bulk-fill"></div></div>
                </div>
                <div class="quick-bulk-log" id="quick-bulk-log" style="display:none;"></div>
              </div>
            </div>

            <div class="quick-tab-content" id="tab-ai">
              <div class="qa-ai-wrap">
                <div class="quick-import-area qa-ai-drop" id="qa-ai-drop" role="button" tabindex="0">
                  <div class="qa-drop-hint">${ICONS.image}<span data-quick-i18n="quickmodal.ai_drop_hint">Görseli bırak</span></div>
                  <div class="quick-import-icon">${ICONS.sparkle}</div>
                  <div class="qa-drop-title" data-quick-i18n="quickmodal.ai_drop_title">Ekran görüntüsünü yapıştır veya bırak</div>
                  <p data-quick-i18n="quickmodal.ai_drop_desc">MT4/MT5, cTrader, TradingView, broker uygulaması ya da prop firma paneli. Ctrl+V ile de yapıştırabilirsin.</p>
                  <button type="button" class="quick-import-btn" id="qa-ai-pick">${ICONS.image}<span data-quick-i18n="quickmodal.ai_choose_image">Görsel Seç</span></button>
                </div>
                <div class="qa-ai-thumbs" id="qa-ai-thumbs" hidden></div>
                <input type="file" id="qa-ai-file" accept="image/png,image/jpeg,image/webp" multiple hidden>
                <details class="qa-ai-guide" id="qa-ai-guide">
                  <summary data-quick-i18n="quickmodal.ai_guide_title">Hangi ekranı çekmeliyim?</summary>
                  <p class="qa-ai-guide-lead" data-quick-i18n="quickmodal.ai_guide_lead">En iyi sonuç kapanmış işlemler listesinden gelir: sembol, yön, lot, giriş, çıkış ve K/Z görünsün.</p>
                  <input type="search" id="qa-ai-guide-q" autocomplete="off" data-quick-i18n-placeholder="quickmodal.ai_guide_search" placeholder="Platform ara: MT5, Binance, Tradovate…">
                  <div class="qa-ai-guide-list" id="qa-ai-guide-list"></div>
                </details>
                <label class="qa-ai-label" for="qa-ai-text" data-quick-i18n="quickmodal.ai_text_label">veya yazarak anlat</label>
                <textarea id="qa-ai-text" rows="3" maxlength="2000" data-quick-i18n-placeholder="quickmodal.ai_text_placeholder" placeholder="örn: Altın 0.5 lot long, 2350'den girdim 2365'te kapattım, stop 2340"></textarea>
                <div class="qa-ai-meta">
                  <span data-quick-i18n="quickmodal.ai_privacy">Wawe görseli saklamaz; okunması için AI sağlayıcısına gönderilir, adını ve hesap numaranı kırp. Kaydetmeden önce sen kontrol edersin.</span>
                  <span class="qa-ai-usage" id="qa-ai-usage"></span>
                </div>
                <div class="qa-ai-msg" id="qa-ai-msg" hidden></div>
              </div>
            </div>

            <div class="quick-add-loading" id="quick-add-loading">
              <div class="spinner"></div>
              <span data-quick-i18n="quickmodal.loading_saving">İşlem kaydediliyor...</span>
            </div>
          </div>

          <div class="quick-add-footer">
            <button class="btn-cancel" id="quick-add-cancel" data-quick-i18n="quickmodal.cancel">İptal</button>
            <button class="btn-save" id="quick-add-save">${ICONS.check}<span data-quick-i18n="quickmodal.save">Kaydet</span></button>
            <button class="btn-save" id="quick-import-btn" style="display:none;">${ICONS.upload}<span data-quick-i18n="quickmodal.import">İçe Aktar</span></button>
            <button class="btn-save" id="quick-bulk-btn" style="display:none;">${ICONS.send}<span data-quick-i18n="quickmodal.paste_add">İşlemleri Ekle</span></button>
            <button class="btn-save" id="quick-ai-btn" style="display:none;">${ICONS.sparkle}<span data-quick-i18n="quickmodal.ai_read">AI ile Oku</span></button>
          </div>

          <!-- Komisyon & Swap Şablon Modalı (Panelin Ortasında Açılır) -->
          <div class="qa-comm-modal-overlay" id="qa-comm-popover" style="display:none;">
            <div class="qa-comm-modal-dialog">
              <div class="qa-comm-modal-header">
                <div class="qa-comm-modal-title">
                  <span class="qa-comm-title-icon">${ICONS.settings}</span>
                  <span data-quick-i18n="quickmodal.comm_modal_title">Komisyon & Swap Şablonları</span>
                </div>
                <button type="button" class="qa-comm-modal-close" id="qa-comm-popover-close" aria-label="Kapat">✕</button>
              </div>

              <div class="qa-comm-presets">
                <div class="qa-comm-presets-label" data-quick-i18n="quickmodal.comm_presets_title">HAZIR ŞABLONLAR</div>
                <div class="qa-comm-chips" id="qa-comm-chips-list"></div>
              </div>

              <div class="qa-comm-modal-grid">
                <div class="quick-add-field">
                  <label data-quick-i18n="quickmodal.comm_template_name">ŞABLON ADI</label>
                  <input type="text" id="qa-comm-input-name" data-quick-i18n-placeholder="quickmodal.comm_template_name_ph" placeholder="örn: cTrader Raw">
                </div>
                <div class="quick-add-field">
                  <label data-quick-i18n="quickmodal.comm_rate_per_lot">LOT BAŞI ORAN</label>
                  <div class="qa-comm-input-wrap">
                    <input type="text" inputmode="decimal" id="qa-comm-input-rate" placeholder="2.26">
                    <span class="qa-comm-input-suffix">$/lot</span>
                  </div>
                </div>
              </div>

              <div class="qa-comm-toggle-bar">
                <label class="qa-comm-toggle-switch">
                  <input type="checkbox" id="qa-comm-auto-toggle" checked>
                  <span class="qa-comm-switch-track"></span>
                  <span class="qa-comm-switch-text" data-quick-i18n="quickmodal.comm_auto_toggle">Sonraki işlemlerde lota göre otomatik hesapla</span>
                </label>
              </div>

              <div class="qa-comm-modal-actions">
                <button type="button" class="qa-comm-btn-del" id="qa-comm-btn-del" style="display:none;" data-quick-i18n="quickmodal.comm_delete">Şablonu Sil</button>
                <div class="qa-comm-actions-right">
                  <button type="button" class="qa-comm-btn-cancel" id="qa-comm-btn-cancel" data-quick-i18n="quickmodal.dismiss">Vazgeç</button>
                  <button type="button" class="qa-comm-btn-save" id="qa-comm-btn-save">
                    ${ICONS.check}
                    <span data-quick-i18n="quickmodal.comm_save_apply">Kaydet ve Uygula</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <div class="qa-date-picker-overlay" id="qa-date-picker-overlay"></div>
      <div class="qa-date-picker" id="qa-date-picker" role="dialog" aria-modal="true">
        <div class="qa-date-picker-header">
          <button type="button" class="qa-dp-nav" id="qa-dp-prev" aria-label="Previous month">${ICONS.chevronLeft}</button>
          <button type="button" class="qa-dp-title" id="qa-dp-title" tabindex="-1">—</button>
          <button type="button" class="qa-dp-nav" id="qa-dp-next" aria-label="Next month">${ICONS.chevronRight}</button>
        </div>
        <div class="qa-date-picker-weekdays" id="qa-dp-weekdays"></div>
        <div class="qa-date-picker-grid" id="qa-dp-grid"></div>
        <div class="qa-date-picker-footer">
          <button type="button" class="qa-dp-footer-btn" id="qa-dp-today" data-quick-i18n="quickmodal.date_today">Bugün</button>
          <button type="button" class="qa-dp-footer-btn" id="qa-dp-clear" data-quick-i18n="quickmodal.date_clear">Temizle</button>
        </div>
      </div>
    `;
  }

  // ============================================================
  // STRATEJİLER
  // ============================================================

  async function loadStrategies() {
    try {
      if (!checkGlobals() || typeof requireAuth !== 'function') return;
      const user = await requireAuth();
      if (!user) return;

      if (!window.journal) return;
      await window.journal.ensureActiveJournal(user.id);

      var jid = window.journal ? window.journal.getActiveJournalId() : null;
      if (!jid) return;

      const { data, error } = await sb
        .from('strategies')
        .select('id, name, color, description')
        .eq('user_id', user.id)
        .eq('journal_id', jid)
        .eq('is_active', true)
        .order('name', { ascending: true });

      strategiesList = (!error && data) ? data : [];

      const select = el('price-strategy');
      if (select) {
        const currentValue = select.value;
        select.innerHTML = '<option value="" data-quick-i18n="quickmodal.no_strategy">' + escapeHtml(t('quickmodal.no_strategy')) + '</option>';
        strategiesList.forEach(function(s) {
          const option = document.createElement('option');
          option.value = s.id;
          option.textContent = s.name;
          select.appendChild(option);
        });
        if (currentValue) select.value = currentValue;
      }
    } catch (e) {
      wwLog.warn('Stratejiler yüklenemedi:', e);
    }
  }

  function selectInstrument(instrument, multiplier) {
    currentInstrument = instrument;
    currentMultiplier = multiplier;

    qsa('.quick-add-instrument-btn').forEach(function(btn) {
      btn.classList.toggle('active', btn.dataset.instrument === instrument);
    });

    const customWrap = el('price-custom-multiplier-wrap');
    if (customWrap) {
      customWrap.style.display = instrument === 'other' ? 'block' : 'none';
    }

    updatePricePreview();
  }

  // ============================================================
  // HAZIR SEMBOLLER — son kullanılanlar + popüler, enstrüman otomatik
  // ============================================================

  const POPULAR_SYMBOLS = {
    forex: ['EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'USDCHF', 'NZDUSD', 'EURJPY', 'GBPJPY', 'EURGBP'],
    gold: ['XAUUSD', 'XAGUSD'],
    index: ['NAS100', 'US30', 'SPX500', 'GER40', 'UK100', 'JP225'],
    crypto: ['BTCUSD', 'ETHUSD', 'SOLUSD', 'XRPUSD']
  };
  const RECENT_SYM_KEY = 'ww_qa_recent_symbols';
  const RECENT_SYM_MAX = 8;
  let recentSymbols = [];
  let recentSymbolsLoaded = false;
  let instrumentTouched = false; // kullanıcı enstrümanı elle seçtiyse yazarken ezme
  let symActive = -1;

  function readRecentSymbols() {
    try {
      const arr = JSON.parse(localStorage.getItem(RECENT_SYM_KEY) || '[]');
      return Array.isArray(arr) ? arr.filter(function(s) { return typeof s === 'string' && s; }).slice(0, RECENT_SYM_MAX) : [];
    } catch (e) { return []; }
  }
  function writeRecentSymbols(list) {
    recentSymbols = list.slice(0, RECENT_SYM_MAX);
    try { localStorage.setItem(RECENT_SYM_KEY, JSON.stringify(recentSymbols)); } catch (e) {}
  }
  function pushRecentSymbol(sym) {
    const s = String(sym || '').toUpperCase().trim();
    if (!s) return;
    writeRecentSymbols([s].concat(recentSymbols.filter(function(x) { return x !== s; })));
  }

  // ---- Kullanıcının kendi sembolleri ("Sembollerim") — tarayıcıda + hesapta (user_profiles.quick_add_prefs)
  const CUSTOM_SYM_KEY = 'ww_qa_custom_symbols';
  const CUSTOM_SYM_MAX = 30;
  // Sembol başına son kullanılan enstrüman/çarpan (USOIL → Diğer ×1000 gibi özel semboller için)
  const SYM_INST_KEY = 'ww_qa_symbol_instruments';
  const SYM_RE = /^[A-Z0-9][A-Z0-9._\/#!-]{1,23}$/;

  function normSymbol(v) {
    return String(v || '').toUpperCase().replace(/\s+/g, '');
  }
  function readCustomSymbols() {
    try {
      const arr = JSON.parse(localStorage.getItem(CUSTOM_SYM_KEY) || '[]');
      return Array.isArray(arr) ? arr.filter(function(s) { return typeof s === 'string' && SYM_RE.test(s); }).slice(0, CUSTOM_SYM_MAX) : [];
    } catch (e) { return []; }
  }
  function writeCustomSymbols(list, fromRemote) {
    try { localStorage.setItem(CUSTOM_SYM_KEY, JSON.stringify(list.slice(0, CUSTOM_SYM_MAX))); } catch (e) {}
    if (!fromRemote) markPrefsChanged();
  }
  function addCustomSymbol(sym) {
    const s = normSymbol(sym);
    if (!SYM_RE.test(s)) return false;
    const list = readCustomSymbols().filter(function(x) { return x !== s; });
    list.unshift(s);
    writeCustomSymbols(list);
    return true;
  }
  function removeCustomSymbol(sym) {
    writeCustomSymbols(readCustomSymbols().filter(function(x) { return x !== sym; }));
  }
  function readSymbolInstruments() {
    try {
      const o = JSON.parse(localStorage.getItem(SYM_INST_KEY) || '{}');
      return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
    } catch (e) { return {}; }
  }
  function writeSymbolInstruments(map) {
    const keys = Object.keys(map);
    if (keys.length > 200) keys.slice(0, keys.length - 200).forEach(function(k) { delete map[k]; });
    try { localStorage.setItem(SYM_INST_KEY, JSON.stringify(map)); } catch (e) {}
  }
  function rememberSymbolInstrument(sym, inst, mult) {
    const s = normSymbol(sym);
    if (!s || !inst || !(mult > 0)) return;
    const map = readSymbolInstruments();
    const prev = map[s];
    const changed = !prev || prev.i !== inst || prev.m !== mult;
    delete map[s];
    map[s] = { i: inst, m: mult }; // sona taşı: en son kullanılanlar sonda
    writeSymbolInstruments(map);
    if (changed) markPrefsChanged(); // her kayıtta değil, yalnızca değer değişince hesaba yaz
  }

  // ---- Hesapla eşitleme (user_profiles.quick_add_prefs, migration 202611230001)
  // Yeni olan (ts) kazanır; sembol listesi olduğu gibi alınır (silmeler de taşınsın), enstrüman hafızası birleştirilir.
  // Sütun yoksa / oturum yoksa sessizce yalnızca yerelde çalışır.
  const PREFS_TS_KEY = 'ww_qa_prefs_ts';
  const PREFS_SYNC_INST_MAX = 80; // hesaba en son kullanılan 80 sembolün enstrümanı (8 KB sınırının çok altında)
  let prefsPushTimer = null;
  let prefsLastPull = 0;
  let prefsPulling = null;

  function readPrefsTs() {
    try { return Number(localStorage.getItem(PREFS_TS_KEY)) || 0; } catch (e) { return 0; }
  }
  function markPrefsChanged() {
    try { localStorage.setItem(PREFS_TS_KEY, String(Date.now())); } catch (e) {}
    clearTimeout(prefsPushTimer);
    prefsPushTimer = setTimeout(pushQuickAddPrefs, 800);
  }
  function prefsClient() {
    return (typeof sb !== 'undefined' && sb) || window.sb || null;
  }
  async function prefsUserId() {
    const c = prefsClient();
    if (!c || !c.auth || typeof c.auth.getSession !== 'function') return null;
    try {
      const r = await c.auth.getSession();
      return (r && r.data && r.data.session && r.data.session.user && r.data.session.user.id) || null;
    } catch (e) { return null; }
  }
  // ---- Komisyon şablonları (ww_comm_profiles / ww_comm_active_profile_id / ww_comm_auto_enabled) hesapta: prefs.comm
  const COMM_ID_RE = /^[A-Za-z0-9_-]{1,60}$/;
  function localHasComm() {
    try {
      return localStorage.getItem('ww_comm_profiles') !== null ||
             localStorage.getItem('ww_comm_active_profile_id') !== null ||
             localStorage.getItem('ww_comm_auto_enabled') !== null;
    } catch (e) { return false; }
  }
  function buildCommPayload() {
    if (!localHasComm()) return null; // hiç dokunulmadıysa varsayılanlar: hesaba yazmaya gerek yok
    let profiles = null;
    try {
      const raw = localStorage.getItem('ww_comm_profiles');
      if (raw) profiles = cleanCommProfiles(JSON.parse(raw));
    } catch (e) { profiles = null; }
    const active = localStorage.getItem('ww_comm_active_profile_id');
    const auto = localStorage.getItem('ww_comm_auto_enabled');
    return {
      profiles: profiles && profiles.length ? profiles : null,
      active: active && COMM_ID_RE.test(active) ? active : null,
      auto: auto === null ? null : auto !== 'false'
    };
  }
  function cleanCommProfiles(list) {
    if (!Array.isArray(list)) return null;
    const seen = {};
    const out = [];
    list.forEach(function(p) {
      if (!p || typeof p.id !== 'string' || !COMM_ID_RE.test(p.id) || seen[p.id]) return;
      const rate = Number(p.commPerLot);
      if (!isFinite(rate) || rate < 0 || rate > 100000) return;
      seen[p.id] = true;
      out.push({ id: p.id, name: String(p.name || '').trim().slice(0, 40) || 'Özel Şablon', commPerLot: rate });
    });
    return out.slice(0, 20);
  }
  function cleanRemoteComm(c) {
    if (!c || typeof c !== 'object' || Array.isArray(c)) return null;
    const profiles = cleanCommProfiles(c.profiles);
    return {
      profiles: profiles && profiles.length ? profiles : null,
      active: typeof c.active === 'string' && COMM_ID_RE.test(c.active) ? c.active : null,
      auto: typeof c.auto === 'boolean' ? c.auto : null
    };
  }
  // Hesaptan gelen şablonları uygula; açık pencerede elle yazılmış komisyon değeri ezilmez
  function applyRemoteComm(c, keepLocalChoice) {
    if (!c) return;
    if (c.profiles) saveCommProfiles(c.profiles, true);
    if (!keepLocalChoice) {
      if (c.active) {
        const prof = getCommProfiles().find(function(p) { return p.id === c.active; });
        if (prof) {
          try {
            localStorage.setItem('ww_comm_active_profile_id', prof.id);
            localStorage.setItem('ww_commission_per_lot', String(prof.commPerLot));
          } catch (e) {}
        }
      }
      if (c.auto !== null) { try { localStorage.setItem('ww_comm_auto_enabled', c.auto ? 'true' : 'false'); } catch (e) {} }
    }
    try {
      renderCommChips();
      const at = el('qa-comm-auto-toggle');
      if (at) at.checked = isAutoCommEnabled();
      syncCommissionWithLot(false);
    } catch (e) {}
  }

  function buildPrefsPayload() {
    const map = readSymbolInstruments();
    let keys = Object.keys(map).slice(-PREFS_SYNC_INST_MAX);
    const payload = { v: 1, ts: readPrefsTs() || Date.now(), symbols: readCustomSymbols(), instruments: {} };
    const comm = buildCommPayload();
    if (comm) payload.comm = comm;
    const tabs = readStoredTabOrder();
    if (tabs) payload.tabs = tabs;
    function fill() { payload.instruments = {}; keys.forEach(function(k) { payload.instruments[k] = map[k]; }); }
    fill();
    while (keys.length && JSON.stringify(payload).length > 6000) { keys = keys.slice(Math.ceil(keys.length / 4)); fill(); }
    return payload;
  }
  async function pushQuickAddPrefs() {
    try {
      const uid = await prefsUserId();
      if (!uid) return false;
      const { error } = await prefsClient().from('user_profiles').update({ quick_add_prefs: buildPrefsPayload() }).eq('id', uid);
      return !error;
    } catch (e) { return false; }
  }
  function cleanRemotePrefs(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
    const symbols = Array.isArray(o.symbols)
      ? o.symbols.map(normSymbol).filter(function(s, i, a) { return SYM_RE.test(s) && a.indexOf(s) === i; }).slice(0, CUSTOM_SYM_MAX)
      : [];
    const instruments = {};
    if (o.instruments && typeof o.instruments === 'object' && !Array.isArray(o.instruments)) {
      Object.keys(o.instruments).forEach(function(k) {
        const v = o.instruments[k];
        const s = normSymbol(k);
        if (SYM_RE.test(s) && v && typeof v.i === 'string' && (v.i === 'other' || MULTIPLIER_MAP[v.i]) && Number(v.m) > 0) {
          instruments[s] = { i: v.i, m: Number(v.m) };
        }
      });
    }
    return { ts: Number(o.ts) || 0, symbols: symbols, instruments: instruments, comm: cleanRemoteComm(o.comm), tabs: cleanTabOrder(o.tabs) };
  }
  // Pencere açılışında (en fazla dakikada bir): hesaptaki daha yeniyse al, yereldeki daha yeniyse hesaba yaz
  function pullQuickAddPrefs() {
    if (prefsPulling) return prefsPulling;
    if (Date.now() - prefsLastPull < 60000) return Promise.resolve(false);
    prefsPulling = (async function() {
      try {
        const uid = await prefsUserId();
        if (!uid) return false;
        const { data, error } = await prefsClient().from('user_profiles').select('quick_add_prefs').eq('id', uid).maybeSingle();
        prefsLastPull = Date.now();
        if (error || !data) return false; // sütun henüz yoksa sessizce geç
        const remote = cleanRemotePrefs(data.quick_add_prefs);
        const localTs = readPrefsTs();
        // Senkrondan önce (zaman damgasız) bu tarayıcıda kaydedilmiş semboller / komisyon şablonları:
        // ezilmesin, hesaptakilerle birleşsin (bu tarayıcıdaki aktif şablon ve otomatik ayarı korunur)
        const localSyms = readCustomSymbols();
        if (!localTs && (localSyms.length || Object.keys(readSymbolInstruments()).length || localHasComm())) {
          if (remote) {
            const union = remote.symbols.concat(localSyms.filter(function(s) { return remote.symbols.indexOf(s) === -1; }));
            writeCustomSymbols(union.slice(0, CUSTOM_SYM_MAX), true);
            const merged = readSymbolInstruments();
            Object.keys(remote.instruments).forEach(function(k) { if (!merged[k]) merged[k] = remote.instruments[k]; });
            writeSymbolInstruments(merged);
            if (remote.comm && remote.comm.profiles) {
              const localComm = buildCommPayload();
              const localProfiles = (localComm && localComm.profiles) || [];
              const ids = remote.comm.profiles.map(function(p) { return p.id; });
              const unionProfiles = remote.comm.profiles.concat(localProfiles.filter(function(p) { return ids.indexOf(p.id) === -1; }));
              applyRemoteComm({ profiles: cleanCommProfiles(unionProfiles), active: remote.comm.active, auto: remote.comm.auto }, localHasComm());
            }
            if (remote.tabs && !readStoredTabOrder()) { writeTabOrder(remote.tabs, true); applyTabOrder(); }
          }
          try { localStorage.setItem(PREFS_TS_KEY, String(Date.now())); } catch (e) {}
          await pushQuickAddPrefs();
          const box0 = el('qa-sym-list');
          if (box0 && !box0.hidden) renderSymbolList();
          return 'merged';
        }
        if (remote && remote.ts > localTs) {
          writeCustomSymbols(remote.symbols, true);
          const merged = readSymbolInstruments();
          Object.keys(remote.instruments).forEach(function(k) { delete merged[k]; merged[k] = remote.instruments[k]; });
          writeSymbolInstruments(merged);
          try { localStorage.setItem(PREFS_TS_KEY, String(remote.ts)); } catch (e) {}
          if (remote.comm) applyRemoteComm(remote.comm, false);
          if (remote.tabs) { writeTabOrder(remote.tabs, true); applyTabOrder(); }
          const box = el('qa-sym-list');
          if (box && !box.hidden) renderSymbolList();
          // Hesaptaki kopyayı eski bir sürüm yazdıysa (komisyon yok) ve burada şablon varsa: onları da hesaba ekle
          if (!remote.comm && localHasComm()) markPrefsChanged();
          return 'pulled';
        }
        if (localTs && (!remote || localTs > remote.ts)) { await pushQuickAddPrefs(); return 'pushed'; }
        return false;
      } catch (e) {
        return false;
      } finally {
        prefsPulling = null;
      }
    })();
    return prefsPulling;
  }

  // Aktif defterdeki son işlemlerin sembolleri (sayfa başına bir kez; kayıttan sonra pushRecentSymbol günceller)
  async function loadRecentSymbols() {
    if (!recentSymbols.length) recentSymbols = readRecentSymbols();
    if (recentSymbolsLoaded) return;
    try {
      if (!checkGlobals() || typeof requireAuth !== 'function') return;
      const user = await requireAuth();
      if (!user || !window.journal) return;
      await window.journal.ensureActiveJournal(user.id);
      const jid = window.journal.getActiveJournalId();
      if (!jid) return;
      if (!window.WwTrades || typeof window.WwTrades.applyScope !== 'function') return;
      // Yalnızca canlı işlemler (backtest sembolleri önerilere karışmasın)
      const { data, error } = await window.WwTrades.applyScope(
        sb.from('trades')
          .select('symbol')
          .eq('user_id', user.id)
          .eq('journal_id', jid),
        'live'
      )
        .order('trade_date', { ascending: false })
        .limit(200);
      if (error || !data) return;
      const seen = {};
      const list = [];
      data.forEach(function(r) {
        const s = String(r.symbol || '').toUpperCase().trim();
        if (s && !seen[s]) { seen[s] = true; list.push(s); }
      });
      recentSymbolsLoaded = true;
      writeRecentSymbols(list);
      const box = el('qa-sym-list');
      if (box && !box.hidden) renderSymbolList();
    } catch (e) { /* öneriler olmadan da çalışır */ }
  }

  function instrumentLabel(inst) {
    return t('quickmodal.instrument_' + inst);
  }

  function applyInstrumentFor(sym, force) {
    if (!force && instrumentTouched) return;
    // Önce bu sembolle en son kaydedilen enstrüman/çarpan (özel semboller için asıl bilgi bu)
    const saved = readSymbolInstruments()[normSymbol(sym)];
    if (saved && saved.i && (saved.i === 'other' || MULTIPLIER_MAP[saved.i])) {
      selectInstrument(saved.i, saved.i === 'other' ? null : MULTIPLIER_MAP[saved.i]);
      if (saved.i === 'other') {
        const cm = el('price-custom-multiplier');
        if (cm) { cm.value = String(saved.m); updatePricePreview(); }
      }
      return;
    }
    const inst = guessInstrument(sym);
    if (inst === 'other' || !MULTIPLIER_MAP[inst]) return;
    if (inst !== currentInstrument) selectInstrument(inst, MULTIPLIER_MAP[inst]);
  }

  function symbolMatches(sym, q) {
    return !q || sym.indexOf(q) !== -1;
  }
  // Yazılanla başlayanlar öne ("US" → USDJPY, US30 … sonra EURUSD)
  function byPrefix(q) {
    return function(a, b) {
      if (!q) return 0;
      return (b.indexOf(q) === 0 ? 1 : 0) - (a.indexOf(q) === 0 ? 1 : 0);
    };
  }

  function renderSymbolList() {
    const box = el('qa-sym-list');
    const input = el('price-symbol');
    if (!box || !input) return;
    const q = normSymbol(input.value);
    const groups = [];

    const custom = readCustomSymbols();
    const mine = custom.filter(function(s) { return symbolMatches(s, q); }).sort(byPrefix(q));
    // Boşken de başlık + ipucu görünsün: özellik keşfedilsin
    if (mine.length || !q) groups.push({ label: t('quickmodal.sym_mine'), items: mine, mine: true });

    const recent = recentSymbols.filter(function(s) { return symbolMatches(s, q) && custom.indexOf(s) === -1; }).sort(byPrefix(q)).slice(0, 6);
    if (recent.length) groups.push({ label: t('quickmodal.sym_recent'), items: recent, recent: true });

    const popular = [];
    Object.keys(POPULAR_SYMBOLS).forEach(function(inst) {
      const items = POPULAR_SYMBOLS[inst].filter(function(s) { return symbolMatches(s, q) && recent.indexOf(s) === -1 && custom.indexOf(s) === -1; }).sort(byPrefix(q));
      if (items.length) popular.push({ label: instrumentLabel(inst), items: items, prefix: !!q && items[0].indexOf(q) === 0 });
    });
    // Yazılanla başlayan sembolü olan gruplar üstte
    popular.sort(function(a, b) { return (b.prefix ? 1 : 0) - (a.prefix ? 1 : 0); });
    Array.prototype.push.apply(groups, popular);

    // Yazılan sembol henüz "Sembollerim"de değilse ekleme satırı
    const canAdd = SYM_RE.test(q) && custom.indexOf(q) === -1;

    const total = groups.reduce(function(n, g) { return n + g.items.length; }, 0);
    if (!total && !canAdd && q) { closeSymbolList(); return; }

    let html = '';
    let idx = 0;
    if (canAdd) {
      html += '<button type="button" class="qa-sym-item qa-sym-add" role="option" id="qa-sym-opt-' + idx + '" data-idx="' + idx + '" data-add="' + escapeHtml(q) + '" tabindex="-1">' +
        ICONS.plus + '<span>' + escapeHtml(t('quickmodal.sym_add', { symbol: q })) + '</span></button>';
      idx++;
    }
    groups.forEach(function(g) {
      html += '<div class="qa-sym-group' + (g.recent ? ' is-recent' : '') + (g.mine ? ' is-mine' : '') + '">';
      html += '<div class="qa-sym-label">' + escapeHtml(g.label) + '</div>';
      if (g.mine && !g.items.length) {
        html += '<div class="qa-sym-hint">' + escapeHtml(t('quickmodal.sym_mine_hint')) + '</div></div>';
        return;
      }
      html += '<div class="qa-sym-chips">';
      g.items.forEach(function(s) {
        const btn = '<button type="button" class="qa-sym-item" role="option" id="qa-sym-opt-' + idx + '" data-idx="' + idx + '" data-sym="' + escapeHtml(s) + '" tabindex="-1">' + escapeHtml(s) + '</button>';
        if (g.mine) {
          html += '<span class="qa-sym-own">' + btn + '<button type="button" class="qa-sym-del" data-del="' + escapeHtml(s) + '" tabindex="-1" title="' + escapeHtml(t('quickmodal.sym_remove')) + '" aria-label="' + escapeHtml(t('quickmodal.sym_remove') + ' ' + s) + '">' + ICONS.close + '</button></span>';
        } else {
          html += btn;
        }
        idx++;
      });
      html += '</div></div>';
    });
    box.innerHTML = html;
    box.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    symActive = Math.min(symActive, idx - 1);
    paintSymbolActive();
  }

  function paintSymbolActive() {
    const input = el('price-symbol');
    qsa('#qa-sym-list .qa-sym-item').forEach(function(b) {
      const on = Number(b.dataset.idx) === symActive;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) b.scrollIntoView({ block: 'nearest' });
    });
    if (input) {
      if (symActive >= 0) input.setAttribute('aria-activedescendant', 'qa-sym-opt-' + symActive);
      else input.removeAttribute('aria-activedescendant');
    }
  }

  function closeSymbolList() {
    const box = el('qa-sym-list');
    const input = el('price-symbol');
    if (box) { box.hidden = true; box.innerHTML = ''; }
    if (input) { input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); }
    symActive = -1;
  }

  // Listede bir öğe seçildi: ekleme satırı ise önce "Sembollerim"e kaydet
  function pickSymbolItem(b) {
    if (!b) return;
    if (b.dataset.add) {
      addCustomSymbol(b.dataset.add);
      pickSymbol(normSymbol(b.dataset.add));
      return;
    }
    pickSymbol(b.dataset.sym);
  }

  function pickSymbol(sym) {
    const input = el('price-symbol');
    if (!input) return;
    input.value = sym;
    closeSymbolList();
    applyInstrumentFor(sym, true);
    input.dispatchEvent(new Event('input', { bubbles: true })); // önizleme güncellensin
    const entry = el('price-entry');
    if (entry) entry.focus();
  }

  function initSymbolPicker() {
    const input = el('price-symbol');
    const box = el('qa-sym-list');
    if (!input || !box) return;

    // Programla verilen odakta (modal açılışı) değil, kullanıcı tıklayınca / yazınca açılır
    input.addEventListener('mousedown', function() { if (box.hidden) setTimeout(renderSymbolList, 0); });
    input.addEventListener('input', function(e) {
      if (!e.isTrusted) return;
      symActive = -1;
      renderSymbolList();
    });
    input.addEventListener('keydown', function(e) {
      const open = !box.hidden;
      const count = box.querySelectorAll('.qa-sym-item').length;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!open) { renderSymbolList(); symActive = 0; paintSymbolActive(); return; }
        if (!count) return;
        symActive = (symActive + 1) % count; paintSymbolActive();
      } else if (e.key === 'ArrowUp' && open && count) {
        e.preventDefault();
        symActive = symActive <= 0 ? count - 1 : symActive - 1; paintSymbolActive();
      } else if (e.key === 'Enter' && open && symActive >= 0) {
        e.preventDefault();
        pickSymbolItem(box.querySelector('.qa-sym-item[data-idx="' + symActive + '"]'));
      } else if (e.key === 'Escape' && open) {
        e.stopPropagation(); // modalı kapatma, sadece listeyi kapat
        closeSymbolList();
      } else if (e.key === 'Tab') {
        closeSymbolList();
      }
    });
    input.addEventListener('blur', function() { setTimeout(closeSymbolList, 120); });
    // Elle yazılan sembolde de enstrümanı tahmin et (kullanıcı enstrümanı kendisi seçmediyse)
    input.addEventListener('change', function() { if (input.value.trim()) applyInstrumentFor(input.value.trim().toUpperCase(), false); });

    // Odak input'ta kalsın (blur listeyi kapatmasın)
    box.addEventListener('mousedown', function(e) { e.preventDefault(); });
    box.addEventListener('click', function(e) {
      const del = e.target.closest('.qa-sym-del');
      if (del) {
        removeCustomSymbol(del.dataset.del);
        symActive = -1;
        renderSymbolList();
        return;
      }
      pickSymbolItem(e.target.closest('.qa-sym-item'));
    });

    qsa('.quick-add-instrument-btn').forEach(function(btn) {
      btn.addEventListener('click', function(e) { if (e.isTrusted) instrumentTouched = true; });
    });
  }

  function getMultiplier() {
    if (currentInstrument === 'other') {
      const customEl = el('price-custom-multiplier');
      const v = customEl ? parseFloat(customEl.value) : null;
      return isNaN(v) ? null : v;
    }
    return currentMultiplier || 1;
  }

  // ============================================================
  // KOMİSYON VE SWAP ŞABLON YÖNETİMİ
  // ============================================================
  var DEFAULT_COMM_PROFILES = [
    { id: 'ctrader', name: 'cTrader Raw', commPerLot: 9.04 },
    { id: 'prop', name: 'Prop Firm', commPerLot: 6.00 },
    { id: 'zero', name: 'Sıfır Komisyon', commPerLot: 0 }
  ];

  function getCommProfiles() {
    try {
      var raw = localStorage.getItem('ww_comm_profiles');
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch(e) {}
    return DEFAULT_COMM_PROFILES;
  }

  function saveCommProfiles(list, fromRemote) {
    try {
      localStorage.setItem('ww_comm_profiles', JSON.stringify(list));
    } catch(e) {}
    if (!fromRemote) markPrefsChanged(); // hesaba da yaz (user_profiles.quick_add_prefs.comm)
  }

  function isAutoCommEnabled() {
    var saved = localStorage.getItem('ww_comm_auto_enabled');
    return saved !== 'false';
  }

  function getActiveCommProfile() {
    var profiles = getCommProfiles();
    var activeId = localStorage.getItem('ww_comm_active_profile_id') || 'ctrader';
    var found = profiles.find(function(p) { return p.id === activeId; });
    return found || profiles[0] || { id: 'custom', name: 'Özel', commPerLot: 0 };
  }

  function renderCommChips() {
    var listEl = el('qa-comm-chips-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    var profiles = getCommProfiles();
    var activeProf = getActiveCommProfile();

    profiles.forEach(function(prof) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'qa-comm-chip' + (prof.id === activeProf.id ? ' active' : '');
      var displayName = prof.name;
      if (prof.id === 'zero') {
        displayName = (typeof quickI18n !== 'undefined' ? quickI18n.t('quickmodal.comm_zero_label') : 'Sıfır Komisyon');
      }
      btn.textContent = displayName + (prof.commPerLot > 0 ? (' (' + prof.commPerLot + ')') : ' (0)');
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        selectCommProfile(prof.id);
      });
      listEl.appendChild(btn);
    });

    var addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'qa-comm-chip qa-comm-chip-add';
    var addText = (typeof quickI18n !== 'undefined' ? quickI18n.t('quickmodal.comm_new_template') : '+ Yeni Şablon');
    addBtn.innerHTML = addText;
    addBtn.addEventListener('click', function(e) {
      e.preventDefault();
      prepareNewCommProfile();
    });
    listEl.appendChild(addBtn);
  }

  function selectCommProfile(id) {
    var profiles = getCommProfiles();
    var prof = profiles.find(function(p) { return p.id === id; });
    if (!prof) return;
    commCreatingNew = false;

    // Pencere açılışında mevcut şablon yeniden seçilir: yalnızca gerçekten değişince hesaba yaz
    var activeChanged = localStorage.getItem('ww_comm_active_profile_id') !== prof.id;
    localStorage.setItem('ww_comm_active_profile_id', prof.id);
    localStorage.setItem('ww_commission_per_lot', String(prof.commPerLot));
    if (activeChanged) markPrefsChanged();

    var nameInput = el('qa-comm-input-name');
    var rateInput = el('qa-comm-input-rate');
    var delBtn = el('qa-comm-btn-del');

    if (nameInput) nameInput.value = prof.name;
    if (rateInput) rateInput.value = prof.commPerLot;

    var isStandard = (prof.id === 'ctrader' || prof.id === 'prop' || prof.id === 'zero');
    if (delBtn) delBtn.style.display = isStandard ? 'none' : 'inline-block';

    renderCommChips();
    syncCommissionWithLot(true);
  }

  // "+ Yeni Şablon"dan sonra Kaydet yeni şablon ekler (eskiden aktif şablonun üzerine yazıyordu)
  var commCreatingNew = false;

  function prepareNewCommProfile() {
    commCreatingNew = true;
    var nameInput = el('qa-comm-input-name');
    var rateInput = el('qa-comm-input-rate');
    var delBtn = el('qa-comm-btn-del');

    if (nameInput) {
      nameInput.value = '';
      nameInput.focus();
    }
    if (rateInput) rateInput.value = '';
    if (delBtn) delBtn.style.display = 'none';

    document.querySelectorAll('.qa-comm-chip').forEach(function(c) { c.classList.remove('active'); });
  }

  function syncCommissionWithLot(forceRecalc) {
    var autoEnabled = isAutoCommEnabled();
    var activeProf = getActiveCommProfile();
    var commInput = el('price-commission');
    var commBadge = el('price-comm-badge');
    var lot = parseFloat(el('price-lot')?.value);

    if (!autoEnabled) {
      if (commBadge) {
        commBadge.textContent = 'Manuel';
        commBadge.style.display = 'inline-block';
        commBadge.title = 'Otomatik komisyon hesabı kapalı';
      }
      if (commInput && !commInput.value) commInput.placeholder = '0.00';
      updatePricePreview();
      return;
    }

    if (commBadge) {
      var badgeText = activeProf.name + (activeProf.commPerLot > 0 ? (' ' + activeProf.commPerLot + '/lot') : ' (0)');
      commBadge.textContent = badgeText;
      commBadge.style.display = 'inline-block';
      commBadge.title = activeProf.name + ' şablonuna göre otomatik hesaplanıyor';
    }

    var isUserEdited = commInput && commInput.dataset.userEdited === 'true';

    if (forceRecalc || !isUserEdited) {
      if (commInput && !isNaN(lot) && lot > 0) {
        var calculated = parseFloat((lot * activeProf.commPerLot).toFixed(2));
        commInput.value = calculated > 0 ? calculated.toFixed(2) : (activeProf.commPerLot === 0 ? '0.00' : '');
        commInput.dataset.userEdited = 'false';
      }
    }
    updatePricePreview();
  }

  function initCommissionPopover() {
    var gearBtn = el('qa-comm-gear-btn');
    var popover = el('qa-comm-popover');
    var closeBtn = el('qa-comm-popover-close');
    var cancelBtn = el('qa-comm-btn-cancel');
    var autoToggle = el('qa-comm-auto-toggle');
    var saveBtn = el('qa-comm-btn-save');
    var delBtn = el('qa-comm-btn-del');

    if (autoToggle) {
      autoToggle.checked = isAutoCommEnabled();
      autoToggle.addEventListener('change', function() {
        localStorage.setItem('ww_comm_auto_enabled', this.checked ? 'true' : 'false');
        markPrefsChanged();
        syncCommissionWithLot(true);
      });
    }

    function toggleCommPopover(e) {
      e.preventDefault();
      e.stopPropagation();
      var isHidden = (popover.style.display === 'none' || !popover.style.display);
      popover.style.display = isHidden ? 'flex' : 'none';
      if (isHidden) {
        var activeProf = getActiveCommProfile();
        selectCommProfile(activeProf.id);
      }
    }

    // Dişli ve "Otomatik" rozeti aynı şablon penceresini açar
    if (popover) {
      [gearBtn, el('price-comm-badge')].forEach(function(btn) {
        if (btn) btn.addEventListener('click', toggleCommPopover);
      });
    }

    if (closeBtn && popover) {
      closeBtn.addEventListener('click', function(e) {
        e.preventDefault();
        popover.style.display = 'none';
      });
    }

    if (cancelBtn && popover) {
      cancelBtn.addEventListener('click', function(e) {
        e.preventDefault();
        popover.style.display = 'none';
      });
    }

    // Karartılmış backdrop'a tıklayınca modalı kapatma
    if (popover) {
      popover.addEventListener('click', function(e) {
        if (e.target === popover) {
          popover.style.display = 'none';
        }
      });
    }

    // Escape tuşuyla kapatma
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && popover && popover.style.display !== 'none') {
        popover.style.display = 'none';
      }
    });

    // Enter ile hızlı kaydetme
    var nameInput = el('qa-comm-input-name');
    var rateInput = el('qa-comm-input-rate');
    [nameInput, rateInput].forEach(function(inp) {
      if (inp) {
        inp.addEventListener('keydown', function(e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (saveBtn) saveBtn.click();
          }
        });
      }
    });

    if (saveBtn) {
      saveBtn.addEventListener('click', function(e) {
        e.preventDefault();
        var nInput = el('qa-comm-input-name');
        var rInput = el('qa-comm-input-rate');
        var name = (nInput?.value || '').trim() || 'Özel Şablon';
        var rate = parseFloat(rInput?.value?.replace(',', '.')) || 0;

        var profiles = getCommProfiles();
        var activeId = commCreatingNew ? null : localStorage.getItem('ww_comm_active_profile_id');
        var existingIdx = activeId ? profiles.findIndex(function(p) { return p.id === activeId; }) : -1;
        commCreatingNew = false;

        if (existingIdx > -1) {
          profiles[existingIdx].name = name;
          profiles[existingIdx].commPerLot = rate;
        } else {
          var newId = 'custom_' + Date.now();
          profiles.push({ id: newId, name: name, commPerLot: rate });
          activeId = newId;
        }

        saveCommProfiles(profiles);
        localStorage.setItem('ww_comm_active_profile_id', activeId);
        localStorage.setItem('ww_commission_per_lot', String(rate));
        if (autoToggle) {
          localStorage.setItem('ww_comm_auto_enabled', autoToggle.checked ? 'true' : 'false');
        }

        renderCommChips();
        syncCommissionWithLot(true);
        if (popover) popover.style.display = 'none';
        if (typeof showToast === 'function') {
          var updatedMsg = (typeof quickI18n !== 'undefined' ? quickI18n.t('quickmodal.comm_updated_msg') : 'Komisyon şablonu güncellendi: ') + name;
          showToast(updatedMsg, 'success');
        }
      });
    }

    if (delBtn) {
      delBtn.addEventListener('click', function(e) {
        e.preventDefault();
        var activeId = localStorage.getItem('ww_comm_active_profile_id');
        var profiles = getCommProfiles().filter(function(p) { return p.id !== activeId; });
        saveCommProfiles(profiles);
        selectCommProfile(profiles[0]?.id || 'ctrader');
        if (typeof showToast === 'function') {
          var delMsg = (typeof quickI18n !== 'undefined' ? quickI18n.t('quickmodal.comm_deleted_msg') : 'Şablon silindi.');
          showToast(delMsg, 'info');
        }
      });
    }
  }

  function updatePricePreview() {
    const symbol = (el('price-symbol')?.value || '').trim().toUpperCase();
    const entry = parseFloat(el('price-entry')?.value);
    const exit = parseFloat(el('price-exit')?.value);
    const lot = parseFloat(el('price-lot')?.value);
    const sl = parseFloat(el('price-sl')?.value);
    const tp = parseFloat(el('price-tp')?.value);
    const dir = currentSide === 'BUY' ? 'LONG' : 'SHORT';
    const mult = getMultiplier();

    const commInput = el('price-commission');
    const swapInput = el('price-swap');
    const commBadge = el('price-comm-badge');
    const previewEl = el('price-preview');
    const pnlEl = el('preview-pnl');
    const rrEl = el('preview-rr');
    const breakdownEl = el('preview-breakdown');
    const grossEl = el('preview-gross');
    const commEl = el('preview-comm');
    const swapValEl = el('preview-swap');

    // Otomatik komisyon kontrolü
    const autoEnabled = isAutoCommEnabled();
    const activeProf = getActiveCommProfile();
    let commission = 0;
    const isUserEdited = commInput && commInput.dataset.userEdited === 'true';

    if (autoEnabled) {
      if (!isUserEdited && !isNaN(lot) && lot > 0) {
        commission = parseFloat((lot * activeProf.commPerLot).toFixed(2));
        if (commInput && (!commInput.value || commInput.value.trim() === '')) {
          commInput.value = commission > 0 ? commission.toFixed(2) : (activeProf.commPerLot === 0 ? '0.00' : '');
        }
      } else {
        commission = parseFloat(commInput?.value) || 0;
      }
      if (commBadge) {
        commBadge.textContent = isUserEdited ? 'Özel' : (activeProf.name + (activeProf.commPerLot > 0 ? (' ' + activeProf.commPerLot + '/lot') : ' (0)')); commBadge.title = commBadge.textContent;
        commBadge.style.display = 'inline-block';
      }
    } else {
      commission = parseFloat(commInput?.value) || 0;
      if (commBadge) {
        commBadge.textContent = 'Manuel'; commBadge.title = commBadge.textContent;
        commBadge.style.display = 'inline-block';
      }
    }

    const swap = parseFloat(swapInput?.value) || 0;

    let hasPnl = false;
    let hasRr = false;
    let pnlSign = 0;

    if (entry && lot && !isNaN(entry) && !isNaN(lot) && mult !== null) {
      if (exit && !isNaN(exit)) {
        try {
          const direction = (dir && (dir.toUpperCase() === 'LONG' || dir.toUpperCase() === 'BUY')) ? 1 : -1;
          const rawPnl = direction * (parseFloat(exit) - parseFloat(entry)) * parseFloat(lot) * mult;
          
          // kotasyon para birimi → hesap para birimi (USD hesapta USDJPY, EUR hesapta EURUSD...): toAccountCurrency
          let gross = toAccountCurrency(rawPnl, symbol, parseFloat(exit));

          gross = parseFloat(gross.toFixed(2));
          const net = parseFloat((gross - commission + swap).toFixed(2));

          if (pnlEl && typeof formatCurrency === 'function') {
            pnlEl.textContent = formatCurrency(net);
            pnlEl.className = 'p-val' + (net >= 0 ? ' pos' : ' neg');
          }
          pnlSign = net >= 0 ? 1 : -1;
          hasPnl = true;

          // Breakdown detayları
          if (breakdownEl && grossEl && commEl && swapValEl && typeof formatCurrency === 'function') {
            grossEl.textContent = formatCurrency(gross);
            commEl.textContent = '-' + formatCurrency(Math.abs(commission)).replace('+', '');
            swapValEl.textContent = (swap > 0 ? '+' : '') + formatCurrency(swap);
            breakdownEl.style.display = 'flex';
          }
        } catch(e) {}
      }

      if (sl && tp && !isNaN(sl) && !isNaN(tp)) {
        try {
          let rr = null;
          if (typeof calcRR === 'function') {
            rr = calcRR(entry, sl, tp, dir);
          } else {
            const risk = Math.abs(entry - sl);
            const reward = Math.abs(tp - entry);
            if (risk > 0) rr = (reward / risk).toFixed(2);
          }
          if (rr !== null && rrEl) {
            rrEl.textContent = '1 : ' + rr;
            hasRr = true;
          }
        } catch(e) {}
      }
    }

    if (pnlEl && !hasPnl) {
      pnlEl.textContent = '—';
      pnlEl.className = 'p-val';
      if (breakdownEl) breakdownEl.style.display = 'none';
    }
    if (rrEl && !hasRr) {
      rrEl.textContent = '—';
    }

    if (previewEl) {
      previewEl.classList.remove('rail-pos', 'rail-neg');
      if (hasPnl) {
        previewEl.classList.add(pnlSign >= 0 ? 'rail-pos' : 'rail-neg');
      }
    }
  }

  function openModal() {
    const overlay = el('quick-add-overlay');
    if (!overlay) return;

    closeDatePicker();
    resetForm();
    setSide('BUY');
    applyTabOrder();
    switchTab('price');
    selectInstrument('forex', 100000);
    instrumentTouched = false;
    closeSymbolList();
    loadStrategies();
    loadRecentSymbols();
    pullQuickAddPrefs();

    if (typeof quickI18n !== 'undefined' && typeof quickI18n.apply === 'function') {
      quickI18n.apply();
    }

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';

    renderCommChips();
    syncCommissionWithLot(true);

    // kullanıcının ilk sıraya koyduğu sekme açılır; fiyat sekmesi önce bir kez çizildiği için yükseklik kilidi ondan alınır
    const firstTab = readTabOrder()[0];
    if (firstTab !== 'price') switchTab(firstTab);

    setTimeout(function() {
      const focusId = currentTab === 'price' ? 'price-symbol' : currentTab === 'bulk' ? 'quick-bulk-textarea' : currentTab === 'ai' ? 'qa-ai-text' : null;
      const f = focusId && el(focusId);
      if (f) f.focus();
    }, 100);
  }

  function closeModal() {
    const overlay = el('quick-add-overlay');
    if (!overlay) return;

    closeDatePicker();
    overlay.classList.remove('active');
    document.body.style.overflow = '';
    isSubmitting = false;
    isImporting = false;
    csvPreviewData = null;
    syncImportBtn();

    const loading = el('quick-add-loading');
    if (loading) loading.classList.remove('active');

    csvFile = null;
    csvCash = null;
    const fileInput = el('quick-csv-file');
    if (fileInput) fileInput.value = '';

    const previewContainer = el('csv-preview-container');
    if (previewContainer) previewContainer.style.display = 'none';

    const dropzone = el('quick-import-dropzone');
    if (dropzone) dropzone.classList.remove('qa-dragover');

    resetAi();
    hideMappingEditor();
  }

  function resetForm() {
    const today = todayIso();
    const todayDisplay = formatDateDisplay(today);

    const ids = ['price-symbol', 'price-entry', 'price-exit', 'price-sl', 'price-tp', 'price-custom-multiplier', 'price-notes'];
    ids.forEach(function(id) {
      const e = el(id);
      if (e) e.value = '';
    });

    const pLot = el('price-lot');
    if (pLot) pLot.value = '1.00';

    const pStrategy = el('price-strategy');
    if (pStrategy) pStrategy.value = '';

    const pDate = el('price-date');
    if (pDate) {
      pDate.value = todayDisplay;
      pDate.setAttribute('data-iso', today);
    }

    const bulkText = el('quick-bulk-textarea');
    if (bulkText) bulkText.value = '';
    updateBulkCount();
    renderBulkTodayHint();

    const error = el('quick-add-error');
    if (error) error.classList.remove('active');

    const loading = el('quick-add-loading');
    if (loading) loading.classList.remove('active');

    const csvLog = el('quick-csv-log');
    if (csvLog) { csvLog.style.display = 'none'; csvLog.innerHTML = ''; }
    const csvStatus = el('quick-csv-status');
    if (csvStatus) csvStatus.style.display = 'none';

    const bulkLog = el('quick-bulk-log');
    if (bulkLog) { bulkLog.style.display = 'none'; bulkLog.innerHTML = ''; }
    const bulkProgress = el('quick-bulk-progress');
    if (bulkProgress) bulkProgress.style.display = 'none';

    const preview = el('price-preview');
    if (preview) preview.classList.remove('visible', 'rail-pos', 'rail-neg');
    const breakdown = el('preview-breakdown');
    if (breakdown) breakdown.style.display = 'none';

    const pComm = el('price-commission');
    if (pComm) {
      pComm.value = '';
      pComm.dataset.userEdited = 'false';
    }
    const pSwap = el('price-swap');
    if (pSwap) pSwap.value = '';
    const pCommBadge = el('price-comm-badge');
    if (pCommBadge) pCommBadge.style.display = 'none';

    const previewContainer = el('csv-preview-container');
    if (previewContainer) { previewContainer.style.display = 'none'; previewContainer.innerHTML = ''; }

    const saveBtn = el('quick-add-save');
    const importBtn = el('quick-import-btn');
    const bulkBtn = el('quick-bulk-btn');
    if (saveBtn) saveBtn.style.display = '';
    if (importBtn) importBtn.style.display = 'none';
    if (bulkBtn) bulkBtn.style.display = 'none';
  }

  // ---- Sekme sırası: sürükle-bırak (dokunmatikte basılı tutup sürükle) ya da odaktaki sekmede Alt+←/→.
  // Yerelde ww_qa_tab_order, hesapta user_profiles.quick_add_prefs.tabs. Pencere açılınca ilk sekme seçili gelir.
  const TAB_KEYS = ['price', 'csv', 'bulk', 'ai'];
  const TAB_ORDER_KEY = 'ww_qa_tab_order';
  function cleanTabOrder(arr) {
    if (!Array.isArray(arr)) return null;
    const out = arr.filter(function(k, i) { return TAB_KEYS.indexOf(k) !== -1 && arr.indexOf(k) === i; });
    if (!out.length) return null;
    TAB_KEYS.forEach(function(k) { if (out.indexOf(k) === -1) out.push(k); });
    return out;
  }
  function readStoredTabOrder() {
    try { return cleanTabOrder(JSON.parse(localStorage.getItem(TAB_ORDER_KEY) || 'null')); } catch (e) { return null; }
  }
  function readTabOrder() { return readStoredTabOrder() || TAB_KEYS.slice(); }
  function writeTabOrder(order, fromRemote) {
    const clean = cleanTabOrder(order);
    if (!clean) return;
    try { localStorage.setItem(TAB_ORDER_KEY, JSON.stringify(clean)); } catch (e) {}
    if (!fromRemote) markPrefsChanged();
  }
  function domTabOrder() {
    return Array.from(document.querySelectorAll('#quick-tabs .quick-tab')).map(function(b) { return b.dataset.tab; });
  }
  function applyTabOrder() {
    const bar = el('quick-tabs');
    if (!bar) return;
    const end = el('qa-tab-order-btn');
    readTabOrder().forEach(function(k) {
      const b = bar.querySelector('.quick-tab[data-tab="' + k + '"]');
      if (b) bar.insertBefore(b, end && end.parentNode === bar ? end : null);
    });
    renderTabOrderList();
  }
  // key sekmesini dir (-1 / +1) kadar taşı; sınırdaysa bir şey yapmaz
  function moveTab(key, dir) {
    const order = domTabOrder();
    const i = order.indexOf(key);
    const j = i + dir;
    if (i === -1 || j < 0 || j >= order.length) return false;
    order.splice(i, 1);
    order.splice(j, 0, key);
    writeTabOrder(order, false);
    applyTabOrder();
    return true;
  }
  function tabLabel(key) {
    const b = document.querySelector('#quick-tabs .quick-tab[data-tab="' + key + '"]');
    return b ? (b.querySelector('span') || b).textContent.trim() : key;
  }
  function renderTabOrderList() {
    const list = el('qa-tab-order-list');
    if (!list) return;
    const order = domTabOrder();
    list.innerHTML = order.map(function(k, i) {
      const b = document.querySelector('#quick-tabs .quick-tab[data-tab="' + k + '"]');
      const icon = b && b.querySelector('svg') ? b.querySelector('svg').outerHTML : '';
      const name = escapeHtml(tabLabel(k));
      return '<li class="qa-tab-order-row' + (i === 0 ? ' is-first' : '') + '" data-key="' + k + '"' + (i === 0 ? ' title="' + escapeHtml(t('quickmodal.tab_order_default')) + '"' : '') + '>' +
        '<span class="qa-tab-order-num">' + (i + 1) + '</span>' +
        '<span class="qa-tab-order-ic">' + icon + '</span>' +
        '<span class="qa-tab-order-name">' + name + '</span>' +
        '<button type="button" class="qa-tab-order-mv" data-dir="-1"' + (i === 0 ? ' disabled' : '') + ' aria-label="' + escapeHtml(t('quickmodal.tab_order_up', { name: tabLabel(k) })) + '">' + ICONS.arrowUp + '</button>' +
        '<button type="button" class="qa-tab-order-mv" data-dir="1"' + (i === order.length - 1 ? ' disabled' : '') + ' aria-label="' + escapeHtml(t('quickmodal.tab_order_down', { name: tabLabel(k) })) + '">' + ICONS.arrowDown + '</button>' +
        '</li>';
    }).join('');
  }
  function tabOrderPopOpen() { const p = el('qa-tab-order-pop'); return !!(p && !p.hidden); }
  function closeTabOrderPop(focusBtn) {
    const p = el('qa-tab-order-pop');
    const b = el('qa-tab-order-btn');
    if (!p || p.hidden) return;
    p.hidden = true;
    if (b) { b.setAttribute('aria-expanded', 'false'); b.classList.remove('is-open'); if (focusBtn) b.focus(); }
  }
  function openTabOrderPop() {
    const p = el('qa-tab-order-pop');
    const b = el('qa-tab-order-btn');
    const modal = document.querySelector('.quick-add-modal');
    const bar = el('quick-tabs');
    if (!p || !b || !modal || !bar) return;
    renderTabOrderList();
    // modalın içinde, sekme çubuğunun hemen altında sağa yaslı (çubuk mobilde yatay kaydığı için onun içine konmaz)
    const mr = modal.getBoundingClientRect();
    const br = bar.getBoundingClientRect();
    p.style.top = Math.round(br.bottom - mr.top + modal.scrollTop + 6) + 'px';
    p.hidden = false;
    b.setAttribute('aria-expanded', 'true');
    b.classList.add('is-open');
    const first = p.querySelector('.qa-tab-order-mv:not([disabled])');
    if (first) first.focus();
  }
  function saveDomTabOrder(before) {
    const now = domTabOrder();
    if (now.join() !== before.join()) writeTabOrder(now, false);
  }
  function initTabReorder() {
    const bar = el('quick-tabs');
    if (!bar || bar.dataset.reorder) return;
    bar.dataset.reorder = '1';
    let drag = null;          // { btn, id, x, y, touch, active, timer, before }
    let swallowClick = false; // sürükleme bitince bıraktığın sekmeye tıklanmış sayılmasın

    function stop(save) {
      if (!drag) return;
      clearTimeout(drag.timer);
      if (drag.active) {
        drag.btn.classList.remove('is-dragging');
        bar.classList.remove('is-reordering');
        try { drag.btn.releasePointerCapture(drag.id); } catch (e) {}
        if (save) { saveDomTabOrder(drag.before); renderTabOrderList(); }
        swallowClick = true;
        setTimeout(function() { swallowClick = false; }, 0);
      }
      drag = null;
    }
    function begin() {
      drag.active = true;
      drag.before = domTabOrder();
      drag.btn.classList.add('is-dragging');
      bar.classList.add('is-reordering');
      try { drag.btn.setPointerCapture(drag.id); } catch (e) {}
      if (drag.touch && navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} }
    }
    bar.addEventListener('pointerdown', function(e) {
      const btn = e.target.closest('.quick-tab');
      if (!btn || (e.pointerType === 'mouse' && e.button !== 0)) return;
      stop(false);
      drag = { btn: btn, id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse', active: false, timer: null, before: null };
      if (drag.touch) drag.timer = setTimeout(function() { if (drag && !drag.active) begin(); }, 350);
    });
    bar.addEventListener('pointermove', function(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.active) {
        // dokunmatikte basılı tutmadan kaydırma: sekme çubuğunun yatay kaymasıdır, sürükleme değil
        if (drag.touch) { if (Math.abs(dx) > 8 || Math.abs(dy) > 8) stop(false); return; }
        if (Math.abs(dx) < 6) return;
        begin();
      }
      e.preventDefault();
      const others = Array.from(bar.querySelectorAll('.quick-tab')).filter(function(b) { return b !== drag.btn; });
      let ref = null;
      for (let i = 0; i < others.length; i++) {
        const r = others[i].getBoundingClientRect();
        if (e.clientX < r.left + r.width / 2) { ref = others[i]; break; }
      }
      const end = el('qa-tab-order-btn');
      const target = ref || (end && end.parentNode === bar ? end : null);
      if (target !== drag.btn.nextElementSibling) bar.insertBefore(drag.btn, target);
    });
    bar.addEventListener('pointerup', function(e) { if (drag && e.pointerId === drag.id) stop(true); });
    bar.addEventListener('pointercancel', function(e) { if (drag && e.pointerId === drag.id) stop(true); });
    // sürükleme başladıysa sayfanın/çubuğun kaymasını engelle (dokunmatik)
    bar.addEventListener('touchmove', function(e) { if (drag && drag.active && e.cancelable) e.preventDefault(); }, { passive: false });
    bar.addEventListener('contextmenu', function(e) { if (e.target.closest('.quick-tab')) e.preventDefault(); });
    bar.addEventListener('click', function(e) {
      if (swallowClick) { e.stopPropagation(); e.preventDefault(); swallowClick = false; }
    }, true);
    bar.addEventListener('keydown', function(e) {
      const btn = e.target.closest('.quick-tab');
      if (!btn || !e.altKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault();
      moveTab(btn.dataset.tab, e.key === 'ArrowLeft' ? -1 : 1);
      btn.focus();
    });

    // Sekme sırası butonu + listesi
    const orderBtn = el('qa-tab-order-btn');
    const pop = el('qa-tab-order-pop');
    if (orderBtn && pop) {
      orderBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        if (tabOrderPopOpen()) closeTabOrderPop(false); else openTabOrderPop();
      });
      pop.addEventListener('click', function(e) {
        const mv = e.target.closest('.qa-tab-order-mv');
        if (mv && !mv.disabled) {
          const row = mv.closest('.qa-tab-order-row');
          const key = row && row.dataset.key;
          const dir = Number(mv.dataset.dir);
          if (key && moveTab(key, dir)) {
            // odak aynı sekmenin aynı yöndeki okunda kalsın (sınıra geldiyse diğer okuna geç)
            const nrow = pop.querySelector('.qa-tab-order-row[data-key="' + key + '"]');
            const same = nrow && nrow.querySelector('.qa-tab-order-mv[data-dir="' + dir + '"]');
            const other = nrow && nrow.querySelector('.qa-tab-order-mv[data-dir="' + (-dir) + '"]');
            (same && !same.disabled ? same : other)?.focus();
          }
          return;
        }
        if (e.target.closest('#qa-tab-order-reset')) {
          writeTabOrder(TAB_KEYS.slice(), false);
          applyTabOrder();
        }
      });
      document.addEventListener('pointerdown', function(e) {
        if (!tabOrderPopOpen()) return;
        if (e.target.closest('#qa-tab-order-pop') || e.target.closest('#qa-tab-order-btn')) return;
        closeTabOrderPop(false);
      }, true);
    }
  }

  // AI sekmesindeki büyük simge: kullanıcının seçtiği AI koçunun avatarı (ai-coach.js / ai-coach.css, her sayfada yüklü);
  // koç betiği yoksa eski parıltı simgesi kalır
  function renderAiCoachIcon() {
    const box = document.querySelector('#qa-ai-drop .quick-import-icon');
    if (!box) return;
    let html = null;
    try {
      const api = window.WwAiCoach;
      if (api && typeof api.coachAv === 'function') html = api.coachAv(46);
    } catch (e) { html = null; }
    if (html) { box.innerHTML = html; box.classList.add('qa-ai-coach-icon'); }
    else if (box.classList.contains('qa-ai-coach-icon')) { box.innerHTML = ICONS.sparkle; box.classList.remove('qa-ai-coach-icon'); }
  }

  function switchTab(tab) {
    // Sekmeler arası aynı boy: fiyat sekmesinden çıkarken modalın o anki yüksekliği kilitlenir, fiyata dönünce serbest
    const modal = document.querySelector('.quick-add-modal');
    if (modal) {
      if (tab === 'price') modal.style.height = '';
      else if (currentTab === 'price' && modal.offsetHeight > 0) modal.style.height = modal.offsetHeight + 'px';
    }
    currentTab = tab;
    closeDatePicker();
    closeTabOrderPop(false);

    qsa('.quick-tab').forEach(function(btn) {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    qsa('.quick-tab-content').forEach(function(content) {
      content.classList.toggle('active', content.id === 'tab-' + tab);
    });

    const saveBtn = el('quick-add-save');
    const importBtn = el('quick-import-btn');
    const bulkBtn = el('quick-bulk-btn');

    const aiBtn = el('quick-ai-btn');

    if (saveBtn) saveBtn.style.display = (tab === 'csv' || tab === 'bulk' || tab === 'ai') ? 'none' : '';
    if (importBtn) importBtn.style.display = (tab === 'csv') ? '' : 'none';
    syncImportBtn();
    if (bulkBtn) bulkBtn.style.display = (tab === 'bulk') ? '' : 'none';
    if (aiBtn) aiBtn.style.display = (tab === 'ai') ? '' : 'none';
    if (tab === 'ai') { syncAiBtn(); showAiUsage(); renderAiCoachIcon(); }

    const error = el('quick-add-error');
    if (error) error.classList.remove('active');

    if (tab === 'csv' && typeof ensureCsvParsers === 'function') {
      ensureCsvParsers();
    }
  }

  function setSide(side) {
    currentSide = side;
    const buyBtn = el('price-side-buy');
    const sellBtn = el('price-side-sell');
    if (buyBtn && sellBtn) {
      buyBtn.classList.toggle('active-buy', side === 'BUY');
      sellBtn.classList.toggle('active-sell', side === 'SELL');
    }
    updatePricePreview();
  }

  function setLotPreset(value) {
    const input = el('price-lot');
    if (!input) return;
    input.value = value;
    qsa('.lot-preset').forEach(function(btn) {
      btn.classList.toggle('active', parseFloat(btn.dataset.lot) === parseFloat(value));
    });
    syncCommissionWithLot(false);
  }

  // ============================================================
  // CSV IMPORT
  // ============================================================

  function renderCSVLog(messages) {
    const elm = el('quick-csv-log');
    if (elm) {
      if (messages && messages.length > 0) {
        elm.style.display = 'block';
        elm.innerHTML = messages.join('');
      } else {
        elm.style.display = 'none';
        elm.innerHTML = '';
      }
    }
  }

  // Tradovate işlemleri önce komisyonsuz yüklendiyse, Cash History ile tekrar yüklenince mükerrer satırın komisyonu
  // doldurulur. Yalnızca kayıtta komisyon yoksa ve K/Z hâlâ dosyadaki brüt K/Z ise (elle düzenlenmemiş kayıt).
  function commissionBackfill(prev, r) {
    if (!prev || prev.id == null) return null;
    const comm = Math.abs(Number(r.commission) || 0);
    const gross = r.gross_pnl != null ? Number(r.gross_pnl) : NaN;
    if (!(comm > 0) || !isFinite(gross)) return null;
    if (Number(prev.commission) > 0) return null;
    if (prev.pnl == null || Math.abs(Number(prev.pnl) - gross) > 0.005) return null;
    return { id: prev.id, commission: comm, gross_pnl: gross, pnl: parseFloat((gross - comm).toFixed(2)) };
  }

  // Footer "İçe Aktar" yalnızca okunmuş bir dosya varken aktif
  function syncImportBtn() {
    const btn = el('quick-import-btn');
    if (btn) btn.disabled = !csvPreviewData || isImporting;
  }

  // Önizlemede ISO zaman damgası ("2026-11-20T07:00:00.000Z") yerine yerel "2026-11-20 10:00"
  function previewDate(d) {
    if (!d) return '—';
    const s = String(d);
    if (s.indexOf('T') === -1) return s;
    const dt = new Date(s);
    if (isNaN(dt.getTime())) return s;
    const p = function(n) { return String(n).padStart(2, '0'); };
    return dt.getFullYear() + '-' + p(dt.getMonth() + 1) + '-' + p(dt.getDate()) + ' ' + p(dt.getHours()) + ':' + p(dt.getMinutes());
  }

  function colLabel(key, fallback) {
    const s = t(key);
    return (s && s !== key ? s : fallback).replace(/\s*\*\s*$/, '');
  }

  function showBrokerPreview(rows, detected, errors, maxNotes) {
    maxNotes = maxNotes || 3;
    const container = el('csv-preview-container');
    if (!container) return;

    container.style.display = 'block';
    let html = '<div class="qa-csv-preview">';

    html += '<div class="qa-csv-preview-head">';
    html += '<span class="qa-csv-title">' + escapeHtml(t('quickmodal.csv_import_title') || 'İçe Aktarılacak') + '</span>';
    html += '<span class="qa-csv-tag">' + escapeHtml(String(detected || 'unknown').toUpperCase()) + '</span>';
    html += '<span class="qa-csv-count">' + rows.length + ' ' + escapeHtml(t('quickmodal.records')) + '</span>';
    html += '</div>';

    if (errors && errors.length > 0) {
      html += '<div class="qa-csv-errors">';
      errors.slice(0, maxNotes).forEach(function(e) {
        html += '<div>' + ICONS.alert + '<span>' + escapeHtml(e) + '</span></div>';
      });
      if (errors.length > maxNotes) {
        html += '<div class="qa-csv-errors-more">' + escapeHtml(t('quickmodal.more_errors', { count: errors.length - maxNotes })) + '</div>';
      }
      html += '</div>';
    }

    const hasCommOrSwap = rows.some(function(r) {
      return (r.commission != null && Number(r.commission) > 0) || (r.swap != null && Number(r.swap) !== 0);
    });

    const headers = [
      colLabel('quickmodal.symbol', 'Symbol'),
      colLabel('quickmodal.side', 'Side'),
      colLabel('quickmodal.lot', 'Lot'),
      colLabel('quickmodal.entry_price', 'Entry'),
      colLabel('quickmodal.exit_price', 'Exit'),
      'P&L'
    ];
    if (hasCommOrSwap) {
      headers.push(colLabel('quickmodal.commission', 'Comm'), colLabel('quickmodal.swap', 'Swap'));
    }
    headers.push(colLabel('quickmodal.date', 'Date'));

    html += '<div class="qa-csv-table-wrap"><table class="qa-csv-table"><thead><tr>';
    headers.forEach(function(h) { html += '<th>' + escapeHtml(h) + '</th>'; });
    html += '</tr></thead><tbody>';

    rows.slice(0, 30).forEach(function(r) {
      html += '<tr>';
      html += '<td class="sym">' + escapeHtml(r.symbol) + '</td>';
      html += '<td class="' + (r.direction === 'LONG' ? 'pos' : 'neg') + '">' + escapeHtml(r.direction) + '</td>';
      html += '<td>' + (r.lot != null ? escapeHtml(String(r.lot)) : '—') + '</td>';
      html += '<td>' + (r.entry_price ? escapeHtml(String(r.entry_price)) : '—') + '</td>';
      html += '<td class="muted">' + (r.exit_price != null ? escapeHtml(String(r.exit_price)) : '—') + '</td>';

      var pnlDisplay = '—';
      var pnlCls = 'muted';
      var pnlVal = r.pnl;

      // Fallback: Eğer r.pnl yoksa veya null ise, entry/exit/lot üzerinden çarpanla hesapla
      if ((pnlVal == null || isNaN(pnlVal)) && r.entry_price != null && r.exit_price != null && r.lot != null) {
        var inst = r.instrument || guessInstrument(r.symbol);
        var mult = r.multiplier || MULTIPLIER_MAP[inst] || 1;
        var diff = r.direction === 'LONG' ? (r.exit_price - r.entry_price) : (r.entry_price - r.exit_price);
        pnlVal = toAccountCurrency(diff * r.lot * mult, r.symbol, Number(r.exit_price)) - (Math.abs(Number(r.commission) || 0)) + (Number(r.swap) || 0);
      }

      if (pnlVal != null && !isNaN(pnlVal)) {
        var pnlNum = parseFloat(pnlVal);
        pnlDisplay = (pnlNum >= 0 ? '+' : '') + pnlNum.toFixed(2);
        pnlCls = pnlNum >= 0 ? 'pos' : 'neg';
      }
      html += '<td class="' + pnlCls + ' strong">' + pnlDisplay + '</td>';

      if (hasCommOrSwap) {
        var commNum = parseFloat(r.commission);
        var commStr = (!isNaN(commNum) && commNum > 0) ? '-' + commNum.toFixed(2) : '—';
        var swapNum = parseFloat(r.swap);
        var swapStr = (!isNaN(swapNum) && swapNum !== 0) ? (swapNum > 0 ? '+' : '') + swapNum.toFixed(2) : '—';
        html += '<td class="muted">' + commStr + '</td>';
        html += '<td class="muted">' + swapStr + '</td>';
      }

      html += '<td class="muted">' + escapeHtml(previewDate(r.trade_date)) + '</td>';
      html += '</tr>';
    });

    if (rows.length > 30) {
      html += '<tr class="qa-csv-more"><td colspan="' + headers.length + '">' + escapeHtml(t('quickmodal.more_records', { count: rows.length - 30 })) + '</td></tr>';
    }
    html += '</tbody></table></div></div>';

    container.innerHTML = html;
  }

  function isTradovateTrades(detected) {
    return detected === 'tradovate' || detected === 'tradovate-orders';
  }

  // Birden çok dosya: tek işlem dosyası + isteğe bağlı Tradovate Cash History (komisyonlar). Hangisinin Cash
  // History olduğu içeriğe bakılarak bulunur (dosya adı değişmiş olabilir).
  async function handleCsvFiles(files) {
    const list = Array.prototype.slice.call(files || []);
    if (list.length <= 1) {
      if (list[0]) handleCsvFileSelect(list[0]);
      return;
    }
    try {
      await ensureCsvParsers();
      let cash = null;
      const tradeFiles = [];
      for (const f of list) {
        let text = null;
        try { text = await fileToCsvText(f); } catch (e) {}
        const isCash = !cash && text != null && typeof window.parseCsvByBroker === 'function' &&
          window.parseCsvByBroker(text, 'auto').detected === 'tradovate-cash';
        if (isCash) cash = { name: f.name, text: text };
        else tradeFiles.push(f);
      }
      if (tradeFiles.length !== 1) {
        showToast(t('quickmodal.csv_one_trade_file'), 'error');
        return;
      }
      handleCsvFileSelect(tradeFiles[0], { cash: cash });
    } catch (e) {
      wwLog.warn('Çoklu dosya okuma hatası:', e);
      showToast(t('quickmodal.error_save', { message: e.message }), 'error');
    }
  }

  // opts.cash: { name, text } Tradovate Cash History; işlem dosyası Tradovate ise komisyonlar işlemlere yazılır
  async function handleCsvFileSelect(file, opts) {
    opts = opts || {};
    // Tradovate önizlemesi açıkken tek başına bırakılan Cash History o önizlemeye eklenir
    const prevPreview = csvPreviewData;
    const prevFile = csvFile;
    // Önceki dosyanın önizlemesi/verisi yeni dosya okunamazsa ekranda (ve içe aktarımda) kalmasın
    csvPreviewData = null;
    syncImportBtn();
    renderCSVLog([]);
    const oldPreview = el('csv-preview-container');
    if (oldPreview) { oldPreview.style.display = 'none'; oldPreview.innerHTML = ''; }
    hideMappingEditor();

    try {
      csvFile = file;

      await ensureCsvParsers();

      const statusEl = el('quick-csv-status');
      const filenameEl = el('quick-csv-filename');
      const badgeEl = el('quick-csv-badge');

      if (statusEl) statusEl.style.display = 'flex';
      if (filenameEl) filenameEl.textContent = t('quickmodal.csv_file_selected', { filename: file.name });
      if (badgeEl) badgeEl.innerHTML = badgeIcon('loading');

      let csvText;
      try {
        csvText = await fileToCsvText(file);
      } catch (e) {
        wwLog.warn('Dosya çevirme hatası:', e);
        showToast('Dosya okunamadı: ' + e.message, 'error');
        if (badgeEl) badgeEl.innerHTML = badgeIcon('error');
        return;
      }

      // Format her zaman otomatik algılanır (ParserV2 / broker-detector.js)
      if (typeof window.parseCsvByBroker === 'function') {
        // the parser detects the format itself (the old broker select never reached it); options only carry the
        // attached Tradovate cash history
        const parsed = window.parseCsvByBroker(csvText, null, opts.cash ? { tradovateCashHistory: opts.cash.text } : undefined);
        const detected = parsed.detected || 'generic';

        if (detected === 'tradovate-cash') {
          if (prevFile && prevPreview && isTradovateTrades(prevPreview.detected)) {
            await handleCsvFileSelect(prevFile, { cash: { name: file.name, text: csvText }, attached: true });
            return;
          }
          // İşlem dosyası yok: ne yapılacağını söyle
          csvFile = null;
          csvCash = null;
          const note = (parsed.warnings && parsed.warnings[0]) || t('quickmodal.csv_no_data');
          if (badgeEl) badgeEl.innerHTML = badgeIcon('warning');
          renderCSVLog(['<div>' + logTag('warning') + ' — ' + escapeHtml(note) + '</div>']);
          showToast(note, 'info');
          return;
        }
        csvCash = opts.cash && isTradovateTrades(detected) ? opts.cash : null;
        if (csvCash && filenameEl) {
          filenameEl.textContent = t('quickmodal.csv_file_selected', { filename: file.name + ' + ' + csvCash.name });
        }

        // Tanınmayan format: sütun eşleme ekranı (elle ya da AI ile); onaylanan eşleme bu format için saklanır
        if ((!parsed.rows || parsed.rows.length === 0) && parsed.needsManualMapping && parsed.headers && parsed.headers.length >= 2) {
          if (badgeEl) badgeEl.innerHTML = badgeIcon('warning');
          showMappingEditor(parsed, csvText);
          return;
        }

        if (!parsed.rows || parsed.rows.length === 0) {
          showToast(t('quickmodal.csv_no_data'), 'error');
          if (badgeEl) badgeEl.innerHTML = badgeIcon('error');
          if (parsed.errors && parsed.errors.length > 0) {
            const errorHtml = parsed.errors.map(function(e) {
              return '<div>' + logTag('error') + ' — ' + escapeHtml(e) + '</div>';
            }).join('');
            renderCSVLog([errorHtml]);
          }
          return;
        }

        presentParsed(parsed, detected, csvText);
        if (opts.attached && csvCash) showToast(t('quickmodal.csv_cash_attached'), 'success');
        return;
      }

      showToast('CSV parser yüklenemedi', 'error');
    } catch(e) {
      wwLog.warn('CSV okuma hatası:', e);
      showToast(t('quickmodal.error_save', { message: e.message }), 'error');
      const badgeEl = el('quick-csv-badge');
      if (badgeEl) badgeEl.innerHTML = badgeIcon('error');
    }
  }

  // Okunan dosyayı önizlemeye koy (normal içe aktarma ve elle/AI eşleme aynı yoldan)
  function presentParsed(parsed, detected, csvText) {
    // Parser uyarıları (ör. tarihi okunamayan satırlar) hata listesinin sonunda gösterilir
    const previewNotes = (parsed.errors || []).concat(parsed.warnings || []);
    showBrokerPreview(parsed.rows, detected, previewNotes);
    const badgeEl = el('quick-csv-badge');
    if (badgeEl) badgeEl.innerHTML = badgeIcon('success');
    csvPreviewData = {
      isBrokerParsed: true,
      parsed: parsed,
      rawText: csvText,
      detected: detected
    };
    syncImportBtn();
  }

  // ============================================================
  // SÜTUN EŞLEME — okuyucunun tanımadığı dosyalar (elle ya da AI ile)
  // ============================================================
  // AI yalnızca hangi sütunun ne olduğunu söyler (başlıklar + ilk 5 satır gönderilir); satırları her zaman
  // ParserV2 okur. Başarılı eşleme ParserV2.saveManualMapping ile bu tarayıcıda format başına saklanır.

  const MAP_FIELDS = [
    { f: 'symbol', key: 'quickmodal.symbol', fb: 'Symbol', req: 'both' },
    { f: 'direction', key: 'quickmodal.side', fb: 'Side', req: 'both' },
    { f: 'entry', key: 'quickmodal.entry_price', fb: 'Entry', req: 'both' },
    { f: 'exit', key: 'quickmodal.exit_price', fb: 'Exit', req: 'closed' },
    { f: 'lot', key: 'quickmodal.lot', fb: 'Lot', req: 'fill' },
    { f: 'date', key: 'quickmodal.date', fb: 'Date' },
    { f: 'pnl', key: 'quickmodal.map_pnl', fb: 'P&L' },
    { f: 'commission', key: 'quickmodal.commission', fb: 'Commission' },
    { f: 'swap', key: 'quickmodal.swap', fb: 'Swap' },
    { f: 'sl', key: 'quickmodal.stop_loss', fb: 'Stop Loss' },
    { f: 'tp', key: 'quickmodal.take_profit', fb: 'Take Profit' },
    { f: 'ticket', key: 'quickmodal.map_ticket', fb: 'Ticket' },
    { f: 'comment', key: 'quickmodal.map_comment', fb: 'Comment' }
  ];
  let mapState = null;   // { csvText, headers, sample, headerRow, fingerprint }
  let mapBusy = false;

  function hideMappingEditor() {
    mapState = null;
    mapBusy = false;
    hideTradeFixer();
    const c = el('qa-map-container');
    if (c) { c.style.display = 'none'; c.innerHTML = ''; }
  }

  function mapFieldRequired(def, fill) {
    return def.req === 'both' || (def.req === 'closed' && !fill) || (def.req === 'fill' && fill);
  }

  function setMapMsg(html, kind) {
    const m = el('qa-map-msg');
    if (!m) return;
    if (!html) { m.hidden = true; m.innerHTML = ''; return; }
    m.hidden = false;
    m.className = 'qa-ai-msg' + (kind ? ' is-' + kind : '');
    m.innerHTML = html;
  }

  function syncMapRequired() {
    const fill = !!el('qa-map-fill')?.checked;
    MAP_FIELDS.forEach(function(def) {
      const box = document.querySelector('.qa-map-field[data-field="' + def.f + '"]');
      if (!box) return;
      const req = mapFieldRequired(def, fill);
      box.classList.toggle('is-req', req);
      box.classList.toggle('is-off', fill && def.f === 'exit');
      const sel = box.querySelector('select');
      if (sel) sel.disabled = fill && def.f === 'exit';
      box.classList.remove('is-missing');
    });
  }

  function setMapSelects(mapping, fill) {
    MAP_FIELDS.forEach(function(def) {
      const sel = document.querySelector('.qa-map-field[data-field="' + def.f + '"] select');
      if (!sel) return;
      const v = mapping ? mapping[def.f] : null;
      sel.value = (v != null && v >= 0 && v < mapState.headers.length) ? String(v) : '';
    });
    const fb = el('qa-map-fill');
    if (fb) fb.checked = !!fill;
    syncMapRequired();
  }

  function showMappingEditor(parsed, csvText) {
    const c = el('qa-map-container');
    if (!c) return;
    mapState = {
      csvText: csvText,
      headers: parsed.headers.map(function(h) { return h == null ? '' : String(h); }),
      sample: Array.isArray(parsed.sampleRows) ? parsed.sampleRows : [],
      headerRow: parsed.headerRow || 0,
      fingerprint: parsed.headerFingerprint
    };
    const firstVal = function(i) {
      for (let r = 0; r < mapState.sample.length; r++) {
        const v = mapState.sample[r] && mapState.sample[r][i];
        if (v != null && String(v).trim() !== '') return String(v).trim();
      }
      return '';
    };
    const options = '<option value="">—</option>' + mapState.headers.map(function(h, i) {
      const name = h.trim() || t('quickmodal.map_column', { n: i + 1 });
      const v = firstVal(i);
      return '<option value="' + i + '">' + escapeHtml(name + (v ? ' · ' + (v.length > 18 ? v.slice(0, 18) + '…' : v) : '')) + '</option>';
    }).join('');

    let html = '<div class="qa-map">';
    html += '<div class="qa-map-head"><div><div class="qa-map-title">' + escapeHtml(t('quickmodal.map_title')) + '</div>';
    html += '<p>' + escapeHtml(t('quickmodal.map_desc')) + '</p></div>';
    html += '<button type="button" class="quick-import-btn qa-map-ai" id="qa-map-ai">' + ICONS.sparkle + '<span>' + escapeHtml(t('quickmodal.map_ai')) + '</span></button></div>';
    html += '<div class="qa-map-grid">';
    MAP_FIELDS.forEach(function(def) {
      html += '<label class="qa-map-field" data-field="' + def.f + '"><span>' + escapeHtml(colLabel(def.key, def.fb)) + '</span>';
      html += '<select>' + options + '</select></label>';
    });
    html += '</div>';
    html += '<label class="qa-map-fill"><input type="checkbox" id="qa-map-fill"><span>' + escapeHtml(t('quickmodal.map_fill_based')) + '</span></label>';
    html += '<div class="qa-ai-msg" id="qa-map-msg" hidden></div>';
    html += '<div class="qa-map-foot"><span class="qa-map-note">' + escapeHtml(t('quickmodal.map_ai_privacy')) + '</span>';
    html += '<button type="button" class="quick-import-btn qa-map-apply" id="qa-map-apply">' + ICONS.check + '<span>' + escapeHtml(t('quickmodal.map_apply')) + '</span></button></div>';
    html += '</div>';
    c.innerHTML = html;
    c.style.display = 'block';

    // okuyucunun kendi tahmini (bulabildiği alanlar) başlangıç değeri olur
    setMapSelects(parsed.suggestedMapping || {}, !!parsed.isFillBased);
    el('qa-map-fill')?.addEventListener('change', syncMapRequired);
    el('qa-map-apply')?.addEventListener('click', function() { applyMapping(false); });
    el('qa-map-ai')?.addEventListener('click', runAiMap);
    c.querySelectorAll('select').forEach(function(s) {
      s.addEventListener('change', function() { s.closest('.qa-map-field')?.classList.remove('is-missing'); });
    });
  }

  function applyMapping(fromAi, aiNote) {
    if (!mapState) return;
    const fill = !!el('qa-map-fill')?.checked;
    const mapping = {};
    const missing = [];
    MAP_FIELDS.forEach(function(def) {
      const box = document.querySelector('.qa-map-field[data-field="' + def.f + '"]');
      const sel = box && box.querySelector('select');
      const v = sel && !sel.disabled && sel.value !== '' ? parseInt(sel.value, 10) : null;
      if (v != null && !isNaN(v)) mapping[def.f] = v;
      const req = mapFieldRequired(def, fill);
      if (box) box.classList.toggle('is-missing', req && mapping[def.f] == null);
      if (req && mapping[def.f] == null) missing.push(colLabel(def.key, def.fb));
    });
    if (missing.length) {
      setMapMsg(escapeHtml(t('quickmodal.map_missing', { fields: missing.join(', ') })), 'error');
      return;
    }
    // dolum (fill) modunda okuyucu ücreti "fee" alanından okur
    if (fill && mapping.commission != null) mapping.fee = mapping.commission;

    const parsed = window.parseCsvByBroker(mapState.csvText, 'manual', { manualMapping: mapping, isFillBased: fill, headerRow: mapState.headerRow });
    if (!parsed.rows || !parsed.rows.length) {
      const first = (parsed.errors || []).slice(0, 2).join(' ');
      setMapMsg(escapeHtml(t('quickmodal.map_no_rows') + (first ? ' ' + first : '')), 'error');
      const preview = el('csv-preview-container');
      if (preview) { preview.style.display = 'none'; preview.innerHTML = ''; }
      csvPreviewData = null;
      syncImportBtn();
      return;
    }
    if (window.ParserV2 && mapState.fingerprint) {
      window.ParserV2.saveManualMapping(mapState.fingerprint, { mapping: mapping, isFillBased: fill });
    }
    const msg = t('quickmodal.map_saved', { count: parsed.rows.length }) + (fromAi && aiNote ? ' ' + aiNote : '');
    setMapMsg(escapeHtml(msg), 'ok');
    presentParsed(parsed, fromAi ? 'AI' : 'manual', mapState.csvText);
  }

  async function runAiMap() {
    if (!mapState || mapBusy) return;
    const btn = el('qa-map-ai');
    const session = (window.sb && window.sb.auth) ? (await window.sb.auth.getSession().catch(function() { return null; })) : null;
    const token = session && session.data && session.data.session ? session.data.session.access_token : null;
    if (!token) { setMapMsg(escapeHtml(t('quickmodal.ai_login')), 'error'); return; }

    mapBusy = true;
    if (btn) { btn.disabled = true; btn.classList.add('is-busy'); const s = btn.querySelector('span'); if (s) s.textContent = t('quickmodal.map_ai_busy'); }
    setMapMsg('');
    try {
      const res = await fetch(aiEndpoint() + '/functions/v1/ai-trade-parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token, 'apikey': aiAnonKey() },
        body: JSON.stringify({ action: 'map', headers: mapState.headers, sample: mapState.sample.slice(0, 5), lang: aiLang() })
      });
      let j = null;
      try { j = await res.json(); } catch (e) { j = null; }
      if (j && j.usage) { aiUsage = j.usage; showAiUsage(); }
      if (!res.ok || !j || !j.ok) {
        const code = j && j.code;
        const key = code === 'LIMIT' ? 'quickmodal.ai_limit' : code === 'BUSY' ? 'quickmodal.ai_busy'
          : code === 'UNAUTHORIZED' ? 'quickmodal.ai_login' : 'quickmodal.ai_error';
        setMapMsg(escapeHtml(t(key)), 'error');
        return;
      }
      if (!mapState) return;   // dosya bu arada değişti
      setMapSelects(j.mapping || {}, !!j.fillBased);
      applyMapping(true, j.note || '');
    } catch (e) {
      wwLog.warn('AI eşleme hatası:', e);
      setMapMsg(escapeHtml(t('quickmodal.ai_error')), 'error');
    } finally {
      mapBusy = false;
      if (btn && btn.isConnected) { btn.disabled = false; btn.classList.remove('is-busy'); const s = btn.querySelector('span'); if (s) s.textContent = t('quickmodal.map_ai'); }
    }
  }

  async function executeCsvImport() {
    if (isImporting || !csvPreviewData) return;

    await ensureCsvParsers();

    const user = await requireAuth();
    if (!user) {
      showToast(t('quickmodal.error_auth_required'), 'error');
      return;
    }

    if (!window.journal) return;
    await window.journal.ensureActiveJournal(user.id);

    const journalId = window.journal.getActiveJournalId();
    const progressEl = el('quick-csv-status');
    const statusText = el('quick-csv-filename');
    const badge = el('quick-csv-badge');
    const log = [];

    isImporting = true;
    syncImportBtn();
    if (statusText) statusText.textContent = t('quickmodal.csv_processing');
    if (badge) badge.innerHTML = badgeIcon('loading');
    if (progressEl) progressEl.style.display = 'flex';

    let failed = 0;
    let imported = 0;

    try {
      const trades = [];
      let skippedDuplicates = 0;

      // ⭐ Duplicate (Mükerrer İşlem) Önleme - Mevcut defterdeki işlemleri sayfalı çek
      const existingSignatures = new Map();
      // Tradovate + Cash History: mükerrer çıkan işlem daha önce komisyonsuz yüklendiyse komisyonu doldurulur
      const backfill = !!(csvPreviewData.isBrokerParsed && csvPreviewData.parsed && csvPreviewData.parsed.tradovateFees);
      const existingBySig = new Map();
      const commissionFixes = [];
      try {
        let from = 0;
        const pageSize = 1000;
        let hasMore = true;

        while (hasMore) {
          // Mükerrer kontrolü yalnızca CANLI işlemlerle (backtest aynası gerçek işlemi "mükerrer" yapmasın)
          const { data: existingData, error: fetchErr } = await window.WwTrades.applyScope(
            sb.from('trades')
              .select(backfill
                ? 'id, symbol, direction, entry_price, exit_price, lot, trade_date, pnl, gross_pnl, commission'
                : 'symbol, direction, entry_price, exit_price, lot, trade_date, pnl')
              .eq('journal_id', journalId),
            'live'
          )
            .order('trade_date', { ascending: false })
            .order('id', { ascending: true })
            .range(from, from + pageSize - 1);

          if (fetchErr) {
            throw fetchErr;
          }

          if (existingData && existingData.length > 0) {
            existingData.forEach(function(et) {
              const sig = (et.symbol || '').toUpperCase() + '|' +
                          (et.direction || '').toUpperCase() + '|' +
                          Number(et.entry_price || 0).toFixed(4) + '|' +
                          (et.exit_price != null ? Number(et.exit_price).toFixed(4) : '') + '|' +
                          Number(et.lot || 0).toFixed(4) + '|' +
                          (et.entry_price === null && et.pnl !== null ? noPriceKey(et) : String(et.trade_date || '').substring(0, 10));
              existingSignatures.set(sig, (existingSignatures.get(sig) || 0) + 1);
              if (backfill) {
                if (!existingBySig.has(sig)) existingBySig.set(sig, []);
                existingBySig.get(sig).push(et);
              }
            });
            if (existingData.length < pageSize) {
              hasMore = false;
            } else {
              from += pageSize;
            }
          } else {
            hasMore = false;
          }
        }
      } catch (fetchErr) {
        wwLog.error('Mevcut işlemler sorgulanamadı:', fetchErr);
        if (progressEl) progressEl.style.display = 'none';
        if (badge) badge.innerHTML = badgeIcon('error');
        isImporting = false;
        syncImportBtn();
        showToast('Mevcut işlemler yüklenirken hata oluştu: ' + fetchErr.message + '. Yarım veriyle işleme devam edilmedi.', 'error');
        return;
      }

      if (csvPreviewData.isBrokerParsed) {
        const rows = csvPreviewData.parsed.rows || [];
        const sigOccurrences = new Map();

        for (let i = 0; i < rows.length; i++) {
          const r = rows[i];
          const resultOnly = r.result_only === true && parseStoredPnl(r.pnl) !== null;
          if (!r.symbol || !r.direction || !r.lot || (!r.entry_price && !resultOnly)) {
            log.push('<div>' + logTag('error') + ' — #' + (i + 1) + ' eksik alan</div>');
            failed++;
            continue;
          }

          // Duplicate kontrolü
          const sig = (r.symbol || '').toUpperCase() + '|' +
                      (r.direction || '').toUpperCase() + '|' +
                      Number(r.entry_price || 0).toFixed(4) + '|' +
                      (r.exit_price != null ? Number(r.exit_price).toFixed(4) : '') + '|' +
                      Number(r.lot || 0).toFixed(4) + '|' +
                      (resultOnly ? noPriceKey(r) : String(r.trade_date || '').substring(0, 10));

          if (existingSignatures.get(sig) > 0) {
            existingSignatures.set(sig, existingSignatures.get(sig) - 1);
            const fix = backfill ? commissionBackfill((existingBySig.get(sig) || []).shift(), r) : null;
            if (fix) { commissionFixes.push(fix); continue; }
            skippedDuplicates++;
            log.push('<div>' + logTag('warning') + ' — #' + (i + 1) + ' ' + escapeHtml(r.symbol) + ' (' + (r.trade_date || '-') + ') mükerrer işlem, atlandı.</div>');
            continue;
          }

          const instrument = r.instrument || guessInstrument(r.symbol);
          const multiplier = r.multiplier || MULTIPLIER_MAP[instrument] || 1;

          // ⭐ YENİ: Broker'ın gerçek Net $ değerini sıkıca oku
          let pnl = parseStoredPnl(r.pnl);

          // Broker'ın değeri yoksa entry/exit/lot'tan hesapla (fallback). Hesaplanan değer brüttür: komisyon ve
          // swap aşağıda net K/Z'ye işlenir (önizleme de böyle gösterir).
          let computedGross = null;
          if (pnl === null && r.exit_price != null && r.entry_price) {
            const diff = r.direction === 'LONG'
              ? (r.exit_price - r.entry_price)
              : (r.entry_price - r.exit_price);
            computedGross = toAccountCurrency(diff * r.lot * multiplier, r.symbol, Number(r.exit_price));
          }

          // Dosyadaki kaçıncı özdeş satır sayacı
          const baseHash = (r.symbol || '').toUpperCase() + '|' +
                           (r.direction || '').toUpperCase() + '|' +
                           Number(r.entry_price || 0).toFixed(4) + '|' +
                           (r.exit_price != null ? Number(r.exit_price).toFixed(4) : '') + '|' +
                           Number(r.lot || 0).toFixed(4) + '|' +
                           String(r.trade_date || '').trim() + (resultOnly ? '|' + r.pnl : '');
          const occ = (sigOccurrences.get(baseHash) || 0) + 1;
          sigOccurrences.set(baseHash, occ);
          const importHash = baseHash + '|' + (r.ticket || r.order_id || r.id || occ);

          const commVal = r.commission != null ? Math.abs(Number(r.commission) || 0) : (r.fee != null ? Math.abs(Number(r.fee) || 0) : 0);
          const swapVal = r.swap != null ? (Number(r.swap) || 0) : 0;
          if (computedGross !== null && isFinite(computedGross)) {
            pnl = parseFloat((computedGross - commVal + swapVal).toFixed(2));
          }
          let grossVal = r.gross_pnl != null ? (Number(r.gross_pnl) || 0) : null;
          if (grossVal == null && computedGross !== null && isFinite(computedGross)) {
            grossVal = parseFloat(computedGross.toFixed(2));
          }
          if (grossVal == null && pnl != null) {
            grossVal = parseFloat((pnl + commVal - swapVal).toFixed(2));
          }

          trades.push({
            user_id: user.id,
            journal_id: journalId,
            symbol: r.symbol,
            direction: r.direction,
            instrument: instrument,
            lot: r.lot,
            entry_price: r.entry_price || null,
            exit_price: r.exit_price != null ? r.exit_price : null,
            stop_loss: r.stop_loss != null ? r.stop_loss : null,
            take_profit: r.take_profit != null ? r.take_profit : null,
            trade_date: r.trade_date,
            notes: (r.comment && String(r.comment).trim()) ? String(r.comment).trim() : (r.notes || 'CSV Import'),
            multiplier: multiplier,
            pnl: pnl,
            gross_pnl: grossVal,
            commission: commVal,
            swap: swapVal,
            import_hash: importHash,
          });
        }
      }

      if (trades.length > 0) {
        const chunks = chunkArray(trades, CHUNK_SIZE);
        const totalChunks = chunks.length;

        for (let c = 0; c < totalChunks; c++) {
          if (statusText) {
            statusText.textContent = t('quickmodal.csv_importing') + ' (' + (c + 1) + '/' + totalChunks + ')';
          }
          const { error } = await sb.from('trades').insert(chunks[c]);
          if (error) {
            // DB Unique Kısıtı İhlali veya Kısmi Hata Durumu (kod 23505 veya duplicate)
            const isDuplicateError = error.code === '23505' || (error.message && error.message.toLowerCase().includes('duplicate'));
            if (isDuplicateError) {
              // Chunk'ı tek tek deneyip mükerrerleri atla, geçerlileri ekle
              for (let itemIdx = 0; itemIdx < chunks[c].length; itemIdx++) {
                const item = chunks[c][itemIdx];
                const { error: singleErr } = await sb.from('trades').insert([item]);
                if (singleErr) {
                  if (singleErr.code === '23505' || (singleErr.message && singleErr.message.toLowerCase().includes('duplicate'))) {
                    skippedDuplicates++;
                    log.push('<div>' + logTag('warning') + ' — ' + escapeHtml(item.symbol) + ' (' + (item.trade_date || '-') + ') DB mükerrer kısıtı, atlandı.</div>');
                  } else {
                    log.push('<div>' + logTag('error') + ' — ' + escapeHtml(singleErr.message) + '</div>');
                    failed++;
                  }
                } else {
                  imported++;
                }
              }
            } else {
              log.push('<div>' + logTag('error') + ' — ' + escapeHtml(error.message) + '</div>');
              failed += chunks[c].length;
            }
          } else {
            imported += chunks[c].length;
          }
        }
      }

      // Daha önce komisyonsuz yüklenmiş Tradovate işlemleri: komisyon, net ve brüt K/Z güncellenir (6'şar paralel)
      let commissionUpdated = 0;
      for (let i = 0; i < commissionFixes.length; i += 6) {
        if (statusText) statusText.textContent = t('quickmodal.csv_importing') + ' (' + Math.min(i + 6, commissionFixes.length) + '/' + commissionFixes.length + ')';
        const results = await Promise.all(commissionFixes.slice(i, i + 6).map(function(fix) {
          return sb.from('trades')
            .update({ commission: fix.commission, pnl: fix.pnl, gross_pnl: fix.gross_pnl })
            .eq('id', fix.id)
            .eq('user_id', user.id);
        }));
        results.forEach(function(res) {
          if (res && res.error) {
            log.push('<div>' + logTag('error') + ' — ' + escapeHtml(res.error.message) + '</div>');
            failed++;
          } else {
            commissionUpdated++;
          }
        });
      }
      const changed = imported + commissionUpdated;

      renderCSVLog(log);
      if (progressEl) progressEl.style.display = 'none';

      if (changed > 0 && failed === 0) {
        try {
          window.dispatchEvent(new CustomEvent('trade-saved'));
        } catch (evErr) {}
        if (typeof window.refreshOnboardingTasks === 'function') {
          window.refreshOnboardingTasks();
        }
        let msg = '';
        if (imported > 0 && skippedDuplicates > 0) {
          msg = t('quickmodal.csv_duplicates_skipped', { count: imported, skipped: skippedDuplicates });
        } else if (imported > 0) {
          msg = t('quickmodal.csv_import_success', { count: imported });
        }
        if (commissionUpdated > 0) {
          msg = (msg ? msg + ' ' : '') + t('quickmodal.csv_commission_updated', { count: commissionUpdated });
        }
        showToast(msg, 'success');
      } else if (changed > 0) {
        try {
          window.dispatchEvent(new CustomEvent('trade-saved'));
        } catch (evErr) {}
        if (typeof window.refreshOnboardingTasks === 'function') {
          window.refreshOnboardingTasks();
        }
        showToast(t('quickmodal.csv_import_error', { success: changed, failed: failed }), 'error');
      } else if (skippedDuplicates > 0 && failed === 0) {
        if (statusText) statusText.textContent = t('quickmodal.csv_all_duplicates', { count: skippedDuplicates });
        if (badge) badge.innerHTML = badgeIcon('warning');
        showToast(t('quickmodal.csv_all_duplicates', { count: skippedDuplicates }), 'info');
      } else {
        showToast(t('quickmodal.error_general'), 'error');
      }

      if (changed > 0) {
        const previewContainer = el('csv-preview-container');
        if (previewContainer) previewContainer.style.display = 'none';
        csvPreviewData = null;
        setTimeout(function() {
          closeModal();
          window.location.href = '/trades';
        }, 1500);
      }
    } catch(e) {
      wwLog.warn('CSV import hatası:', e);
      if (progressEl) progressEl.style.display = 'none';
      showToast(t('quickmodal.error_save', { message: e.message }), 'error');
    }

    isImporting = false;
    syncImportBtn();
    if (badge) badge.innerHTML = badgeIcon(failed > 0 ? 'warning' : 'success');
  }

  // ============================================================
  // BULK IMPORT
  // ============================================================

  // Hatalı satırı içeriğiyle göster ("× — #3" yerine "3. satırda geçersiz format: EURUSD,LONG,abc")
  function bulkLineError(idx, raw) {
    var line = String(raw || '').trim();
    if (line.length > 70) line = line.slice(0, 70) + '…';
    return '<div>' + logTag('error') + ' ' + escapeHtml(t('quickmodal.bulk_invalid_format', { line: idx + 1, error: line })) + '</div>';
  }

  function updateBulkCount() {
    var ta = el('quick-bulk-textarea');
    var out = el('quick-bulk-count');
    if (!ta || !out) return;
    var n = ta.value.split('\n').filter(function(l) { return l.trim(); }).length;
    out.textContent = n > 0 ? t('quickmodal.bulk_lines', { count: n }) : '';
  }

  // Toplu metin: tarih alanı boş satırlar bugünün tarihiyle eklenir (handleBulkImport). Yazarken metin kutusunun altında
  // soluk bir "bugün" etiketiyle hangi satırlar olduğu gösterilir; numaralar handleBulkImport'unkiyle aynı (boş satırlar sayılmaz)
  function bulkRowsWithoutDate(text) {
    const rows = [];
    String(text || '').split('\n').filter(function(l) { return l.trim(); }).forEach(function(line, i) {
      const parts = line.split(',').map(function(p) { return p.trim(); });
      if (parts.length >= 5 && parts[0] && !parts[5]) rows.push(i + 1);
    });
    return rows;
  }

  function renderBulkTodayHint() {
    const hint = el('quick-bulk-today');
    const textarea = el('quick-bulk-textarea');
    if (!hint) return;
    const rows = textarea ? bulkRowsWithoutDate(textarea.value) : [];
    if (!rows.length) { hint.style.display = 'none'; hint.innerHTML = ''; return; }
    hint.style.display = 'flex';
    hint.innerHTML = '<span style="padding:1px 7px;border-radius:10px;border:1px solid var(--border);background:var(--surface2);font-size:10px;letter-spacing:0.02em;">' +
      escapeHtml(t('quickmodal.bulk_today_tag')) + '</span><span>' +
      escapeHtml(t('quickmodal.bulk_today_hint', { count: rows.length, date: formatDateDisplay(todayIso()), rows: rows.map(function(n) { return '#' + n; }).join(', ') })) + '</span>';
  }

  async function handleBulkImport() {
    if (isSubmitting) return;

    const textarea = el('quick-bulk-textarea');
    if (!textarea) return;

    const text = textarea.value.trim();
    if (!text) {
      showToast(t('quickmodal.bulk_required'), 'error');
      return;
    }

    const lines = text.split('\n').filter(function(l) { return l.trim(); });
    if (lines.length === 0) {
      showToast(t('quickmodal.bulk_required'), 'error');
      return;
    }

    const user = await requireAuth();
    if (!user) {
      showToast(t('quickmodal.error_auth_required'), 'error');
      return;
    }

    if (!window.journal) return;
    await window.journal.ensureActiveJournal(user.id);

    const journalId = window.journal.getActiveJournalId();
    const progressEl = el('quick-bulk-progress');
    const statusEl = el('quick-bulk-status');
    const fillEl = el('quick-bulk-fill');
    const logEl = el('quick-bulk-log');
    const errors = [];
    const trades = [];
    const defaultDate = todayIso();

    isSubmitting = true;
    if (progressEl) progressEl.style.display = 'block';
    if (fillEl) fillEl.style.width = '0%';
    if (statusEl) statusEl.textContent = t('quickmodal.bulk_processing');
    if (logEl) { logEl.style.display = 'none'; logEl.innerHTML = ''; }

    for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
      const parts = lines[lineIdx].split(',').map(function(p) { return p.trim(); });
      if (parts.length < 5) {
        errors.push(bulkLineError(lineIdx, lines[lineIdx]));
        continue;
      }

      const symbol = parts[0].toUpperCase();
      const finalDir = _qaStrictDir(parts[1]);
      const lot = parseFloat(parts[2]);
      const entry = parseFloat(parts[3]);
      const exit = parseFloat(parts[4]); // yalnızca kapanmış işlemler: çıkış fiyatı zorunlu
      const date = parts[5] ? _qaDate(parts[5]) : defaultDate;
      const notes = parts[6] || 'Bulk import - ' + new Date().toLocaleString();

      if (!symbol || !finalDir || isNaN(lot) || lot <= 0 || isNaN(entry) || isNaN(exit)) {
        errors.push(bulkLineError(lineIdx, lines[lineIdx]));
        continue;
      }

      // Enstrüman ve çarpan sembolden türetilir (eskiden hepsi 'forex'/100000 yazılıyordu;
      // XAUUSD, BTCUSD gibi sembollerde PnL 10^2-10^5 kat şişiyordu). PnL de burada hesaplanıp saklanır.
      const instrument = guessInstrument(symbol);
      const mult = MULTIPLIER_MAP[instrument] || 1;
      const rawPnl = (finalDir === 'LONG' ? 1 : -1) * (exit - entry) * lot * mult;
      const grossPnl = parseFloat(toAccountCurrency(rawPnl, symbol, exit).toFixed(2));

      trades.push({
        user_id: user.id,
        journal_id: journalId,
        symbol: symbol,
        direction: finalDir,
        instrument: instrument,
        lot: lot,
        entry_price: entry,
        exit_price: exit,
        trade_date: date,
        notes: notes || null,
        multiplier: mult,
        gross_pnl: grossPnl,
        commission: 0,
        swap: 0,
        pnl: grossPnl
      });
    }

    if (errors.length > 0) {
      if (logEl) { logEl.style.display = 'block'; logEl.innerHTML = errors.join(''); }
      isSubmitting = false;
      if (progressEl) progressEl.style.display = 'none';
      return;
    }

    if (trades.length === 0) {
      isSubmitting = false;
      if (progressEl) progressEl.style.display = 'none';
      return;
    }

    let success = 0;
    let failed = 0;

    try {
      const chunks = chunkArray(trades, CHUNK_SIZE);
      const totalChunks = chunks.length;

      for (let c = 0; c < totalChunks; c++) {
        if (statusEl) {
          statusEl.textContent = t('quickmodal.bulk_progress', {
            current: success,
            total: trades.length,
            failed: failed
          });
        }
        if (fillEl) fillEl.style.width = (((c + 1) / totalChunks) * 100) + '%';

        const { error } = await sb.from('trades').insert(chunks[c]);
        if (error) {
          errors.push('<div>' + logTag('error') + ' — ' + escapeHtml(error.message) + '</div>');
          failed += chunks[c].length;
        } else {
          success += chunks[c].length;
        }
      }

      if (failed > 0) {
        if (logEl) { logEl.style.display = 'block'; logEl.innerHTML = errors.join(''); }
        if (fillEl) fillEl.style.background = 'var(--red)';
        if (statusEl) statusEl.textContent = t('quickmodal.bulk_error', { success: success, failed: failed });
        showToast(t('quickmodal.bulk_error', { success: success, failed: failed }), 'error');
      } else {
        if (statusEl) statusEl.textContent = t('quickmodal.bulk_complete', { success: success });
        if (fillEl) fillEl.style.background = 'var(--green)';
        showToast(t('quickmodal.bulk_complete', { success: success }), 'success');
        setTimeout(function() {
          closeModal();
          window.location.href = '/trades';
        }, 1500);
      }
    } catch(e) {
      wwLog.warn('Bulk import hatası:', e);
      if (logEl) { logEl.style.display = 'block'; logEl.innerHTML = '<div>' + logTag('error') + ' — ' + escapeHtml(e.message) + '</div>'; }
      showToast(t('quickmodal.error_general'), 'error');
    }

    isSubmitting = false;
    if (progressEl) setTimeout(function() { progressEl.style.display = 'none'; }, 3000);
  }

  function refreshPage() {
    if (typeof loadTrades === 'function') loadTrades();
    if (typeof refresh === 'function') refresh();
    else if (typeof applyFiltersAndSort === 'function') applyFiltersAndSort();
    else setTimeout(function() { window.location.reload(); }, 300);
  }

  // ============================================================
  // SAVE TRADE
  // ============================================================

  async function saveTrade() {
    if (isSubmitting) return;
    if (currentTab !== 'price') return;

    const error = el('quick-add-error');
    const errorText = el('quick-add-error-text');
    const loading = el('quick-add-loading');
    const saveBtn = el('quick-add-save');
    const cancelBtn = el('quick-add-cancel');

    function showError(msg) {
      if (errorText) errorText.textContent = msg;
      else if (error) error.textContent = msg;
      if (error) error.classList.add('active');
    }

    if (error) error.classList.remove('active');

    if (!checkGlobals()) {
      showError(t('quickmodal.error_connection'));
      return;
    }

    const user = await requireAuth();
    if (!user) {
      showError(t('quickmodal.error_auth_required'));
      return;
    }

    if (!window.journal) return;
    await window.journal.ensureActiveJournal(user.id);

    const symbol = el('price-symbol')?.value?.trim()?.toUpperCase() || '';
    const lot = parseFloat(el('price-lot')?.value);
    const entry = parseFloat(el('price-entry')?.value);
    const exit = parseFloat(el('price-exit')?.value) || null;
    const sl = parseFloat(el('price-sl')?.value) || null;
    const tp = parseFloat(el('price-tp')?.value) || null;
    const customMult = parseFloat(el('price-custom-multiplier')?.value);
    const strategyId = el('price-strategy')?.value || null;
    const notes = el('price-notes')?.value || null;
    const instrument = currentInstrument || 'forex';

    const dateInput = el('price-date');
    const date = (dateInput && dateInput.getAttribute('data-iso')) || todayIso();

    let mult = currentMultiplier;
    if (instrument === 'other' && !isNaN(customMult) && customMult > 0) {
      mult = customMult;
    }

    if (!symbol) { showError(t('quickmodal.error_symbol_required')); el('price-symbol')?.focus(); return; }
    if (isNaN(entry) || !entry || entry === 0) { showError(t('quickmodal.error_entry_invalid')); el('price-entry')?.focus(); return; }
    // 'Açık işlem' kavramı yok: çıkış fiyatı zorunlu
    if (!exit || isNaN(exit)) { showError(t('quickmodal.error_exit_invalid')); el('price-exit')?.focus(); return; }
    if (isNaN(lot) || !lot || lot === 0) { showError(t('quickmodal.error_lot_invalid')); el('price-lot')?.focus(); return; }
    if (instrument === 'other' && (isNaN(mult) || mult === 0)) { showError(t('quickmodal.error_multiplier_required')); el('price-custom-multiplier')?.focus(); return; }

    const direction = currentSide === 'BUY' ? 'LONG' : 'SHORT';

    // Komisyon ve Swap
    const commInput = el('price-commission');
    const swapInput = el('price-swap');
    let commission = parseFloat(commInput?.value);
    if (isNaN(commission)) {
      const defCommPerLot = parseFloat(localStorage.getItem('ww_commission_per_lot') || '0');
      commission = defCommPerLot > 0 ? parseFloat((lot * defCommPerLot).toFixed(2)) : 0;
    }
    const swap = parseFloat(swapInput?.value) || 0;

    let calculatedGross = null;
    let calculatedNet = null;
    let calculatedRr = null;

    if (exit && !isNaN(exit)) {
      const dirSign = direction === 'LONG' ? 1 : -1;
      let rawPnl = dirSign * (exit - entry) * lot * (mult || 100000);
      
      calculatedGross = parseFloat(toAccountCurrency(rawPnl, symbol, exit).toFixed(2));

      calculatedNet = parseFloat((calculatedGross - commission + swap).toFixed(2));
    }

    if (sl && tp && !isNaN(sl) && !isNaN(tp)) {
      const risk = Math.abs(entry - sl);
      const reward = Math.abs(tp - entry);
      if (risk > 0) calculatedRr = parseFloat((reward / risk).toFixed(2));
    }

    const tradeData = {
      journal_id: window.journal.getActiveJournalId(),
      user_id: user.id,
      symbol: symbol,
      direction: direction,
      instrument: instrument,
      lot: lot,
      entry_price: entry,
      exit_price: exit,
      stop_loss: sl,
      take_profit: tp,
      gross_pnl: calculatedGross,
      commission: commission || 0,
      swap: swap || 0,
      pnl: calculatedNet,
      rr_ratio: calculatedRr,
      trade_date: date,
      strategy_id: strategyId || null,
      notes: notes,
      multiplier: mult || 100000,
      is_quick_entry: false
    };

    isSubmitting = true;
    if (saveBtn) saveBtn.disabled = true;
    if (cancelBtn) cancelBtn.disabled = true;
    if (loading) loading.classList.add('active');
    if (error) error.classList.remove('active');

    try {
      const { error: insertError } = await sb.from('trades').insert([tradeData]);

      if (insertError) {
        wwLog.error('Insert hatası:', insertError);
        showError(t('quickmodal.error_save', { message: insertError.message }));
        return;
      }

      pushRecentSymbol(tradeData.symbol);
      rememberSymbolInstrument(tradeData.symbol, tradeData.instrument, tradeData.multiplier);
      try {
        window.dispatchEvent(new CustomEvent('trade-saved'));
      } catch (evErr) {}
      if (typeof window.refreshOnboardingTasks === 'function') {
        window.refreshOnboardingTasks();
      }

      if (typeof showToast === 'function') {
        showToast(t('quickmodal.success_saved'), 'success');
      }

      closeModal();
      refreshPage();
    } catch (e) {
      wwLog.error('Kaydetme hatası:', e);
      showError(t('quickmodal.error_general'));
    } finally {
      isSubmitting = false;
      if (saveBtn) saveBtn.disabled = false;
      if (cancelBtn) cancelBtn.disabled = false;
      if (loading) loading.classList.remove('active');
    }
  }

  // ============================================================
  // FAB
  // ============================================================

  function createFab() {
    if (document.getElementById('quick-add-fab')) return;
    try {
      const fab = document.createElement('button');
      fab.id = 'quick-add-fab';
      fab.className = 'quick-add-fab';
      if (typeof window.wwLabelQuickAddFab === 'function') window.wwLabelQuickAddFab(fab);   // quick-add-boot.js
      else fab.setAttribute('aria-label', 'Hızlı İşlem Ekle');
      fab.innerHTML = ICONS.plus;
      fab.addEventListener('click', openModal);
      document.body.appendChild(fab);
      wwLog.log('✅ FAB butonu oluşturuldu');
    } catch(e) {
      wwLog.error('FAB oluşturulamadı:', e);
    }
  }

  // ============================================================
  // EVENT LISTENER'LAR
  // ============================================================

  function attachModalEvents() {
    const closeBtn = document.getElementById('quick-add-close');
    const cancelBtn = document.getElementById('quick-add-cancel');
    const overlay = document.getElementById('quick-add-overlay');

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
    if (overlay) {
      overlay.addEventListener('click', function(e) {
        if (e.target === this) closeModal();
      });
    }

    qsa('.quick-tab').forEach(function(btn) {
      btn.addEventListener('click', function() { switchTab(this.dataset.tab); });
    });
    initTabReorder();

    const buyBtn = document.getElementById('price-side-buy');
    const sellBtn = document.getElementById('price-side-sell');
    if (buyBtn) buyBtn.addEventListener('click', function() { setSide('BUY'); });
    if (sellBtn) sellBtn.addEventListener('click', function() { setSide('SELL'); });

    qsa('.lot-preset').forEach(function(btn) {
      btn.addEventListener('click', function() { setLotPreset(this.dataset.lot); });
    });

    const lotInput = document.getElementById('price-lot');
    if (lotInput) {
      lotInput.addEventListener('input', function() {
        const val = parseFloat(this.value);
        if (!isNaN(val)) {
          qsa('.lot-preset').forEach(function(btn) {
            btn.classList.toggle('active', parseFloat(btn.dataset.lot) === val);
          });
        }
        updatePricePreview();
      });
    }

    qsa('.quick-add-instrument-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        selectInstrument(this.dataset.instrument, parseFloat(this.dataset.multiplier) || 1);
      });
    });

    const dateInput = document.getElementById('price-date');
    if (dateInput) {
      dateInput.addEventListener('click', function(e) {
        e.stopPropagation();
        if (datePickerState.isOpen && datePickerTargetInput === this) {
          closeDatePicker();
        } else {
          openDatePicker(this);
        }
      });
    }

    const dpPrev = document.getElementById('qa-dp-prev');
    const dpNext = document.getElementById('qa-dp-next');
    const dpGrid = document.getElementById('qa-dp-grid');
    const dpToday = document.getElementById('qa-dp-today');
    const dpClear = document.getElementById('qa-dp-clear');
    const dpOverlay = document.getElementById('qa-date-picker-overlay');

    if (dpPrev) dpPrev.addEventListener('click', function(e) { e.stopPropagation(); prevMonth(); });
    if (dpNext) dpNext.addEventListener('click', function(e) { e.stopPropagation(); nextMonth(); });

    if (dpGrid) {
      dpGrid.addEventListener('click', function(e) {
        e.stopPropagation();
        const btn = e.target.closest('.qa-dp-day');
        if (btn) {
          const iso = btn.getAttribute('data-date');
          if (iso) selectDate(iso);
        }
      });
    }

    if (dpToday) {
      dpToday.addEventListener('click', function(e) {
        e.stopPropagation();
        selectDate(todayIso());
      });
    }

    if (dpClear) {
      dpClear.addEventListener('click', function(e) {
        e.stopPropagation();
        if (datePickerTargetInput) {
          datePickerTargetInput.value = '';
          datePickerTargetInput.setAttribute('data-iso', '');
        }
        closeDatePicker();
      });
    }

    if (dpOverlay) {
      dpOverlay.addEventListener('click', function(e) {
        e.stopPropagation();
        closeDatePicker();
      });
    }

    const modal = document.querySelector('.quick-add-modal');
    if (modal) {
      modal.addEventListener('click', function(e) {
        if (!datePickerState.isOpen) return;
        const picker = document.getElementById('qa-date-picker');
        const input = document.getElementById('price-date');
        if (picker && e.target.closest('.qa-date-picker')) return;
        if (e.target.closest('.qa-date-input-wrap')) return;
        closeDatePicker();
      });
    }

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') {
        if (tabOrderPopOpen()) {
          e.stopPropagation();
          closeTabOrderPop(true);
          return;
        }
        if (datePickerState.isOpen) {
          e.stopPropagation();
          closeDatePicker();
          return;
        }
        const ov = document.getElementById('quick-add-overlay');
        if (ov && ov.classList.contains('active')) {
          closeModal();
        }
      }
    });

    const body = document.querySelector('.quick-add-body');
    if (body) {
      const previewIds = ['price-entry', 'price-exit', 'price-sl', 'price-tp', 'price-lot', 'price-custom-multiplier', 'price-commission', 'price-swap', 'price-symbol'];
      body.addEventListener('input', function(e) {
        const id = e.target.id;
        if (id === 'price-commission') {
          e.target.dataset.userEdited = e.target.value.trim() !== '' ? 'true' : 'false';
        }
        if (id === 'price-lot') {
          syncCommissionWithLot(false);
        }
        if (previewIds.indexOf(id) !== -1) updatePricePreview();
        if (id === 'price-symbol') e.target.value = e.target.value.toUpperCase();
      });
      body.addEventListener('change', function(e) {
        if (e.target.id === 'price-commission') {
          e.target.dataset.userEdited = e.target.value.trim() !== '' ? 'true' : 'false';
        }
        if (e.target.id === 'price-lot') {
          syncCommissionWithLot(false);
        }
        if (previewIds.indexOf(e.target.id) !== -1) updatePricePreview();
      });
    }

    initCommissionPopover();
    initSymbolPicker();
    initAiTab();

    const saveBtn = document.getElementById('quick-add-save');
    if (saveBtn) saveBtn.addEventListener('click', saveTrade);

    const importBtn = document.getElementById('quick-import-btn');
    if (importBtn) importBtn.addEventListener('click', executeCsvImport);

    const bulkBtn = document.getElementById('quick-bulk-btn');
    if (bulkBtn) bulkBtn.addEventListener('click', handleBulkImport);
    const bulkTextarea = document.getElementById('quick-bulk-textarea');
    if (bulkTextarea) bulkTextarea.addEventListener('input', renderBulkTodayHint);

    const csvSelectBtn = document.getElementById('quick-csv-select');
    const csvFileInput = document.getElementById('quick-csv-file');
    if (csvSelectBtn && csvFileInput) {
      csvSelectBtn.addEventListener('click', function(e) { e.stopPropagation(); csvFileInput.click(); });
      // Bırakma alanının tamamı tıklanabilir (klavyede Enter/Boşluk)
      const dz = document.getElementById('quick-import-dropzone');
      if (dz) {
        dz.addEventListener('click', function() { csvFileInput.click(); });
        dz.addEventListener('keydown', function(e) {
          if (e.target === dz && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); csvFileInput.click(); }
        });
      }
      csvFileInput.addEventListener('change', function() {
        if (!this.files || !this.files.length) return;
        const list = Array.prototype.slice.call(this.files);
        this.value = ''; // aynı dosya tekrar seçilebilsin
        handleCsvFiles(list);
      });
    }

    const bulkTa = document.getElementById('quick-bulk-textarea');
    if (bulkTa) bulkTa.addEventListener('input', updateBulkCount);
    const bulkExample = document.getElementById('quick-bulk-example');
    if (bulkExample && bulkTa) {
      bulkExample.addEventListener('click', function() {
        const sample = t('quickmodal.bulk_placeholder');
        bulkTa.value = bulkTa.value.trim() ? bulkTa.value.replace(/\s*$/, '\n') + sample : sample;
        updateBulkCount();
        renderBulkTodayHint();
        bulkTa.focus();
      });
    }

    const createStrategyBtn = document.getElementById('price-create-strategy');
    if (createStrategyBtn) {
      createStrategyBtn.addEventListener('click', function(e) {
        e.preventDefault();
        window.location.href = '/strategies';
      });
    }

    if (typeof quickI18n !== 'undefined' && typeof quickI18n.onChange === 'function') {
      quickI18n.onChange(function() {
        const di = document.getElementById('price-date');
        if (di) {
          const iso = di.getAttribute('data-iso');
          if (iso) di.value = formatDateDisplay(iso);
        }
        if (datePickerState.isOpen) renderDatePicker();
        renderBulkTodayHint();
        renderCommChips();
      });
    }

    if (typeof applyDecimalFix === 'function') {
      try {
        applyDecimalFix(['price-lot', 'price-entry', 'price-exit', 'price-sl', 'price-tp', 'price-custom-multiplier']);
      } catch(e) {}
    }

    attachDragDrop();
  }

  // ============================================================
  // DRAG & DROP
  // ============================================================

  function attachDragDrop() {
    const dropzone = document.getElementById('quick-import-dropzone');
    const overlayRoot = document.getElementById('quick-add-overlay');

    let dragDepth = 0;

    function isFileDrag(e) {
      if (!e.dataTransfer || !e.dataTransfer.types) return false;
      return Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') !== -1;
    }

    function preventFileOpen(e) {
      if (isFileDrag(e)) {
        e.preventDefault();
        e.stopPropagation();
      }
    }

    ['dragover', 'drop'].forEach(function(evName) {
      document.addEventListener(evName, preventFileOpen, false);
    });

    if (dropzone) {
      dropzone.addEventListener('dragenter', function(e) {
        if (!isFileDrag(e)) return;
        dragDepth++;
        dropzone.classList.add('qa-dragover');
      });

      dropzone.addEventListener('dragover', function(e) {
        if (!isFileDrag(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      });

      dropzone.addEventListener('dragleave', function(e) {
        if (!isFileDrag(e)) return;
        dragDepth--;
        if (dragDepth <= 0) {
          dragDepth = 0;
          dropzone.classList.remove('qa-dragover');
        }
      });

      dropzone.addEventListener('drop', function(e) {
        if (!isFileDrag(e)) return;
        e.preventDefault();
        e.stopPropagation();
        dragDepth = 0;
        dropzone.classList.remove('qa-dragover');

        const files = e.dataTransfer && e.dataTransfer.files;
        if (!files || files.length === 0) return;

        const list = Array.prototype.filter.call(files, function(f) {
          return /\.(csv|xlsx|xls|htm|html|txt)$/.test(f.name.toLowerCase());
        });
        if (!list.length) {
          if (typeof showToast === 'function') showToast(t('quickmodal.csv_unsupported_type'), 'error');
          return;
        }

        handleCsvFiles(list);
      });
    }

    if (overlayRoot) {
      overlayRoot.addEventListener('transitionend', function() {
        if (!overlayRoot.classList.contains('active') && dropzone) {
          dropzone.classList.remove('qa-dragover');
          dragDepth = 0;
        }
      });
    }
  }

  // ============================================================
  // AI İLE EKLE — ekran görüntüsü ve/veya yazıdan işlem okuma
  // ============================================================
  // Sunucu: supabase/functions/ai-trade-parse (AI koçun günlük hakkını paylaşır, görseli saklamaz, hiçbir şey kaydetmez).
  // Tek işlem → "Fiyattan Hesapla" formu doldurulur, kullanıcı kontrol edip kaydeder.
  // Birden fazla → CSV önizlemesi (mükerrer kontrolü, kayıt ve yönlendirme executeCsvImport'ta).

  const AI_FALLBACK_URL = 'https://odasapyhtdopbnlfhwde.supabase.co';
  const AI_MAX_SIDE = 2000;   // tablo ekran görüntülerinde küçük rakamlar okunabilsin
  const AI_JPEG_Q = 0.88;
  const AI_MAX_IMAGES = 4;    // trade-extract.ts MAX_IMAGES
  let aiImages = [];          // [{ mimeType, data (base64), url (önizleme), name }]
  let aiBusy = false;
  let aiUsage = null;         // { used, limit, premium }

  function aiEndpoint() { const c = window.WW_CONFIG || {}; return window.SUPABASE_URL || c.SUPABASE_URL || AI_FALLBACK_URL; }
  function aiAnonKey() { const c = window.WW_CONFIG || {}; return window.SUPABASE_ANON_KEY || c.SUPABASE_ANON_KEY || ''; }
  function aiLang() {
    const l = (typeof quickI18n !== 'undefined' && quickI18n.currentLang) || localStorage.getItem('ww_language') || 'tr';
    return ['tr', 'en', 'de'].indexOf(l) >= 0 ? l : 'en';
  }
  function aiTz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; } }

  // Görsel dosyası → en uzun kenarı AI_MAX_SIDE olan JPEG (base64). Dosya hiçbir yere kaydedilmez.
  function prepareAiImage(file) {
    return new Promise(function(resolve, reject) {
      if (!file || !/^image\/(png|jpeg|webp)$/.test(file.type)) return reject(new Error('type'));
      if (file.size > 25 * 1024 * 1024) return reject(new Error('size'));
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = function() {
        const k = Math.min(1, AI_MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * k));
        c.height = Math.max(1, Math.round(img.naturalHeight * k));
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        const dataUrl = c.toDataURL('image/jpeg', AI_JPEG_Q);
        resolve({ mimeType: 'image/jpeg', data: dataUrl.slice(dataUrl.indexOf(',') + 1), url: url, name: file.name || '' });
      };
      img.onerror = function() { URL.revokeObjectURL(url); reject(new Error('decode')); };
      img.src = url;
    });
  }

  function setAiMsg(html, kind) {
    const m = el('qa-ai-msg');
    if (!m) return;
    if (!html) { m.hidden = true; m.innerHTML = ''; return; }
    m.hidden = false;
    m.className = 'qa-ai-msg' + (kind ? ' is-' + kind : '');
    m.innerHTML = html;
  }

  function syncAiBtn() {
    const btn = el('quick-ai-btn');
    if (!btn) return;
    const text = (el('qa-ai-text')?.value || '').trim();
    btn.disabled = aiBusy || (!aiImages.length && !text);
    btn.classList.toggle('is-busy', aiBusy);
    const label = btn.querySelector('span');
    if (label) label.textContent = aiBusy ? t('quickmodal.ai_reading') : t('quickmodal.ai_read');
  }

  let aiUsageAsked = false;
  function showAiUsage() {
    const u = el('qa-ai-usage');
    if (!u) return;
    u.textContent = aiUsage && aiUsage.limit ? t('quickmodal.ai_usage', { used: aiUsage.used, limit: aiUsage.limit }) : '';
    // ilk açılışta AI koçla ortak günlük hak (get_ai_usage, migration 202611120002)
    if (!aiUsage && !aiUsageAsked && window.sb && typeof window.sb.rpc === 'function') {
      aiUsageAsked = true;
      window.sb.rpc('get_ai_usage').then(function(r) {
        if (r && r.data && r.data.limit) { aiUsage = r.data; showAiUsage(); }
      }, function() {});
    }
  }

  function renderAiThumbs() {
    const box = el('qa-ai-thumbs');
    el('qa-ai-drop')?.classList.toggle('has-image', aiImages.length > 0);
    if (!box) return;
    box.hidden = !aiImages.length;
    box.innerHTML = aiImages.map(function(img, i) {
      const rm = escapeHtml(t('quickmodal.ai_remove_image'));
      return '<div class="qa-ai-thumb"><img src="' + escapeHtml(img.url) + '" alt="">' +
        '<span class="qa-ai-thumb-name">' + escapeHtml(img.name || t('quickmodal.ai_pasted_image')) + '</span>' +
        '<button type="button" class="qa-ai-thumb-x" data-i="' + i + '" title="' + rm + '" aria-label="' + rm + '">' + ICONS.close + '</button></div>';
    }).join('');
  }

  // Yeni görseller var olanlara eklenir (en çok AI_MAX_IMAGES; hepsi tek istekte okunur)
  async function addAiImages(files) {
    const list = Array.prototype.slice.call(files || []);
    let bad = false, full = false;
    for (const f of list) {
      if (aiImages.length >= AI_MAX_IMAGES) { full = true; break; }
      try { aiImages.push(await prepareAiImage(f)); } catch (e) { bad = true; }
    }
    renderAiThumbs();
    setAiMsg(bad ? escapeHtml(t('quickmodal.ai_bad_image')) : full ? escapeHtml(t('quickmodal.ai_max_images', { count: AI_MAX_IMAGES })) : '', bad ? 'error' : undefined);
    syncAiBtn();
  }

  function removeAiImage(i) {
    const gone = aiImages.splice(i, 1)[0];
    if (gone && gone.url) URL.revokeObjectURL(gone.url);
    renderAiThumbs();
    syncAiBtn();
  }

  function clearAiImages() {
    aiImages.forEach(function(img) { if (img.url) URL.revokeObjectURL(img.url); });
    aiImages = [];
    const fi = el('qa-ai-file');
    if (fi) fi.value = '';
    el('qa-ai-drop')?.classList.remove('qa-dragover');
    renderAiThumbs();
    syncAiBtn();
  }

  function resetAi() {
    clearAiImages();
    const ta = el('qa-ai-text');
    if (ta) ta.value = '';
    aiBusy = false;
    setAiMsg('');
    syncAiBtn();
  }

  // "YYYY-MM-DD HH:mm" (kaynağın gösterdiği duvar saati) → içe aktarma saat dilimi ayarıyla ISO; sadece tarih aynen kalır
  function aiTradeDate(tr) {
    const s = tr.close_time || tr.open_time;
    if (!s) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    if (typeof BrokerDictionary !== 'undefined' && BrokerDictionary.parseDate) {
      const d = BrokerDictionary.parseDate(s);
      if (d && !isNaN(d.getTime())) return d.toISOString();
    }
    return s.slice(0, 10);
  }

  // AI'ın okuduğu işlemin enstrümanı ve çarpanı. Boyut birimi sembol tahmininden fazlasını söyler: 6 harfli bir hisse
  // kodu (MARUTI, 50 adet) forex değildir; vadeli kontratın (MNQZ5, ESH6, "ES" + kontrat) puan değeri parser-v2
  // tablosundadır. sure: çarpan kesin, yani fiyat farkı × lot × çarpan ekrandaki K/Z ile aynı para birimindedir.
  const AI_FIAT = 'EUR|USD|GBP|JPY|CHF|CAD|AUD|NZD|TRY|ZAR|MXN|SEK|NOK|PLN|SGD|HKD|CNH|CZK|HUF|DKK|THB|ILS|RUB|CNY';
  const AI_FIAT_PAIR = new RegExp('^(' + AI_FIAT + ')(' + AI_FIAT + ')$');
  function aiFutures(sym) {
    const fx = window.ParserV2 && window.ParserV2._internal;
    if (!fx || !fx.FUTURES_POINT_VALUES) return null;
    const s = sym.replace(/^[@\/]/, '');
    // MNQZ5 · MNQZ2025 · MNQDEC25 · NQ1 (TradingView NQ1!)
    const roots = [fx.futuresRoot(s), s.replace(/[FGHJKMNQUVXZ]20\d{2}$/, ''), s.replace(/(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\d{2,4}$/, ''), s.replace(/[12]$/, '')];
    for (let i = 0; i < roots.length; i++) {
      if (roots[i] !== s && fx.FUTURES_POINT_VALUES[roots[i]]) return { value: fx.FUTURES_POINT_VALUES[roots[i]], dated: true };
    }
    return fx.FUTURES_POINT_VALUES[s] ? { value: fx.FUTURES_POINT_VALUES[s], dated: false } : null;
  }
  function aiSpec(tr) {
    if (tr.kind === 'binary') return { instrument: 'other', multiplier: 1, sure: false };
    const sym = String(tr.symbol || '').toUpperCase();
    const letters = sym.replace(/[^A-Z]/g, '');
    const guess = guessInstrument(sym);
    const fut = aiFutures(sym);
    const contracts = tr.unit === 'contracts' && guess !== 'crypto';   // kripto borsalarının "Cont" boyutu vadeli kontrat değil
    if (fut && (fut.dated || contracts)) return { instrument: 'other', multiplier: fut.value, sure: true };
    if (contracts) return { instrument: 'other', multiplier: null, sure: false };          // opsiyon, tablodaki olmayan kontrat
    if (guess === 'forex') {
      const pair = AI_FIAT_PAIR.test(letters.slice(0, 6));
      if (!pair && tr.unit === 'units') return { instrument: 'other', multiplier: null, sure: true };   // hisse adedi
      return { instrument: 'forex', multiplier: MULTIPLIER_MAP.forex, sure: pair && letters.slice(3, 6) === accountCurrencyCode() };
    }
    if (guess === 'gold') return { instrument: 'gold', multiplier: MULTIPLIER_MAP.gold, sure: /^XAUUSD/.test(letters) && accountCurrencyCode() === 'USD' };
    if (guess === 'crypto') return { instrument: 'crypto', multiplier: 1, sure: /(USDT|USDC|USD)$/.test(letters) && tr.unit !== 'contracts' };
    if (guess === 'other') return { instrument: 'other', multiplier: null, sure: tr.unit === 'units' };  // hisse: adet × fiyat farkı
    return { instrument: guess, multiplier: MULTIPLIER_MAP[guess] || null, sure: false };                // endeks CFD'si: broker'a göre değişir
  }

  // Okunan K/Z fiyatlardan hesaplananla tutuyor mu? Yalnızca çarpanı kesin enstrümanlarda bakılır (aiSpec).
  function aiPnlMismatch(tr) {
    if (tr.pnl == null || tr.exit == null || tr.entry == null || tr.lot == null) return null;
    const spec = aiSpec(tr);
    if (!spec.sure) return null;
    const mult = spec.multiplier || 1;
    const calc = (tr.direction === 'LONG' ? tr.exit - tr.entry : tr.entry - tr.exit) * tr.lot * mult;
    const gross = Math.abs(tr.pnl);
    // komisyon/swap farkına pay bırakılır: %20 ya da 2 birim
    if (Math.abs(calc - tr.pnl) <= Math.max(2, gross * 0.2)) return null;
    return calc;
  }

  function markAiFilled(ids, cls) {
    cls = cls || 'qa-ai-filled';
    ids.forEach(function(id) {
      const e = el(id);
      if (!e) return;
      e.classList.add(cls);
      e.addEventListener('input', function off() { e.classList.remove(cls); e.removeEventListener('input', off); });
    });
  }

  function checkTrade(tr) {
    return window.WwTradeText.check(tr, { instrument: aiSpec(tr).instrument, today: todayIso() });
  }
  // Kapanmış işlemin ekranda olmayan tek fiyatı (giriş ya da çıkış) K/Z'den hesaplanabiliyorsa raw'a yazar ve alanın adını
  // döndürür: kullanıcıya "K/Z'den hesaplandı" diye gösterilir, değiştirebilir. Çarpanı kesin olmayan enstrümanda dokunmaz.
  function fillDerivedPrice(raw) {
    const ck = checkTrade(raw);
    if (ck.open || ck.missing.length !== 1) return null;
    const spec = aiSpec(raw);
    if (!spec.sure) return null;
    const d = window.WwTradeText.derivePrice(ck.trade, spec.multiplier || 1);
    if (!d || d.field !== ck.missing[0]) return null;
    raw[d.field] = d.value;
    return d.field;
  }
  const AI_FIELD_LABELS = { symbol: 'quickmodal.symbol', direction: 'quickmodal.side', lot: 'quickmodal.lot', entry: 'quickmodal.entry_price',
    exit: 'quickmodal.exit_price', sl: 'quickmodal.stop_loss', tp: 'quickmodal.take_profit', pnl: 'quickmodal.map_pnl',
    commission: 'quickmodal.commission', swap: 'quickmodal.swap', open_time: 'quickmodal.date', close_time: 'quickmodal.date' };
  function aiFieldNames(fields) {
    const names = fields.map(function(f) { return colLabel(AI_FIELD_LABELS[f], f); });
    return names.filter(function(n, i) { return names.indexOf(n) === i; }).join(', ');
  }

  // Tek işlem: formu doldur, kullanıcı kontrol edip kaydetsin
  function fillPriceFormFromAi(source, note, local) {
    const raw = Object.assign({}, source);
    const calc = fillDerivedPrice(raw);
    const checked = checkTrade(raw);
    const tr = checked.trade;
    ['price-entry', 'price-exit', 'price-sl', 'price-tp', 'price-custom-multiplier', 'price-notes'].forEach(function(id) {
      const e = el(id); if (e) e.value = '';
    });
    const qa = document.querySelectorAll('.qa-ai-filled, .qa-ai-doubt');
    qa.forEach(function(e) { e.classList.remove('qa-ai-filled', 'qa-ai-doubt'); });

    const filled = [];
    if (tr.symbol) filled.push('price-symbol');
    const sym = el('price-symbol');
    if (sym) sym.value = tr.symbol || '';
    setSide(tr.direction === 'SHORT' ? 'SELL' : 'BUY');
    instrumentTouched = false;
    // önce sembolün bilinen/kaydedilmiş enstrümanı; tanınmayan sembol "Diğer" olur ve çarpanı kullanıcı girer
    if (tr.symbol) applyInstrumentFor(tr.symbol, true);
    const spec = aiSpec(raw);
    const guessed = spec.instrument;
    if (tr.symbol && (guessed === 'other' || !MULTIPLIER_MAP[guessed]) && currentInstrument !== 'other') selectInstrument('other', 1);
    const multEl = el('price-custom-multiplier');
    // vadeli kontratın puan değeri (MNQ 2, ES 50…) ya da hisse (1): kullanıcı daha önce bu sembole çarpan kaydetmediyse yazılır
    if (multEl && currentInstrument === 'other' && guessed === 'other' && !(parseFloat(multEl.value) > 0) && (spec.multiplier || spec.sure)) {
      multEl.value = String(spec.multiplier || 1);
    }
    const needsMult = currentInstrument === 'other' && !(multEl && parseFloat(multEl.value) > 0);

    const setNum = function(id, v) { const e = el(id); if (e && v != null) { e.value = String(v); filled.push(id); } };
    setNum('price-entry', tr.entry);
    setNum('price-exit', tr.exit);
    setNum('price-sl', tr.sl);
    setNum('price-tp', tr.tp);
    if (tr.lot != null) {
      const lotEl = el('price-lot');
      if (lotEl) { lotEl.value = String(tr.lot); filled.push('price-lot'); }
      qsa('.lot-preset').forEach(function(b) { b.classList.toggle('active', parseFloat(b.dataset.lot) === tr.lot); });
    }
    const comm = el('price-commission');
    if (comm && tr.commission != null) {
      comm.value = String(Math.abs(tr.commission));
      comm.dataset.userEdited = 'true';
      filled.push('price-commission');
    } else {
      syncCommissionWithLot(true);
    }
    if (tr.swap != null) setNum('price-swap', tr.swap);
    const iso = (tr.close_time || tr.open_time || '').slice(0, 10);
    const dateEl = el('price-date');
    if (dateEl && /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
      dateEl.setAttribute('data-iso', iso);
      dateEl.value = formatDateDisplay(iso);
      filled.push('price-date');
    }
    const notes = el('price-notes');
    if (notes && tr.notes) { notes.value = tr.notes; filled.push('price-notes'); }

    switchTab('price');
    updatePricePreview();
    markAiFilled(filled);
    const DOUBT_IDS = { symbol: 'price-symbol', lot: 'price-lot', entry: 'price-entry', exit: 'price-exit', sl: 'price-sl', tp: 'price-tp',
      commission: 'price-commission', swap: 'price-swap', close_time: 'price-date' };
    markAiFilled(checked.flags.concat(calc ? [calc] : []).map(function(f) { return DOUBT_IDS[f]; }).filter(Boolean), 'qa-ai-doubt');

    const hints = [t(local ? 'quickmodal.text_filled' : 'quickmodal.ai_filled')];
    if (tr.exit == null) hints.push(t('quickmodal.ai_no_exit'));
    if (tr.lot == null) hints.push(t('quickmodal.ai_no_lot_single'));
    if (calc) hints.push(t('quickmodal.ai_price_calc', { fields: aiFieldNames([calc]) }));
    const lost = checked.missing.filter(function(f) { return f !== 'exit' && f !== 'lot'; });
    if (lost.length) hints.push(t('quickmodal.ai_missing', { fields: aiFieldNames(lost) }));
    if (checked.size && tr.lot != null) hints.push(t('quickmodal.ai_size_converted'));
    const doubt = checked.flags.filter(function(f) { return f !== 'open_time' && !(f === 'lot' && checked.size); });
    if (doubt.length) hints.push(t('quickmodal.ai_uncertain', { fields: aiFieldNames(doubt) }));
    if (needsMult) hints.push(t('quickmodal.ai_check_multiplier'));
    const mm = aiPnlMismatch(tr);
    if (mm != null) hints.push(t('quickmodal.ai_pnl_mismatch', { n: 1, symbol: tr.symbol, pnl: tr.pnl.toFixed(2), calc: mm.toFixed(2) }));
    if (note) hints.push(note);
    showToast(hints.join(' '), hints.length > 1 ? 'info' : 'success');
    const focusId = !tr.symbol ? 'price-symbol' : tr.entry == null ? 'price-entry' : tr.exit == null ? 'price-exit' : (needsMult ? 'price-custom-multiplier' : null);
    if (focusId) setTimeout(function() { el(focusId)?.focus(); }, 50);
  }

  // Birden fazla işlem: CSV önizlemesine koy, "İçe Aktar" mevcut akışla kaydeder. Ekranda bir alanı görünmeyen işlemler
  // önizlemenin üstünde durur (qa-fix-container); kullanıcı eksiği yazınca listeye katılır, yazmazsa içe aktarılmaz.
  // Açık pozisyon da orada bekler: günlük kapanmış işlem tutar, çıkış fiyatı yazılınca kapanmış sayılır.
  let aiBatch = null;        // { items: [{ n, raw, wasOpen, symAll, calc, typed }], source, note }   calc: K/Z'den hesaplanan alan

  function batchNeeds(it) {
    const ck = checkTrade(it.raw);
    if (ck.open && it.raw.kind === 'binary') return ck.missing.filter(function(f) { return f !== 'entry'; }).concat(['pnl']);   // sonucu yazılınca biter
    return ck.open ? ck.missing.concat(['exit']) : ck.missing;
  }

  // Fiyatsız işlemde mükerrer kontrolü fiyata bakamaz: dakika ve sonuç ayırır (aynı gün aynı tutarla çok işlem olur)
  function noPriceKey(x) {
    return String(x.trade_date || '').replace(' ', 'T').substring(0, 16) + '|' + Number(x.pnl).toFixed(2);
  }

  // Fiyatı ekranda olmayan ama sonucu görünen kapanmış işlem: kullanıcı isterse yalnızca K/Z'siyle kaydedilir
  function canSkipPrices(it) {
    const r = it.raw;
    return r.status === 'closed' && r.kind !== 'binary' && !it.wasOpen && r.pnl != null && !it.calc && (r.entry == null || r.exit == null);
  }

  function hideTradeFixer() {
    aiBatch = null;
    const c = el('qa-fix-container');
    if (c) { c.style.display = 'none'; c.innerHTML = ''; }
  }

  function previewManyFromAi(trades, note, local) {
    const items = trades.map(function(tr, i) {
      const raw = Object.assign({}, tr);
      const calc = fillDerivedPrice(raw);
      return { n: i + 1, raw: raw, wasOpen: checkTrade(raw).open, symAll: false, calc: calc, typed: {} };
    });
    csvFile = null;
    csvCash = null;
    switchTab('csv');
    hideMappingEditor();
    aiBatch = { items: items, source: local ? 'TXT' : 'AI', note: note || null };
    const statusEl = el('quick-csv-status');
    const filenameEl = el('quick-csv-filename');
    const badgeEl = el('quick-csv-badge');
    if (statusEl) statusEl.style.display = 'flex';
    if (filenameEl) filenameEl.textContent = t(local ? 'quickmodal.text_found_many' : 'quickmodal.ai_found_many', { count: items.length });
    if (badgeEl) badgeEl.innerHTML = badgeIcon('success');
    renderCSVLog([]);
    renderTradeFixer();
    refreshAiBatch();
  }

  function renderTradeFixer() {
    const c = el('qa-fix-container');
    if (!c || !aiBatch) return;
    const items = aiBatch.items.filter(function(it) { return batchNeeds(it).length || it.calc; });
    const priceless = aiBatch.items.filter(canSkipPrices).length;
    c.style.display = items.length || priceless ? 'block' : 'none';
    if (!items.length && !priceless) { c.innerHTML = ''; return; }
    let html = '<div class="qa-map qa-fix"><div class="qa-map-head"><div><div class="qa-map-title">' + escapeHtml(t('quickmodal.fix_title')) + '</div>' +
      '<p>' + escapeHtml(t('quickmodal.fix_desc')) + '</p></div></div>';
    // Sembolü hiç yazmayan ekran (strateji test listesi, grafikteki pozisyon): bir kez yaz, hepsine uygulansın
    const noSymbol = items.filter(function(it) { return !it.raw.symbol; }).length;
    if (noSymbol > 1) {
      html += '<div class="qa-fix-row qa-fix-all"><div class="qa-map-grid"><label class="qa-map-field"><span>' +
        escapeHtml(t('quickmodal.fix_all_symbol', { count: noSymbol })) + '</span><input type="text" data-all="symbol" autocomplete="off"></label></div></div>';
    }
    if (priceless) {
      html += '<div class="qa-fix-row qa-fix-all"><label class="qa-fix-check"><input type="checkbox" data-all="noprice"' + (aiBatch.noPrice ? ' checked' : '') + '><span>' +
        escapeHtml(t('quickmodal.fix_no_price', { count: priceless })) + '</span></label></div>';
    }
    items.forEach(function(it) {
      const ck = checkTrade(it.raw);
      const tr = ck.trade;
      const facts = [tr.symbol, tr.direction, tr.lot, it.calc === 'entry' ? null : tr.entry, it.calc === 'exit' ? null : tr.exit].filter(function(v) { return v != null; });
      if (tr.pnl != null) facts.push('P&L ' + tr.pnl);
      if (ck.open) facts.push(t('quickmodal.fix_open'));
      html += '<div class="qa-fix-row' + (batchNeeds(it).length ? '' : ' is-done') + '" data-n="' + it.n + '"><div class="qa-fix-facts">#' + it.n + ' ' + escapeHtml(facts.join(' · ')) + '</div><div class="qa-map-grid">';
      // K/Z'den hesaplanan fiyat da burada durur (dolu gelir): kullanıcı görsün, isterse düzeltsin
      batchNeeds(it).concat(it.calc ? [it.calc] : []).forEach(function(f) {
        const calc = it.calc === f;
        html += '<label class="qa-map-field is-req' + (calc ? ' is-calc' : '') + '"><span>' + escapeHtml(aiFieldNames([f])) +
          '<em class="qa-fix-calc">' + escapeHtml(t('quickmodal.fix_calc')) + '</em></span>';
        html += f === 'direction'
          ? '<select data-f="direction"><option value="">—</option><option value="LONG">LONG</option><option value="SHORT">SHORT</option></select>'
          : '<input type="text" data-f="' + f + '" autocomplete="off"' + (f === 'symbol' || f === 'pnl' ? '' : ' inputmode="decimal"') + (calc ? ' value="' + escapeHtml(String(it.raw[f])) + '"' : '') +
            (f === 'exit' && ck.open && it.raw.mark != null ? ' placeholder="' + escapeHtml(String(it.raw.mark)) + '"' : '') + '>';
        html += '</label>';
      });
      html += '</div></div>';
    });
    c.innerHTML = html + '</div>';
    c.oninput = function(e) {
      const data = e.target.dataset || {};
      if (data.all === 'noprice' && aiBatch) {
        aiBatch.noPrice = e.target.checked;
        aiBatch.items.forEach(function(x) { x.raw.result_only = aiBatch.noPrice && canSkipPrices(x); });
        renderTradeFixer();
        c.querySelector('[data-all="noprice"]')?.focus();
        refreshAiBatch();
        return;
      }
      if (data.all === 'symbol' && aiBatch) {
        const sym = e.target.value.trim().toUpperCase() || null;
        aiBatch.items.forEach(function(x) {
          if (x.raw.symbol && !x.symAll) return;
          x.raw.symbol = sym; x.symAll = true;
          const row = c.querySelector('.qa-fix-row[data-n="' + x.n + '"]');
          const own = row && row.querySelector('[data-f="symbol"]');
          if (own) own.value = sym || '';
          if (row) { deriveInFixer(x, row); row.classList.toggle('is-done', !batchNeeds(x).length); }
        });
        refreshAiBatch();
        return;
      }
      const f = data.f;
      const row = e.target.closest('.qa-fix-row');
      const it = f && row && aiBatch ? aiBatch.items.find(function(x) { return x.n === Number(row.dataset.n); }) : null;
      if (!it) return;
      const v = e.target.value.trim();
      it.typed[f] = true;
      if (it.calc === f) { it.calc = null; e.target.closest('.qa-map-field').classList.remove('is-calc'); }   // artık kullanıcının değeri
      if (f === 'symbol') { it.raw.symbol = v.toUpperCase() || null; it.symAll = false; }
      else if (f === 'direction') it.raw.direction = v || null;
      else if (f === 'pnl') {                                      // işaretli: "-25" kayıp
        it.raw.pnl = /^[+-]?\d+([.,]\d+)?$/.test(v) ? Number(v.replace(',', '.')) : null;
        if (it.wasOpen) it.raw.status = it.raw.pnl != null ? 'closed' : 'open';
      }
      else {
        const num = /^\d+([.,]\d+)?$/.test(v) ? Number(v.replace(',', '.')) : 0;
        it.raw[f] = num > 0 ? num : null;
        if (f === 'lot') it.raw.unit = null;                     // kullanıcı lotu kendisi yazdı: çevirme
        if (f === 'exit' && it.wasOpen) closeOpenPosition(it);
      }
      deriveInFixer(it, row);
      row.classList.toggle('is-done', !batchNeeds(it).length);
      refreshAiBatch();
    };
  }

  // Çıkışı yazılan açık pozisyon kapanmıştır. Ekrandaki K/Z o anki (gerçekleşmemiş) kâr/zarardı: kapanış fiyatıyla aynı
  // değildir, saklanmaz. Çarpanı kesin enstrümanda K/Z fiyatlardan hesaplanır (elle girişteki gibi). Çarpan bilinmiyorsa
  // ekrandaki K/Z fiyat yoluyla orantılanır: K/Z × (çıkış − giriş) / (son fiyat − giriş); para birimi de çarpan da gerekmez.
  function closeOpenPosition(it) {
    const raw = it.raw;
    if (it.openPnl === undefined) it.openPnl = raw.pnl == null ? null : raw.pnl;
    if (!raw.exit) { raw.status = 'open'; raw.pnl = it.openPnl; return; }
    raw.status = 'closed';
    raw.pnl = null;
    raw.pnl_net = null;
    const path = raw.mark != null && raw.entry != null ? raw.mark - raw.entry : 0;
    const side = raw.direction === 'LONG' ? 1 : raw.direction === 'SHORT' ? -1 : 0;
    if (!aiSpec(raw).sure && it.openPnl && path && path * side * it.openPnl > 0) {
      raw.pnl = Number((it.openPnl * (raw.exit - raw.entry) / path).toFixed(2));
    }
  }

  // Kullanıcı bir eksiği (sembol, yön, lot) yazınca geriye tek fiyat kaldıysa o da K/Z'den hesaplanır ve kutusuna yazılır.
  // Kullanıcının elle dokunduğu fiyat kutusuna karışılmaz.
  function deriveInFixer(it, row) {
    if (it.calc) {
      // hesap, sonradan değişen lot/yön ile eskidi: yeniden hesapla
      const stale = it.calc;
      it.raw[stale] = null; it.calc = null;
      const again = fillDerivedPrice(it.raw);
      const box = row.querySelector('[data-f="' + stale + '"]');
      if (again === stale) { it.calc = stale; if (box) box.value = String(it.raw[stale]); return; }
      if (box) { box.value = ''; box.closest('.qa-map-field').classList.remove('is-calc'); }
      return;
    }
    const need = batchNeeds(it);
    if (need.length !== 1 || it.typed[need[0]] || it.wasOpen) return;
    const f = fillDerivedPrice(it.raw);
    const box = f ? row.querySelector('[data-f="' + f + '"]') : null;
    if (!f) return;
    if (!box) { it.raw[f] = null; return; }
    it.calc = f;
    box.value = String(it.raw[f]);
    box.closest('.qa-map-field').classList.add('is-calc');
  }

  function refreshAiBatch() {
    if (!aiBatch) return;
    const rows = [];
    const notes = [];
    let noDate = 0, waiting = 0, open = 0, converted = false;
    aiBatch.items.forEach(function(it) {
      const ck = checkTrade(it.raw);
      const tr = ck.trade;
      if (ck.open) { open++; return; }
      if (ck.missing.length) { waiting++; return; }
      const mm = aiPnlMismatch(tr);
      if (mm != null) notes.push(t('quickmodal.ai_pnl_mismatch', { n: it.n, symbol: tr.symbol, pnl: tr.pnl.toFixed(2), calc: mm.toFixed(2) }));
      const doubt = ck.flags.filter(function(f) { return f !== 'open_time' && !(f === 'lot' && ck.size); });
      if (doubt.length) notes.push('#' + it.n + ' ' + tr.symbol + ': ' + t('quickmodal.ai_uncertain', { fields: aiFieldNames(doubt) }));
      if (it.calc) notes.push('#' + it.n + ' ' + tr.symbol + ': ' + t('quickmodal.ai_price_calc', { fields: aiFieldNames([it.calc]) }));
      if (ck.size) converted = true;
      const spec = aiSpec(it.raw);
      let date = aiTradeDate(tr);
      if (!date) { noDate++; date = todayIso(); }
      // fiyatların ikisi de yoksa ikisi de boş kaydedilir (WwMetrics.isClosed); bilinen tek fiyat nota yazılır
      const bare = (tr.kind === 'binary' || tr.result_only) && (tr.entry == null || tr.exit == null);
      const known = bare ? (tr.entry != null ? t('quickmodal.entry_price') + ' ' + tr.entry : tr.exit != null ? t('quickmodal.exit_price') + ' ' + tr.exit : '') : '';
      const label = [tr.notes || (aiBatch.source === 'TXT' ? '' : 'AI'), tr.kind === 'binary' ? t('quickmodal.ai_binary') : '', known.replace(' *', '')].filter(Boolean).join(' · ');
      rows.push({
        symbol: tr.symbol, direction: tr.direction, lot: tr.lot, result_only: bare,
        entry_price: bare ? null : tr.entry, exit_price: bare ? null : tr.exit, stop_loss: tr.sl, take_profit: tr.tp,
        trade_date: date, notes: label, pnl: tr.pnl, gross_pnl: tr.gross_pnl,
        commission: tr.commission != null ? Math.abs(tr.commission) : 0, swap: tr.swap != null ? tr.swap : 0, ticket: null,
        instrument: spec.instrument, multiplier: spec.multiplier || null
      });
    });
    if (waiting) notes.unshift(t('quickmodal.fix_waiting', { count: waiting }));
    if (open) notes.unshift(t('quickmodal.ai_open_waiting', { count: open }));
    if (converted) notes.push(t('quickmodal.ai_size_converted'));
    if (noDate) notes.push(t('quickmodal.ai_no_date', { count: noDate }));
    if (aiBatch.note) notes.push(aiBatch.note);
    showBrokerPreview(rows, aiBatch.source, notes, 8);   // notların çoğu tek bir işlemi gösterir: daha azı kesilsin
    csvPreviewData = rows.length ? { isBrokerParsed: true, parsed: { rows: rows }, rawText: '', detected: aiBatch.source } : null;
    syncImportBtn();
  }

  // Yapıştırılan broker tablosu: CSV okuyucusu okur (AI hakkı harcanmaz). Okuyamazsa false döner, yazı AI'a kalır.
  function readTableLocally(text) {
    if (!window.WwTradeText || !window.WwTradeText.looksLikeTable(text) || typeof window.parseCsvByBroker !== 'function') return false;
    const parsed = window.parseCsvByBroker(text, null);
    const known = Object.values(parsed.suggestedMapping || {}).filter(function(v) { return v != null && v >= 0; }).length;
    const mappable = parsed.needsManualMapping && parsed.headers && parsed.headers.length >= 3 && known >= 2;
    if (!(parsed.rows && parsed.rows.length) && !mappable) return false;
    switchTab('csv');
    handleCsvFileSelect(new File([text], t('quickmodal.pasted_table') + '.txt', { type: 'text/plain' }));
    return true;
  }

  // Tamamı kurallarla anlaşılan kısa yazı (trade-text.js): sunucuya gitmez
  function readTextLocally(text) {
    const trades = window.WwTradeText ? window.WwTradeText.parse(text, { recentSymbols: recentSymbols || [], today: todayIso() }) : null;
    if (!trades) return false;
    if (trades.length === 1) fillPriceFormFromAi(trades[0], null, true);
    else previewManyFromAi(trades, null, true);
    return true;
  }

  async function runAiRead() {
    if (aiBusy) return;
    const text = (el('qa-ai-text')?.value || '').trim();
    if (!aiImages.length && !text) { setAiMsg(escapeHtml(t('quickmodal.ai_need_input')), 'error'); return; }
    if (!aiImages.length && (readTableLocally(text) || readTextLocally(text))) { setAiMsg(''); return; }

    const session = (window.sb && window.sb.auth) ? (await window.sb.auth.getSession().catch(function() { return null; })) : null;
    const token = session && session.data && session.data.session ? session.data.session.access_token : null;
    if (!token) { setAiMsg(escapeHtml(t('quickmodal.ai_login')), 'error'); return; }

    aiBusy = true;
    setAiMsg('');
    syncAiBtn();
    try {
      const body = { v: 2, text: text, lang: aiLang(), tz: aiTz(), recentSymbols: (recentSymbols || []).slice(0, 12) };
      const shots = aiImages.map(function(img) { return { mimeType: img.mimeType, data: img.data }; });
      if (shots.length === 1) body.image = shots[0];
      else if (shots.length) body.images = shots;
      const res = await fetch(aiEndpoint() + '/functions/v1/ai-trade-parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token, 'apikey': aiAnonKey() },
        body: JSON.stringify(body)
      });
      let j = null;
      try { j = await res.json(); } catch (e) { j = null; }
      if (j && j.usage) { aiUsage = j.usage; showAiUsage(); }
      if (!res.ok || !j || !j.ok) {
        const code = j && j.code;
        const key = code === 'LIMIT' ? 'quickmodal.ai_limit' : code === 'BUSY' ? 'quickmodal.ai_busy'
          : code === 'BAD_IMAGE' || code === 'TOO_LARGE' ? 'quickmodal.ai_bad_image' : code === 'UNAUTHORIZED' ? 'quickmodal.ai_login' : 'quickmodal.ai_error';
        setAiMsg(escapeHtml(t(key)), 'error');
        return;
      }
      const trades = Array.isArray(j.trades) ? j.trades : [];
      if (!trades.length) { setAiMsg(escapeHtml(j.note || t('quickmodal.ai_none')), 'error'); return; }
      // Tek işlem forma gider. Çarpanı bilinmeyen enstrümanda (hisse, vadeli...) form K/Z'yi hesaplayamaz: ekrandaki K/Z
      // korunsun diye önizlemeye.
      const single = trades.length === 1 ? Object.assign({}, trades[0]) : null;
      if (single) fillDerivedPrice(single);
      const one = single ? checkTrade(single) : null;
      const oneSpec = single ? aiSpec(single) : null;
      const keepPnl = one && !one.open && !one.missing.length && one.trade.pnl != null && oneSpec.instrument === 'other';
      // form fiyatsız işlem kaydetmez: ikili opsiyon ve fiyatı hiç görünmeyen işlem önizlemeye
      const priceless = single && (single.kind === 'binary' || (single.status === 'closed' && single.pnl != null && single.entry == null && single.exit == null));
      if (one && !keepPnl && !priceless) fillPriceFormFromAi(trades[0], j.note);
      else previewManyFromAi(trades, j.note);
    } catch (e) {
      wwLog.warn('AI okuma hatası:', e);
      setAiMsg(escapeHtml(t('quickmodal.ai_error')), 'error');
    } finally {
      aiBusy = false;
      syncAiBtn();
    }
  }

  // "Hangi ekranı çekmeliyim?": platformun en iyi okunan ekranı (ai-platforms.js). Arama boşken yaygın olanlar görünür.
  function renderAiGuide() {
    const list = el('qa-ai-guide-list');
    if (!list) return;
    const all = window.WwAiPlatforms || [];
    const q = (el('qa-ai-guide-q')?.value || '').trim().toLowerCase();
    const hits = (q ? all.filter(function(p) { return (p.n + ' ' + (p.a || '')).toLowerCase().indexOf(q) >= 0; })
      : all.filter(function(p) { return p.top; })).slice(0, 12);
    if (!hits.length) { list.innerHTML = '<p class="qa-ai-guide-none">' + escapeHtml(t('quickmodal.ai_guide_none')) + '</p>'; return; }
    list.innerHTML = hits.map(function(p) {
      return '<div class="qa-ai-guide-row"><b>' + escapeHtml(p.n) + '</b><span>' + escapeHtml(p.s) + '</span>' +
        (p.t ? '<em>' + escapeHtml(t('quickmodal.guide_tip_' + p.t)) + '</em>' : '') +
        (p.u ? '<em>' + escapeHtml(t('quickmodal.guide_untested')) + '</em>' : '') + '</div>';
    }).join('');
  }

  function initAiTab() {
    const drop = el('qa-ai-drop');
    const fileInput = el('qa-ai-file');
    const pick = el('qa-ai-pick');
    const ta = el('qa-ai-text');
    const btn = el('quick-ai-btn');
    if (!drop || !fileInput) return;
    const guide = el('qa-ai-guide');
    if (guide) {
      guide.addEventListener('toggle', function() { if (guide.open) renderAiGuide(); });
      el('qa-ai-guide-q')?.addEventListener('input', renderAiGuide);
    }

    el('qa-ai-thumbs')?.addEventListener('click', function(e) {
      const x = e.target.closest('.qa-ai-thumb-x');
      if (x) removeAiImage(parseInt(x.dataset.i, 10));
    });
    if (pick) pick.addEventListener('click', function(e) { e.stopPropagation(); fileInput.click(); });
    drop.addEventListener('click', function() { fileInput.click(); });
    drop.addEventListener('keydown', function(e) {
      if (e.target === drop && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fileInput.click(); }
    });
    fileInput.addEventListener('change', function() {
      const files = Array.prototype.slice.call(this.files || []);
      this.value = '';                                           // aynı dosya yeniden seçilebilsin
      if (files.length) addAiImages(files);
    });

    let depth = 0;
    const isFiles = function(e) { return e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0; };
    drop.addEventListener('dragenter', function(e) { if (!isFiles(e)) return; depth++; drop.classList.add('qa-dragover'); });
    drop.addEventListener('dragover', function(e) { if (!isFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
    drop.addEventListener('dragleave', function(e) { if (!isFiles(e)) return; if (--depth <= 0) { depth = 0; drop.classList.remove('qa-dragover'); } });
    drop.addEventListener('drop', function(e) {
      if (!isFiles(e)) return;
      e.preventDefault(); e.stopPropagation();
      depth = 0; drop.classList.remove('qa-dragover');
      if (e.dataTransfer.files && e.dataTransfer.files.length) addAiImages(e.dataTransfer.files);
    });

    // Pencere açıkken panodaki görsel: "Fiyattan Hesapla" ya da AI sekmesindeyken yapıştırınca AI sekmesine alınır
    document.addEventListener('paste', function(e) {
      const overlay = el('quick-add-overlay');
      if (!overlay || !overlay.classList.contains('active')) return;
      if (currentTab !== 'ai' && currentTab !== 'price' && currentTab !== 'csv') return;
      const items = (e.clipboardData && e.clipboardData.items) || [];
      const shots = [];
      for (let i = 0; i < items.length; i++) {
        const f = items[i].kind === 'file' && /^image\//.test(items[i].type) ? items[i].getAsFile() : null;
        if (f) shots.push(f);
      }
      if (shots.length) {
        e.preventDefault();
        if (currentTab !== 'ai') switchTab('ai');
        addAiImages(shots);
        return;
      }
      // Panodaki broker tablosu doğrudan önizlemeye gider; formda bir alana yapıştırılan yazıya dokunulmaz
      const inField = e.target && e.target.closest && e.target.closest('input, textarea') && e.target.id !== 'qa-ai-text';
      const text = !inField && e.clipboardData ? e.clipboardData.getData('text/plain') : '';
      if (text && readTableLocally(text)) e.preventDefault();
    });

    if (ta) {
      ta.addEventListener('input', syncAiBtn);
      ta.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runAiRead(); }
      });
    }
    if (btn) btn.addEventListener('click', runAiRead);
    syncAiBtn();
  }

  // ============================================================
  // MODAL OLUŞTUR
  // ============================================================

  function createModal() {
    let container = document.getElementById('quick-add-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'quick-add-container';
      document.body.appendChild(container);
    }
    container.innerHTML = getModalHTML();
    attachModalEvents();

    if (typeof quickI18n !== 'undefined' && typeof quickI18n.apply === 'function') {
      try { quickI18n.apply(); } catch(e) {}
    }

    wwLog.log('✅ Quick Add modal oluşturuldu');
  }

  window.quickAddOpen = openModal;
  window.quickAddClose = closeModal;
  // quick-add-boot.js ilk açılışta dosyayı yükleyip modalı hemen kurar (100 ms'lik init beklemeden)
  window.quickAddInit = function() { initQuickAdd(); };

  let initialized = false;

  function initQuickAdd() {
    if (initialized) return;
    initialized = true;

    try { createFab(); } catch(e) { wwLog.error('FAB init hatası:', e); }
    try { createModal(); } catch(e) { wwLog.error('Modal init hatası:', e); }
    try { ensureCsvParsers(); } catch(e) {}

    wwLog.log('✅ Quick Add Modal başlatıldı. (Türkçe broker + inline parser)');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      setTimeout(initQuickAdd, 100);
    });
  } else {
    setTimeout(initQuickAdd, 100);
  }
})();

wwLog.log('quick-add.js yüklendi. (inline parser dahil)');