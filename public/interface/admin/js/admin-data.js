// ============================================================
// ADMIN-DATA.JS - USERS & REFERENCES
// ============================================================

var wwLog = (typeof window !== 'undefined' && window.wwLog) ? window.wwLog : console;
if (typeof window !== 'undefined' && !window.wwLog) window.wwLog = wwLog;

function getSbClient() {
  return (typeof window !== 'undefined' && window.sb) ? window.sb : (typeof sb !== 'undefined' ? sb : null);
}

// Tüm satırları 1000'lik sayfalarla çeker. PostgREST tek istekte en fazla 1000 satır döndürdüğü için
// 1000'den fazla kullanıcı/ödeme olunca toplam kullanıcı, pro sayısı, dönüşüm oranı ve gelir sessizce
// eksik hesaplanıyordu (ödemeler yeni→eski sıralı olduğundan EN ESKİ ödemeler düşüyordu).
async function adminFetchAll(table, columns, orderColumn, ascending) {
  var client = getSbClient();
  if (!client) return { data: [], error: null };
  var all = [];
  var from = 0;
  var pageSize = 1000;
  while (true) {
    var { data, error } = await client
      .from(table)
      .select(columns || '*')
      .order(orderColumn || 'created_at', { ascending: !!ascending })
      .range(from, from + pageSize - 1);
    if (error) return { data: null, error: error };
    var page = data || [];
    all = all.concat(page);
    if (page.length < pageSize) break;
    from += pageSize;
  }
  return { data: all, error: null };
}
window.adminFetchAll = adminFetchAll;

async function loadUsers() {
  try {
    var client = getSbClient();
    if (!client) {
      adminState.users = [];
      return;
    }
    var { data: profiles, error } = await adminFetchAll('user_profiles', '*', 'created_at', false);
    
    if (error) throw error;
    
    adminState.users = (profiles || []).map(function(p) {
      return {
        id: p.id,
        email: p.email || '—',
        username: p.username || '—',
        user_metadata: { username: p.username || '—', role: p.role || 'user' },
        plan: p.plan || 'free',
        plan_expires_at: p.plan_expires_at || null,
        created_at: p.created_at,
        last_active: p.last_active,
        avatar_url: p.avatar_url || null
      };
    });
  } catch (e) {
    if (typeof showToast === 'function') showToast('Kullanıcılar yüklenemedi!', 'error');
    adminState.users = [];
  }
}

async function loadPayments() {
  try {
    var client = getSbClient();
    if (!client) {
      adminState.payments = [];
      return;
    }
    var { data: paymentRows, error } = await adminFetchAll('payments', '*', 'created_at', false);
    
    if (error) {
      console.warn('⚠️ Payments yüklenemedi:', error);
      adminState.payments = [];
      return;
    }
    
    adminState.payments = paymentRows || [];
    wwLog.log('💳 [Admin] ' + adminState.payments.length + ' ödeme kaydı yüklendi.');
  } catch (e) {
    console.warn('loadPayments error:', e);
    adminState.payments = [];
  }
}

var _usersRealtimeSub = null;
var _paymentsRealtimeSub = null;
var _usersPollInterval = null;

// SPA: başka sayfaya geçilince ADMIN_PAGE.on ile eklenen dinleyiciler kaldırılır,
// ADMIN_PAGE.onLeave ile kaydedilenler çalışır (BaseHead.astro → wwPage)
var ADMIN_PAGE = window.wwPage.current();

// Sayfadan çıkarken canlı kanalları ve yedek yenilemeyi kapat; yoksa her girişte
// aynı isimli yeni kanal açılır ve eski interval çalışmaya devam eder
ADMIN_PAGE.onLeave(function() {
  var client = getSbClient();
  [_usersRealtimeSub, _paymentsRealtimeSub].forEach(function(channel) {
    if (channel && client && typeof client.removeChannel === 'function') {
      try { client.removeChannel(channel); } catch (e) {}
    }
  });
  _usersRealtimeSub = null;
  _paymentsRealtimeSub = null;
  if (_usersPollInterval) { clearInterval(_usersPollInterval); _usersPollInterval = null; }
});

function updateAdminConnectionStatus(isOnline) {
  var online = isOnline !== undefined ? isOnline : (typeof navigator !== 'undefined' ? navigator.onLine : true);
  var badges = document.querySelectorAll('.live-connection-badge');
  badges.forEach(function(badge) {
    if (online) {
      badge.className = 'live-connection-badge online';
      badge.innerHTML = '<span class="live-status-dot pulse"></span><span class="live-status-text">Güncellenme : Şuan Canlı</span>';
    } else {
      badge.className = 'live-connection-badge offline';
      badge.innerHTML = '<span class="live-status-dot"></span><span class="live-status-text">İnternet bağlantısı kesildi</span>';
    }
  });
}
window.updateAdminConnectionStatus = updateAdminConnectionStatus;

// İnternet kopma ve geri gelme dinleyicileri
if (typeof window !== 'undefined') {
  ADMIN_PAGE.on(window, 'online', function() { updateAdminConnectionStatus(true); });
  ADMIN_PAGE.on(window, 'offline', function() { updateAdminConnectionStatus(false); });
}

function initUsersRealtime() {
  var client = getSbClient();
  if (!client || typeof client.channel !== 'function') return;

  if (!_usersRealtimeSub) {
    try {
      _usersRealtimeSub = client
        .channel('admin-user-profiles-live')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'user_profiles' }, function(payload) {
          // ⭐ AKILLI FİLTRE: Sadece anlamlı değişikliklerde grafikleri ve tabloları güncelle
          var isMeaningful = true;
          if (payload.eventType === 'UPDATE' && payload.new && payload.old) {
            // Eğer sadece last_active değişmişse (kullanıcı gezinirken olan tıklamalar), grafikleri boşuna zıplatma
            var onlyLastActive = (
              payload.new.plan === payload.old.plan &&
              payload.new.role === payload.old.role &&
              payload.new.is_active === payload.old.is_active &&
              payload.new.email === payload.old.email &&
              payload.new.username === payload.old.username &&
              payload.new.plan_expires_at === payload.old.plan_expires_at
            );
            if (onlyLastActive) {
              isMeaningful = false;
              // Yerel nesneyi sessizce güncelle
              if (adminState.users && payload.new.id) {
                var found = adminState.users.find(function(u) { return u.id === payload.new.id; });
                if (found) found.last_active = payload.new.last_active;
              }
            }
          }

          if (!isMeaningful) return;

          wwLog.log('⚡ [Admin Realtime] Anlamlı kullanıcı güncellemesi:', payload.eventType);
          loadUsers().then(function() {
            if (typeof renderUsersTable === 'function') renderUsersTable();
            if (typeof renderOverviewContent === 'function' && adminState.currentTab === 'overview') {
              renderOverviewContent(adminState.overviewPeriod || 'week');
            }
            if (typeof loadAnalyticsData === 'function' && adminState.currentTab === 'analytics') {
              loadAnalyticsData();
            }
          });
        })
        .subscribe(function(status) {
          if (status === 'SUBSCRIBED') {
            updateAdminConnectionStatus(true);
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
            if (!navigator.onLine) {
              updateAdminConnectionStatus(false);
            }
          }
        });

      wwLog.log('📡 [Admin] Kullanıcılar için canlı dinleyici (Realtime) başlatıldı.');
    } catch (e) {
      console.error('Realtime bağlanamadı:', e);
    }
  }

  // ⭐ ÖDEMELER (PAYMENTS) CANLI DİNLEYİCİSİ
  if (!_paymentsRealtimeSub) {
    try {
      _paymentsRealtimeSub = client
        .channel('admin-payments-live')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'payments' }, function(payload) {
          wwLog.log('⚡ [Admin Realtime] Yeni ödeme olayı algılandı:', payload.eventType);
          Promise.all([
            typeof loadPayments === 'function' ? loadPayments() : Promise.resolve(),
            typeof loadUsers === 'function' ? loadUsers() : Promise.resolve()
          ]).then(function() {
            if (typeof renderOverviewContent === 'function' && adminState.currentTab === 'overview') {
              renderOverviewContent(adminState.overviewPeriod || 'week');
            }
            if (typeof loadAnalyticsData === 'function' && adminState.currentTab === 'analytics') {
              loadAnalyticsData();
            }
          });
        })
        .subscribe();
      wwLog.log('📡 [Admin] Ödemeler (payments) için canlı dinleyici başlatıldı.');
    } catch (e) {
      console.error('Payments realtime bağlanamadı:', e);
    }
  }

  // ⭐ 2 DAKİKALIK SESSİZ YEDEK YENİLEME (2 dakika = 120.000 ms)
  if (!_usersPollInterval) {
    _usersPollInterval = setInterval(function() {
      if (document.visibilityState === 'visible' && navigator.onLine !== false) {
        var prevCount = (adminState.users || []).length;
        var prevPrem = (adminState.users || []).filter(function(u) { return u.plan === 'premium'; }).length;
        var prevPayCount = (adminState.payments || []).length;

        Promise.all([
          loadUsers(),
          loadPayments()
        ]).then(function() {
          var newCount = (adminState.users || []).length;
          var newPrem = (adminState.users || []).filter(function(u) { return u.plan === 'premium'; }).length;
          var newPayCount = (adminState.payments || []).length;

          // Sadece sayı veya ödeme değiştiyse paneli yenile
          if (newCount !== prevCount || newPrem !== prevPrem || newPayCount !== prevPayCount) {
            if (typeof renderUsersTable === 'function') renderUsersTable();
            if (typeof renderOverviewContent === 'function' && adminState.currentTab === 'overview') {
              renderOverviewContent(adminState.overviewPeriod || 'week');
            }
            if (typeof loadAnalyticsData === 'function' && adminState.currentTab === 'analytics') {
              loadAnalyticsData();
            }
          }
        });
      }
    }, 120000); // 2 dakika
  }
}

