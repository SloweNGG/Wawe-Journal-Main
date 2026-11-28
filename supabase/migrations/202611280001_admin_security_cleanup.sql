-- ============================================================
-- WAWE JOURNAL - ADMIN AND RPC SECURITY CLEANUP
-- Migration: 202611280001_admin_security_cleanup.sql
-- Description:
--   Read-only audit of the live database on 2026-11-28. The admin page itself was already safe (RLS on every table,
--   admin = app_metadata.role via public.is_admin(), guard_user_profile_privileges blocks self-promotion). This closes
--   the small holes found next to it and removes legacy admin checks, so no rule depends on anything but is_admin():
--   1. RLS: the admin policies of bug_reports, support_bans, notifications and partner_applications used
--      auth.jwt() ->> 'role' = 'admin' (the API role claim, never 'admin') and partner_applications also trusted
--      user_profiles.role = 'admin' (blocked today only by the guard trigger). All now use public.is_admin() and
--      apply TO authenticated. The own-row parts of the two SELECT policies are unchanged.
--   2. get_unread_notifications_count / mark_notification_as_read / mark_notifications_as_read trusted the p_user_id
--      argument: anyone (even anon) who knew a user id could read that user's unread count or mark their
--      notifications read. They now act only when p_user_id = auth.uid(); anon can no longer call them.
--      Same signatures, so navbar.js keeps working unchanged.
--   3. admin_send_notification let every non-admin through: NOT (false OR NULL) is NULL, so the IF never fired for a
--      user without app_metadata.role (every normal user) and anyone signed in could send system notifications to
--      anyone. The check is now IF NOT public.is_admin(); pinned search_path; anon can no longer call it.
--   4. review_partner_application (admin page): the user_profiles.role fallback is removed; body otherwise identical.
--   5. admin_review_partner_application dropped: unused and broken (reads the non-existent table public.users).
--   6. increment_referral_usage was callable by anyone: partner-code usage counters could be inflated and a code with
--      max_usage exhausted. Not called by the browser or any Edge Function -> service_role only. The one-argument
--      overload is dropped: (text, text DEFAULT 'monthly') already covers it, so every one-argument call was
--      ambiguous ("function is not unique") and it could never run. cleanup_login_attempts -> service_role only too.
--   7. SECURITY DEFINER functions without a pinned search_path get search_path = public (schema public has no CREATE
--      for anon/authenticated; every body already qualifies its tables).
--   No table, column or row is changed.
-- Run order: after 202611230004. Rollback: supabase/rollbacks/202611280001_admin_security_cleanup.down.sql
-- Verify: supabase/tests/admin_security_cleanup_verify.sql (one transaction ending with ROLLBACK, safe on live)
-- Rehearsal: supabase/tests/rehearse_202611280001.mjs (PGlite)
-- How to run: the WHOLE file at once (one transaction). Backup first.
-- ============================================================

BEGIN;

SET LOCAL lock_timeout = '10s';

DO $$
DECLARE
  f text;
