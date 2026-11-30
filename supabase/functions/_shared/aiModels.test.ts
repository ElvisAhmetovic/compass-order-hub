import { assertEquals, assertRejects } from "jsr:@std/assert@1";
import { FALLBACK_MODEL, PRIMARY_MODEL, generateWithFallback, shouldFallback } from "./aiModels.ts";

const err = (code: string, outcome: string, httpStatus?: number) => Object.assign(new Error(code), { code, outcome, httpStatus });

Deno.test("Given the main model works, then the fallback is never called", async () => {
  const used: string[] = [];
  await generateWithFallback({ input: "x" }, async (r) => { used.push(r.model!); return "ok"; });
  assertEquals(used, [PRIMARY_MODEL]);
});
Deno.test("Given the main model is unavailable (not started), then the fallback is used once", async () => {
  const used: string[] = [];
  const out = await generateWithFallback({ input: "x" }, async (r) => { used.push(r.model!); if (r.model === PRIMARY_MODEL) throw err("request_rejected", "not_started", 404); return "ok"; });
  assertEquals([used, out], [[PRIMARY_MODEL, FALLBACK_MODEL], "ok"]);
});
Deno.test("Given a timeout or unknown outcome, then no fallback and the error is raised", async () => {
  for (const e of [err("timeout", "unknown"), err("network_error", "unknown"), err("operation_failed", "failed", 500)]) {
    const used: string[] = [];
    await assertRejects(() => generateWithFallback({}, async (r) => { used.push(r.model!); throw e; }));
    assertEquals(used, [PRIMARY_MODEL]);
  }
});
Deno.test("Given a payment or bad-request error, then no fallback", () => {
  assertEquals(shouldFallback(err("payment_required", "not_started", 402)), false);
  assertEquals(shouldFallback(err("request_rejected", "not_started", 400)), false);
});
Deno.test("Given rate limit or model denial before start, then fallback is allowed", () => {
  assertEquals(shouldFallback(err("rate_limited", "not_started", 429)), true);
  assertEquals(shouldFallback(err("permission_denied", "not_started", 403)), true);
});
Deno.test("Given both models fail, then the original error is surfaced", async () => {
  const first = err("permission_denied", "not_started", 403);
  const e = await assertRejects(() => generateWithFallback({}, async (r) => { throw r.model === PRIMARY_MODEL ? first : err("rate_limited", "not_started"); }));
  assertEquals(e, first);
});
