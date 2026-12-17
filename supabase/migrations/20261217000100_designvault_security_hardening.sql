-- DesignVault security hardening: access grants, atomic quotas, contact throttling and FK indexes.
REVOKE ALL ON TABLE public.site_settings FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.site_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.site_settings TO authenticated;
DROP POLICY IF EXISTS "Public can read site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Public can read safe download setting" ON public.site_settings;
CREATE POLICY "Public can read safe download setting" ON public.site_settings
  FOR SELECT TO anon, authenticated USING (key = 'free_account_download_limit');

REVOKE ALL ON TABLE public.contact_messages FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.contact_messages TO authenticated;
DROP POLICY IF EXISTS "Visitors can submit contact messages" ON public.contact_messages;

REVOKE ALL ON TABLE public.download_events FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.download_events TO authenticated;
DROP POLICY IF EXISTS "Users record own downloads" ON public.download_events;
REVOKE ALL ON TABLE public.guest_download_events FROM PUBLIC, anon, authenticated;
DROP POLICY IF EXISTS "No direct client access" ON public.guest_download_events;
CREATE POLICY "No direct client access" ON public.guest_download_events FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

CREATE INDEX IF NOT EXISTS download_events_design_id_idx ON public.download_events (design_id);
CREATE INDEX IF NOT EXISTS guest_download_events_design_id_idx ON public.guest_download_events (design_id);
CREATE INDEX IF NOT EXISTS subscriptions_plan_id_idx ON public.subscriptions (plan_id);

CREATE OR REPLACE FUNCTION public.consume_guest_download_quota(p_visitor_id uuid, p_design_id uuid, p_limit integer)
RETURNS TABLE(allowed boolean, used integer, remaining integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_used integer;
BEGIN
  IF p_visitor_id IS NULL OR p_design_id IS NULL OR p_limit < 0 THEN RAISE EXCEPTION 'invalid_quota_arguments'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('guest:' || p_visitor_id::text, 0));
  SELECT count(*)::integer INTO v_used FROM public.guest_download_events WHERE visitor_id = p_visitor_id;
  IF v_used >= p_limit THEN RETURN QUERY SELECT false, v_used, GREATEST(p_limit - v_used, 0); RETURN; END IF;
  INSERT INTO public.guest_download_events(visitor_id, design_id) VALUES (p_visitor_id, p_design_id);
  v_used := v_used + 1;
  RETURN QUERY SELECT true, v_used, GREATEST(p_limit - v_used, 0);
END;
$$;

CREATE OR REPLACE FUNCTION public.consume_account_download_quota(p_user_id uuid, p_design_id uuid, p_limit integer)
RETURNS TABLE(allowed boolean, used integer, remaining integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_used integer;
DECLARE v_month_start timestamptz := date_trunc('month', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
BEGIN
  IF p_user_id IS NULL OR p_design_id IS NULL OR p_limit < 0 THEN RAISE EXCEPTION 'invalid_quota_arguments'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('account:' || p_user_id::text || ':' || v_month_start::date::text, 0));
  SELECT count(*)::integer INTO v_used FROM public.download_events
    WHERE user_id = p_user_id AND downloaded_at >= v_month_start;
  IF v_used >= p_limit THEN RETURN QUERY SELECT false, v_used, GREATEST(p_limit - v_used, 0); RETURN; END IF;
  INSERT INTO public.download_events(user_id, design_id) VALUES (p_user_id, p_design_id);
  v_used := v_used + 1;
  RETURN QUERY SELECT true, v_used, GREATEST(p_limit - v_used, 0);
END;
$$;

CREATE TABLE IF NOT EXISTS public.contact_rate_limits (
  ip_hash text PRIMARY KEY, window_started_at timestamptz NOT NULL DEFAULT now(),
  request_count integer NOT NULL DEFAULT 0 CHECK (request_count >= 0)
);
ALTER TABLE public.contact_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.contact_rate_limits FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.contact_rate_limits TO service_role;
DROP POLICY IF EXISTS "No direct client access" ON public.contact_rate_limits;
CREATE POLICY "No direct client access" ON public.contact_rate_limits FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

CREATE OR REPLACE FUNCTION public.submit_contact_message(p_ip_hash text, p_name text, p_email text, p_message text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_window timestamptz;
DECLARE v_count integer;
BEGIN
  IF length(coalesce(p_ip_hash,'')) <> 64 OR length(trim(coalesce(p_name,''))) < 2 OR length(p_name) > 80
     OR length(trim(coalesce(p_email,''))) < 5 OR length(p_email) > 254
     OR length(trim(coalesce(p_message,''))) < 10 OR length(p_message) > 4000
  THEN RAISE EXCEPTION 'invalid_contact_input'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('contact:' || p_ip_hash, 0));
  SELECT window_started_at, request_count INTO v_window, v_count
    FROM public.contact_rate_limits WHERE ip_hash = p_ip_hash;
  IF NOT FOUND OR v_window < now() - interval '1 hour' THEN
    INSERT INTO public.contact_rate_limits(ip_hash, window_started_at, request_count)
    VALUES (p_ip_hash, now(), 1)
    ON CONFLICT (ip_hash) DO UPDATE SET window_started_at = EXCLUDED.window_started_at, request_count = 1;
  ELSIF v_count >= 5 THEN RETURN false;
  ELSE
    UPDATE public.contact_rate_limits SET request_count = request_count + 1 WHERE ip_hash = p_ip_hash;
  END IF;
  INSERT INTO public.contact_messages(name, email, message) VALUES (trim(p_name), trim(p_email), trim(p_message));
  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_guest_download_quota(uuid, uuid, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.consume_account_download_quota(uuid, uuid, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.submit_contact_message(text, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_guest_download_quota(uuid, uuid, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.consume_account_download_quota(uuid, uuid, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.submit_contact_message(text, text, text, text) TO service_role;
