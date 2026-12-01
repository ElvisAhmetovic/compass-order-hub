import { ensureClientPortal } from "@/services/clientPortalAutoService";
import { resolveOrderClient } from './orderClientResolver';
import { orderLocale } from '@/utils/countryLanguage';

import { supabase } from "@/integrations/supabase/client";
import { Order, OrderStatus } from "@/types";
import { ensurePaidUnlocked } from "@/lib/paidLock";
import { nextReminderForInvoice, nextReminderForOrder } from "@/utils/reminderInterval";

// Short-lived shared cache so several widgets on one page share a single orders download.
const ORDERS_CACHE_MS = 30_000;
const ordersCache = new Map<string, { at: number; promise: Promise<Order[]> }>();
export const clearOrdersCache = () => ordersCache.clear();

export const ORDER_STATUS_COLUMNS: Record<string, string> = {
  'Created': 'status_created', 'In Progress': 'status_in_progress', 'Complaint': 'status_complaint',
  'Invoice Sent': 'status_invoice_sent', 'Invoice Paid': 'status_invoice_paid', 'Resolved': 'status_resolved',
  'Cancelled': 'status_cancelled', 'Deleted': 'status_deleted', 'Review': 'status_review',
  'Facebook': 'status_facebook', 'Instagram': 'status_instagram', 'Trustpilot': 'status_trustpilot',
  'Trustpilot Deletion': 'status_trustpilot_deletion', 'Google Deletion': 'status_google_deletion',
};

export class OrderService {
  static getOrders(includeYearlyPackages: boolean = false, includeDeleted: boolean = false): Promise<Order[]> {
    const key = `${includeYearlyPackages}|${includeDeleted}`;
    const hit = ordersCache.get(key);
    if (hit && Date.now() - hit.at < ORDERS_CACHE_MS) return hit.promise;
    const promise = OrderService.fetchOrders(includeYearlyPackages, includeDeleted);
    ordersCache.set(key, { at: Date.now(), promise });
    promise.catch(() => ordersCache.delete(key));
    return promise;
  }

  // Get all orders with proper error handling - now excludes soft deleted orders by default
  static async fetchOrders(includeYearlyPackages: boolean = false, includeDeleted: boolean = false): Promise<Order[]> {
    try {
      let query = supabase.from('orders').select('*');
      
      if (!includeYearlyPackages) {
        query = query.neq('is_yearly_package', true);
      }
      
      // Exclude soft deleted orders unless specifically requested
      if (!includeDeleted) {
        query = query.is('deleted_at', null).neq('status_deleted', true);
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching orders:', error);
        throw error;
      }
      
      return data || [];
    } catch (error) {
      console.error('Failed to get orders:', error);
      throw error;
    }
  }

  /**
   * One page of orders straight from the server (dashboard table without search).
   * Mirrors getOrders / getOrdersByStatus filters plus the table's "All" and assignee rules.
   */
  static async getOrdersPage(opts: {
    page: number; pageSize: number; isYearlyPackages?: boolean; statusFilter?: string | null;
    assignedTo?: string | null; sortField?: 'created_at' | 'updated_at'; sortDirection?: 'asc' | 'desc';
  }): Promise<{ orders: Order[]; total: number }> {
    const { page, pageSize, isYearlyPackages = false, statusFilter, assignedTo, sortField = 'created_at', sortDirection = 'desc' } = opts;
    let query: any = supabase.from('orders').select('*', { count: 'exact' });
    query = isYearlyPackages ? query.eq('is_yearly_package', true) : query.neq('is_yearly_package', true);
    const col = statusFilter && statusFilter !== 'All' ? ORDER_STATUS_COLUMNS[statusFilter] : undefined;
    if (statusFilter && statusFilter !== 'All') {
      query = col ? query.eq(col, true) : query.eq('status', statusFilter);
    } else {
      query = query.is('deleted_at', null).neq('status_deleted', true);
    }
    if (statusFilter === 'All') {
      query = query.not('status_resolved', 'is', true).not('status_cancelled', 'is', true);
    }
    if (assignedTo) query = query.eq('assigned_to', assignedTo);
    const from = (page - 1) * pageSize;
    const { data, error, count } = await query
      .order(sortField, { ascending: sortDirection === 'asc', nullsFirst: false })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    return { orders: data || [], total: count || 0 };
  }

  // Get only deleted orders - improved to catch all deleted orders
  static async getDeletedOrders(): Promise<Order[]> {
    try {
      console.log('Fetching deleted orders from database...');
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .or('deleted_at.not.is.null,status_deleted.eq.true')
        .order('deleted_at', { ascending: false, nullsFirst: false });

      if (error) {
        console.error('Error fetching deleted orders:', error);
        throw error;
      }
      
      console.log(`Found ${data?.length || 0} deleted orders:`, data);
      return data || [];
    } catch (error) {
      console.error('Failed to get deleted orders:', error);
      throw error;
    }
  }

  // Get order by ID
  static async getOrder(id: string): Promise<Order | null> {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        console.error('Error fetching order:', error);
        throw error;
      }
      
