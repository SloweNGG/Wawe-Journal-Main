// supabase/functions/_shared/news-perf.ts
// How the member trades around high-impact news (econ-calendar { perf: true } for the panel, ai-coach for the coach).
// Pure (Node tests): no I/O.
//   - A "news trade": a closed live trade with a real time whose known time span touches the window of a high-impact
//     event that moves its pair (_shared/econ-calendar.ts moves()): from NEWS_BEFORE_MS before the event to NEWS_AFTER_MS
//     after it. Synced trades (cTrader, MT5) store the CLOSE time in trade_date (exit_date = the same), so their span is
//     one instant: closed between 15 minutes before and 30 minutes after the news. A trade with a later exit_date
//     (manual entry with times, imports) uses the whole span [trade_date, exit_date].
//   - No time: trade_date at exactly 00:00:00.000 UTC is a date-only entry (the forms store "YYYY-MM-DD"): left out, as
//     are backtest replays and open trades (exit_price empty, same rule as trade-metrics.js).
//   - The news cache starts on 2026-11-15 (NEWS_HISTORY_FROM): trades before it are not judged at all (neither news nor
//     other trades), so "other" is the same period without news.
//   - Results below NEWS_MIN_N trades are returned but marked thin (the client and the coach do not quote them).

import { isClosed } from './trade-summary.ts';
import { moves, pairLabel, pairOf, symbolCurrencies, type EconEvent } from './econ-calendar.ts';

export const NEWS_BEFORE_MS = 15 * 60e3;
export const NEWS_AFTER_MS = 30 * 60e3;
export const NEWS_HISTORY_FROM = '2026-11-15T00:00:00.000Z';
export const NEWS_MIN_N = 3;
export const TAGGED_MAX = 1000;
export const KINDS_MAX = 60;

export interface PerfTrade {
  id?: string; journal_id?: string | null; symbol: string; trade_date: string; exit_date?: string | null;
  pnl?: number | string | null; exit_price?: number | string | null; platform_source?: string | null;
}
export interface Bucket { n: number; wins: number; losses: number; pnl: number; win_rate: number | null; thin: boolean }

const num = (v: unknown): number => { const n = typeof v === 'number' ? v : parseFloat(String(v ?? '')); return Number.isFinite(n) ? n : NaN; };
const r2 = (v: number) => Math.round(v * 100) / 100;

// closed, live, with a real time of day
export function timedTrade(t: PerfTrade): boolean {
  if (!t || !t.symbol || String(t.platform_source || '') === 'backtest') return false;
  if (!isClosed(t)) return false;
  const a = Date.parse(String(t.trade_date || ''));
  if (!Number.isFinite(a) || a % 86400000 === 0) return false;
  return true;
}
// [start, end] in ms; an exit_date before the entry (bad data) is ignored
export function tradeSpan(t: PerfTrade): [number, number] {
  const a = Date.parse(t.trade_date), b = t.exit_date ? Date.parse(t.exit_date) : NaN;
  return Number.isFinite(b) && b > a ? [a, b] : [a, a];
}
// the key of a recurring release ("USD|Non-Farm Employment Change"): its history across weeks
export const kindKey = (e: { currency: string; title: string }) => `${e.currency}|${e.title}`;

function bucket(): Bucket { return { n: 0, wins: 0, losses: 0, pnl: 0, win_rate: null, thin: true }; }
function add(b: Bucket, p: number) { b.n++; if (Number.isFinite(p)) { b.pnl += p; if (p > 0) b.wins++; else if (p < 0) b.losses++; } }
function done(b: Bucket): Bucket {
  return { ...b, pnl: r2(b.pnl), win_rate: b.wins + b.losses ? Math.round((b.wins / (b.wins + b.losses)) * 1000) / 10 : null, thin: b.n < NEWS_MIN_N };
}

