// ============================================================
// Economic calendar Web Push for members (_shared/econ-push.ts): prefs, due alerts (same rules as the panel), texts,
// the Monday brief; wiring of the migration, the function and the cron job.
// Runner: node --test tests/*.test.js
// ============================================================
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cleanPushPrefs, activePairs, passes, dueAlerts, alertMessage, briefKey, briefMessage, offHours } from '../supabase/functions/_shared/econ-push.ts';

const now = Date.parse('2026-11-30T13:00:00Z');   // a Monday
const ev = (id, cur, imp, minutes, title, impacts) => ({ id, title: title || id, currency: cur, impact: imp, event_at: new Date(now + minutes * 60e3).toISOString(), forecast: null, previous: null, impacts: impacts || { ff: imp } });
const base = { push: true, mine: ['EUR/USD', 'XAU/USD'], tz: 'Europe/Istanbul' };

describe('econ-push: prefs', () => {
  it('cleans like the panel and keeps only known values', () => {
    const p = cleanPushPrefs(null);
    assert.equal(p.push, false); assert.equal(p.impact, 'high'); assert.deepEqual(p.alerts, [15]); assert.equal(p.tz, 'UTC'); assert.equal(p.lang, 'tr');
    const q = cleanPushPrefs({ push: true, alerts: [5, 60, 7], tz: 'Mars/Base', lang: 'de', mine: ['EUR/USD', 'bad pair!'], hours: [1, 0], star: ['USD|CPI', 'x'] });
    assert.deepEqual(q.alerts, [60, 5]); assert.equal(q.tz, 'UTC'); assert.equal(q.lang, 'de'); assert.deepEqual(q.mine, ['EUR/USD']); assert.equal(q.hours, null); assert.deepEqual(q.star, ['USD|CPI']);
    assert.deepEqual(cleanPushPrefs({ minutes: 30 }).alerts, [30]);
  });
  it('pairs come from labels through the server mapping', () => {
    assert.deepEqual(activePairs(cleanPushPrefs(base)).map((x) => x.label), ['EUR/USD', 'XAU/USD']);
    assert.deepEqual(activePairs(cleanPushPrefs({ ...base, pairs: [] })), []);
    assert.deepEqual(activePairs(cleanPushPrefs({ ...base, pairs: ['GBP/USD'] })).map((x) => x.currencies), [['GBP', 'USD']]);
  });
});

describe('econ-push: due alerts', () => {
  const events = [ev('a', 'USD', 'high', 12), ev('b', 'GBP', 'high', 12), ev('c', 'USD', 'medium', 12), ev('d', 'USD', 'high', 50), ev('h', 'USD', 'holiday', 5), ev('past', 'USD', 'high', -1)];
  it('only with push and alerts on; my pairs; impact filter; holidays and released never', () => {
    assert.deepEqual(dueAlerts(events, cleanPushPrefs({ ...base, push: false }), now, new Set()), []);
    assert.deepEqual(dueAlerts(events, cleanPushPrefs({ ...base, alert: false }), now, new Set()), []);
    const g = dueAlerts(events, cleanPushPrefs(base), now, new Set());
    assert.deepEqual(g.map((x) => [x.mins, x.events.map((e) => e.id)]), [[15, ['a']]]);
    assert.deepEqual(g[0].keys, ['a@15']);
    assert.deepEqual(dueAlerts(events, cleanPushPrefs({ ...base, impact: 'medium' }), now, new Set()).map((x) => x.events.map((e) => e.id)), [['a', 'c']]);
    assert.deepEqual(dueAlerts(events, cleanPushPrefs({ ...base, pairs: [] }), now, new Set()).map((x) => x.events.map((e) => e.id)), [['a', 'b']]);
  });
  it('each lead time once; a later run does not repeat; star / mute; trading hours', () => {
    const p = cleanPushPrefs({ ...base, alerts: [60, 5] });
    const g = dueAlerts(events, p, now, new Set());
    assert.deepEqual(g.map((x) => [x.mins, x.events.map((e) => e.id)]), [[60, ['a']], [60, ['d']]], 'different times: separate alerts');
    assert.deepEqual(g.flatMap((x) => x.keys).sort(), ['a@60', 'd@60']);
    assert.deepEqual(dueAlerts(events, p, now, new Set(['a@60', 'd@60'])), []);
    const later = now + 8 * 60e3;                                                 // a is 4 minutes away
    const g2 = dueAlerts(events, p, later, new Set(['a@60', 'd@60']));
    assert.deepEqual(g2.map((x) => [x.mins, x.events.map((e) => e.id)]), [[5, ['a']]]);
    assert.deepEqual(g2[0].keys.sort(), ['a@5', 'a@60']);
    assert.deepEqual(dueAlerts(events, cleanPushPrefs({ ...base, mute: ['USD|a'] }), now, new Set()), []);
    assert.deepEqual(dueAlerts(events, cleanPushPrefs({ ...base, star: ['GBP|b'] }), now, new Set()).map((x) => x.events.map((e) => e.id)), [['a', 'b']]);
    const hours = new Array(24).fill(0);
    assert.equal(offHours(events[0], hours), true);
    assert.deepEqual(dueAlerts(events, cleanPushPrefs({ ...base, hoursOnly: true, hours }), now, new Set()), []);
    assert.equal(dueAlerts(events, cleanPushPrefs({ ...base, hours }), now, new Set()).length, 1, 'hours only matter with hoursOnly');
    assert.equal(passes(events[1], cleanPushPrefs(base), activePairs(cleanPushPrefs(base))), false);
  });
  it('the message: the top event, +n, my pairs it moves, minutes and local time, in the member language', () => {
    const p = cleanPushPrefs({ ...base, impact: 'medium' });
    const g = dueAlerts(events, p, now, new Set())[0];
    const m = alertMessage(g, p, now);
    assert.equal(m.title, 'Yaklaşan haber');
    assert.equal(m.body, 'USD a +1 · EUR/USD, XAU/USD · 12 dk sonra (16:12)');
    assert.equal(m.url, '/dashboard?econ=1');
    assert.match(m.tag, /^ww-econ-\d+-15$/);
    assert.equal(alertMessage(g, cleanPushPrefs({ ...base, impact: 'medium', lang: 'en', tz: 'UTC' }), now).body, 'USD a +1 · EUR/USD, XAU/USD · in 12 min (13:12)');
  });
});

