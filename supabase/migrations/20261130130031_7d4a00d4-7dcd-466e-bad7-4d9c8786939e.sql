CREATE OR REPLACE FUNCTION public.get_auth_user_role()
 RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT role::text FROM public.user_roles WHERE user_id = auth.uid()
  ORDER BY CASE role WHEN 'admin' THEN 1 WHEN 'agent' THEN 2 WHEN 'user' THEN 3 ELSE 4 END LIMIT 1;
$$;
CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
 RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT r.role::text FROM public.user_roles r WHERE r.user_id = get_user_role.user_id
  ORDER BY CASE r.role WHEN 'admin' THEN 1 WHEN 'agent' THEN 2 WHEN 'user' THEN 3 ELSE 4 END LIMIT 1;
$$;
CREATE OR REPLACE FUNCTION public.get_user_role()
 RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ SELECT COALESCE(public.get_auth_user_role(), 'user'); $$;

-- inline profiles.role checks
DROP POLICY IF EXISTS "Allow admins to delete users" ON public.app_users;
CREATE POLICY "Allow admins to delete users" ON public.app_users FOR DELETE TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS "Allow admins to insert users" ON public.app_users;
CREATE POLICY "Allow admins to insert users" ON public.app_users FOR INSERT TO authenticated WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "Allow admins to update users" ON public.app_users;
CREATE POLICY "Allow admins to update users" ON public.app_users FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can manage inventory items" ON public.inventory_items;
CREATE POLICY "Admins can manage inventory items" ON public.inventory_items FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Allow message deletion" ON public.messages;
CREATE POLICY "Allow message deletion" ON public.messages FOR DELETE TO authenticated USING (public.is_admin() OR sender_id = auth.uid());

DROP POLICY IF EXISTS "Admins can view all inquiries" ON public.support_inquiries;
CREATE POLICY "Admins can view all inquiries" ON public.support_inquiries FOR SELECT TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS "Admins can create replies to any inquiry" ON public.support_replies;
CREATE POLICY "Admins can create replies to any inquiry" ON public.support_replies FOR INSERT TO authenticated WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "Admins can view all replies" ON public.support_replies;
CREATE POLICY "Admins can view all replies" ON public.support_replies FOR SELECT TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can manage team challenges" ON public.team_challenges;
CREATE POLICY "Admins can manage team challenges" ON public.team_challenges FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins and agents can manage tech support tickets" ON public.tech_support_tickets;
CREATE POLICY "Admins and agents can manage tech support tickets" ON public.tech_support_tickets FOR ALL TO authenticated USING (public.is_team()) WITH CHECK (public.is_team());

DROP POLICY IF EXISTS "Users can delete their own attachments" ON public.ticket_attachments;
CREATE POLICY "Users can delete their own attachments" ON public.ticket_attachments FOR DELETE TO authenticated USING (auth.uid() = user_id OR public.is_team());
DROP POLICY IF EXISTS "Users can view attachments for their tickets" ON public.ticket_attachments;
CREATE POLICY "Users can view attachments for their tickets" ON public.ticket_attachments FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.tech_support_tickets t WHERE t.id = ticket_attachments.ticket_id AND t.created_by = auth.uid()) OR public.is_team());

DROP POLICY IF EXISTS "Admins can select user_audit_logs" ON public.user_audit_logs;
CREATE POLICY "Admins can select user_audit_logs" ON public.user_audit_logs FOR SELECT TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update all permissions" ON public.user_permissions;
CREATE POLICY "Admins can update all permissions" ON public.user_permissions FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "Admins can view all permissions" ON public.user_permissions;
CREATE POLICY "Admins can view all permissions" ON public.user_permissions FOR SELECT TO authenticated USING (public.is_admin());

-- team-files storage
DROP POLICY IF EXISTS "Staff can upload team files" ON storage.objects;
CREATE POLICY "Staff can upload team files" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'team-files' AND public.is_team());
DROP POLICY IF EXISTS "Staff can view team files" ON storage.objects;
CREATE POLICY "Staff can view team files" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'team-files' AND public.is_team());
DROP POLICY IF EXISTS "Users can delete their files" ON storage.objects;
CREATE POLICY "Users can delete their files" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'team-files' AND public.is_team() AND (auth.uid())::text = (storage.foldername(name))[1]);
DROP POLICY IF EXISTS "Users can update their files" ON storage.objects;
CREATE POLICY "Users can update their files" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'team-files' AND public.is_team() AND (auth.uid())::text = (storage.foldername(name))[1]) WITH CHECK (bucket_id = 'team-files' AND public.is_team() AND (auth.uid())::text = (storage.foldername(name))[1]);

-- missing WITH CHECK
ALTER POLICY "Admins and agents can update monthly contracts" ON public.monthly_contracts WITH CHECK (auth.uid() IS NOT NULL AND public.is_team());
ALTER POLICY "Admins and agents can update monthly installments" ON public.monthly_installments WITH CHECK (auth.uid() IS NOT NULL AND public.is_team());