async function loadReferences() {
  try {
    var client = getSbClient();
    if (!client) {
      adminState.references = [];
      return;
    }
    var { data, error } = await client
      .from('references')
      .select('*')
      .order('display_order', { ascending: true });
    
    if (!error) adminState.references = data || [];
  } catch (e) {
    adminState.references = [];
  }
}

// Kullanıcı başına kayıt sayıları: journal trade'leri, backtest hesapları ve backtest trade'leri.
// Adminler bu tabloların tüm satırlarını RLS üzerinden okuyabiliyor (is_admin()); yalnız user_id
// (ve hesaplar için is_active) çekilip istemcide sayılıyor. loadUsers sık çağrıldığı için (realtime,
// 2 dk yoklama) bu ayrı tutuluyor: Kullanıcılar sekmesi açılınca ve Yenile'ye basınca, en çok dakikada bir.
var USER_STATS_TTL_MS = 60 * 1000;
var _userStatsPromise = null;

async function loadUserActivityStats(force) {
  var cur = adminState.userStats;
  if (!force && cur && (Date.now() - cur.loadedAt) < USER_STATS_TTL_MS) return cur;
  if (_userStatsPromise) return _userStatsPromise;

  _userStatsPromise = (async function() {
    var res = await Promise.all([
      adminFetchAll('trades', 'user_id', 'id', true),
      adminFetchAll('backtest_accounts', 'user_id,is_active', 'id', true),
      adminFetchAll('backtest_account_trades', 'user_id', 'id', true)
    ]);
    var byUser = {};
    function row(uid) {
      if (!byUser[uid]) byUser[uid] = { trades: 0, btAccounts: 0, btAccountsAll: 0, btTrades: 0 };
      return byUser[uid];
    }
    var ok = { trades: !res[0].error, btAccounts: !res[1].error, btTrades: !res[2].error };
    (res[0].data || []).forEach(function(r) { if (r.user_id) row(r.user_id).trades++; });
    (res[1].data || []).forEach(function(r) {
      if (!r.user_id) return;
      var s = row(r.user_id);
      s.btAccountsAll++;
      if (r.is_active) s.btAccounts++;
    });
    (res[2].data || []).forEach(function(r) { if (r.user_id) row(r.user_id).btTrades++; });
    res.forEach(function(r) { if (r.error) console.error('Kullanıcı istatistikleri alınamadı:', r.error); });

    var stats = { byUser: byUser, ok: ok, loadedAt: Date.now() };
    // Hepsi başarısızsa önbelleğe alma; bir sonraki açılışta yeniden denensin
    if (ok.trades || ok.btAccounts || ok.btTrades) adminState.userStats = stats;
    return stats;
  })();

  try {
    return await _userStatsPromise;
  } finally {
    _userStatsPromise = null;
  }
}

function refreshUserActivityStats(force) {
  return loadUserActivityStats(force).then(function() {
    if (typeof renderUsersTable === 'function') renderUsersTable();
  }).catch(function(e) {
    console.error('Kullanıcı istatistikleri yüklenemedi:', e);
  });
}

function userStatCell(stats, uid, key) {
  if (!stats) return '<span class="stat-num loading">…</span>';
  if (!stats.ok[key]) return '<span class="stat-num">—</span>';
  var s = stats.byUser[uid];
  var n = s ? s[key] : 0;
  var title = '';
  if (key === 'btAccounts' && s && s.btAccountsAll !== s.btAccounts) {
    title = ' title="' + s.btAccounts + ' aktif, ' + (s.btAccountsAll - s.btAccounts) + ' pasif"';
    return '<span class="stat-num' + (n ? '' : ' zero') + '"' + title + '>' + n +
      '<small> / ' + s.btAccountsAll + '</small></span>';
  }
  return '<span class="stat-num' + (n ? '' : ' zero') + '">' + n.toLocaleString('tr-TR') + '</span>';
}

// Sıralanabilir sütunlar (başlığa tıklayınca: çoktan aza / en yeni → tersi → kapalı)
var USER_SORT_KEYS = { trades: 'Trade', btAccounts: 'BT Hesap', btTrades: 'BT Trade', lastActive: 'Son Aktif' };

function userLastActiveMs(u) {
  var t = u.last_active ? new Date(u.last_active).getTime() : NaN;
  return isNaN(t) ? 0 : t;
}

function sortUsersByStat(list, stats, sort) {
  if (!sort) return list;
  if (sort.key !== 'lastActive' && !stats) return list;
  var dir = sort.dir === 'asc' ? 1 : -1;
  return list.slice().sort(function(a, b) {
    var va, vb;
    if (sort.key === 'lastActive') {
      va = userLastActiveMs(a);
      vb = userLastActiveMs(b);
    } else {
      var sa = stats.byUser[a.id], sb2 = stats.byUser[b.id];
      va = sa ? sa[sort.key] : 0;
      vb = sb2 ? sb2[sort.key] : 0;
    }
    return (va - vb) * dir;
  });
}

// "3 dk önce", "5 saat önce", "Dün", "12 gün önce"; 30 günden eskiyse tarih. Tam zaman title'da.
function lastActiveCell(u, now) {
  var t = userLastActiveMs(u);
  if (!t) return '<span class="last-active never">Hiç</span>';
  var diff = Math.max(0, now - t);
  var min = Math.floor(diff / 60000);
  var text;
  if (min < 1) text = 'Az önce';
  else if (min < 60) text = min + ' dk önce';
  else if (min < 24 * 60) text = Math.floor(min / 60) + ' saat önce';
  else {
    var days = Math.floor(min / (24 * 60));
    text = days === 1 ? 'Dün' : (days < 30 ? days + ' gün önce' : formatDate(u.last_active));
  }
  var cls = min < 24 * 60 ? ' recent' : (min > 30 * 24 * 60 ? ' stale' : '');
  return '<span class="last-active' + cls + '" title="' + escapeHtml(formatDateFull(u.last_active)) + '">' + text + '</span>';
}

function filterUsers(term) {
  if (!term) return adminState.users;
  var t = term.toLowerCase();
  return adminState.users.filter(function(u) {
    return (u.email || '').toLowerCase().indexOf(t) !== -1 ||
      (u.id || '').toLowerCase().indexOf(t) !== -1 ||
      (u.username || '').toLowerCase().indexOf(t) !== -1;
  });
}

