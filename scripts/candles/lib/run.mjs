// The import run: for every symbol take the lock, find the days that still need data, fetch them from the source,
// merge with the stored month, check quality, write the month file, then the index (the index never points to a file
// that is not written yet), release the lock. Returns a report; `ok: false` when anything failed (the CLI exits 1).
import { S, marketOpenDay } from './symbols.mjs';
import {
  paths, encodeMonth, decodeMonth, validateMonth, buildDayLedger, daysToFetch, parseIndex, withMonth,
  makeLock, isLockActive, sha256, monthStart, nextMonth, monthsBetween, monthKeyOf, maskSecrets, DAY,
  catalogPath, parseCatalog, withCatalogSymbol
} from './format.mjs';

// o: { store, source, symbols: [ids], months: [keys], mode: 'backfill'|'daily', prefix, force, dryRun, allowDisabled,
//      now: () => ms, owner, log: (line) => void, secrets: [..] }
export async function runImport(o) {
  const nowMs = o.now ? o.now() : Date.now();
  const feedEndSec = Math.floor(nowMs / 86400000) * 86400;         // complete UTC days only (00:00 UTC today, exclusive)
  const secrets = (o.secrets || []).concat(o.source.secrets || []);
  const log = (line) => (o.log || console.log)(maskSecrets(line, secrets));
  const report = {
    startedAt: new Date(nowMs).toISOString(), finishedAt: null, mode: o.mode, source: o.source.id, sourceKind: o.source.kind,
    target: o.store.describe(), prefix: o.prefix || '', dryRun: !!o.dryRun, ok: true, symbols: {}
  };

  for (const id of o.symbols) {
    const sym = S.get(id);
    const rep = report.symbols[id] = { status: 'ok', months: {}, errors: [], warnings: [] };
    const fail = (msg) => { rep.status = 'failed'; report.ok = false; rep.errors.push(maskSecrets(msg, secrets)); log(`  ✗ ${id}: ${msg}`); };
    if (!sym) { fail('unknown symbol (not in bt-symbols.js)'); continue; }
    if (o.source.kind === 'real' && !sym.enabled && !o.allowDisabled) {
      rep.status = 'skipped'; rep.warnings.push('enabled:false in bt-symbols.js (no licensed source); use --allow-disabled only as the owner');
      log(`  – ${id}: skipped (enabled:false, licence gate)`); continue;
    }
    if (!o.source.supports(sym)) { rep.status = 'skipped'; rep.warnings.push('source does not support this symbol'); continue; }

    const P = paths(o.prefix, id);
    let lockHeld = false;
    try {
      if (!o.dryRun) {
        const cur = await o.store.get(P.lock).then((b) => (b ? JSON.parse(b.toString('utf8')) : null)).catch(() => null);
        if (isLockActive(cur, nowMs)) {
          rep.status = 'locked'; rep.warnings.push(`locked by ${cur.owner} until ${cur.expiresAt}`);
          log(`  – ${id}: locked by ${cur.owner} until ${cur.expiresAt}`); continue;
        }
        await o.store.put(P.lock, Buffer.from(JSON.stringify(makeLock(o.owner, nowMs))), 'application/json');
        lockHeld = true;
      }

      let index = parseIndex(await o.store.get(P.index), id, sym.digits);
      let wrote = false;
      const firstAllowed = sym.dataStart || '2000-01';
      const months = o.months.filter((k) => k >= firstAllowed && monthStart(k) < feedEndSec);

      for (const month of months) {
        const entry = index.files[month] || null;
        const days = o.force ? daysToFetch(month, null, feedEndSec) : daysToFetch(month, entry, feedEndSec);
        if (!days.length) { rep.months[month] = { status: 'complete' }; continue; }

        let fetched, fetchErr = null;
        try { fetched = await o.source.fetchDays(sym, month, days); } catch (e) { fetchErr = e; fetched = []; }

        // keep the stored rows of days that are not refetched
        let rows = [];
        if (entry && !o.force) {
          const old = await o.store.get(P.month(month));
          if (old) {
            const doc = decodeMonth(old);
            const want = new Set(days);
            rows = doc.rows.filter((r) => !want.has(new Date(r[0] * 1000).toISOString().slice(0, 10)));
          }
        }
        const byT = new Map();
        for (const r of rows) byT.set(r[0], r);
        for (const r of fetched) byT.set(r[0], r);
        const merged = Array.from(byT.values()).sort((a, b) => a[0] - b[0]);

        const failedDays = fetchErr ? new Set(days) : null;
        const ledger = buildDayLedger(merged, month, {
          source: o.source.id, feedEndSec, failedDays, marketOpenDay: (d) => marketOpenDay(id, d)
        });
        if (fetchErr) fail(`${month}: source error: ${fetchErr.message}`);

        if (!merged.length) {
          rep.months[month] = { status: fetchErr ? 'failed' : 'empty', days: summarize(ledger) };
          if (!fetchErr) rep.warnings.push(`${month}: the source returned no bars`);
          continue;
        }

        const buf = encodeMonth({ symbol: id, month, digits: sym.digits, source: o.source.id, rows: merged });
        const q = validateMonth(decodeMonth(buf), { symbol: id, month, digits: sym.digits, isOpen: (ms) => S.isOpen(ms, id) });
        q.warnings.forEach((w) => rep.warnings.push(`${month}: ${w}`));
        if (!q.ok) {
          fail(`${month}: quality check failed: ${q.errors.slice(0, 5).join('; ')}`);
          rep.months[month] = { status: 'rejected', errors: q.errors.slice(0, 20) };
          continue;                                                    // a broken month is never uploaded
        }

        const complete = monthStart(nextMonth(month)) <= feedEndSec;
        const newEntry = {
          sha256: sha256(buf), rows: q.stats.rows, bytes: buf.length, source: o.source.id,
          firstT: q.stats.firstT, lastT: q.stats.lastT, complete, days: ledger
        };
        if (!o.dryRun) {
          await o.store.put(P.month(month), buf, 'application/gzip');
          index = withMonth(index, month, newEntry, new Date(nowMs).toISOString());
          await o.store.put(P.index, Buffer.from(JSON.stringify(index)), 'application/json');
          wrote = true;
        }
        rep.months[month] = { status: o.dryRun ? 'dry-run' : 'written', rows: q.stats.rows, bytes: buf.length, days: summarize(ledger) };
        log(`  ✓ ${id} ${month}: ${q.stats.rows} bars, ${buf.length} bytes${o.dryRun ? ' (dry run)' : ''}`);
      }
      if (wrote) {                                                     // the catalog last: it only lists data that is in place
        const cat = parseCatalog(await o.store.get(catalogPath(o.prefix)));
        await o.store.put(catalogPath(o.prefix), Buffer.from(JSON.stringify(withCatalogSymbol(cat, index, new Date(nowMs).toISOString()))), 'application/json');
      }
    } catch (e) {
      fail(e && e.message ? e.message : String(e));
    } finally {
      if (lockHeld) await o.store.remove(P.lock).catch((e) => rep.warnings.push(`lock not removed: ${e.message}`));
    }
  }
  report.finishedAt = new Date(o.now ? o.now() : Date.now()).toISOString();
  return report;
}

function summarize(ledger) {
  const out = { ok: 0, closed: 0, missing: 0, failed: 0 };
  for (const d of Object.values(ledger)) out[d.status] = (out[d.status] || 0) + 1;
  return out;
}

// Months of a run. daily: the month of yesterday (UTC) and, on the first days of a month, the month before it.
export function monthsFor(mode, opts, nowMs) {
  const feedEndSec = Math.floor(nowMs / 86400000) * 86400;
  const lastDayMonth = monthKeyOf(feedEndSec - DAY);
  if (mode === 'daily') {
    const prev = monthKeyOf(monthStart(lastDayMonth) - DAY);
    return [prev, lastDayMonth];
  }
  return monthsBetween(opts.from, opts.to || lastDayMonth);
}
