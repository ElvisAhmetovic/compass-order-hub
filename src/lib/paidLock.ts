/** Paid lock: owners mark things Paid freely; others enter the daily 4-digit code (checked on the server). */
import { supabase } from "@/integrations/supabase/client";

export const PAID_OWNER_EMAILS = ["kontakt.abmedia@gmail.com", "thomas.thomasklein@gmail.com", "luciferbebistar@gmail.com"];
export const isPaidOwner = (email?: string | null) => !!email && PAID_OWNER_EMAILS.includes(email.trim().toLowerCase());
export const isPaidLockError = (e: unknown) => /PAID_LOCKED/.test(e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e));

type Verify = (code: string) => Promise<string | null>; // null = ok, string = error text
interface Pending { resolve: (ok: boolean) => void; verify: Verify }
let current: Pending | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const paidCodeStore = {
  subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; },
  get: () => current,
  async submit(code: string): Promise<string | null> {
    if (!current) return null;
    const err = await current.verify(code);
    if (!err) { const p = current; current = null; emit(); p.resolve(true); }
    return err;
  },
  cancel() { const p = current; current = null; emit(); p?.resolve(false); },
};

/** Opens the code box (resolves true once a correct code is entered). */
export function promptPaidCode(verify: Verify): Promise<boolean> {
  if (current) current.resolve(false);
  return new Promise((resolve) => { current = { resolve, verify }; emit(); });
}

export async function verifyPaidCode(code: string): Promise<string | null> {
  const { data, error } = await supabase.functions.invoke("paid-code-verify", { body: { code } });
  if (!error && data?.ok) return null;
  let msg = "Wrong code";
  try { const body = await (error as { context?: Response })?.context?.json?.(); if (typeof body?.error === "string") msg = body.error; } catch { /* keep default */ }
  return msg;
}

/** Call before anything that marks an order/invoice Paid or adds a payment. Throws PAID_LOCKED if cancelled. */
export async function ensurePaidUnlocked(): Promise<void> {
  const { data, error } = await supabase.rpc("can_set_paid" as never);
  if (!error && data === true) return;
  const ok = await promptPaidCode(verifyPaidCode);
  if (!ok) throw new Error("PAID_LOCKED: Marking as paid needs today's code.");
}
