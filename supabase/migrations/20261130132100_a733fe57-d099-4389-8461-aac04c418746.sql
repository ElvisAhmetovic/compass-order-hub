ALTER POLICY "Team can view clients" ON public.clients
USING ((select public.is_admin()) OR ((select public.is_team()) AND (select auth.uid()) = user_id));
ALTER POLICY "Team can create clients" ON public.clients
WITH CHECK ((select public.is_admin()) OR ((select public.is_team()) AND (select auth.uid()) = user_id));
ALTER POLICY "Team can update clients" ON public.clients
USING ((select public.is_admin()) OR ((select public.is_team()) AND (select auth.uid()) = user_id))
WITH CHECK ((select public.is_admin()) OR ((select public.is_team()) AND (select auth.uid()) = user_id));
ALTER POLICY "Team can delete clients" ON public.clients
USING ((select public.is_admin()) OR ((select public.is_team()) AND (select auth.uid()) = user_id));