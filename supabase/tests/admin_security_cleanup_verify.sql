-- ============================================================
-- Verification of 202611280001_admin_security_cleanup.sql. ONE transaction ending with ROLLBACK (safe on the live
-- database: no user is created, nothing is kept). Catalog checks plus behaviour checks run as the API roles
-- (SET LOCAL ROLE anon / authenticated + request.jwt.claims), like a browser request:
--   stranger   = a random signed-in user id (no rows anywhere)
--   fake admin = stranger with role 'admin' only in user_metadata (what a user can set themselves)
--   admin      = role 'admin' in app_metadata (what is_admin() trusts)
--   victim     = the real user with the most unread notifications (only read; every write is rolled back)
-- Returns one row per check: n | check_name | ok | detail. Every ok must be true.
-- Run: supabase db query --linked --file supabase/tests/admin_security_cleanup_verify.sql   (or psql / SQL Editor)
-- ============================================================
BEGIN;

CREATE TEMP TABLE _r (n serial PRIMARY KEY, check_name text, ok boolean, detail text) ON COMMIT DROP;
CREATE TEMP TABLE _ctx (k text PRIMARY KEY, id uuid, num bigint) ON COMMIT DROP;
GRANT ALL ON _r, _ctx TO anon, authenticated;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA pg_temp TO anon, authenticated;

CREATE FUNCTION pg_temp.ok(cond boolean, what text, detail text DEFAULT NULL) RETURNS void LANGUAGE sql AS $$
  INSERT INTO _r (check_name, ok, detail) VALUES (what, coalesce(cond, false), detail);
$$;
-- runs q, expects an error matching pat
CREATE FUNCTION pg_temp.expect_error(q text, pat text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  BEGIN
    EXECUTE q;
  EXCEPTION WHEN OTHERS THEN
    PERFORM pg_temp.ok(SQLERRM ~* pat, what, SQLERRM);
    RETURN;
  END;
  PERFORM pg_temp.ok(false, what, 'no error');
END $$;
CREATE FUNCTION pg_temp.claims(sub uuid, app jsonb, usr jsonb) RETURNS void LANGUAGE sql AS $$
  SELECT set_config('request.jwt.claims', json_build_object('sub', sub, 'role', 'authenticated',
    'email', 'verify-sec-' || sub || '@example.invalid', 'app_metadata', app, 'user_metadata', usr)::text, true);
  SELECT set_config('request.jwt.claim.sub', sub::text, true);
$$;
-- row count of a table as the current role (no SELECT privilege at all = sees nothing = 0)
CREATE FUNCTION pg_temp.cnt(t text) RETURNS bigint LANGUAGE plpgsql AS $$
DECLARE c bigint;
BEGIN
  EXECUTE format('SELECT count(*) FROM public.%I', t) INTO c;
  RETURN c;
EXCEPTION WHEN insufficient_privilege THEN
  RETURN 0;
END $$;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA pg_temp TO anon, authenticated;

-- ---------- catalog ----------
SELECT pg_temp.ok(NOT EXISTS (
  SELECT 1 FROM pg_policies
   WHERE (coalesce(qual, '') || ' ' || coalesce(with_check, '')) ~* '(user_profiles[^)]*role)|(auth\.jwt\(\)\s*->>\s*''role''\s*\)\s*=\s*''admin'')'),
  'no policy in any schema uses user_profiles.role or the JWT role claim as admin check');

SELECT pg_temp.ok((SELECT count(*) = 4 FROM pg_policies WHERE schemaname = 'public'
   AND (tablename, policyname) IN (('bug_reports', 'Admins can manage all bug reports'),
                                   ('support_bans', 'Admins can manage support bans'),
                                   ('notifications', 'Admins can manage all notifications'),
                                   ('partner_applications', 'Admins can view and update partner applications'))
   AND cmd = 'ALL' AND roles = '{authenticated}' AND qual = 'is_admin()' AND with_check = 'is_admin()'),
  'admin policies: FOR ALL TO authenticated USING/CHECK is_admin()');

SELECT pg_temp.ok((SELECT count(*) = 2 FROM pg_policies WHERE schemaname = 'public'
   AND (tablename, policyname) IN (('bug_reports', 'Users can view their own bug reports'),
                                   ('support_bans', 'Users can check their ban status'))
   AND cmd = 'SELECT' AND roles = '{anon,authenticated}'
   AND qual ~ 'auth\.uid\(\) = user_id' AND qual ~ '= user_email' AND qual ~ 'is_admin\(\)'),
  'own-row SELECT policies keep uid/email match, admin via is_admin()');

SELECT pg_temp.ok(NOT EXISTS (
  SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
   WHERE n.nspname = 'public' AND p.prokind = 'f'
     AND (pg_get_functiondef(p.oid) ~* '\(role\s*=\s*''admin''\)'
          OR pg_get_functiondef(p.oid) ~* 'jwt\(\)\s*->>\s*''role''\s*=\s*''admin''')),
  'no function uses user_profiles.role or the JWT role claim as admin check');

SELECT pg_temp.ok(to_regprocedure('public.admin_review_partner_application(uuid,text,text,text,numeric,numeric)') IS NULL,
  'broken admin_review_partner_application dropped');

SELECT pg_temp.ok(to_regprocedure('public.increment_referral_usage(text)') IS NULL
                  AND to_regprocedure('public.increment_referral_usage(text,text)') IS NOT NULL,
  'uncallable increment_referral_usage(text) overload dropped, (text, text DEFAULT) kept');

SELECT pg_temp.ok(NOT EXISTS (
  SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
   WHERE n.nspname = 'public' AND p.prosecdef
     AND NOT EXISTS (SELECT 1 FROM unnest(coalesce(p.proconfig, '{}')) c WHERE c LIKE 'search_path=%')),
  'every SECURITY DEFINER function in public pins search_path',
  (SELECT string_agg(p.oid::regprocedure::text, ', ') FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.prosecdef
      AND NOT EXISTS (SELECT 1 FROM unnest(coalesce(p.proconfig, '{}')) c WHERE c LIKE 'search_path=%')));

SELECT pg_temp.ok(bool_and(NOT has_function_privilege('anon', f, 'execute') AND NOT has_function_privilege('authenticated', f, 'execute')
                           AND has_function_privilege('service_role', f, 'execute')),
  'increment_referral_usage and cleanup_login_attempts: service_role only')
  FROM unnest(ARRAY['public.increment_referral_usage(text,text)', 'public.cleanup_login_attempts()']::regprocedure[]) f;

SELECT pg_temp.ok(bool_and(NOT has_function_privilege('anon', f, 'execute') AND has_function_privilege('authenticated', f, 'execute')),
  'notification RPCs, admin_send_notification, review_partner_application: authenticated yes, anon no')
  FROM unnest(ARRAY['public.get_unread_notifications_count(uuid)', 'public.mark_notification_as_read(uuid,uuid)',
                    'public.mark_notifications_as_read(uuid)', 'public.admin_send_notification(uuid,text,text,text,jsonb)',
                    'public.review_partner_application(uuid,text,text,text,numeric,numeric,numeric)']::regprocedure[]) f;

SELECT pg_temp.ok(NOT has_schema_privilege('anon', 'public', 'CREATE') AND NOT has_schema_privilege('authenticated', 'public', 'CREATE'),
  'anon/authenticated cannot create objects in schema public (search_path = public is safe)');

SELECT pg_temp.ok(EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.user_profiles'::regclass
                          AND tgname = 'guard_user_profile_privileges' AND tgenabled <> 'D'),
  'guard_user_profile_privileges still installed');

