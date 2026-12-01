-- ============================================================
-- ROLLBACK: 202612010001_backtest_archive_source.sql
-- Restores the migration 09 / 202610240002 state: data_source 'synthetic' or 'ctrader', journal link only for
-- 'ctrader', the quota trigger counts cTrader-data trades only.
-- PRECONDITION: no 'archive' account may exist (they would violate the restored CHECKs). Delete or keep them first:
--   SELECT id, user_id, name FROM public.backtest_accounts WHERE data_source = 'archive';
--   Deleting an account removes its trades and, through the 202610180004 cleanup trigger, its journal mirrors.
-- The backtest_trade_usage counters are kept (a counter, never given back).
-- How to run: the WHOLE file at once (one transaction).
-- ============================================================

BEGIN;

SET LOCAL lock_timeout = '10s';

DO $$
DECLARE
  v_n int;
BEGIN
  SELECT count(*) INTO v_n FROM public.backtest_accounts WHERE data_source = 'archive';
  IF v_n > 0 THEN
    RAISE EXCEPTION 'PRECONDITION: % archive backtest account(s) still exist; remove them first (see the header).', v_n;
  END IF;
END $$;

ALTER TABLE public.backtest_accounts DROP CONSTRAINT IF EXISTS chk_backtest_accounts_journal_needs_ctrader;
ALTER TABLE public.backtest_accounts ADD CONSTRAINT chk_backtest_accounts_journal_needs_ctrader
  CHECK (journal_id IS NULL OR data_source = 'ctrader');

ALTER TABLE public.backtest_accounts DROP CONSTRAINT IF EXISTS chk_backtest_accounts_source_fields;
ALTER TABLE public.backtest_accounts ADD CONSTRAINT chk_backtest_accounts_source_fields
  CHECK (
    (data_source = 'synthetic'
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

ALTER TABLE public.backtest_accounts DROP CONSTRAINT IF EXISTS chk_backtest_accounts_data_source;
ALTER TABLE public.backtest_accounts ADD CONSTRAINT chk_backtest_accounts_data_source
  CHECK (data_source IN ('synthetic', 'ctrader'));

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
  IF v_source IS DISTINCT FROM 'ctrader' THEN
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
  'Trades opened on cTrader-data backtest accounts per user and calendar month (UTC). Written only by check_backtest_trade_quota(); free plan limit in system_settings.backtest_limits.';

NOTIFY pgrst, 'reload schema';

COMMIT;
