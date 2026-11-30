# Step 5 and remaining security fixes

## How we stay safe
- We reuse the scheduler check the automatic invoice reminders already use. It reads a secret code (a private password only the server knows) that's stored safely in the database. No new secret is needed.
- Order of work for each job: first make the job send the code, then confirm one run succeeds in the logs, and only then make the function refuse callers without it. That way no reminder run is missed.
- Each function is changed and checked on its own, one at a time.
- No emails are sent by me for testing. I'll only watch the scheduled runs that already happen.

## Step 5a – Payment reminders for orders and follow-up reminders (both run every minute)
- Update the two scheduled jobs to also send the secret code.
- Watch one run of each and confirm it is accepted.
- Then add the same check the invoice reminders use: the scheduler code, the server's own key, or a signed-in admin is accepted. Anyone else is refused.

## Step 5b – Daily attendance check (weekdays 08:00)
- Same approach. Because it runs only once a day, the code is added to the job first. The lock goes on only after I've confirmed with a test that the job's call passes. If needed, the lock waits until after the next 08:00 run.

## Step 5c – Review request emails
- Two callers: the database trigger (fires when an order becomes Resolved and Paid) and the order screen (a team member clicks to send).
- The trigger is updated to send the secret code.
- The function accepts the code, the server key, or any signed-in team member (admin or agent). Clients and visitors are refused.
- The existing "already sent" and "must be Resolved and Paid" checks stay as they are.

## Rest
1. **Orders view rule:** the order permission rule still reads the role saved in user_permissions. Replace that with the protected role list (admin gets everything, same as today).
2. **Duplicate invoice-reminder job:** there are two jobs calling the invoice reminders every 15 minutes. One sends the secret code, the old one doesn't and is refused anyway. Remove the old one after confirming the new one works.
3. **Older advisor warnings:** review the remaining functions that signed-in users or visitors can call. For each one that clients or visitors shouldn't use, add a team check or remove their access, the same way as step 1. Trigger-only helpers get their direct access removed. Functions the app or portal calls are checked against their callers first.
4. **Sign-up check:** the role-less test accounts suggest public sign-up may be on. I'll confirm whether new people can register on their own. If so, I'll tell you how to switch it off, because that's a setting in your Supabase sign-in settings.

## Checks after each step
- Function logs show the scheduled runs are accepted.
- A Deno test for each new auth check: no code means refused, the right code is accepted, the wrong code is refused, and a team login is accepted for review requests.
- The full test suite and the build.

## Technical details
- Cron headers add `'x-cron-secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name='reminder_cron_secret')` via `cron.alter_job` (`run_sql`). The trigger function reads the same vault value (SECURITY DEFINER), in a new migration.
- Functions use `requireReminderCaller` from `_shared/assistantAuth.ts`. `send-review-request` uses a team variant (`is_team` via user_roles admin/agent).
