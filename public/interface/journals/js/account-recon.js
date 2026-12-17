// ============================================================
// BROKER EŞLEŞMESİ (account-recon.js) — Hesaplarım sayfası
// ============================================================
// Broker kartındaki bakiye ile journal'daki işlemler tutuyor mu? Kontrol DB'de yapılır (get_account_reconciliation,
// migration 202612170001): bağlantı anındaki bakiyeden bu yana olan değişim = o andan sonra kapanan işlemlerin net K/Z.
// Bu dosya yalnızca sonucu kartın bakiye satırına rozet olarak yazar. Fark para yatırma / çekmeden geliyorsa kullanıcı
// rozete basıp "eşitle" der (reanchor_account_reconciliation).
// Kartlar: data-recon-kind ('ctrader' | 'mt') + data-recon-id (hesap satırının id'si).
(function (global) {
  'use strict';
  if (global.WwRecon) return;

  var TTL_MS = 60 * 1000;
  var cache = { at: 0, list: null, pending: null };

  function t(key, fallback, params) {
    var s = fallback;
    try {
      if (global.i18n && typeof global.i18n.t === 'function') {
        var v = global.i18n.t(key, params);
        if (typeof v === 'string' && v && v !== key) s = v;
      }
    } catch (e) { s = fallback; }
    if (params) for (var k in params) s = s.split('{' + k + '}').join(String(params[k]));
    return s;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function money(value, currency) {
    var num = Number(value);
    var locale = (global.WwTime && global.WwTime.numLocale) ? global.WwTime.numLocale() : 'tr-TR';
    var sign = num > 0 ? '+' : (num < 0 ? '-' : '');
    try {
      return sign + Math.abs(num).toLocaleString(locale, { style: 'currency', currency: String(currency || 'USD').toUpperCase(), maximumFractionDigits: 2 });
    } catch (e) {
      // Kripto gibi ISO dışı para birimi kodları Intl'de hata verir
      return sign + Math.abs(num).toLocaleString(locale, { maximumFractionDigits: 2 }) + ' ' + String(currency || '');
    }
  }

  function fetchList(force) {
    if (!force && cache.list && Date.now() - cache.at < TTL_MS) return Promise.resolve(cache.list);
    if (cache.pending) return cache.pending;
    if (!global.sb || typeof global.sb.rpc !== 'function') return Promise.resolve(null);
    cache.pending = global.sb.rpc('get_account_reconciliation').then(function (res) {
      cache.pending = null;
      if (res.error || !Array.isArray(res.data)) {
        // Migration uygulanmadıysa fonksiyon yoktur: rozet gösterilmez
        console.warn('get_account_reconciliation:', res.error ? res.error.message : 'bad response');
        return null;
      }
      cache.list = res.data;
      cache.at = Date.now();
      return cache.list;
    }, function (err) {
      cache.pending = null;
      console.warn('get_account_reconciliation:', err && err.message ? err.message : err);
      return null;
    });
    return cache.pending;
  }

  function badgeHtml(r) {
    if (r.status === 'ok') {
      var tip = t('recon.ok_tip', '{date} tarihinden bu yana bakiye değişimi, journal\'daki {count} işlemin K/Z toplamıyla tutuyor.',
        { date: shortDate(r.anchored_at), count: r.trades });
      return '<span class="recon-badge ok" title="' + esc(tip) + '">✓ ' + esc(t('recon.ok', 'Broker ile eşleşiyor')) + '</span>';
    }
    if (r.status === 'mismatch') {
      var mtip = t('recon.mismatch_tip', 'Bakiye değişimi ile journal\'daki işlemler arasında {diff} fark var. Eksik ya da silinmiş işlem olabilir. Para yatırma / çekme yaptıysan buraya basıp eşitle.',
        { diff: money(r.diff, r.currency) });
      return '<button type="button" class="recon-badge mismatch" data-recon-fix title="' + esc(mtip) + '">⚠ ' +
        esc(t('recon.mismatch', 'Fark: {diff}', { diff: money(r.diff, r.currency) })) + '</button>';
    }
    return '';
  }

  function shortDate(iso) {
    if (!iso) return '—';
    try {
      if (global.WwTime && global.WwTime.formatDateTime) return global.WwTime.formatDateTime(iso, undefined, { day: 'numeric' });
      return new Date(iso).toLocaleDateString();
    } catch (e) { return String(iso); }
  }

  function apply(root, list) {
    if (!root || !list) return;
    var byKey = {};
    list.forEach(function (r) { byKey[r.kind + ':' + r.account_id] = r; });
    root.querySelectorAll('[data-recon-kind][data-recon-id]').forEach(function (bar) {
      var r = byKey[bar.getAttribute('data-recon-kind') + ':' + bar.getAttribute('data-recon-id')];
      var old = bar.querySelector('.recon-badge');
      if (old) old.remove();
      if (!r) return;
      var html = badgeHtml(r);
      if (!html) return;
      var meta = bar.querySelector('.ct-meta') || bar;
      var balance = meta.querySelector('.ct-balance');
      var holder = document.createElement('span');
      holder.innerHTML = html;
      var badge = holder.firstChild;
      if (balance && balance.nextSibling) meta.insertBefore(badge, balance.nextSibling); else meta.appendChild(badge);
      if (r.status === 'mismatch') {
        badge.addEventListener('click', function (e) {
          e.stopPropagation();
          reanchor(r, root);
        });
      }
    });
  }

  async function reanchor(r, root) {
    var ask = {
      title: t('recon.fix_title', 'Farkı eşitle'),
      message: t('recon.fix_message', '{diff} fark para yatırma ya da çekmeden mi geliyor? Evet dersen kontrol bugünkü bakiyeden yeniden başlar. Eksik işlem varsa önce Senkronla\'ya bas.', { diff: money(r.diff, r.currency) }),
      confirmText: t('recon.fix_confirm', 'Evet, eşitle'),
      cancelText: t('common.cancel', 'İptal'),
    };
    var ok = typeof global.wwConfirm === 'function' ? await global.wwConfirm(ask) : global.confirm(ask.message);
    if (!ok) return;
    var res = await global.sb.rpc('reanchor_account_reconciliation', { p_kind: r.kind, p_account_id: r.account_id });
    var done = !res.error && res.data && res.data.success === true;
    if (typeof global.showToast === 'function') {
      global.showToast(done ? t('recon.fix_done', 'Eşitlendi. Kontrol bugünkü bakiyeden devam ediyor.')
        : t('recon.fix_failed', 'Eşitlenemedi. Senkron bitince tekrar dene.'), done ? 'success' : 'error');
    }
    if (!done) {
      console.warn('reanchor_account_reconciliation:', res.error ? res.error.message : res.data);
      return;
    }
    decorate(root, true);
  }

  function decorate(root, force) {
    return fetchList(!!force).then(function (list) { apply(root, list); });
  }

  function invalidate() { cache.at = 0; }

  global.WwRecon = { decorate: decorate, invalidate: invalidate };
})(window);