-- ---------- context (as postgres) ----------
INSERT INTO _ctx VALUES ('stranger', gen_random_uuid(), NULL), ('admin', gen_random_uuid(), NULL);
INSERT INTO _ctx SELECT 'victim', user_id, count(*) FROM public.notifications WHERE NOT is_read AND user_id IS NOT NULL
  GROUP BY user_id ORDER BY count(*) DESC LIMIT 1;
INSERT INTO _ctx SELECT 'cnt_' || t, NULL, pg_temp.cnt(t)
  FROM unnest(ARRAY['partner_applications', 'payout_requests', 'referral_codes', 'system_settings', 'support_bans', 'bug_reports']) t;

-- ---------- anon ----------
SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SELECT pg_temp.expect_error($q$SELECT public.increment_referral_usage('VERIFYX')$q$, 'permission denied', 'anon: increment_referral_usage denied');
SELECT pg_temp.expect_error($q$SELECT public.increment_referral_usage('VERIFYX', 'monthly')$q$, 'permission denied', 'anon: increment_referral_usage(code, plan) denied');
SELECT pg_temp.expect_error($q$SELECT public.cleanup_login_attempts()$q$, 'permission denied', 'anon: cleanup_login_attempts denied');
SELECT pg_temp.expect_error(format('SELECT public.get_unread_notifications_count(%L)', (SELECT id FROM _ctx WHERE k = 'stranger')),
  'permission denied', 'anon: get_unread_notifications_count denied');
SELECT pg_temp.expect_error(format('SELECT public.mark_notifications_as_read(%L)', (SELECT id FROM _ctx WHERE k = 'stranger')),
  'permission denied', 'anon: mark_notifications_as_read denied');
