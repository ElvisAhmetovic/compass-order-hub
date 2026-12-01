
import { supabase } from "@/integrations/supabase/client";
import { Invoice, Client, InvoiceLineItem, Payment, InvoiceFormData } from "@/types/invoice";
import { InvoiceAuditService, type InvoiceAuditSource } from "./invoiceAuditService";
import { ensurePaidUnlocked } from "@/lib/paidLock";

export class InvoiceService {
  // Helper method to get authenticated user with extensive logging
  private static async getAuthenticatedUser() {
    console.log('=== AUTHENTICATION DEBUG START ===');
    
    try {
      // Check Supabase auth first
      console.log('Checking Supabase auth...');
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError) {
        console.error('❌ Supabase auth error:', userError);
        return null;
      }
      
      if (user) {
        console.log('✅ Supabase user found:', {
          id: user.id,
          email: user.email,
          role: user.user_metadata?.role || 'user'
        });
        console.log('=== AUTHENTICATION DEBUG END ===');
        return user;
      }

      console.log('❌ No authenticated user found in Supabase');
      console.log('=== AUTHENTICATION DEBUG END ===');
      return null;
    } catch (error) {
      console.error('❌ Critical error in getAuthenticatedUser:', error);
      console.log('=== AUTHENTICATION DEBUG END ===');
      return null;
    }
  }

  // Helper method to check user permissions with detailed logging
  private static checkUserPermissions(user: any, action: string): boolean {
    console.log('=== PERMISSION CHECK DEBUG START ===');
    console.log('Checking permissions for action:', action);
    console.log('User object received:', user);
    
    if (!user) {
      console.error('❌ Permission check failed: No user provided');
      console.log('=== PERMISSION CHECK DEBUG END ===');
      return false;
    }

    console.log('User role detected:', user.user_metadata?.role || 'user');
    console.log('Action requested:', action);
    
    // Admin users can perform all actions
    if (user.user_metadata?.role === 'admin') {
      console.log('✅ Permission granted: User is admin');
      console.log('=== PERMISSION CHECK DEBUG END ===');
      return true;
    }

    // For client creation, allow users, agents, and admins
    if (action === 'create_client') {
      const allowedRoles = ['user', 'agent', 'admin'];
      const userRole = user.user_metadata?.role || 'user';
      const hasPermission = allowedRoles.includes(userRole);
      
      console.log('Allowed roles for create_client:', allowedRoles);
      console.log('User role:', userRole);
      console.log('Permission result:', hasPermission ? '✅ GRANTED' : '❌ DENIED');
      console.log('=== PERMISSION CHECK DEBUG END ===');
      
      return hasPermission;
    }

    // Default to allowing the action for authenticated users
    console.log('✅ Permission granted: Default allow for authenticated users');
    console.log('=== PERMISSION CHECK DEBUG END ===');
    return true;
  }

  // Invoice operations
  static async getInvoices(): Promise<Invoice[]> {
    const pageSize = 1000;
    let from = 0;
    let allInvoices: Invoice[] = [];

    while (true) {
      const { data, error } = await supabase
        .from('invoices')
        .select(`
          *,
          client:clients(*),
          payments(amount)
        `)
        .order('created_at', { ascending: false })
        .range(from, from + pageSize - 1);

      if (error) throw error;

      const page = data || [];
      allInvoices = [...allInvoices, ...page];

      if (page.length < pageSize) break;
      from += pageSize;
    }

    const orderIds = [...new Set(
      allInvoices
        .map(invoice => (invoice as any).order_id)
        .filter(Boolean)
    )];

    if (orderIds.length === 0) return allInvoices;

    try {
      const { data: linkedOrders, error: orderError } = await supabase
        .from('orders')
        .select('id, company_name, contact_email, created_at, price, currency, assigned_to, assigned_to_name')
        .in('id', orderIds);

      if (orderError) {
        console.warn('Unable to load linked order context for invoices:', orderError);
        return allInvoices;
      }

      const ordersById = new Map((linkedOrders || []).map(order => [order.id, order]));

      return allInvoices.map(invoice => ({
        ...invoice,
        order: ordersById.get((invoice as any).order_id) || null,
      } as Invoice & { order?: any }));
    } catch (error) {
      console.warn('Unable to attach linked order context to invoices:', error);
      return allInvoices;
    }
  }

  static async getInvoice(id: string): Promise<Invoice | null> {
    const { data, error } = await supabase
      .from('invoices')
      .select(`
        *,
        client:clients(*),
        payments(amount)
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  // Server-side lookup for an existing invoice already linked to an order.
  // Used to short-circuit duplicate creation without scanning every invoice client-side.
  static async getInvoiceByOrderId(orderId: string): Promise<Invoice | null> {
    const { data, error } = await (supabase as any)
      .from('invoices')
      .select('*, client:clients(*)')
      .eq('order_id', orderId)
      .neq('status', 'cancelled')
      .order('created_at', { ascending: false })
      .limit(1);

    if (error) {
      console.warn('getInvoiceByOrderId failed:', error);
      return null;
    }
    return (data && data[0]) || null;
  }

  static async createInvoice(
    invoiceData: InvoiceFormData,
    customYear?: number,
    customSequence?: number,
    auditContext?: {
      source?: InvoiceAuditSource;
      order_id?: string | null;
      order_company_name?: string | null;
      order_contact_email?: string | null;
      order_price?: number | null;
      order_currency?: string | null;
      client_name?: string | null;
    }
  ): Promise<Invoice> {
    console.log('🚀 INVOICE CREATION REQUEST STARTED');
    console.log('Request timestamp:', new Date().toISOString());
    console.log('Invoice data received:', invoiceData);
    const auditBase = {
      source: auditContext?.source ?? ("manual_invoice_page" as InvoiceAuditSource),
      order_id: auditContext?.order_id ?? null,
      order_company_name: auditContext?.order_company_name ?? null,
      order_contact_email: auditContext?.order_contact_email ?? null,
      order_price: auditContext?.order_price ?? null,
      order_currency: auditContext?.order_currency ?? invoiceData.currency ?? null,
      client_id: invoiceData.client_id ?? null,
      client_name: auditContext?.client_name ?? null,
    };
    
    try {
      // Check authentication first
      console.log('Step 1: Authenticating user...');
      const user = await this.getAuthenticatedUser();
      
      if (!user) {
        console.error('🚫 AUTHENTICATION FAILED: No user found');
        throw new Error('Authentication required. Please log in to create invoices.');
      }

      console.log('✅ User authenticated successfully');

      const isInvoiceNumberConflict = (error: any) => {
        const message = String(error?.message || error?.details || '');
        return error?.code === '23505' && message.includes('invoice_number');
      };

      let invoiceResult: Invoice | null = null;
      const maxInvoiceAttempts = customSequence ? 1 : 5;

      for (let attempt = 1; attempt <= maxInvoiceAttempts; attempt++) {
        // Generate invoice number with optional custom year/sequence
        console.log(`Step 2: Generating invoice number${attempt > 1 ? ` (retry ${attempt})` : ''}...`);
        const rpcParams: any = { prefix_param: 'INV' };
        if (customYear) rpcParams.year_param = customYear;
        if (customSequence) rpcParams.sequence_param = customSequence;
        
        const { data: invoiceNumber, error: numberError } = await supabase
          .rpc('generate_invoice_number', rpcParams);

        if (numberError) {
          console.error('🚫 INVOICE NUMBER GENERATION FAILED:', numberError);
          throw numberError;
        }

        console.log('✅ Invoice number generated:', invoiceNumber);

        // Create invoice first
        console.log('Step 3: Creating invoice record...');
        const invoiceInsertData: any = {
          invoice_number: invoiceNumber,
          client_id: invoiceData.client_id,
          issue_date: invoiceData.issue_date,
          due_date: invoiceData.due_date,
          service_date: invoiceData.service_date || null,
          service_period_end: invoiceData.service_period_end || null,
          stripe_payment_link: (invoiceData as any).stripe_payment_link || null,
          ...((invoiceData as any).language ? { language: (invoiceData as any).language } : {}),
          custom_terms: (invoiceData as any).custom_terms || null,
          ...(typeof (invoiceData as any).vat_enabled === 'boolean' ? { vat_enabled: (invoiceData as any).vat_enabled } : {}),
          ...((invoiceData as any).vat_rate_default != null ? { vat_rate_default: (invoiceData as any).vat_rate_default } : {}),
          ...((invoiceData as any).bill_to_country ? { bill_to_country: (invoiceData as any).bill_to_country } : {}),
          currency: invoiceData.currency,
          payment_terms: invoiceData.payment_terms,
          notes: invoiceData.notes,
          internal_notes: invoiceData.internal_notes,
          user_id: user.id,
        };

        // Link to order at insert-time so the DB unique index prevents duplicates
        // (paths B and C pass auditContext.order_id; manual path A leaves it null).
        if (auditContext?.order_id) {
          invoiceInsertData.order_id = auditContext.order_id;
        }

        console.log('Invoice insert data:', invoiceInsertData);

        const { data: insertedInvoice, error: invoiceError } = await supabase
          .from('invoices')
          .insert(invoiceInsertData)
          .select()
          .single();

        if (invoiceError) {
          console.error('🚫 INVOICE CREATION FAILED:', invoiceError);

          // If we tripped the partial unique index on order_id, another invoice
          // already exists for this order — return it instead of throwing.
          const message = String(invoiceError?.message || invoiceError?.details || '');
          const isOrderConflict =
            invoiceError?.code === '23505' &&
            (message.includes('order_id') || message.includes('uniq_invoices_order_id_active'));

          if (isOrderConflict && auditContext?.order_id) {
            console.warn(`Order ${auditContext.order_id} already has an invoice. Returning existing one.`);
            const existing = await this.getInvoiceByOrderId(auditContext.order_id);
            if (existing) {
              void InvoiceAuditService.log({
                ...auditBase,
                outcome: 'success',
                invoice_id: existing.id,
                invoice_number: existing.invoice_number,
                attempt_number: attempt,
                metadata: { phase: 'existing_returned_on_order_conflict' },
              });
              return existing;
            }
          }

          if (isInvoiceNumberConflict(invoiceError) && attempt < maxInvoiceAttempts) {
            console.warn(`Invoice number ${invoiceNumber} already exists. Retrying with the next number...`);
            void InvoiceAuditService.logError(invoiceError, {
              ...auditBase,
              invoice_number: invoiceNumber,
              attempt_number: attempt,
              metadata: { phase: 'retry_conflict' },
            });
            continue;
          }

          if (isInvoiceNumberConflict(invoiceError)) {
            void InvoiceAuditService.logError(invoiceError, {
              ...auditBase,
              invoice_number: invoiceNumber,
              attempt_number: attempt,
              metadata: { phase: 'final_conflict' },
            });
            throw new Error('This invoice number already exists. Please refresh and try again so the next available number can be used.');
          }

          void InvoiceAuditService.logError(invoiceError, {
            ...auditBase,
            invoice_number: invoiceNumber,
            attempt_number: attempt,
            metadata: { phase: 'insert_failed' },
          });
          throw invoiceError;
        }

        invoiceResult = insertedInvoice;
        void InvoiceAuditService.log({
          ...auditBase,
          outcome: 'success',
          invoice_id: invoiceResult.id,
          invoice_number: invoiceResult.invoice_number,
          attempt_number: attempt,
          metadata: { phase: 'invoice_inserted' },
        });
        break;
      }

      if (!invoiceResult) {
        throw new Error('Invoice could not be created after retrying invoice numbering. Please try again.');
      }

      console.log('✅ Invoice created successfully:', invoiceResult);

      // Add line items if present
      if (invoiceData.line_items.length > 0) {
        console.log('Step 4: Adding line items...');
        console.log('Line items to add:', invoiceData.line_items);
        
        // Add each line item individually with better error handling
        for (let i = 0; i < invoiceData.line_items.length; i++) {
          const lineItem = invoiceData.line_items[i];
          console.log(`Adding line item ${i + 1}:`, lineItem);
          
          const lineItemData = {
            invoice_id: invoiceResult.id,
            item_description: lineItem.item_description,
            quantity: lineItem.quantity,
            unit: lineItem.unit,
            unit_price: lineItem.unit_price,
            vat_rate: lineItem.vat_rate,
            discount_rate: lineItem.discount_rate
          };

          console.log('Line item data to insert:', lineItemData);

          const { data: lineItemResult, error: lineItemError } = await supabase
            .from('invoice_line_items')
            .insert(lineItemData)
            .select()
            .single();

          if (lineItemError) {
            console.error(`🚫 LINE ITEM ${i + 1} CREATION FAILED:`, lineItemError);
            console.error('Line item data that failed:', lineItemData);
            
            // If line items fail, we should clean up the invoice
            await supabase.from('invoices').delete().eq('id', invoiceResult.id);
            throw new Error(`Failed to add line item ${i + 1}: ${lineItemError.message}`);
          }

          console.log(`✅ Line item ${i + 1} added successfully:`, lineItemResult);
        }
      }

      console.log('🎉 INVOICE CREATION COMPLETED SUCCESSFULLY');
      return invoiceResult;

    } catch (error) {
      console.error('💥 INVOICE CREATION REQUEST FAILED');
      console.error('Error details:', error);
      throw error;
    }
  }

  static async updateInvoice(id: string, invoiceData: Partial<InvoiceFormData> | Record<string, any>): Promise<Invoice> {
    if ((invoiceData as { status?: string }).status === 'paid') await ensurePaidUnlocked();
    const { data, error } = await supabase
      .from('invoices')
      .update(invoiceData)
      .eq('id', id)
      .select();

    if (error) throw error;
    return data?.[0];
  }

  static async deleteInvoice(id: string): Promise<void> {
    const { error } = await supabase
      .from('invoices')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // Line items operations
  static async getLineItems(invoiceId: string): Promise<InvoiceLineItem[]> {
    const { data, error } = await supabase
      .from('invoice_line_items')
      .select('*')
      .eq('invoice_id', invoiceId)
      .order('created_at');

    if (error) throw error;
    return data || [];
  }

  static async addLineItems(invoiceId: string, lineItems: Omit<InvoiceLineItem, 'id' | 'invoice_id' | 'created_at' | 'updated_at' | 'line_total'>[]): Promise<void> {
    console.log('🚀 ADDING LINE ITEMS');
    console.log('Invoice ID:', invoiceId);
    console.log('Line items to add:', lineItems);
    
    try {
      // Check authentication
      const user = await this.getAuthenticatedUser();
      if (!user) {
        throw new Error('Authentication required to add line items');
      }

      // Verify that the invoice exists and belongs to the user
      console.log('Checking invoice exists...');
      const { data: invoice, error: invoiceError } = await supabase
        .from('invoices')
        .select('id')
        .eq('id', invoiceId)
        .single();

      if (invoiceError) {
        console.error('🚫 INVOICE CHECK ERROR:', invoiceError);
        throw new Error(`Invoice not found: ${invoiceError.message}`);
      }

      console.log('✅ Invoice ownership verified');

      // Add each line item individually
      for (let i = 0; i < lineItems.length; i++) {
        const lineItem = lineItems[i];
        console.log(`Adding line item ${i + 1}:`, lineItem);
        
        const lineItemData = {
          invoice_id: invoiceId,
          item_description: lineItem.item_description,
          quantity: lineItem.quantity,
          unit: lineItem.unit,
          unit_price: lineItem.unit_price,
          vat_rate: lineItem.vat_rate,
          discount_rate: lineItem.discount_rate
        };

        const { data: result, error } = await supabase
          .from('invoice_line_items')
          .insert(lineItemData)
          .select()
          .single();

        if (error) {
          console.error(`🚫 LINE ITEM ${i + 1} INSERT ERROR:`, error);
          throw new Error(`Failed to insert line item ${i + 1}: ${error.message}`);
        }

        console.log(`✅ Line item ${i + 1} inserted successfully:`, result);
      }

      console.log('✅ All line items added successfully');
    } catch (error) {
      console.error('💥 ADD LINE ITEMS FAILED:', error);
      throw error;
    }
  }

  static async updateLineItem(id: string, lineItem: Partial<InvoiceLineItem>): Promise<void> {
    const { error } = await supabase
      .from('invoice_line_items')
      .update(lineItem)
      .eq('id', id);

    if (error) throw error;
  }

  static async deleteLineItem(id: string): Promise<void> {
    const { error } = await supabase
      .from('invoice_line_items')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // Client operations
  static async getClients(): Promise<Client[]> {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('name');

    if (error) throw error;
    return data || [];
  }

  static async getClient(id: string): Promise<Client | null> {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  static async createClient(clientData: Omit<Client, 'id' | 'created_at' | 'updated_at'>): Promise<Client> {
    console.log('🚀 CLIENT CREATION REQUEST STARTED');
    console.log('Request timestamp:', new Date().toISOString());
    console.log('Client data received:', {
      name: clientData.name,
      email: clientData.email,
      contact_person: clientData.contact_person
    });
    
    try {
      // Step 1: Authenticate user
      console.log('Step 1: Authenticating user...');
      const user = await this.getAuthenticatedUser();
      
      if (!user) {
        console.error('🚫 AUTHENTICATION FAILED: No user found');
        throw new Error('Authentication required. Please log in to create clients.');
      }

      console.log('✅ User authenticated successfully');
      console.log('Authenticated user details:', {
        id: user.id,
        email: user.email,
        role: user.user_metadata?.role || 'user'
      });

      // Step 2: Check authorization
      console.log('Step 2: Checking user authorization...');
      const hasPermission = this.checkUserPermissions(user, 'create_client');
      
      if (!hasPermission) {
        console.error('🚫 AUTHORIZATION FAILED: User does not have permission to create clients');
        console.error('User role:', user.user_metadata?.role || 'user');
        throw new Error('You do not have permission to create clients. Please contact your administrator.');
      }

      console.log('✅ User authorized to create clients');

      // Step 3: Validate required fields
      console.log('Step 3: Validating required fields...');
      if (!clientData.name || !clientData.email) {
        console.error('🚫 VALIDATION FAILED: Missing required fields');
        throw new Error('Name and email are required fields.');
      }

      console.log('✅ Required fields validated');

      // Step 4: Prepare data for insertion
      const insertData = {
        ...clientData,
        user_id: user.id
      };

      console.log('Step 4: Preparing data for Supabase insertion...');
      console.log('Insert data:', {
        name: insertData.name,
        email: insertData.email,
        user_id: insertData.user_id,
        contact_person: insertData.contact_person
      });

      // Step 5: Insert into Supabase
      console.log('Step 5: Inserting client into Supabase...');
      const { data, error } = await supabase
        .from('clients')
        .insert(insertData)
        .select()
        .single();

      if (error) {
        console.error('🚫 SUPABASE ERROR:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        console.error('Error details:', error.details);
        
        // Provide specific error messages based on error codes
        if (error.code === '23505') {
          throw new Error('A client with this email already exists.');
        } else if (error.code === '23503') {
          throw new Error('Invalid user reference. Please try logging out and logging back in.');
        } else if (error.code === '42501') {
          throw new Error('Permission denied. You do not have access to create clients.');
        } else {
          throw new Error(`Failed to create client: ${error.message}`);
        }
      }
      
      console.log('✅ CLIENT CREATION SUCCESSFUL');
      console.log('Created client:', {
        id: data.id,
        name: data.name,
        email: data.email
      });
      console.log('🎉 CLIENT CREATION REQUEST COMPLETED SUCCESSFULLY');
      
      return data;

    } catch (error) {
      console.error('💥 CLIENT CREATION REQUEST FAILED');
      console.error('Error details:', error);
      
      if (error instanceof Error) {
        console.error('Error message:', error.message);
        throw error;
      } else {
        console.error('Unknown error type:', typeof error);
        throw new Error('An unexpected error occurred while creating the client.');
      }
    }
  }

  static async updateClient(id: string, clientData: Partial<Client>): Promise<Client> {
    const { data, error } = await supabase
      .from('clients')
      .update(clientData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async deleteClient(id: string): Promise<void> {
    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // Payment operations
  static async getPayments(invoiceId: string): Promise<Payment[]> {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('invoice_id', invoiceId)
      .order('payment_date', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async addPayment(paymentData: Omit<Payment, 'id' | 'created_at'>): Promise<Payment> {
    await ensurePaidUnlocked();
    const { data, error } = await supabase
      .from('payments')
      .insert(paymentData)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async deletePayment(id: string): Promise<void> {
    const { error } = await supabase
      .from('payments')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // Convert proposal to invoice
  static async convertProposalToInvoice(proposalId: string, clientId: string): Promise<Invoice> {
    // Check authentication first
    const user = await this.getAuthenticatedUser();
    if (!user) {
      throw new Error('Authentication required to convert proposals');
    }

    const { data: proposal } = await supabase
      .from('proposals')
      .select('*')
      .eq('id', proposalId)
      .single();

    if (!proposal) throw new Error('Proposal not found');

    // Generate invoice number
    const { data: invoiceNumber, error: numberError } = await supabase
      .rpc('generate_invoice_number');

    if (numberError) throw numberError;

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30); // Default 30 days

    const { data, error } = await supabase
      .from('invoices')
      .insert({
        invoice_number: invoiceNumber,
        client_id: clientId,
        proposal_id: proposalId,
        due_date: dueDate.toISOString(),
        currency: (proposal as any).currency || 'EUR',
        payment_terms: 'Net 30',
        notes: `Generated from proposal ${proposal.number}`,
        user_id: user.id,
      })
      .select()
      .single();

    if (error) throw error;

    // Add a basic line item from proposal
    await this.addLineItems(data.id, [{
      item_description: proposal.subject || 'Service',
      quantity: 1,
      unit: 'pcs',
      unit_price: parseFloat(proposal.amount),
      vat_rate: 0,
      discount_rate: 0,
    }]);

    return data;
  }

  // Get the next sequence number without incrementing
  static async getNextSequenceNumber(year: number): Promise<number> {
    const { data, error } = await supabase
      .from('invoice_sequences')
      .select('last_sequence')
      .eq('year', year)
      .eq('prefix', 'INV')
      .single();

    if (error || !data) return 1;
    return data.last_sequence + 1;
  }

  // Update invoice sequence table for custom numbering
  static async updateInvoiceSequence(year: number, sequence: number): Promise<void> {
    // Fetch current sequence to prevent accidental resets
    const { data: current } = await supabase
      .from('invoice_sequences')
      .select('last_sequence')
      .eq('year', year)
      .eq('prefix', 'INV')
      .single();

    // Only update if new sequence is higher than current
    const newSequence = current ? Math.max(current.last_sequence, sequence) : sequence;

    const { error } = await supabase
      .from('invoice_sequences')
      .upsert(
        { year, prefix: 'INV', last_sequence: newSequence, updated_at: new Date().toISOString() },
        { onConflict: 'year,prefix' }
      );
    
    if (error) {
      console.error('Failed to update invoice sequence:', error);
    }
  }
}
