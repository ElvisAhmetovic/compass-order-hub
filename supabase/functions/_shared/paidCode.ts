import type { SupabaseClient } from "npm:@supabase/supabase-js@2";
import { CODE_LIFETIME_MS, PAID_CODE_RECIPIENTS, hashCode, newCode } from "./paidCodeRules.ts";

/** Creates a fresh code (old ones stop working) and emails it to the owners. */
export async function issuePaidCode(db: SupabaseClient): Promise<void> {
  const code = newCode();
  const id = crypto.randomUUID();
  const now = new Date();
  const until = new Date(now.getTime() + CODE_LIFETIME_MS);
  await db.from("paid_unlock_codes").update({ valid_until: now.toISOString() }).gt("valid_until", now.toISOString());
  const { error } = await db.from("paid_unlock_codes").insert({ id, code_hash: await hashCode(code, id), valid_from: now.toISOString(), valid_until: until.toISOString() });
  if (error) throw error;
  const fmt = (d: Date) => d.toLocaleString("de-DE", { timeZone: "Europe/Berlin", dateStyle: "short", timeStyle: "short" });
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY_ABMEDIA")}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "Media Marketing <noreply@mediaamarketing.com>",
      to: PAID_CODE_RECIPIENTS,
      subject: `Empria Paid code: ${code}`,
      html: `<p>Today's code for marking orders, invoices or payments as <b>Paid</b> in Empria:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${code}</p><p>Valid until ${fmt(until)}. Only share it with team members who need it.</p>`,
    }),
  });
  if (!res.ok) console.error("paid code email failed", res.status, await res.text());
}
