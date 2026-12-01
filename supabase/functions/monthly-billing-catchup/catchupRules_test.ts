import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { MAX_HOPS, RUN_TIME_BUDGET_MS, nextHop, shouldStopFanOut } from "./catchupRules.ts";

Deno.test("catch-up stops the fan-out before the edge time limit", () => {
  assert(RUN_TIME_BUDGET_MS < 150_000);
  assertEquals(shouldStopFanOut(0, 50_000, 30), false);
  assertEquals(shouldStopFanOut(0, RUN_TIME_BUDGET_MS + 1, 30), true);
});

Deno.test("catch-up never hands off when nothing is left", () => {
  assertEquals(shouldStopFanOut(0, RUN_TIME_BUDGET_MS + 1, 0), false);
});

Deno.test("catch-up continuation stops at the hop limit", () => {
  assertEquals(nextHop(0), 1);
  assertEquals(nextHop(MAX_HOPS - 1), MAX_HOPS);
  assertEquals(nextHop(MAX_HOPS), null);
});
