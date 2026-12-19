// Admin paneli "Site Ziyaretleri" kartı: Cloudflare Web Analytics sayılarını getirir.
//
// Yalnızca admin (oturum JWT'si, app_metadata.role = 'admin') çağırabilir. Cloudflare anahtarı tarayıcıya
// hiç gitmez; bu fonksiyon Cloudflare GraphQL Analytics API'sini sunucuda çağırır ve sadece toplam sayıları döner.
//
// Gerekli gizli değerler (supabase secrets):
//   CF_API_TOKEN     -> yalnızca "Account Analytics: Read" yetkili Cloudflare API anahtarı
//   CF_ACCOUNT_ID    -> Cloudflare hesap kimliği
//   CF_WA_SITE_TAG   -> Web Analytics site etiketi (beacon token'ı değil; paneldeki siteTag)
//
// İstek: POST { days: 7 | 30 }   Yanıt: { ok, days, totals, daily, pages, referrers, countries, devices }
//        POST { globe: 'live' | 7 | 30 }   Yanıt: { ok, range, from, to, totals, countries: [{ key, views, visits, last? }] }
//        ('live' = son 30 dakika; Cloudflare verisi birkaç dakika gecikmeli gelir)

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { getCorsHeaders, jsonRes } from '../_shared/ctrader.ts';
import { fetchGlobe, fetchVisits } from '../_shared/site-visits.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') || '';
const CF_API_TOKEN = Deno.env.get('CF_API_TOKEN') || '';
const CF_ACCOUNT_ID = Deno.env.get('CF_ACCOUNT_ID') || '';
const CF_WA_SITE_TAG = Deno.env.get('CF_WA_SITE_TAG') || '';

const ALLOWED_DAYS = [7, 30];
const CACHE_MS = 5 * 60 * 1000;
const LIVE_CACHE_MS = 30 * 1000;
const cache = new Map<string, { at: number; body: unknown }>();

async function adminFromRequest(req: Request) {
  const authHeader = req.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const { data: { user } } = await createClient(SUPABASE_URL, SUPABASE_ANON_KEY).auth.getUser(authHeader.substring(7));
  return user && user.app_metadata?.role === 'admin' ? user : null;
}

serve(async (req: Request) => {
  const cors = { ...getCorsHeaders(req.headers.get('origin')), 'Cache-Control': 'no-store' };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return jsonRes({ ok: false, error: 'Method not allowed' }, 405, cors);

  try {
    const user = await adminFromRequest(req);
    if (!user) return jsonRes({ ok: false, error: 'Yetkisiz' }, 403, cors);
    if (!CF_API_TOKEN || !CF_ACCOUNT_ID || !CF_WA_SITE_TAG) {
      return jsonRes({ ok: false, error: 'not_configured' }, 200, cors);
    }

    let body: any = {};
    try { body = JSON.parse((await req.text()).slice(0, 512) || '{}'); } catch { body = {}; }
    const cfg = { token: CF_API_TOKEN, account: CF_ACCOUNT_ID, siteTag: CF_WA_SITE_TAG };

    if (body?.globe !== undefined) {
      const range = body.globe === 'live' ? 'live' : (ALLOWED_DAYS.includes(Number(body.globe)) ? Number(body.globe) as 7 | 30 : 7);
      const key = 'globe:' + range;
      const hit = cache.get(key);
      if (hit && Date.now() - hit.at < (range === 'live' ? LIVE_CACHE_MS : CACHE_MS)) return jsonRes(hit.body, 200, cors);
      const result = await fetchGlobe(cfg, range);
      cache.set(key, { at: Date.now(), body: result });
      return jsonRes(result, 200, cors);
    }

    const days = ALLOWED_DAYS.includes(Number(body?.days)) ? Number(body.days) : 7;
    const key = 'days:' + days;
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_MS) return jsonRes(hit.body, 200, cors);

    const result = await fetchVisits(cfg, days);
    cache.set(key, { at: Date.now(), body: result });
    return jsonRes(result, 200, cors);
  } catch (err) {
    console.error('❌ site-visits hatası:', err instanceof Error ? err.message : err);
    return jsonRes({ ok: false, error: 'Ziyaret verisi alınamadı' }, 502, cors);
  }
});
