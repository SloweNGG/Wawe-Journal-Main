-- ============================================================
-- ROLLBACK: 202611290001_econ_member_push.sql
-- Stops the cron job, drops the member push tables and user_profiles.econ_prefs. pg_cron and pg_net stay enabled
-- (other features may use them). The members' browser settings stay in their localStorage; the panel tolerates the
-- missing column (this browser only, no push). Deploy order for a full rollback: this file, then the previous
-- econ-calendar.js (or leave it: it hides the push switch when econ-push answers 404).
-- How to run: the WHOLE file at once (one transaction).
-- ============================================================

BEGIN;

SET LOCAL lock_timeout = '10s';

DO $$
BEGIN
  IF to_regnamespace('cron') IS NOT NULL AND EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'econ-push-minute') THEN
    PERFORM cron.unschedule('econ-push-minute');
  END IF;
END $$;

DROP TABLE IF EXISTS public.econ_push_state;
DROP TABLE IF EXISTS public.econ_push_sent;
DROP TABLE IF EXISTS public.member_push_subscriptions;

ALTER TABLE public.user_profiles DROP CONSTRAINT IF EXISTS user_profiles_econ_prefs_shape;
ALTER TABLE public.user_profiles DROP COLUMN IF EXISTS econ_prefs;

NOTIFY pgrst, 'reload schema';

COMMIT;
