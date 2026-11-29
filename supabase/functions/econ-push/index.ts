// supabase/functions/econ-push/index.ts
// Economic calendar alerts as Web Push to members' devices (migration 202611290001), so they arrive with the app closed.
// Deployed with --no-verify-jwt: the cron call has no JWT; member actions check the JWT themselves.
//   1) pg_cron "econ-push-minute" -> POST { action: "run" } every minute (no auth). One run per 50 seconds at most
//      (econ_push_state claim), so extra calls do nothing. A run: the members with a device and econ_prefs.push on, the
//      cached events of the next hour (_shared/econ-feed.ts loadEvents, never the exports), due alerts per member
//      (_shared/econ-push.ts dueAlerts: the panel's own rules), claimed in econ_push_sent before sending (a key already
//      there = sent by an earlier run). Monday 08:00-08:09 local: the week's brief (econ_prefs.brief).
//   2) The panel (member JWT): { action: "config", endpoint } -> { configured, publicKey, devices, thisDevice };
//      "subscribe" { subscription }; "unsubscribe" { endpoint }; "test" -> a push to the member's devices.
// Devices whose push service answers 404 / 410 are deleted. Secrets: VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY (the same as
// admin-notify's, _shared/admin-push.ts VAPID).

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { getCorsHeaders, jsonRes } from '../_shared/ctrader.ts';
import { sendWebPush } from '../_shared/webpush.js';
import { VAPID, adminPushConfigured } from '../_shared/admin-push.ts';
import { loadEvents } from '../_shared/econ-feed.ts';
import { cleanPushPrefs, dueAlerts, alertMessage, briefKey, briefMessage, texts, MAX_LEAD_MIN } from '../_shared/econ-push.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') || '';
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const MAX_BODY_BYTES = 8 * 1024;
const RUN_GAP_MS = 50_000;
const MAX_SUBS = 5000;
const SENT_KEEP_MS = 3 * 86400e3;

const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

function validSubscription(s: any): s is { endpoint: string; keys: { p256dh: string; auth: string } } {
  return !!s && typeof s.endpoint === 'string' && s.endpoint.startsWith('https://') && s.endpoint.length <= 1024 &&
    typeof s.keys?.p256dh === 'string' && s.keys.p256dh.length <= 200 && typeof s.keys?.auth === 'string' && s.keys.auth.length <= 100;
}

interface Sub { id: string; user_id: string; endpoint: string; p256dh: string; auth: string }
type Msg = { title: string; body: string; url: string; tag: string };

