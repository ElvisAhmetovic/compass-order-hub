DROP POLICY IF EXISTS "Users can view their own ticket attachments" ON storage.objects;
CREATE POLICY "Users can view their own ticket attachments" ON storage.objects FOR SELECT TO authenticated USING (
  bucket_id = 'ticket-attachments' AND (
    (storage.foldername(name))[1] IN (SELECT t.id::text FROM public.tech_support_tickets t WHERE t.created_by = auth.uid())
    OR public.is_team()));
DROP POLICY IF EXISTS "Users can delete attachments from their tickets" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own attachments" ON storage.objects;
CREATE POLICY "Users can delete their own attachments" ON storage.objects FOR DELETE TO authenticated USING (
  bucket_id = 'ticket-attachments' AND (
    (storage.foldername(name))[1] IN (SELECT t.id::text FROM public.tech_support_tickets t WHERE t.created_by = auth.uid())
    OR public.is_team()));