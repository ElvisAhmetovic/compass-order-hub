# Security fixes without breaking the site

## How we keep things working
- Every fix keeps the people who use a feature today able to use it. We only block people who should never have had access.
- Before each change, we find every place in the app that uses the feature (screens, scheduled jobs, other server functions) and make sure each one still passes the new check.
- Fixes ship in small separate steps, from least risky to most risky. Each step can be undone on its own with a new migration.
- After each step: run all tests, add a test for the new rule, and check the related screen in the preview as a team member and as a client.
- No live customer data is written, and no real emails are sent while testing.

## Step 1 – Invoice functions (critical, low risk)
Used by: the invoice editor, orders (cancel syncs the invoice), monthly billing, and the assistant's Confirm step. All of these are team members or server jobs.
- Add an "is team" check at the start of `update_invoice_with_lines`, `sync_invoice_status`, `sync_invoice_status_by_order` and `generate_invoice_number`. Server jobs still pass because they run with full rights.
- Clients and other non-team accounts get a clear "not allowed" message.
- Check: edit and save an invoice, cancel an order, run the tests for the assistant and monthly billing.

## Step 2 – Portal login status lookup (critical, low risk)
Used by: the dashboard's portal-status badges, which are shown to the team only.
- Limit `portal_status_for_emails` to admins and agents.

## Step 3 – Old role checks (high, medium risk)
- First, read-only: list the 18 accounts that have no role, plus the one account whose two roles disagree, and show you the list. You decide what role each one should have. We hold the rest of this step until then.
- Then swap the old role checks on `app_users`, `clients`, `customer_tickets`, `inventory_items`, `messages`, `profiles`, `user_permissions` and the social media tables for `has_role` or `is_team`. Each table keeps exactly the same people allowed.
- `team-files` storage: replace "not a client" with "is team".
- Add the missing "after the change" check to the monthly contracts and monthly installments tables.
- Check: as an admin and as an agent, open Users, Clients, Inventory, Team Chat, Files and Social Media.

## Step 4 – "Send me my login" for clients (critical, medium risk)
Used by: the "get my login" button on the client login page.
- Client with no account yet: works exactly as today (account created, details emailed).
- Client who already has an account: their password is no longer overwritten. They get a "set a new password" link instead, through the existing password-reset page. No password is written in the email.
- Keep the existing 5-minute limit on repeat requests.
- Check: run it against a test order only. Before that run, I'll ask for your approval.

## Step 5 – Automatic email jobs (critical, highest risk)
Used by: the scheduled jobs and the review-request database trigger.
- Create one shared secret code, stored safely in the database vault and in the server settings.
- Update the scheduled jobs and the review-request trigger so they send that code.
- Only then make `send-review-request`, `send-order-payment-reminders`, `send-follow-up-reminders` and `check-daily-attendance` refuse calls without the code. Team members using the app (for example sending a review request from an order) still pass with their normal login.
- Order matters: callers are updated first and the lock goes on last, so no reminder run is missed.
- Check: watch one scheduled run in the function logs.

## Technical details
- All database changes are new dated migrations. `is_team()` is the check, and the RPCs raise a 42501 permission error when it fails. EXECUTE on the RPCs is revoked from `anon`.
- Edge-function check: either the caller's JWT passes `is_team`, or the `x-cron-secret` header matches the secret in vault, checked through `verify_reminder_cron_secret`-style RPCs.
- `request-client-credentials` uses `auth.admin.generateLink({type:'recovery'})` for existing accounts. Any change to how emails are worded or sent needs your approval first.
- Tests: Vitest/Deno tests for the access helpers. Then read-only checks of each policy as each role, using `SET ROLE` and claims inside transactions that roll back.

## Optional ideas
- Restrict allowed websites (CORS) on team-only functions to empriatech.com.
