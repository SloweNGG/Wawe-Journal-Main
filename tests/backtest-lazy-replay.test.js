// Backtest hesap listesi (2026-12-03, perf): replay modülleri ve Lightweight Charts sayfa başlığında değil, hesap açılınca
// backtest.js'in ensureReplayModules() yükleyicisiyle iner. Bu test sayfayı, yükleyici listesini ve smoke düzeneğini senkron tutar.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = (p) => fs.readFileSync(p, 'utf8');
const page = read('src/pages/backtest.astro');
const js = read('public/interface/backtest/js/backtest.js');
const DIR = 'public/interface/backtest/js/';

// sayfadaki statik bt-*.js etiketleri (sırasıyla)
const pageScripts = [...page.matchAll(/<script src="\/interface\/backtest\/js\/([a-z-]+\.js)"/g)].map((m) => m[1]);
// backtest.js REPLAY_MODULES: [global, adres]
const replay = (() => {
  const block = js.slice(js.indexOf('var REPLAY_MODULES = ['), js.indexOf('];', js.indexOf('var REPLAY_MODULES = [')));
  return [...block.matchAll(/\['(\w+)', '([^']+)'\]/g)].map((m) => ({ global: m[1], url: m[2] }));
})();
const LIST_ONLY = ['bt-symbols.js', 'bt-candles.js', 'bt-engine.js', 'bt-synthetic.js', 'bt-data.js', 'bt-ctrader.js', 'bt-archive.js', 'bt-store.js', 'bt-sync.js', 'bt-plan.js', 'backtest.js'];
const REPLAY_FILES = ['bt-layout.js', 'bt-desk.js', 'bt-look.js', 'bt-ind.js', 'bt-draw.js', 'bt-stats.js', 'bt-range.js', 'bt-fsedit.js'];

describe('backtest: replay scripts load when an account opens', () => {
  it('the page loads only what the account list needs (no chart library, no replay module)', () => {
    assert.deepEqual(pageScripts, LIST_ONLY);
    assert.ok(!/<script[^>]+lightweight-charts/.test(page), 'no eager Lightweight Charts tag');
    for (const f of REPLAY_FILES) assert.ok(!page.includes('/interface/backtest/js/' + f), f + ' is not in the page');
  });

  it('REPLAY_MODULES is complete: Lightweight Charts first, then every replay module, each stamped for the build', () => {
    assert.equal(replay[0].global, 'LightweightCharts');
    assert.match(replay[0].url, /^https:\/\/cdn\.jsdelivr\.net\/npm\/lightweight-charts@4\.1\.3\//);
    assert.deepEqual(replay.slice(1).map((m) => m.url), REPLAY_FILES.map((f) => '/interface/backtest/js/' + f + '?v=__WW_BUILD_ID__'));
    // every module + every list script = every bt-*.js file in the folder (a new module has to be put in one of the two lists)
    const all = fs.readdirSync(DIR).filter((f) => f.endsWith('.js')).sort();
    assert.deepEqual([...LIST_ONLY, ...REPLAY_FILES].sort(), all);
  });

  it('each REPLAY_MODULES global is the one its file defines', () => {
    for (const m of replay.slice(1)) {
      const file = m.url.replace(/\?.*$/, '').split('/').pop();
      assert.match(read(DIR + file), new RegExp('\\b(?:global|window)\\.' + m.global + '\\s*='), file + ' defines ' + m.global);
    }
  });

  it('the boot waits only for list scripts; the replay controllers are mounted by ensureReplay', () => {
    const start = js.slice(js.indexOf('function start()'), js.indexOf('init().catch(bootFailed)'));
    for (const m of replay) assert.ok(!start.includes('window.' + m.global), 'start() does not wait for ' + m.global);
    assert.ok(start.includes('window.WwLazy'), 'start() waits for WwLazy');
    const init = js.slice(js.indexOf('async function init()'), js.indexOf('function rememberedAccount()'));
    assert.ok(!/WwBt(?:Draw|Stats|Layout|FsEdit|Desk|Look|Ind|Range)\./.test(init), 'init() mounts no replay controller');
    const bind = js.slice(js.indexOf('function bindStaticUi()'), js.indexOf('function setupKeyboard()'));
    assert.ok(!/window\.WwBt(?:Look|Ind|Range)\.|setupRange\(\)/.test(bind), 'bindStaticUi mounts no drawer / date panel');
    const mount = js.slice(js.indexOf('function mountReplay()'), js.indexOf('function applyReplayMode()'));
    for (const g of ['WwBtDraw', 'WwBtStats', 'WwBtLayout', 'WwBtFsEdit', 'WwBtDesk', 'WwBtLook', 'WwBtInd']) assert.ok(mount.includes('window.' + g + '.'), 'mountReplay uses ' + g);
    assert.ok(mount.includes('setupRange()'), 'mountReplay creates the date panel');
    const open = js.slice(js.indexOf('async function openAccount('), js.indexOf('function closeReplayState()'));
    assert.match(open, /Promise\.all\(\[L\.store\.listTrades\(id\), ensureReplay\(\)\]\)/, 'openAccount waits for the replay scripts (with the trades)');
    assert.ok(open.indexOf('ensureReplay()') < open.indexOf('DRAW.setAccount'), 'before the drawing controller is used');
  });

  it('ensureReplayModules: one ordered WwLazy load, resolves at once when everything is there, retries after a failure', async () => {
    const src = js.slice(js.indexOf('var replayLoad = null;'), js.indexOf('// After the list is on screen'));
    const calls = [];
    let fail = true;
    const ctx = { window: {}, Promise, Object, Error };
    ctx.window.WwLazy = {
      loadScriptsInOrder(list) {
        calls.push(Array.from(list, (x) => x.url));          // a host-realm array (the vm's arrays have another prototype)
        if (fail) return Promise.reject(new Error('offline'));
        for (const m of replay) ctx.window[m.global] = {};
        return Promise.resolve();
      }
    };
    vm.runInNewContext('var REPLAY_MODULES = ' + JSON.stringify(replay.map((m) => [m.global, m.url])) + ';\n' + src +
      '\nthis.ensure = ensureReplayModules; this.ready = replayModulesReady;', ctx);
    await assert.rejects(ctx.ensure(), (e) => e.code === 'REPLAY_LOAD');
    fail = false;
    await ctx.ensure();
    assert.equal(calls.length, 2, 'a failed load is retried by the next call');
    assert.deepEqual(calls[1], replay.map((m) => m.url), 'every module, in order');
    assert.equal(ctx.ready(), true);
    await ctx.ensure();
    assert.equal(calls.length, 2, 'already loaded (a second SPA visit): no new load');
  });

  it('the idle prefetch waits for the list, respects Save-Data / 2g and only prefetches (no execution)', () => {
    const fn = js.slice(js.indexOf('function prefetchReplaySoon()'), js.indexOf('var replayMount = null;'));
    assert.match(fn, /saveData/);
    assert.match(fn, /2g\$/);
    assert.match(fn, /l\.rel = 'prefetch'/);
    assert.match(fn, /requestIdleCallback/);
    assert.match(js, /showList\(\); prefetchReplaySoon\(\);/, 'started after the list is shown at boot');
  });

  it('the smoke harness loads the page scripts plus WwLazy, not the replay modules', () => {
    const mk = read('tests/smoke/make.py');
    assert.ok(mk.includes("'/interface/shared/lazy-load.js'"), 'lazy-load.js in the harness');
    assert.ok(!mk.includes('lightweight-charts'), 'the chart library comes through ensureReplayModules');
  });
});
