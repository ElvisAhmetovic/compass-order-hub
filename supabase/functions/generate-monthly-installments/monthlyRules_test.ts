import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { BANK_ACCOUNTS, RUN_TIME_BUDGET_MS, shouldHandOff } from "./monthlyRules.ts";

Deno.test("monthly invoice lists German Bank and Media Marketing Payoneer only", () => {
  assertEquals(BANK_ACCOUNTS.map((a) => a.iban), ["DE91240703680071572200", "LU574080000049188578"]);
  assertEquals(BANK_ACCOUNTS[1].label, "Media Marketing Limited");
  const all = JSON.stringify(BANK_ACCOUNTS);
  assert(!/Webs Workers|REVO|WISE|TRWI|9030/i.test(all));
});

Deno.test("batch hands off before the edge time limit, never for a single contract", () => {
  assert(RUN_TIME_BUDGET_MS < 150_000);
  assertEquals(shouldHandOff(0, 50_000, false), false);
  assertEquals(shouldHandOff(0, RUN_TIME_BUDGET_MS + 1, false), true);
  assertEquals(shouldHandOff(0, RUN_TIME_BUDGET_MS + 1, true), false);
});
