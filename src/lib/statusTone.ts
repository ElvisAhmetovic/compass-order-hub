export type StatusTone = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

const TONES: Record<StatusTone, string[]> = {
  success: ['paid', 'completed', 'complete', 'done', 'resolved', 'accepted', 'active', 'approved', 'sent_paid'],
  warning: ['pending', 'sent', 'waiting', 'open', 'in_progress', 'in progress', 'review', 'partially_paid', 'scheduled'],
  danger: ['overdue', 'failed', 'complaint', 'rejected', 'declined', 'unpaid', 'past_due', 'error'],
  neutral: ['draft', 'cancelled', 'canceled', 'deleted', 'closed', 'archived', 'paused', 'inactive'],
  info: ['created', 'new'],
};

/** Green = paid/done, amber = waiting, red = overdue/problem, grey = draft/cancelled. */
export function statusTone(status: string | null | undefined): StatusTone {
  const s = (status ?? '').trim().toLowerCase().replace(/-/g, '_');
  for (const tone of Object.keys(TONES) as StatusTone[]) {
    if (TONES[tone].includes(s) || TONES[tone].includes(s.replace(/_/g, ' '))) return tone;
  }
  return 'neutral';
}
