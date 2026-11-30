import { assertEquals } from "jsr:@std/assert@1";
import { spamScanProtected } from "../_shared/outreachRules.ts";

const known = new Set(["client@firma.de"]);
Deno.test("Given a reply linked to an offer, then it is never flagged", () => {
  assertEquals(spamScanProtected({ draft_id: "d1", from_email: "x@y.com" }, known), true);
});
Deno.test("Given a reply from a known client (any case), then it is never flagged", () => {
  assertEquals(spamScanProtected({ draft_id: null, from_email: " Client@Firma.de " }, known), true);
});
Deno.test("Given an unknown unlinked sender, then the AI may check it", () => {
  assertEquals(spamScanProtected({ draft_id: null, from_email: "deals@tikkie.me" }, known), false);
});
