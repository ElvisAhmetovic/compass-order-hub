import { assert, assertEquals, assertNotEquals } from "jsr:@std/assert@1";
import { hashCode, isCodeValid, isFourDigits, isLockedOut, isPaidOwner, newCode } from "../_shared/paidCodeRules.ts";

Deno.test("only Thomas Klein's two emails and Max Pfenning are owners", () => {
  assert(isPaidOwner("kontakt.abmedia@gmail.com"));
  assert(isPaidOwner("Thomas.ThomasKlein@gmail.com "));
  assert(isPaidOwner("luciferbebistar@gmail.com"));
  assertEquals(isPaidOwner("jungabmedia@gmail.com"), false);
  assertEquals(isPaidOwner("business@team-abmedia.com"), false);
  assertEquals(isPaidOwner(null), false);
});
Deno.test("code is 4 digits", () => {
  assertEquals(newCode(() => 0.0042), "0042");
  assert(isFourDigits(newCode()));
  assertEquals(isFourDigits("123"), false);
  assertEquals(isFourDigits("12a4"), false);
});
Deno.test("yesterday's code is refused, 5 wrong tries lock out", async () => {
  const now = new Date("2026-12-02T10:00:00Z");
  assertEquals(isCodeValid("2026-12-02T09:59:00Z", now), false);
  assert(isCodeValid("2026-12-02T23:00:00Z", now));
  assertEquals(isLockedOut(4), false);
  assert(isLockedOut(5));
  assertNotEquals(await hashCode("1234", "a"), await hashCode("1234", "b"));
});