// the high-impact events whose window (before / after, ms) a trade touches and that move its pair; events sorted by time
export function newsHits(t: PerfTrade, events: EconEvent[], before = NEWS_BEFORE_MS, after = NEWS_AFTER_MS): EconEvent[] {
  const label = pairLabel(t.symbol);
  if (!label || !symbolCurrencies(label).length) return [];
  const p = pairOf(label), [a, b] = tradeSpan(t), out: EconEvent[] = [];
  for (const e of events) {
    if (e.impact !== 'high') continue;
    const at = Date.parse(e.event_at);
    if (at - before > b) break;                              // sorted: everything after starts later
    if (at + after < a) continue;
    if (moves(p, e)) out.push(e);
  }
  return out;
}

// UTC hours the member trades in (from the spans of their timed trades, ±1 hour), null when there are too few trades to
// say (the panel then dims nothing). 24 numbers: 1 = active.
export const HOURS_MIN_TRADES = 20;
export function activeHours(trades: PerfTrade[]): number[] | null {
  const timed = trades.filter(timedTrade);
  if (timed.length < HOURS_MIN_TRADES) return null;
  const c = new Array(24).fill(0);
  for (const t of timed) {
    const [a, b] = tradeSpan(t);
    const h0 = new Date(a).getUTCHours(), span = Math.min(23, Math.floor((b - a) / 3600e3));
    for (let i = 0; i <= span; i++) c[(h0 + i) % 24]++;
  }
  return c.map((_, h) => (c[(h + 23) % 24] + c[h] + c[(h + 1) % 24] > 0 ? 1 : 0));
}

// events: any impact, sorted or not (only high ones are used). now: for nothing but the "since" stamp.
export function newsPerformance(trades: PerfTrade[], events: EconEvent[]) {
  const evs = events.filter((e) => e.impact === 'high').slice().sort((x, y) => Date.parse(x.event_at) - Date.parse(y.event_at));
  const from = Date.parse(NEWS_HISTORY_FROM);
  const news = bucket(), other = bucket();
  const kinds = new Map<string, Bucket & { currency: string; title: string; last_at: string; event_ids: string[] }>();
  const ccys = new Map<string, Bucket>();
  const tagged: Record<string, { e: string; t: string }> = {};
  let taggedN = 0;
  const timed = trades.filter((t) => timedTrade(t) && tradeSpan(t)[1] >= from)
    .sort((x, y) => tradeSpan(y)[1] - tradeSpan(x)[1]);              // newest first: the tag cap keeps the recent ones
  for (const t of timed) {
    const p = num(t.pnl), hits = newsHits(t, evs);
    if (!hits.length) { add(other, p); continue; }
    add(news, p);
    // one trade counts once per release kind and once per currency, however many events of it it touched
    const seenK = new Set<string>(), seenC = new Set<string>();
    for (const e of hits) {
      const k = kindKey(e);
      if (!seenK.has(k)) {
        seenK.add(k);
        let kb = kinds.get(k);
        if (!kb) { kb = { ...bucket(), currency: e.currency, title: e.title, last_at: e.event_at, event_ids: [] }; kinds.set(k, kb); }
        add(kb, p);
        if (e.event_at > kb.last_at) kb.last_at = e.event_at;
        if (!kb.event_ids.includes(e.id)) kb.event_ids.push(e.id);
      }
      if (!seenC.has(e.currency)) { seenC.add(e.currency); const cb = ccys.get(e.currency) || bucket(); add(cb, p); ccys.set(e.currency, cb); }
    }
    if (t.id && taggedN < TAGGED_MAX) { tagged[t.id] = { e: hits[0].id, t: `${hits[0].currency === 'ALL' ? '' : hits[0].currency + ' '}${hits[0].title}` }; taggedN++; }
  }
  const byKind: Record<string, any> = {};
  [...kinds.entries()].sort((a, b) => b[1].n - a[1].n || b[1].last_at.localeCompare(a[1].last_at)).slice(0, KINDS_MAX)
    .forEach(([k, v]) => { const { event_ids, ...rest } = v; byKind[k] = { ...done(rest as Bucket), currency: v.currency, title: v.title, last_at: v.last_at, events: event_ids.length }; });
  const byCcy: Record<string, Bucket> = {};
  [...ccys.entries()].sort((a, b) => b[1].n - a[1].n).forEach(([c, v]) => { byCcy[c] = done(v); });
  return {
    since: NEWS_HISTORY_FROM, window_min: { before: NEWS_BEFORE_MS / 60e3, after: NEWS_AFTER_MS / 60e3 },
    timed_trades: timed.length, news: done(news), other: done(other), by_kind: byKind, by_currency: byCcy, tagged,
  };
}

