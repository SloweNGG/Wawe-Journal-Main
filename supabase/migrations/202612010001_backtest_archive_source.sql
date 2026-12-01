-- ============================================================
-- WAWE JOURNAL - BACKTEST V2 / PHASE E: 'archive' DATA SOURCE (Wawe market archive in Storage bucket "candles")
-- Migration: 202612010001_backtest_archive_source.sql
-- Description:
--   1. Opens data_source = 'archive' (chk_backtest_accounts_data_source: 'synthetic', 'ctrader' or 'archive').
--      An archive account reads 1m candles of its own symbol (backtest_accounts.symbol) from the private bucket
--      "candles" (<SYMBOL>/<YYYY-MM>.json.gz, written only by scripts/candles/import.mjs with the service role).
--   2. chk_backtest_accounts_source_fields: 'archive' needs every source_* column NULL, like 'synthetic'
--      (the source_* columns describe a cTrader broker account only).
--   3. chk_backtest_accounts_journal_needs_ctrader (name kept, the app maps it): a journal link needs market data,
--      i.e. data_source IN ('ctrader', 'archive'). Synthetic accounts still can never be linked.
--   4. check_backtest_trade_quota(): trades on 'archive' accounts are counted and limited like cTrader-data trades
--      (free plan: system_settings.backtest_limits.ctrader_free_monthly_trades per calendar month over ALL market-data
--      accounts; Premium unlimited). Synthetic accounts stay unlimited and uncounted. The rest of the function is
--      byte-for-byte the 202610240002 version (checked below before it is replaced).
--   Unchanged: data_source / source_* immutability (trg_backtest_accounts_data_source_guard, migration 09),
--   the cTrader owner trigger (fires only for 'ctrader'), RLS, the account quota (free 1, Premium 10),
--   get_backtest_trade_usage() and get_backtest_plan_usage() (they read the shared counter).
-- Stage: Phase E (archive). The Storage read policy is a separate, licence-gated step
--   (202610180007_candles_open_to_members.sql); this file only opens the column value.
-- Run order: after 202611290001. Rollback: supabase/rollbacks/202612010001_backtest_archive_source.down.sql
-- How to run: Supabase SQL Editor or psql -v ON_ERROR_STOP=1, the WHOLE file at once (one transaction).
--   Writes to the LIVE schema: owner approval and a fresh backup first.
-- ============================================================

BEGIN;

SET LOCAL lock_timeout = '10s';

-- 0. PRECONDITIONS ------------------------------------------------------------------------------
DO $$
DECLARE
  v_def text;
BEGIN
  IF to_regclass('public.backtest_accounts') IS NULL OR to_regclass('public.backtest_trade_usage') IS NULL THEN
    RAISE EXCEPTION 'ORDER: run 202610180002 (backtest_accounts) and 202610240002 (backtest_trade_usage) first.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                  WHERE table_schema = 'public' AND table_name = 'backtest_accounts' AND column_name = 'source_ctid_account') THEN
    RAISE EXCEPTION 'ORDER: run 202610180009_backtest_ctrader_source.sql first (source_* columns not found).';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.backtest_accounts'::regclass
                  AND conname = 'chk_backtest_accounts_data_source') THEN
    RAISE EXCEPTION 'PRECONDITION: chk_backtest_accounts_data_source is missing (migration 09).';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.backtest_accounts'::regclass
              AND conname = 'chk_backtest_accounts_data_source'
              AND pg_get_constraintdef(oid) ILIKE '%archive%') THEN
    RAISE EXCEPTION 'ORDER: ''archive'' is already allowed (this migration was already applied).';
  END IF;
  IF to_regprocedure('public.check_backtest_trade_quota()') IS NULL THEN
    RAISE EXCEPTION 'ORDER: check_backtest_trade_quota() not found (202610240002).';
  END IF;
  v_def := pg_get_functiondef('public.check_backtest_trade_quota()'::regprocedure);
  IF position('IF v_source IS DISTINCT FROM ''ctrader'' THEN' IN v_def) = 0
     OR position('BACKTEST_TRADE_LIMIT:%' IN v_def) = 0 THEN
    RAISE EXCEPTION 'PRECONDITION: the live check_backtest_trade_quota() differs from the 202610240002 version; merge this file by hand.';
  END IF;
END $$;

-- 1. CHECKs ---------------------------------------------------------------------------------------
ALTER TABLE public.backtest_accounts DROP CONSTRAINT IF EXISTS chk_backtest_accounts_data_source;
ALTER TABLE public.backtest_accounts ADD CONSTRAINT chk_backtest_accounts_data_source
  CHECK (data_source IN ('synthetic', 'ctrader', 'archive'));

