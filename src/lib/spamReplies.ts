// Rules for moving outreach replies to the Tickets → Spam filter.
// Replies linked to one of our offers or from known clients are never moved.
export type SpamCandidate = { id: string; draft_id: string | null; from_email: string };

export function splitSpamMove<T extends SpamCandidate>(rows: T[], knownEmails: Set<string>): { movable: T[]; protectedRows: T[] } {
  const movable: T[] = []; const protectedRows: T[] = [];
  for (const r of rows) {
    const isProtected = !!r.draft_id || knownEmails.has((r.from_email ?? "").trim().toLowerCase());
    (isProtected ? protectedRows : movable).push(r);
  }
  return { movable, protectedRows };
}

/** A reply shows in AI Outreach → Replies only when it is not marked as spam. */
export const showsInReplies = (r: { spam_at?: string | null }) => !r.spam_at;
