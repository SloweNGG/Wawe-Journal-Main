// supabase/functions/_shared/econ-push.ts
// Economic calendar alerts as Web Push to members' devices (Edge Function econ-push, migration 202611290001), so they
// arrive with the app closed. Pure (Node tests): prefs cleaning, due alerts, texts, the Monday brief.
//   - The member's settings are the panel's own (public/components/econ-calendar/econ-calendar.js cleanPrefs), synced to
//     user_profiles.econ_prefs by the browser: impact, pairs (null = mine), alert, alerts (lead times), hoursOnly, star,
//     mute, plus push (this feature on), brief (Monday summary), tz, lang, and what only the browser knows: mine (the
//     member's pair labels, from the econ-calendar answer) and hours (active_hours). The pair -> currencies mapping is
//     the server's (econ-calendar.ts pairOf), never taken from the browser.
//   - Same rules as the panel: an event passes the impact / pair filter (starred always, muted never); each lead time
//     alerts once, the smallest one the event is already inside of (the cron runs every minute; a missed minute still
//     alerts at the next run, never twice: keys "<event id>@<minutes>" in econ_push_sent).
//   - Brief: Monday 08:00-08:09 in the member's zone, once a week (key "brief:<monday>"): the week's high-impact news of
//     their pairs, the busiest day and the first three releases.

import { moves, pairOf, localTime, type EconEvent, type Pair } from './econ-calendar.ts';

const MINUTES = [5, 10, 15, 30, 60];
const RANK: Record<string, number> = { high: 3, medium: 2, low: 1, holiday: 0 };
export const MAX_LEAD_MIN = 60;
export const NOW_WINDOW_MS = 2 * 60e3;

export interface PushPrefs {
  impact: 'high' | 'medium' | 'all'; pairs: string[] | null; alert: boolean; alerts: number[]; hoursOnly: boolean;
  star: string[]; mute: string[]; push: boolean; brief: boolean; tz: string; lang: 'tr' | 'en' | 'de'; mine: string[]; hours: number[] | null;
}

const marks = (a: unknown) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string' && x.length <= 180 && /^[A-Z]{3}\|./.test(x)).slice(0, 60) : []) as string[];
const labels = (a: unknown, n: number) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string' && /^[A-Z0-9/]{2,12}$/.test(x)).slice(0, n) : []) as string[];
export function safeTz(tz: unknown): string {
  try { if (typeof tz === 'string' && tz.length < 64) { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return tz; } } catch (_) { /* invalid */ }
  return 'UTC';
}
export function cleanPushPrefs(p: any): PushPrefs {
  p = p && typeof p === 'object' ? p : {};
  let alerts = (Array.isArray(p.alerts) ? p.alerts : [p.minutes]).map(Number).filter((m: number, i: number, a: number[]) => MINUTES.includes(m) && a.indexOf(m) === i)
    .sort((a: number, b: number) => b - a).slice(0, 3);
  if (!alerts.length) alerts = [15];
  const hours = Array.isArray(p.hours) && p.hours.length === 24 ? p.hours.map((v: unknown) => (v ? 1 : 0)) : null;
  return {
    impact: p.impact === 'medium' || p.impact === 'all' ? p.impact : 'high',
    pairs: Array.isArray(p.pairs) ? labels(p.pairs, 20) : null,
    alert: p.alert !== false, alerts, hoursOnly: p.hoursOnly === true,
    star: marks(p.star), mute: marks(p.mute),
    push: p.push === true, brief: p.brief === true,
    tz: safeTz(p.tz), lang: p.lang === 'en' || p.lang === 'de' ? p.lang : 'tr',
    mine: labels(p.mine, 8), hours,
  };
}

const kindKey = (e: EconEvent) => `${e.currency}|${e.title}`;
// the pairs the filter uses: null = the member's own; [] = every pair
export function activePairs(p: PushPrefs): Pair[] { return (p.pairs === null ? p.mine : p.pairs).map(pairOf).filter((x) => x.currencies.length || x.market !== 'fx'); }
export function passes(e: EconEvent, p: PushPrefs, pairs: Pair[]): boolean {
  if (p.mute.includes(kindKey(e))) return false;
  if (p.star.includes(kindKey(e))) return true;
  const min = p.impact === 'high' ? 3 : p.impact === 'medium' ? 2 : 0;
  if ((RANK[e.impact] || 0) < min) return false;
  return !pairs.length || pairs.some((x) => moves(x, e));
}
export function offHours(e: EconEvent, hours: number[] | null): boolean {
  if (!hours || e.impact === 'holiday') return false;
  return !hours[new Date(Date.parse(e.event_at)).getUTCHours()];
}

export interface DueGroup { at: number; mins: number; events: EconEvent[]; key: string; keys: string[] }
// the alerts due now (sent: keys already delivered). keys = the alert's own keys (claimed in econ_push_sent).
export function dueAlerts(events: EconEvent[], p: PushPrefs, now: number, sent: Set<string>): DueGroup[] {
  if (!p.push || !p.alert) return [];
  const pairs = activePairs(p), leads = p.alerts.slice().sort((a, b) => a - b), groups = new Map<string, DueGroup>();
  for (const e of events) {
    if (e.impact === 'holiday' || !passes(e, p, pairs) || (p.hoursOnly && offHours(e, p.hours))) continue;
    const t = Date.parse(e.event_at);
    if (t <= now) continue;
    const m = leads.find((l) => t - now <= l * 60e3);
    if (m == null || sent.has(`${e.id}@${m}`)) continue;
    const k = `${e.event_at}|${m}`;
    let g = groups.get(k);
    if (!g) { g = { at: t, mins: m, events: [], key: k, keys: [] }; groups.set(k, g); }
    g.events.push(e);
    // this lead time and the larger ones are done for this event
    for (const l of p.alerts) if (l >= m) g.keys.push(`${e.id}@${l}`);
  }
  return [...groups.values()].sort((a, b) => a.at - b.at);
}

