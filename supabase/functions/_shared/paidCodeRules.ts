// Paid lock rules: owners set Paid freely; others need the daily 4-digit code.
export const PAID_OWNER_EMAILS = ["kontakt.abmedia@gmail.com", "thomas.thomasklein@gmail.com", "luciferbebistar@gmail.com"];
export const PAID_CODE_RECIPIENTS = [...PAID_OWNER_EMAILS, "jungabmedia@gmail.com"];
export const CODE_LIFETIME_MS = 24 * 60 * 60 * 1000;
export const UNLOCK_MS = 10 * 60 * 1000;
export const MAX_FAILS = 5;
export const FAIL_WINDOW_MS = 15 * 60 * 1000;

export const isPaidOwner = (email?: string | null) => !!email && PAID_OWNER_EMAILS.includes(email.trim().toLowerCase());
export const isFourDigits = (code: string) => /^\d{4}$/.test(code);
export const newCode = (rand: () => number = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32) =>
  String(Math.floor(rand() * 10000)).padStart(4, "0");
export const isLockedOut = (recentFails: number) => recentFails >= MAX_FAILS;
export const isCodeValid = (validUntil: string | Date, now = new Date()) => new Date(validUntil).getTime() > now.getTime();

export async function hashCode(code: string, salt: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${code}`));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
