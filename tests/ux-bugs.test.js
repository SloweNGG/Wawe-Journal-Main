// fix/ux-bugs: kullanıcı hataları (tarayıcı kontrolleri: scripts/perf/verify-ux-bugs.mjs)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p) => fs.readFileSync(p, 'utf8');

describe('1 — Calendar: Quick Add reopens right after saving; saved trades show without reload', () => {
  it('on pages with the + button the toast sits above it (it covered the button and took the first click)', () => {
    const css = read('public/styles.css');
    assert.match(css, /body\[data-quick-add\] \.ww-toast-container \{ bottom: calc\(2rem \+ 54px \+ 0\.75rem\); \}/);
    assert.match(css, /@media \(max-width: 768px\) \{\s*body\[data-quick-add\] \.ww-toast-container \{ bottom: calc\(1\.25rem \+ 48px \+ 0\.5rem\); \}/);
    const qa = read('public/interface/quick-add/css/quick-add.css');
    // ölçüler FAB ile aynı kalmalı
    assert.match(qa, /\.quick-add-fab \{\s*position: fixed;\s*bottom: 2rem;\s*right: 2rem;[\s\S]*?width: 54px;\s*height: 54px;/);
    assert.match(qa, /@media \(max-width: 768px\) \{[\s\S]*?bottom: 1\.25rem;\s*right: 1\.25rem;\s*width: 48px;\s*height: 48px;/);
    assert.match(read('src/layouts/Layout.astro'), /data-quick-add=\{showQuickAdd \? '' : undefined\}/);
  });

  it('calendar listens to trade-saved once per page (scoped) and refetches', () => {
    const cal = read('public/interface/calendar/js/calendar.js');
    // one page-scoped listener (reloadCalendarData: debounced, drops the trades cache, refetches the active journal)
    assert.equal((cal.match(/\.on\(window, 'trade-saved'|addEventListener\('trade-saved'/g) || []).length, 1, 'exactly one listener');
    assert.match(cal, /CAL_PAGE\.on\(window, 'trade-saved', reloadCalendarData\);/);
    const fn = cal.slice(cal.indexOf('function reloadCalendarData()'), cal.indexOf("CAL_PAGE.on(window, 'trade-saved'"));
    assert.match(fn, /fetchFreshCalendarTrades\(calUserId, jid, false\);/);
    assert.match(cal, /async function initCalendar\(\) \{\s*if \(isCalendarInitialized\) return;\s*isCalendarInitialized = true;/);
  });
});

describe('2 — notifications are not marked read on page open; profile heartbeat writes only what changed', () => {
  it('mark-read functions run only from user clicks (onclick), never programmatically', () => {
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]));
    const files = [...walk('public'), ...walk('src')].filter((f) => /\.(m?js|astro|html)$/.test(f) && !f.endsWith('bundle.js'));
    const calls = [];
    for (const f of files) {
      for (const m of read(f).matchAll(/(.{0,40})\b(wwMarkAllAsRead|wwMarkAsRead)\s*\(/g)) {
        if (/function\s*$/.test(m[1]) || /window\.\w+\s*=\s*async\s*$/.test(m[1])) continue;
        if (/onclick=/.test(m[1]) || /&&\s*window\.$/.test(m[1])) continue;   // onclick="window.wwMarkAllAsRead && window.wwMarkAllAsRead()"
        // navbar: a click on a notification's own action button (wwRunNotifAction) marks that one notification read
        if (f.endsWith('navbar.js') && /function wwRunNotifAction\(/.test(read(f).slice(Math.max(0, m.index - 400), m.index))) continue;
        calls.push(f + ': ' + m[0].trim());
      }
    }
    assert.deepEqual(calls, []);
    assert.match(read('public/components/navbar/navbar.js'), /if \(willOpen\) wwMarkBellSeen\(\);/);   // zil açılınca yalnızca "görüldü"
  });

  it('throttledUpdateLastActive: last_active every time, email/username only first time or when changed', async () => {
    const src = read('public/src/core/supabase.js');
    const fn = src.slice(src.indexOf('export async function throttledUpdateLastActive'), src.indexOf('// ── LOGOUT'));
    const store = {}, writes = [];
    const sb = { from: () => ({ update: (d) => ({ eq: () => ({ select: async () => { writes.push(Object.keys(d).sort().join('+')); return { data: [{ id: 'u1' }], error: null }; } }) }), insert: () => ({ catch() {} }) }) };
    const run = new Function('sb', 'safeLocalStorageGet', 'safeLocalStorageSet', 'ACTIVE_THROTTLE_MS', fn.replace('export async function', 'return async function'))(
      sb, (k, d) => (k in store ? store[k] : d), (k, v) => { store[k] = v; }, 5 * 60 * 1000);
    const user = { id: 'u1', email: 'a@b.c', user_metadata: { username: 'ali' } };
    await run(user); delete store.ww_last_active_push;
    await run(user); delete store.ww_last_active_push;
    await run({ ...user, user_metadata: { username: 'veli' } });
    await run(user);   // 5 dk içinde: hiç yazmaz
    assert.deepEqual(writes, ['email+last_active+username', 'last_active', 'email+last_active+username']);
  });
});

describe('3 — upgrade modal accessibility', () => {
  // markup in the component; the script moved to public/components/upgrade-modal/upgrade-modal.js (perf: page scripts in files)
  const markup = read('src/components/UpgradeModal.astro');
  const src = read('public/components/upgrade-modal/upgrade-modal.js');
  // fonksiyon gövdesi: tanımdan bir sonraki "\n  };\n" (2 boşluk girintili kapanış) satırına kadar
  const fn = (name) => { const a = src.indexOf('window.' + name + ' = function'); return src.slice(a, src.indexOf('\n  };\n', a)); };
  it('closed markup unchanged: backdrop aria-hidden="true", dialog role / aria-modal / aria-labelledby → title', () => {
    assert.match(markup, /<div id="ww-upgrade-modal-backdrop" data-ww-up class="ww-up-backdrop" aria-hidden="true" style="display:none;">\s*<div data-ww-up class="ww-up-modal" role="dialog" aria-modal="true" aria-labelledby="ww-up-notice-title">/);
    assert.match(markup, /id="ww-up-notice-title"/);
  });
  it('open: remembers the opener, removes aria-hidden, makes the background inert, focuses the primary button after activation', () => {
    const o = fn('openUpgradeModal');
    assert.match(o, /a11y\.opener = active && active !== document\.body && !backdrop\.contains\(active\) \? active : null;/);
    assert.match(o, /backdrop\.removeAttribute\('aria-hidden'\);/);
    assert.match(o, /if \(!wasOpen\) setBackgroundInert\(backdrop, true\);/);
    assert.match(o, /getElementById\('ww-up-btn-upgrade'\)/);
    assert.match(o, /backdrop\.classList\.add\('active'\);\s*requestAnimationFrame\(focusFirst\);\s*setTimeout\(focusFirst, 260\);/);
  });
  it('close: removes inert, returns focus to the opener, restores aria-hidden', () => {
    const c = fn('closeUpgradeModal');
    assert.match(c, /setBackgroundInert\(backdrop, false\);[\s\S]*opener\.focus\(\{ preventScroll: true \}\)[\s\S]*backdrop\.setAttribute\('aria-hidden', 'true'\);/);
  });
  it('Tab / Shift+Tab are trapped inside; Esc / × / backdrop handlers kept', () => {
    assert.match(src, /backdrop\.addEventListener\('keydown', function\(e\) \{\s*if \(e\.key !== 'Tab' \|\| backdrop\.hasAttribute\('aria-hidden'\)\) return;/);
    assert.match(src, /if \(e\.shiftKey && i <= 0\) \{ e\.preventDefault\(\); list\[list\.length - 1\]\.focus\(\); \}/);
    assert.match(src, /e\.key === 'Escape' && backdrop && backdrop\.classList\.contains\('active'\)/);
    assert.match(src, /closeBtn\.addEventListener\('click', function\(e\) \{\s*e\.stopPropagation\(\);\s*window\.closeUpgradeModal\(\);/);
    assert.match(src, /if \(e\.target === backdrop\) \{\s*window\.closeUpgradeModal\(\);/);
  });
});
