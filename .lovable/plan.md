# QA: no leftovers of the removed Wise accounts

## What the check found
- **Media Marketing WISE (BE75 9030 3021 5751):** none left. It is gone from the code, the invoice preview, the PDFs, monthly invoices, reminders, email templates, saved invoices, offers, packages, assistant knowledge and the follow-up template. (One invoice, INV-2026-1969, only matched because "be75" happens to appear inside its internal record code. It has no bank details.)
- **Found: a second old Belgian Wise account, BE79 9670 2389 7833 (BIC TRWIBEB1).** It is still saved in the company settings of 2 of the 3 team accounts. Offer PDFs print the IBAN from these settings, so offers made by those 2 users can still show this Belgian Wise IBAN to clients. One offer template ("…avis négatifs sur Trustpilot") also has it saved.
- No sent or open offers contain either Belgian IBAN.

## Changes
1. Replace BE79… / TRWIBEB1 with the German account (DE91 2407 0368 0071 5722 00, DEUTDE2HP22) in those 2 company-settings records and in the offer template.
2. Offer PDFs: never print a Belgian (BE…) IBAN. If a saved value is Belgian, use the German account in its place.
3. Add a test: invoice, monthly and offer output must never contain BE75903030215751 or BE79967023897833.
4. Remove the old memory note that still lists the Belgian account as a default.

## Technical details
- Data: `UPDATE company_settings SET iban='DE91240703680071572200', bic='DEUTDE2HP22', bank_code=NULL WHERE iban='BE79967023897833'`. Run the same kind of fix on `proposal_templates.template_data` (iban/bic keys) for id fab33b66…
- `src/utils/proposal/companyInfo.ts` + `pdfGenerator.ts`: add a guard `isRemovedAccount(iban)` that falls back to the German account.
- Leave the unused `company_settings.wise` flag alone (it prints nothing).
- Delete `mem://features/invoices/default-billing-settings` and `uk-bank-account-constraint` (both outdated).
