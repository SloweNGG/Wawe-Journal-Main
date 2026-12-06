// ============================================================
// WAWE JOURNAL - PAYMENT SERVICE (GÜNCELLENDİ)
// ============================================================

import { sb, requireAuth } from '../core/supabase.js';
import { safeLocalStorageGet, safeLocalStorageSet } from '../core/storage.js';
import { showToast } from '../utils/ui.js';

function t(key, params, fallback) {
  if (typeof window !== 'undefined' && window.i18n && typeof window.i18n.t === 'function') {
    var res = window.i18n.t(key, params);
    if (res && res !== key) return res;
  }
  return fallback || key;
}

let selectedPayMethod = safeLocalStorageGet('ww_pay_method', 'LTC');

export function getSystemSettings() {
  try {
    const saved = safeLocalStorageGet('ww_system_settings', null);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {}
  return {
    currency: 'USD',
    language: 'en',
    theme: 'dark',
    payMethod: 'LTC'
  };
}

export function selectPayMethod(method) {
  selectedPayMethod = method;
  safeLocalStorageSet('ww_pay_method', method);
  document.querySelectorAll('.pay-method-btn').forEach(function(btn) {
    if (btn.dataset.method === method) {
      btn.classList.add('active');
      btn.style.border = '2px solid var(--accent)';
      btn.style.background = 'var(--accent)';
      btn.style.color = '#fff';
    } else {
      btn.classList.remove('active');
      btn.style.border = '2px solid var(--border)';
      btn.style.background = 'transparent';
      btn.style.color = 'var(--muted)';
    }
  });
}

export async function createNowPaymentInvoice(userId, planType, amount, currency, payCurrency, referralCode = null) {
  currency = currency || 'USD';
  payCurrency = payCurrency || 'LTC';
  
  try {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) {
      showToast(t('payment.session_expired', {}, 'Oturumunuz sona ermiş, lütfen tekrar giriş yapın.'), 'error');
      return null;
    }

    wwLog.log('📤 createNowPaymentInvoice çağrıldı:', { userId, planType, amount, currency, payCurrency, referralCode });

    const response = await fetch(
      'https://odasapyhtdopbnlfhwde.supabase.co/functions/v1/create-payment',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + session.access_token
        },
        body: JSON.stringify({
          userId: userId,
          planType: planType,
          amount: amount,
          currency: currency,
          payCurrency: payCurrency,
          referralCode: referralCode,
          successUrl: window.location.origin + '/dashboard.html?payment=success',
          cancelUrl: window.location.origin + '/settings.html'
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ create-payment API hatası:', response.status, data);
      throw new Error(data.error || t('payment.link_failed', {}, 'Ödeme başlatılamadı'));
    }

    try {
      sessionStorage.setItem('ww_pending_payment', 'true');
      sessionStorage.setItem('ww_pending_payment_time', String(Date.now()));
      localStorage.setItem('ww_pending_payment', 'true');
    } catch(e) {}

    wwLog.log('✅ create-payment başarılı:', data);
    return data;
  } catch (error) {
    console.error('❌ createNowPaymentInvoice hatası:', error);
    showToast((t('payment.link_failed', {}, 'Ödeme başlatılamadı') + ': ' + error.message), 'error');
    return null;
  }
}

export async function upgradeToPro(planType, amount, currency, payMethod, referralCode = null) {
  currency = currency || 'USD';
  
  try {
    const user = await requireAuth();
    if (!user) {
      showToast(t('payment.login_required', {}, 'Lütfen önce giriş yapın.'), 'error');
      return null;
    }
    
    const method = payMethod || selectedPayMethod || 'LTC';
    showToast(t('settings.redirecting_to_payment', { method: method }, method + ' ile ödeme sayfasına yönlendiriliyorsunuz...'), 'info');
    
    const result = await createNowPaymentInvoice(
      user.id,
      planType,
      amount,
      currency,
      method,
      referralCode
    );
    
    if (result && result.payAddress) {
      // ⭐ Doğrudan Ödeme (Direct Payment): Sitede QR ve adres gösterilecek, yönlendirme yok!
      return result;
    } else if (result && result.invoiceUrl) {
      // ⭐ Fatura (Fallback): NowPayments sayfasına yönlendir
      window.location.href = result.invoiceUrl;
      return result;
    } else {
      showToast(t('payment.link_failed', {}, 'Ödeme oluşturulamadı. Lütfen tekrar deneyin.'), 'error');
      return null;
    }
  } catch (error) {
    console.error('upgradeToPro hatası:', error);
    showToast(t('payment.link_failed', {}, 'Ödeme başlatılamadı: ') + error.message, 'error');
    return null;
  }
}

// Creem'in gömülü ödeme betiği (window.Creem): yalnızca kart ödemesi başlatılırken yüklenir
let creemEmbedPromise = null;
function loadCreemEmbed() {
  if (window.Creem && window.Creem.__loaded) return Promise.resolve(window.Creem);
  if (!creemEmbedPromise) {
    creemEmbedPromise = new Promise(function(resolve, reject) {
      const s = document.createElement('script');
      s.src = 'https://www.creem.io/embed.js';
      s.async = true;
      s.onload = function() {
        if (window.Creem && window.Creem.__loaded) resolve(window.Creem);
        else { creemEmbedPromise = null; reject(new Error('Creem embed yüklenemedi')); }
      };
      s.onerror = function() { creemEmbedPromise = null; reject(new Error('Creem embed yüklenemedi')); };
      document.head.appendChild(s);
    });
  }
  return creemEmbedPromise;
}

function clearPendingPaymentFlags() {
  try {
    sessionStorage.removeItem('ww_pending_payment');
    sessionStorage.removeItem('ww_pending_payment_time');
    localStorage.removeItem('ww_pending_payment');
    localStorage.removeItem('ww_pending_payment_time');
  } catch(e) {}
}

// ⭐ Kart ile ödeme (Creem): sunucu planın ürününü seçip ödeme sayfası oluşturur.
// opts.embed: sayfa site içinde pencere (overlay) olarak açılır; onComplete/onClose yalnızca arayüz içindir.
// opts.referralCode: partner kodu; sunucu doğrular ve Creem'de ilk ödemeye indirim olarak uygular.
// Betik yüklenemezse ya da embed istenmezse Creem sayfasına yönlendirilir.
// Pro her durumda creem-webhook ile açılır (tarayıcıdaki "tamamlandı" olayı taklit edilebilir, erişim vermez).
export async function startCardCheckout(planType, opts) {
  opts = opts || {};
  try {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) {
      showToast(t('payment.session_expired', {}, 'Oturumunuz sona ermiş, lütfen tekrar giriş yapın.'), 'error');
      return null;
    }

    const response = await fetch(
      'https://odasapyhtdopbnlfhwde.supabase.co/functions/v1/creem-checkout',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + session.access_token
        },
        body: JSON.stringify(opts.referralCode ? { planType: planType, referralCode: opts.referralCode } : { planType: planType })
      }
    );

    const data = await response.json().catch(() => ({}));
    if (data.code === 'ALREADY_SUBSCRIBED') {
      // İkinci abonelik açılmaz: mevcut kart aboneliği her dönem kendiliğinden yenilenir
      showToast(t('payment.already_subscribed', {}, 'Zaten otomatik yenilenen bir kart aboneliğiniz var; Pro süreniz her dönem kendiliğinden uzar.'), 'info');
      return null;
    }
    if (!response.ok || !data.checkoutUrl) {
      console.error('❌ creem-checkout API hatası:', response.status, data);
      throw new Error(data.error || t('payment.link_failed', {}, 'Ödeme başlatılamadı'));
    }

    try {
      sessionStorage.setItem('ww_pending_payment', 'true');
      sessionStorage.setItem('ww_pending_payment_time', String(Date.now()));
      localStorage.setItem('ww_pending_payment', 'true');
      localStorage.setItem('ww_pending_payment_time', String(Date.now()));
    } catch(e) {}

    if (opts.embed) {
      try {
        const Creem = await loadCreemEmbed();
        const lang = (window.i18n && typeof window.i18n.getCurrentLanguage === 'function') ? window.i18n.getCurrentLanguage() : 'tr';
        Creem.openCheckout({
          checkoutUrl: data.checkoutUrl,
          theme: document.body.classList.contains('light-theme') ? 'light' : 'dark',
          locale: lang,
          onComplete: function(detail) {
            // close() başarı sonrası Creem'in sayfayı dönüş adresine yönlendirmesini de iptal eder
            Creem.close();
            if (typeof opts.onComplete === 'function') opts.onComplete(detail);
          },
          onClose: function() {
            clearPendingPaymentFlags();
            if (typeof opts.onClose === 'function') opts.onClose();
          }
        });
        return { embedded: true };
      } catch (embedErr) {
        console.warn('Creem embed açılamadı, ödeme sayfasına yönlendiriliyor:', embedErr);
      }
    }

    window.location.href = data.checkoutUrl;
    return data;
  } catch (error) {
    console.error('❌ startCardCheckout hatası:', error);
    showToast(t('payment.link_failed', {}, 'Ödeme başlatılamadı') + ': ' + error.message, 'error');
    return null;
  }
}

