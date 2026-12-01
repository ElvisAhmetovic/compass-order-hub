REVOKE EXECUTE ON FUNCTION public.is_paid_owner() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.enforce_paid_lock() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.can_set_paid() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_set_paid() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_paid_owner() TO service_role;