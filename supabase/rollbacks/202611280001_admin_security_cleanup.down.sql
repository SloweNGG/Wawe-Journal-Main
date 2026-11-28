-- ============================================================
-- Rollback of 202611280001_admin_security_cleanup.sql: restores the policies, function bodies, grants and
-- search_path settings exactly as captured from the live database on 2026-11-28 (generated from pg_policies /
-- pg_get_functiondef, not retyped). Note: this also reopens the holes the migration closed.
-- How to run: the WHOLE file at once (one transaction).
-- ============================================================

BEGIN;

SET LOCAL lock_timeout = '10s';

-- ---------- policies ----------
DROP POLICY IF EXISTS "Admins can manage all bug reports" ON public.bug_reports;
CREATE POLICY "Admins can manage all bug reports" ON public.bug_reports
  AS PERMISSIVE FOR ALL TO authenticated
  USING (((COALESCE((((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = 'admin'::text), false) = true) OR ((auth.jwt() ->> 'role'::text) = 'admin'::text)))
  WITH CHECK (((COALESCE((((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = 'admin'::text), false) = true) OR ((auth.jwt() ->> 'role'::text) = 'admin'::text)));

DROP POLICY IF EXISTS "Users can view their own bug reports" ON public.bug_reports;
CREATE POLICY "Users can view their own bug reports" ON public.bug_reports
  AS PERMISSIVE FOR SELECT TO anon, authenticated
  USING ((((auth.uid() IS NOT NULL) AND (auth.uid() = user_id)) OR (((auth.jwt() ->> 'email'::text) IS NOT NULL) AND ((auth.jwt() ->> 'email'::text) = user_email)) OR (COALESCE((((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = 'admin'::text), false) = true) OR ((auth.jwt() ->> 'role'::text) = 'admin'::text)));

DROP POLICY IF EXISTS "Admins can manage support bans" ON public.support_bans;
CREATE POLICY "Admins can manage support bans" ON public.support_bans
  AS PERMISSIVE FOR ALL TO authenticated
  USING (((COALESCE((((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = 'admin'::text), false) = true) OR ((auth.jwt() ->> 'role'::text) = 'admin'::text)))
  WITH CHECK (((COALESCE((((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = 'admin'::text), false) = true) OR ((auth.jwt() ->> 'role'::text) = 'admin'::text)));

DROP POLICY IF EXISTS "Users can check their ban status" ON public.support_bans;
CREATE POLICY "Users can check their ban status" ON public.support_bans
  AS PERMISSIVE FOR SELECT TO anon, authenticated
  USING ((((auth.uid() IS NOT NULL) AND (auth.uid() = user_id)) OR (((auth.jwt() ->> 'email'::text) IS NOT NULL) AND ((auth.jwt() ->> 'email'::text) = user_email)) OR (COALESCE((((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = 'admin'::text), false) = true) OR ((auth.jwt() ->> 'role'::text) = 'admin'::text)));

DROP POLICY IF EXISTS "Admins can manage all notifications" ON public.notifications;
CREATE POLICY "Admins can manage all notifications" ON public.notifications
  AS PERMISSIVE FOR ALL TO public
  USING ((((auth.jwt() ->> 'role'::text) = 'admin'::text) OR (((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = 'admin'::text)));

DROP POLICY IF EXISTS "Admins can view and update partner applications" ON public.partner_applications;
CREATE POLICY "Admins can view and update partner applications" ON public.partner_applications
  AS PERMISSIVE FOR ALL TO public
  USING (((is_admin() = true) OR (EXISTS ( SELECT 1
   FROM user_profiles
  WHERE ((user_profiles.id = auth.uid()) AND (user_profiles.role = 'admin'::text))))))
  WITH CHECK (((is_admin() = true) OR (EXISTS ( SELECT 1
   FROM user_profiles
  WHERE ((user_profiles.id = auth.uid()) AND (user_profiles.role = 'admin'::text))))));

-- ---------- function bodies (CREATE OR REPLACE also drops the pinned search_path) ----------
CREATE OR REPLACE FUNCTION public.get_unread_notifications_count(p_user_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
    v_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO v_count
    FROM public.notifications
    WHERE user_id = p_user_id AND is_read = false;
    
    RETURN v_count;
END;
$function$;

CREATE OR REPLACE FUNCTION public.mark_notification_as_read(p_user_id uuid, p_notification_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
    UPDATE public.notifications SET is_read = true WHERE user_id = p_user_id AND id = p_notification_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.mark_notifications_as_read(p_user_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
    UPDATE public.notifications SET is_read = true WHERE user_id = p_user_id AND is_read = false;
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_send_notification(p_user_id uuid, p_type text, p_title_key text, p_message_key text, p_meta_data jsonb DEFAULT '{}'::jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
    IF NOT (auth.jwt() ->> 'role' = 'admin' OR (auth.jwt()->'app_metadata'->>'role') = 'admin') THEN
        RAISE EXCEPTION 'Sadece yöneticiler bildirim gönderebilir.';
    END IF;

    INSERT INTO public.notifications (user_id, type, title_key, message_key, meta_data)
    VALUES (p_user_id, p_type, p_title_key, p_message_key, p_meta_data);
END;
$function$;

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

    IF public.is_admin() THEN
        v_is_admin := true;
    ELSE
        SELECT (role = 'admin') INTO v_is_admin FROM public.user_profiles WHERE id = v_admin_uid;
    END IF;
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

CREATE OR REPLACE FUNCTION public.admin_review_partner_application(p_application_id uuid, p_status text, p_admin_note text, p_code text DEFAULT NULL::text, p_discount numeric DEFAULT 10, p_commission numeric DEFAULT 4)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
    v_uid UUID;
    v_is_admin BOOLEAN;
    v_affected_rows INT;
    v_target_user_id UUID;
BEGIN
    v_uid := auth.uid();
    IF v_uid IS NULL THEN
        RAISE EXCEPTION 'Oturum açmanız gerekiyor.';
    END IF;

    -- Admin yetki kontrolü
    SELECT (role = 'admin') INTO v_is_admin FROM public.users WHERE id = v_uid;
    IF v_is_admin IS NOT TRUE THEN
        SELECT (role = 'admin') INTO v_is_admin FROM public.user_profiles WHERE id = v_uid;
    END IF;
    
    IF v_is_admin IS NOT TRUE AND current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role' != 'admin' THEN
        RAISE EXCEPTION 'Bu işlem için admin yetkisi gerekiyor.';
    END IF;

    -- Başvuruyu yapan kullanıcının ID'sini al
    SELECT user_id INTO v_target_user_id FROM public.partner_applications WHERE id = p_application_id;

    -- Güvenli bir şekilde başvuruyu güncelle
    UPDATE public.partner_applications
    SET 
        status = p_status,
        admin_note = p_admin_note,
        updated_at = timezone('utc'::text, now())
    WHERE id = p_application_id;

    GET DIAGNOSTICS v_affected_rows = ROW_COUNT;

    IF v_affected_rows = 0 THEN
        RAISE EXCEPTION 'Başvuru bulunamadı veya güncellenemedi.';
    END IF;

    -- Eğer 'Onayla' dendiyse indirim kodunu otomatik yarat
    IF p_status = 'approved' AND p_code IS NOT NULL AND trim(p_code) != '' THEN
        INSERT INTO public.referral_codes (code, influencer_user_id, discount_percent, commission_rate, is_active)
        VALUES (upper(trim(p_code)), v_target_user_id, p_discount, p_commission, true)
        ON CONFLICT (code) DO NOTHING;
    END IF;

    RETURN jsonb_build_object('success', true);
END;
$function$;

CREATE OR REPLACE FUNCTION public.increment_referral_usage(p_code text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.increment_referral_usage(p_code, 'monthly');
END;
$function$;
REVOKE ALL ON FUNCTION public.increment_referral_usage(text) FROM PUBLIC;   -- it never had a PUBLIC grant

-- ---------- grants as they were ----------
GRANT EXECUTE ON FUNCTION public.get_unread_notifications_count(uuid), public.mark_notification_as_read(uuid, uuid), public.mark_notifications_as_read(uuid), public.admin_send_notification(uuid, text, text, text, jsonb), public.review_partner_application(uuid, text, text, text, numeric, numeric, numeric), public.admin_review_partner_application(uuid, text, text, text, numeric, numeric)
  TO PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.increment_referral_usage(text), public.increment_referral_usage(text, text), public.cleanup_login_attempts() TO anon, authenticated, service_role;

-- ---------- search_path as it was (not pinned) ----------
ALTER FUNCTION public.get_total_trades_count() RESET search_path;
ALTER FUNCTION public.get_today_trades_count() RESET search_path;
ALTER FUNCTION public.get_total_users_count() RESET search_path;
ALTER FUNCTION public.get_today_users_count() RESET search_path;
ALTER FUNCTION public.create_default_dashboard() RESET search_path;
ALTER FUNCTION public.submit_partner_application(text, text, boolean, text) RESET search_path;
ALTER FUNCTION public.get_my_partner_application() RESET search_path;

NOTIFY pgrst, 'reload schema';

COMMIT;
