-- ============================================================
-- WAWE JOURNAL - ECONOMIC CALENDAR ALERTS AS WEB PUSH FOR MEMBERS
-- Migration: 202611290001_econ_member_push.sql
-- Description:
--   News alerts that reach the member's devices with the app closed, the calendar settings on the account and the
--   Monday summary of the week's news. Until now the alerts only ran in an open tab (localStorage settings).
--     - public.user_profiles.econ_prefs jsonb NULL: the calendar panel's settings (impact, pairs, lead times, star / mute,
--       push on/off, Monday brief, tz, lang, and the member's pairs + trading hours the browser got from econ-calendar).
--       Written by public/components/econ-calendar/econ-calendar.js with the existing own-row UPDATE policy;
--       guard_user_profile_privileges() (202611050002) does not restrict it. CHECK: a JSON object of at most 8 KB.
--       NULL for everyone (= this browser's settings, no push) until a member changes a setting.
--     - public.member_push_subscriptions: one row per member device (browser PushSubscription). Service role only:
--       devices are registered through the econ-push Edge Function (member JWT). A device moving to another account
--       moves its row (endpoint is unique).
--     - public.econ_push_sent: alerts already pushed ("<event id>@<minutes>", "brief:<monday>") per member, so a cron
--       run that repeats or overlaps never notifies twice. Rows older than 3 days are deleted by econ-push.
--     - public.econ_push_state: one row, last_run_at: econ-push claims a run (at most one per 50 seconds), so calling
--       the public endpoint more often does nothing.
--     - pg_cron job "econ-push-minute": every minute an async HTTP call (pg_net, enabled by 202611080001) to econ-push
--       { action: "run" }. The call carries no secret: the function only sends alerts that are due and not sent yet.
--   Nothing existing is changed except the new column.
-- Requires: Edge Function econ-push deployed with --no-verify-jwt and the VAPID secrets (already set for admin-notify).
--   Until it is deployed the cron calls just get a 404.
-- Run order: after 202611280001. Rollback: supabase/rollbacks/202611290001_econ_member_push.down.sql
-- Verify: supabase/tests/econ_member_push_verify.sql (read-only)
-- How to run: SQL Editor (or psql -v ON_ERROR_STOP=1), the WHOLE file at once (one transaction). Backup first.
-- ============================================================

BEGIN;

SET LOCAL lock_timeout = '10s';

DO $$
BEGIN
  IF to_regclass('public.user_profiles') IS NULL THEN
    RAISE EXCEPTION 'PRECONDITION: public.user_profiles not found.';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns
              WHERE table_schema = 'public' AND table_name = 'user_profiles' AND column_name = 'econ_prefs') THEN
    RAISE EXCEPTION 'ORDER: user_profiles.econ_prefs already exists (this migration was already applied).';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_net') THEN
    RAISE EXCEPTION 'PRECONDITION: pg_net is not enabled (migration 202611080001 enables it).';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'pg_cron') THEN
    RAISE EXCEPTION 'PRECONDITION: pg_cron is not available on this database.';
  END IF;
END $$;

-- 1. The calendar settings on the account (no default: metadata-only change, no table rewrite)
ALTER TABLE public.user_profiles ADD COLUMN econ_prefs jsonb;
ALTER TABLE public.user_profiles
  ADD CONSTRAINT user_profiles_econ_prefs_shape
  CHECK (econ_prefs IS NULL OR (jsonb_typeof(econ_prefs) = 'object' AND pg_column_size(econ_prefs) <= 8192));
COMMENT ON COLUMN public.user_profiles.econ_prefs IS
  'Economic calendar panel settings + push/brief switches (econ-calendar.js cleanPrefs; econ-push reads it). NULL = browser-only settings. Max 8 KB JSON object.';

-- 2. Member devices
CREATE TABLE public.member_push_subscriptions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  endpoint        text NOT NULL UNIQUE CHECK (endpoint LIKE 'https://%' AND length(endpoint) <= 1024),
  p256dh          text NOT NULL CHECK (length(p256dh) <= 200),
  auth            text NOT NULL CHECK (length(auth) <= 100),
  user_agent      text,
  created_at      timestamptz NOT NULL DEFAULT now(),
  last_success_at timestamptz
);
CREATE INDEX idx_member_push_subscriptions_user ON public.member_push_subscriptions (user_id);

-- 3. Alerts already pushed
CREATE TABLE public.econ_push_sent (
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  alert_key  text NOT NULL CHECK (length(alert_key) <= 80),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, alert_key)
);
CREATE INDEX idx_econ_push_sent_created ON public.econ_push_sent (created_at);

-- 4. Run claim
CREATE TABLE public.econ_push_state (
  id          smallint PRIMARY KEY CHECK (id = 1),
  last_run_at timestamptz
);
INSERT INTO public.econ_push_state (id, last_run_at) VALUES (1, NULL);

-- RLS on, no policies: only the service role (Edge Functions) reads or writes these tables
ALTER TABLE public.member_push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.econ_push_sent ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.econ_push_state ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.member_push_subscriptions FROM anon, authenticated;
REVOKE ALL ON TABLE public.econ_push_sent FROM anon, authenticated;
REVOKE ALL ON TABLE public.econ_push_state FROM anon, authenticated;

-- 5. Every minute: econ-push { action: "run" } (async; the request is sent after this transaction commits)
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'econ-push-minute') THEN
    PERFORM cron.unschedule('econ-push-minute');
  END IF;
END $$;
SELECT cron.schedule(
  'econ-push-minute',
  '* * * * *',
  $cron$SELECT net.http_post(
    url := 'https://odasapyhtdopbnlfhwde.supabase.co/functions/v1/econ-push',
    body := '{"action":"run"}'::jsonb,
    headers := '{"Content-Type": "application/json"}'::jsonb,
    timeout_milliseconds := 20000
  );$cron$
);

-- PostgREST: make the new column visible to the API right away
NOTIFY pgrst, 'reload schema';

COMMIT;
