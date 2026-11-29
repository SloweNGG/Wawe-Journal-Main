-- ============================================================
-- Verification of 202611290001_econ_member_push.sql. READ-ONLY (safe on the live database).
-- Returns one row per check: check_name | ok.
-- ============================================================
WITH c AS (
  SELECT pg_get_constraintdef(oid) AS def FROM pg_constraint
   WHERE conrelid = 'public.user_profiles'::regclass AND conname = 'user_profiles_econ_prefs_shape'
), job AS (
  SELECT schedule, command, active FROM cron.job WHERE jobname = 'econ-push-minute'
)
SELECT 'econ_prefs jsonb nullable' AS check_name,
       EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'user_profiles'
                AND column_name = 'econ_prefs' AND data_type = 'jsonb' AND is_nullable = 'YES') AS ok
UNION ALL SELECT 'econ_prefs constraint object + 8 KB', (SELECT def ~ 'jsonb_typeof' AND def ~ '8192' FROM c)
UNION ALL SELECT 'existing rows valid',
       NOT EXISTS (SELECT 1 FROM public.user_profiles WHERE econ_prefs IS NOT NULL
                    AND (jsonb_typeof(econ_prefs) <> 'object' OR pg_column_size(econ_prefs) > 8192))
UNION ALL SELECT 'tables exist', to_regclass('public.member_push_subscriptions') IS NOT NULL
                AND to_regclass('public.econ_push_sent') IS NOT NULL AND to_regclass('public.econ_push_state') IS NOT NULL
UNION ALL SELECT 'RLS on, no policies', (SELECT bool_and(c.relrowsecurity) FROM pg_class c
                WHERE c.oid IN ('public.member_push_subscriptions'::regclass, 'public.econ_push_sent'::regclass, 'public.econ_push_state'::regclass))
                AND NOT EXISTS (SELECT 1 FROM pg_policy WHERE polrelid IN ('public.member_push_subscriptions'::regclass,
                  'public.econ_push_sent'::regclass, 'public.econ_push_state'::regclass))
UNION ALL SELECT 'no API grants', NOT EXISTS (SELECT 1 FROM information_schema.role_table_grants
                WHERE table_schema = 'public' AND table_name IN ('member_push_subscriptions', 'econ_push_sent', 'econ_push_state')
                  AND grantee IN ('anon', 'authenticated'))
UNION ALL SELECT 'endpoint unique', EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname = 'public' AND tablename = 'member_push_subscriptions'
                AND indexdef ~ 'UNIQUE' AND indexdef ~ 'endpoint')
UNION ALL SELECT 'state row', (SELECT count(*) = 1 FROM public.econ_push_state WHERE id = 1)
UNION ALL SELECT 'cron job every minute', (SELECT schedule = '* * * * *' AND active FROM job)
UNION ALL SELECT 'cron job calls econ-push run', (SELECT command ~ 'functions/v1/econ-push' AND command ~ '"action":"run"' FROM job)
UNION ALL SELECT 'own-row update policy', EXISTS (SELECT 1 FROM pg_policy WHERE polrelid = 'public.user_profiles'::regclass
                AND polcmd = 'w' AND pg_get_expr(polqual, polrelid) = '(auth.uid() = id)');
