import { describe, it, expect } from "vitest";
import { decideOutsideClose, isDialogBusy } from "./dialogClose";

describe("decideOutsideClose", () => {
  it("closes a dialog with nothing typed", () => {
    expect(decideOutsideClose({ dirty: false, busy: false, allowed: true })).toBe("close");
  });
  it("asks before discarding typed changes", () => {
    expect(decideOutsideClose({ dirty: true, busy: false, allowed: true })).toBe("ask");
  });
  it("never closes while saving or sending", () => {
    expect(decideOutsideClose({ dirty: false, busy: true, allowed: true })).toBe("block");
    expect(decideOutsideClose({ dirty: true, busy: true, allowed: true })).toBe("block");
  });
  it("respects dialogs that opt out", () => {
    expect(decideOutsideClose({ dirty: false, busy: false, allowed: false })).toBe("block");
  });
});

describe("isDialogBusy", () => {
  it("detects a saving button", () => {
    const el = document.createElement("div");
    expect(isDialogBusy(el)).toBe(false);
    el.innerHTML = '<div class="animate-spin"></div>';
    expect(isDialogBusy(el)).toBe(false); // a loading list alone doesn't block closing
    el.innerHTML = '<button><svg class="animate-spin"></svg></button>';
    expect(isDialogBusy(el)).toBe(true);
  });
});
