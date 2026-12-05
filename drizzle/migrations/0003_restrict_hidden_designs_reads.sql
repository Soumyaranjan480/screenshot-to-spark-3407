DROP POLICY IF EXISTS "Anyone can view removed designs" ON public.hidden_designs;
CREATE POLICY "Owner can view removed designs" ON public.hidden_designs FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));
REVOKE SELECT ON public.hidden_designs FROM anon;
CREATE OR REPLACE FUNCTION public.get_hidden_design_codes()
RETURNS SETOF text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT code FROM public.hidden_designs $$;
REVOKE EXECUTE ON FUNCTION public.get_hidden_design_codes() FROM public;
GRANT EXECUTE ON FUNCTION public.get_hidden_design_codes() TO anon, authenticated, service_role;