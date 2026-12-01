# Finish sending the December monthly invoices

## What happens now
The daily catch-up starts automatically at 10:00 your time (5 minutes from now). It sends the December invoice to every active package that hasn't got one yet, about 46 clients. The new version hands leftovers to a fresh run, so it doesn't stop partway. Already-billed packages are skipped, so nobody gets billed twice. All new invoices show the German account and Media Marketing Payoneer.

## Steps
1. After 10:00, check (read-only) the catch-up run log and the December rows: every active package should have a sent December invoice.
2. If some are still missing, or the run didn't start, start the monthly sender once by hand for just those packages. This sends real emails, so it only runs on your approval of this plan.
3. Report how many went out, and list any failed ones by client with the reason.

## Technical details
- Catch-up: `monthly-billing-catchup`, cron `0 9 * * *` UTC, continuation via `contract_ids` body, hop cap 10.
- Check: `monthly_cron_runs`, `monthly_cron_contract_results`, installments labelled "Dezember 2026" vs. 68 active `monthly_contracts`.
- Manual fallback: call `monthly-billing-catchup?force=true` with only the missing contract IDs.
