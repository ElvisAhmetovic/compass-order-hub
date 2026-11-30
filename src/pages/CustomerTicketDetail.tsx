import { StatusBadge, statusToneClass } from '@/components/layout/StatusBadge';
import React, { useState, useEffect } from 'react';
import { TableSkeleton } from '@/components/layout/TableSkeleton';
import Layout from '@/components/layout/Layout';
import Sidebar from '@/components/dashboard/Sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Mail, Building2, FileText, Calendar, Ticket, Trash2, UserPlus, X, MessageSquare, AlertTriangle, KeyRound, ExternalLink } from 'lucide-react';
import { customerTicketService, CustomerTicket, ClientUser, TicketOrderContext } from '@/services/customerTicketService';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { confirmAction } from "@/lib/confirmAction";

const CustomerTicketDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ticket, setTicket] = useState<CustomerTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [clientUsers, setClientUsers] = useState<ClientUser[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [assigning, setAssigning] = useState(false);
  const [orderContext, setOrderContext] = useState<TicketOrderContext | null>(null);
  const [portalMatch, setPortalMatch] = useState<ClientUser | null>(null);
  const [portalChecked, setPortalChecked] = useState(false);
  const [creatingPortal, setCreatingPortal] = useState(false);

  useEffect(() => {
    if (!id) return;
    const fetch = async () => {
      try {
        const data = await customerTicketService.getById(id);
        setTicket(data);
        setNotes(data?.notes || '');
        if (data?.order_id) {
          customerTicketService.getOrderContext(data.order_id).then(setOrderContext).catch(console.error);
        }
        if (data?.client_email) {
          customerTicketService
            .findPortalUserByEmail(data.client_email)
            .then(setPortalMatch)
            .catch(console.error)
            .finally(() => setPortalChecked(true));
        } else {
          setPortalChecked(true);
        }
      } catch {
        toast({ title: 'Error', description: 'Ticket not found', variant: 'destructive' });
        navigate('/customer-tickets');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  useEffect(() => {
    customerTicketService.getClientUsers().then(setClientUsers).catch(console.error);
  }, []);

  const handleCreatePortalAccount = async () => {
    if (!ticket) return;
    setCreatingPortal(true);
    try {
      await customerTicketService.createPortalAccount(ticket.order_id);
      const match = await customerTicketService.findPortalUserByEmail(ticket.client_email);
      setPortalMatch(match);
      if (match && id) {
        await customerTicketService.assignToClient(id, {
          clientId: match.id,
          clientName: match.name,
          clientEmail: match.email,
          orderId: ticket.order_id,
          subject: ticket.subject,
        });
        setTicket({
          ...ticket,
          assigned_client_id: match.id,
          assigned_client_name: match.name,
          assigned_client_email: match.email,
        });
      }
      const refreshed = await customerTicketService.getClientUsers();
      setClientUsers(refreshed);
      toast({ title: 'Portal login sent', description: `Login details emailed to ${ticket.client_email}` });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Could not create the portal login', variant: 'destructive' });
    } finally {
      setCreatingPortal(false);
    }
  };

  const handleStatusChange = async (status: string) => {
    if (!id || !ticket) return;
    try {
      await customerTicketService.updateStatus(id, status);
      setTicket({ ...ticket, status: status as any });
      toast({ title: 'Status updated' });
    } catch {
      toast({ title: 'Error', description: 'Failed to update status', variant: 'destructive' });
    }
  };

  const handleSaveNotes = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await customerTicketService.updateNotes(id, notes);
      toast({ title: 'Notes saved' });
    } catch {
      toast({ title: 'Error', description: 'Failed to save notes', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !(await confirmAction('Are you sure you want to delete this ticket?'))) return;
    try {
      await customerTicketService.deleteTicket(id);
      toast({ title: 'Ticket deleted' });
      navigate('/customer-tickets');
    } catch {
      toast({ title: 'Error', description: 'Failed to delete ticket', variant: 'destructive' });
    }
  };

  const handleAssign = async () => {
    if (!id || !ticket || !selectedClientId) return;
    const client = clientUsers.find(c => c.id === selectedClientId);
    if (!client) return;
    setAssigning(true);
    try {
      await customerTicketService.assignToClient(id, {
        clientId: client.id,
        clientName: client.name,
        clientEmail: client.email,
        orderId: ticket.order_id,
        subject: ticket.subject,
      });
      setTicket({
        ...ticket,
        assigned_client_id: client.id,
        assigned_client_name: client.name,
        assigned_client_email: client.email,
      });
      setSelectedClientId('');
      toast({ title: 'Ticket assigned', description: `Assigned to ${client.name}` });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Failed to assign ticket', variant: 'destructive' });
    } finally {
      setAssigning(false);
    }
  };

  const handleUnassign = async () => {
    if (!id || !ticket) return;
    try {
      await customerTicketService.unassignClient(id);
      setTicket({ ...ticket, assigned_client_id: null, assigned_client_name: null, assigned_client_email: null });
      toast({ title: 'Client unassigned' });
    } catch {
      toast({ title: 'Error', description: 'Failed to unassign', variant: 'destructive' });
    }
  };

  if (loading) {
    return <Layout><div className="p-6"><TableSkeleton rows={6} columns={3} /></div></Layout>;
  }

  if (!ticket) {
    return <Layout><div className="flex justify-center p-8">Ticket not found</div></Layout>;
  }

  const statusLabel = (s: string) => {
    switch (s) { case 'open': return 'Open'; case 'in_progress': return 'In Progress'; case 'closed': return 'Closed'; default: return s; }
  };

  const statusColor = (s: string) => {
    switch (s) { case 'open': return 'destructive'; case 'in_progress': return 'default'; case 'closed': return 'secondary'; default: return 'outline'; }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex min-w-0">
        <Layout>
          <div className="space-y-6 max-w-3xl mx-auto">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/customer-tickets')}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
          <h1 className="text-2xl md:text-3xl font-bold font-heading tracking-tight text-foreground flex items-center gap-2">
            <Ticket className="w-6 h-6" />
            Ticket Details
          </h1>
          {ticket.assigned_client_name && (
            <Badge variant="outline" className="ml-auto flex items-center gap-1">
              <UserPlus className="w-3 h-3" />
              {ticket.assigned_client_name}
            </Badge>
          )}
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{ticket.subject}</CardTitle>
            <StatusBadge status={ticket.status} label={statusLabel(ticket.status)} />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Client</p>
                  <p className="font-medium">{ticket.client_name || ticket.client_email}</p>
                  <p className="text-sm text-muted-foreground">{ticket.client_email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Company</p>
                  <p className="font-medium">{ticket.company_name || '-'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Order ID</p>
                  <p className="font-mono text-sm">{ticket.order_id}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Created</p>
                  <p>{format(new Date(ticket.created_at), 'dd.MM.yyyy HH:mm')}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Client's message
            </CardTitle>
          </CardHeader>
          <CardContent>
            {ticket.message ? (
              <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{ticket.message}</p>
            ) : (
              <p className="text-muted-foreground">
                No description provided (submitted before the form existed).
              </p>
            )}
          </CardContent>
        </Card>

        {orderContext && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Related order
              </CardTitle>
<Button variant="outline" size="sm" onClick={() => navigate(`/dashboard?orderId=${ticket.order_id}`)}>
                <ExternalLink className="w-4 h-4 mr-1" /> Open this order
              </Button>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Company</p>
                <p className="font-medium">{orderContext.company_name || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Contact</p>
                <p className="font-medium">{orderContext.contact_name || '-'}</p>
                <p className="text-sm text-muted-foreground">{orderContext.contact_email || ''}</p>
                <p className="text-sm text-muted-foreground">{orderContext.contact_phone || ''}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Order status</p>
                <p className="font-medium">{orderContext.status || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Value</p>
                <p className="font-medium">
                  {orderContext.price != null
                    ? new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(orderContext.price)
                    : '-'}
                </p>
              </div>
              {orderContext.description && (
                <div className="md:col-span-2">
                  <p className="text-sm text-muted-foreground">Order description</p>
                  <p className="whitespace-pre-wrap">{orderContext.description}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-muted-foreground">Order created</p>
                <p>{format(new Date(orderContext.created_at), 'dd.MM.yyyy HH:mm')}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {portalChecked && !portalMatch && !ticket.assigned_client_id && (
          <Card className="border-destructive/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="w-5 h-5" />
                This client has no portal login
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                There is no client portal account for {ticket.client_email}, so this ticket cannot be linked yet.
                Create the account and we will email the login details to the client and link this ticket.
              </p>
              <Button onClick={handleCreatePortalAccount} disabled={creatingPortal}>
                <KeyRound className="w-4 h-4 mr-2" />
                {creatingPortal ? 'Creating and sending...' : 'Create portal login & send'}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Assign to Client */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5" />
              Assign to Client Portal User
            </CardTitle>
          </CardHeader>
          <CardContent>
            {ticket.assigned_client_id ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{ticket.assigned_client_name}</p>
                  <p className="text-sm text-muted-foreground">{ticket.assigned_client_email}</p>
                </div>
                <Button variant="outline" size="sm" onClick={handleUnassign}>
                  <X className="w-4 h-4 mr-1" /> Unassign
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                  <SelectTrigger className="flex-1 flex min-w-0">
                    <SelectValue placeholder="Select a client user..." />
                  </SelectTrigger>
                  <SelectContent>
                    {clientUsers.map(c => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name} {c.email ? `(${c.email})` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={handleAssign} disabled={!selectedClientId || assigning}>
                  {assigning ? 'Assigning...' : 'Assign'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Update Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={ticket.status} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Admin Notes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this ticket..."
              rows={4}
            />
            <Button onClick={handleSaveNotes} disabled={saving}>
              {saving ? 'Saving...' : 'Save Notes'}
            </Button>
          </CardContent>
        </Card>

        {user?.role === 'admin' && (
          <div className="flex justify-end">
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 className="w-4 h-4 mr-2" /> Delete Ticket
            </Button>
          </div>
        )}
      </div>
        </Layout>
      </div>
    </div>
  );
};

export default CustomerTicketDetail;
