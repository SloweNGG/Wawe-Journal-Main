// ============================================================
// WAWE JOURNAL - SHARE CARD (window.WwShareCard)
// ============================================================
// A PNG card of one closed trade or of one day, drawn in the browser (Canvas, 2x for retina). No server, no upload.
//   WwShareCard.open({ kind: 'trade', trade, formatMoney })
//   WwShareCard.open({ kind: 'day', trades, dayKey, dateLabel, formatMoney })
// Display modes (privacy): 'amount' (+$420.50), 'r' (+2.45R, only when every trade has a stop loss) and 'pips'
// (pips / points for a trade, win rate for a day): the two last modes never put a money amount on the card.
// "Verified" badge: only for trades synced from the broker (platform_source ctrader / mt5 / mt4); a day shows it only
// when EVERY closed trade of that day is broker-synced. Manual and CSV trades never get it.
// The pure data part (prepareTrade, prepareDay, rMultiple, pipMove, verifiedPlatform) has no DOM and is tested in Node.
// ============================================================
(function (global) {
  'use strict';

  var VERIFIED = { ctrader: 'cTrader', mt5: 'MT5', mt4: 'MT4' };
  var SIZES = { wide: { w: 1200, h: 630 }, square: { w: 1080, h: 1080 } };
  var FIAT = { USD: 1, EUR: 1, GBP: 1, JPY: 1, CHF: 1, CAD: 1, AUD: 1, NZD: 1, TRY: 1, ZAR: 1, MXN: 1, SEK: 1, NOK: 1, PLN: 1, SGD: 1, HKD: 1, CNH: 1 };

  function num(v) { var n = Number(v); return v === null || v === undefined || v === '' || !isFinite(n) ? null : n; }
  // display price without float noise (1.1099999999999999 -> 1.11)
  function clean(v) { return v === null ? null : +Number(v).toFixed(8); }
  function isLong(t) { var d = String(t && t.direction || '').toUpperCase(); return d === 'LONG' || d === 'BUY'; }
  function isClosed(t) { return !!t && (num(t.exit_price) !== null || (t.entry_price === null && num(t.pnl) !== null)); }

  function verifiedPlatform(t) {
    var s = String(t && t.platform_source || '').toLowerCase();
    return VERIFIED[s] ? s : null;
  }

  // R multiple of a closed trade: (exit - entry) / (entry - stop) in the trade's direction. null without a usable stop.
  function rMultiple(t) {
    var e = num(t && t.entry_price), x = num(t && t.exit_price), sl = num(t && t.stop_loss);
    if (e === null || x === null || sl === null || sl <= 0) return null;
    var risk = isLong(t) ? e - sl : sl - e;
    if (!(risk > 0)) return null;                           // stop on the wrong side / at entry: no defined risk
    var move = isLong(t) ? x - e : e - x;
    return Math.round((move / risk) * 100) / 100;
  }

  // Price move in pips (forex) or points (everything else) in the trade's direction
  function pipMove(t) {
    var e = clean(num(t && t.entry_price)), x = clean(num(t && t.exit_price));
    if (e === null || x === null) return null;
    var move = isLong(t) ? x - e : e - x;
    var sym = String(t && t.symbol || '').toUpperCase().replace(/[^A-Z]/g, '');
    var fx = sym.length >= 6 && FIAT[sym.slice(0, 3)] && FIAT[sym.slice(3, 6)];
    if (fx) {
      var pip = sym.slice(3, 6) === 'JPY' ? 0.01 : 0.0001;
      return { value: Math.round((move / pip) * 10) / 10, unit: 'pips' };
    }
    var dec = Math.min(5, Math.max(String(e).split('.')[1] ? String(e).split('.')[1].length : 0, String(x).split('.')[1] ? String(x).split('.')[1].length : 0));
    return { value: Number(move.toFixed(dec)), unit: 'points' };
  }

  function pnlOf(t) {
    if (global.WwMetrics && typeof global.WwMetrics.tradePnL === 'function') { try { return Number(global.WwMetrics.tradePnL(t)) || 0; } catch (e) { /* below */ } }
    return num(t && t.pnl) || 0;
  }

  // -> { kind, symbol, direction, pnl, r, pips, verified, modes: { amount, r, pips }, date, entry, exit }
  function prepareTrade(t) {
    if (!isClosed(t)) return null;
    var r = rMultiple(t), pm = pipMove(t), v = verifiedPlatform(t);
    return {
      kind: 'trade', symbol: String(t.symbol || '—').toUpperCase(), direction: isLong(t) ? 'LONG' : 'SHORT',
      pnl: pnlOf(t), r: r, pips: pm, verified: v, verifiedLabel: v ? VERIFIED[v] : null,
      entry: clean(num(t.entry_price)), exit: clean(num(t.exit_price)), date: t.trade_date || null,
      modes: { amount: true, r: r !== null, pips: pm !== null }
    };
  }

  // -> { kind, dayKey, count, wins, losses, winRate, pnl, r (sum, only when every trade has R), verified, best, modes }
  function prepareDay(trades, dayKey) {
    var closed = (trades || []).filter(isClosed);
    if (!closed.length) return null;
    var wins = 0, losses = 0, pnl = 0, rSum = 0, rAll = true, best = null, platforms = {};
    closed.forEach(function (t) {
      var p = pnlOf(t); pnl += p;
      if (p > 0) wins++; else if (p < 0) losses++;
      var r = rMultiple(t); if (r === null) rAll = false; else rSum += r;
      if (!best || p > best.pnl) best = { symbol: String(t.symbol || '—').toUpperCase(), pnl: p, r: r };
      var v = verifiedPlatform(t); platforms[v || 'manual'] = true;
    });
    var keys = Object.keys(platforms), allVerified = !platforms.manual;
    var verified = allVerified ? (keys.length === 1 ? keys[0] : 'broker') : null;
    var decided = wins + losses;
    return {
      kind: 'day', dayKey: dayKey || null, count: closed.length, wins: wins, losses: losses,
      winRate: decided ? Math.round((wins / decided) * 100) : 0,
      pnl: Math.round(pnl * 100) / 100, r: rAll ? Math.round(rSum * 100) / 100 : null,
      verified: verified, verifiedLabel: verified ? (VERIFIED[verified] || 'Broker') : null,
      best: best, modes: { amount: true, r: rAll, pips: true }
    };
  }

  // the big number of the card for a mode (never a money amount outside 'amount')
  function headline(data, mode, formatMoney) {
    var sign = function (n) { return n > 0 ? '+' : n < 0 ? '−' : ''; };
    if (mode === 'r' && data.r !== null) return sign(data.r) + Math.abs(data.r).toFixed(2) + 'R';
    if (mode === 'pips') {
      if (data.kind === 'day') return data.winRate + '%';
      if (data.pips) return sign(data.pips.value) + Math.abs(data.pips.value) + (data.pips.unit === 'pips' ? ' pips' : ' pts');
    }
    var fm = typeof formatMoney === 'function' ? formatMoney : function (n) { return (n >= 0 ? '+' : '-') + '$' + Math.abs(n).toFixed(2); };
    return fm(data.pnl);
  }

  // ---------------------------------------------------------------- browser: i18n, drawing, window
  function t(key, fb, params) {
    var out = (global.i18n && typeof global.i18n.t === 'function') ? global.i18n.t(key, params) : key;
    if (!out || out === key) {
      out = fb || key;
      if (params) Object.keys(params).forEach(function (p) { out = out.replace(new RegExp('\\{' + p + '\\}', 'g'), params[p]); });
    }
    return out;
  }
  function isLight() { try { return document.body.classList.contains('light-theme'); } catch (e) { return false; } }
  function locale() { return global.WwTime && global.WwTime.numLocale ? global.WwTime.numLocale() : (navigator.language || 'en-US'); }
  function fmtDate(iso) {
    if (!iso) return '';
    try {
      var d = typeof iso === 'string' && iso.length === 10 ? new Date(iso + 'T12:00:00') : new Date(iso);
      return d.toLocaleDateString(locale(), { day: '2-digit', month: 'long', year: 'numeric' });
    } catch (e) { return String(iso).slice(0, 10); }
  }

  var logo = null;
  function loadLogo() {
    if (logo) return logo;
    logo = new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = '/images/brand/logo-mark-96.webp';
    });
    return logo;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  // Draws the card at 2x into `canvas`. st: { data, mode, size, formatMoney, logoImg }
  function draw(canvas, st) {
    var S = SIZES[st.size] || SIZES.wide, W = S.w, H = S.h, k = 2, d = st.data, square = st.size === 'square';
    canvas.width = W * k; canvas.height = H * k;
    var ctx = canvas.getContext('2d');
    ctx.setTransform(k, 0, 0, k, 0, 0);
    var FONT = '"DM Sans", system-ui, -apple-system, "Segoe UI", sans-serif';
    var green = '#22c55e', red = '#ef4444', text = '#ffffff', muted = 'rgba(255,255,255,0.56)', line = 'rgba(255,255,255,0.08)';

    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    // soft accent glow, top-right
    var g = ctx.createRadialGradient(W * 0.86, H * 0.08, 10, W * 0.86, H * 0.08, Math.max(W, H) * 0.6);
    var pos = d.pnl >= 0;
    g.addColorStop(0, pos ? 'rgba(34,197,94,0.16)' : 'rgba(239,68,68,0.16)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = line; ctx.lineWidth = 2; roundRect(ctx, 24, 24, W - 48, H - 48, 28); ctx.stroke();

    var pad = square ? 84 : 72;
    // brand
    var bx = pad;
    if (st.logoImg) { try { ctx.drawImage(st.logoImg, pad, pad - 6, 54, 36); bx = pad + 66; } catch (e) { /* no logo */ } }
    ctx.fillStyle = text; ctx.font = '700 30px ' + FONT; ctx.textBaseline = 'middle'; ctx.fillText('Wawe Journal', bx, pad + 12);

    // verified badge
    if (d.verifiedLabel) {
      var label = t('share.verified', '{platform} Verified', { platform: d.verifiedLabel });
      ctx.font = '600 22px ' + FONT;
      var tw = ctx.measureText(label).width, bw = tw + 76, bh = 48, bxr = W - pad - bw, byr = pad - 12;
      ctx.fillStyle = 'rgba(34,197,94,0.12)'; roundRect(ctx, bxr, byr, bw, bh, 24); ctx.fill();
      ctx.strokeStyle = 'rgba(34,197,94,0.45)'; ctx.lineWidth = 1.5; roundRect(ctx, bxr, byr, bw, bh, 24); ctx.stroke();
      // check mark in a circle
      ctx.fillStyle = green; ctx.beginPath(); ctx.arc(bxr + 28, byr + bh / 2, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(bxr + 22, byr + bh / 2); ctx.lineTo(bxr + 27, byr + bh / 2 + 5); ctx.lineTo(bxr + 35, byr + bh / 2 - 5); ctx.stroke();
      ctx.fillStyle = '#bbf7d0'; ctx.fillText(label, bxr + 50, byr + bh / 2 + 1);
    }

    // subtitle (symbol + direction, or the day)
    var top = square ? pad + 170 : pad + 120;
    ctx.textBaseline = 'alphabetic';
    if (d.kind === 'trade') {
      ctx.fillStyle = text; ctx.font = '700 44px ' + FONT; ctx.fillText(d.symbol, pad, top);
      var sw = ctx.measureText(d.symbol).width;
      var dirLong = d.direction === 'LONG';
      ctx.font = '700 20px ' + FONT;
      var dl = dirLong ? 'LONG' : 'SHORT', dw = ctx.measureText(dl).width + 28;
      ctx.fillStyle = dirLong ? 'rgba(34,197,94,0.14)' : 'rgba(239,68,68,0.14)'; roundRect(ctx, pad + sw + 18, top - 32, dw, 36, 10); ctx.fill();
      ctx.fillStyle = dirLong ? green : red; ctx.fillText(dl, pad + sw + 32, top - 7);
    } else {
      ctx.fillStyle = text; ctx.font = '700 40px ' + FONT; ctx.fillText(st.dateLabel || fmtDate(d.dayKey), pad, top);
    }

    // headline
    var big = headline(d, st.mode, st.formatMoney);
    var bigColor = st.mode === 'pips' && d.kind === 'day' ? (d.winRate >= 50 ? green : red) : (pos ? green : red);
    if (st.mode === 'r' && d.r !== null) bigColor = d.r >= 0 ? green : red;
    if (st.mode === 'pips' && d.kind === 'trade' && d.pips) bigColor = d.pips.value >= 0 ? green : red;
    var size = square ? 150 : 128;
    ctx.font = '700 ' + size + 'px ' + FONT;
    while (ctx.measureText(big).width > W - pad * 2 && size > 60) { size -= 6; ctx.font = '700 ' + size + 'px ' + FONT; }
    ctx.fillStyle = bigColor; ctx.fillText(big, pad, top + size + (square ? 60 : 36));

    // caption under the headline
    var cap = st.mode === 'r' ? t('share.caption_r', 'R multiple') : st.mode === 'pips'
      ? (d.kind === 'day' ? t('share.caption_winrate', 'Win rate') : (d.pips && d.pips.unit === 'pips' ? t('share.caption_pips', 'Pips') : t('share.caption_points', 'Points')))
      : (d.kind === 'day' ? t('share.caption_day_pnl', 'Day P&L') : t('share.caption_pnl', 'Net P&L'));
    ctx.fillStyle = muted; ctx.font = '500 24px ' + FONT; ctx.fillText(cap, pad, top + size + (square ? 108 : 80));

    // stats row
    var rowY = H - pad - (square ? 110 : 64);
    ctx.strokeStyle = line; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(pad, rowY - 46); ctx.lineTo(W - pad, rowY - 46); ctx.stroke();
    var stats = [];
    if (d.kind === 'trade') {
      stats.push([t('share.entry', 'Entry'), d.entry !== null ? String(d.entry) : '—']);
      stats.push([t('share.exit', 'Exit'), d.exit !== null ? String(d.exit) : '—']);
      if (st.mode !== 'r' && d.r !== null) stats.push([t('share.r', 'R'), (d.r > 0 ? '+' : '') + d.r.toFixed(2) + 'R']);
      if (d.date) stats.push([t('share.date', 'Date'), fmtDate(d.date)]);
    } else {
      stats.push([t('share.trades', 'Trades'), String(d.count)]);
      if (st.mode !== 'pips') stats.push([t('share.win_rate', 'Win rate'), d.winRate + '%']);
      stats.push([t('share.wl', 'W / L'), d.wins + ' / ' + d.losses]);
      if (st.mode !== 'r' && d.r !== null) stats.push([t('share.r', 'R'), (d.r > 0 ? '+' : '') + d.r.toFixed(2) + 'R']);
    }
    var colW = (W - pad * 2) / Math.max(stats.length, 1);
    stats.forEach(function (s, i) {
      var x = pad + i * colW;
      ctx.fillStyle = muted; ctx.font = '500 20px ' + FONT; ctx.fillText(s[0].toUpperCase(), x, rowY);
      ctx.fillStyle = text; ctx.font = '700 30px ' + FONT;
      var v = s[1]; while (ctx.measureText(v).width > colW - 16 && v.length > 4) v = v.slice(0, -2) + '…';
      ctx.fillText(v, x, rowY + 40);
    });

    // footer
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.font = '500 20px ' + FONT;
    var foot = 'wawejournal.com';
    ctx.fillText(foot, W - pad - ctx.measureText(foot).width, H - 44);
  }

  // ---------------------------------------------------------------- window
  var modal = null, state = null;
  function svg(path) { return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>'; }
  var ICON_DL = svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>');
  var ICON_COPY = svg('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>');

  function build() {
    var el = document.createElement('div');
    el.className = 'ww-share-overlay';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML =
      '<div class="ww-share-box">' +
        '<div class="ww-share-head"><h3 class="ww-share-title"></h3><button type="button" class="ww-share-x" data-act="close">✕</button></div>' +
        '<div class="ww-share-preview"><canvas class="ww-share-canvas"></canvas></div>' +
        '<div class="ww-share-controls">' +
          '<div class="ww-share-seg" data-group="mode"></div>' +
          '<div class="ww-share-seg" data-group="size"></div>' +
        '</div>' +
        '<p class="ww-share-note"></p>' +
        '<div class="ww-share-actions">' +
          '<button type="button" class="ww-share-btn" data-act="copy">' + ICON_COPY + '<span></span></button>' +
          '<button type="button" class="ww-share-btn primary" data-act="download">' + ICON_DL + '<span></span></button>' +
        '</div>' +
      '</div>';
    el.addEventListener('click', function (e) {
      if (e.target === el) return close();
      var b = e.target.closest('[data-act],[data-val]'); if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'close') return close();
      if (act === 'download') return download();
      if (act === 'copy') return copy();
      var grp = b.parentNode && b.parentNode.getAttribute('data-group');
      if (grp && !b.disabled) { state[grp] = b.getAttribute('data-val'); render(); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal && modal.classList.contains('open')) close(); });
    document.body.appendChild(el);
    return el;
  }

  function seg(group, items) {
    var box = modal.querySelector('[data-group="' + group + '"]'); box.textContent = '';
    items.forEach(function (it) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-val', it[0]); b.textContent = it[1];
      b.disabled = it[2] === false; b.className = state[group] === it[0] ? 'on' : ''; b.setAttribute('aria-pressed', state[group] === it[0] ? 'true' : 'false');
      if (b.disabled && it[3]) b.title = it[3];
      box.appendChild(b);
    });
  }

  function render() {
    var d = state.data;
    modal.querySelector('.ww-share-title').textContent = d.kind === 'day' ? t('share.title_day', 'Share day summary') : t('share.title_trade', 'Share trade');
    modal.querySelector('[data-act="close"]').setAttribute('aria-label', t('common.close', 'Close'));
    seg('mode', [
      ['amount', t('share.mode_amount', 'Amount')],
      ['r', t('share.mode_r', 'R multiple'), d.modes.r, t('share.mode_r_off', 'Needs a stop loss on every trade')],
      ['pips', d.kind === 'day' ? t('share.mode_winrate', 'Win rate') : t('share.mode_pips', 'Pips / points'), d.modes.pips]
    ]);
    seg('size', [['wide', t('share.size_wide', 'Landscape 1200×630')], ['square', t('share.size_square', 'Square 1080×1080')]]);
    var note = modal.querySelector('.ww-share-note');
    note.textContent = state.mode === 'amount' ? t('share.note_amount', 'The card shows your money amount.') : t('share.note_private', 'No money amount on the card.');
    if (!d.verified) note.textContent += ' ' + (d.kind === 'day' ? t('share.note_unverified_day', 'The verified badge appears only when every trade of the day was synced from the broker.') : t('share.note_unverified', 'The verified badge appears only on trades synced from the broker.'));
    modal.querySelector('[data-act="download"] span').textContent = t('share.download', 'Download PNG');
    var cp = modal.querySelector('[data-act="copy"]');
    cp.querySelector('span').textContent = t('share.copy', 'Copy image');
    cp.hidden = !(global.ClipboardItem && navigator.clipboard && navigator.clipboard.write);
    draw(modal.querySelector('canvas'), state);
  }

  function toBlob() {
    var c = modal.querySelector('canvas');
    return new Promise(function (resolve, reject) { c.toBlob(function (b) { if (b) resolve(b); else reject(new Error('toBlob')); }, 'image/png'); });
  }
  function fileName() {
    var d = state.data;
    var base = d.kind === 'day' ? 'wawe-day-' + (d.dayKey || 'summary') : 'wawe-trade-' + d.symbol.replace(/[^A-Z0-9]/g, '') + (d.date ? '-' + String(d.date).slice(0, 10) : '');
    return base + '.png';
  }
  function toast(msg, type) { if (typeof global.showToast === 'function') global.showToast(msg, type); }
  function download() {
    toBlob().then(function (b) {
      var url = URL.createObjectURL(b), a = document.createElement('a');
      a.href = url; a.download = fileName(); document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    }).catch(function () { toast(t('share.failed', 'The image could not be created.'), 'error'); });
  }
  function copy() {
    // the blob promise goes straight into ClipboardItem (Safari needs the write inside the click)
    try {
      navigator.clipboard.write([new global.ClipboardItem({ 'image/png': toBlob() })])
        .then(function () { toast(t('share.copied', 'Image copied'), 'success'); })
        .catch(function () { toast(t('share.copy_failed', 'Copying is not allowed here; download the PNG instead.'), 'error'); });
    } catch (e) { toast(t('share.copy_failed', 'Copying is not allowed here; download the PNG instead.'), 'error'); }
  }
  function close() { if (modal) { modal.classList.remove('open'); document.documentElement.classList.remove('ww-share-lock'); } }

  // o: { kind: 'trade', trade } | { kind: 'day', trades, dayKey, dateLabel }; formatMoney(n) optional
  function open(o) {
    var data = o.kind === 'day' ? prepareDay(o.trades, o.dayKey) : prepareTrade(o.trade);
    if (!data) { toast(t('share.nothing', 'Only closed trades can be shared.'), 'info'); return false; }
    if (!modal) modal = build();
    modal.classList.toggle('light', isLight());
    state = { data: data, mode: 'amount', size: 'wide', formatMoney: o.formatMoney, dateLabel: o.dateLabel || '', logoImg: null };
    render();
    modal.classList.add('open'); document.documentElement.classList.add('ww-share-lock');
    var redraw = function () { if (modal && modal.classList.contains('open')) render(); };
    loadLogo().then(function (img) { if (state) { state.logoImg = img; redraw(); } });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);
    try { modal.querySelector('[data-act="download"]').focus(); } catch (e) { /* ignore */ }
    return true;
  }

  global.WwShareCard = {
    open: open, close: close,
    prepareTrade: prepareTrade, prepareDay: prepareDay, rMultiple: rMultiple, pipMove: pipMove,
    verifiedPlatform: verifiedPlatform, headline: headline, SIZES: SIZES
  };
})(typeof window !== 'undefined' ? window : globalThis);
