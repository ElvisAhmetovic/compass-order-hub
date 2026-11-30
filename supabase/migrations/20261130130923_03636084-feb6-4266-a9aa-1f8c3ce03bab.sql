DROP POLICY IF EXISTS "Users can view orders based on permissions" ON public.orders;
CREATE POLICY "Users can view orders based on permissions" ON public.orders FOR SELECT TO authenticated USING (
  public.is_admin() OR EXISTS (
    SELECT 1 FROM public.user_permissions up
    WHERE up.id = (SELECT auth.uid()) AND (
      (orders.status = 'In Progress' AND up.active_orders_view) OR
      (orders.status = 'Complaint' AND up.complaints_view) OR
      (orders.status = 'Resolved' AND up.completed_view) OR
      (orders.status = 'Cancelled' AND up.cancelled_view) OR
      (orders.status = 'Invoice Sent' AND up.invoice_sent_view) OR
      (orders.status = 'Invoice Paid' AND up.invoice_paid_view) OR
      (orders.status = 'Deleted' AND up.deleted_view))));