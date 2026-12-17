-- ============================================================
-- WAWE JOURNAL - Trade integrity: broker lock + edit audit
-- Migration: 202612170001_trade_integrity.sql
-- Rollback:  supabase/rollbacks/202612170001_trade_integrity.down.sql
--
-- 1. Trades imported from a broker (cTrader, MT4, MT5, Tradovate) keep the broker's numbers: a signed-in user
--    can no longer change their prices, size, side, dates or profit. Notes, strategy and SL/TP stay editable
--    (SL/TP is the trader's plan and is often missing from the broker data). Sync functions use the service
--    role (auth.uid() IS NULL) and admins are not limited.
-- 2. Every later change to a trade's numbers, and every deletion, is written to trade_edits by a trigger,
--    so it cannot be skipped from the browser. Edits in the first 10 minutes after a trade is created are
--    typo fixes and are not recorded. Backtest mirrors and demo trades are not recorded.
-- 3. Broker reconciliation: each cTrader / MT account remembers a balance and the time it was read (the anchor).
--    Later, (balance now - anchor balance) must equal the net profit of this account's trades that closed after
--    the anchor. History that arrives later (older trades) or old trades deleted do not count, so they cannot
--    raise a false alarm. A deposit or withdrawal shows as a difference until the user re-anchors.
-- 4. reset_user_data also clears trade_edits and the anchors (same body as live, plus those two steps).
-- ============================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.is_broker_source(p_source TEXT)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$ SELECT coalesce(p_source IN ('ctrader', 'mt4', 'mt5', 'tradovate'), false); $$;

CREATE TABLE IF NOT EXISTS public.trade_edits (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  trade_id    UUID        NOT NULL,
  user_id     UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  journal_id  UUID        NULL,
  action      TEXT        NOT NULL CHECK (action IN ('update', 'delete')),
  -- update: { field: [old, new] }   delete: { field: value } snapshot of the deleted trade
  changes     JSONB       NOT NULL,
  actor_id    UUID        NULL,
  edited_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_trade_edits_user_time  ON public.trade_edits (user_id, edited_at DESC);
CREATE INDEX IF NOT EXISTS idx_trade_edits_trade      ON public.trade_edits (trade_id);

ALTER TABLE public.trade_edits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS trade_edits_select_own_or_admin ON public.trade_edits;
CREATE POLICY trade_edits_select_own_or_admin ON public.trade_edits
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

-- Only the SECURITY DEFINER trigger writes here; nobody edits or removes the record from the API.
REVOKE ALL ON public.trade_edits FROM anon, authenticated;
GRANT SELECT ON public.trade_edits TO authenticated;

CREATE OR REPLACE FUNCTION public.trades_broker_lock()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR public.is_admin() OR NOT public.is_broker_source(OLD.platform_source) THEN
    RETURN NEW;
  END IF;
  IF (NEW.symbol, NEW.direction, NEW.instrument, NEW.lot, NEW.multiplier, NEW.entry_price, NEW.exit_price,
      NEW.pnl, NEW.gross_pnl, NEW.commission, NEW.swap, NEW.trade_date, NEW.exit_date,
      NEW.platform_source, NEW.import_hash)
     IS DISTINCT FROM
     (OLD.symbol, OLD.direction, OLD.instrument, OLD.lot, OLD.multiplier, OLD.entry_price, OLD.exit_price,
      OLD.pnl, OLD.gross_pnl, OLD.commission, OLD.swap, OLD.trade_date, OLD.exit_date,
      OLD.platform_source, OLD.import_hash)
  THEN
    RAISE EXCEPTION 'BROKER_TRADE_LOCKED'
      USING ERRCODE = 'P0001',
            HINT = 'Broker trades keep their prices, size, dates and profit. Notes, strategy and SL/TP can be edited.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_trades_broker_lock ON public.trades;
-- BEFORE triggers run in name order: trg_calc_pnl first (it keeps a non-null pnl), then this check.
CREATE TRIGGER trg_trades_broker_lock
  BEFORE UPDATE ON public.trades
  FOR EACH ROW EXECUTE FUNCTION public.trades_broker_lock();

CREATE OR REPLACE FUNCTION public.trades_audit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor   UUID := auth.uid();
  v_changes JSONB;
  v_fields  CONSTANT TEXT[] := ARRAY['symbol', 'direction', 'instrument', 'lot', 'multiplier', 'entry_price',
    'exit_price', 'stop_loss', 'take_profit', 'pnl', 'gross_pnl', 'commission', 'swap', 'trade_date', 'exit_date'];
BEGIN
  -- Service role (sync functions, account deletion) is not a user edit.
  IF v_actor IS NULL THEN RETURN NULL; END IF;
  IF OLD.platform_source = 'backtest'
     OR coalesce(OLD.import_hash, '') LIKE 'backtest:%'
     OR coalesce(OLD.import_hash, '') LIKE 'demo-%' THEN
    RETURN NULL;
  END IF;
  IF OLD.created_at IS NOT NULL AND OLD.created_at > now() - INTERVAL '10 minutes' THEN RETURN NULL; END IF;

  IF TG_OP = 'DELETE' THEN
    -- A deleted journal takes its trades with it; that is one decision, not a per-trade edit.
    IF NOT EXISTS (SELECT 1 FROM public.journals WHERE id = OLD.journal_id) THEN RETURN NULL; END IF;
    SELECT jsonb_object_agg(key, value) INTO v_changes
      FROM jsonb_each(to_jsonb(OLD)) WHERE key = ANY (v_fields || ARRAY['platform_source', 'notes']);
    INSERT INTO public.trade_edits (trade_id, user_id, journal_id, action, changes, actor_id)
    VALUES (OLD.id, OLD.user_id, OLD.journal_id, 'delete', v_changes, v_actor);
    RETURN NULL;
  END IF;

  SELECT jsonb_object_agg(o.key, jsonb_build_array(o.value, n.value)) INTO v_changes
    FROM jsonb_each(to_jsonb(OLD)) o
    JOIN jsonb_each(to_jsonb(NEW)) n USING (key)
   WHERE o.key = ANY (v_fields) AND o.value IS DISTINCT FROM n.value;
  IF v_changes IS NULL THEN RETURN NULL; END IF;

  INSERT INTO public.trade_edits (trade_id, user_id, journal_id, action, changes, actor_id)
  VALUES (NEW.id, NEW.user_id, NEW.journal_id, 'update', v_changes, v_actor);
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.trades_audit() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_trades_audit ON public.trades;
CREATE TRIGGER trg_trades_audit
  AFTER UPDATE OR DELETE ON public.trades
  FOR EACH ROW EXECUTE FUNCTION public.trades_audit();

CREATE OR REPLACE FUNCTION public.reset_user_data()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid UUID := auth.uid();
  v_default_jid UUID;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- 1. Trades (this also removes the journal mirrors of backtest trades, import_hash 'backtest:%')
  DELETE FROM public.trades WHERE user_id = v_uid;

  -- 1a. The audit rows the delete above just wrote, and all earlier ones: a reset starts the record over.
  DELETE FROM public.trade_edits WHERE user_id = v_uid;

  -- 1b. Backtest v2 (migration 202610180002): account trades, then the accounts themselves
  IF to_regclass('public.backtest_account_trades') IS NOT NULL THEN
    DELETE FROM public.backtest_account_trades WHERE user_id = v_uid;
  END IF;

  IF to_regclass('public.backtest_accounts') IS NOT NULL THEN
    DELETE FROM public.backtest_accounts WHERE user_id = v_uid;
  END IF;

  -- 2. Stratejiler
  IF to_regclass('public.strategies') IS NOT NULL THEN
    DELETE FROM public.strategies WHERE user_id = v_uid;
  END IF;

  -- 3. Bildirimler
  IF to_regclass('public.notifications') IS NOT NULL THEN
    DELETE FROM public.notifications WHERE user_id = v_uid;
  END IF;

  -- 4. User Onboarding
  IF to_regclass('public.user_onboarding') IS NOT NULL THEN
    DELETE FROM public.user_onboarding WHERE user_id = v_uid;
  END IF;

  -- 5. Defterler (Journals)
  -- Özel defterleri sil, varsayılan defteri temizle/oluştur
  IF to_regclass('public.journals') IS NOT NULL THEN
    DELETE FROM public.journals WHERE user_id = v_uid AND is_default = false;

    SELECT id INTO v_default_jid FROM public.journals WHERE user_id = v_uid AND is_default = true LIMIT 1;
    IF v_default_jid IS NULL THEN
      INSERT INTO public.journals (user_id, name, description, color, icon, is_default, is_active)
      VALUES (v_uid, 'Ana Hesap', 'Varsayılan işlem günlüğü', '#7c6dfa', 'folder', true, true);
    ELSE
      UPDATE public.journals
      SET name = 'Ana Hesap', description = 'Varsayılan işlem günlüğü', color = '#7c6dfa', icon = 'folder', is_active = true
      WHERE id = v_default_jid;
    END IF;
  END IF;

  -- 6. cTrader senkron imleci: işlemler silindiği için bir sonraki senkron tüm geçmişi (en fazla 90 gün) yeniden
  --    getirsin (eskiden imleç korunuyor ve yalnızca son 2 gün geri geliyordu).
  IF to_regclass('public.ctrader_accounts') IS NOT NULL THEN
    UPDATE public.ctrader_accounts
    SET last_deal_timestamp = NULL, last_error = NULL, updated_at = now()
    WHERE user_id = v_uid;
  END IF;

  -- 7. Reconciliation anchors start over with the record.
  UPDATE public.ctrader_accounts SET recon_anchor_balance = NULL, recon_anchor_at = NULL WHERE user_id = v_uid;
  UPDATE public.mt5_accounts     SET recon_anchor_balance = NULL, recon_anchor_at = NULL WHERE user_id = v_uid;
END;
$function$;

-- ------------------------------------------------------------
-- Reconciliation
-- ------------------------------------------------------------
ALTER TABLE public.ctrader_accounts ADD COLUMN IF NOT EXISTS recon_anchor_balance NUMERIC     NULL;
ALTER TABLE public.ctrader_accounts ADD COLUMN IF NOT EXISTS recon_anchor_at      TIMESTAMPTZ NULL;
ALTER TABLE public.mt5_accounts     ADD COLUMN IF NOT EXISTS recon_anchor_balance NUMERIC     NULL;
ALTER TABLE public.mt5_accounts     ADD COLUMN IF NOT EXISTS recon_anchor_at      TIMESTAMPTZ NULL;

-- Net profit of one account's trades closed after p_since. Accounts are matched by their import_hash prefix
-- (ctrader-sync: 'ctrader:<ctid>:<deal>', _shared/mt5.ts: '<mt4|mt5>:<server lowercased>:<login>:<position>'),
-- across all of the user's journals, because a relinked account leaves older trades in the old journal.
CREATE OR REPLACE FUNCTION public.recon_trades_since(p_user UUID, p_prefixes TEXT[], p_since TIMESTAMPTZ)
RETURNS TABLE (net NUMERIC, n INTEGER)
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT coalesce(sum(t.pnl), 0), count(*)::INTEGER
    FROM public.trades t
   WHERE t.user_id = p_user
     AND t.import_hash IS NOT NULL
     AND EXISTS (SELECT 1 FROM unnest(p_prefixes) p WHERE left(t.import_hash, length(p)) = p)
     AND coalesce(t.exit_date, t.trade_date) > p_since;
$$;

REVOKE ALL ON FUNCTION public.recon_trades_since(UUID, TEXT[], TIMESTAMPTZ) FROM PUBLIC, anon, authenticated;

-- Returns [{ kind, account_id, status: pending|ok|mismatch, diff, currency, anchored_at, checked_at, trades }].
-- An account with a balance but no anchor is anchored here, when its data is settled (not mid-sync).
CREATE OR REPLACE FUNCTION public.get_account_reconciliation()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid  UUID := auth.uid();
  v_out  JSONB := '[]'::JSONB;
  r      RECORD;
  v_net  NUMERIC;
  v_n    INTEGER;
  v_diff NUMERIC;
  v_tol  NUMERIC;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;

  UPDATE public.ctrader_accounts
     SET recon_anchor_balance = balance, recon_anchor_at = balance_updated_at
   WHERE user_id = v_uid AND recon_anchor_at IS NULL AND syncing_since IS NULL
     AND balance IS NOT NULL AND balance_updated_at IS NOT NULL;
  UPDATE public.mt5_accounts
     SET recon_anchor_balance = balance, recon_anchor_at = balance_updated_at
   WHERE user_id = v_uid AND recon_anchor_at IS NULL
     AND balance IS NOT NULL AND balance_updated_at IS NOT NULL;

  FOR r IN
    SELECT 'ctrader'::TEXT AS kind, a.id, a.balance, a.balance_currency AS currency, a.balance_updated_at,
           a.recon_anchor_balance, a.recon_anchor_at, (a.syncing_since IS NOT NULL) AS busy,
           ARRAY['ctrader:' || a.ctid_trader_account_id || ':'] AS prefixes
      FROM public.ctrader_accounts a WHERE a.user_id = v_uid
    UNION ALL
    SELECT 'mt'::TEXT, m.id, m.balance, m.currency, m.balance_updated_at,
           m.recon_anchor_balance, m.recon_anchor_at, false,
           ARRAY['mt5:' || lower(trim(m.server)) || ':' || m.login || ':',
                 'mt4:' || lower(trim(m.server)) || ':' || m.login || ':']
      FROM public.mt5_accounts m WHERE m.user_id = v_uid
  LOOP
    IF r.recon_anchor_at IS NULL OR r.balance IS NULL OR r.busy THEN
      v_out := v_out || jsonb_build_object('kind', r.kind, 'account_id', r.id, 'status', 'pending');
      CONTINUE;
    END IF;
    SELECT s.net, s.n INTO v_net, v_n FROM public.recon_trades_since(v_uid, r.prefixes, r.recon_anchor_at) s;
    v_diff := round(r.balance - r.recon_anchor_balance - v_net, 2);
    -- Opening commission is charged to the balance before the trade closes; allow for it.
    v_tol := greatest(1, abs(r.balance) * 0.002);
    v_out := v_out || jsonb_build_object(
      'kind', r.kind, 'account_id', r.id,
      'status', CASE WHEN abs(v_diff) > v_tol THEN 'mismatch' ELSE 'ok' END,
      'diff', v_diff, 'currency', r.currency,
      'anchored_at', r.recon_anchor_at, 'checked_at', r.balance_updated_at, 'trades', v_n);
  END LOOP;

  RETURN v_out;
END;
$$;

REVOKE ALL ON FUNCTION public.get_account_reconciliation() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_account_reconciliation() TO authenticated;

-- The user confirms that the difference is a deposit or withdrawal: start counting from the current balance.
CREATE OR REPLACE FUNCTION public.reanchor_account_reconciliation(p_kind TEXT, p_account_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_n   INTEGER;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_kind = 'ctrader' THEN
    UPDATE public.ctrader_accounts
       SET recon_anchor_balance = balance, recon_anchor_at = balance_updated_at
     WHERE id = p_account_id AND user_id = v_uid AND balance IS NOT NULL AND balance_updated_at IS NOT NULL
       AND syncing_since IS NULL;
  ELSIF p_kind = 'mt' THEN
    UPDATE public.mt5_accounts
       SET recon_anchor_balance = balance, recon_anchor_at = balance_updated_at
     WHERE id = p_account_id AND user_id = v_uid AND balance IS NOT NULL AND balance_updated_at IS NOT NULL;
  ELSE
    RETURN jsonb_build_object('success', false, 'error', 'BAD_KIND');
  END IF;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n = 0 THEN RETURN jsonb_build_object('success', false, 'error', 'NOT_READY'); END IF;
  RETURN jsonb_build_object('success', true);
END;
$$;

REVOKE ALL ON FUNCTION public.reanchor_account_reconciliation(TEXT, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reanchor_account_reconciliation(TEXT, UUID) TO authenticated;

COMMIT;
