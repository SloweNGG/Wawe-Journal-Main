#!/usr/bin/env node
// Wawe candle archive importer (Backtest Phase E). Node 22+, no npm packages.
//
//   node scripts/candles/import.mjs --mode daily --source custom-http
//   node scripts/candles/import.mjs --mode backfill --source synthetic --symbols EURUSD,XAUUSD --from 2025-01 --to 2025-06 --local-dir ./tmp/candles
//
// Options
//   --mode backfill|daily     daily (default): yesterday's month (+ the month before); backfill: --from .. --to
//   --source <name>           synthetic | custom-http (see lib/sources/)
//   --symbols A,B,...         default: every symbol with enabled:true (real sources) / every symbol (synthetic)
//   --from YYYY-MM --to YYYY-MM   backfill range (to defaults to the month of yesterday)
//   --local-dir <path>        write into a local folder instead of Supabase Storage
//   --report <file.json>      write the run report (secrets masked)
//   --force                   refetch days that are already booked ok/closed
//   --dry-run                 fetch and check, write nothing (no lock either)
//   --allow-disabled          OWNER ONLY: import a real source for a symbol with enabled:false
//   --allow-synthetic-upload  synthetic data to Supabase Storage (always under the 'synthetic/' prefix)
//   --seed <n>                synthetic seed (default 1, the one the page uses)
// Supabase target: env SUPABASE_URL and SUPABASE_SECRET_KEY (service role / secret key). Never logged.
// Exit code: 0 ok, 1 something failed (the report says what), 2 bad usage.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runImport, monthsFor } from './lib/run.mjs';
import { createSource, sourceNames } from './lib/sources/index.mjs';
import { createLocalStore, createSupabaseStore } from './lib/store.mjs';
import { S } from './lib/symbols.mjs';
import { isMonthKey, maskSecrets } from './lib/format.mjs';

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { out._.push(a); continue; }
    const [k, inline] = a.slice(2).split('=');
    const flag = ['force', 'dry-run', 'allow-disabled', 'allow-synthetic-upload', 'help'].includes(k);
    out[k] = flag ? true : (inline !== undefined ? inline : argv[++i]);
  }
  return out;
}

function usage(msg) {
  if (msg) console.error('error: ' + msg);
  console.error('usage: node scripts/candles/import.mjs --source <' + sourceNames().join('|') + '> [--mode daily|backfill] [--symbols A,B] [--from YYYY-MM --to YYYY-MM] [--local-dir DIR] [--report FILE] [--dry-run]');
  process.exit(2);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) usage();
  const mode = args.mode || 'daily';
  if (mode !== 'daily' && mode !== 'backfill') usage('--mode must be daily or backfill');
  if (!args.source) usage('--source is required');
  if (mode === 'backfill' && !isMonthKey(args.from)) usage('--from YYYY-MM is required for backfill');
  if (args.to && !isMonthKey(args.to)) usage('--to must be YYYY-MM');

  const source = createSource(args.source, { seed: args.seed !== undefined ? Number(args.seed) : 1 });
  const synthetic = source.kind === 'synthetic';
  const prefix = synthetic ? 'synthetic/' : '';                       // synthetic data never lands in the real archive

  const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  let store;
  if (args['local-dir']) store = createLocalStore(args['local-dir']);
  else {
    if (synthetic && !args['allow-synthetic-upload']) usage('synthetic data goes to --local-dir; add --allow-synthetic-upload to send it to Storage (synthetic/ prefix)');
    if (!process.env.SUPABASE_URL || !secret) usage('SUPABASE_URL and SUPABASE_SECRET_KEY are required without --local-dir');
    store = createSupabaseStore({ url: process.env.SUPABASE_URL, key: secret });
  }

  const all = S.list();
  const symbols = args.symbols
    ? String(args.symbols).split(',').map((s) => s.trim().toUpperCase()).filter(Boolean)
    : all.filter((s) => synthetic || s.enabled).map((s) => s.id);
  if (!symbols.length) {
    console.log('No symbol to import: every symbol is enabled:false in bt-symbols.js (no licensed source yet). Nothing to do.');
    writeReport(args.report, { ok: true, skipped: 'no enabled symbols', source: source.id, mode });
    return;
  }

  const months = monthsFor(mode, { from: args.from, to: args.to }, Date.now());
  console.log(`candles import: mode=${mode} source=${source.id} target=${store.describe()} prefix='${prefix}' symbols=${symbols.join(',')} months=${months[0]}..${months[months.length - 1]}`);

  const report = await runImport({
    store, source, symbols, months, mode, prefix,
    force: !!args.force, dryRun: !!args['dry-run'], allowDisabled: !!args['allow-disabled'],
    owner: `${os.hostname()}:${process.pid}${process.env.GITHUB_RUN_ID ? ':gh-' + process.env.GITHUB_RUN_ID : ''}`,
    secrets: [secret]
  });
  writeReport(args.report, report, [secret]);
  console.log(report.ok ? 'done: ok' : 'done: FAILED (see the report)');
  if (!report.ok) process.exit(1);
}

function writeReport(file, report, secrets = []) {
  if (!file) return;
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  fs.writeFileSync(file, maskSecrets(JSON.stringify(report, null, 2), secrets));
}

main().catch((e) => {
  const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  console.error('import failed: ' + maskSecrets(e && e.stack ? e.stack : String(e), [secret, process.env.CANDLES_HTTP_TOKEN]));
  process.exit(1);
});
