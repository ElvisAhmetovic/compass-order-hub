// Rules for moving outreach replies to the Tickets → Spam filter.
// Replies linked to one of our offers or from known clients are never moved.
export type SpamCandidate = { id: string; draft_id: string | null; from_email: string; subject?: string | null };
const FREE = ["gmail.com","googlemail.com","outlook.com","hotmail.com","live.com","yahoo.com","icloud.com","me.com","gmx.de","gmx.net","gmx.at","web.de","t-online.de","aol.com","proton.me","protonmail.com","mail.com","freenet.de","yahoo.de","outlook.de","hotmail.de","ziggo.nl","kpnmail.nl"];
const domainOf = (e: string) => e.trim().toLowerCase().split("@")[1] ?? "";
/** Mirrors isReplySubject in supabase/functions/_shared/outreachRules.ts. */
export const isReplySubject = (s: string | null | undefined) => /^\s*(re|aw|antw|antwort|sv|wg)\s*(\[\d+\])?\s*:/i.test(s ?? "");

export function splitSpamMove<T extends SpamCandidate>(rows: T[], knownEmails: Set<string>): { movable: T[]; protectedRows: T[] } {
  const movable: T[] = []; const protectedRows: T[] = [];
  const domains = new Set([...knownEmails].map(domainOf).filter((d) => d && !FREE.includes(d)));
  for (const r of rows) {
    const email = (r.from_email ?? "").trim().toLowerCase();
    const isProtected = !!r.draft_id || knownEmails.has(email) || domains.has(domainOf(email)) || isReplySubject(r.subject);
    (isProtected ? protectedRows : movable).push(r);
  }
  return { movable, protectedRows };
}

/** A reply shows in AI Outreach → Replies only when it is not marked as spam. */
export const showsInReplies = (r: { spam_at?: string | null }) => !r.spam_at;
