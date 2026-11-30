# Remove the "Media Marketing Wise UK" account everywhere

## What I found
- The Wise UK account (IBAN GB83 TRWI 6084 6467 2787 39, BIC TRWIGB2LXXX, sort code 60-84-64, account 67278739) only appears in invoices: the account tick list in the invoice editor, the invoice preview, and the invoice PDF.
- It is not used in monthly invoices (automatic or manual), payment reminders, offers/offer PDFs, emails, or any server-side sending.
- Saved data: no invoice, offer, template, monthly package or company setting contains this account.

## What changes
- The "MEDIA MARKETING WISE UK" tick box disappears from the invoice editor.
- Invoice preview and PDF no longer contain the Wise UK block.
- Old invoices that had it ticked silently drop it when opened, printed or sent again; the other ticked accounts stay.
- A check that fails if the GB83… number or TRWIGB BIC ever comes back in invoices, monthly invoices, offers or reminders.
- Project memory updated: Wise UK removed by owner, never re-add.

Remaining accounts: German Bank Account, Payoneer, Webs Workers LTD Revolut.

## Technical details
- `src/components/invoices/constants.ts`: remove `wiseUk` account and option; `normalizePaymentAccountIds` already drops unknown ids.
- `InvoicePreview.tsx`, `src/utils/invoicePdfGenerator.ts`: remove `wiseUkAccount`.
- Tests: update `paymentAccountChoice.test.ts` (options list, replace Wise UK test with "old wiseUk choice dropped"); extend `removedWiseAccounts.test.ts` with GB83TRWI60846467278739 / TRWIGB2LXXX.
- Leave the unrelated `wise` boolean in company settings untouched (not printed anywhere for invoices).
