import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Contact, ListChecks, Receipt } from 'lucide-react';
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { isTeamRole } from '@/components/auth/teamAccess';

export const OPEN_GLOBAL_SEARCH = 'global-search:open';

/** Strips characters that would break a PostgREST or() filter. */
export function safeSearchTerm(raw: string): string {
  return raw.replace(/[,()*%\\]/g, ' ').trim().slice(0, 80);
}

export default function GlobalSearch() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState('');
  const isTeam = !!user?.role && isTeamRole(user.role);
  const q = safeSearchTerm(term);

  useEffect(() => {
    if (!isTeam) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o); }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener(OPEN_GLOBAL_SEARCH, onOpen);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener(OPEN_GLOBAL_SEARCH, onOpen); };
  }, [isTeam]);

  const { data, isFetching } = useQuery({
    queryKey: ['global-search', q],
    enabled: isTeam && open && q.length >= 2,
    staleTime: 30_000,
    queryFn: async () => {
      const like = `%${q}%`;
      const [clients, orders, invoices] = await Promise.all([
        supabase.from('clients').select('id, name, email').or(`name.ilike.${like},email.ilike.${like},contact_person.ilike.${like}`).limit(6),
        supabase.from('orders').select('id, company_name, contact_email, client_id, status').is('deleted_at', null).or(`company_name.ilike.${like},contact_email.ilike.${like},contact_name.ilike.${like}`).limit(6),
        supabase.from('invoices').select('id, invoice_number, bill_to_name, status').or(`invoice_number.ilike.${like},bill_to_name.ilike.${like},bill_to_email.ilike.${like}`).limit(6),
      ]);
      return { clients: clients.data ?? [], orders: orders.data ?? [], invoices: invoices.data ?? [] };
    },
  });

  if (!isTeam) return null;
  const go = (to: string) => { setOpen(false); setTerm(''); navigate(to); };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search clients, orders, invoices…" value={term} onValueChange={setTerm} />
      <CommandList>
        <CommandEmpty>{q.length < 2 ? 'Type at least 2 letters.' : isFetching ? 'Searching…' : 'Nothing found.'}</CommandEmpty>
        {!!data?.clients.length && (
          <CommandGroup heading="Clients">
            {data.clients.map((c) => (
              <CommandItem key={c.id} value={`client-${c.id}-${c.name}`} onSelect={() => go(`/clients/${c.id}`)}>
                <Contact className="mr-2 h-4 w-4" />{c.name}<span className="ml-2 text-xs text-muted-foreground">{c.email}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {!!data?.orders.length && (
          <CommandGroup heading="Orders">
            {data.orders.map((o) => (
              <CommandItem key={o.id} value={`order-${o.id}-${o.company_name}`} onSelect={() => go(o.client_id ? `/clients/${o.client_id}` : '/active-orders')}>
                <ListChecks className="mr-2 h-4 w-4" />{o.company_name}<span className="ml-2 text-xs text-muted-foreground">{o.status}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {!!data?.invoices.length && (
          <CommandGroup heading="Invoices">
            {data.invoices.map((i) => (
              <CommandItem key={i.id} value={`invoice-${i.id}-${i.invoice_number}`} onSelect={() => go(`/invoices/${i.id}`)}>
                <Receipt className="mr-2 h-4 w-4" />{i.invoice_number}<span className="ml-2 text-xs text-muted-foreground">{i.bill_to_name} · {i.status}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
