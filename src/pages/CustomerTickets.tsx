import { StatusBadge, statusToneClass } from '@/components/layout/StatusBadge';
import { EmptyState } from '@/components/layout/EmptyState';
import React, { useState, useEffect } from 'react';
import { TableSkeleton } from '@/components/layout/TableSkeleton';
import Layout from '@/components/layout/Layout';
import Sidebar from '@/components/dashboard/Sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Ticket, Mail, Building2, Calendar, RefreshCw, UserPlus } from 'lucide-react';
import { customerTicketService, CustomerTicket } from '@/services/customerTicketService';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { toast } from '@/hooks/use-toast';
import { useClientsByEmail } from '@/hooks/useClientsByEmail';
import { matchClientByEmail } from '@/lib/clientMatch';
import SpamRepliesPanel, { useSpamReplies } from '@/components/tickets/SpamRepliesPanel';

const CustomerTickets = () => {
  const [tickets, setTickets] = useState<CustomerTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const navigate = useNavigate();
  const spam = useSpamReplies();
  const { data: known = [] } = useClientsByEmail(tickets.map((t) => t.client_email));

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const data = await customerTicketService.getAll();
      setTickets(data);
    } catch (err) {
      console.error('Error fetching tickets:', err);
      toast({ title: 'Error', description: 'Failed to load tickets', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();

    const channel = supabase
      .channel('customer-tickets-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'customer_tickets' }, () => {
        fetchTickets();
      })
      .subscribe();

    return () => { channel.unsubscribe(); };
  }, []);

  const filtered = filter === 'all' ? tickets : tickets.filter(t => t.status === filter);

  const statusColor = (status: string) => {
    switch (status) {
      case 'open': return 'destructive';
      case 'in_progress': return 'default';
      case 'closed': return 'secondary';
      default: return 'outline';
    }
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case 'open': return 'Open';
      case 'in_progress': return 'In Progress';
      case 'closed': return 'Closed';
      default: return status;
    }
  };

  const openCount = tickets.filter(t => t.status === 'open').length;
  const inProgressCount = tickets.filter(t => t.status === 'in_progress').length;
  const closedCount = tickets.filter(t => t.status === 'closed').length;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex min-w-0">
        <Layout>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold font-heading tracking-tight text-foreground flex items-center gap-2">
                  <Ticket className="w-8 h-8" />
                  Customer Tickets
                </h1>
                <p className="text-muted-foreground mt-1">Support requests from clients via email</p>
              </div>
          <Button variant="outline" onClick={() => { fetchTickets(); spam.load(); }} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilter('open')}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Open</p>
                <p className="text-2xl font-bold text-destructive">{openCount}</p>
              </div>
              <Badge variant="destructive">{openCount}</Badge>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilter('in_progress')}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold text-primary">{inProgressCount}</p>
              </div>
              <Badge>{inProgressCount}</Badge>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilter('closed')}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Closed</p>
                <p className="text-2xl font-bold text-muted-foreground">{closedCount}</p>
              </div>
              <Badge variant="secondary">{closedCount}</Badge>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilter('spam')}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Spam</p>
                <p className="text-2xl font-bold text-muted-foreground">{spam.rows.length}</p>
              </div>
              <Badge variant="outline">Spam ({spam.rows.length})</Badge>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>
              {filter === 'all' ? 'All Tickets' : filter === 'spam' ? 'Spam' : `${statusLabel(filter)} Tickets`}
            </CardTitle>
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
                <SelectItem value="spam">Spam</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
            {filter === 'spam' ? (
              <SpamRepliesPanel rows={spam.rows} error={spam.error} reload={spam.load} />
            ) : loading ? (
              <TableSkeleton rows={5} columns={4} />
            ) : filtered.length === 0 ? (
              <EmptyState title="No tickets found" />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Company</TableHead>
                     <TableHead>Subject</TableHead>
                     <TableHead>Assigned To</TableHead>
                     <TableHead>Status</TableHead>
                     <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map(ticket => (
                    <TableRow
                      key={ticket.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => navigate(`/customer-tickets/${ticket.id}`)}
                    >
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-muted-foreground" />
                          <div>
                            {(() => { const c = matchClientByEmail(known, ticket.client_email); return c ? (<>
                              <button className="font-medium text-primary hover:underline text-left" onClick={(e) => { e.stopPropagation(); navigate(`/clients/${c.id}`); }}>{c.contact_person || c.name}</button>
                              <p className="text-xs text-muted-foreground">{ticket.client_email}{c.phone ? ` · ${c.phone}` : ""}</p></>) : (<>
                              <p className="font-medium">{ticket.client_name || ticket.client_email}</p>
                              <p className="text-xs text-muted-foreground">{ticket.client_email}</p></>); })()}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-muted-foreground" />
                          {matchClientByEmail(known, ticket.client_email)?.name || ticket.company_name || '-'}
                        </div>
                      </TableCell>
                      <TableCell>{ticket.subject}</TableCell>
                      <TableCell>
                        {ticket.assigned_client_name ? (
                          <Badge variant="outline" className="flex items-center gap-1 w-fit">
                            <UserPlus className="w-3 h-3" />
                            {ticket.assigned_client_name}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={ticket.status} label={statusLabel(ticket.status)} />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          {format(new Date(ticket.created_at), 'dd.MM.yyyy HH:mm')}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
          </div>
        </Layout>
      </div>
    </div>
  );
};

export default CustomerTickets;