const T = {
  tr: { title: 'Yaklaşan haber', body: '{t} · {n} dk sonra ({time})', global: 'Küresel', more: '+{n}',
    brief_title: 'Bu haftanın haberleri', brief_none: 'Bu hafta paritelerini etkileyen yüksek etkili haber yok.',
    brief_body: '{n} yüksek etkili haber · en yoğun gün {day}. İlk: {first}', test_title: 'Haber bildirimleri açık', test_body: 'Uyarılar bu cihaza, uygulama kapalıyken de gelecek.' },
  en: { title: 'Upcoming news', body: '{t} · in {n} min ({time})', global: 'Global', more: '+{n}',
    brief_title: "This week's news", brief_none: 'No high-impact news for your pairs this week.',
    brief_body: '{n} high-impact releases · busiest day {day}. First: {first}', test_title: 'News alerts are on', test_body: 'Alerts will reach this device even with the app closed.' },
  de: { title: 'Anstehende Nachricht', body: '{t} · in {n} Min. ({time})', global: 'Global', more: '+{n}',
    brief_title: 'Nachrichten dieser Woche', brief_none: 'Diese Woche keine Nachrichten mit hoher Wirkung für deine Paare.',
    brief_body: '{n} Nachrichten mit hoher Wirkung · vollster Tag {day}. Zuerst: {first}', test_title: 'News-Hinweise sind an', test_body: 'Hinweise kommen auch bei geschlossener App auf dieses Gerät.' },
};
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
export const texts = (lang: PushPrefs['lang']) => T[lang] || T.tr;
const hhmm = (iso: string, tz: string) => localTime(iso, tz).slice(11);

// "USD CPI m/m +2 · EUR/USD, XAU/USD · 15 dk sonra (16:30)"
export function alertMessage(g: DueGroup, p: PushPrefs, now: number) {
  const L = texts(p.lang), top = g.events.slice().sort((a, b) => RANK[b.impact] - RANK[a.impact])[0];
  const pairs = activePairs(p).length ? activePairs(p) : p.mine.map(pairOf);
  const hit: string[] = [];
  for (const e of g.events) for (const x of pairs) if (moves(x, e) && !hit.includes(x.label)) hit.push(x.label);
  const name = `${top.currency === 'ALL' ? L.global : top.currency} ${top.title}${g.events.length > 1 ? ' ' + fill(L.more, { n: g.events.length - 1 }) : ''}`;
  const t = name + (hit.length ? ' · ' + hit.slice(0, 3).join(', ') : '');
  return {
    title: L.title,
    body: fill(L.body, { t, n: Math.max(1, Math.round((g.at - now) / 60000)), time: hhmm(top.event_at, p.tz) }),
    url: '/dashboard?econ=1', tag: `ww-econ-${g.at}-${g.mins}`,
  };
}

// ---------------------------------------------------------------- Monday brief
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
function zoned(ms: number, tz: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { wd: p.weekday, day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) % 24, minute: Number(p.minute) };
}
// the brief's key when it is due now (Monday 08:00-08:09 local), else null
export function briefKey(p: PushPrefs, now: number): string | null {
  if (!p.push || !p.brief) return null;
  const z = zoned(now, p.tz);
  return z.wd === 'Mon' && z.hour === 8 && z.minute < 10 ? `brief:${z.day}` : null;
}
// events: from now to 7 days ahead
export function briefMessage(events: EconEvent[], p: PushPrefs, now: number) {
  const L = texts(p.lang), pairs = p.mine.map(pairOf);
  const list = events.filter((e) => e.impact === 'high' && Date.parse(e.event_at) > now && Date.parse(e.event_at) < now + 7 * 86400e3 &&
    !p.mute.includes(kindKey(e)) && (!pairs.length || pairs.some((x) => moves(x, e))))
    .sort((a, b) => Date.parse(a.event_at) - Date.parse(b.event_at));
  if (!list.length) return { title: L.brief_title, body: L.brief_none, url: '/dashboard?econ=1', tag: 'ww-econ-brief' };
  const byDay = new Map<string, number>();
  for (const e of list) { const d = zoned(Date.parse(e.event_at), p.tz).wd; byDay.set(d, (byDay.get(d) || 0) + 1); }
  const busiest = [...byDay].sort((a, b) => b[1] - a[1] || WD.indexOf(a[0]) - WD.indexOf(b[0]))[0][0];
  const dayName = new Intl.DateTimeFormat({ tr: 'tr-TR', en: 'en-GB', de: 'de-DE' }[p.lang], { weekday: 'long', timeZone: 'UTC' })
    .format(new Date(Date.UTC(2026, 10, 1 + WD.indexOf(busiest))));             // 2026-11-01 is a Sunday
  const short = new Intl.DateTimeFormat({ tr: 'tr-TR', en: 'en-GB', de: 'de-DE' }[p.lang], { weekday: 'short', timeZone: p.tz });
  const first = list.slice(0, 3).map((e) => `${short.format(new Date(e.event_at))} ${hhmm(e.event_at, p.tz)} ${e.currency === 'ALL' ? L.global : e.currency} ${e.title}`).join(', ');
  return { title: L.brief_title, body: fill(L.brief_body, { n: list.length, day: dayName, first }), url: '/dashboard?econ=1', tag: 'ww-econ-brief' };
}
