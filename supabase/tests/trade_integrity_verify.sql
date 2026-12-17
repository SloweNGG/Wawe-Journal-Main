-- Verify 202612170001_trade_integrity.sql after it is applied. Changes nothing: the block always ends with
-- RAISE EXCEPTION, which rolls everything back; the result is in the error text (DRYRUN_RESULT [...]).
-- Expected: svc_update_logged 0, manual_edit_rows 1 ({"lot": [x, x+1]}), broker_pnl_edit blocked: BROKER_TRADE_LOCKED,
-- broker_meta_edit "note ok", user_insert_audit / user_delete_audit blocked: permission denied, delete_logged 1,
-- reanchor_bad BAD_KIND.
CREATE TEMP TABLE _res (k text, v text);
GRANT ALL ON _res TO authenticated;
DO $t$
DECLARE v_uid uuid; v_tid uuid; v_tid2 uuid; v_ok integer;
BEGIN
  SELECT user_id, id INTO v_uid, v_tid FROM public.trades
   WHERE platform_source IS NULL AND created_at < now() - interval '1 hour' AND pnl IS NOT NULL AND coalesce(import_hash,'') NOT LIKE 'demo-%' LIMIT 1;
  SELECT id INTO v_tid2 FROM public.trades WHERE user_id = v_uid AND id <> v_tid AND platform_source IS NULL
     AND created_at < now() - interval '1 hour' AND coalesce(import_hash,'') NOT LIKE 'demo-%' LIMIT 1;
  -- service role (no claims): make v_tid2 a broker trade
  UPDATE public.trades SET platform_source = 'mt5' WHERE id = v_tid2;
  INSERT INTO _res VALUES ('svc_update_logged', (SELECT count(*)::text FROM public.trade_edits));
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_uid, 'role', 'authenticated')::text, true);
  EXECUTE 'SET LOCAL ROLE authenticated';
  UPDATE public.trades SET lot = lot + 1 WHERE id = v_tid;
  UPDATE public.trades SET notes = 'x' WHERE id = v_tid;
  INSERT INTO _res VALUES ('manual_edit_rows', (SELECT count(*)::text FROM public.trade_edits WHERE trade_id = v_tid));
  INSERT INTO _res VALUES ('manual_edit_changes', (SELECT changes::text FROM public.trade_edits WHERE trade_id = v_tid LIMIT 1));
  BEGIN
    UPDATE public.trades SET pnl = coalesce(pnl,0) + 100 WHERE id = v_tid2;
    INSERT INTO _res VALUES ('broker_pnl_edit', 'ALLOWED (BAD)');
  EXCEPTION WHEN others THEN INSERT INTO _res VALUES ('broker_pnl_edit', 'blocked: ' || SQLERRM);
  END;
  UPDATE public.trades SET notes = 'note ok', stop_loss = 1.2345 WHERE id = v_tid2;
  INSERT INTO _res VALUES ('broker_meta_edit', (SELECT notes FROM public.trades WHERE id = v_tid2));
  BEGIN
    INSERT INTO public.trade_edits (trade_id, user_id, action, changes) VALUES (v_tid, v_uid, 'update', '{}');
    INSERT INTO _res VALUES ('user_insert_audit', 'ALLOWED (BAD)');
  EXCEPTION WHEN others THEN INSERT INTO _res VALUES ('user_insert_audit', 'blocked: ' || SQLERRM);
  END;
  BEGIN
    DELETE FROM public.trade_edits WHERE user_id = v_uid;
    GET DIAGNOSTICS v_ok = ROW_COUNT;
    INSERT INTO _res VALUES ('user_delete_audit', 'rowcount ' || v_ok::text);
  EXCEPTION WHEN others THEN INSERT INTO _res VALUES ('user_delete_audit', 'blocked: ' || SQLERRM);
  END;
  DELETE FROM public.trades WHERE id = v_tid;
  INSERT INTO _res VALUES ('delete_logged', (SELECT count(*)::text FROM public.trade_edits WHERE trade_id = v_tid AND action = 'delete'));
  
  INSERT INTO _res VALUES ('reanchor_bad', public.reanchor_account_reconciliation('x', gen_random_uuid())::text);
  EXECUTE 'RESET ROLE';
  INSERT INTO _res VALUES ('reset_user_data_parses', (SELECT 'ok' FROM pg_proc WHERE proname='reset_user_data'));
  INSERT INTO _res VALUES ('accounts', (SELECT json_build_object('ct', (SELECT count(*) FROM ctrader_accounts), 'mt', (SELECT count(*) FROM mt5_accounts))::text));
  RAISE EXCEPTION 'DRYRUN_RESULT %', (SELECT json_agg(json_build_array(k, v)) FROM _res);
END $t$;