ALTER TABLE public.backtest_accounts DROP CONSTRAINT IF EXISTS chk_backtest_accounts_source_fields;
ALTER TABLE public.backtest_accounts ADD CONSTRAINT chk_backtest_accounts_source_fields
  CHECK (
    (data_source IN ('synthetic', 'archive')
      AND source_ctid_account IS NULL AND source_broker_name IS NULL AND source_is_live IS NULL
      AND source_symbol_id IS NULL AND source_symbol_name IS NULL AND source_digits IS NULL)
    OR
    (data_source = 'ctrader'
      AND source_ctid_account IS NOT NULL AND source_ctid_account > 0
      AND source_symbol_id IS NOT NULL AND source_symbol_id > 0
      AND source_symbol_name IS NOT NULL AND char_length(btrim(source_symbol_name)) BETWEEN 1 AND 40
      AND (source_broker_name IS NULL OR char_length(source_broker_name) <= 120)
      AND (source_digits IS NULL OR source_digits BETWEEN 0 AND 12))
  );

ALTER TABLE public.backtest_accounts DROP CONSTRAINT IF EXISTS chk_backtest_accounts_journal_needs_ctrader;
ALTER TABLE public.backtest_accounts ADD CONSTRAINT chk_backtest_accounts_journal_needs_ctrader
  CHECK (journal_id IS NULL OR data_source IN ('ctrader', 'archive'));

-- 2. MONTHLY TRADE QUOTA: archive trades count like cTrader-data trades -------------------------------
CREATE OR REPLACE FUNCTION public.check_backtest_trade_quota()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_source  text;
  v_month   date := date_trunc('month', now() AT TIME ZONE 'UTC')::date;
  v_plan    text;
  v_expires timestamptz;
  v_used    integer;
  v_limit   integer;
BEGIN
  SELECT a.data_source INTO v_source FROM public.backtest_accounts a WHERE a.id = NEW.backtest_account_id AND a.user_id = NEW.user_id;
  IF v_source IS NULL OR v_source NOT IN ('ctrader', 'archive') THEN
    RETURN NEW;                                   -- synthetic data: unlimited, not counted
  END IF;

  NEW.created_at := now();                        -- the month a trade counts for cannot be chosen by the client

  -- one user at a time, so two parallel inserts cannot both pass at limit - 1
  PERFORM pg_advisory_xact_lock(hashtextextended('wawe.backtest_trade_usage:' || NEW.user_id::text, 0));

  IF coalesce(auth.jwt() ->> 'role', '') IN ('anon', 'authenticated') THEN
    SELECT up.plan, up.plan_expires_at INTO v_plan, v_expires FROM public.user_profiles up WHERE up.id = NEW.user_id;
    IF NOT (v_plan = 'premium' AND (v_expires IS NULL OR v_expires > now())) THEN
      SELECT u.trades INTO v_used FROM public.backtest_trade_usage u WHERE u.user_id = NEW.user_id AND u.month = v_month;
      v_limit := public.backtest_trade_limit();
      IF coalesce(v_used, 0) >= v_limit THEN
        RAISE EXCEPTION 'BACKTEST_TRADE_LIMIT:%', v_limit;
      END IF;
    END IF;
  END IF;

  INSERT INTO public.backtest_trade_usage AS u (user_id, month, trades, updated_at)
  VALUES (NEW.user_id, v_month, 1, now())
  ON CONFLICT (user_id, month) DO UPDATE SET trades = u.trades + 1, updated_at = now();

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.check_backtest_trade_quota() FROM PUBLIC, anon, authenticated;

COMMENT ON TABLE public.backtest_trade_usage IS
  'Trades opened on market-data (cTrader or Wawe archive) backtest accounts per user and calendar month (UTC). Written only by check_backtest_trade_quota(); free plan limit in system_settings.backtest_limits.';

NOTIFY pgrst, 'reload schema';

-- 3. CHECKS (read only) -------------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.backtest_accounts'::regclass
                  AND conname = 'chk_backtest_accounts_data_source' AND pg_get_constraintdef(oid) ILIKE '%archive%') THEN
    RAISE EXCEPTION 'CHECK: chk_backtest_accounts_data_source does not allow archive';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_check_backtest_trade_quota'
                  AND tgrelid = 'public.backtest_account_trades'::regclass) THEN
    RAISE EXCEPTION 'CHECK: trg_check_backtest_trade_quota missing';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_backtest_accounts_data_source_guard'
                  AND tgrelid = 'public.backtest_accounts'::regclass) THEN
    RAISE EXCEPTION 'CHECK: trg_backtest_accounts_data_source_guard missing';
  END IF;
  RAISE NOTICE 'backtest archive source OK';
END $$;

COMMIT;

-- ============================================================
-- POST-CHECKS (read-only)
-- 1) Constraints (expect 3 rows, the first two mention archive):
--    SELECT conname, pg_get_constraintdef(oid) FROM pg_constraint WHERE conrelid = 'public.backtest_accounts'::regclass
--     AND conname IN ('chk_backtest_accounts_data_source', 'chk_backtest_accounts_source_fields', 'chk_backtest_accounts_journal_needs_ctrader');
-- 2) Quota function counts archive (expect true):
--    SELECT pg_get_functiondef('public.check_backtest_trade_quota()'::regprocedure) LIKE '%''archive''%';
-- 3) Existing accounts untouched (expect n, 0):
--    SELECT count(*), count(*) FILTER (WHERE data_source = 'archive') FROM public.backtest_accounts;
-- ============================================================
