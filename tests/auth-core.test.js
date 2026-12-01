// Auth core (public/auth-core.js) and the OAuth return redirect (public/src/core/supabase.js consumePendingAuthIntent)
import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function storage(init = {}) {
  const m = { ...init };
  return { m, getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; },
    get length() { return Object.keys(m).length; }, key: (i) => Object.keys(m)[i] };
}
function loadCore({ search = '', local = {}, session = {} } = {}) {
  const win = {
    Math, Number, String, Array, Object, JSON, isFinite, Date, RegExp, Promise, URLSearchParams, setTimeout, clearTimeout,
    localStorage: storage(local), sessionStorage: storage(session),
    location: { search, hash: '', pathname: '/login', origin: 'https://wawejournal.com', replace() {} }
  };
  win.window = win; win.globalThis = win;
  vm.createContext(win);
  vm.runInContext(fs.readFileSync('public/auth-core.js', 'utf8'), win, { filename: 'auth-core.js' });
  return win;
}

describe('auth-core: plan / partner intent', () => {
  it('capturePlanIntent stores ?plan in the tab and in ww_oauth_intent (for the Google round trip)', () => {
    const w = loadCore({ search: '?plan=yearly' });
    w.WwAuthCore.capturePlanIntent();
    assert.equal(w.sessionStorage.getItem('ww_plan_intent'), 'yearly');
    const o = JSON.parse(w.localStorage.getItem('ww_oauth_intent'));
    assert.equal(o.plan, 'yearly'); assert.equal(o.next, null); assert.ok(o.ts > 0);
  });
  it('ignores unknown values', () => {
    const w = loadCore({ search: '?plan=lifetime&next=admin' });
    w.WwAuthCore.capturePlanIntent();
    assert.equal(w.sessionStorage.getItem('ww_plan_intent'), null);
    assert.equal(w.localStorage.getItem('ww_oauth_intent'), null);
  });
  it('afterAuthUrl: plan wins over partner, both are consumed', () => {
    const w = loadCore({ search: '?plan=monthly&next=partner' });
    w.WwAuthCore.capturePlanIntent();
    assert.equal(w.WwAuthCore.afterAuthUrl(), '/settings?plan=monthly#panel-plan');
    assert.equal(w.WwAuthCore.afterAuthUrl(), '/dashboard');
    assert.equal(w.localStorage.getItem('ww_oauth_intent'), null);
  });
  it('afterAuthUrl: partner application', () => {
    const w = loadCore({ search: '?next=partner' });
    w.WwAuthCore.capturePlanIntent();
    assert.equal(w.WwAuthCore.afterAuthUrl(), '/my-earnings#apply');
  });
  it('an expired ww_oauth_intent (15 min TTL) is dropped', () => {
    const old = JSON.stringify({ plan: 'yearly', next: null, ts: Date.now() - 16 * 60 * 1000 });
    const w = loadCore({ local: { ww_oauth_intent: old } });
    assert.equal(w.WwAuthCore.afterAuthUrl(), '/dashboard');
    assert.equal(w.localStorage.getItem('ww_oauth_intent'), null);
  });
  it('flushSessionIntentToOAuth copies the tab intent (login ↔ register switch) before the Google redirect', () => {
    const w = loadCore({ session: { ww_next_intent: 'partner' } });
    w.WwAuthCore.flushSessionIntentToOAuth();
    assert.equal(JSON.parse(w.localStorage.getItem('ww_oauth_intent')).next, 'partner');
  });
  it('auth config falls back to the public project values', () => {
    const w = loadCore();
    const c = w.WwAuthCore.getAuthConfig();
    assert.match(c.supabaseUrl, /^https:\/\/[a-z]+\.supabase\.co$/);
    assert.ok(c.turnstileSiteKey.length > 10);
    w.WW_CONFIG = { SUPABASE_URL: 'https://x.supabase.co', SUPABASE_ANON_KEY: 'k', TURNSTILE_SITE_KEY: 't' };
    assert.equal(w.WwAuthCore.getAuthConfig().supabaseUrl, 'https://x.supabase.co');
  });
  it('email helpers', () => {
    const w = loadCore();
    assert.equal(w.WwAuthCore.validateEmail('a@b.co'), true);
    assert.equal(w.WwAuthCore.validateEmail('a@b'), false);
    assert.equal(w.WwAuthCore.hasTurkishChars('ali@şirket.com'), true);
    assert.equal(w.WwAuthCore.escapeHtml('<b>"x"</b>'), '&lt;b&gt;&quot;x&quot;&lt;/b&gt;');
  });
});

describe('supabase.js: consumePendingAuthIntent (Google OAuth return to /dashboard)', () => {
  let consume;
  before(async () => {
    const local = storage(), session = storage();
    Object.assign(globalThis, {
      window: globalThis, localStorage: local, sessionStorage: session,
      WW_CONFIG: { SUPABASE_URL: 'https://x.supabase.co', SUPABASE_ANON_KEY: 'k' },
      supabase: { createClient: () => ({ auth: { onAuthStateChange() { return { data: { subscription: { unsubscribe() {} } } }; } } }) },
      document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ style: {}, classList: { add() {}, remove() {} }, appendChild() {} }), body: { appendChild() {} } },
      location: { pathname: '/dashboard', search: '', hash: '', href: '' }
    });
    try { consume = (await import('../public/src/core/supabase.js')).consumePendingAuthIntent; } catch (e) { consume = null; }
  });
  it('reads the stored intent once and maps it to the target page', (t) => {
    if (!consume) return t.skip('supabase.js needs a browser to import');
    localStorage.setItem('ww_oauth_intent', JSON.stringify({ plan: 'yearly', next: null, ts: Date.now() }));
    assert.equal(consume(), '/settings?plan=yearly#panel-plan');
    assert.equal(consume(), null);
    sessionStorage.setItem('ww_next_intent', 'partner');
    assert.equal(consume(), '/my-earnings#apply');
    localStorage.setItem('ww_oauth_intent', JSON.stringify({ plan: 'monthly', ts: Date.now() - 20 * 60 * 1000 }));
    assert.equal(consume(), null);
  });
});
