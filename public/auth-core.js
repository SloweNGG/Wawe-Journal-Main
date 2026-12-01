// ============================================================
// AUTH CORE — login / register / forgot-password ortak çekirdeği
// ============================================================
// Eskiden üç kimlik doğrulama sayfasında da (~500 satır) birebir tekrar eden
// yardımcıların tek kaynağı: toast, Supabase istemcisi, Turnstile, şifre göster/gizle,
// URL hata ayrıştırıcı ve giriş sonrası yönlendirme niyeti (?plan=monthly|yearly, ?next=partner).
// Google OAuth dış yönlendirmesinde niyet kaybolmasın diye hem sessionStorage'a hem de
// 15 dk TTL ile localStorage.ww_oauth_intent anahtarına yazılır (supabase.js → requireAuth okur).
// ============================================================
(function (global) {
  'use strict';

  var OAUTH_INTENT_KEY = 'ww_oauth_intent';
  var OAUTH_INTENT_TTL_MS = 15 * 60 * 1000;

  // Yalnızca config.js (defer) henüz çalışmadıysa ilk 0ms denetim için kullanılan yedek:
  // public anon anahtarları config.js ile aynıdır; sayfalarda ayrı kopya tutulmaz.
  var FALLBACK_SUPABASE_URL = 'https://odasapyhtdopbnlfhwde.supabase.co';
  var FALLBACK_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9kYXNhcHlodGRvcGJubGZod2RlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg0NDk0NjgsImV4cCI6MjA5NDAyNTQ2OH0.AH7V9i61pFWj33sCy51khdYHZn34BNitXY9exJySmWg';
  var FALLBACK_TURNSTILE_SITE_KEY = '0x4AAAAAAEzAoR2XhUtPTxV7';

  function _authT(key) {
    if (typeof global.authT === 'function') return global.authT(key);
    if (global.wwAuthI18n && typeof global.wwAuthI18n.t === 'function') return global.wwAuthI18n.t(key);
    return key;
  }

  function getAuthConfig() {
    var cfg = global.WW_CONFIG || {};
    return {
      supabaseUrl: cfg.SUPABASE_URL || global.SUPABASE_URL || FALLBACK_SUPABASE_URL,
      supabaseAnonKey: cfg.SUPABASE_ANON_KEY || global.SUPABASE_ANON_KEY || FALLBACK_SUPABASE_ANON_KEY,
      turnstileSiteKey: cfg.TURNSTILE_SITE_KEY || global.TURNSTILE_SITE_KEY || FALLBACK_TURNSTILE_SITE_KEY
    };
  }

  function getSupabase() {
    if (typeof global.sb !== 'undefined' && global.sb) return global.sb;
    if (typeof global.supabase !== 'undefined' && global.supabase.createClient) {
      var c = getAuthConfig();
      global.sb = global.supabase.createClient(c.supabaseUrl, c.supabaseAnonKey);
      return global.sb;
    }
    return null;
  }

  function escapeHtml(text) {
    if (!text) return '';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function validateEmail(email) {
    if (typeof global.isValidEmail === 'function') return global.isValidEmail(email);
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function hasTurkishChars(str) {
    return /[ığüşöçİĞÜŞÖÇ]/.test(str);
  }

  function toast(msg, type) {
    type = type || 'info';
    var container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    var iconSvg = '';
    if (type === 'success') {
      iconSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><polyline points="20 6 9 17 4 12"></polyline></svg>';
    } else if (type === 'error') {
      iconSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>';
    } else {
      iconSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';
    }

    var cleanMsg = String(msg || '').replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E0}-\u{1F1FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2300}-\u{23FF}\u{2B50}\u{2B55}\u{200D}\u{FE0F}]/gu, '').trim();
    var el = document.createElement('div');
    el.className = 'toast ' + type;
    el.innerHTML =
      '<span class="toast-icon">' + iconSvg + '</span>' +
      '<span class="toast-message">' + escapeHtml(cleanMsg) + '</span>' +
      '<button type="button" class="toast-close" aria-label="' + escapeHtml(_authT('common.close')) + '">&times;</button>';

    var closeBtn = el.querySelector('.toast-close');
    if (closeBtn) {
      closeBtn.onclick = function () {
        el.classList.add('hide');
        setTimeout(function () { el.remove(); }, 300);
      };
    }

    container.appendChild(el);

    setTimeout(function () {
      if (el.parentNode) {
        el.classList.add('hide');
        setTimeout(function () { el.remove(); }, 300);
      }
    }, 4000);
  }

  // Sayfadaki diğer betikler showToast'u ezmesin diye bu güvenilir toast'a sabitlenir
  // (eskiden sayfa sonundaki satır içi betikte yapılırdı; aynı zamanlama için initAuthSurface çağırır).
  function claimShowToast() {
    try {
      Object.defineProperty(global, 'showToast', {
        get: function () { return toast; },
        set: function () {},
        configurable: true
      });
    } catch (e) {
      global.showToast = toast;
    }
  }

  // ─── Giriş Sonrası Yönlendirme Niyeti (?plan=monthly|yearly, ?next=partner) ───
  function persistOAuthIntent(plan, next) {
    try {
      if (!global.localStorage) return;
      var existing = null;
      try { existing = JSON.parse(global.localStorage.getItem(OAUTH_INTENT_KEY) || 'null'); } catch (e) { existing = null; }
      var mergedPlan = (plan === 'monthly' || plan === 'yearly') ? plan : (existing && (existing.plan === 'monthly' || existing.plan === 'yearly') ? existing.plan : null);
      var mergedNext = next === 'partner' ? 'partner' : (existing && existing.next === 'partner' ? 'partner' : null);
      if (mergedPlan || mergedNext) {
        global.localStorage.setItem(OAUTH_INTENT_KEY, JSON.stringify({
          plan: mergedPlan,
          next: mergedNext,
          ts: Date.now()
        }));
      }
    } catch (e) {}
  }

  function capturePlanIntent(searchStr) {
    try {
      var sp = new URLSearchParams(searchStr !== undefined ? searchStr : (global.location ? global.location.search : ''));
      var p = sp.get('plan');
      var n = sp.get('next');
      var validPlan = (p === 'monthly' || p === 'yearly') ? p : null;
      var validNext = (n === 'partner') ? 'partner' : null;
      if (validPlan && global.sessionStorage) global.sessionStorage.setItem('ww_plan_intent', validPlan);
      if (validNext && global.sessionStorage) global.sessionStorage.setItem('ww_next_intent', validNext);
      if (validPlan || validNext) persistOAuthIntent(validPlan, validNext);
    } catch (e) {}
  }

  function flushSessionIntentToOAuth() {
    try {
      var p = global.sessionStorage ? global.sessionStorage.getItem('ww_plan_intent') : null;
      var n = global.sessionStorage ? global.sessionStorage.getItem('ww_next_intent') : null;
      if (p || n) persistOAuthIntent(p, n);
    } catch (e) {}
  }

  function afterAuthUrl() {
    var plan = null;
    var next = null;
    try {
      if (global.sessionStorage) {
        plan = global.sessionStorage.getItem('ww_plan_intent');
        global.sessionStorage.removeItem('ww_plan_intent');
        next = global.sessionStorage.getItem('ww_next_intent');
        global.sessionStorage.removeItem('ww_next_intent');
      }
    } catch (e) {}
    try {
      if (global.localStorage) {
        var raw = global.localStorage.getItem(OAUTH_INTENT_KEY);
        global.localStorage.removeItem(OAUTH_INTENT_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && (!parsed.ts || (Date.now() - Number(parsed.ts)) < OAUTH_INTENT_TTL_MS)) {
            if (!plan && (parsed.plan === 'monthly' || parsed.plan === 'yearly')) plan = parsed.plan;
            if (!next && parsed.next === 'partner') next = parsed.next;
          }
        }
      }
    } catch (e) {}
    if (plan === 'monthly' || plan === 'yearly') return '/settings?plan=' + plan + '#panel-plan';
    return next === 'partner' ? '/my-earnings#apply' : '/dashboard';
  }

  // ─── URL Hataları & OAuth Geri Dönüşü ─────────────────────
  function handleUrlParams() {
    if (typeof global.location === 'undefined') return;
    var searchParams = new URLSearchParams(global.location.search || '');
    var hashParams = new URLSearchParams((global.location.hash || '').replace(/^#/, ''));
    var authErr = searchParams.get('auth_error') ||
                  searchParams.get('error_description') ||
                  searchParams.get('error') ||
                  hashParams.get('error_description') ||
                  hashParams.get('error');

    if (authErr) {
      var cleanMsg = decodeURIComponent(authErr).replace(/\+/g, ' ');
      if (cleanMsg.indexOf('Database error saving new user') !== -1) {
        cleanMsg = _authT('err.google_db');
      }
      var showErr = function () { setTimeout(function () { toast(cleanMsg, 'error'); }, 300); };
      if (typeof document !== 'undefined' && document.readyState === 'loading') {
        global.addEventListener('DOMContentLoaded', showErr);
      } else {
        showErr();
      }
      if (global.history && global.history.replaceState) {
        global.history.replaceState(null, '', global.location.pathname);
      }
    } else if ((global.location.hash || '').indexOf('access_token') !== -1 || (global.location.search || '').indexOf('code=') !== -1) {
      global.location.replace('/dashboard' + global.location.search + global.location.hash);
    }
  }

  // ─── Şifre Göster / Gizle ─────────────────────────────────
  function bindPasswordToggles(root) {
    if (typeof document === 'undefined') return;
    var scope = root || document;
    scope.querySelectorAll('[data-pw-toggle]').forEach(function (btn) {
      if (btn.dataset.pwBound === '1') return;
      btn.dataset.pwBound = '1';
      btn.addEventListener('click', function () {
        var input = document.getElementById(btn.getAttribute('data-pw-toggle'));
        if (!input) return;
        var show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.setAttribute('aria-pressed', show ? 'true' : 'false');
        btn.setAttribute('aria-label', show ? _authT('common.hide_pw') : _authT('common.show_pw'));
      });
    });
  }

  // ─── Turnstile Yardımcıları ───────────────────────────────
  function getTurnstileToken() {
    if (global.latestTurnstileToken) return global.latestTurnstileToken;
    if (typeof document !== 'undefined') {
      var input = document.querySelector('[name="cf-turnstile-response"]');
      if (input && input.value) return input.value;
    }
    if (typeof global.turnstile !== 'undefined' && typeof global.turnstile.getResponse === 'function') {
      try {
        var t = global.turnstile.getResponse();
        if (t) return t;
      } catch (e) {}
    }
    return '';
  }

  function resetTurnstile() {
    global.latestTurnstileToken = '';
    if (typeof global.turnstile !== 'undefined' && typeof global.turnstile.reset === 'function') {
      try { global.turnstile.reset(); } catch (e) {}
    }
  }

  function isTurnstileRequired() {
    if (typeof global.isTurnstileConfigured === 'function') {
      return global.isTurnstileConfigured();
    }
    return true;
  }

  function ensureTurnstileRender() {
    if (typeof document === 'undefined') return;
    var c = document.getElementById('turnstile-container');
    if (c && !c.hasChildNodes() && typeof global.turnstile !== 'undefined' && typeof global.turnstile.render === 'function') {
      try {
        var cfg = getAuthConfig();
        global.turnstile.render(c, {
          sitekey: cfg.turnstileSiteKey,
          theme: 'dark',
          size: 'flexible',
          callback: function (token) { if (global.onTurnstileSuccess) global.onTurnstileSuccess(token); },
          'expired-callback': function () { if (global.onTurnstileExpired) global.onTurnstileExpired(); },
          'error-callback': function () { if (global.onTurnstileError) global.onTurnstileError(); }
        });
      } catch (e) {}
    }
  }

  // ─── Mevcut Oturum Kontrolü (0ms localStorage + Supabase doğrulaması) ───
  function checkExistingSession() {
    if (typeof global.location === 'undefined') return;
    var s = global.location.search || '';
    var h = global.location.hash || '';
    if (s.indexOf('error=') !== -1 || h.indexOf('error=') !== -1 || s.indexOf('auth_error=') !== -1) {
      return;
    }
    try {
      if (global.localStorage) {
        for (var i = 0; i < global.localStorage.length; i++) {
          var k = global.localStorage.key(i);
          if (k && k.indexOf('sb-') === 0 && k.indexOf('-auth-token') !== -1) {
            var raw = global.localStorage.getItem(k);
            if (raw && (raw.indexOf('access_token') !== -1 || raw.indexOf('currentSession') !== -1)) {
              global.location.replace(afterAuthUrl());
              return;
            }
          }
        }
      }
    } catch (e) {}

    var client = getSupabase();
    if (client && client.auth) {
      client.auth.getSession().then(function (res) {
        if (res && res.data && res.data.session) {
          global.location.replace(afterAuthUrl());
        }
      }).catch(function () {});
    }
  }

  // ─── Google OAuth (Giriş & Kayıt ortak, yönlendirme niyetini korur) ───
  async function signInWithGoogleOAuth(btnId, failKey) {
    var btn = typeof document !== 'undefined' ? document.getElementById(btnId) : null;
    if (!btn) return;
    btn.disabled = true;
    var originalHTML = btn.innerHTML;
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:20px;height:20px;flex-shrink:0;animation:spin 1s linear infinite;">' +
      '<circle cx="12" cy="12" r="10" stroke="#8b5cf6" stroke-width="2" stroke-dasharray="31.4 31.4" fill="none"/>' +
      '</svg>' +
      escapeHtml(_authT('common.redirect_google'));

    try {
      capturePlanIntent();
      flushSessionIntentToOAuth();

      var client = getSupabase();
      if (!client || !client.auth) {
        toast(_authT('err.auth_init'), 'error');
        btn.disabled = false;
        btn.innerHTML = originalHTML;
        return;
      }

      var res = await client.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: global.location.origin + '/dashboard.html',
          queryParams: { access_type: 'offline', prompt: 'consent' }
        }
      });

      if (res.error) {
        toast(_authT(failKey || 'err.google_login_failed') + res.error.message, 'error');
        btn.disabled = false;
        btn.innerHTML = originalHTML;
        return;
      }
      if (res.data && res.data.url) {
        global.location.href = res.data.url;
      }
    } catch (err) {
      toast(_authT('err.unexpected'), 'error');
      btn.disabled = false;
      btn.innerHTML = originalHTML;
    }
  }

  // Sayfa açılışında ve auth-spa geçişlerinde ortak başlatma
  function initAuthSurface(opts) {
    opts = opts || {};
    if (global.wwAuthI18n && typeof global.wwAuthI18n.apply === 'function') {
      global.wwAuthI18n.apply();
    }
    claimShowToast();
    bindPasswordToggles();
    if (opts.checkParams !== false) handleUrlParams();
    if (opts.captureIntent !== false) capturePlanIntent();
    if (opts.turnstile !== false) {
      if (typeof document !== 'undefined' && document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', ensureTurnstileRender);
      } else {
        ensureTurnstileRender();
      }
      setTimeout(ensureTurnstileRender, 500);
    }
    if (opts.checkSession !== false) {
      checkExistingSession();
      if (typeof document !== 'undefined' && document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', checkExistingSession);
      }
    }
  }

  var api = {
    OAUTH_INTENT_KEY: OAUTH_INTENT_KEY,
    OAUTH_INTENT_TTL_MS: OAUTH_INTENT_TTL_MS,
    getAuthConfig: getAuthConfig,
    getSupabase: getSupabase,
    toast: toast,
    claimShowToast: claimShowToast,
    escapeHtml: escapeHtml,
    validateEmail: validateEmail,
    hasTurkishChars: hasTurkishChars,
    capturePlanIntent: capturePlanIntent,
    persistOAuthIntent: persistOAuthIntent,
    flushSessionIntentToOAuth: flushSessionIntentToOAuth,
    afterAuthUrl: afterAuthUrl,
    handleUrlParams: handleUrlParams,
    bindPasswordToggles: bindPasswordToggles,
    getTurnstileToken: getTurnstileToken,
    resetTurnstile: resetTurnstile,
    isTurnstileRequired: isTurnstileRequired,
    ensureTurnstileRender: ensureTurnstileRender,
    checkExistingSession: checkExistingSession,
    signInWithGoogleOAuth: signInWithGoogleOAuth,
    initAuthSurface: initAuthSurface
  };

  global.WwAuthCore = api;
  // Geriye dönük global kısayollar (sayfa içi form betiklerinin temiz kalması için)
  global.toast = toast;
  global.getSupabase = getSupabase;
  global.escapeHtml = escapeHtml;
  global.validateEmail = validateEmail;
  global.hasTurkishChars = hasTurkishChars;
  global.capturePlanIntent = capturePlanIntent;
  global.afterAuthUrl = afterAuthUrl;
  global.getTurnstileToken = getTurnstileToken;
  global.resetTurnstile = resetTurnstile;
  global.isTurnstileRequired = isTurnstileRequired;
  global.ensureTurnstileRender = ensureTurnstileRender;
  global.checkExistingSession = checkExistingSession;
})(typeof window !== 'undefined' ? window : globalThis);
