# Fix monthly invoices: wrong bank account + run that stopped early

## What I found (checked today)

1. Wrong bank account. The automatic monthly invoice has its own fixed list of two accounts: German Bank and "Webs Workers LTD" (Revolut). Media Marketing Payoneer is not on it. The invoices made inside the app already know the Payoneer account, but the monthly sender never got it.
2. Only 22 sent. There are 68 active monthly packages. Today's run started at 09:00 your time and handled 22 of them (all sent fine, no errors). Then it stopped at about 09:02:30 and never finished: it is still marked "running". The sender waits between each email (because of the email provider's limit of 2 per second) and does everything in one go, so it hits the server's time limit after about 2.5 minutes and gets cut off. The other packages did not get their invoice today.

## Plan

1. Bank account: in the monthly invoice, replace "Webs Workers LTD" with "Media Marketing Limited" Payoneer (LU57 4080 0000 4918 8578, BIC BCIRLULL), same as the in-app invoice. German Bank stays. Check the "monthly package created" email and the reminder emails show the same accounts.
2. Run in batches: each run handles a small batch (well under the time limit), records where it stopped, and the next run continues until all due packages are done. Packages already billed this month are always skipped, so nobody gets billed twice.
3. Finish today's run: after you approve, run the sender once more for December. It skips the 22 already sent and sends the rest.
4. Already-sent 22 invoices: they show the Webs Workers account. Your choice later: leave them, or resend them with the corrected account.

## Checks

- Test: monthly PDF lists German Bank + Media Marketing Payoneer, never Webs Workers/Wise.
- Test: a batch stops before the time limit and the next one continues without duplicates.
- After step 3: count December invoices = number of due packages, each once.

## Technical details

- `supabase/functions/generate-monthly-installments/index.ts` line ~338 `BANK_ACCOUNTS`; mirror `payoneerAccount` from `src/utils/invoicePdfGenerator.ts`.
- Run `4bfdc021…` stuck in `running` with 22 rows in `monthly_cron_contract_results`; mark it finished with a note.
- Batching: time budget (~100 s) per invocation, then self-continue / next cron tick; dedupe via existing installment/invoice per month.
- Step 3 sends real emails: needs your approval for that run.
