# Spam filter on the Tickets page

## Goal
Replies flagged as spam move out of AI Outreach → Replies and are shown under a new **Spam** filter on the Customer Tickets page, where the team can restore or delete them.

## How it works for the team
1. In Replies, press **Find spam** as today. It ticks spam replies with a reason.
2. A new button **Move to spam** (next to Delete) moves the ticked replies. They disappear from Replies and from the reply counters.
3. On Customer Tickets, a new **Spam (N)** filter card sits next to Open / In progress / Closed. It lists the moved replies: sender, subject, date, reason.
4. Each row (and bulk selection) has **Not spam** (sends it back to Replies) and **Delete** (permanent, with confirmation).
5. Nothing moves or gets deleted without a team click. Offer-linked and known-client replies still can never be flagged.
6. If a spam reply had already opened a ticket, that ticket is set to Closed so it stops showing as open.

## Technical details
- Migration (forward-only): add `spam_at timestamptz null`, `spam_reason text null`, `spam_by uuid null` to `outreach_replies`; index on `spam_at`. Existing team-only RLS covers it; no new grants needed.
- `OutreachReplies.tsx` / `AiOutreach.tsx`: load only `spam_at is null`; add "Move to spam" button that updates the selected rows with the reason from the scan (or "Marked by team"). Protected replies (`spamScanProtected`) are skipped client-side and shown as a toast.
- Linked `customer_tickets` (by `outreach_reply_id`) set to `closed` in the same action.
- `CustomerTickets.tsx`: new `spam` filter value; when selected, render a spam table from `outreach_replies where spam_at is not null` with Not spam (clears the three columns) and Delete.
- Tests: Given a reply linked to an offer, When moving to spam, Then it is refused; Given a spam reply, When "Not spam", Then it is back in the Replies list.
- AGENTS.md: spam replies are kept in `outreach_replies` with `spam_at`, shown only on the Tickets Spam filter; moving/deleting needs a team click.
