// Local rehearsal of migration 202611280001 (admin and RPC security cleanup) and its rollback in an in-memory
// PostgreSQL (PGlite, WASM). Never touches a real database. Usage (repo root):
//   mkdir pg && cd pg && npm init -y && npm i @electric-sql/pglite@0.2.17     (once, outside the repo)
//   PGLITE_DIR=<that folder> node supabase/tests/rehearse_202611280001.mjs
// Steps: Supabase-like stub schema (roles, auth.uid()/auth.jwt(), the touched tables with RLS, is_admin, the guard
// trigger, the server-only and search_path functions) -> the ROLLBACK file builds the pre-migration state (so the
// rollback is exercised on a clean database) -> snapshot -> verify shows the holes -> migration -> verify all green
// -> the app's own calls still work -> migration again is refused and changes nothing -> rollback restores the
// snapshot exactly -> migration again -> verify all green.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const require = createRequire(path.join(process.env.PGLITE_DIR || '.', 'x.js'));
const { PGlite } = await import(pathToFileURL(require.resolve('@electric-sql/pglite')).href);
const UP = fs.readFileSync('supabase/migrations/202611280001_admin_security_cleanup.sql', 'utf8');
const DOWN = fs.readFileSync('supabase/rollbacks/202611280001_admin_security_cleanup.down.sql', 'utf8');
const VERIFY = fs.readFileSync('supabase/tests/admin_security_cleanup_verify.sql', 'utf8');

let fails = 0;
function ok(name, cond, extra) { console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? ' :: ' + JSON.stringify(extra) : '')); if (!cond) fails++; }
async function err(db, sql) {
  try { await db.exec(sql); return null; } catch (e) { try { await db.exec('ROLLBACK'); } catch (x) { /* not in a transaction */ } try { await db.exec('RESET ROLE'); } catch (x) { /* ignore */ } return String(e.message || e); }
}
async function verify(db) {
  const res = await db.exec(VERIFY);
  const last = res.filter((r) => r.rows.length && 'check_name' in r.rows[0]).pop();
  return last ? last.rows : [];
}
async function snapshot(db) {
  const r = await db.query(`
    SELECT json_build_object(
      'policies', (SELECT json_agg(json_build_object('t', tablename, 'p', policyname, 'perm', permissive, 'roles', roles, 'cmd', cmd, 'q', qual, 'c', with_check)
                                   ORDER BY tablename, policyname) FROM pg_policies WHERE schemaname = 'public'),
      'functions', (SELECT json_agg(json_build_object('f', p.oid::regprocedure::text, 'src', p.prosrc, 'cfg', p.proconfig, 'sec', p.prosecdef,
                                    'vol', p.provolatile,
                                    'acl', (SELECT array_agg(coalesce(g.rolname, 'PUBLIC') || ':' || a.privilege_type
                                                             ORDER BY coalesce(g.rolname, 'PUBLIC') || ':' || a.privilege_type)
                                              FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                                              LEFT JOIN pg_roles g ON g.oid = a.grantee))
                                    ORDER BY p.oid::regprocedure::text)
                      FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public')
    ) AS s`);
  return JSON.stringify(r.rows[0].s);
}

const V = '00000000-0000-0000-0000-0000000000a1';     // victim / normal user with unread notifications
const ADM = '00000000-0000-0000-0000-0000000000ad';   // real admin (app_metadata)
const claims = (sub, app = {}, usr = {}) =>
  `SELECT set_config('request.jwt.claims', '${JSON.stringify({ sub, role: 'authenticated', email: sub + '@example.invalid', app_metadata: app, user_metadata: usr })}', false);`;

