// add-trade: the page script (public/interface/add-trade/js/add-trade-page.js, loaded blocking) runs before bundle.js (a
// deferred module that defines requireAuth and applyDecimalFix). Opened directly (reload, bookmark) its init must wait for
// DOMContentLoaded; opened through the SPA router (the router collects DOMContentLoaded listeners and fires them after the
// page scripts) it must start too. Since f0e153e the init called requireAuth at parse time, found it undefined and silently
// stopped: no session, journal, date or strategies; CSV / bulk failed with "currentUser null".
// (Ported from chore/cleanup 48d408b0; master fixed the same order with initAddTradePage, which this test pins.)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const src = fs.readFileSync('public/interface/add-trade/js/add-trade-page.js', 'utf8');
const start = src.indexOf("if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAddTradePage);");
const boot = src.slice(start, src.indexOf('else initAddTradePage();', start) + 'else initAddTradePage();'.length);

function run(readyState) {
  const listeners = [];
  const ctx = { document: { readyState, addEventListener: (type, fn) => listeners.push({ type, fn }) }, calls: [] };
  vm.runInNewContext('function initAddTradePage() { calls.push("init"); }\n' + boot, ctx);
  return { ctx, listeners };
}

describe('add-trade init order', () => {
  it('direct open (document still loading): init waits for DOMContentLoaded', () => {
    assert.ok(start > 0, 'boot line found');
    const { ctx, listeners } = run('loading');
    assert.deepEqual(ctx.calls, []);
    assert.equal(listeners.length, 1);
    assert.equal(listeners[0].type, 'DOMContentLoaded');
    listeners[0].fn();
    assert.deepEqual(ctx.calls, ['init']);
  });

  it('document already parsed: init starts at once', () => {
    for (const state of ['interactive', 'complete']) {
      const { ctx, listeners } = run(state);
      assert.deepEqual(ctx.calls, ['init'], state);
      assert.equal(listeners.length, 0, state);
    }
  });

  it('requireAuth is only reached through initAddTradePage; the decimal fix waits for DOMContentLoaded', () => {
    const fn = src.slice(src.indexOf('function initAddTradePage() {'), start);
    assert.match(fn, /currentUser = await requireAuth\(\);/);
    assert.equal((src.match(/await requireAuth\(\)/g) || []).length, 1, 'no other parse-time requireAuth call');
    assert.match(fn, /catch\(e\) \{\s*console\.error\('\[add-trade\] başlatılamadı:', e\);/, 'init errors are logged, not swallowed');
    assert.match(src, /document\.addEventListener\('DOMContentLoaded', function\(\) \{\s*applyDecimalFix\(/);
  });
});
