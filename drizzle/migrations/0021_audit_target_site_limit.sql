CREATE OR REPLACE FUNCTION public.consume_audit_target(_host text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
BEGIN
  IF _host IS NULL OR length(_host) = 0 OR length(_host) > 255 THEN RETURN false; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('audit-host:' || _host, 0));
  IF (SELECT count(*) FROM public.rate_limits WHERE ip = 'audit-host:' || _host AND created_at > now() - interval '10 minutes') >= 60 THEN
    RETURN false;
  END IF;
  INSERT INTO public.rate_limits(ip) VALUES ('audit-host:' || _host);
  DELETE FROM public.rate_limits WHERE ip = 'audit-host:' || _host AND created_at < now() - interval '1 hour';
  RETURN true;
END;
$function$;
REVOKE ALL ON FUNCTION public.consume_audit_target(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_audit_target(text) TO service_role;