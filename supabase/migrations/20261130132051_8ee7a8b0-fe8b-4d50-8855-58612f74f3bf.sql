DROP POLICY IF EXISTS "Users can create their own clients" ON public.clients;
DROP POLICY IF EXISTS "Users can manage their clients" ON public.clients;
DROP POLICY IF EXISTS "Users can view their clients" ON public.clients;
DROP POLICY IF EXISTS "Users can view their own clients" ON public.clients;

CREATE POLICY "Team can view clients" ON public.clients FOR SELECT TO authenticated
USING (public.is_admin() OR (public.is_team() AND auth.uid() = user_id));
CREATE POLICY "Team can create clients" ON public.clients FOR INSERT TO authenticated
WITH CHECK (public.is_admin() OR (public.is_team() AND auth.uid() = user_id));
CREATE POLICY "Team can update clients" ON public.clients FOR UPDATE TO authenticated
USING (public.is_admin() OR (public.is_team() AND auth.uid() = user_id))
WITH CHECK (public.is_admin() OR (public.is_team() AND auth.uid() = user_id));
CREATE POLICY "Team can delete clients" ON public.clients FOR DELETE TO authenticated
USING (public.is_admin() OR (public.is_team() AND auth.uid() = user_id));