// ⭐ PRO İPTALİ: kart (Creem) aboneliğinin otomatik yenilemesini dönem sonunda durdurur (creem-subscription).
// Ödenmiş süre korunur, Pro bitiş tarihine kadar açık kalır; sonraki dönem ücret çekilmez.
// Kripto ödemeler tek seferliktir ve kendiliğinden yenilenmez: iptal edilecek bir şey yoktur, kullanıcı bilgilendirilir.
// Plan alanları sunucuya aittir (protect_user_profile_privileges): tarayıcı planı değiştirmez.
// Dönüş: yenileme gerçekten durdurulduysa true.
export async function cancelPro() {
  try {
    const user = await requireAuth();
    if (!user) {
      showToast(t('payment.login_required', {}, 'Lütfen önce giriş yapın.'), 'error');
      return false;
    }

    const { data: profile, error: profileError } = await sb
      .from('user_profiles')
      .select('plan, plan_expires_at')
      .eq('id', user.id)
      .single();

    if (profileError) {
      console.error('❌ Profil sorgusu hatası:', profileError);
      showToast(t('settings.profile_fetch_error', {}, 'Profil bilgileri alınamadı.'), 'error');
      return false;
    }

    if (!profile || profile.plan !== 'premium') {
      showToast(t('settings.cancel_no_pro', {}, 'Zaten Pro aboneliğiniz yok.'), 'info');
      return false;
    }

    var lang = (typeof window !== 'undefined' && window.i18n && typeof window.i18n.getCurrentLanguage === 'function') ? window.i18n.getCurrentLanguage() : 'tr';
    var locale = lang === 'tr' ? 'tr-TR' : (lang === 'de' ? 'de-DE' : 'en-US');
    const fmtDate = function(v) {
      return v ? new Date(v).toLocaleDateString(locale, { day: '2-digit', month: 'long', year: 'numeric' }) : '—';
    };
    const expiryDate = fmtDate(profile.plan_expires_at);

    const confirmed = await new Promise(function(resolve) {
      const title = t('settings.cancel_pro_title', {}, 'Pro Aboneliğini İptal Et');
      const message = t('settings.cancel_pro_message', {}, 'Kart aboneliğinizin otomatik yenilemesi durdurulsun mu?');
      const warning = t('settings.cancel_pro_warning', { date: expiryDate }, 'Pro erişiminiz ' + expiryDate + ' tarihine kadar devam eder; sonraki dönem için ücret alınmaz.');
      if (typeof window.showConfirmModal === 'function') {
        window.showConfirmModal(title, message, warning, function() { resolve(true); }, function() { resolve(false); });
      } else if (typeof window.wwConfirm === 'function') {
        // Temaya uyan onay penceresi (Layout.astro → window.wwConfirm)
        window.wwConfirm({ title: title, message: message + '\n\n' + warning, danger: true }).then(resolve);
      } else {
        resolve(confirm(title + '\n\n' + message + '\n\n' + warning));
      }
    });
    if (!confirmed) return false;

    const { data: { session } } = await sb.auth.getSession();
    if (!session) {
      showToast(t('payment.session_expired', {}, 'Oturumunuz sona ermiş, lütfen tekrar giriş yapın.'), 'error');
      return false;
    }

    const response = await fetch('https://odasapyhtdopbnlfhwde.supabase.co/functions/v1/creem-subscription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + session.access_token },
      body: JSON.stringify({ action: 'cancel' })
    });
    const data = await response.json().catch(() => ({}));

    if (data && data.canceled > 0) {
      showToast(t('settings.cancel_subscription_success_date', { date: fmtDate(data.period_end || profile.plan_expires_at) },
        'Otomatik yenileme durduruldu. Pro erişiminiz ' + fmtDate(data.period_end || profile.plan_expires_at) + ' tarihine kadar devam eder.'), 'success');
      return true;
    }
    if (!response.ok || !data || data.ok === false) {
      throw new Error((data && data.error) || ('HTTP ' + response.status));
    }

    // Yenilenen kart aboneliği yok (kripto ödeme ya da daha önce iptal edilmiş)
    showToast(t('settings.cancel_no_subscription', { date: expiryDate },
      'Otomatik yenilenen bir kart aboneliğiniz yok. Pro süreniz ' + expiryDate + ' tarihinde kendiliğinden sona erer; ek ücret alınmaz.'), 'info');
    return false;

  } catch (error) {
    console.error('❌ Abonelik iptal hatası:', error);
    showToast(t('settings.cancel_error', {}, 'Abonelik iptal edilemedi: ') + error.message, 'error');
    return false;
  }
}

