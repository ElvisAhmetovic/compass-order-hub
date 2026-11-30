import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { safePaymentAccount, isRemovedAccount } from "../proposal/companyInfo";

const REMOVED = ["BE75903030215751", "BE79967023897833", "GB83TRWI60846467278739", "TRWIGB2LXXX"];
const files = [
  "src/components/invoices/constants.ts",
  "src/components/invoices/InvoicePreview.tsx",
  "src/utils/invoicePdfGenerator.ts",
  "src/utils/proposal/pdfGenerator.ts",
  "src/utils/proposal/companyInfo.ts",
  "supabase/functions/generate-monthly-installments/index.ts",
  "supabase/functions/_shared/invoiceReminderEmail.ts",
  "supabase/functions/send-payment-reminder/index.ts",
  "supabase/functions/send-client-payment-reminder/index.ts",
  "supabase/functions/send-order-payment-reminders/index.ts",
];

describe("removed Wise accounts never reach clients", () => {
  for (const f of files) {
    it(`${f} contains no removed IBAN`, () => {
      const src = readFileSync(f, "utf8").replace(/\s/g, "");
      for (const iban of REMOVED) expect(src).not.toContain(iban);
    });
  }
  it("a saved Belgian IBAN is swapped for the German account on offers", () => {
    expect(isRemovedAccount("BE79 9670 2389 7833")).toBe(true);
    expect(safePaymentAccount("BE79967023897833", "TRWIBEB1")).toEqual({ iban: "DE91240703680071572200", bic: "DEUTDE2HP22" });
  });
  it("a valid IBAN is kept", () => {
    expect(safePaymentAccount("DE91240703680071572200", "DEUTDE2HP22").iban).toBe("DE91240703680071572200");
  });
});
