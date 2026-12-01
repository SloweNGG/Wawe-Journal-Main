// Backtest v2, Phase E: the Wawe market archive as a CandleSource (window.WwBtArchive).
// Reads the private Storage bucket "candles" written by scripts/candles/import.mjs:
//   <SYMBOL>/index.json            months, firstT, lastT, updatedAt, per month sha256 + UTC day ledger
//   <SYMBOL>/<YYYY-MM>.json.gz     { v: 1, symbol, month, tf: 'M1', digits, source, rows: [[t, o, h, l, c], ...] }
// Only the real archive is read (never the 'synthetic/' prefix). Months are kept in a small in-memory LRU and in a
// per-user IndexedDB store (ww-candles-archive) keyed by the month's sha256, so a re-imported month is fetched again.
// purgeOthers() drops other users' months; clear() is called on sign-out.
// Errors reject with Error{code}: NOT_FOUND (no such month / symbol not in the archive), FORBIDDEN (the bucket is not
// open to this account yet), CORRUPT (bad file, wrong digits), NETWORK, ABORTED.
// Depends on WwBtSymbols, WwBtCandles. Same interface as bt-data.js (createSyntheticSource) and bt-ctrader.js.
(function (global) {
  'use strict';

  var BUCKET = 'candles', DB = 'ww-candles-archive', STORE = 'months', CACHE_MAX = 8, INDEX_TTL_MS = 10 * 60 * 1000;

  function fail(code, msg) { var e = new Error(msg || code); e.code = code; return e; }

  // ---------------------------------------------------------------- gzip (DecompressionStream; Node tests inject one)
  function defaultGunzip(buf) {
    if (typeof DecompressionStream === 'undefined' || typeof Response === 'undefined') return Promise.reject(fail('UNSUPPORTED', 'no DecompressionStream'));
    var stream = new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).arrayBuffer().then(function (ab) { return new Uint8Array(ab); });
  }
  function bytesToText(u8) {
    if (typeof TextDecoder !== 'undefined') return new TextDecoder('utf-8').decode(u8);
    var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return decodeURIComponent(escape(s));
  }

  // ---------------------------------------------------------------- pure helpers (tested in Node)
  // index.json -> coverage in the shape of the other sources
  function coverageFromIndex(ix, symbolId, nowMs) {
    if (!ix || ix.v !== 1 || ix.symbol !== symbolId || !Array.isArray(ix.months) || !ix.months.length || !(ix.firstT > 0) || !(ix.lastT > 0)) {
      throw fail('NOT_FOUND', 'no archive for ' + symbolId);
    }
    var partial = [];
    ix.months.forEach(function (k) { var f = ix.files && ix.files[k]; if (f && f.complete === false) partial.push(k); });
    // stale: the nightly import has not added a day for more than 4 days (shown as a hint, the data still works)
    return { symbol: symbolId, firstT: ix.firstT, lastT: ix.lastT, months: ix.months.slice(), partial: partial, updatedAt: ix.updatedAt || null,
      stale: !!(nowMs && ix.lastT < Math.floor(nowMs / 1000) - 4 * 86400) };
  }
  // month document -> Minutes (points). Rejects a file of another symbol / month or with other digits than the page.
  function monthToMinutes(doc, symbolId, key, digits) {
    var C = global.WwBtCandles;
    if (!doc || doc.v !== 1 || doc.tf !== 'M1' || !Array.isArray(doc.rows)) throw fail('CORRUPT', 'bad month file');
    if (doc.symbol !== symbolId || doc.month !== key) throw fail('CORRUPT', 'month file of ' + doc.symbol + ' ' + doc.month);
    if (doc.digits !== digits) throw fail('CORRUPT', 'digits ' + doc.digits + ' != ' + digits);
    var m = C.toMinutes(doc.rows, digits);
    if (!m.n) throw fail('NOT_FOUND', 'empty month ' + key);
    return m;
  }
  function errorCode(err) {
    if (!err) return 'NETWORK';
    var st = Number(err.status || err.statusCode || (err.originalError && err.originalError.status));
    var msg = String(err.message || err.error || '');
    if (st === 404 || /not.?found/i.test(msg)) return 'NOT_FOUND';
    if (st === 401 || st === 403 || st === 400 || /row-level security|unauthori[sz]ed|forbidden|jwt/i.test(msg)) return 'FORBIDDEN';
    return 'NETWORK';
  }

  // ---------------------------------------------------------------- IndexedDB cache (per user)
  function createCache(o) {
    o = o || {};
    var idb = o.indexedDB !== undefined ? o.indexedDB : (typeof indexedDB !== 'undefined' ? indexedDB : null);
    var userId = o.userId, dbp = null;
    function open() {
      if (!idb) return Promise.resolve(null);
      if (dbp) return dbp;
      dbp = new Promise(function (resolve) {
        var req;
        try { req = idb.open(DB, 1); } catch (e) { return resolve(null); }
        req.onupgradeneeded = function () { try { req.result.createObjectStore(STORE, { keyPath: 'k' }); } catch (e) { /* exists */ } };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { resolve(null); };
        req.onblocked = function () { resolve(null); };
      });
      return dbp;
    }
    function tx(mode, fn) {
      return open().then(function (db) {
        if (!db) return null;
        return new Promise(function (resolve) {
          try {
            var t = db.transaction(STORE, mode), out = fn(t.objectStore(STORE));
            t.oncomplete = function () { resolve(out && out.result !== undefined ? out.result : null); };
            t.onerror = t.onabort = function () { resolve(null); };
          } catch (e) { resolve(null); }
        });
      });
    }
    return {
      persistent: !!idb,
      get: function (k, sha) {
        return tx('readonly', function (st) { return st.get(userId + '|' + k); }).then(function (rec) {
          return rec && rec.u === userId && rec.sha === sha && rec.n >= 0 ? rec : null;
        });
      },
      put: function (k, sha, m) {
        return tx('readwrite', function (st) { return st.put({ k: userId + '|' + k, u: userId, sha: sha, n: m.n, t: m.t, o: m.o, h: m.h, l: m.l, c: m.c }); });
      },
      purgeOthers: function () {
        return tx('readwrite', function (st) {
          var req = st.openCursor();
          req.onsuccess = function () { var cur = req.result; if (!cur) return; if (cur.value && cur.value.u !== userId) cur.delete(); cur.continue(); };
          return null;
        });
      },
      clear: function () { return tx('readwrite', function (st) { return st.clear(); }); }
    };
  }

  // ---------------------------------------------------------------- the source
  // o: { sb (supabase client), userId, cache (createCache) optional, gunzip(Uint8Array) -> Promise<Uint8Array> optional,
  //      download(path) -> Promise<Uint8Array> optional (tests), now optional }
  function createArchiveSource(o) {
    o = o || {};
    var S = global.WwBtSymbols, C = global.WwBtCandles;
    var nowMs = typeof o.now === 'function' ? o.now : function () { return Date.now(); };
    var gunzip = o.gunzip || defaultGunzip;
    var cache = o.cache || createCache({ userId: o.userId, indexedDB: o.indexedDB });
    var mem = {}, order = [], inflight = {}, indexes = {}, sessionChecked = false;

    function rawDownload(path) {
      if (o.download) return new Promise(function (resolve) { resolve(o.download(path)); });
      if (!o.sb || !o.sb.storage) return Promise.reject(fail('NETWORK', 'no storage client'));
      return o.sb.storage.from(BUCKET).download(path).then(function (r) {
        if (r.error) { var e = fail(errorCode(r.error), String(r.error.message || 'download failed')); e.status = r.error.status || r.error.statusCode; throw e; }
        return r.data.arrayBuffer().then(function (ab) { return new Uint8Array(ab); });
      }, function (err) { throw fail(errorCode(err), String(err && err.message || 'download failed')); });
    }
    // A 404 / permission answer can come from an expired session: check the session once per source, then retry once.
    function download(path) {
      return rawDownload(path).catch(function (e) {
        if (sessionChecked || (e.code !== 'FORBIDDEN' && e.code !== 'NOT_FOUND') || !o.sb || !o.sb.auth) throw e;
        sessionChecked = true;
        return Promise.resolve(o.sb.auth.getSession()).then(function (r) {
          if (!r || !r.data || !r.data.session) throw fail('FORBIDDEN', 'signed out');
          return rawDownload(path);
        });
      });
    }
    function loadIndex(symbolId) {
      var cur = indexes[symbolId];
      if (cur && nowMs() - cur.at < INDEX_TTL_MS) return cur.p;
      var p = download([symbolId, 'index.json'].join('/')).then(function (u8) {
        var ix;
        try { ix = JSON.parse(bytesToText(u8)); } catch (e) { throw fail('CORRUPT', 'index.json is not JSON'); }
        var s = S.get(symbolId);
        if (!s) throw fail('NOT_FOUND', 'unknown symbol ' + symbolId);
        if (ix && ix.digits !== s.digits) throw fail('CORRUPT', 'index digits ' + (ix && ix.digits) + ' != ' + s.digits);
        return ix;
      });
      indexes[symbolId] = { at: nowMs(), p: p };
      p.catch(function () { if (indexes[symbolId] && indexes[symbolId].p === p) delete indexes[symbolId]; });
      return p;
    }
    function touch(ck) {
      var i = order.indexOf(ck); if (i >= 0) order.splice(i, 1);
      order.push(ck);
      while (order.length > CACHE_MAX) delete mem[order.shift()];
    }
    function withAbort(p, signal) {
      if (!signal) return p;
      return new Promise(function (resolve, reject) {
        if (signal.aborted) return reject(fail('ABORTED'));
        var onAbort = function () { reject(fail('ABORTED')); };
        signal.addEventListener('abort', onAbort, { once: true });
        p.then(function (v) { signal.removeEventListener('abort', onAbort); resolve(v); }, function (e) { signal.removeEventListener('abort', onAbort); reject(e); });
      });
    }

    var src = {
      kind: 'archive',
      provider: function () { return 'Wawe Archive'; },
      label: function () { return 'Wawe Archive'; },
      coverage: function (symbolId) {
        return loadIndex(symbolId).then(function (ix) { return coverageFromIndex(ix, symbolId, nowMs()); });
      },
      isCached: function (symbolId, key) { return !!mem[symbolId + '|' + key]; },
      getMonthMinutes: function (symbolId, key, opt) {
        var ck = symbolId + '|' + key, signal = opt && opt.signal;
        if (signal && signal.aborted) return Promise.reject(fail('ABORTED'));
        if (mem[ck]) { touch(ck); return Promise.resolve(mem[ck]); }
        if (!inflight[ck]) {
          inflight[ck] = loadIndex(symbolId).then(function (ix) {
            var f = ix.files && ix.files[key];
            if (!f || !(f.rows > 0) || ix.months.indexOf(key) < 0) throw fail('NOT_FOUND', 'no data for ' + key);
            var s = S.get(symbolId);
            return Promise.resolve(cache.get(ck, f.sha256)).catch(function () { return null; }).then(function (rec) {
              var cached = rec ? { n: rec.n, t: rec.t, o: rec.o, h: rec.h, l: rec.l, c: rec.c, bad: 0 } : null;
              if (cached && C.validMinutes(cached)) return cached;
              return download(symbolId + '/' + key + '.json.gz').then(gunzip).then(function (u8) {
                var doc;
                try { doc = JSON.parse(bytesToText(u8)); } catch (e) { throw fail('CORRUPT', 'month file is not JSON'); }
                var m = monthToMinutes(doc, symbolId, key, s.digits);
                Promise.resolve(cache.put(ck, f.sha256, m)).catch(function () {});
                return m;
              });
            });
          }).then(function (m) { mem[ck] = m; touch(ck); delete inflight[ck]; return m; }, function (e) { delete inflight[ck]; throw e; });
        }
        return withAbort(inflight[ck], signal);
      },
      getMonth: function (symbolId, key, opt) {
        var s = S.get(symbolId);
        return src.getMonthMinutes(symbolId, key, opt).then(function (m) {
          var scale = Math.pow(10, s.digits), rows = new Array(m.n);
          for (var i = 0; i < m.n; i++) rows[i] = [m.t[i], m.o[i] / scale, m.h[i] / scale, m.l[i] / scale, m.c[i] / scale];
          return rows;
        });
      },
      prefetch: function (symbolId, key) {
        try { src.getMonthMinutes(symbolId, key).catch(function () {}); } catch (e) { /* best effort */ }
      },
      // The archive catalog (symbols.json): { state: 'ready', symbols: { EURUSD: { firstT, lastT, months } } } when at least one
      // symbol is in place, { state: 'empty' } when the bucket is readable but holds nothing yet, { state: 'closed' } when the
      // bucket is not open to this account (admin-only stage), { state: 'error' } otherwise. Cached like an index.
      catalog: function () {
        var cur = indexes['*catalog'];
        if (!cur || nowMs() - cur.at >= INDEX_TTL_MS) {
          var p = download('symbols.json').then(function (u8) {
            var j = null;
            try { j = JSON.parse(bytesToText(u8)); } catch (e) { /* treated as error below */ }
            if (!j || j.v !== 1 || !j.symbols || typeof j.symbols !== 'object') return { state: 'error', code: 'CORRUPT' };
            var syms = {};
            Object.keys(j.symbols).forEach(function (id) { if (S.get(id) && j.symbols[id] && j.symbols[id].months > 0) syms[id] = j.symbols[id]; });
            return Object.keys(syms).length ? { state: 'ready', symbols: syms, updatedAt: j.updatedAt || null } : { state: 'empty' };
          }, function (e) {
            var c = e && e.code;
            return { state: c === 'NOT_FOUND' ? 'empty' : c === 'FORBIDDEN' ? 'closed' : 'error', code: c };
          });
          cur = indexes['*catalog'] = { at: nowMs(), p: p };
          p.then(function (r) { if (r.state === 'error' && indexes['*catalog'] && indexes['*catalog'].p === p) delete indexes['*catalog']; });
        }
        return cur.p;
      },
      // { state: 'ready', cov } | { state: 'missing' } (symbol not in the archive) | { state: 'closed' } (bucket not open) | { state: 'error' }
      probe: function (symbolId) {
        return src.coverage(symbolId).then(function (cov) { return { state: 'ready', cov: cov }; }, function (e) {
          var c = e && e.code;
          return { state: c === 'NOT_FOUND' ? 'missing' : c === 'FORBIDDEN' ? 'closed' : 'error', code: c };
        });
      },
      clear: function () { mem = {}; order = []; indexes = {}; return Promise.resolve(cache.clear()).catch(function () {}); },
      purgeOthers: function () { return Promise.resolve(cache.purgeOthers()).catch(function () {}); }
    };
    return src;
  }

  global.WwBtArchive = {
    BUCKET: BUCKET, DB: DB,
    createArchiveSource: createArchiveSource, createCache: createCache,
    coverageFromIndex: coverageFromIndex, monthToMinutes: monthToMinutes, errorCode: errorCode
  };
})(typeof window !== 'undefined' ? window : globalThis);