// ============================================================
// ⭐ POST-PAYMENT SYNC & REALTIME PRO AKTİVASYON YÖNETİCİSİ
// Ödeme yapıldıktan sonra tarayıcıya dönüldüğünde veya arka planda
// blokzincir/webhook onayı geldiğinde anında 0ms Pro'ya geçirir.
// ============================================================
let _planSyncStarted = false;

function isLiveActivePro(p) {
  return !!(p && p.plan === 'premium' && (!p.plan_expires_at || Date.parse(p.plan_expires_at) > Date.now()));
}

function checkWasAlreadyPro() {
  try {
    const cachedPlan = sessionStorage.getItem('ww_user_plan') || localStorage.getItem('ww_user_plan');
    const cachedExp = sessionStorage.getItem('ww_user_plan_expires_at') || localStorage.getItem('ww_user_plan_expires_at');
    if (cachedPlan === 'premium') {
      if (!cachedExp || Date.parse(cachedExp) > Date.now()) {
        return true;
      }
    }
    if (window.__wwUserProfile && window.__wwUserProfile.plan === 'premium') {
      const exp = window.__wwUserProfile.plan_expires_at;
      if (!exp || Date.parse(exp) > Date.now()) {
        return true;
      }
    }
  } catch (e) {}
  return false;
}

