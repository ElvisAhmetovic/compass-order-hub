import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isCompanyWeekend } from "../_shared/businessDays.ts";
import { nextHop, shouldStopFanOut } from "./catchupRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const url = new URL(req.url);
    const force = url.searchParams.get("force") === "true";
    const hop = Number(url.searchParams.get("hop") || "0");
    const startedAtMs = Date.now();
    const json = (b: unknown) => new Response(JSON.stringify(b), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

    // A continuation carries the exact contracts the previous run never fired,
    // so nothing is scanned or sent twice.
    let body: any = null;
    try { body = await req.json(); } catch { /* cron posts a bare body */ }
    const queued: string[] = Array.isArray(body?.contract_ids)
      ? body.contract_ids.filter((id: unknown) => typeof id === "string")
      : [];

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    // Each invocation paces its own Resend sends internally; we additionally
    // stagger the kick-offs by 3 s so even a large catch-up never bursts past
    // Resend's 2 req/sec account ceiling end-to-end.
    const STAGGER_MS = 3000;

    const fireContract = (contractId: string) => {
      fetch(
        `${supabaseUrl}/functions/v1/generate-monthly-installments?contract_id=${contractId}&trigger=catchup`,
        { method: "POST", headers: { Authorization: `Bearer ${serviceRoleKey}` } },
      ).catch((e) => console.error(`Fire-and-forget trigger failed for ${contractId}:`, e));
    };

    // Fire one short-lived invocation per contract, stop well before the edge
    // time limit and hand the untouched remainder to a fresh run.
    const fanOut = async (contractIds: string[], currentHop: number) => {
      const results: any[] = [];
      let handedOff = false;
      for (let i = 0; i < contractIds.length; i++) {
        if (shouldStopFanOut(startedAtMs, Date.now(), contractIds.length - i)) {
          handedOff = true;
          break;
        }
        const contractId = contractIds[i];
        try {
          fireContract(contractId);
          results.push({ contractId, queued: true });
        } catch (e) {
          results.push({ contractId, error: String(e) });
        }
        if (i < contractIds.length - 1) await sleep(STAGGER_MS);
      }

      let continued = false;
      if (handedOff) {
        const next = nextHop(currentHop);
        if (next) {
          const remaining = contractIds.slice(results.length);
          fetch(`${supabaseUrl}/functions/v1/monthly-billing-catchup?force=true&hop=${next}`, {
            method: "POST",
            headers: { Authorization: `Bearer ${serviceRoleKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({ contract_ids: remaining }),
          }).catch((e) => console.error("Hand-off to next catch-up run failed:", e));
          await sleep(1500);
          continued = true;
          console.log(`Catch-up time limit reached - handing ${remaining.length} contracts to run #${next}`);
        } else {
          console.error("Catch-up continuation limit reached; the next daily run finishes the rest");
        }
      }
      return { results, handedOff, continued };
    };

    // Continuation mode: fan out exactly the contracts handed over, no rescan.
    if (queued.length > 0) {
      console.log(`Catch-up continuation #${hop}: ${queued.length} contracts`);
      const { results, handedOff, continued } = await fanOut(queued, hop);
      return json({
        success: true,
        mode: "continuation",
        retriggered: results.length,
        handed_off: handedOff,
        continued_to_next_run: continued,
        results,
      });
    }

    if (!force && isCompanyWeekend()) {
      console.log("Weekend (Europe/Sarajevo) - monthly catch-up waits until Monday");
      return json({ skipped: "weekend" });
    }

    // Single-flight: only one automatic catch-up per company day.
    if (!force) {
      const runDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Sarajevo" }).format(new Date());
      const { error: lockErr } = await supabase.from("monthly_billing_daily_locks").insert({ run_date: runDate });
      if (lockErr) {
        console.log(`Catch-up already ran for ${runDate} - skipping duplicate start (${lockErr.code})`);
        return json({ skipped: "already_ran_today" });
      }
    }

    const today = new Date().toISOString().split("T")[0];

    // Find missed installments: either no email sent yet, OR email sent but invoice never linked (orphans)
    const { data: missed, error } = await supabase
      .from("monthly_installments")
      .select("id, contract_id, client_name, month_label, email_sent, invoice_id")
      .lte("due_date", today)
      .eq("payment_status", "unpaid")
      .or("email_sent.eq.false,invoice_id.is.null");

    if (error) throw error;

    // Also find active contracts that have NO installment for the current month yet.
    // One query for all of them: asking per contract burned so much of the run's
    // time that the fan-out below was cut off before it reached everyone.
    const now = new Date();
    const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
    const { data: activeContracts, error: contractsErr } = await supabase
      .from("monthly_contracts")
      .select("id")
      .eq("status", "active");
    if (contractsErr) throw contractsErr;

    const { data: existingThisMonth, error: existingErr } = await supabase
      .from("monthly_installments")
      .select("contract_id")
      .gte("due_date", monthStart);
    if (existingErr) throw existingErr;
    const hasThisMonth = new Set((existingThisMonth || []).map((r: any) => r.contract_id));

    const contractsToRetrigger = new Set<string>();
    const orphanInstallmentIds: string[] = [];
    for (const m of missed || []) {
      if (m.contract_id) contractsToRetrigger.add(m.contract_id);
      // Orphan: email_sent=true but invoice_id=null — reset so the generator picks it up
      if (m.email_sent === true && !m.invoice_id) orphanInstallmentIds.push(m.id);
    }
    for (const c of activeContracts || []) {
      if (!hasThisMonth.has(c.id)) contractsToRetrigger.add(c.id);
    }

    // Reset orphan rows so the generator will recreate the invoice and resend the email
    if (orphanInstallmentIds.length > 0) {
      await supabase
        .from("monthly_installments")
        .update({ email_sent: false, email_sent_at: null })
        .in("id", orphanInstallmentIds);
      console.log(`Reset ${orphanInstallmentIds.length} orphan installments (email_sent=true, invoice_id=null)`);
    }

    console.log(`Catch-up: re-triggering ${contractsToRetrigger.size} contracts`);

    const { results, handedOff, continued } = await fanOut([...contractsToRetrigger], hop);

    return new Response(
      JSON.stringify({
        success: true,
        retriggered: results.length,
        orphans_reset: orphanInstallmentIds.length,
        handed_off: handedOff,
        continued_to_next_run: continued,
        results,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error: any) {
    console.error("Catch-up error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