SELECT pg_temp.ok(pg_temp.cnt('partner_applications') = 0 AND pg_temp.cnt('referral_codes') = 0, 'anon: sees no partner applications or codes');
RESET ROLE;

-- ---------- stranger (signed in, not admin) ----------
SELECT pg_temp.claims((SELECT id FROM _ctx WHERE k = 'stranger'), '{}', '{}');
SET LOCAL ROLE authenticated;
SELECT pg_temp.ok(bool_and(pg_temp.cnt(t) = 0), 'stranger: sees 0 rows of every admin table')
  FROM unnest(ARRAY['partner_applications', 'payout_requests', 'referral_codes', 'system_settings', 'support_bans', 'bug_reports']) t;
SELECT pg_temp.expect_error($q$SELECT public.increment_referral_usage('VERIFYX')$q$, 'permission denied', 'stranger: increment_referral_usage denied');
SELECT pg_temp.expect_error($q$SELECT public.admin_send_notification(gen_random_uuid(), 'info', 'x', 'y')$q$, 'yöneticiler', 'stranger: admin_send_notification refused');
SELECT pg_temp.ok((public.review_partner_application(gen_random_uuid(), 'approved', NULL, 'VERIFYX') ->> 'error') ~ 'Yetkisiz',
  'stranger: review_partner_application refused');
SELECT pg_temp.ok(CASE WHEN (SELECT id FROM _ctx WHERE k = 'victim') IS NULL THEN true
                       ELSE public.get_unread_notifications_count((SELECT id FROM _ctx WHERE k = 'victim')) = 0 END,
  'stranger: cannot read another user''s unread count',
  CASE WHEN (SELECT id FROM _ctx WHERE k = 'victim') IS NULL THEN 'skipped: no unread notifications in the database' END);
SELECT public.mark_notifications_as_read(id) FROM _ctx WHERE k = 'victim';
SELECT public.mark_notification_as_read(v.id, n.id)
  FROM _ctx v CROSS JOIN LATERAL (SELECT gen_random_uuid() AS id) n WHERE v.k = 'victim';
RESET ROLE;
SELECT pg_temp.ok(CASE WHEN v.id IS NULL THEN true
                       ELSE (SELECT count(*) FROM public.notifications WHERE user_id = v.id AND NOT is_read) = v.num END,
  'stranger: cannot mark another user''s notifications read')
  FROM (SELECT (SELECT id FROM _ctx WHERE k = 'victim') AS id, (SELECT num FROM _ctx WHERE k = 'victim') AS num) v;

-- ---------- fake admin (role only in user_metadata) ----------
SELECT pg_temp.claims((SELECT id FROM _ctx WHERE k = 'stranger'), '{}', '{"role":"admin"}');
SET LOCAL ROLE authenticated;
SELECT pg_temp.ok(bool_and(pg_temp.cnt(t) = 0), 'fake admin (user_metadata): still sees 0 rows of every admin table')
  FROM unnest(ARRAY['partner_applications', 'payout_requests', 'referral_codes', 'system_settings', 'support_bans', 'bug_reports']) t;
SELECT pg_temp.ok((public.review_partner_application(gen_random_uuid(), 'approved', NULL, 'VERIFYX') ->> 'error') ~ 'Yetkisiz',
  'fake admin: review_partner_application refused');
RESET ROLE;

-- ---------- victim reads their own count ----------
SELECT pg_temp.claims(id, '{}', '{}') FROM _ctx WHERE k = 'victim';
SET LOCAL ROLE authenticated;
SELECT pg_temp.ok(CASE WHEN v.id IS NULL THEN true ELSE public.get_unread_notifications_count(v.id) = v.num END,
  'owner: get_unread_notifications_count still returns the own count')
  FROM (SELECT (SELECT id FROM _ctx WHERE k = 'victim') AS id, (SELECT num FROM _ctx WHERE k = 'victim') AS num) v;
RESET ROLE;

-- ---------- real admin (app_metadata) ----------
SELECT pg_temp.claims((SELECT id FROM _ctx WHERE k = 'admin'), '{"role":"admin"}', '{}');
SET LOCAL ROLE authenticated;
SELECT pg_temp.ok(bool_and(pg_temp.cnt(t) = (SELECT num FROM _ctx WHERE k = 'cnt_' || t)), 'admin: sees every row of every admin table')
  FROM unnest(ARRAY['partner_applications', 'payout_requests', 'referral_codes', 'system_settings', 'support_bans', 'bug_reports']) t;
SELECT pg_temp.ok((public.review_partner_application(gen_random_uuid(), 'rejected', NULL) ->> 'error') ~ 'bulunamadı',
  'admin: review_partner_application passes the admin gate');
RESET ROLE;

SELECT n, check_name, ok, detail FROM _r ORDER BY n;

ROLLBACK;