async function renderUsersTable() {
  var container = document.getElementById('users-table-container');
  if (!container) return;

  var term = '';
  var searchInput = document.getElementById('user-search');
  if (searchInput) term = searchInput.value || '';

  var stats = adminState.userStats || null;
  var sort = adminState.userSort || null;
  var filtered = sortUsersByStat(filterUsers(term), stats, sort);
  var countEl = document.getElementById('user-count');
  if (countEl) countEl.textContent = filtered.length;

  var now = new Date();
  var ACTIVE_WINDOW_MS = 10 * 60 * 1000;

  var rows = filtered.map(function(u) {
    var online = u.last_active && (now - new Date(u.last_active)) < ACTIVE_WINDOW_MS;
    var role = (u.user_metadata && u.user_metadata.role) === 'admin' ? 'admin' : 'user';
    var isPro = u.plan === 'premium';
    var expiresAt = u.plan_expires_at ? new Date(u.plan_expires_at) : null;
    var isExpired = isPro && expiresAt && now > expiresAt;
    var proActive = isPro && !isExpired;

    var expiryText = '—';
    var expiryClass = '';
    if (isPro && expiresAt) {
      if (isExpired) {
        expiryText = 'Süresi doldu';
        expiryClass = 'expired';
      } else {
        var daysLeft = Math.ceil((expiresAt - now) / (1000 * 60 * 60 * 24));
        expiryText = daysLeft + ' gün';
        if (daysLeft < 3) expiryClass = 'soon';
      }
    }

    return '<tr>' +
      '<td><span class="id-chip">' + escapeHtml((u.id || '').slice(0, 8)) + '…</span></td>' +
      '<td><div class="cell-user"><div class="mini-avatar">' + avatarMarkup(u.avatar_url, u.username) + '</div>' +
        '<span class="name">' + escapeHtml(u.username || '—') + '</span></div></td>' +
      '<td class="muted">' + escapeHtml(u.email || '—') + '</td>' +
      '<td><span class="plan-badge-user ' + (proActive ? 'pro' : 'free') + '"><span class="dot"></span>' + (proActive ? 'Pro' : 'Free') + '</span></td>' +
      '<td><span class="expiry-text ' + expiryClass + '">' + expiryText + '</span></td>' +
      '<td class="muted nowrap">' + (proActive && expiresAt ? formatDate(expiresAt) : '—') + '</td>' +
      '<td class="muted nowrap">' + formatDate(u.created_at) + '</td>' +
      '<td class="num">' + userStatCell(stats, u.id, 'trades') + '</td>' +
      '<td class="num">' + userStatCell(stats, u.id, 'btAccounts') + '</td>' +
      '<td class="num">' + userStatCell(stats, u.id, 'btTrades') + '</td>' +
      '<td>' + (online ? '<span class="status-online">Aktif</span>' : '<span class="status-offline">Çevrimdışı</span>') + '</td>' +
      '<td class="nowrap">' + lastActiveCell(u, now) + '</td>' +
      '<td><span class="role-badge role-' + role + '">' + (role === 'admin' ? 'Admin' : 'User') + '</span></td>' +
      '<td class="right"><div class="table-action-btns"><button type="button" class="btn btn-ghost btn-sm" data-notify-user="' + escapeHtml(u.id) + '" data-notify-name="' + escapeHtml(u.username || u.email || '') + '">Bildirim</button></div></td>' +
    '</tr>';
  }).join('');

  function sortHead(key, cls) {
    var active = sort && sort.key === key;
    var arrow = active ? (sort.dir === 'asc' ? ' ↑' : ' ↓') : '';
    return '<th' + (cls ? ' class="' + cls + '"' : '') + '><button type="button" class="th-sort' + (active ? ' active' : '') + '" data-user-sort="' + key + '"' +
      ' aria-label="' + USER_SORT_KEYS[key] + ' sütununa göre sırala">' + USER_SORT_KEYS[key] + arrow + '</button></th>';
  }
  var statHeads = sortHead('trades', 'num') + sortHead('btAccounts', 'num') + sortHead('btTrades', 'num');

  container.innerHTML =
    '<div class="table-wrap"><div class="table-scroll"><table class="ww-table">' +
      '<thead><tr><th>ID</th><th>Kullanıcı</th><th>E-posta</th><th>Plan</th><th>Kalan Süre</th><th>Bitiş Tarihi</th><th>Kayıt</th>' + statHeads + '<th>Durum</th>' + sortHead('lastActive') + '<th>Rol</th><th class="right">İşlem</th></tr></thead>' +
      '<tbody>' + (rows || '<tr><td colspan="14" class="empty-cell"><div class="empty-state">Kullanıcı bulunamadı.</div></td></tr>') + '</tbody>' +
    '</table></div></div>';

  // Satır içi onclick yerine tek olay dinleyicisi (kimlik/ad değerleri HTML'e gömülmez)
  container.onclick = function(e) {
    var sortBtn = e.target.closest('[data-user-sort]');
    if (sortBtn) {
      var key = sortBtn.getAttribute('data-user-sort');
      var cur = adminState.userSort;
      if (!cur || cur.key !== key) adminState.userSort = { key: key, dir: 'desc' };
      else if (cur.dir === 'desc') adminState.userSort = { key: key, dir: 'asc' };
      else adminState.userSort = null;
      renderUsersTable();
      return;
    }
    var btn = e.target.closest('[data-notify-user]');
    if (btn && typeof window.openNotificationModal === 'function') {
      window.openNotificationModal(btn.getAttribute('data-notify-user'), btn.getAttribute('data-notify-name'));
    }
  };
}

var ADMIN_SOCIAL_ICONS = {
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="5"/><line x1="17" y1="7" x2="17.01" y2="7"/>',
  twitter: '<path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/>',
  youtube: '<path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>'
};
var ADMIN_SOCIAL_LABELS = { instagram: 'Instagram', twitter: 'Twitter / X', youtube: 'YouTube', linkedin: 'LinkedIn' };

function renderReferencesTable() {
  var container = document.getElementById('references-table-container');
  if (!container) return;

  var countEl = document.getElementById('ref-count');
  if (countEl) countEl.textContent = adminState.references.length;

  var rows = adminState.references.map(function(r) {
    var socials = Object.keys(ADMIN_SOCIAL_ICONS).filter(function(key) { return r[key]; }).map(function(key) {
      return '<span title="' + ADMIN_SOCIAL_LABELS[key] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + ADMIN_SOCIAL_ICONS[key] + '</svg></span>';
    }).join('');

    var img = safeUrl(r.image_url) || 'https://placehold.co/40x40?text=?';
    var id = escapeHtml(r.id);

    return '<tr>' +
      '<td><div class="mini-avatar lg"><img src="' + img + '" alt="" loading="lazy" referrerpolicy="no-referrer"></div></td>' +
      '<td><div class="name">' + escapeHtml(r.name) + '</div><div class="muted">' + escapeHtml(r.title || '—') + '</div></td>' +
      '<td><div class="social-icons">' + (socials || '<span>—</span>') + '</div></td>' +
      '<td>' + (r.is_active ? '<span class="status-pill approved">Aktif</span>' : '<span class="status-pill">Pasif</span>') + '</td>' +
      '<td class="right"><div class="table-action-btns">' +
        '<button type="button" class="btn btn-ghost btn-sm" data-ref-edit="' + id + '">' +
          '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>Düzenle</button>' +
        '<button type="button" class="btn btn-danger btn-sm" data-ref-delete="' + id + '">' +
          '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>Sil</button>' +
      '</div></td>' +
    '</tr>';
  }).join('');

  container.innerHTML =
    '<div class="table-wrap"><div class="table-scroll"><table class="ww-table">' +
      '<thead><tr><th>Fotoğraf</th><th>Kişi / Kurum</th><th>Sosyal</th><th>Durum</th><th class="right">İşlem</th></tr></thead>' +
      '<tbody>' + (rows || '<tr><td colspan="5" class="empty-cell"><div class="empty-state">Henüz referans eklenmemiş.</div></td></tr>') + '</tbody>' +
    '</table></div></div>';

  container.onclick = function(e) {
    var edit = e.target.closest('[data-ref-edit]');
    if (edit) { window.editReference(edit.getAttribute('data-ref-edit')); return; }
    var del = e.target.closest('[data-ref-delete]');
    if (del) window.deleteReference(del.getAttribute('data-ref-delete'));
  };
}

function openReferenceModal(ref) {
  ref = ref || null;
  var m = document.getElementById('ref-modal');
  if (!m) return;
  
  var idEl = document.getElementById('ref-id');
  var nameEl = document.getElementById('ref-name');
  var titleEl = document.getElementById('ref-title');
  var descEl = document.getElementById('ref-desc');
  var orderEl = document.getElementById('ref-order');
  var activeEl = document.getElementById('ref-active');
  var instaEl = document.getElementById('ref-insta');
  var twitterEl = document.getElementById('ref-twitter');
  var youtubeEl = document.getElementById('ref-youtube');
  var linkedinEl = document.getElementById('ref-linkedin');
  var previewEl = document.getElementById('ref-image-preview-img');
  var imageEl = document.getElementById('ref-image');
  var titleModalEl = document.getElementById('ref-modal-title');
  
  if (idEl) idEl.value = ref && ref.id ? ref.id : '';
  if (nameEl) nameEl.value = ref && ref.name ? ref.name : '';
  if (titleEl) titleEl.value = ref && ref.title ? ref.title : '';
  if (descEl) descEl.value = ref && ref.description ? ref.description : '';
  if (orderEl) orderEl.value = ref && ref.display_order !== undefined ? ref.display_order : 0;
  if (activeEl) activeEl.value = (ref && ref.is_active !== undefined) ? String(ref.is_active) : 'true';
  if (instaEl) instaEl.value = ref && ref.instagram ? ref.instagram : '';
  if (twitterEl) twitterEl.value = ref && ref.twitter ? ref.twitter : '';
  if (youtubeEl) youtubeEl.value = ref && ref.youtube ? ref.youtube : '';
  if (linkedinEl) linkedinEl.value = ref && ref.linkedin ? ref.linkedin : '';
  if (previewEl) previewEl.src = ref && ref.image_url ? ref.image_url : 'https://placehold.co/64x64?text=Photo';
  if (imageEl) imageEl.value = ref && ref.image_url ? ref.image_url : '';
  if (titleModalEl) titleModalEl.textContent = ref ? 'Referans Düzenle' : 'Yeni Referans Ekle';
  m.classList.add('open');
  adminState.currentImageFile = null;
}

