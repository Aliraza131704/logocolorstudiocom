DROP POLICY IF EXISTS "admin write winners" ON public.giveaway_winners;
REVOKE INSERT, UPDATE ON public.giveaway_winners FROM authenticated, anon;

CREATE OR REPLACE FUNCTION public.draw_giveaway_winner(_month text)
RETURNS TABLE(name text, email text, wallet text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE e record;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501'; END IF;
  IF EXISTS (SELECT 1 FROM giveaway_winners w WHERE w.month = _month) THEN RAISE EXCEPTION 'already drawn' USING ERRCODE = '23505'; END IF;
  SELECT x.* INTO e FROM (
    SELECT DISTINCT ON (lower(g.email)) g.* FROM (
      SELECT DISTINCT ON (lower(ge.wallet)) ge.* FROM giveaway_entries ge WHERE ge.month = _month ORDER BY lower(ge.wallet), ge.created_at
    ) g ORDER BY lower(g.email), g.created_at
  ) x ORDER BY random() LIMIT 1;
  IF e IS NULL THEN RAISE EXCEPTION 'no entries' USING ERRCODE = 'P0002'; END IF;
  INSERT INTO giveaway_winners(month, name, email, wallet) VALUES (
    _month, e.name,
    left(split_part(e.email,'@',1),2) || '***@' || split_part(e.email,'@',2),
    left(e.wallet,6) || '…' || right(e.wallet,4));
  RETURN QUERY SELECT e.name::text, e.email::text, e.wallet::text;
END $$;
REVOKE ALL ON FUNCTION public.draw_giveaway_winner(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.draw_giveaway_winner(text) TO authenticated;