# Stricter, more careful spam finder

Goal: the Find spam button should catch fewer real people by mistake. A mail is only ticked when it is clearly advertising, and anything that could be a lead, order or answer stays in Replies.

## What changes for you
- Each mail gets one of three labels instead of yes/no:
  - **Spam** (ticked) — clear adverts, newsletters, cashback/discount deals, automatic notices.
  - **Check manually** (not ticked, yellow tag) — unclear mails, e.g. a company writing to us that might be a supplier or a lead.
  - **Genuine** (not ticked) — real answers, questions, requests, orders.
- Every tag shows a short reason and how sure the check is ("Spam · 95% · Car sales advert").
- The summary reads e.g. "41 spam selected, 6 to check manually, 61 genuine, 4 protected".

## More protections (never ticked)
- Replies linked to our offers or from known clients (as today).
- Senders whose email domain matches a known client's company domain (e.g. a colleague of a client).
- Senders we have emailed before (any sent offer, follow-up or team answer to that address).
- Mails replying to our own mail ("Re:"/"AW:" subjects, or quoting our offer text).
- Mails mentioning interest, prices, quotes, appointments, orders, invoices, payment, websites, ads, SEO, dental/practice terms — in English, German or Dutch — are never auto-ticked; at most "Check manually".

## Stricter AI check
- Reads more of each mail (up to 4,000 characters instead of 1,500), plus sender domain and whether it is a bulk mail (unsubscribe link, list headers).
- Uses medium reasoning instead of low and a detailed rule list with examples (real lead vs. cold sales pitch vs. newsletter).
- Only ticks when the AI is at least 85% sure **and** no protection rule above applies; otherwise "Check manually".

## Technical details
- `_shared/outreachRules.ts`: extend `spamScanProtected` (domain match, prior contact, reply subject) and add `leadSignalTerms`/`hasLeadSignal()` + `finalSpamVerdict(aiVerdict, confidence, signals)`; Deno Given/When/Then tests for each rule (lead words block ticking, <85% → review, client domain protected, free-mail domains like gmail not used for domain match).
- `outreach-spam-scan`: schema `{id, verdict: spam|review|genuine, confidence 0-100, reason}`, effort `medium`, batch 15, loads prior recipients from `outreach_messages`/drafts and client domains; returns `spam`, `review`, counts. Still changes no data.
- `OutreachReplies.tsx`: yellow "Check manually" tag, confidence in tag, new summary text; selection stays spam-only.
- `splitSpamMove` keeps refusing protected replies; same new protections apply there.
- AGENTS.md rule update; deploy and verify 401 for unsigned calls.