export async function checkAndSyncPaymentStatus() {
  if (typeof window === 'undefined') return;

  try {
    const urlParams = new URLSearchParams(window.location.search);
    const hasPaymentSuccess = urlParams.has('payment') && urlParams.get('payment') === 'success';

    // Bekleyen ödeme bayrağı 30 dakikadan eskiyse bayattır, dikkate alma ve temizle
    const pendingTimeStr = sessionStorage.getItem('ww_pending_payment_time') || localStorage.getItem('ww_pending_payment_time');
    const pendingTime = pendingTimeStr ? parseInt(pendingTimeStr, 10) : 0;
    const isPendingFresh = pendingTime > 0 && (Date.now() - pendingTime) < 30 * 60 * 1000;
    const hasPendingFlag = (sessionStorage.getItem('ww_pending_payment') === 'true' || localStorage.getItem('ww_pending_payment') === 'true') && isPendingFresh;

    // Bayat pending bayraklarını temizle
    if (!isPendingFresh && (sessionStorage.getItem('ww_pending_payment') || localStorage.getItem('ww_pending_payment'))) {
      sessionStorage.removeItem('ww_pending_payment');
      sessionStorage.removeItem('ww_pending_payment_time');
      try {
        localStorage.removeItem('ww_pending_payment');
        localStorage.removeItem('ww_pending_payment_time');
      } catch(e) {}
    }

    const { data: { session } } = await sb.auth.getSession();
    const user = session?.user;
    if (!user) return;

    // Realtime Postgres Changes dinleyicisi başlat (her kullanıcı için arka planda çalışır). WwRealtime
    // (interface/shared/realtime-guard.js) kanalı yalnızca geçerli oturumla açar, token reddedilirse sonsuz denemeyi durdurur;
    // yardımcı yüklü değilse (ör. landing) kanal açılmaz.
    if (!_planSyncStarted && sb && typeof sb.channel === 'function' && window.WwRealtime) {
      _planSyncStarted = true;
      try {
        const channelName = 'ww_plan_listener_' + user.id.slice(0, 8);
        window.WwRealtime.subscribe(sb, channelName, (ch) => ch
          .on('postgres_changes', {
            event: 'UPDATE',
            schema: 'public',
            table: 'user_profiles',
            filter: 'id=eq.' + user.id
          }, (payload) => {
            if (!payload || !payload.new) return;
            const newIsPrem = isLiveActivePro(payload.new);
            if (!newIsPrem) return;

            // Kullanıcı zaten pro muydu?
            const oldPlanWasPrem = (payload.old && payload.old.plan === 'premium') || checkWasAlreadyPro();

            // Eğer kullanıcı zaten pro ise sadece UI/cache sessizce güncellenir, ASLA tebrik toast'ı gösterilmez!
            const shouldNotify = !oldPlanWasPrem;
            applyLivePro(payload.new, shouldNotify);
          }));
      } catch(chanErr) {
        console.warn('Realtime plan channel warning:', chanErr);
      }
    }

    if (!hasPaymentSuccess && !hasPendingFlag) return;

    // Kullanıcı zaten önceden aktif pro muydu?
    const wasAlreadyPrem = checkWasAlreadyPro();
    const alreadyWelcomed = sessionStorage.getItem('ww_pro_welcomed') === 'true';

    // 1. Bayat önbellekleri sil ve veritabanını zorla sorgula
    sessionStorage.removeItem('ww_user_plan');
    sessionStorage.removeItem('ww_user_plan_time');
    sessionStorage.removeItem('ww_cached_profile');
    sessionStorage.removeItem('ww_cached_profile_time');
    window.__wwUserProfile = null;

    const { data: profile, error } = await sb
      .from('user_profiles')
      .select('plan, plan_expires_at')
      .eq('id', user.id)
      .single();

    // Süresi dolmuş pro "aktif edildi" sayılmaz (plan sütunu bitişte 'free'ye çekilmiyor)
    if (!error && isLiveActivePro(profile)) {
      // SADECE kullanıcı gerçekten önceden pro DEĞİLKEN veya az önce yeni ödeme tamamlayıp henüz tebrik edilmemişse tebrik et
      const shouldNotify = (hasPaymentSuccess || hasPendingFlag) && !alreadyWelcomed && !wasAlreadyPrem;
      applyLivePro(profile, shouldNotify);
      return;
    }

    // Henüz onay gelmediyse kullanıcıya bilgi ver ve akıllı polling başlat
    if (hasPaymentSuccess) {
      showToast(t('settings.plan_confirming', {}, 'Ödemeniz işleniyor, blokzincir onayı bekleniyor. Sayfada kalın, otomatik güncellenecektir...'), 'info');
    }

    let pollAttempts = 0;
    const maxAttempts = 25; // ~100 saniye
    const pollInterval = setInterval(async () => {
      pollAttempts++;
      if (pollAttempts >= maxAttempts) {
        clearInterval(pollInterval);
        return;
      }

      try {
        const { data: liveProfile } = await sb
          .from('user_profiles')
          .select('plan, plan_expires_at')
          .eq('id', user.id)
          .single();

        if (isLiveActivePro(liveProfile)) {
          clearInterval(pollInterval);
          applyLivePro(liveProfile, !sessionStorage.getItem('ww_pro_welcomed'));
        }
      } catch(e) {}
    }, 4000);

  } catch(err) {
    console.error('checkAndSyncPaymentStatus err:', err);
  }
}