// one message to a member's devices; gone devices are deleted
async function pushTo(subs: Sub[], msg: Msg) {
  let sent = 0;
  await Promise.all(subs.map(async (s) => {
    const r = await sendWebPush({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, msg, VAPID, { ttl: 900, urgency: 'high' });
    if (r.ok) { sent++; await admin.from('member_push_subscriptions').update({ last_success_at: new Date().toISOString() }).eq('id', s.id); }
    else if (r.gone) await admin.from('member_push_subscriptions').delete().eq('id', s.id);
    else console.error(`econ-push: send failed (${r.status})`);
  }));
  return sent;
}

// claim keys for a member; returns the keys this run got (the others were sent before)
async function claim(userId: string, keys: string[]): Promise<Set<string>> {
  if (!keys.length) return new Set();
  const { data, error } = await admin.from('econ_push_sent').upsert(keys.map((k) => ({ user_id: userId, alert_key: k })), { onConflict: 'user_id,alert_key', ignoreDuplicates: true })
    .select('alert_key');
  if (error) return new Set();
  return new Set((data || []).map((r: any) => r.alert_key));
}

async function run() {
  const now = Date.now();
  const { data: claimed } = await admin.from('econ_push_state').update({ last_run_at: new Date(now).toISOString() })
    .eq('id', 1).or(`last_run_at.is.null,last_run_at.lt.${new Date(now - RUN_GAP_MS).toISOString()}`).select('id');
  if (!claimed || !claimed.length) return { skipped: true };
  if (!adminPushConfigured()) return { skipped: true, reason: 'no vapid' };

  const { data: subs } = await admin.from('member_push_subscriptions').select('id, user_id, endpoint, p256dh, auth').limit(MAX_SUBS);
  if (!subs || !subs.length) return { members: 0 };
  const byUser = new Map<string, Sub[]>();
  for (const s of subs as Sub[]) { const l = byUser.get(s.user_id); if (l) l.push(s); else byUser.set(s.user_id, [s]); }
  const { data: profiles } = await admin.from('user_profiles').select('id, econ_prefs').in('id', [...byUser.keys()]);
  const members = (profiles || []).map((p: any) => ({ id: p.id as string, prefs: cleanPushPrefs(p.econ_prefs) })).filter((m) => m.prefs.push);
  if (!members.length) return { members: 0 };

  const soon = await loadEvents(admin, new Date(now - 60e3).toISOString(), new Date(now + (MAX_LEAD_MIN + 1) * 60e3).toISOString());
  let week: any[] | null = null;
  let alerts = 0, briefs = 0;
  for (const m of members) {
    const devices = byUser.get(m.id) || [];
    // alerts: the member's keys already sent for these events
    let sent = new Set<string>();
    if (soon.length || briefKey(m.prefs, now)) {
      const { data } = await admin.from('econ_push_sent').select('alert_key').eq('user_id', m.id).gte('created_at', new Date(now - 2 * 3600e3).toISOString());
      sent = new Set((data || []).map((r: any) => r.alert_key));
    }
    for (const g of dueAlerts(soon, m.prefs, now, sent)) {
      const got = await claim(m.id, g.keys);
      if (!g.events.some((e) => got.has(`${e.id}@${g.mins}`))) continue;      // an overlapping run took it
      if (await pushTo(devices, alertMessage(g, m.prefs, now))) alerts++;
    }
    // Monday brief
    const bk = briefKey(m.prefs, now);
    if (bk && !sent.has(bk)) {
      const got = await claim(m.id, [bk]);
      if (got.has(bk)) {
        if (!week) week = await loadEvents(admin, new Date(now).toISOString(), new Date(now + 7 * 86400e3).toISOString());
        if (await pushTo(devices, briefMessage(week, m.prefs, now))) briefs++;
      }
    }
  }
  await admin.from('econ_push_sent').delete().lt('created_at', new Date(now - SENT_KEEP_MS).toISOString());
  return { members: members.length, alerts, briefs };
}

serve(async (req: Request) => {
  const cors = { ...getCorsHeaders(req.headers.get('origin')), 'Cache-Control': 'no-store' };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return jsonRes({ ok: false, code: 'METHOD' }, 405, cors);
  let body: any;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY_BYTES) return jsonRes({ ok: false, code: 'TOO_LARGE' }, 413, cors);
    body = JSON.parse(text || '{}');
  } catch { return jsonRes({ ok: false, code: 'BAD_JSON' }, 400, cors); }
  const action = String(body?.action || '');

  try {
    if (action === 'run') return jsonRes({ ok: true, ...(await run()) }, 200, cors);

    const auth = req.headers.get('authorization');
    if (!auth || !auth.startsWith('Bearer ')) return jsonRes({ ok: false, code: 'UNAUTHORIZED' }, 401, cors);
    const { data: { user }, error } = await createClient(SUPABASE_URL, SUPABASE_ANON_KEY).auth.getUser(auth.substring(7));
    if (error || !user) return jsonRes({ ok: false, code: 'UNAUTHORIZED' }, 401, cors);

    if (action === 'config') {
      const { data: subs } = await admin.from('member_push_subscriptions').select('endpoint').eq('user_id', user.id);
      const endpoint = typeof body.endpoint === 'string' ? body.endpoint : '';
      return jsonRes({ ok: true, configured: adminPushConfigured(), publicKey: VAPID.publicKey, devices: subs?.length || 0,
        thisDevice: !!endpoint && !!subs?.some((s: any) => s.endpoint === endpoint) }, 200, cors);
    }
    if (action === 'subscribe') {
      const s = body.subscription;
      if (!validSubscription(s)) return jsonRes({ ok: false, code: 'BAD_SUBSCRIPTION' }, 400, cors);
      const { count } = await admin.from('member_push_subscriptions').select('id', { count: 'exact', head: true }).eq('user_id', user.id);
      if ((count || 0) >= 10) {                                                // at most 10 devices: the oldest goes
        const { data: old } = await admin.from('member_push_subscriptions').select('id').eq('user_id', user.id).neq('endpoint', s.endpoint)
          .order('created_at', { ascending: true }).limit(1);
        if (old && old[0]) await admin.from('member_push_subscriptions').delete().eq('id', old[0].id);
      }
      const { error: ue } = await admin.from('member_push_subscriptions').upsert({ user_id: user.id, endpoint: s.endpoint, p256dh: s.keys.p256dh, auth: s.keys.auth,
        user_agent: String(req.headers.get('user-agent') || '').slice(0, 300) }, { onConflict: 'endpoint' });
      if (ue) throw ue;
      return jsonRes({ ok: true }, 200, cors);
    }
    if (action === 'unsubscribe') {
      const endpoint = String(body.endpoint || '');
      if (endpoint) await admin.from('member_push_subscriptions').delete().eq('user_id', user.id).eq('endpoint', endpoint);
      return jsonRes({ ok: true }, 200, cors);
    }
    if (action === 'test') {
      const { data: subs } = await admin.from('member_push_subscriptions').select('id, user_id, endpoint, p256dh, auth').eq('user_id', user.id);
      const { data: prof } = await admin.from('user_profiles').select('econ_prefs').eq('id', user.id).maybeSingle();
      const L = texts(cleanPushPrefs(prof?.econ_prefs).lang);
      const sent = await pushTo((subs || []) as Sub[], { title: L.test_title, body: L.test_body, url: '/dashboard?econ=1', tag: 'ww-econ-test' });
      return jsonRes({ ok: true, sent, devices: subs?.length || 0 }, 200, cors);
    }
    return jsonRes({ ok: false, code: 'UNKNOWN_ACTION' }, 400, cors);
  } catch (_) {
    console.error('econ-push error');
    return jsonRes({ ok: false, code: 'SERVER' }, 500, cors);
  }
});
