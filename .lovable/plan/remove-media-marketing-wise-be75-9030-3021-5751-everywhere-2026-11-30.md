# Remove "Media Marketing WISE" (BE75 9030 3021 5751) everywhere

## Where it is used today
- **Invoice editor**: the "MEDIA MARKETING WISE" checkbox under Payment Information. When it is ticked, the account is shown on the invoice preview and the invoice PDF that clients get.
- **Monthly package invoices**: the Send dialog always adds German + Wise, and the automatic monthly run adds German + Wise ("Media Marketing Limited, Wise") to every monthly PDF it emails to clients each month.
- **Payment reminders** (automatic invoice reminders, order reminders, client reminders): these list German + Revolut only. No Wise, so nothing changes there.
- **Offer PDFs**: these print German + Revolut. No Wise.
- "MEDIA MARKETING WISE UK" is a different account. It stays.

## Changes
1. Remove the Wise checkbox from the account list on invoices. Old invoices that had it ticked will stop showing it; the other accounts ticked on them stay.
2. Remove the Wise block from the invoice preview and the invoice PDF.
3. Monthly package invoices (Send dialog and automatic monthly run) list **German + Revolut** in place of Wise.
4. Remove the old Wise block from the monthly PDF account list on the server.
5. Change the assistant's site guide and knowledge entries that mention the Wise account.
6. Change the memory note about the invoice bank headings.

## Technical details
- `src/components/invoices/constants.ts`: drop the `wise` account and option; `MONTHLY_PAYMENT_ACCOUNT_IDS = ["germany","revolut"]`. `normalizePaymentAccountIds` already filters out unknown ids, so saved `"wise"` values are dropped safely.
- `InvoicePreview.tsx`, `utils/invoicePdfGenerator.ts`: remove `wiseAccount`.
- `supabase/functions/generate-monthly-installments/index.ts`: replace the Wise entry with Revolut (same details as the reminders); redeploy.
- Leave the unused `company_settings.wise` boolean column alone (it prints nothing).
- Tests: update `monthlyInvoiceAccounts.test.ts` and `allAccountsPrinted.test.ts`, and add a check that BE75903030215751 never shows up in invoice or monthly output.
- Look for "BE759030" in `assistant_knowledge` rows and switch those rows off.
