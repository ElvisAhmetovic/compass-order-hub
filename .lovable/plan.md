# Paid lock: only owners mark things Paid, others need a daily 4-digit code

## Who can set Paid without a code
- Thomas Klein: kontakt.abmedia@gmail.com and thomas.thomasklein@gmail.com
- Max Pfenning: luciferbebistar@gmail.com

Everyone else in the team sees a "Enter code" box when they try to set Paid.

## Where the lock applies
1. Order status "Invoice Paid"
2. Invoice status "Paid"
3. Adding a payment record to an invoice

Automatic Stripe payments still mark things paid on their own, without a code.

## The code
- 4 digits, a new one every 24 hours (at 00:00 German time).
- Emailed each day to the three owner addresses above and to jungabmedia@gmail.com, from Media Marketing <noreply@mediaamarketing.com>.
- A wrong code shows "Wrong code" and nothing changes. After 5 wrong tries in 15 minutes, that person is blocked for 15 minutes.
- Every Paid change records who did it and whether a code was used.

## Scenarios
- Given Max is signed in, when he sets an order to Invoice Paid, then it saves with no code prompt.
- Given an agent is signed in, when they set an invoice to Paid, then a code box opens; the right code saves it, a wrong code doesn't.
- Given yesterday's code, when someone enters it today, then it's refused.
- Given a Stripe payment arrives, then the invoice is marked paid as today.

## Technical details
- The real check is in the database, not just the screen: a trigger on `orders` (status → Invoice Paid), `invoices` (status → paid) and `payments` (insert) refuses the change unless the user is an owner email, or the session holds a valid unlock, or the caller is service_role (Stripe webhook, cron).
- New table `paid_unlock_codes` (hashed code, valid_from/valid_until; no team read access) and `paid_unlocks` (user_id, expires_at, short 10-minute unlock after a correct code). Owner allowlist in `src/config/paidAccess.ts`, mirrored in a SQL function `can_set_paid()`.
- Edge function `paid-code-verify` (team JWT, Zod, rate limit) checks the code and creates the 10-minute unlock. Edge function `paid-code-rotate` (cron secret, existing `requireReminderCaller` pattern) creates the new code daily and emails it; one new cron job, once per day.
- UI: shared `PaidCodeDialog` opened from the order status change, invoice status change and Add Payment form when `can_set_paid` is false.
- Tests: owner allowlist, code expiry and rate-limit rules; DB checks for owner, agent with/without unlock, service_role.
- Forward-only migrations; undo migration ready.
