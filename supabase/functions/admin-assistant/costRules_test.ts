import { assert, assertEquals } from "jsr:@std/assert@1";
import { toolOutput, HISTORY_MESSAGES, TOOL_OUTPUT_CHARS } from "./costRules.ts";

Deno.test("small tool results pass through unchanged", () => {
  assertEquals(toolOutput({ a: 1 }), '{"a":1}');
});
Deno.test("large tool results are cut with a note", () => {
  const out = toolOutput({ rows: "x".repeat(20000) });
  assert(out.length < TOOL_OUTPUT_CHARS + 120);
  assert(out.includes("[cut:"));
});
Deno.test("history is shorter than before", () => {
  assert(HISTORY_MESSAGES < 30);
});
