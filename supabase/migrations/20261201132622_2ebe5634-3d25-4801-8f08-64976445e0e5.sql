CREATE OR REPLACE FUNCTION public.is_paid_owner()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT lower(coalesce(auth.jwt()->>'email','')) = ANY (ARRAY['kontakt.abmedia@gmail.com','thomas.thomasklein@gmail.com','luciferbebistar@gmail.com']);
$$;

CREATE TABLE public.paid_unlock_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code_hash text NOT NULL,
  valid_from timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.paid_unlocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.paid_code_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  success boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.paid_change_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  user_email text,
  entity text NOT NULL,
  record_id uuid,
  via text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX paid_unlock_codes_valid_idx ON public.paid_unlock_codes (valid_until);
CREATE INDEX paid_unlocks_user_idx ON public.paid_unlocks (user_id, expires_at);
CREATE INDEX paid_code_attempts_user_idx ON public.paid_code_attempts (user_id, created_at);
CREATE INDEX paid_change_log_created_idx ON public.paid_change_log (created_at);

GRANT ALL ON public.paid_unlock_codes, public.paid_unlocks, public.paid_code_attempts, public.paid_change_log TO service_role;
GRANT SELECT ON public.paid_change_log TO authenticated;
ALTER TABLE public.paid_unlock_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paid_unlocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paid_code_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paid_change_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view paid change log" ON public.paid_change_log FOR SELECT TO authenticated USING ((SELECT public.is_admin()));

CREATE OR REPLACE FUNCTION public.can_set_paid()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(auth.jwt()->>'role','') <> 'authenticated'
      OR public.is_paid_owner()
      OR EXISTS (SELECT 1 FROM public.paid_unlocks WHERE user_id = auth.uid() AND expires_at > now());
$$;
GRANT EXECUTE ON FUNCTION public.can_set_paid() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.enforce_paid_lock()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_sets_paid boolean := false;
  v_via text;
BEGIN
  IF TG_TABLE_NAME = 'orders' THEN
    v_sets_paid := (coalesce(NEW.status_invoice_paid,false) AND (TG_OP = 'INSERT' OR NOT coalesce(OLD.status_invoice_paid,false)))
                OR (NEW.status = 'Invoice Paid' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'Invoice Paid'));
  ELSIF TG_TABLE_NAME = 'invoices' THEN
    v_sets_paid := NEW.status = 'paid' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'paid');
  ELSIF TG_TABLE_NAME = 'payments' THEN
    v_sets_paid := true;
  END IF;
  IF NOT v_sets_paid THEN RETURN NEW; END IF;

  IF coalesce(auth.jwt()->>'role','') <> 'authenticated' THEN v_via := 'system';
  ELSIF public.is_paid_owner() THEN v_via := 'owner';
  ELSIF EXISTS (SELECT 1 FROM public.paid_unlocks WHERE user_id = auth.uid() AND expires_at > now()) THEN v_via := 'code';
  ELSE
    RAISE EXCEPTION 'PAID_LOCKED: Marking as paid needs today''s unlock code.' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.paid_change_log (user_id, user_email, entity, record_id, via)
  VALUES (auth.uid(), auth.jwt()->>'email', TG_TABLE_NAME, NEW.id, v_via);
  RETURN NEW;
END;
$$;

CREATE TRIGGER orders_paid_lock BEFORE INSERT OR UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.enforce_paid_lock();
CREATE TRIGGER invoices_paid_lock BEFORE INSERT OR UPDATE ON public.invoices FOR EACH ROW EXECUTE FUNCTION public.enforce_paid_lock();
CREATE TRIGGER payments_paid_lock BEFORE INSERT ON public.payments FOR EACH ROW EXECUTE FUNCTION public.enforce_paid_lock();