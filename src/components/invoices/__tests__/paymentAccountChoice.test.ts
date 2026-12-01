import { describe, it, expect } from "vitest";
import { PAYMENT_ACCOUNTS, filterAccountsByChoice } from "../constants";

const ids = (choice?: unknown) => filterAccountsByChoice(PAYMENT_ACCOUNTS, choice).map((a) => a.id);

describe("payment account selection", () => {
  it("default is German + Revolut", () => expect(ids(undefined)).toEqual(["germany", "revolut"]));
  it("old saved Wise choice is dropped (account removed)", () => expect(ids(["wise"])).toEqual(["germany", "revolut"]));
  it("Wise is dropped but other ticked accounts stay", () => expect(ids(["wise", "germany", "payoneer"])).toEqual(["germany", "payoneer"]));
  it("Media Marketing Wise IBAN is in no account", () => expect(PAYMENT_ACCOUNTS.some((a) => a.iban.replace(/\s/g, "") === "BE75903030215751")).toBe(false));
  it("empty selection falls back to German + Revolut", () => expect(ids([])).toEqual(["germany", "revolut"]));
  it("old 'revolut_only' value", () => expect(ids("revolut_only")).toEqual(["revolut"]));
  it("old 'all' value", () => expect(ids("all")).toEqual(["germany", "revolut"]));
});

import { PAYMENT_ACCOUNTS as ALL, PAYMENT_ACCOUNT_OPTIONS as OPTS, MONTHLY_PAYMENT_ACCOUNT_IDS, normalizePaymentAccountIds as norm, filterAccountsByChoice as pick } from "../constants";
describe("Payoneer account", () => {
  it("can be ticked and shows its IBAN", () => {
    expect(pick(ALL, ["payoneer"]).map((a) => a.iban)).toEqual(["LU574080000049188578"]);
  });
  it("is not ticked by default", () => {
    expect(norm(undefined)).not.toContain("payoneer");
  });
  it("is on monthly invoices (owner switched from Revolut, Dec 2026)", () => {
    expect([...MONTHLY_PAYMENT_ACCOUNT_IDS]).toContain("payoneer");
    expect([...MONTHLY_PAYMENT_ACCOUNT_IDS]).not.toContain("revolut");
  });
  it("uses the owner names from the list as tick-box labels", () => {
    expect(OPTS.map((o) => o.label)).toEqual(["German Bank Account (Media Marketing)", "MEDIA MARKETING PAYONEER", "WEBS WORKERS LTD REVOLUT", "WEBS WORKERS LTD PAYONEER"]);
  });
});

describe("Wise UK account", () => {
  it("is removed: an old saved wiseUk choice is dropped, other ticks stay", () => {
    expect(norm(["wiseUk", "payoneer"])).toEqual(["payoneer"]);
    expect(PAYMENT_ACCOUNTS.some((a) => a.iban.replace(/\s/g, "") === "GB83TRWI60846467278739")).toBe(false);
  });
});

describe("Webs Workers Payoneer account", () => {
  it("Given it is ticked, When accounts are picked, Then its IBAN, bank and owner print", () => {
    const [a] = pick(ALL, ["websWorkersPayoneer"]);
    expect(a.iban).toBe("LU774080000049186763");
    expect(a.bic).toBe("BCIRLULL");
    expect(a.bank).toBe("Banking Circle S.A.");
    expect(a.accountHolder).toBe("WEBS WORKERS LTD");
  });
  it("is not ticked by default and never on monthly invoices", () => {
    expect(norm(undefined)).not.toContain("websWorkersPayoneer");
    expect([...MONTHLY_PAYMENT_ACCOUNT_IDS]).not.toContain("websWorkersPayoneer");
  });
});
