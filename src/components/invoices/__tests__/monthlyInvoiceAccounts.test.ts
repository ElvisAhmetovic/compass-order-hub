import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(
  resolve(__dirname, "../../../../supabase/functions/generate-monthly-installments/index.ts"),
  "utf-8",
);
const rules = readFileSync(
  resolve(__dirname, "../../../../supabase/functions/generate-monthly-installments/monthlyRules.ts"),
  "utf-8",
);
const bankBlock = rules.slice(rules.indexOf("BANK_ACCOUNTS"), rules.indexOf("];", rules.indexOf("BANK_ACCOUNTS")));

describe("automatic monthly invoices", () => {
  it("list the German bank account", () => {
    expect(bankBlock).toContain("DE91240703680071572200");
  });
  it("list the Media Marketing Payoneer account, not Revolut", () => {
    expect(bankBlock).toContain("LU574080000049188578");
    expect(bankBlock).not.toContain("GB40REVO23012083344414");
  });
  it("never list the removed Media Marketing Wise account", () => {
    expect(source).not.toContain("BE75903030215751");
  });
  it("no longer promise payment within 3 days", () => {
    expect(source).not.toMatch(/within 3 days|innerhalb von 3 Tagen/);
  });
});

import { MONTHLY_PAYMENT_ACCOUNT_IDS, filterAccountsByChoice } from "../constants";

describe("manually sent monthly invoices", () => {
  it("show German and Media Marketing Payoneer only", () => {
    const accounts = [{ id: "germany" }, { id: "revolut" }, { id: "payoneer" }];
    const ids = filterAccountsByChoice(accounts, [...MONTHLY_PAYMENT_ACCOUNT_IDS]).map((a) => a.id);
    expect(ids).toEqual(["germany", "payoneer"]);
  });
});
