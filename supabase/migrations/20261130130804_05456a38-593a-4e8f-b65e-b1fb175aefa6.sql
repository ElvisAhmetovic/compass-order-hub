CREATE OR REPLACE FUNCTION public.trigger_review_request_on_order_update()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'vault'
AS $function$
DECLARE
  v_url text := 'https://fjybmlugiqmiggsdrkiq.supabase.co/functions/v1/send-review-request';
  v_secret text;
BEGIN
  IF NEW.status_resolved IS TRUE
     AND NEW.status_invoice_paid IS TRUE
     AND NEW.review_request_sent_at IS NULL
     AND (
       OLD.status_resolved IS DISTINCT FROM NEW.status_resolved
       OR OLD.status_invoice_paid IS DISTINCT FROM NEW.status_invoice_paid
     )
  THEN
    BEGIN
      SELECT decrypted_secret INTO v_secret FROM vault.decrypted_secrets WHERE name = 'reminder_cron_secret' LIMIT 1;
      PERFORM net.http_post(
        url := v_url,
        body := jsonb_build_object('orderId', NEW.id::text),
        headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', coalesce(v_secret, ''))
      );
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'send-review-request enqueue failed: %', SQLERRM;
      BEGIN
        INSERT INTO public.client_email_logs(
          order_id, sent_to, sent_by_name, company_name,
          order_price, currency, custom_message, template_name
        ) VALUES (
          NEW.id, COALESCE(NEW.contact_email, 'unknown'), 'System', COALESCE(NEW.company_name, 'Unknown'),
          NEW.price, COALESCE(NEW.currency, 'EUR'), 'review_request_error: ' || SQLERRM, 'review_request_error'
        );
      EXCEPTION WHEN OTHERS THEN NULL;
      END;
    END;
  END IF;
  RETURN NEW;
END;
$function$;