describe('econ-push: Monday brief', () => {
  it('due on Monday 08:00-08:09 local only, with brief on', () => {
    const at8 = Date.parse('2026-11-30T05:03:00Z');                           // 08:03 in Istanbul (UTC+3)
    assert.equal(briefKey(cleanPushPrefs({ ...base, brief: true }), at8), 'brief:2026-11-30');
    assert.equal(briefKey(cleanPushPrefs({ ...base, brief: false }), at8), null);
    assert.equal(briefKey(cleanPushPrefs({ ...base, brief: true }), at8 + 10 * 60e3), null);
    assert.equal(briefKey(cleanPushPrefs({ ...base, brief: true }), at8 + 86400e3), null, 'Tuesday');
    assert.equal(briefKey(cleanPushPrefs({ ...base, brief: true, push: false }), at8), null);
  });
  it('the week of high-impact news of my pairs: count, busiest day, first three', () => {
    const at8 = Date.parse('2026-11-30T05:03:00Z');
    const e = (id, cur, h, title) => ({ id, title, currency: cur, impact: 'high', event_at: new Date(at8 + h * 3600e3).toISOString(), impacts: { ff: 'high' } });
    const list = [e('1', 'USD', 10, 'ISM Manufacturing PMI'), e('2', 'USD', 48 + 9, 'JOLTS'), e('3', 'USD', 48 + 10, 'ADP'), e('4', 'GBP', 30, 'GDP'), e('5', 'USD', 96 + 8, 'NFP')];
    const p = cleanPushPrefs({ ...base, brief: true });
    const m = briefMessage(list, p, at8);
    assert.equal(m.title, 'Bu haftanın haberleri');
    assert.match(m.body, /^4 yüksek etkili haber · en yoğun gün Çarşamba\. İlk: Pzt 18:03 USD ISM Manufacturing PMI, Çar 17:03 USD JOLTS, Çar 18:03 USD ADP$/);
    assert.equal(briefMessage([], p, at8).body, 'Bu hafta paritelerini etkileyen yüksek etkili haber yok.');
  });
});

describe('econ-push: wiring', () => {
  it('migration, rollback, verify and the function fit together', () => {
    const mig = fs.readFileSync('supabase/migrations/202611290001_econ_member_push.sql', 'utf8');
    assert.match(mig, /ADD COLUMN econ_prefs jsonb/);
    assert.match(mig, /cron\.schedule\(\s*'econ-push-minute',\s*'\* \* \* \* \*'/);
    assert.match(mig, /functions\/v1\/econ-push/);
    assert.match(mig, /REVOKE ALL ON TABLE public\.member_push_subscriptions FROM anon, authenticated/);
    assert.ok(fs.existsSync('supabase/rollbacks/202611290001_econ_member_push.down.sql'));
    assert.match(fs.readFileSync('supabase/tests/econ_member_push_verify.sql', 'utf8'), /cron job every minute/);
    const fn = fs.readFileSync('supabase/functions/econ-push/index.ts', 'utf8');
    for (const a of ['run', 'config', 'subscribe', 'unsubscribe', 'test']) assert.match(fn, new RegExp(`action === '${a}'`));
    assert.match(fn, /RUN_GAP_MS/);
    // the service worker shows member pushes too (url from the payload)
    assert.match(fs.readFileSync('public/sw.js', 'utf8'), /addEventListener\('push'/);
  });
});