function closeReferenceModal() {
  var m = document.getElementById('ref-modal');
  if (m) m.classList.remove('open');
  adminState.currentImageFile = null;
}

async function uploadImage(file) {
  if (!file) return null;
  try {
    var client = getSbClient();
    if (!client) return null;
    var ext = (file.name.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'png';
    var path = 'references/' + Date.now() + '_' + Math.random().toString(36).slice(2, 9) + '.' + ext;
    var { error } = await client.storage.from('references-images').upload(path, file);
    if (error) {
      console.warn('uploadImage hatası:', error);
      return null;
    }
    var publicUrl = client.storage.from('references-images').getPublicUrl(path).data.publicUrl;
    return publicUrl;
  } catch(e) {
    return null;
  }
}

async function saveReference() {
  var idEl = document.getElementById('ref-id');
  var id = idEl ? idEl.value : '';
  var imageEl = document.getElementById('ref-image');
  var imageUrl = imageEl ? imageEl.value : '';
  
  // ⭐ XSS/URL INJECTION KORUMASI - sadece http(s) URL kabul et
  var urlFields = ['instagram', 'twitter', 'youtube', 'linkedin'];
  for (var ui = 0; ui < urlFields.length; ui++) {
    var fieldId = 'ref-' + urlFields[ui];
    var el = document.getElementById(fieldId);
    if (el) {
      var v = el.value.trim();
      if (v && !/^https?:\/\//i.test(v)) {
        if (typeof showToast === 'function') showToast('Sadece http(s) URL kabul edilir: ' + urlFields[ui], 'error');
        return;
      }
    }
  }
  
  if (adminState.currentImageFile) {
    var url = await uploadImage(adminState.currentImageFile);
    if (!url) {
      if (typeof showToast === 'function') showToast('Resim yüklenemedi, lütfen tekrar deneyin.', 'error');
      return;
    }
    imageUrl = url;
  }
  
  var nameEl = document.getElementById('ref-name');
  var titleEl = document.getElementById('ref-title');
  var descEl = document.getElementById('ref-desc');
  var orderEl = document.getElementById('ref-order');
  var activeEl = document.getElementById('ref-active');
  var instaEl = document.getElementById('ref-insta');
  var twitterEl = document.getElementById('ref-twitter');
  var youtubeEl = document.getElementById('ref-youtube');
  var linkedinEl = document.getElementById('ref-linkedin');
  
  var payload = {
    name: nameEl ? nameEl.value.trim() : '',
    title: titleEl ? titleEl.value.trim() : '',
    description: descEl ? descEl.value.trim() : '',
    image_url: imageUrl,
    display_order: parseInt(orderEl ? orderEl.value : 0) || 0,
    is_active: activeEl ? activeEl.value === 'true' : true,
    instagram: instaEl ? instaEl.value.trim() : '',
    twitter: twitterEl ? twitterEl.value.trim() : '',
    youtube: youtubeEl ? youtubeEl.value.trim() : '',
    linkedin: linkedinEl ? linkedinEl.value.trim() : ''
  };
  
  if (!payload.name) {
    if (typeof showToast === 'function') showToast('İsim alanı zorunludur!', 'error');
    return;
  }

  var client = getSbClient();
  if (!client) {
    if (typeof showToast === 'function') showToast('Veritabanı bağlantısı yok!', 'error');
    return;
  }

  var result;
  if (id) {
    result = await client.from('references').update(payload).eq('id', id);
  } else {
    result = await client.from('references').insert([payload]);
  }

  if (result && result.error) {
    if (typeof showToast === 'function') showToast('Kayıt hatası: ' + result.error.message, 'error');
    return;
  }
  
  if (typeof showToast === 'function') showToast(id ? 'Referans güncellendi!' : 'Referans eklendi!');
  closeReferenceModal();
  await loadReferences();
  renderReferencesTable();
}

function editReference(id) {
  var ref = (adminState.references || []).find(function(r) { return String(r.id) === String(id); });
  if (ref) openReferenceModal(ref);
}

async function deleteReference(id) {
  if (!(await adminConfirm('Bu referansı silmek istediğinizden emin misiniz?'))) return;
  var client = getSbClient();
  if (!client) {
    if (typeof showToast === 'function') showToast('Veritabanı bağlantısı yok!', 'error');
    return;
  }
  var { error } = await client.from('references').delete().eq('id', id);
  if (error) {
    if (typeof showToast === 'function') showToast('Silme hatası: ' + error.message, 'error');
    return;
  }
  if (typeof showToast === 'function') showToast('Referans silindi!');
  await loadReferences();
  renderReferencesTable();
}

function initReferenceModal() {
  var modalEl = document.getElementById('ref-modal');
  if (!modalEl) return;
  // Bayrak window'da değil modal düğümünde tutulur: SPA'da sayfaya tekrar girilince
  // DOM yenilenir ve düğmelerin dinleyicileri yeniden bağlanmalıdır
  if (modalEl.dataset.bound === '1') return;
  modalEl.dataset.bound = '1';

  var uploadBtn = document.getElementById('upload-image-btn');
  if (uploadBtn) {
    uploadBtn.addEventListener('click', function() {
      var fileInput = document.getElementById('ref-image-file');
      if (fileInput) fileInput.click();
    });
  }

  var fileInput = document.getElementById('ref-image-file');
  if (fileInput) {
    fileInput.addEventListener('change', function(e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      if (!f.type.startsWith('image/')) {
        if (typeof showToast === 'function') showToast('Geçerli bir resim seçin!', 'error');
        return;
      }
      if (f.size > 2 * 1024 * 1024) {
        if (typeof showToast === 'function') showToast('Resim 2MB\'dan küçük olmalı!', 'error');
        return;
      }
      var r = new FileReader();
      r.onload = function(ev) {
        var preview = document.getElementById('ref-image-preview-img');
        if (preview) preview.src = ev.target.result;
      };
      r.readAsDataURL(f);
      adminState.currentImageFile = f;
    });
  }

  var removeImageBtn = document.getElementById('remove-image-btn');
  if (removeImageBtn) {
    removeImageBtn.addEventListener('click', function() {
      var preview = document.getElementById('ref-image-preview-img');
      if (preview) preview.src = 'https://placehold.co/64x64?text=Photo';
      var refImage = document.getElementById('ref-image');
      if (refImage) refImage.value = '';
      adminState.currentImageFile = null;
    });
  }

  var cancelRefBtn = document.getElementById('cancel-ref-btn');
  if (cancelRefBtn) cancelRefBtn.addEventListener('click', closeReferenceModal);
  
  var saveRefBtn = document.getElementById('save-ref-btn');
  if (saveRefBtn) saveRefBtn.addEventListener('click', saveReference);
  
  var closeRefModal = document.getElementById('close-ref-modal');
  if (closeRefModal) closeRefModal.addEventListener('click', closeReferenceModal);
  
  var refModal = document.getElementById('ref-modal');
  if (refModal) {
    refModal.addEventListener('click', function(e) {
      if (e.target.id === 'ref-modal') closeReferenceModal();
    });
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReferenceModal);
  } else {
    initReferenceModal();
  }
}

// ============================================================
// REFERANS KODLARI (REFERRAL CODES)
// ============================================================
async function loadReferralCodes() {
  var client = getSbClient();
  if (!client) return;
  try {
    var { data, error } = await client
      .from('referral_codes')
      .select('*, user_profiles(email)')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    adminState.referralCodes = data || [];
  } catch (e) {
    console.error('loadReferralCodes hatası:', e);
  }
}

function referralCodeById(id) {
  var row = (adminState.referralCodes || []).find(function(c) { return String(c.id) === String(id); });
  return row ? row.code : null;
}

// Kart ödemesi (Creem) indirimini koda eşitler: kod pasif/silinmişse Creem'deki indirim kaldırılır, aksi halde
// yüzde ve son kullanma tarihi güncellenir (creem-discount-sync). Başarısız olursa kod işlemi geri alınmaz, admin uyarılır.
async function syncCreemDiscounts(codes) {
  codes = (codes || []).map(function(c) { return String(c || '').trim().toUpperCase(); }).filter(Boolean);
  if (!codes.length) return;
  try {
    var client = getSbClient();
    var sessionRes = client ? await client.auth.getSession() : null;
    var session = sessionRes && sessionRes.data && sessionRes.data.session;
    if (!session || !window.SUPABASE_URL) throw new Error('oturum yok');
    var res = await fetch(window.SUPABASE_URL + '/functions/v1/creem-discount-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + session.access_token, 'apikey': window.SUPABASE_ANON_KEY || '' },
      body: JSON.stringify({ codes: codes })
    });
    var data = await res.json().catch(function() { return null; });
    if (!res.ok || !data || !data.ok) throw new Error((data && (data.error || JSON.stringify(data.results))) || ('HTTP ' + res.status));
  } catch (e) {
    console.warn('Creem indirimi eşitlenemedi:', codes, e);
    if (typeof showToast === 'function') showToast('Kod kaydedildi ama kart (Creem) indirimi eşitlenemedi: ' + (e.message || e), 'warning');
  }
}

