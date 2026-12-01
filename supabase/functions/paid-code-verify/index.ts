import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { json, requireTeam } from "../_shared/assistantAuth.ts";
import { issuePaidCode } from "../_shared/paidCode.ts";
import { FAIL_WINDOW_MS, UNLOCK_MS, hashCode, isFourDigits, isLockedOut, isPaidOwner } from "../_shared/paidCodeRules.ts";

const Body = z.object({ code: z.string().refine(isFourDigits, "Enter 4 digits") });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const team = await requireTeam(req);
  if (team instanceof Response) return team;
  const { db, userId, email } = team;
  if (isPaidOwner(email)) return json({ ok: true, owner: true });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);

  const since = new Date(Date.now() - FAIL_WINDOW_MS).toISOString();
  const { count } = await db.from("paid_code_attempts").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("success", false).gte("created_at", since);
  if (isLockedOut(count ?? 0)) return json({ error: "Too many wrong tries. Try again in 15 minutes." }, 429);

  const nowIso = new Date().toISOString();
  const { data: codes } = await db.from("paid_unlock_codes").select("id,code_hash").gt("valid_until", nowIso).lte("valid_from", nowIso);
  if (!codes?.length) {
    // Daily job missed: make one now so the owners get a code.
    await issuePaidCode(db).catch((e) => console.error("issue on demand failed", e));
    await db.from("paid_code_attempts").insert({ user_id: userId, success: false });
    return json({ error: "A new code was just emailed to the owners. Ask them for it." }, 403);
  }
  let ok = false;
  for (const c of codes) if ((await hashCode(parsed.data.code, c.id)) === c.code_hash) ok = true;
  await db.from("paid_code_attempts").insert({ user_id: userId, success: ok });
  if (!ok) return json({ error: "Wrong code" }, 403);
  const { error } = await db.from("paid_unlocks").insert({ user_id: userId, expires_at: new Date(Date.now() + UNLOCK_MS).toISOString() });
  if (error) return json({ error: "Could not unlock" }, 500);
  return json({ ok: true });
});