function applyLivePro(profile, shouldNotify = false) {
  try {
    sessionStorage.setItem('ww_user_plan', 'premium');
    try { localStorage.setItem('ww_user_plan', 'premium'); } catch(e) {}
    if (profile.plan_expires_at) {
      sessionStorage.setItem('ww_user_plan_expires_at', profile.plan_expires_at);
      try { localStorage.setItem('ww_user_plan_expires_at', profile.plan_expires_at); } catch(e) {}
    }
    sessionStorage.setItem('ww_user_plan_time', String(Date.now()));
    // getUserPlan() önbelleği bitiş tarihini ww_user_plan_exp'ten, profili ww_cached_profile'dan okur: ikisi de
    // güncellenmezse eski (free/süresi geçmiş) profil birkaç dakika daha okunur, özellikler kilitli kalırdı
    sessionStorage.setItem('ww_user_plan_exp', profile.plan_expires_at || '');
    sessionStorage.removeItem('ww_cached_profile');
    sessionStorage.removeItem('ww_cached_profile_time');
    if (window.__wwUserProfile) {
      window.__wwUserProfile = Object.assign({}, window.__wwUserProfile, { plan: 'premium', plan_expires_at: profile.plan_expires_at || null });
    }
    sessionStorage.removeItem('ww_pending_payment');
    sessionStorage.removeItem('ww_pending_payment_time');
    try {
      localStorage.removeItem('ww_pending_payment');
      localStorage.removeItem('ww_pending_payment_time');
    } catch(e) {}

    // Açık sayfalar (ör. backtest) planı yalnızca açılışta okur: yeni planı uygulasınlar
    try { window.dispatchEvent(new CustomEvent('ww-plan-changed', { detail: { plan: 'premium' } })); } catch(e) {}

    // URL'deki ?payment=success parametresini temizle
    if (window.location.search.includes('payment=success')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('payment');
      window.history.replaceState({}, document.title, url.pathname + (url.search ? url.search : '') + url.hash);
    }

    // Navbar rozetini 0ms Pro stiline çevir
    const badge = document.getElementById('plan-badge');
    const text = document.getElementById('plan-text');
    if (badge) badge.classList.add('pro');
    if (text) text.textContent = 'Pro';

    if (typeof window.updateBadgeUI === 'function') {
      window.updateBadgeUI(true, profile.plan_expires_at);
    }
    if (typeof window.updateNavbarBadge === 'function') {
      window.updateNavbarBadge();
    }

    // Kutlama bildirimi - SADECE shouldNotify true ise ve daha önce karşılanmadıysa
    if (shouldNotify && sessionStorage.getItem('ww_pro_welcomed') !== 'true') {
      sessionStorage.setItem('ww_pro_welcomed', 'true');
      showToast(t('settings.plan_upgraded_success', {}, 'Tebrikler! Pro hesabınız başarıyla aktifleştirildi.'), 'success');
    }

    // Eğer ayarlar plan panelindeyse orayı yenile
    if (typeof window.renderPlan === 'function') {
      window.renderPlan();
    }
  } catch(e) {
    console.error('applyLivePro err:', e);
  }
}

// Otomatik kontrolü sayfa yüklendiğinde başlat
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkAndSyncPaymentStatus);
  } else {
    setTimeout(checkAndSyncPaymentStatus, 300);
  }
}

window.checkAndSyncPaymentStatus = checkAndSyncPaymentStatus;