// the coach's short version: totals and the release kinds / currencies with enough trades (no per-trade tags)
export function coachNewsPerformance(perf: ReturnType<typeof newsPerformance>) {
  const strip = (b: Bucket) => ({ trades: b.n, wins: b.wins, losses: b.losses, win_rate: b.win_rate, net: b.pnl });
  const kinds = Object.values(perf.by_kind).filter((k: any) => !k.thin).slice(0, 8)
    .map((k: any) => ({ release: `${k.currency === 'ALL' ? 'global' : k.currency} ${k.title}`, ...strip(k) }));
  const ccys = Object.entries(perf.by_currency).filter(([, b]) => !b.thin).slice(0, 6).map(([c, b]) => ({ currency: c === 'ALL' ? 'global' : c, ...strip(b) }));
  return {
    rule: `closed trades whose time touches ${perf.window_min.before} min before to ${perf.window_min.after} min after a high-impact release that moves the pair; synced trades only have their close time`,
    since: perf.since.slice(0, 10), trades_with_time: perf.timed_trades,
    news_trades: strip(perf.news), other_trades: strip(perf.other),
    ...(perf.news.thin ? { note: `fewer than ${NEWS_MIN_N} news trades: too few to judge` } : {}),
    ...(kinds.length ? { by_release: kinds } : {}), ...(ccys.length ? { by_currency: ccys } : {}),
  };
}

// ---------------------------------------------------------------- prop firm news rule
// prop_accounts.rules.news_rule = { enabled: true, minutes: N } (set in the journal's prop wizard, no migration: rules is
// jsonb): no trade from N minutes before to N minutes after a high-impact release that moves the pair. The firms' own
// rules differ (and change), so the member types N; nothing is preset. 0 = no rule.
export const NEWS_RULE_MAX_MIN = 30;
export function newsRuleMinutes(rules: any): number {
  const r = rules && typeof rules === 'object' ? rules.news_rule : null;
  const m = r && r.enabled ? Math.round(Number(r.minutes)) : 0;
  return Number.isFinite(m) && m >= 1 && m <= NEWS_RULE_MAX_MIN ? m : 0;
}
export const VIOLATIONS_MAX = 50;
// the account's trades (its journal, from its start date) that touch the rule's window; newest first
export function propNewsViolations(acc: { id: string; journal_id: string; rules?: any; start_date?: string | null }, trades: PerfTrade[], events: EconEvent[]) {
  const m = newsRuleMinutes(acc.rules);
  if (!m) return null;
  const evs = events.filter((e) => e.impact === 'high').slice().sort((x, y) => Date.parse(x.event_at) - Date.parse(y.event_at));
  const start = Date.parse(String(acc.start_date || '').slice(0, 10) + 'T00:00:00Z');
  const list: { trade_id: string | null; symbol: string; at: string; event: string; event_at: string }[] = [];
  const mine = trades.filter((t) => t.journal_id === acc.journal_id && timedTrade(t) && (!Number.isFinite(start) || tradeSpan(t)[1] >= start))
    .sort((x, y) => tradeSpan(y)[1] - tradeSpan(x)[1]);
  for (const t of mine) {
    const hits = newsHits(t, evs, m * 60e3, m * 60e3);
    if (!hits.length) continue;
    const e = hits[0];
    list.push({ trade_id: t.id || null, symbol: t.symbol, at: new Date(tradeSpan(t)[1]).toISOString(), event: `${e.currency === 'ALL' ? '' : e.currency + ' '}${e.title}`, event_at: e.event_at });
  }
  return { account_id: acc.id, journal_id: acc.journal_id, minutes: m, count: list.length, violations: list.slice(0, VIOLATIONS_MAX) };
}