async function deleteReferralCode(id) {
  var client = getSbClient();
  if (!client) return false;
  try {
    var code = referralCodeById(id);
    var { error } = await client.from('referral_codes').delete().eq('id', id);
    if (error) throw error;
    await syncCreemDiscounts([code]);
    await loadReferralCodes();
    return true;
  } catch (e) {
    console.error('deleteReferralCode hatası:', e);
    if (typeof showToast === 'function') showToast('Silinemedi: ' + e.message, 'error');
    return false;
  }
}

async function toggleReferralCodeStatus(id, newStatus) {
  var client = getSbClient();
  if (!client) return false;
  try {
    var { error } = await client.from('referral_codes').update({ is_active: newStatus }).eq('id', id);
    if (error) throw error;
    await syncCreemDiscounts([referralCodeById(id)]);
    await loadReferralCodes();
    return true;
  } catch (e) {
    console.error('toggleReferralCodeStatus hatası:', e);
    if (typeof showToast === 'function') showToast('Güncellenemedi: ' + e.message, 'error');
    return false;
  }
}

async function saveReferralCode(id, payload) {
  var client = getSbClient();
  if (!client) return false;
  try {
    var previousCode = id ? referralCodeById(id) : null;
    if (id) {
      var { error } = await client.from('referral_codes').update(payload).eq('id', id);
      if (error) throw error;
      if (typeof showToast === 'function') showToast('Kod güncellendi', 'success');
    } else {
      var { error: e2 } = await client.from('referral_codes').insert([payload]);
      if (e2) throw e2;
      if (typeof showToast === 'function') showToast('Kod eklendi', 'success');
    }
    // Kodun adı değiştiyse eski adın Creem indirimi de kaldırılır
    await syncCreemDiscounts([payload && payload.code, previousCode]);
    await loadReferralCodes();
    return true;
  } catch (e) {
    console.error('saveReferralCode hatası:', e);
    if (typeof showToast === 'function') showToast('Kaydedilemedi: ' + e.message, 'error');
    return false;
  }
}

// Payment Settings
async function loadPaymentSettings() {
  var client = getSbClient();
  if (!client) return null;
  try {
    var { data, error } = await client.from('system_settings').select('value').eq('key', 'payment_settings').single();
    if (error) return null;
    return data.value;
  } catch (e) {
    return null;
  }
}

async function savePaymentSettings(payload) {
  var client = getSbClient();
  if (!client) return false;
  try {
    payload = payload || {};
    payload.monthly_price_usd = 12;
    payload.yearly_price_usd = 99;
    payload.yearly_discount_percent = 31;
    payload.days_per_monthly = 30;
    payload.days_per_yearly = 365;

    // 1. payment_settings tablosunu güncelle (tüm detaylı ayarlar)
    var { error: err1 } = await client.from('system_settings').upsert({ 
      key: 'payment_settings', 
      value: payload,
      updated_at: new Date().toISOString()
    });
    if (err1) throw err1;

    // 2. prices tablosunu da senkronize et (get_prices RPC'si ve anasayfa/fiyat modülü burayı okur)
    var pricesPayload = {
      monthly: payload.monthly_price_usd,
      yearly: payload.yearly_price_usd,
      currency: 'USD',
      discount: { yearly: payload.yearly_discount_percent || 0, promo: 0 },
      paymentMethods: ['BTC', 'LTC']
    };
    
    var { error: err2 } = await client.from('system_settings').upsert({ 
      key: 'prices', 
      value: pricesPayload,
      updated_at: new Date().toISOString()
    });
    if (err2) {
      console.warn('prices key upsert uyarısı:', err2);
    }

    // 3. Güvence: set_prices RPC'sini de çağır (yetkili admin ise tetikler)
    try {
      await client.rpc('set_prices', {
        p_monthly: payload.monthly_price_usd,
        p_yearly: payload.yearly_price_usd,
        p_currency: 'USD',
        p_discount_yearly: payload.yearly_discount_percent || 0,
        p_payment_methods: ['BTC', 'LTC']
      });
    } catch(rpcErr) {
      console.warn('set_prices RPC uyarısı (upsert yeterlidir):', rpcErr);
    }

    // 4. Tarayıcı önbelleğini (localStorage) ve açık sekmeleri anında senkronize et
    try {
      localStorage.setItem('ww_monthly_price', payload.monthly_price_usd.toString());
      localStorage.setItem('ww_yearly_price', payload.yearly_price_usd.toString());
      if (typeof window.setMonthlyPrice === 'function') window.setMonthlyPrice(payload.monthly_price_usd);
      if (typeof window.setYearlyPrice === 'function') window.setYearlyPrice(payload.yearly_price_usd);
      if (typeof window.updateHomePrices === 'function') window.updateHomePrices();
    } catch (storageErr) {}

    if (typeof showToast === 'function') showToast('Fiyat ayarları başarıyla kaydedildi!', 'success');
    return true;
  } catch (e) {
    console.error('savePaymentSettings hatası:', e);
    if (typeof showToast === 'function') showToast('Hata: ' + e.message, 'error');
    return false;
  }
}

window.loadUsers = loadUsers;
window.loadPayments = loadPayments;
window.loadReferences = loadReferences;
window.filterUsers = filterUsers;
window.renderUsersTable = renderUsersTable;
window.loadUserActivityStats = loadUserActivityStats;
window.refreshUserActivityStats = refreshUserActivityStats;
window.renderReferencesTable = renderReferencesTable;
window.openReferenceModal = openReferenceModal;
window.closeReferenceModal = closeReferenceModal;
window.initReferenceModal = initReferenceModal;
window.saveReference = saveReference;
window.editReference = editReference;
window.deleteReference = deleteReference;
window.uploadImage = uploadImage;
window.loadReferralCodes = loadReferralCodes;
window.deleteReferralCode = deleteReferralCode;
window.toggleReferralCodeStatus = toggleReferralCodeStatus;
window.saveReferralCode = saveReferralCode;
window.loadPaymentSettings = loadPaymentSettings;
window.savePaymentSettings = savePaymentSettings;

// ============================================================
// PAYOUT REQUESTS (ÇEKİM TALEPLERİ)
// ============================================================

async function loadPayoutRequests() {
  try {
    var client = getSbClient();
    if (!client) {
      adminState.payouts = [];
      return [];
    }

    if (!adminState.users || adminState.users.length === 0) {
      if (typeof loadUsers === 'function') await loadUsers();
    }

    var { data, error } = await client
      .from('payout_requests')
      .select('*, user_profiles:user_id(email, username, avatar_url)')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('payout_requests joined query warning, trying fallback select:', error);
      var { data: simpleData, error: simpleErr } = await client
        .from('payout_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (simpleErr) throw simpleErr;

      // Manuel user_profiles match if available in adminState.users
      var usersMap = {};
      (adminState.users || []).forEach(function(u) {
        usersMap[u.id] = { email: u.email, username: u.username, avatar_url: u.avatar_url };
      });

      data = (simpleData || []).map(function(item) {
        return Object.assign({}, item, {
          user_profiles: usersMap[item.user_id] || null
        });
      });
    }

    adminState.payouts = data || [];
    wwLog.log('💸 [Admin] ' + adminState.payouts.length + ' para çekme talebi yüklendi.');
    return adminState.payouts;
  } catch (e) {
    console.error('loadPayoutRequests error:', e);
    adminState.payouts = [];
    return [];
  }
}

