import { useCountUp } from '@/hooks/useCountUp';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, LifeBuoy, Mail, ListChecks, Plus, FileText, FileSignature } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Tone = 'danger' | 'warning' | 'info' | 'success';
const TONE: Record<Tone, string> = {
  danger: 'bg-destructive/10 text-destructive',
  warning: 'bg-warning/15 text-warning-foreground dark:text-warning',
  info: 'bg-accent text-accent-foreground',
  success: 'bg-success/10 text-success',
};

async function count(q: PromiseLike<{ count: number | null; error: unknown }>): Promise<number> {
  const { count: c, error } = await q;
  if (error) throw error;
  return c ?? 0;
}

/** Dashboard "Today" strip: counts only (never money), each card links to the list behind it. */
export function TodayStrip({ onCreateOrder }: { onCreateOrder?: () => void }) {
  const today = new Date().toISOString().slice(0, 10);
  const { data, isError } = useQuery({
    queryKey: ['dashboard-today', today],
    staleTime: 60_000,
    queryFn: async () => {
      const [overdue, tickets, replies, tasks] = await Promise.all([
        count(supabase.from('invoices').select('id', { count: 'exact', head: true })
          .in('status', ['sent', 'overdue', 'partially_paid']).lt('due_date', today)),
        count(supabase.from('customer_tickets').select('id', { count: 'exact', head: true }).eq('status', 'open')),
        count(supabase.from('outreach_replies').select('id', { count: 'exact', head: true }).is('read_at', null).is('spam_at', null)),
        count(supabase.from('tasks').select('id', { count: 'exact', head: true }).eq('status', 'pending').lte('due_date', today)),
      ]);
      return { overdue, tickets, replies, tasks };
    },
  });

  const cards: { label: string; value?: number; href: string; icon: typeof Mail; tone: Tone }[] = [
    { label: 'Overdue invoices', value: data?.overdue, href: '/invoices', icon: AlertTriangle, tone: 'danger' },
    { label: 'Open tickets', value: data?.tickets, href: '/customer-tickets', icon: LifeBuoy, tone: 'warning' },
    { label: 'New replies', value: data?.replies, href: '/ai-outreach', icon: Mail, tone: 'info' },
    { label: 'Tasks due', value: data?.tasks, href: '/team-collaboration', icon: ListChecks, tone: 'success' },
  ];

  return (
    <section aria-label="Today" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Today</h2>
        <div className="flex flex-wrap gap-2">
          {onCreateOrder && (
            <Button size="sm" onClick={onCreateOrder}><Plus className="h-4 w-4" />New order</Button>
          )}
          <Button size="sm" variant="outline" asChild><Link to="/invoices"><FileText className="h-4 w-4" />Invoices</Link></Button>
          <Button size="sm" variant="outline" asChild><Link to="/proposals"><FileSignature className="h-4 w-4" />Offers</Link></Button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(({ label, value, href, icon: Icon, tone }, i) => (
          <Link
            key={label}
            to={href}
            style={{ '--i': i } as React.CSSProperties}
            className="ui-stagger group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl', TONE[tone])}>
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <span className="min-w-0">
              <span className="block text-2xl font-bold tabular-nums text-foreground">
                {isError ? '–' : value == null ? '…' : <CountUp value={value} />}
              </span>
              <span className="block truncate text-xs font-medium text-muted-foreground">{label}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function CountUp({ value }: { value: number }) {
  return <>{useCountUp(value)}</>;
}
