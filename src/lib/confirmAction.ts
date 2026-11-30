/** Promise-based replacement for window.confirm, rendered by <ConfirmDialogHost />. */
export interface ConfirmRequest {
  message: string;
  title?: string;
  confirmLabel?: string;
  destructive?: boolean;
}
interface Pending extends ConfirmRequest { resolve: (ok: boolean) => void }

let current: Pending | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const confirmStore = {
  subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; },
  get: () => current,
  answer(ok: boolean) {
    const p = current;
    current = null;
    emit();
    p?.resolve(ok);
  },
};

export function isDestructiveMessage(message: string): boolean {
  return /\b(delete|remove|permanently)\b/i.test(message);
}

export function confirmAction(message: string, opts: Omit<ConfirmRequest, "message"> = {}): Promise<boolean> {
  if (current) current.resolve(false);
  return new Promise<boolean>((resolve) => {
    const destructive = opts.destructive ?? isDestructiveMessage(message);
    current = {
      message,
      title: opts.title ?? (destructive ? "Are you sure?" : "Please confirm"),
      confirmLabel: opts.confirmLabel ?? (destructive ? "Delete" : "Continue"),
      destructive,
      resolve,
    };
    emit();
  });
}