async function processPayoutRequest(id, status, adminNote) {
  try {
    var client = getSbClient();
    if (!client) throw new Error('Veritabanı bağlantısı kurulamadı');

    var rpcSuccess = false;
    var rpcMissing = false;
    var { data, error } = await client.rpc('admin_process_payout', {
      p_id: id,
      p_status: status,
      p_admin_note: adminNote || ''
    });
    if (!error && data && data.success === false) {
      // İş kuralı reddi (ör. talep zaten işlenmiş): doğrudan tabloya yazarak ATLATILMAZ, admin'e gösterilir
      throw new Error(data.error || 'İşlem reddedildi.');
    }
    if (!error) {
      rpcSuccess = true;
    } else {
      // Yalnızca RPC hiç yoksa (eski veritabanı) doğrudan güncellemeye düşülür
      rpcMissing = error.code === 'PGRST202' || error.code === '42883';
      if (!rpcMissing) throw error;
      console.warn('admin_process_payout RPC bulunamadı, doğrudan güncelleme yapılacak:', error);
    }

    if (!rpcSuccess && rpcMissing) {
      var updatePayload = {
        status: status,
        admin_note: adminNote || null,
        updated_at: new Date().toISOString()
      };
      var { error: updateErr } = await client
        .from('payout_requests')
        .update(updatePayload)
        .eq('id', id);

      if (updateErr) throw updateErr;
    }

    // Bildirim gönderme (opsiyonel)
    try {
      var payoutItem = (adminState.payouts || []).find(function(p) { return String(p.id) === String(id); });
      var targetUserId = payoutItem ? payoutItem.user_id : null;
      if (targetUserId) {
        var notifType = status === 'approved' ? 'success' : 'warning';
        var notifTitle = status === 'approved' ? 'Para Çekme Talebiniz Ödendi' : 'Para Çekme Talebiniz Reddedildi';
        var notifMsg = status === 'approved'
          ? (adminNote ? ('Ödeme tamamlandı. Ref/TxID: ' + adminNote) : 'Para çekme talebiniz onaylandı ve cüzdanınıza transfer edildi.')
          : (adminNote ? ('Çekim talebiniz reddedildi. Gerekçe: ' + adminNote) : 'Para çekme talebiniz reddedildi ve bakiye hesabınıza iade edildi.');

        await client.from('notifications').insert([{
          user_id: targetUserId,
          type: notifType,
          // notifications tablosu title_key/message_key kolonlarını kullanır (title/message kolonu yok); çeviri
          // anahtarı bulunamayınca navbar anahtarın kendisini (yani bu düz metni) gösterir.
          title_key: notifTitle,
          message_key: notifMsg,
          meta_data: { payout_id: id, status: status, note: adminNote || '' },
          is_read: false,
          created_at: new Date().toISOString()
        }]);
      }
    } catch (notifErr) {
      console.warn('Payout bildirimi tablosuna eklenemedi:', notifErr);
    }

    if (typeof showToast === 'function') {
      showToast(status === 'approved' ? 'Talep onaylandı ve ödendi olarak işaretlendi!' : 'Talep reddedildi.', 'success');
    }

    await loadPayoutRequests();
    if (typeof renderPayoutsTable === 'function') renderPayoutsTable();
    return true;
  } catch (e) {
    console.error('processPayoutRequest hatası:', e);
    if (typeof showToast === 'function') {
      showToast('İşlem tamamlanamadı: ' + (e.message || e), 'error');
    }
    // Eski/bayat ekran yüzünden reddedildiyse admin gerçek durumu görsün
    try { await loadPayoutRequests(); if (typeof renderPayoutsTable === 'function') renderPayoutsTable(); } catch (refreshErr) {}
    return false;
  }
}

window.loadPayoutRequests = loadPayoutRequests;
window.processPayoutRequest = processPayoutRequest;

// ============================================================
// PARTNER BAŞVURULARI YÖNETİMİ
// ============================================================

async function loadPartnerApplications() {
  try {
    var client = getSbClient();
    if (!client) return [];

    if (!adminState.users || adminState.users.length === 0) {
      if (typeof loadUsers === 'function') await loadUsers();
    }

    var usersMap = {};
    (adminState.users || []).forEach(function(u) {
      usersMap[u.id] = { email: u.email, username: u.username };
    });

    var { data, error } = await client
      .from('partner_applications')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('loadPartnerApplications error:', error);
      adminState.partnerApplications = [];
      return [];
    }

    var apps = (data || []).map(function(item) {
      return Object.assign({}, item, {
        user: usersMap[item.user_id] || { email: 'Bilinmeyen Kullanıcı', username: '—' }
      });
    });

    adminState.partnerApplications = apps;
    wwLog.log('🤝 [Admin] ' + apps.length + ' partner başvurusu yüklendi.');
    return apps;
  } catch (e) {
    console.error('loadPartnerApplications error:', e);
    adminState.partnerApplications = [];
    return [];
  }
}

// Sayı alanı: geçerli sayıysa (0 DAHİL) kullanılır, aksi halde varsayılan. Eskiden `parseFloat(x) || 10` gibi
// ifadeler bilinçli girilen 0'ı (ör. promosyon kodu için %0 komisyon) varsayılana (%10 / $4 / $25) çeviriyordu.
function adminNumOr(value, fallback, min, max) {
  var n = parseFloat(value);
  if (!isFinite(n)) return fallback;
  if (min !== undefined && n < min) return fallback;
  if (max !== undefined && n > max) return fallback;
  return n;
}
window.adminNumOr = adminNumOr;

async function reviewPartnerApplication(appId, status, adminNote, code, discount, commission, commissionYearly) {
  try {
    var client = getSbClient();
    if (!client) throw new Error('Veritabanı bağlantısı yok');

    var discountPct = adminNumOr(discount, 10, 0, 100);
    var commMonthly = adminNumOr(commission, 2.4, 0);
    var commYearly = adminNumOr(commissionYearly, 20, 0);

    // Yıllık komisyonu da alan güncel RPC: review_partner_application (parametre adı p_app_id).
    // (Eskiden olmayan "admin_review_partner_application(p_application_id, ..., p_commission_yearly)" çağrılıyordu;
    // imza eşleşmediği için her onay, hataları yutan atomik OLMAYAN yedek yola düşüyordu.)
    var rpcOk = false;
    var rpcData = null;
    var rpcMissing = false;
    var { data: rpcRes, error: rpcErr } = await client.rpc('review_partner_application', {
      p_app_id: appId,
      p_status: status,
      p_admin_note: adminNote || '',
      p_code: code || null,
      p_discount: discountPct,
      p_commission: commMonthly,
      p_commission_yearly: commYearly
    });
    rpcData = rpcRes;
    if (!rpcErr && rpcRes && rpcRes.success === false) {
      // İş kuralı reddi (başvuru bulunamadı, kod eksik...): yedek yolla atlatılmaz, admin'e gösterilir
      throw new Error(rpcRes.error || 'Başvuru işlenemedi.');
    }
    if (!rpcErr && rpcRes && rpcRes.success) {
      rpcOk = true;
    } else if (rpcErr) {
      rpcMissing = rpcErr.code === 'PGRST202' || rpcErr.code === '42883';
      if (!rpcMissing) throw rpcErr;
      console.warn('review_partner_application RPC bulunamadı, doğrudan güncelleme yapılacak:', rpcErr);
    } else {
      // Hata yok ama beklenen {success:true} cevabı da yok: işlendiğini varsayma
      throw new Error('Başvuru işlenemedi (sunucudan beklenmeyen cevap).');
    }

    if (!rpcOk && rpcMissing) {
      var { data: updatedRows, error: updateErr } = await client
        .from('partner_applications')
        .update({
          status: status,
          admin_note: adminNote || '',
          updated_at: new Date().toISOString()
        })
        .eq('id', appId)
        .select();

      if (updateErr) {
        console.error('Direct partner_applications update failed:', updateErr);
        throw updateErr;
      }

      if (!updatedRows || updatedRows.length === 0) {
        console.warn('Update yapıldı ancak 0 satır etkilendi. RLS izinlerini kontrol edin.');
      }

      if (status === 'approved' && code) {
        var app = (adminState.partnerApplications || []).find(function(a) { return String(a.id) === String(appId); });
        if (app && app.user_id) {
          // Kod zaten varsa güncelle (eskiden unique ihlali sessizce yutuluyor, kod influencer'a bağlanmıyordu)
          var { error: codeErr } = await client.from('referral_codes').upsert([{
            code: code.toUpperCase().trim(),
            influencer_user_id: app.user_id,
            discount_percent: discountPct,
            commission_rate: commMonthly,
            commission_rate_yearly: commYearly,
            is_active: true
          }], { onConflict: 'code' });
          if (codeErr) throw codeErr;
        }
      }
    }

    // Kullanıcıya bildirim gönder (RPC bildirim göndermediyse veya fallback kullanıldıysa)
    var currentApp = (adminState.partnerApplications || []).find(function(a) { return String(a.id) === String(appId); });
    var targetUserId = currentApp ? currentApp.user_id : null;
    if (!targetUserId) {
      try {
        var { data: fetchedApp } = await client.from('partner_applications').select('user_id').eq('id', appId).maybeSingle();
        if (fetchedApp) targetUserId = fetchedApp.user_id;
      } catch (fErr) {}
    }

    if (targetUserId && (!rpcOk || !rpcData || !rpcData.notification_sent)) {
      try {
        var notifType = status === 'approved' ? 'success' : 'warning';
        var titleKey = status === 'approved' ? 'noti.partner_approved_title' : 'noti.partner_rejected_title';
        var msgKey = status === 'approved' 
          ? 'noti.partner_approved_desc' 
          : (adminNote ? 'noti.partner_rejected_desc_reason' : 'noti.partner_rejected_desc');
        var metaData = status === 'approved'
          ? { code: (code || '').toUpperCase().trim() }
          : (adminNote ? { reason: adminNote } : {});

        await client.from('notifications').insert([{
          user_id: targetUserId,
          type: notifType,
          title_key: titleKey,
          message_key: msgKey,
          meta_data: metaData,
          is_read: false,
          created_at: new Date().toISOString()
        }]);
        wwLog.log('🔔 [Admin] Partner başvuru bildirimi gönderildi -> user_id: ' + targetUserId);
      } catch (notifErr) {
        console.warn('⚠️ Partner başvuru bildirimi tablosuna eklenemedi:', notifErr);
      }
    }

    if (typeof showToast === 'function') {
      showToast(status === 'approved' ? 'Başvuru onaylandı, kod oluşturuldu ve bildirim gönderildi!' : 'Başvuru reddedildi ve kullanıcıya bildirildi.', 'success');
    }
    if (status === 'approved' && code) await syncCreemDiscounts([code]);

    await loadPartnerApplications();
    if (typeof renderPartnerApplicationsTable === 'function') renderPartnerApplicationsTable();
    return true;
  } catch (e) {
    console.error('reviewPartnerApplication error:', e);
    if (typeof showToast === 'function') showToast('Hata: ' + (e.message || e), 'error');
    return false;
  }
}