      return data;
    } catch (error) {
      console.error('Failed to get order:', error);
      throw error;
    }
  }

  // Create new order with validation and activity logging - now includes auto company sync
  static async createOrder(orderData: Omit<Order, 'id' | 'created_at' | 'updated_at'>): Promise<Order> {
    clearOrdersCache();
    try {
      // Validate required fields
      if (!orderData.company_name) {
        throw new Error('Company name is required');
      }
      if (!orderData.contact_email) {
        throw new Error('Contact email is required');
      }
      if (!orderData.description) {
        throw new Error('Description is required');
      }

      // Ensure company_link is properly formatted if provided
      let formattedLink = orderData.company_link;
      if (formattedLink && !formattedLink.startsWith('http://') && !formattedLink.startsWith('https://')) {
        formattedLink = 'https://' + formattedLink;
      }

      const cleanOrderData = {
        ...orderData,
        company_link: formattedLink,
        price: orderData.price || 0,
        status: orderData.status || 'Created',
        priority: orderData.priority || 'medium'
      };

      console.log('Creating order with data:', cleanOrderData);

      const { data, error } = await supabase
        .from('orders')
        .insert(cleanOrderData)
        .select()
        .single();

      if (error) {
        console.error('Error creating order:', error);
        throw error;
      }

      ensureClientPortal({ email: data.contact_email, name: data.contact_name, companyName: data.company_name, orderId: data.id });

      // Auto-sync company data from the new order
      try {
        const { SupabaseCompanySyncService } = await import('./supabaseCompanySyncService');
        await SupabaseCompanySyncService.syncOrderCompany(data);
      } catch (syncError) {
        console.error('Failed to auto-sync company from order:', syncError);
        // Don't fail the order creation if company sync fails
      }

      // Auto-link to existing client portal account by matching contact_email
      try {
        if (data.contact_email) {
          const { data: matchingOrder } = await supabase
            .from('orders')
            .select('client_id')
            .ilike('contact_email', data.contact_email.trim())
            .not('client_id', 'is', null)
            .neq('id', data.id)
            .limit(1)
            .maybeSingle();

          if (matchingOrder?.client_id) {
            await supabase.from('orders').update({ client_id: matchingOrder.client_id }).eq('id', data.id);
            data.client_id = matchingOrder.client_id;
            console.log('Auto-linked order to existing client portal:', matchingOrder.client_id);
          }
        }
      } catch (e) {
        console.error('Failed to auto-link client portal:', e);
      }

      // Log order creation activity
      await this.logOrderActivity(data.id, 'Order Created', `Order created for ${data.company_name}`);

      // Sync to Google Sheets
      try {
        await supabase.functions.invoke('sync-order-to-sheets', {
          body: { orderData: data, syncType: 'create' }
        });
        console.log('Order synced to Google Sheets');
      } catch (syncError) {
        console.error('Failed to sync order to Google Sheets:', syncError);
      }
      
      return data;
    } catch (error) {
      console.error('Failed to create order:', error);
      throw error;
    }
  }

  // Create new yearly package order
  static async createYearlyPackage(orderData: Omit<Order, 'id' | 'created_at' | 'updated_at'> & { is_yearly_package: boolean }): Promise<Order> {
    clearOrdersCache();
    try {
      // Validate required fields
      if (!orderData.company_name) {
        throw new Error('Company name is required');
      }
      if (!orderData.contact_email) {
        throw new Error('Contact email is required');
      }
      if (!orderData.description) {
        throw new Error('Description is required');
      }

      // Ensure company_link is properly formatted if provided
      let formattedLink = orderData.company_link;
      if (formattedLink && !formattedLink.startsWith('http://') && !formattedLink.startsWith('https://')) {
        formattedLink = 'https://' + formattedLink;
      }

      const cleanOrderData = {
        ...orderData,
        company_link: formattedLink,
        price: orderData.price || 0,
        status: orderData.status || 'Created',
        priority: orderData.priority || 'medium',
        is_yearly_package: true // Ensure this is always true for yearly packages
      };

      console.log('Creating yearly package with data:', cleanOrderData);

      const { data, error } = await supabase
        .from('orders')
        .insert(cleanOrderData)
        .select()
        .single();

      if (error) {
        console.error('Error creating yearly package:', error);
        throw error;
      }

      ensureClientPortal({ email: data.contact_email, name: data.contact_name, companyName: data.company_name, orderId: data.id });

      // Auto-sync company data from the new yearly package
      try {
        const { SupabaseCompanySyncService } = await import('./supabaseCompanySyncService');
        await SupabaseCompanySyncService.syncOrderCompany(data);
      } catch (syncError) {
        console.error('Failed to auto-sync company from yearly package:', syncError);
        // Don't fail the order creation if company sync fails
      }

      // Auto-link to existing client portal account by matching contact_email
      try {
        if (data.contact_email) {
          const { data: matchingOrder } = await supabase
            .from('orders')
            .select('client_id')
            .ilike('contact_email', data.contact_email.trim())
            .not('client_id', 'is', null)
            .neq('id', data.id)
            .limit(1)
            .maybeSingle();

          if (matchingOrder?.client_id) {
            await supabase.from('orders').update({ client_id: matchingOrder.client_id }).eq('id', data.id);
            data.client_id = matchingOrder.client_id;
            console.log('Auto-linked yearly package to existing client portal:', matchingOrder.client_id);
          }
        }
      } catch (e) {
        console.error('Failed to auto-link client portal:', e);
      }

      // Log yearly package creation activity
      await this.logOrderActivity(data.id, 'Yearly Package Created', `Yearly package created for ${data.company_name}`);

      // Sync to Google Sheets
      try {
        await supabase.functions.invoke('sync-order-to-sheets', {
          body: { orderData: data, syncType: 'create' }
        });
        console.log('Yearly package synced to Google Sheets');
      } catch (syncError) {
        console.error('Failed to sync yearly package to Google Sheets:', syncError);
      }
      
      return data;
    } catch (error) {
      console.error('Failed to create yearly package:', error);
      throw error;
    }
  }

  // Get yearly packages only
  static async getYearlyPackages(): Promise<Order[]> {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('is_yearly_package', true)
        .is('deleted_at', null)
        .neq('status_deleted', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching yearly packages:', error);
        throw error;
      }
      
      return data || [];
    } catch (error) {
      console.error('Failed to get yearly packages:', error);
      throw error;
    }
  }

  // Update order with validation - now handles multiple statuses and logs activity
  static async updateOrder(id: string, orderData: Partial<Order>): Promise<Order> {
    clearOrdersCache();
    try {
      // Get current order for comparison
      const { data: currentOrder } = await supabase
        .from('orders')
        .select('*')
        .eq('id', id)
        .single();

      // Clean the data before updating
      const cleanData = { ...orderData };
      
      // Format company link if it's being updated
      if (cleanData.company_link && !cleanData.company_link.startsWith('http://') && !cleanData.company_link.startsWith('https://')) {
        cleanData.company_link = 'https://' + cleanData.company_link;
      }

      console.log('Updating order with data:', cleanData);

      const { data, error } = await supabase
        .from('orders')
        .update(cleanData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error updating order:', error);
        throw error;
      }

      // Auto-sync company data if company information was updated
      if (cleanData.company_name || cleanData.contact_email || cleanData.company_address) {
        try {
          const { SupabaseCompanySyncService } = await import('./supabaseCompanySyncService');
          await SupabaseCompanySyncService.syncOrderCompany(data);
        } catch (syncError) {
          console.error('Failed to auto-sync company from updated order:', syncError);
          // Don't fail the order update if company sync fails
        }
      }

      // Log specific changes
      const changes = [];
      console.log('=== ORDER UPDATE DEBUG ===');
      console.log('Current order data:', currentOrder);
      console.log('Update data:', cleanData);
      
      if (currentOrder) {
        if (cleanData.company_name && cleanData.company_name !== currentOrder.company_name) {
          changes.push(`Company name changed from "${currentOrder.company_name}" to "${cleanData.company_name}"`);
        }
        if (cleanData.price !== undefined && cleanData.price !== currentOrder.price) {
          changes.push(`Price changed from ${currentOrder.price} to ${cleanData.price}`);
        }
        if (cleanData.priority && cleanData.priority !== currentOrder.priority) {
          changes.push(`Priority changed from ${currentOrder.priority} to ${cleanData.priority}`);
        }
        if (cleanData.assigned_to !== undefined && cleanData.assigned_to !== currentOrder.assigned_to) {
          if (cleanData.assigned_to) {
            changes.push(`Order assigned to ${cleanData.assigned_to_name || 'user'}`);
          } else {
            changes.push('Order unassigned');
          }
        }
        if (cleanData.description && cleanData.description !== currentOrder.description) {
          changes.push(`Description updated`);
        }
        if (cleanData.internal_notes && cleanData.internal_notes !== currentOrder.internal_notes) {
          changes.push(`Internal notes updated`);
        }
        if (cleanData.inventory_items !== currentOrder.inventory_items) {
          changes.push(`Inventory items updated`);
        }
      }
      
      console.log('Detected changes:', changes);

      if (changes.length > 0) {
        console.log('Changes detected, logging activity and sending emails...');
        await this.logOrderActivity(id, 'Order Updated', changes.join('; '));
        
        // Send update notification emails
        try {
          console.log('Calling sendOrderUpdateEmails...');
          await this.sendOrderUpdateEmails(data);
          console.log('Email sending completed successfully');
        } catch (emailError) {
          console.error('Failed to send order update emails:', emailError);
          // Don't fail the order update if email sending fails
        }
      } else {
        console.log('No changes detected, skipping email notifications');
      }

      // Sync updated order to Google Sheets
      try {
        await supabase.functions.invoke('sync-order-to-sheets', {
          body: { orderData: data, syncType: 'update' }
        });
        console.log('Order update synced to Google Sheets');
      } catch (syncError) {
        console.error('Failed to sync order update to Google Sheets:', syncError);
      }
      
      return data;
    } catch (error) {
      console.error('Failed to update order:', error);
      throw error;
    }
  }

  // Soft delete order instead of permanent deletion
  static async deleteOrder(id: string): Promise<void> {
    clearOrdersCache();
    try {
      console.log('Soft deleting order:', id);

      // Get order info before soft deletion for logging
      const { data: orderToDelete } = await supabase
        .from('orders')
        .select('company_name')
        .eq('id', id)
        .single();

      // Use the soft delete function
      const { error } = await supabase.rpc('soft_delete_order', {
        order_id_param: id
      });

      if (error) {
        console.error('Error soft deleting order:', error);
        throw error;
      }

      // Clear reminders on linked invoices
      try {
        const { data: linkedInvoices } = await supabase
          .from('invoices')
          .select('id')
          .eq('order_id', id);
        
        if (linkedInvoices?.length) {
          await supabase
            .from('invoices')
            .update({ next_reminder_at: null })
            .eq('order_id', id);
          console.log(`Cleared reminders for ${linkedInvoices.length} linked invoice(s) on soft delete`);
        }
      } catch (reminderErr) {
        console.error('Failed to clear invoice reminders on delete:', reminderErr);
      }

      // Log soft deletion activity
      if (orderToDelete) {
        await this.logOrderActivity(id, 'Order Soft Deleted', `Order for ${orderToDelete.company_name} was moved to deleted items`);
      }
    } catch (error) {
      console.error('Failed to soft delete order:', error);
      throw error;
    }
  }

  // Restore a soft deleted order
  static async restoreOrder(id: string): Promise<void> {
    clearOrdersCache();
    try {
      console.log('Restoring order:', id);

      // Get order info before restoration for logging
      const { data: orderToRestore } = await supabase
        .from('orders')
        .select('company_name')
        .eq('id', id)
        .single();

      // Use the restore function
      const { error } = await supabase.rpc('restore_order', {
        order_id_param: id
      });

      if (error) {
        console.error('Error restoring order:', error);
        throw error;
      }

      // Log restoration activity
      if (orderToRestore) {
        await this.logOrderActivity(id, 'Order Restored', `Order for ${orderToRestore.company_name} was restored from deleted items`);
      }
    } catch (error) {
      console.error('Failed to restore order:', error);
      throw error;
    }
  }

  // Permanently delete an order (admin only)
  static async permanentlyDeleteOrder(id: string): Promise<void> {
    clearOrdersCache();
    try {
      console.log('Permanently deleting order:', id);

      // Get order info before deletion for logging
      const { data: orderToDelete } = await supabase
        .from('orders')
        .select('company_name')
        .eq('id', id)
        .single();

      const { error } = await supabase
        .from('orders')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error permanently deleting order:', error);
        throw error;
      }

      // Log permanent deletion activity
      if (orderToDelete) {
        await this.logOrderActivity(id, 'Order Permanently Deleted', `Order for ${orderToDelete.company_name} was permanently deleted`);
      }
    } catch (error) {
      console.error('Failed to permanently delete order:', error);
      throw error;
    }
  }

  // Get orders by status - now supports multiple status filtering
  static async getOrdersByStatus(status: string, isYearlyPackages: boolean = false): Promise<Order[]> {
    try {
      let query = supabase.from('orders').select('*');
      
      // Filter by yearly package status first
      if (isYearlyPackages) {
        query = query.eq('is_yearly_package', true);
      } else {
        query = query.neq('is_yearly_package', true);
      }
      
      // Map old status names to new boolean columns
      const statusColumnMap: Record<string, string> = {
        'Created': 'status_created',
        'In Progress': 'status_in_progress', 
        'Complaint': 'status_complaint',
        'Invoice Sent': 'status_invoice_sent',
        'Invoice Paid': 'status_invoice_paid',
        'Resolved': 'status_resolved',
        'Cancelled': 'status_cancelled',
        'Deleted': 'status_deleted',
        'Review': 'status_review',
        'Facebook': 'status_facebook',
        'Instagram': 'status_instagram',
        'Trustpilot': 'status_trustpilot',
        'Trustpilot Deletion': 'status_trustpilot_deletion',
        'Google Deletion': 'status_google_deletion'
      };

      const statusColumn = statusColumnMap[status];
      if (statusColumn) {
        query = query.eq(statusColumn, true);
      } else {
        // Fallback to old status column for backward compatibility
        query = query.eq('status', status);
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching orders by status:', error);
        throw error;
      }
      
      return data || [];
    } catch (error) {
      console.error('Failed to get orders by status:', error);
      throw error;
    }
  }

  // Assign order to user
  static async assignOrder(orderId: string, userId: string, userName: string): Promise<Order> {
    clearOrdersCache();
    try {
      console.log(`Assigning order ${orderId} to user ${userId} (${userName})`);

      const { data, error } = await supabase
        .from('orders')
        .update({
          assigned_to: userId,
          assigned_to_name: userName,
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId)
        .select()
        .single();

      if (error) {
        console.error('Error assigning order:', error);
        throw error;
      }

      // Log assignment activity
      await this.logOrderActivity(orderId, 'Order Assigned', `Order assigned to ${userName}`);
      
      return data;
    } catch (error) {
      console.error('Failed to assign order:', error);
      throw error;
    }
  }

  // Unassign order
  static async unassignOrder(orderId: string): Promise<Order> {
    clearOrdersCache();
    try {
      console.log(`Unassigning order ${orderId}`);

      // Get current assignment info for logging
      const { data: currentOrder } = await supabase
        .from('orders')
        .select('assigned_to_name')
        .eq('id', orderId)
        .single();

      const { data, error } = await supabase
        .from('orders')
        .update({
          assigned_to: null,
          assigned_to_name: null,
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId)
        .select()
        .single();

      if (error) {
        console.error('Error unassigning order:', error);
        throw error;
      }

      // Log unassignment activity
      const previousAssignee = currentOrder?.assigned_to_name || 'Unknown user';
      await this.logOrderActivity(orderId, 'Order Unassigned', `Order unassigned from ${previousAssignee}`);
      
      return data;
    } catch (error) {
      console.error('Failed to unassign order:', error);
      throw error;
    }
  }

  // New method to toggle a specific status on an order
  static async toggleOrderStatus(orderId: string, status: OrderStatus, enabled: boolean, customMessage?: string, sendToClient?: boolean): Promise<{ invoiceSynced: boolean; invoiceAction: 'updated' | 'created' | null; invoiceNumber?: string }> {
    clearOrdersCache();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');
    if (status === 'Invoice Paid' && enabled) await ensurePaidUnlocked();

    // Get current order to check existing status
    const { data: currentOrder, error: fetchError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (fetchError) throw fetchError;

    // Map status to database field
    const statusFieldMap: Record<OrderStatus, string> = {
      "Created": "status_created",
      "In Progress": "status_in_progress", 
      "Complaint": "status_complaint",
      "Invoice Sent": "status_invoice_sent",
      "Invoice Paid": "status_invoice_paid",
      "Resolved": "status_resolved",
      "Cancelled": "status_cancelled",
      "Deleted": "status_deleted",
      "Review": "status_review",
      "Facebook": "status_facebook",
      "Instagram": "status_instagram",
      "Trustpilot": "status_trustpilot",
      "Trustpilot Deletion": "status_trustpilot_deletion",
      "Google Deletion": "status_google_deletion"
    };

    const statusField = statusFieldMap[status];
    if (!statusField) throw new Error(`Invalid status: ${status}`);

    // Update the status field
    const { error: updateError } = await supabase
      .from('orders')
      .update({ 
        [statusField]: enabled,
        updated_at: new Date().toISOString()
      })
      .eq('id', orderId);

    if (updateError) throw updateError;

    // Log the status change in order_status_history
    const { error: historyError } = await supabase
      .from('order_status_history')
      .insert({
        order_id: orderId,
        status: status,
        actor_id: user.id,
        actor_name: user.user_metadata?.full_name || user.email || 'Unknown',
        details: enabled ? `Status "${status}" added` : `Status "${status}" removed`
      });

    if (historyError) {
      console.error('Error logging status history:', historyError);
    }

    // Also log in audit logs for comprehensive tracking
    await this.logOrderActivity(orderId, 'Status Change', `Status "${status}" ${enabled ? 'added' : 'removed'}`);

    // Create notification for assigned user if order is assigned to someone else
    if (currentOrder.assigned_to && currentOrder.assigned_to !== user.id) {
      try {
        const { NotificationService } = await import('./notificationService');
        await NotificationService.createNotification({
          user_id: currentOrder.assigned_to,
          title: 'Order Status Updated',
          message: `Order for ${currentOrder.company_name} status changed: ${status} ${enabled ? 'added' : 'removed'}`,
          type: 'info',
          order_id: orderId,
          action_url: `/dashboard?order=${orderId}`
        });
      } catch (notificationError) {
        console.error('Error creating notification:', notificationError);
      }
    }

    // Send email notification to team if enabled
    try {
      const { StatusChangeNotificationService } = await import('./statusChangeNotificationService');
      await StatusChangeNotificationService.notifyStatusChange({
        orderId: orderId,
        status: status,
        enabled: enabled,
        changedBy: {
          id: user.id,
          name: user.user_metadata?.full_name || user.email || 'Unknown'
        },
        orderData: currentOrder
      });
    } catch (emailError) {
      console.error('Error sending status change notification:', emailError);
      // Don't block status update if email fails
    }

    // Cancel / restore the invoice(s) attached to THIS order when the order is cancelled
    if (status === "Cancelled") {
      try {
        const { data: linkedInvoices } = await supabase
          .from('invoices')
          .select('id, invoice_number, status, auto_cancelled_by_order')
          .eq('order_id', orderId);

        const { InvoiceAuditService } = await import('./invoiceAuditService');

        if (enabled) {
          const cancellable = (linkedInvoices || []).filter(inv =>
            ['draft', 'sent', 'overdue', 'partially_paid'].includes(inv.status || '')
          );

          for (const inv of cancellable) {
            const { error: rpcErr } = await supabase.rpc('sync_invoice_status', {
              p_invoice_id: inv.id,
              p_status: 'cancelled',
              p_next_reminder_at: null,
            });
            if (rpcErr) {
              console.error(`Failed to cancel invoice ${inv.invoice_number}:`, rpcErr);
              continue;
            }
            await supabase
              .from('invoices')
              .update({ auto_cancelled_by_order: true })
              .eq('id', inv.id);

            void InvoiceAuditService.log({
              outcome: 'success',
              source: 'order_status_toggle',
              order_id: orderId,
              order_company_name: currentOrder.company_name,
              invoice_id: inv.id,
              invoice_number: inv.invoice_number,
              metadata: { phase: 'auto_cancel_on_order_cancel', previous_status: inv.status },
            });

            // Tell the client the invoice is cancelled (fire-and-forget)
            void (async () => {
              const { toast } = await import('@/hooks/use-toast');
              const { data, error } = await supabase.functions.invoke('send-invoice-cancellation', {
                body: { invoice_id: inv.id },
              });
              if (error) {
                toast({ title: 'Cancellation email failed', description: `${inv.invoice_number}: the invoice is cancelled, but the client was not emailed.`, variant: 'destructive' });
              } else if (data?.sent) {
                toast({ title: 'Cancellation email sent to client', description: `${inv.invoice_number} → ${data.to}` });
              }
            })();
          }

          // Stop any reminders that are still scheduled for this order
          await supabase
            .from('invoices')
            .update({ next_reminder_at: null })
            .eq('order_id', orderId);

          await supabase
            .from('payment_reminders')
            .update({ status: 'cancelled' })
            .eq('order_id', orderId)
            .eq('status', 'scheduled');

          console.log(`Cancelled ${cancellable.length} linked invoice(s) for cancelled order ${orderId}`);
        } else {
          // Order un-cancelled: restore only invoices that WE cancelled automatically
          const restorable = (linkedInvoices || []).filter(
            inv => inv.status === 'cancelled' && inv.auto_cancelled_by_order === true
          );

          if (restorable.length) {
            const orderAfter = await this.getOrder(orderId);
            const targetStatus = orderAfter?.status_invoice_sent ? 'sent' : 'draft';

            for (const inv of restorable) {
              const nextReminder = targetStatus === 'sent'
                ? await nextReminderForInvoice(inv.id)
                : null;

              const { error: rpcErr } = await supabase.rpc('sync_invoice_status', {
                p_invoice_id: inv.id,
                p_status: targetStatus,
                p_next_reminder_at: nextReminder,
              });
              if (rpcErr) {
                console.error(`Failed to restore invoice ${inv.invoice_number}:`, rpcErr);
                continue;
              }
              await supabase
                .from('invoices')
                .update({ auto_cancelled_by_order: false })
                .eq('id', inv.id);

              void InvoiceAuditService.log({
                outcome: 'success',
                source: 'order_status_toggle',
                order_id: orderId,
                order_company_name: currentOrder.company_name,
                invoice_id: inv.id,
                invoice_number: inv.invoice_number,
                metadata: { phase: 'auto_restore_on_order_uncancel', restored_status: targetStatus },
              });
            }
            console.log(`Restored ${restorable.length} invoice(s) for un-cancelled order ${orderId}`);
          }
        }
      } catch (cancelErr) {
        console.error('Failed to sync invoices on order cancel toggle:', cancelErr);
      }
    }


    // Sync linked invoice status when Invoice Paid/Sent changes, or auto-create if missing
    let invoiceSyncResult: { invoiceSynced: boolean; invoiceAction: 'updated' | 'created' | null; invoiceNumber?: string } = {
      invoiceSynced: false, invoiceAction: null
    };

    if (status === "Invoice Paid" || status === "Invoice Sent") {
      try {
        const { InvoiceService } = await import('./invoiceService');
        
        // Determine the target invoice status
        let newInvoiceStatus: string;
        if (status === "Invoice Paid" && enabled) {
          newInvoiceStatus = "paid";
        } else if (status === "Invoice Sent" && enabled) {
          newInvoiceStatus = "sent";
        } else if (status === "Invoice Paid" && !enabled) {
          const orderAfter = await this.getOrder(orderId);
          newInvoiceStatus = orderAfter?.status_invoice_sent ? "sent" : "draft";
        } else {
          const orderAfter = await this.getOrder(orderId);
          newInvoiceStatus = orderAfter?.status_invoice_paid ? "paid" : "draft";
        }

        // Ticking "Invoice Sent" must not upgrade an existing invoice (e.g. a Draft) to Sent;
        // only actually emailing the invoice does that.
        let syncResult: any[] | null = null;
        let rpcError: any = null;
        if (status === "Invoice Sent" && enabled) {
          const { data: existing } = await supabase
            .from('invoices')
            .select('id, invoice_number')
            .eq('order_id', orderId)
            .neq('status', 'cancelled')
            .limit(1);
          syncResult = (existing || []).map((i: any) => ({ synced_invoice_id: i.id, synced_invoice_number: i.invoice_number }));
        } else {
          const rpcNextReminder = newInvoiceStatus === 'sent'
            ? await nextReminderForOrder(orderId)
            : null;
          console.log(`📄 Syncing invoice for order ${orderId} to "${newInvoiceStatus}" via RPC`);
          const res = await supabase.rpc('sync_invoice_status_by_order', {
            p_order_id: orderId,
            p_status: newInvoiceStatus,
            p_next_reminder_at: rpcNextReminder
          });
          syncResult = res.data as any[] | null;
          rpcError = res.error;
        }

        if (rpcError) {
          console.error('📄 Invoice sync RPC error:', rpcError);
        } else if (syncResult && syncResult.length > 0) {
          console.log(`📄 Synced invoice ${syncResult[0].synced_invoice_number} to "${newInvoiceStatus}"`);
          invoiceSyncResult = { invoiceSynced: true, invoiceAction: 'updated', invoiceNumber: syncResult[0].synced_invoice_number };
        } else if (enabled) {
          console.log(`📄 No linked invoice found for order ${orderId}, auto-creating...`);
          
          const clients = await InvoiceService.getClients();
          const locale = orderLocale(currentOrder);
          let clientId = resolveOrderClient(clients, currentOrder);

          if (!clientId) {
            const newClient = await InvoiceService.createClient({
              name: currentOrder.company_name,
              email: currentOrder.contact_email || `${currentOrder.company_name.toLowerCase().replace(/\s+/g, '')}@company.com`,
              address: currentOrder.company_address || '',
              phone: currentOrder.contact_phone || '',
              country: locale.country,
            } as any);
            clientId = newClient.id;
          }

          let lineItems: Array<{ item_description: string; quantity: number; unit_price: number; unit: string; vat_rate: number; discount_rate: number }> = [];
          
          if (currentOrder.inventory_items) {
            try {
              const inventoryItems = JSON.parse(currentOrder.inventory_items);
              if (Array.isArray(inventoryItems) && inventoryItems.length > 0) {
                lineItems = inventoryItems.map((item: any) => ({
                  item_description: item.name,
                  quantity: item.quantity,
                  unit_price: item.unitPrice,
                  unit: item.unit || 'pcs',
                  vat_rate: 0,
                  discount_rate: 0
                }));
              }
            } catch (parseError) {
              console.error("Error parsing inventory items:", parseError);
            }
          }

          if (lineItems.length === 0) {
            lineItems = [{
              item_description: currentOrder.description || 'Service provided',
              quantity: 1,
              unit_price: currentOrder.price || 0,
              unit: 'pcs',
              vat_rate: 0,
              discount_rate: 0
            }];
          }

          const invoiceData: any = {
            client_id: clientId,
            issue_date: new Date().toISOString().split('T')[0],
            due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            currency: currentOrder.currency || 'EUR',
            payment_terms: 'Net 30',
            notes: '',
            internal_notes: `Automatically generated from order ${orderId}`,
            language: locale.language,
            ...(locale.country ? { bill_to_country: locale.country } : {}),
            line_items: lineItems
          };

          const resolvedClient = clients.find(c => c.id === clientId);
          const auditCtx = {
            source: 'order_status_toggle' as const,
            order_id: orderId,
            order_company_name: currentOrder.company_name,
            order_contact_email: currentOrder.contact_email,
            order_price: currentOrder.price,
            order_currency: currentOrder.currency,
            client_name: resolvedClient?.name || currentOrder.company_name,
          };

          let newInvoice;
          try {
            newInvoice = await InvoiceService.createInvoice(invoiceData, undefined, undefined, auditCtx);
          } catch (createErr) {
            const { InvoiceAuditService } = await import('./invoiceAuditService');
            void InvoiceAuditService.logError(createErr, {
              ...auditCtx,
              client_id: clientId,
              metadata: { phase: 'auto_create_on_status_toggle', target_status: newInvoiceStatus },
            });
            throw createErr;
          }
          
          // "Invoice Sent" creates a Draft; it becomes Sent only when actually emailed.
          const invoiceStatus = status === "Invoice Sent" ? "draft" : "paid";


          // order_id is now set at invoice insert-time (enforced by DB unique index).
          
          // Then sync status via RPC to bypass RLS
          const newRpcNextReminder = null; // Draft/paid invoices get no reminders
          console.log(`📄 Syncing new invoice ${newInvoice.id} to status "${invoiceStatus}" via RPC`);
          const { error: newRpcError } = await supabase.rpc('sync_invoice_status', {
            p_invoice_id: newInvoice.id,
            p_status: invoiceStatus,
            p_next_reminder_at: newRpcNextReminder
          });
          
          if (newRpcError) {
            console.error('📄 New invoice sync RPC error:', newRpcError);
          } else {
            console.log(`📄 Auto-created invoice ${newInvoice.invoice_number} for order ${orderId}, status: ${invoiceStatus}`);
          }
          invoiceSyncResult = { invoiceSynced: true, invoiceAction: 'created', invoiceNumber: newInvoice.invoice_number };
        }
      } catch (invoiceSyncError) {
        console.error('Error syncing/creating invoice:', invoiceSyncError);
      }
    }

    // (invoiceSyncResult will be returned at end of method)

    // Send notification to linked client only if explicitly opted in
    console.log('📧 Client notification check:', { 
      enabled, 
      sendToClient,
      client_id: currentOrder.client_id, 
      contact_email: currentOrder.contact_email,
      willSend: sendToClient && enabled && (currentOrder.client_id || currentOrder.contact_email)
    });
    if (sendToClient && enabled && (currentOrder.client_id || currentOrder.contact_email)) {
      try {
        const { ClientNotificationService } = await import('./clientNotificationService');
        
        // Get previous statuses to determine old status
        const previousStatuses = this.getActiveStatuses(currentOrder);
        const oldStatus = previousStatuses.length > 0 
          ? previousStatuses.filter(s => s !== status)[0] || null 
          : null;

        console.log('📧 Invoking client status notification:', { orderId, oldStatus, newStatus: status, hasCustomMessage: !!customMessage });
        const result = await ClientNotificationService.notifyClientStatusChange({
          orderId: orderId,
          oldStatus: oldStatus,
          newStatus: status,
          changedBy: {
            id: user.id,
            name: user.user_metadata?.full_name || user.email || 'Unknown'
          },
          customMessage
        });
        console.log('📧 Client notification result:', result);
      } catch (clientError) {
        console.error('📧 Error sending client status notification:', clientError);
        // Don't block status update if client notification fails
      }
    }

    // Send "Service Delivered" formal email when Resolved is enabled (only if client notification opted in)
    if (sendToClient && enabled && status === 'Resolved' && currentOrder.contact_email) {
      try {
        await supabase.functions.invoke('send-service-delivered-notification', {
          body: {
            orderId,
            changedBy: {
              id: user.id,
              name: user.user_metadata?.full_name || user.email || 'Unknown'
            },
            customMessage
          }
        });
        console.log('Service delivered notification sent for order:', orderId);
      } catch (serviceDeliveredError) {
        console.error('Error sending service delivered notification:', serviceDeliveredError);
      }
    }

    // Auto-send Google review request when order is BOTH Resolved AND Invoice Paid.
    // Idempotency is enforced server-side via orders.review_request_sent_at.
    if (enabled && (status === 'Resolved' || status === 'Invoice Paid')) {
      try {
        const { data: freshOrder } = await supabase
          .from('orders')
          .select('status_resolved, status_invoice_paid, review_request_sent_at, contact_email')
          .eq('id', orderId)
          .maybeSingle();

        if (
          freshOrder?.status_resolved &&
          freshOrder?.status_invoice_paid &&
          !freshOrder?.review_request_sent_at &&
          freshOrder?.contact_email
        ) {
          // Direct fire-and-forget invoke (NOT through the 8s queue), so the
          // review email isn't trapped behind the 12-recipient status-change blast.
          supabase.functions
            .invoke('send-review-request', { body: { orderId } })
            .then((r) => console.log('⭐ Review request invoke result', r))
            .catch((e) => console.error('Review request invoke failed', e));
          console.log('⭐ Triggered Google review request for order', orderId);
        }
      } catch (reviewErr) {
        console.error('Error enqueuing review request:', reviewErr);
      }
    }

    return invoiceSyncResult;
  }

  // Get all active statuses for an order
  static getActiveStatuses(order: Order): OrderStatus[] {
    const statuses: OrderStatus[] = [];
    
    if (order.status_created) statuses.push('Created');
    if (order.status_in_progress) statuses.push('In Progress');
    if (order.status_complaint) statuses.push('Complaint');
    if (order.status_invoice_sent) statuses.push('Invoice Sent');
    if (order.status_invoice_paid) statuses.push('Invoice Paid');
    if (order.status_resolved) statuses.push('Resolved');
    if (order.status_cancelled) statuses.push('Cancelled');
    if (order.status_deleted) statuses.push('Deleted');
    if (order.status_review) statuses.push('Review');
    if (order.status_facebook) statuses.push('Facebook');
    if (order.status_instagram) statuses.push('Instagram');
    if (order.status_trustpilot) statuses.push('Trustpilot');
    if (order.status_trustpilot_deletion) statuses.push('Trustpilot Deletion');
    if (order.status_google_deletion) statuses.push('Google Deletion');
    
    return statuses;
  }

  // Send order update notification emails
  static async sendOrderUpdateEmails(orderData: Order): Promise<void> {
    try {
      console.log('Sending order update notification emails for:', orderData.company_name);
      
      // Get email recipients - fallback to default emails if secret not available
      const defaultEmails = 'angelina@abmedia-team.com,service@team-abmedia.com,thomas.thomasklein@gmail.com,invoice@mediaamarketing.com,jungabmedia@gmail.com,wolfabmedia@gmail.com,marcusabmedia@gmail.com,paulkatz.abmedia@gmail.com,ajosesales36@gmail.com,georgabmediateam@gmail.com,johan@team-abmedia.com,Ikram@team-abmedia.com';
      const emails = defaultEmails.split(',').map(email => email.trim()).filter(email => email);
      
      // Get inventory items if they exist
      let selectedInventoryItems = [];
      if (orderData.inventory_items) {
        try {
          selectedInventoryItems = JSON.parse(orderData.inventory_items as string);
        } catch (error) {
          console.error('Error parsing inventory items:', error);
        }
      }

      const { error } = await supabase.functions.invoke('send-order-confirmation', {
        body: {
          orderData: {
            ...orderData,
            isUpdate: true // Flag to indicate this is an update notification
          },
          emails,
          assignedToName: orderData.assigned_to_name || 'Unassigned',
          selectedInventoryItems
        }
      });

      if (error) {
        console.error('Error calling send-order-confirmation function:', error);
        throw error;
      }

      console.log('Order update notification emails sent successfully');
    } catch (error) {
      console.error('Failed to send order update emails:', error);
      throw error;
    }
  }

  // New method to log order activities in audit logs
  static async logOrderActivity(orderId: string, action: string, details: string): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('order_audit_logs')
        .insert({
          order_id: orderId,
          actor_id: user?.id || null,
          action: action,
          details: details
        });

      if (error) {
        console.error('Error logging order activity:', error);
      }
    } catch (error) {
      console.error('Failed to log order activity:', error);
    }
  }
}
