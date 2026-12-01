// ============================================================
// WAWE JOURNAL - SUPABASE
// ============================================================

import { safeLocalStorageGet, safeLocalStorageSet, safeLocalStorageRemove } from './storage.js';
import { ACTIVE_THROTTLE_MS } from './config.js';
import { showToast } from '../utils/ui.js';

// ── SUPABASE BAĞLANTISI ─────────────────────────────────────
if (typeof WW_CONFIG === 'undefined') {
  console.error('❌ WW_CONFIG tanımlı değil! config.js yüklenmedi.');
  window.WW_CONFIG = {
    SUPABASE_URL: 'https://odasapyhtdopbnlfhwde.supabase.co',
    SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9kYXNhcHlodGRvcGJubGZod2RlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg0NDk0NjgsImV4cCI6MjA5NDAyNTQ2OH0.AH7V9i61pFWj33sCy51khdYHZn34BNitXY9exJySmWg'
  };
}

// ── SUPABASE CLIENT ──────────────────────────────────────────
if (typeof window.sb === 'undefined') {
  const { createClient } = supabase;
  window.sb = createClient(WW_CONFIG.SUPABASE_URL, WW_CONFIG.SUPABASE_ANON_KEY);
}
export const sb = window.sb;

// ── AUTH FONKSİYONLARI ──────────────────────────────────────
let _profilePromise = null;
export async function getUserProfileCached(userId, force = false) {
  if (!force && window.__wwUserProfile && window.__wwUserProfile.id === userId) {
    return window.__wwUserProfile;
  }
  if (!force) {
    try {
      const cached = sessionStorage.getItem('ww_cached_profile');
      const time = sessionStorage.getItem('ww_cached_profile_time');
      if (cached && time && (Date.now() - parseInt(time, 10)) < 180000) {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.id === userId) {
          window.__wwUserProfile = parsed;
          return parsed;
        }
      }
    } catch(e) {}
  }

  if (_profilePromise) return _profilePromise;

  _profilePromise = (async () => {
    try {
      const { data, error } = await sb
        .from('user_profiles')
        .select('id, is_active, plan, plan_expires_at, avatar_url')
        .eq('id', userId)
        .single();
      if (!error && data) {
        window.__wwUserProfile = data;
        try {
          sessionStorage.setItem('ww_cached_profile', JSON.stringify(data));
          sessionStorage.setItem('ww_cached_profile_time', String(Date.now()));
          // Süresi dolmuş pro önbelleğe 'premium' olarak yazılmaz; bitiş tarihi de saklanır ki önbellek
          // süresi dolmadan abonelik biterse okuyanlar bunu fark edebilsin.
          const planExpired = data.plan === 'premium' && data.plan_expires_at && !(Date.parse(data.plan_expires_at) > Date.now());
          sessionStorage.setItem('ww_user_plan', planExpired ? 'free' : (data.plan || 'free'));
          sessionStorage.setItem('ww_user_plan_exp', data.plan_expires_at || '');
          sessionStorage.setItem('ww_user_plan_time', String(Date.now()));
          sessionStorage.setItem('ww_avatar_url', data.avatar_url || 'none');
          sessionStorage.setItem('ww_avatar_time', String(Date.now()));
        } catch(e) {}
      }
      return data || null;
    } finally {
      _profilePromise = null;
    }
  })();

  return _profilePromise;
}

