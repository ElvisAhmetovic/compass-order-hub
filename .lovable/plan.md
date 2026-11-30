# "Find spam" button in Replies

## What's there today
Replies has 113 emails. Only 2 are real answers linked to an offer. 108 come from unknown senders (car offers, "Black Friday verlengd!", Tikkie cashback and similar), and 3 are already marked as newsletters.

## What you'll get
- A **"Find spam"** button (target icon) next to "Select all" in Replies.
- Clicking it checks the replies in the current view and **ticks every spam or advertising mail**. Each one gets a red "Spam" tag with a short reason, e.g. "Car sales advert", "Promotion / discount", "Newsletter".
- Genuine replies stay unticked. Nothing is deleted on its own: you look over the selection, untick anything that's wrong, then press the existing **Delete** (or **Mark read**).
- A note shows the result, e.g. "41 of 108 look like spam and are selected".

## Rules for what counts as genuine (these are never ticked)
- The reply is linked to one of our offers.
- The sender is a known client (matched by email).
- The mail comes from our office inbox and has our offer tag.
Everything else is checked by the AI: adverts, promotions, newsletters, cold sales mail and automatic notices count as spam. Personal answers, questions and complaints stay.

## Technical details
- New edge function `outreach-spam-scan` (team JWT via `is_team`, Zod-validated list of up to 200 reply ids). It loads the replies, skips the protected ones above, sends subject + sender + the first 1,500 characters to the Lovable AI Gateway (default model, strict JSON schema `{id, spam, reason}`) in batches of 25, and returns the spam ids with reasons. It changes no data.
- Pure rule helper `spamScanProtected()` in `_shared/outreachRules.ts`, with Deno tests (offer-linked and known-client replies are never flagged).
- `OutreachReplies.tsx`: button, loading state, sets `selected` to the returned ids, shows reason badges kept in state.
- AGENTS.md rule: the spam scan only selects; deleting always needs a team click.

## Optional ideas
- Save the spam verdict on each reply so the tags survive a reload.
- Run the scan automatically on new incoming mail.
