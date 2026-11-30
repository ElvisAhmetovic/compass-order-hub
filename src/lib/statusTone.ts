export type StatusTone = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

const TONES: Record<StatusTone, string[]> = {
  success: ['paid', 'completed', 'complete', 'done', 'resolved', 'accepted', 'active', 'approved', 'sent_paid', 'invoice_paid', 'submitted', 'genuine', 'confirmed', 'won'],
  warning: ['pending', 'sent', 'waiting', 'open', 'review', 'partially_paid', 'scheduled', 'invoice_sent', 'awaiting_approval', 'needs_review', 'trialing'],
  danger: ['overdue', 'failed', 'complaint', 'rejected', 'declined', 'unpaid', 'past_due', 'error', 'not_submitted', 'spam', 'expired', 'lost', 'bounced'],
  neutral: ['draft', 'cancelled', 'canceled', 'deleted', 'closed', 'archived', 'paused', 'inactive', 'not_worked', 'unsubscribed', 'skipped'],
  info: ['created', 'new', 'in_progress', 'in progress', 'processing', 'replied'],
};

/** Green = paid/done, amber = waiting, blue = in progress, red = overdue/problem, grey = draft/cancelled. */
export function statusTone(status: string | null | undefined): StatusTone {
  const s = (status ?? '').trim().toLowerCase().replace(/[-\s]+/g, '_');
  for (const tone of Object.keys(TONES) as StatusTone[]) {
    if (TONES[tone].includes(s) || TONES[tone].includes(s.replace(/_/g, ' '))) return tone;
  }
  return 'neutral';
}
