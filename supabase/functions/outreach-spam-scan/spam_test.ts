import { assertEquals } from "jsr:@std/assert@1";
import { clientDomains, finalSpamVerdict, hasLeadSignal, spamScanProtected } from "../_shared/outreachRules.ts";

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
Deno.test("Given a colleague at a known client's company domain, then it is protected", () => {
  const ctx = { knownEmails: known, clientDomains: clientDomains(known) };
  assertEquals(spamScanProtected({ draft_id: null, from_email: "chef@firma.de" }, ctx), true);
});
Deno.test("Given a client on gmail, then other gmail senders are NOT protected by domain", () => {
  const ctx = { knownEmails: new Set(["a@gmail.com"]), clientDomains: clientDomains(["a@gmail.com"]) };
  assertEquals(spamScanProtected({ draft_id: null, from_email: "promo@gmail.com" }, ctx), false);
});
Deno.test("Given a sender we emailed before, then it is protected", () => {
  assertEquals(spamScanProtected({ draft_id: null, from_email: "lead@x.nl" }, { knownEmails: known, contactedEmails: new Set(["lead@x.nl"]) }), true);
});
Deno.test("Given an 'AW:' or 'Re:' subject, then it is protected", () => {
  assertEquals(spamScanProtected({ draft_id: null, from_email: "a@b.de", subject: "AW: Ihr Angebot" }, known), true);
  assertEquals(spamScanProtected({ draft_id: null, from_email: "a@b.de", subject: "Re[2]: offer" }, known), true);
});
Deno.test("Given AI spam below 85% confidence, then it goes to manual check", () => {
  assertEquals(finalSpamVerdict("spam", 80, { leadSignal: false, bulk: false }), "review");
});
Deno.test("Given AI spam with a lead word in a personal mail, then it goes to manual check", () => {
  assertEquals(hasLeadSignal("Wir hätten Interesse an einer neuen Website"), true);
  assertEquals(finalSpamVerdict("spam", 99, { leadSignal: true, bulk: false }), "review");
});
Deno.test("Given confident spam with no lead words, then it is ticked", () => {
  assertEquals(finalSpamVerdict("spam", 92, { leadSignal: false, bulk: true }), "spam");
});
Deno.test("Given a genuine verdict, then it stays genuine", () => {
  assertEquals(finalSpamVerdict("genuine", 99, { leadSignal: false, bulk: true }), "genuine");
});
