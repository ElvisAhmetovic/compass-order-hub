import { cn } from '@/lib/utils';
import { statusTone, type StatusTone } from '@/lib/statusTone';

const TONE_CLASS: Record<StatusTone, string> = {
  success: 'bg-success/10 text-success border-success/25',
  warning: 'bg-warning/15 text-warning-foreground dark:text-warning border-warning/30',
  danger: 'bg-destructive/10 text-destructive border-destructive/25',
  neutral: 'bg-muted text-muted-foreground border-border',
  info: 'bg-accent text-accent-foreground border-primary/20',
};

/** Tone classes for places that must keep their own Badge element. */
export function statusToneClass(status: string | null | undefined): string {
  return `${TONE_CLASS[statusTone(status)]} border hover:bg-[inherit]`;
}

interface StatusBadgeProps {
  status: string | null | undefined;
  label?: string;
  tone?: StatusTone;
  className?: string;
}

export function StatusBadge({ status, label, tone, className }: StatusBadgeProps) {
  const t = tone ?? statusTone(status);
  const text = label ?? (status ?? '').replace(/_/g, ' ');
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize', TONE_CLASS[t], className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {text}
    </span>
  );
}