async function deletePartnerApplication(appId, userId) {
  try {
    var client = getSbClient();
    if (!client) throw new Error('Veritabanı bağlantısı yok');

    var rpcOk = false;
    try {
      var { data: rpcData, error: rpcErr } = await client.rpc('admin_delete_partner_application', {
        p_application_id: appId
      });
      if (!rpcErr && rpcData && rpcData.success) {
        rpcOk = true;
      } else {
        var errMsg = (rpcErr && rpcErr.message) || (rpcData && rpcData.error);
        console.warn('admin_delete_partner_application RPC failed, fallback to direct delete. Sebep:', errMsg);
      }
    } catch (rpcEx) {
      console.warn('admin_delete_partner_application exception, fallback to direct delete:', rpcEx);
    }

    if (!rpcOk) {
      // 1. Kullanıcıya ait referral_codes (influencer kodu ve kazançları) sil
      if (userId) {
        var { error: refErr } = await client
          .from('referral_codes')
          .delete()
          .eq('influencer_user_id', userId);
        if (refErr) console.warn('referral_codes delete warning:', refErr);

        // 2. Kullanıcıya ait payout_requests taleplerini sil
        var { error: payErr } = await client
          .from('payout_requests')
          .delete()
          .eq('user_id', userId);
        if (payErr) console.warn('payout_requests delete warning:', payErr);

        // 3. Kullanıcıya ait partner_applications satırlarını sil (tekrar başvuru yapabilmesi için)
        var { error: delErr } = await client
          .from('partner_applications')
          .delete()
          .eq('user_id', userId);

        if (delErr) {
          console.error('Direct partner_applications delete failed:', delErr);
          throw delErr;
        }
      } else {
        var { error: delErr2 } = await client
          .from('partner_applications')
          .delete()
          .eq('id', appId);
        if (delErr2) throw delErr2;
      }
    }

    if (typeof showToast === 'function') {
      showToast('Başvuru ve kazanç kaydı silindi. Kullanıcı yeniden başvuru yapabilir.', 'success');
    }
    // Silinen kodların kart (Creem) indirimleri de kaldırılır
    if (userId) {
      await syncCreemDiscounts((adminState.referralCodes || [])
        .filter(function(c) { return String(c.influencer_user_id) === String(userId); })
        .map(function(c) { return c.code; }));
    }

    await loadPartnerApplications();
    if (typeof renderPartnerApplicationsTable === 'function') renderPartnerApplicationsTable();
    if (typeof loadReferralCodes === 'function') await loadReferralCodes();
    if (typeof renderReferralCodesTable === 'function') renderReferralCodesTable();
    return true;
  } catch (e) {
    console.error('deletePartnerApplication error:', e);
    if (typeof showToast === 'function') showToast('Hata: ' + (e.message || e), 'error');
    return false;
  }
}

window.loadPartnerApplications = loadPartnerApplications;
window.reviewPartnerApplication = reviewPartnerApplication;
window.deletePartnerApplication = deletePartnerApplication;


// ============================================================
// ADMIN NOTIFICATIONS
// ============================================================
window.openNotificationModal = function(userId, userName) {
  var modal = document.getElementById('admin-notification-modal');
  if (!modal) return;
  document.getElementById('noti-modal-user-id').value = userId;
  document.getElementById('noti-modal-user-name').textContent = userName;
  document.getElementById('noti-modal-title').value = '';
  document.getElementById('noti-modal-desc').value = '';
  var urlEl0 = document.getElementById('noti-modal-url'); if (urlEl0) urlEl0.value = '';
  var ctaEl0 = document.getElementById('noti-modal-cta'); if (ctaEl0) ctaEl0.value = '';
  modal.classList.add('open');
};

window.closeNotificationModal = function() {
  var modal = document.getElementById('admin-notification-modal');
  if (modal) modal.classList.remove('open');
};