BEGIN
  IF to_regprocedure('public.admin_review_partner_application(uuid, text, text, text, numeric, numeric)') IS NULL THEN
    RAISE EXCEPTION 'ORDER: public.admin_review_partner_application(uuid, text, text, text, numeric, numeric) is already gone (this migration was already applied).';
  END IF;
  IF to_regprocedure('public.is_admin()') IS NULL
     OR pg_get_functiondef('public.is_admin()'::regprocedure) !~ 'app_metadata' THEN
    RAISE EXCEPTION 'PRECONDITION: public.is_admin() missing or not based on app_metadata.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.user_profiles'::regclass
                  AND tgname = 'guard_user_profile_privileges' AND tgenabled <> 'D') THEN
    RAISE EXCEPTION 'PRECONDITION: trigger guard_user_profile_privileges missing on public.user_profiles.';
  END IF;
  FOREACH f IN ARRAY ARRAY['public.get_unread_notifications_count(uuid)',
      'public.mark_notifications_as_read(uuid)',
      'public.mark_notification_as_read(uuid, uuid)',
      'public.admin_send_notification(uuid, text, text, text, jsonb)',
      'public.review_partner_application(uuid, text, text, text, numeric, numeric, numeric)',
      'public.increment_referral_usage(text)',
      'public.increment_referral_usage(text, text)',
      'public.cleanup_login_attempts()',
      'public.get_total_trades_count()',
      'public.get_today_trades_count()',
      'public.get_total_users_count()',
      'public.get_today_users_count()',
      'public.create_default_dashboard()',
      'public.submit_partner_application(text, text, boolean, text)',
      'public.get_my_partner_application()'] LOOP
    IF to_regprocedure(f) IS NULL THEN
      RAISE EXCEPTION 'PRECONDITION: function % not found.', f;
    END IF;
  END LOOP;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'bug_reports' AND policyname = 'Admins can manage all bug reports') THEN
    RAISE EXCEPTION 'PRECONDITION: policy "Admins can manage all bug reports" on public.bug_reports not found.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'bug_reports' AND policyname = 'Users can view their own bug reports') THEN
    RAISE EXCEPTION 'PRECONDITION: policy "Users can view their own bug reports" on public.bug_reports not found.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'support_bans' AND policyname = 'Admins can manage support bans') THEN
    RAISE EXCEPTION 'PRECONDITION: policy "Admins can manage support bans" on public.support_bans not found.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'support_bans' AND policyname = 'Users can check their ban status') THEN
    RAISE EXCEPTION 'PRECONDITION: policy "Users can check their ban status" on public.support_bans not found.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'notifications' AND policyname = 'Admins can manage all notifications') THEN
    RAISE EXCEPTION 'PRECONDITION: policy "Admins can manage all notifications" on public.notifications not found.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'partner_applications' AND policyname = 'Admins can view and update partner applications') THEN
    RAISE EXCEPTION 'PRECONDITION: policy "Admins can view and update partner applications" on public.partner_applications not found.';
  END IF;
END $$;

-- ---------- 1. RLS: admin = public.is_admin() only ----------
DROP POLICY "Admins can manage all bug reports" ON public.bug_reports;
CREATE POLICY "Admins can manage all bug reports" ON public.bug_reports
  AS PERMISSIVE FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY "Users can view their own bug reports" ON public.bug_reports;
CREATE POLICY "Users can view their own bug reports" ON public.bug_reports
  AS PERMISSIVE FOR SELECT TO anon, authenticated
  USING (((auth.uid() IS NOT NULL) AND (auth.uid() = user_id))
         OR (((auth.jwt() ->> 'email') IS NOT NULL) AND ((auth.jwt() ->> 'email') = user_email))
         OR public.is_admin());

DROP POLICY "Admins can manage support bans" ON public.support_bans;
CREATE POLICY "Admins can manage support bans" ON public.support_bans
  AS PERMISSIVE FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY "Users can check their ban status" ON public.support_bans;
CREATE POLICY "Users can check their ban status" ON public.support_bans
  AS PERMISSIVE FOR SELECT TO anon, authenticated
  USING (((auth.uid() IS NOT NULL) AND (auth.uid() = user_id))
         OR (((auth.jwt() ->> 'email') IS NOT NULL) AND ((auth.jwt() ->> 'email') = user_email))
         OR public.is_admin());

DROP POLICY "Admins can manage all notifications" ON public.notifications;
CREATE POLICY "Admins can manage all notifications" ON public.notifications
  AS PERMISSIVE FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY "Admins can view and update partner applications" ON public.partner_applications;
CREATE POLICY "Admins can view and update partner applications" ON public.partner_applications
  AS PERMISSIVE FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---------- 2. notification RPCs: only the caller's own rows ----------
