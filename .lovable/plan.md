# Add "WEBS WORKERS LTD PAYONEER" to invoices

A new tick option in the invoice editor's Payment Information section, shown on the invoice preview and the downloaded invoice PDF when ticked. It fills the spot of the removed Wise accounts.

## Account details printed
- Name: WEBS WORKERS LTD PAYONEER
- Bank: Banking Circle S.A.
- Bank address: 2, Boulevard de la Foire L-1528 LUXEMBOURG
- IBAN: LU77 4080 0000 4918 6763
- BIC: BCIRLULL
- Owner: WEBS WORKERS LTD

## Not changed
- The existing Media Marketing Payoneer (LU57…8578) stays as it is.
- Monthly invoices, payment reminders and offer PDFs stay unchanged (German Bank Account + Revolut only).

## Technical details
- `src/components/invoices/constants.ts`: new `PAYMENT_ACCOUNTS` entry `id: "websWorkersPayoneer"` with bank, address and accountHolder.
- `InvoicePreview.tsx` and `src/utils/invoicePdfGenerator.ts`: add the account to the list passed to `filterAccountsByChoice`, printing bank address and owner.
- Tests: extend `paymentAccountChoice.test.ts` (new id kept, ticking it prints LU774080000049186763) and keep `monthlyInvoiceAccounts.test.ts` asserting monthly invoices don't include it.
