DROP POLICY IF EXISTS "anyone send" ON public.contact_messages;
DROP POLICY IF EXISTS "anyone subscribe" ON public.subscribers;
DROP POLICY IF EXISTS "anyone enter" ON public.giveaway_entries;
REVOKE INSERT ON public.contact_messages, public.subscribers, public.giveaway_entries FROM anon;
GRANT ALL ON public.contact_messages, public.subscribers, public.giveaway_entries TO service_role;