CREATE OR REPLACE FUNCTION public.get_unread_notifications_count(p_user_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
    v_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO v_count
    FROM public.notifications
    WHERE user_id = p_user_id AND user_id = auth.uid() AND is_read = false;

    RETURN v_count;
END;
$function$;

CREATE OR REPLACE FUNCTION public.mark_notification_as_read(p_user_id uuid, p_notification_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
BEGIN
    UPDATE public.notifications SET is_read = true
    WHERE id = p_notification_id AND user_id = p_user_id AND user_id = auth.uid();
END;
$function$;

CREATE OR REPLACE FUNCTION public.mark_notifications_as_read(p_user_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
BEGIN
    UPDATE public.notifications SET is_read = true
    WHERE user_id = p_user_id AND user_id = auth.uid() AND is_read = false;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.get_unread_notifications_count(uuid), public.mark_notification_as_read(uuid, uuid), public.mark_notifications_as_read(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_unread_notifications_count(uuid), public.mark_notification_as_read(uuid, uuid), public.mark_notifications_as_read(uuid) TO authenticated, service_role;

-- ---------- 3. admin_send_notification ----------
CREATE OR REPLACE FUNCTION public.admin_send_notification(p_user_id uuid, p_type text, p_title_key text, p_message_key text, p_meta_data jsonb DEFAULT '{}'::jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Sadece yöneticiler bildirim gönderebilir.';
    END IF;

    INSERT INTO public.notifications (user_id, type, title_key, message_key, meta_data)
    VALUES (p_user_id, p_type, p_title_key, p_message_key, p_meta_data);
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.admin_send_notification(uuid, text, text, text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_send_notification(uuid, text, text, text, jsonb) TO authenticated, service_role;

-- ---------- 4. review_partner_application: admin gate = public.is_admin() ----------
CREATE OR REPLACE FUNCTION public.review_partner_application(p_app_id uuid, p_status text, p_admin_note text DEFAULT NULL::text, p_code text DEFAULT NULL::text, p_discount numeric DEFAULT 10, p_commission numeric DEFAULT 4, p_commission_yearly numeric DEFAULT 0)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_admin_uid UUID := auth.uid();
    v_is_admin BOOLEAN := false;
    v_app RECORD;
    v_code_clean TEXT;
    v_owner UUID;
    v_ref_name TEXT;
    v_note TEXT := NULLIF(trim(COALESCE(p_admin_note, '')), '');
    v_notif_sent BOOLEAN := false;
BEGIN
    IF v_admin_uid IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Yetkisiz erişim: Oturum bulunamadı.');
    END IF;

    -- admin = app_metadata.role only (public.is_admin()); user_profiles.role is display data
    v_is_admin := public.is_admin();
    IF NOT COALESCE(v_is_admin, false) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Yetkisiz erişim. Sadece yöneticiler başvuruları inceleyebilir.');
    END IF;

    IF p_status NOT IN ('approved', 'rejected') THEN
        RETURN jsonb_build_object('success', false, 'error', 'Geçersiz durum. Sadece "approved" veya "rejected" olabilir.');
    END IF;

    SELECT * INTO v_app FROM public.partner_applications WHERE id = p_app_id FOR UPDATE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Başvuru bulunamadı.');
    END IF;

    IF p_status = 'approved' THEN
        v_code_clean := upper(trim(COALESCE(p_code, '')));
        IF v_code_clean = '' THEN
            RETURN jsonb_build_object('success', false, 'error', 'Onaylama işlemi için bir referans kodu belirlemelisiniz.');
        END IF;

        -- '@handle' from '@handle', 'handle' or 'https://www.instagram.com/handle/?x'
        v_ref_name := regexp_replace(trim(COALESCE(v_app.instagram, '')), '^(https?://)?(www\.)?instagram\.com/', '', 'i');
        v_ref_name := split_part(split_part(v_ref_name, '/', 1), '?', 1);
        v_ref_name := NULLIF(ltrim(v_ref_name, '@'), '');
        IF v_ref_name IS NOT NULL THEN
            v_ref_name := '@' || v_ref_name;
        END IF;

        SELECT influencer_user_id INTO v_owner
        FROM public.referral_codes WHERE upper(code) = v_code_clean
        FOR UPDATE;

        IF FOUND THEN
            IF v_owner IS NOT NULL AND v_owner <> v_app.user_id THEN
                RETURN jsonb_build_object('success', false, 'error', 'Bu referans kodu başka bir partnere ait. Farklı bir kod belirleyin.');
            END IF;

            UPDATE public.referral_codes
            SET discount_percent = COALESCE(p_discount, 10),
                commission_rate = COALESCE(p_commission, 4),
                commission_rate_yearly = COALESCE(p_commission_yearly, 0),
                influencer_user_id = v_app.user_id,
                referrer_name = COALESCE(NULLIF(trim(referrer_name), ''), v_ref_name),
                is_active = true,
                updated_at = now()
            WHERE upper(code) = v_code_clean;
        ELSE
            INSERT INTO public.referral_codes (
                code, discount_percent, commission_rate, commission_rate_yearly,
                influencer_user_id, referrer_name, is_active
            ) VALUES (
                v_code_clean, COALESCE(p_discount, 10), COALESCE(p_commission, 4), COALESCE(p_commission_yearly, 0),
                v_app.user_id, v_ref_name, true
            );
        END IF;
    END IF;

    UPDATE public.partner_applications
    SET status = p_status,
        admin_note = COALESCE(v_note, ''),
        updated_at = timezone('utc'::text, now())
    WHERE id = p_app_id;

    -- Kullanıcıya sistem bildirimi (bildirim başarısız olsa da inceleme geçerli kalır)
    IF v_app.user_id IS NOT NULL THEN
        BEGIN
            IF p_status = 'approved' THEN
                INSERT INTO public.notifications (user_id, type, title_key, message_key, meta_data, is_read)
                VALUES (v_app.user_id, 'success', 'noti.partner_approved_title', 'noti.partner_approved_desc',
                        jsonb_build_object('code', v_code_clean), false);
            ELSE
                INSERT INTO public.notifications (user_id, type, title_key, message_key, meta_data, is_read)
                VALUES (v_app.user_id, 'warning', 'noti.partner_rejected_title',
                        CASE WHEN v_note IS NOT NULL THEN 'noti.partner_rejected_desc_reason' ELSE 'noti.partner_rejected_desc' END,
                        jsonb_build_object('reason', COALESCE(v_note, '')), false);
            END IF;
            v_notif_sent := true;
        EXCEPTION WHEN OTHERS THEN
            v_notif_sent := false;
        END;
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'status', p_status,
        'code', v_code_clean,
        'notification_sent', v_notif_sent,
        'message', CASE WHEN p_status = 'approved'
                        THEN 'Partner başvurusu onaylandı ve referans kodu oluşturuldu.'
                        ELSE 'Partner başvurusu reddedildi.' END
    );
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.review_partner_application(uuid, text, text, text, numeric, numeric, numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_partner_application(uuid, text, text, text, numeric, numeric, numeric) TO authenticated, service_role;

-- ---------- 5. dead functions: broken legacy review, uncallable duplicate overload ----------
DROP FUNCTION public.admin_review_partner_application(uuid, text, text, text, numeric, numeric);
DROP FUNCTION public.increment_referral_usage(text);

-- ---------- 6. server-only functions ----------
REVOKE EXECUTE ON FUNCTION public.increment_referral_usage(text, text), public.cleanup_login_attempts() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_referral_usage(text, text), public.cleanup_login_attempts() TO service_role;

-- ---------- 7. pin search_path of the remaining SECURITY DEFINER functions ----------
ALTER FUNCTION public.get_total_trades_count() SET search_path = public;
ALTER FUNCTION public.get_today_trades_count() SET search_path = public;
ALTER FUNCTION public.get_total_users_count() SET search_path = public;
ALTER FUNCTION public.get_today_users_count() SET search_path = public;
ALTER FUNCTION public.create_default_dashboard() SET search_path = public;
ALTER FUNCTION public.submit_partner_application(text, text, boolean, text) SET search_path = public;
ALTER FUNCTION public.get_my_partner_application() SET search_path = public;

NOTIFY pgrst, 'reload schema';

COMMIT;
