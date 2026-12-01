import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { json, requireReminderCaller } from "../_shared/assistantAuth.ts";
import { issuePaidCode } from "../_shared/paidCode.ts";

// Daily job: new Paid code, emailed to the owners. Scheduler pass or service key only.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const denied = await requireReminderCaller(req);
  if (denied) return denied;
  try {
    await issuePaidCode(createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!));
    return json({ ok: true });
  } catch (e) {
    console.error("paid-code-rotate", e);
    return json({ error: "Could not create code" }, 500);
  }
});