window.sendAdminNotification = async function() {
  var idEl = document.getElementById('noti-modal-user-id');
  var typeEl = document.getElementById('noti-modal-type');
  var titleEl = document.getElementById('noti-modal-title');
  var descEl = document.getElementById('noti-modal-desc');
  var btn = document.getElementById('send-noti-btn');
  if (!idEl || !typeEl || !titleEl || !descEl || !btn) return;

  var userId = idEl.value;
  var type = typeEl.value;
  var title = titleEl.value.trim();
  var desc = descEl.value.trim();

  if (!userId || !title || !desc) {
    if (typeof showToast === 'function') showToast('Lütfen başlık ve açıklama girin.', 'error');
    else alert('Lütfen başlık ve açıklama girin.');
    return;
  }

  // İsteğe bağlı hedef: kullanıcı bildirime tıklayınca bu site içi sayfaya gider (navbar.js wwDecorateNotif)
  var urlEl = document.getElementById('noti-modal-url');
  var ctaEl = document.getElementById('noti-modal-cta');
  var url = urlEl ? urlEl.value.trim() : '';
  var cta = ctaEl ? ctaEl.value.trim().slice(0, 40) : '';
  if (url && /^https?:\/\/(www\.)?wawejournal\.com(?=\/|$)/i.test(url)) url = url.replace(/^https?:\/\/(www\.)?wawejournal\.com/i, '') || '/';
  if (url && !/^\/(?!\/)[A-Za-z0-9\-._~\/?#=&%+]*$/.test(url)) {
    if (typeof showToast === 'function') showToast('Bağlantı site içi bir yol olmalı (ör. /settings#panel-plan).', 'error');
    return;
  }
  var meta = {};
  if (url) meta.url = url;
  if (url && cta) meta.cta = cta;

  try {
    btn.disabled = true;
    btn.textContent = 'Gönderiliyor...';
    var client = getSbClient();
    var { error } = await client.rpc('admin_send_notification', {
      p_user_id: userId,
      p_type: type,
      p_title_key: title,
      p_message_key: desc,
      p_meta_data: meta
    });

    if (error) throw error;
    if (typeof showToast === 'function') showToast('Bildirim başarıyla gönderildi.', 'success');
    window.closeNotificationModal();
  } catch(e) {
    console.error(e);
    if (typeof showToast === 'function') showToast('Hata: ' + e.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Bildirimi Gönder';
  }
};

// ============================================================
// HATA BİLDİRİMLERİ, KULLANICI DESTEK & ENGELLEME YÖNETİMİ
// ============================================================

// 1. Destek Durumunu Yükle (system_settings -> support_status)
async function loadSupportStatus() {
  var client = getSbClient();
  var defaultStatus = {
    status: 'online',
    label: 'Teknik Destek: Aktif & Çevrim İçi',
    note: 'Ortalama yanıt süresi 15 dakika.',
    updated_at: new Date().toISOString()
  };

  if (!client) {
    adminState.supportStatus = defaultStatus;
    return defaultStatus;
  }

  try {
    var { data, error } = await client
      .from('system_settings')
      .select('value')
      .eq('key', 'support_status')
      .maybeSingle();

    if (error || !data || !data.value) {
      adminState.supportStatus = defaultStatus;
      return defaultStatus;
    }

    adminState.supportStatus = data.value;
    return data.value;
  } catch (e) {
    console.warn('loadSupportStatus error:', e);
    adminState.supportStatus = defaultStatus;
    return defaultStatus;
  }
}
window.loadSupportStatus = loadSupportStatus;

// 2. Destek Durumunu Kaydet
async function saveSupportStatus(statusData) {
  var client = getSbClient();
  if (!client) return false;

  try {
    var payload = {
      status: statusData.status || 'online',
      label: statusData.label || 'Teknik Destek: Aktif & Çevrim İçi',
      note: statusData.note || '',
      updated_at: new Date().toISOString()
    };

    var { error } = await client.from('system_settings').upsert({
      key: 'support_status',
      value: payload,
      updated_at: new Date().toISOString()
    });

    if (error) throw error;
    adminState.supportStatus = payload;
    if (typeof showToast === 'function') showToast('Teknik destek durumu güncellendi!', 'success');
    return true;
  } catch (e) {
    console.error('saveSupportStatus error:', e);
    if (typeof showToast === 'function') showToast('Durum güncellenemedi: ' + (e.message || ''), 'error');
    return false;
  }
}
window.saveSupportStatus = saveSupportStatus;

// 3. Hata Bildirimlerini Yükle (bug_reports tablosu veya fallback system_settings)
async function loadBugReports() {
  var client = getSbClient();
  if (!client) {
    adminState.bugReports = adminState.bugReports || [];
    return adminState.bugReports;
  }

  try {
    var { data, error } = await client
      .from('bug_reports')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      // Tablo henüz SQL'de çalıştırılmadıysa fallback olarak system_settings kontrol et
      console.warn('bug_reports tablosu okunamadı, fallback kontrol ediliyor:', error.message);
      var { data: fbData } = await client
        .from('system_settings')
        .select('value')
        .eq('key', 'bug_reports_stream')
        .maybeSingle();

      adminState.bugReports = (fbData && fbData.value && Array.isArray(fbData.value)) ? fbData.value : [];
    } else {
      adminState.bugReports = data || [];
    }
  } catch (e) {
    console.warn('loadBugReports exception:', e);
    adminState.bugReports = adminState.bugReports || [];
  }

  return adminState.bugReports;
}
window.loadBugReports = loadBugReports;

// 4. Bildirime Admin Olarak Yanıt Ver veya Reddet
async function replyBugReport(reportId, replyText, newStatus) {
  var client = getSbClient();
  if (!client || !reportId || !replyText) return false;

  var status = newStatus || 'answered';
  var now = new Date().toISOString();
  var replierName = (status === 'rejected' ? 'Wawe Journal Ekibi (Ret Bildirimi)' : 'Wawe Journal Ekibi (Admin)');

  try {
    var { error } = await client
      .from('bug_reports')
      .update({
        admin_reply: replyText,
        replied_at: now,
        replied_by: replierName,
        status: status,
        updated_at: now
      })
      .eq('id', reportId);

    if (error) {
      // Fallback in system_settings if table was not ready
      console.warn('bug_reports update error, fallback güncelleniyor:', error.message);
      var reports = adminState.bugReports || [];
      var idx = reports.findIndex(function(r) { return String(r.id) === String(reportId); });
      if (idx !== -1) {
        reports[idx].admin_reply = replyText;
        reports[idx].replied_at = now;
        reports[idx].replied_by = replierName;
        reports[idx].status = status;
        reports[idx].updated_at = now;
        await client.from('system_settings').upsert({
          key: 'bug_reports_stream',
          value: reports,
          updated_at: now
        });
      }
    } else {
      // Local state güncelle
      var reports = adminState.bugReports || [];
      var r = reports.find(function(item) { return String(item.id) === String(reportId); });
      if (r) {
        r.admin_reply = replyText;
        r.replied_at = now;
        r.replied_by = replierName;
        r.status = status;
        r.updated_at = now;
      }
    }

    // Kullanıcıya bildirim gönder (varsa)
    try {
      var rTarget = (adminState.bugReports || []).find(function(item) { return String(item.id) === String(reportId); });
      if (rTarget && rTarget.user_id) {
        var notifTitle = (status === 'rejected') ? 'Hata Bildiriminiz Değerlendirildi (Reddedildi)' : 'Hata Bildiriminize Yanıt Verildi';
        var notifType = (status === 'rejected') ? 'warning' : 'info';
        await client.from('notifications').insert([{
          user_id: rTarget.user_id,
          type: notifType,
          // notifications tablosu title_key/message_key kullanır (title/message kolonu yok)
          title_key: notifTitle,
          message_key: replyText.slice(0, 180) + (replyText.length > 180 ? '...' : ''),
          meta_data: { bug_report_id: reportId, status: status, subject: rTarget.subject || '' },
          is_read: false,
          created_at: now
        }]);
      }
    } catch (notifErr) {
      console.warn('Kullanıcı bildirimi eklenemedi:', notifErr);
    }

    if (typeof showToast === 'function') {
      showToast(status === 'rejected' ? 'Bildirim başarıyla reddedildi.' : 'Cevabınız başarıyla iletildi!', 'success');
    }
    return true;
  } catch (e) {
    console.error('replyBugReport error:', e);
    if (typeof showToast === 'function') showToast('İşlem başarısız: ' + (e.message || ''), 'error');
    return false;
  }
}
window.replyBugReport = replyBugReport;

// 5. Destek Engellerini Yükle
async function loadSupportBans() {
  var client = getSbClient();
  if (!client) {
    adminState.supportBans = adminState.supportBans || [];
    return adminState.supportBans;
  }

  try {
    var { data, error } = await client
      .from('support_bans')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      // Fallback system_settings support_bans
      var { data: fbData } = await client
        .from('system_settings')
        .select('value')
        .eq('key', 'support_bans')
        .maybeSingle();

      adminState.supportBans = (fbData && fbData.value && Array.isArray(fbData.value)) ? fbData.value : [];
    } else {
      adminState.supportBans = data || [];
    }
  } catch (e) {
    console.warn('loadSupportBans error:', e);
    adminState.supportBans = adminState.supportBans || [];
  }

  return adminState.supportBans;
}
window.loadSupportBans = loadSupportBans;

// 6. Kullanıcıyı Destekten Engelle
async function banUserFromSupport(userId, email, userName, reason) {
  var client = getSbClient();
  if (!client) return false;

  if (!reason || !reason.trim()) {
    if (typeof showToast === 'function') showToast('Lütfen engelleme gerekçesini belirtin.', 'error');
    return false;
  }

  try {
    var payload = {
      user_id: userId || null,
      user_email: email || '',
      user_name: userName || email || 'Kullanıcı',
      reason: reason.trim(),
      banned_by: 'Admin',
      created_at: new Date().toISOString()
    };

    var { data, error } = await client
      .from('support_bans')
      .insert([payload])
      .select();

    if (error) {
      // Fallback
      console.warn('support_bans insert error, fallback yapılıyor:', error.message);
      var bans = adminState.supportBans || [];
      payload.id = 'ban-' + Date.now();
      bans.unshift(payload);
      adminState.supportBans = bans;
      await client.from('system_settings').upsert({
        key: 'support_bans',
        value: bans,
        updated_at: new Date().toISOString()
      });
    } else {
      if (data && data[0]) {
        adminState.supportBans = adminState.supportBans || [];
        adminState.supportBans.unshift(data[0]);
      }
    }

    if (typeof showToast === 'function') showToast('Kullanıcı hata bildiriminden engellendi.', 'success');
    return true;
  } catch (e) {
    console.error('banUserFromSupport error:', e);
    if (typeof showToast === 'function') showToast('Kullanıcı engellenemedi: ' + (e.message || ''), 'error');
    return false;
  }
}
window.banUserFromSupport = banUserFromSupport;

// 7. Kullanıcının Engelini Kaldır
async function unbanUserFromSupport(banId, email) {
  var client = getSbClient();
  if (!client) return false;

  try {
    if (banId && !String(banId).startsWith('ban-')) {
      var { error } = await client
        .from('support_bans')
        .delete()
        .eq('id', banId);

      // Kayıt gerçekten silinemediyse engel kalkmış gibi gösterme
      if (error) throw error;
    }

    // Local state ve fallback temizle
    adminState.supportBans = (adminState.supportBans || []).filter(function(b) {
      return b.id !== banId && (!email || b.user_email !== email);
    });

    await client.from('system_settings').upsert({
      key: 'support_bans',
      value: adminState.supportBans,
      updated_at: new Date().toISOString()
    });

    if (typeof showToast === 'function') showToast('Kullanıcının engeli kaldırıldı.', 'success');
    return true;
  } catch (e) {
    console.error('unbanUserFromSupport error:', e);
    if (typeof showToast === 'function') showToast('Engel kaldırılamadı: ' + (e.message || ''), 'error');
    return false;
  }
}
window.unbanUserFromSupport = unbanUserFromSupport;