const db = new PGlite();
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;   -- as on Supabase
  CREATE SCHEMA auth;
  GRANT USAGE ON SCHEMA auth, public TO anon, authenticated, service_role;
  CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql STABLE AS $$
    SELECT coalesce(nullif(current_setting('request.jwt.claim', true), ''), nullif(current_setting('request.jwt.claims', true), ''))::jsonb $$;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
    SELECT coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
                    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;

  CREATE FUNCTION public.is_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
    SELECT coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false) $$;

  CREATE TABLE public.user_profiles (id uuid PRIMARY KEY, role text DEFAULT 'user', plan text DEFAULT 'free', created_at timestamptz DEFAULT now());
  CREATE FUNCTION public.guard_user_profile_privileges() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
  BEGIN
    IF current_user NOT IN ('authenticated', 'anon') OR public.is_admin() THEN RETURN NEW; END IF;
    IF TG_OP = 'INSERT' THEN NEW.role := 'user'; NEW.plan := 'free'; RETURN NEW; END IF;
    IF NEW.role IS DISTINCT FROM OLD.role OR NEW.plan IS DISTINCT FROM OLD.plan THEN
      RAISE EXCEPTION 'user_profiles: plan, role, account status and limits are managed by the server' USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END $$;
  CREATE TRIGGER guard_user_profile_privileges BEFORE INSERT OR UPDATE ON public.user_profiles
    FOR EACH ROW EXECUTE FUNCTION public.guard_user_profile_privileges();

  CREATE TABLE public.notifications (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, type text NOT NULL,
    title_key text NOT NULL, message_key text NOT NULL, meta_data jsonb DEFAULT '{}', is_read boolean DEFAULT false, created_at timestamptz DEFAULT now());
  CREATE TABLE public.partner_applications (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, instagram text NOT NULL,
    follower_count text NOT NULL, uses_crypto boolean NOT NULL DEFAULT true, note text, status text NOT NULL DEFAULT 'pending', admin_note text,
    created_at timestamptz NOT NULL DEFAULT timezone('utc', now()), updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()));
  CREATE TABLE public.referral_codes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text NOT NULL UNIQUE, discount_percent integer NOT NULL,
    referrer_name text, is_active boolean DEFAULT true, usage_count integer DEFAULT 0, max_usage integer, influencer_user_id uuid,
    commission_rate numeric DEFAULT 0, commission_rate_yearly numeric DEFAULT 0, usage_count_monthly integer DEFAULT 0,
    usage_count_yearly integer DEFAULT 0, updated_at timestamptz DEFAULT now());
  CREATE TABLE public.bug_reports (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, user_email text, subject text NOT NULL DEFAULT 's',
    description text NOT NULL DEFAULT 'd', status text NOT NULL DEFAULT 'pending', admin_reply text, replied_at timestamptz);
  CREATE TABLE public.support_bans (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, user_email text, reason text NOT NULL DEFAULT 'r');
  CREATE TABLE public.payout_requests (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, amount numeric NOT NULL DEFAULT 1);
  CREATE TABLE public.system_settings (key text PRIMARY KEY, value jsonb NOT NULL);
  CREATE TABLE public.login_attempts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), attempted_at timestamptz NOT NULL DEFAULT now());
  CREATE TABLE public.trades (id uuid PRIMARY KEY DEFAULT gen_random_uuid());
  CREATE TABLE public.user_dashboards (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, name text NOT NULL);

  DO $$ DECLARE t text; BEGIN
    FOREACH t IN ARRAY ARRAY['user_profiles','notifications','partner_applications','referral_codes','bug_reports','support_bans',
                             'payout_requests','system_settings','login_attempts','trades','user_dashboards'] LOOP
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
      EXECUTE format('GRANT ALL ON public.%I TO anon, authenticated, service_role', t);   -- Supabase default grants
    END LOOP;
  END $$;

  -- the policies the migration does not touch (as on live)
  CREATE POLICY select_own_profile ON public.user_profiles FOR SELECT USING (auth.uid() = id);
  CREATE POLICY "Users can view their own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
  CREATE POLICY "Users can update their own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  CREATE POLICY "Users can view own partner applications" ON public.partner_applications FOR SELECT USING (auth.uid() = user_id);
  CREATE POLICY referral_codes_admin_all ON public.referral_codes FOR ALL TO authenticated USING (is_admin() = true) WITH CHECK (is_admin() = true);
  CREATE POLICY payout_requests_admin_all ON public.payout_requests FOR ALL TO authenticated USING (is_admin() = true) WITH CHECK (is_admin() = true);
  CREATE POLICY system_settings_select_admin ON public.system_settings FOR SELECT TO authenticated USING (is_admin() = true);

  -- live bodies of the server-only functions the rollback does not recreate (it recreates increment_referral_usage(text))
  CREATE FUNCTION public.increment_referral_usage(p_code text, p_plan_type text DEFAULT 'monthly') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
  DECLARE v_is_yearly boolean;
  BEGIN
    v_is_yearly := (LOWER(TRIM(p_plan_type)) IN ('yearly', 'year', '1_year', 'annual'));
    UPDATE public.referral_codes SET usage_count = COALESCE(usage_count, 0) + 1,
      usage_count_yearly = CASE WHEN v_is_yearly THEN COALESCE(usage_count_yearly, 0) + 1 ELSE COALESCE(usage_count_yearly, 0) END,
      usage_count_monthly = CASE WHEN NOT v_is_yearly THEN COALESCE(usage_count_monthly, 0) + 1 ELSE COALESCE(usage_count_monthly, 0) END,
      updated_at = NOW()
    WHERE code = UPPER(TRIM(p_code));
  END $$;
  CREATE FUNCTION public.cleanup_login_attempts() RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
    DELETE FROM public.login_attempts WHERE attempted_at < now() - interval '30 days' $$;
  REVOKE EXECUTE ON FUNCTION public.increment_referral_usage(text, text), public.cleanup_login_attempts() FROM PUBLIC;

  -- SECURITY DEFINER functions without search_path (bodies simplified, signatures as on live)
  CREATE FUNCTION public.get_total_trades_count() RETURNS bigint LANGUAGE sql SECURITY DEFINER AS $$ SELECT COUNT(*) FROM public.trades $$;
  CREATE FUNCTION public.get_today_trades_count() RETURNS bigint LANGUAGE sql SECURITY DEFINER AS $$ SELECT COUNT(*) FROM public.trades $$;
  CREATE FUNCTION public.get_total_users_count() RETURNS bigint LANGUAGE sql SECURITY DEFINER AS $$ SELECT COUNT(*) FROM public.user_profiles $$;
  CREATE FUNCTION public.get_today_users_count() RETURNS bigint LANGUAGE sql SECURITY DEFINER AS $$ SELECT COUNT(*) FROM public.user_profiles WHERE DATE(created_at) = CURRENT_DATE $$;
  CREATE FUNCTION public.create_default_dashboard() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
  BEGIN INSERT INTO public.user_dashboards (user_id, name) VALUES (NEW.id, 'Ana Hesap'); RETURN NEW; END $$;
  CREATE FUNCTION public.submit_partner_application(p_instagram text, p_follower_count text, p_uses_crypto boolean, p_note text DEFAULT NULL)
    RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER AS $$
  BEGIN
    INSERT INTO public.partner_applications (user_id, instagram, follower_count, uses_crypto, note) VALUES (auth.uid(), p_instagram, p_follower_count, p_uses_crypto, p_note);
    RETURN jsonb_build_object('success', true);
  END $$;
  CREATE FUNCTION public.get_my_partner_application() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER AS $$
  BEGIN RETURN jsonb_build_object('has_application', EXISTS (SELECT 1 FROM public.partner_applications WHERE user_id = auth.uid())); END $$;

  -- the policies the migration replaces must exist before the rollback (it drops IF EXISTS, then creates)
  CREATE POLICY "Admins can manage all bug reports" ON public.bug_reports FOR ALL USING (false);
  CREATE POLICY "Users can view their own bug reports" ON public.bug_reports FOR SELECT USING (false);
  CREATE POLICY "Admins can manage support bans" ON public.support_bans FOR ALL USING (false);
  CREATE POLICY "Users can check their ban status" ON public.support_bans FOR SELECT USING (false);
  CREATE POLICY "Admins can manage all notifications" ON public.notifications FOR ALL USING (false);
  CREATE POLICY "Admins can view and update partner applications" ON public.partner_applications FOR ALL USING (false);
