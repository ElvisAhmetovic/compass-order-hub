import { describe, it, expect } from "vitest";
import { confirmAction, confirmStore, isDestructiveMessage } from "./confirmAction";

describe("confirmAction", () => {
  it("resolves true when confirmed", async () => {
    const p = confirmAction("Delete this idea?");
    expect(confirmStore.get()?.destructive).toBe(true);
    confirmStore.answer(true);
    await expect(p).resolves.toBe(true);
    expect(confirmStore.get()).toBeNull();
  });
  it("resolves false when cancelled", async () => {
    const p = confirmAction("Send a test?");
    expect(confirmStore.get()?.destructive).toBe(false);
    confirmStore.answer(false);
    await expect(p).resolves.toBe(false);
  });
  it("cancels an older open question when a new one arrives", async () => {
    const first = confirmAction("Delete A?");
    const second = confirmAction("Delete B?");
    await expect(first).resolves.toBe(false);
    confirmStore.answer(true);
    await expect(second).resolves.toBe(true);
  });
  it("spots destructive wording", () => {
    expect(isDestructiveMessage("permanently delete the order")).toBe(true);
    expect(isDestructiveMessage("move this order to yearly packages")).toBe(false);
  });
});
