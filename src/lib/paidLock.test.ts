import { describe, it, expect, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { isPaidOwner, isPaidLockError, promptPaidCode, paidCodeStore } from "./paidLock";

describe("paid lock", () => {
  it("only Thomas Klein's two emails and Max Pfenning skip the code", () => {
    expect(isPaidOwner("kontakt.abmedia@gmail.com")).toBe(true);
    expect(isPaidOwner("thomas.thomasklein@gmail.com")).toBe(true);
    expect(isPaidOwner("LuciferBebistar@gmail.com")).toBe(true);
    expect(isPaidOwner("jungabmedia@gmail.com")).toBe(false);
    expect(isPaidOwner("business@team-abmedia.com")).toBe(false);
    expect(isPaidOwner(undefined)).toBe(false);
  });
  it("recognises the database refusal", () => {
    expect(isPaidLockError({ message: "PAID_LOCKED: Marking as paid needs today's unlock code." })).toBe(true);
    expect(isPaidLockError(new Error("other"))).toBe(false);
  });
  it("wrong code keeps the box open, right code unlocks", async () => {
    const p = promptPaidCode(async (c) => (c === "4821" ? null : "Wrong code"));
    expect(await paidCodeStore.submit("0000")).toBe("Wrong code");
    expect(paidCodeStore.get()).not.toBeNull();
    expect(await paidCodeStore.submit("4821")).toBeNull();
    await expect(p).resolves.toBe(true);
  });
  it("cancel refuses", async () => {
    const p = promptPaidCode(async () => null);
    paidCodeStore.cancel();
    await expect(p).resolves.toBe(false);
  });
});