`);

// pre-migration state = what the rollback restores
ok('rollback builds the pre-migration (live) state on a clean database', (await err(db, DOWN)) === null);
await db.exec(`
  INSERT INTO public.user_profiles (id) VALUES ('${V}'), ('${ADM}');
  INSERT INTO public.notifications (user_id, type, title_key, message_key) VALUES
    ('${V}', 'info', 't', 'm'), ('${V}', 'info', 't', 'm'), ('${V}', 'info', 't', 'm');
  INSERT INTO public.partner_applications (user_id, instagram, follower_count) VALUES ('${V}', '@victim', '10k');
  INSERT INTO public.referral_codes (code, discount_percent, max_usage, usage_count) VALUES ('PARTNER', 10, 5, 0);
  INSERT INTO public.payout_requests (user_id) VALUES ('${V}');
  INSERT INTO public.system_settings VALUES ('maintenance', '{"on":false}');
  INSERT INTO public.support_bans (user_id) VALUES ('${V}');
  INSERT INTO public.bug_reports (user_id, user_email) VALUES ('${V}', '${V}@example.invalid');
`);
const S0 = await snapshot(db);

// holes visible before the migration
let rows = await verify(db);
const bad = rows.filter((r) => !r.ok).map((r) => r.check_name);
ok('verify before the migration reports the holes', bad.length > 0 && bad.some((n) => /another user/.test(n)) && bad.some((n) => /service_role only/.test(n)), bad);
ok('verify rolled everything back (victim still has 3 unread)', (await db.query(`SELECT count(*)::int AS n FROM public.notifications WHERE user_id = '${V}' AND NOT is_read`)).rows[0].n === 3);

// migration
ok('migration applies', (await err(db, UP)) === null);
rows = await verify(db);
ok('verify after the migration: every check true', rows.length >= 25 && rows.every((r) => r.ok), rows.filter((r) => !r.ok));
console.log('     (' + rows.length + ' verify checks)');

// the app's own calls
await db.exec(claims(V) + ' SET ROLE authenticated;');
const own = await db.query(`SELECT public.get_unread_notifications_count('${V}') AS n`);
ok('owner: unread count', own.rows[0].n === 3);
await db.exec(`SELECT public.mark_notification_as_read('${V}', (SELECT id FROM public.notifications WHERE user_id = '${V}' LIMIT 1));`);
ok('owner: mark one read (navbar.js call)', (await db.query(`SELECT public.get_unread_notifications_count('${V}') AS n`)).rows[0].n === 2);
await db.exec(`SELECT public.mark_notifications_as_read('${V}');`);
ok('owner: mark all read (navbar.js call)', (await db.query(`SELECT public.get_unread_notifications_count('${V}') AS n`)).rows[0].n === 0);
ok('owner: still sees own partner application', (await db.query(`SELECT count(*)::int AS n FROM public.partner_applications`)).rows[0].n === 1);
ok('owner: still sees own bug report', (await db.query(`SELECT count(*)::int AS n FROM public.bug_reports`)).rows[0].n === 1);
ok('owner: get_my_partner_application still callable (pinned search_path)', (await err(db, `SELECT public.get_my_partner_application();`)) === null);
await db.exec('RESET ROLE;');

await db.exec(claims(ADM, { role: 'admin' }) + ' SET ROLE authenticated;');
const appId = (await db.query(`SELECT id FROM public.partner_applications LIMIT 1`)).rows[0]?.id;
ok('admin: sees the partner application', !!appId);
const rev = await db.query(`SELECT public.review_partner_application('${appId}', 'approved', 'ok', 'victim10') AS r`);
ok('admin: approves it (code + notification)', rev.rows[0].r.success === true && rev.rows[0].r.notification_sent === true, rev.rows[0].r);
ok('admin: admin_send_notification works', (await err(db, `SELECT public.admin_send_notification('${V}', 'info', 'k', 'm');`)) === null);
await db.exec('RESET ROLE;');
ok('approval created the referral code for the victim',
  (await db.query(`SELECT count(*)::int AS n FROM public.referral_codes WHERE code = 'VICTIM10' AND influencer_user_id = '${V}'`)).rows[0].n === 1);
ok('server role can still increment usage',
  (await err(db, `SET ROLE service_role; SELECT public.increment_referral_usage('PARTNER'); RESET ROLE;`)) === null &&
  (await db.query(`SELECT usage_count FROM public.referral_codes WHERE code = 'PARTNER'`)).rows[0].usage_count === 1);

// re-running is refused and changes nothing
const S1 = await snapshot(db);
const again = await err(db, UP);
ok('migration again is refused (ORDER)', again !== null && /ORDER/.test(again), again);
ok('refused run changed nothing', (await snapshot(db)) === S1);

// rollback restores the pre-migration catalog exactly
ok('rollback applies', (await err(db, DOWN)) === null);
const S2 = await snapshot(db);
ok('rollback restores policies, bodies, grants, search_path exactly', S2 === S0);
if (S2 !== S0) {
  const a = JSON.parse(S0), b = JSON.parse(S2);
  for (const k of ['policies', 'functions']) {
    const key = (x) => (x.t ? x.t + ' / ' + x.p : x.f);
    const before = new Map(a[k].map((x) => [key(x), JSON.stringify(x)]));
    for (const x of b[k]) if (before.get(key(x)) !== JSON.stringify(x)) console.log('     DIFF ' + key(x) + '\n       before: ' + before.get(key(x)) + '\n       after:  ' + JSON.stringify(x));
  }
}

// and forward again
ok('migration applies again after rollback', (await err(db, UP)) === null);
rows = await verify(db);
ok('verify after re-apply: every check true', rows.every((r) => r.ok), rows.filter((r) => !r.ok));

console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
process.exit(fails ? 1 : 0);
