CREATE OR REPLACE FUNCTION public.assert_team_or_service()
RETURNS void LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF coalesce(auth.jwt() ->> 'role', '') = 'service_role' OR public.is_team() THEN
    RETURN;
  END IF;
  RAISE EXCEPTION 'Not allowed' USING ERRCODE = '42501';
END; $$;
REVOKE EXECUTE ON FUNCTION public.assert_team_or_service() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.assert_team_or_service() TO authenticated, service_role;

DO $do$
DECLARE r record; v_def text; v_new text;
BEGIN
  FOR r IN SELECT p.oid FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
           WHERE n.nspname = 'public' AND p.proname IN ('update_invoice_with_lines','sync_invoice_status','sync_invoice_status_by_order','generate_invoice_number')
  LOOP
    v_def := pg_get_functiondef(r.oid);
    IF position('assert_team_or_service' in v_def) > 0 THEN CONTINUE; END IF;
    v_new := regexp_replace(v_def, E'\nBEGIN\n', E'\nBEGIN\n  PERFORM public.assert_team_or_service();\n');
    IF v_new = v_def THEN RAISE EXCEPTION 'Could not patch function %', r.oid::regprocedure; END IF;
    EXECUTE v_new;
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM public, anon', r.oid::regprocedure);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated, service_role', r.oid::regprocedure);
  END LOOP;
END $do$;

CREATE OR REPLACE FUNCTION public.portal_status_for_emails(p_emails text[])
 RETURNS TABLE(email text, has_account boolean, last_sign_in_at timestamp with time zone)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT lower(e) AS email, (au.id IS NOT NULL) AS has_account, u.last_sign_in_at
  FROM unnest(p_emails) AS e
  LEFT JOIN public.app_users au ON lower(au.email) = lower(e) AND au.role = 'client'
  LEFT JOIN auth.users u ON u.id = au.id
  WHERE public.is_team();
$function$;
REVOKE EXECUTE ON FUNCTION public.portal_status_for_emails(text[]) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.portal_status_for_emails(text[]) TO authenticated, service_role;