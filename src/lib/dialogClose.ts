/** What a dialog does when the user clicks outside it or presses Esc. */
export type OutsideCloseDecision = "close" | "ask" | "block";

export function decideOutsideClose(opts: { dirty: boolean; busy: boolean; allowed: boolean }): OutsideCloseDecision {
  if (!opts.allowed || opts.busy) return "block";
  return opts.dirty ? "ask" : "close";
}

/** Clicks on toasts or other app-level overlays must never close a dialog. */
export function isIgnoredOutsideTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return !!target.closest("[data-sonner-toaster], [data-radix-toast-viewport], ol[tabindex='-1']");
}

/** A dialog counts as busy while it shows a spinner or marks itself aria-busy. */
export function isDialogBusy(root: HTMLElement | null): boolean {
  if (!root) return false;
  return !!root.querySelector('button .animate-spin, button[aria-busy="true"], [data-busy="true"]');
}