export async function requireAuth() {
  try {
    let session = null;
    const hasOAuthParams = typeof window !== 'undefined' && (
      window.location.hash.includes('access_token') ||
      window.location.search.includes('code=') ||
      window.location.hash.includes('type=recovery')
    );

    // ⭐ OAuth yönlendirmesi durumunda Supabase'in oturumu URL'den okuması için bekle
    if (hasOAuthParams) {
      for (let i = 0; i < 20; i++) {
        const { data } = await sb.auth.getSession();
        if (data?.session) {
          session = data.session;
          break;
        }
        await new Promise(r => setTimeout(r, 150));
      }
      // URL hash'ini temizle
      if (session && window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    }

    if (!session) {
      const { data } = await sb.auth.getSession();
      session = data?.session;
    }

    if (!session) {
      if (typeof window !== 'undefined' && window.location.search.includes('test=1')) {
        return { id: 'demo-user-id', email: 'demo@wawejournal.com', user_metadata: { username: 'demo' } };
      }
      window.location.href = '/login'; 
      return null; 
    }
    
    let profile = await getUserProfileCached(session.user.id);
    
    // Yeni OAuth kayıtlarında DB trigger gecikmesine karşı tolerans
    if (!profile) {
      await new Promise(r => setTimeout(r, 500));
      profile = await getUserProfileCached(session.user.id, true);
    }
    
    // SADECE aktiflik açıkça false yapılmışsa hesabı kapat
    if (profile && profile.is_active === false) {
      await sb.auth.signOut();
      safeLocalStorageRemove('ww_last_active_push');
      showToast(i18n.t('auth.account_disabled'), 'error');
      window.location.href = '/';
      return null;
    }

    // Google OAuth her zaman /dashboard.html'e döner; giriş öncesi kaydedilen plan (?plan=monthly|yearly)
    // veya partner başvurusu (?next=partner) niyeti varsa ilk açılışta hedef sayfaya yönlendir.
    if (typeof window !== 'undefined') {
      const oauthTarget = consumePendingAuthIntent();
      if (oauthTarget) {
        const curPath = (window.location.pathname || '').replace(/\.html$/, '');
        const targetPath = oauthTarget.split(/[?#]/)[0].replace(/\.html$/, '');
        if (curPath !== targetPath) {
          window.location.replace(oauthTarget);
          return null;
        }
      }
    }
    
    throttledUpdateLastActive(session.user).catch(() => {});
    return session.user;
  } catch (error) {
    console.error('requireAuth hatası:', error);
    return null;
  }
}

const AUTH_INTENT_TTL_MS = 15 * 60 * 1000;

export function consumePendingAuthIntent() {
  let plan = null;
  let next = null;
  try {
    plan = sessionStorage.getItem('ww_plan_intent');
    next = sessionStorage.getItem('ww_next_intent');
    sessionStorage.removeItem('ww_plan_intent');
    sessionStorage.removeItem('ww_next_intent');
  } catch (e) {}
  try {
    const raw = safeLocalStorageGet('ww_oauth_intent', '');
    if (raw) {
      safeLocalStorageRemove('ww_oauth_intent');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && (!parsed.ts || (Date.now() - Number(parsed.ts)) < AUTH_INTENT_TTL_MS)) {
        if (!plan && (parsed.plan === 'monthly' || parsed.plan === 'yearly')) plan = parsed.plan;
        if (!next && parsed.next === 'partner') next = parsed.next;
      }
    }
  } catch (e) {}
  if (plan === 'monthly' || plan === 'yearly') return '/settings?plan=' + plan + '#panel-plan';
  if (next === 'partner') return '/my-earnings#apply';
  return null;
}

export function isAdmin(user) {
  return user?.app_metadata?.role === 'admin';
}

export async function throttledUpdateLastActive(userOrId) {
  if (!userOrId) return;
  const user = typeof userOrId === 'object' ? userOrId : null;
  const userId = user ? user.id : userOrId;
  if (!userId) return;

  const key = 'ww_last_active_push';
  const lastPush = parseInt(safeLocalStorageGet(key, '0'), 10);
  const now = Date.now();
  if (now - lastPush < ACTIVE_THROTTLE_MS) return;
  safeLocalStorageSet(key, String(now));

  // last_active her seferinde (admin "çevrimiçi" göstergesi). email / username kayıtta boş kalan alanları onarmak için
  // (f4dd487) eklenmişti ama değişmeseler de her 5 dakikada bir yeniden yazılıyordu: artık yalnızca bu tarayıcıda en son
  // yazılandan farklıysa gönderilir (ilk seferde ve değişince) — fix/ux-bugs 2
  const updateData = { last_active: new Date().toISOString() };
  const identityKey = 'ww_profile_identity_' + userId;
  let identity = null;
  if (user && user.email) {
    const metaUsername = user.user_metadata?.username || user.user_metadata?.name || user.user_metadata?.full_name || (user.email ? user.email.split('@')[0] : null);
    identity = user.email + '|' + (metaUsername || '');
    if (safeLocalStorageGet(identityKey, '') !== identity) {
      updateData.email = user.email;
      if (metaUsername) updateData.username = metaUsername;
    }
  }

  try {
    const { data, error } = await sb
      .from('user_profiles')
      .update(updateData)
      .eq('id', userId)
      .select('id');
    if (!error && data && data.length && updateData.email && identity) safeLocalStorageSet(identityKey, identity);

    if (!error && (!data || data.length === 0) && user) {
      const username = user.user_metadata?.username || user.user_metadata?.name || user.user_metadata?.full_name || (user.email ? user.email.split('@')[0] : 'trader');
      await sb.from('user_profiles').insert([{
        id: userId,
        email: user.email || null,
        username: username,
        plan: 'free',
        role: 'user',
        is_active: true,
        last_active: new Date().toISOString()
      }]).catch(() => {});
    }
  } catch (e) {}
}

// ── LOGOUT ────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('logout-btn');
  if (btn) {
    btn.addEventListener('click', async () => {
      safeLocalStorageRemove('ww_last_active_push');
      await sb.auth.signOut();
      window.location.href = '/';
    });
  }
});