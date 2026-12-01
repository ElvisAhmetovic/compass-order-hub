export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      achievement_definitions: {
        Row: {
          category: string
          created_at: string | null
          criteria: NonNullable<Json>
          description: string
          icon: string
          id: string
          name: string
          points: number | null
          tier: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string | null
          criteria: NonNullable<Json>
          description: string
          icon: string
          id: string
          name: string
          points?: number | null
          tier: string
        }
        Update: {
          category?: string
          created_at?: string | null
          criteria?: NonNullable<Json>
          description?: string
          icon?: string
          id?: string
          name?: string
          points?: number | null
          tier?: string
        }
        Relationships: []
      }
      app_users: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id?: string
          role?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          role?: string
        }
        Relationships: []
      }
      assistant_actions: {
        Row: {
          args: NonNullable<Json>
          confirmed_by: string | null
          created_at: string
          id: string
          result: Json | null
          status: string
          summary: string
          thread_id: string
          tool: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          args?: NonNullable<Json>
          confirmed_by?: string | null
          created_at?: string
          id?: string
          result?: Json | null
          status?: string
          summary?: string
          thread_id: string
          tool: string
          updated_at?: string
          user_id: string
        }
        Update: {
          args?: NonNullable<Json>
          confirmed_by?: string | null
          created_at?: string
          id?: string
          result?: Json | null
          status?: string
          summary?: string
          thread_id?: string
          tool?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assistant_actions_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "assistant_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      assistant_knowledge: {
        Row: {
          active: boolean
          content: string
          created_at: string
          created_by: string | null
          created_by_name: string | null
          id: string
          kind: string
          source: string
          source_thread_id: string | null
          topic: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          content: string
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          id?: string
          kind?: string
          source?: string
          source_thread_id?: string | null
          topic?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          content?: string
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          id?: string
          kind?: string
          source?: string
          source_thread_id?: string | null
          topic?: string
          updated_at?: string
        }
        Relationships: []
      }
      assistant_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          parts: NonNullable<Json>
          role: string
          thread_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          id?: string
          parts?: NonNullable<Json>
          role: string
          thread_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          parts?: NonNullable<Json>
          role?: string
          thread_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assistant_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "assistant_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      assistant_threads: {
        Row: {
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      background_templates: {
        Row: {
          background_image: string
          created_at: string
          global_font_settings: NonNullable<Json>
          height: number
          id: string
          name: string
          updated_at: string
          user_id: string
          width: number
        }
        ComputedFields: never
        Insert: {
          background_image: string
          created_at?: string
          global_font_settings?: NonNullable<Json>
          height?: number
          id?: string
          name: string
          updated_at?: string
          user_id: string
          width?: number
        }
        Update: {
          background_image?: string
          created_at?: string
          global_font_settings?: NonNullable<Json>
          height?: number
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
          width?: number
        }
        Relationships: []
      }
      calendar_events: {
        Row: {
          attendees: string[] | null
          created_at: string
          created_by: string
          created_by_name: string
          description: string | null
          end_date: string
          id: string
          location: string | null
          order_id: string | null
          start_date: string
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attendees?: string[] | null
          created_at?: string
          created_by: string
          created_by_name: string
          description?: string | null
          end_date: string
          id?: string
          location?: string | null
          order_id?: string | null
          start_date: string
          title: string
          type?: string
          updated_at?: string
        }
        Update: {
          attendees?: string[] | null
          created_at?: string
          created_by?: string
          created_by_name?: string
          description?: string | null
          end_date?: string
          id?: string
          location?: string | null
          order_id?: string | null
          start_date?: string
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      channels: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          name: string
          order_id: string | null
          participants: string[] | null
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name: string
          order_id?: string | null
          participants?: string[] | null
          type?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name?: string
          order_id?: string | null
          participants?: string[] | null
          type?: string
        }
        Relationships: []
      }
      client_email_logs: {
        Row: {
          company_name: string
          contact_phone: string | null
          created_at: string | null
          currency: string | null
          custom_message: string | null
          email_subject: string | null
          id: string
          invoice_number: string | null
          order_id: string
          order_price: number | null
          sent_by: string | null
          sent_by_name: string
          sent_to: string
          team_emails_sent: number | null
          template_name: string | null
        }
        ComputedFields: never
        Insert: {
          company_name: string
          contact_phone?: string | null
          created_at?: string | null
          currency?: string | null
          custom_message?: string | null
          email_subject?: string | null
          id?: string
          invoice_number?: string | null
          order_id: string
          order_price?: number | null
          sent_by?: string | null
          sent_by_name: string
          sent_to: string
          team_emails_sent?: number | null
          template_name?: string | null
        }
        Update: {
          company_name?: string
          contact_phone?: string | null
          created_at?: string | null
          currency?: string | null
          custom_message?: string | null
          email_subject?: string | null
          id?: string
          invoice_number?: string | null
          order_id?: string
          order_price?: number | null
          sent_by?: string | null
          sent_by_name?: string
          sent_to?: string
          team_emails_sent?: number | null
          template_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_email_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "client_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_email_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      client_portal_activity: {
        Row: {
          created_at: string
          details: NonNullable<Json>
          event: string
          id: string
          user_email: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: NonNullable<Json>
          event: string
          id?: string
          user_email?: string | null
          user_id?: string
        }
        Update: {
          created_at?: string
          details?: NonNullable<Json>
          event?: string
          id?: string
          user_email?: string | null
          user_id?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          address: string | null
          auto_reminders_enabled: boolean
          city: string | null
          contact_person: string | null
          country: string | null
          created_at: string
          email: string
          id: string
          name: string
          notes: string | null
          notes_updated_at: string | null
          notes_updated_by: string | null
          phone: string | null
          tax_id: string | null
          updated_at: string
          user_id: string | null
          vat_id: string | null
          zip_code: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          auto_reminders_enabled?: boolean
          city?: string | null
          contact_person?: string | null
          country?: string | null
          created_at?: string
          email: string
          id?: string
          name: string
          notes?: string | null
          notes_updated_at?: string | null
          notes_updated_by?: string | null
          phone?: string | null
          tax_id?: string | null
          updated_at?: string
          user_id?: string | null
          vat_id?: string | null
          zip_code?: string | null
        }
        Update: {
          address?: string | null
          auto_reminders_enabled?: boolean
          city?: string | null
          contact_person?: string | null
          country?: string | null
          created_at?: string
          email?: string
          id?: string
          name?: string
          notes?: string | null
          notes_updated_at?: string | null
          notes_updated_by?: string | null
          phone?: string | null
          tax_id?: string | null
          updated_at?: string
          user_id?: string | null
          vat_id?: string | null
          zip_code?: string | null
        }
        Relationships: []
      }
      comments: {
        Row: {
          author: string
          content: string
          created_at: string | null
          id: string
          order_id: string
        }
        ComputedFields: never
        Insert: {
          author: string
          content: string
          created_at?: string | null
          id?: string
          order_id: string
        }
        Update: {
          author?: string
          content?: string
          created_at?: string | null
          id?: string
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "client_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          address: string | null
          client_user_id: string | null
          contact_person: string
          created_at: string
          email: string
          id: string
          map_link: string | null
          name: string
          phone: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          client_user_id?: string | null
          contact_person: string
          created_at?: string
          email: string
          id?: string
          map_link?: string | null
          name: string
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          client_user_id?: string | null
          contact_person?: string
          created_at?: string
          email?: string
          id?: string
          map_link?: string | null
          name?: string
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      company_settings: {
        Row: {
          account_holder: string | null
          account_number: string | null
          bank_code: string | null
          bic: string | null
          city: string | null
          contact_person: string | null
          country: string | null
          created_at: string
          director: string | null
          email: string | null
          fax: string | null
          iban: string | null
          id: string
          logo: string | null
          name: string
          payment_method: string | null
          phone: string | null
          postal: string | null
          registration_number: string | null
          street: string | null
          tax_number: string | null
          updated_at: string
          user_id: string | null
          vat_id: string | null
          website: string | null
          wise: boolean | null
        }
        ComputedFields: never
        Insert: {
          account_holder?: string | null
          account_number?: string | null
          bank_code?: string | null
          bic?: string | null
          city?: string | null
          contact_person?: string | null
          country?: string | null
          created_at?: string
          director?: string | null
          email?: string | null
          fax?: string | null
          iban?: string | null
          id?: string
          logo?: string | null
          name: string
          payment_method?: string | null
          phone?: string | null
          postal?: string | null
          registration_number?: string | null
          street?: string | null
          tax_number?: string | null
          updated_at?: string
          user_id?: string | null
          vat_id?: string | null
          website?: string | null
          wise?: boolean | null
        }
        Update: {
          account_holder?: string | null
          account_number?: string | null
          bank_code?: string | null
          bic?: string | null
          city?: string | null
          contact_person?: string | null
          country?: string | null
          created_at?: string
          director?: string | null
          email?: string | null
          fax?: string | null
          iban?: string | null
          id?: string
          logo?: string | null
          name?: string
          payment_method?: string | null
          phone?: string | null
          postal?: string | null
          registration_number?: string | null
          street?: string | null
          tax_number?: string | null
          updated_at?: string
          user_id?: string | null
          vat_id?: string | null
          website?: string | null
          wise?: boolean | null
        }
        Relationships: []
      }
      customer_tickets: {
        Row: {
          assigned_client_email: string | null
          assigned_client_id: string | null
          assigned_client_name: string | null
          client_email: string
          client_name: string | null
          client_subject: string | null
          company_name: string | null
          created_at: string
          id: string
          message: string | null
          notes: string | null
          order_id: string | null
          outreach_reply_id: string | null
          status: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          assigned_client_email?: string | null
          assigned_client_id?: string | null
          assigned_client_name?: string | null
          client_email: string
          client_name?: string | null
          client_subject?: string | null
          company_name?: string | null
          created_at?: string
          id?: string
          message?: string | null
          notes?: string | null
          order_id?: string | null
          outreach_reply_id?: string | null
          status?: string
          subject?: string
        }
        Update: {
          assigned_client_email?: string | null
          assigned_client_id?: string | null
          assigned_client_name?: string | null
          client_email?: string
          client_name?: string | null
          client_subject?: string | null
          company_name?: string | null
          created_at?: string
          id?: string
          message?: string | null
          notes?: string | null
          order_id?: string | null
          outreach_reply_id?: string | null
          status?: string
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_tickets_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "client_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_tickets_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_tickets_outreach_reply_id_fkey"
            columns: ["outreach_reply_id"]
            isOneToOne: true
            referencedRelation: "outreach_replies"
            referencedColumns: ["id"]
          },
        ]
      }
      email_templates: {
        Row: {
          body: string
          created_at: string | null
          id: string
          is_default: boolean | null
          name: string
          subject: string
          type: string
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string | null
          id?: string
          is_default?: boolean | null
          name: string
          subject: string
          type?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string | null
          id?: string
          is_default?: boolean | null
          name?: string
          subject?: string
          type?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      file_attachments: {
        Row: {
          created_at: string
          file_name: string
          file_size: number | null
          file_type: string
          file_url: string
          id: string
          message_id: string | null
          order_id: string | null
          reminder_id: string | null
          task_id: string | null
          uploaded_by: string
          uploaded_by_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_size?: number | null
          file_type: string
          file_url: string
          id?: string
          message_id?: string | null
          order_id?: string | null
          reminder_id?: string | null
          task_id?: string | null
          uploaded_by: string
          uploaded_by_name: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size?: number | null
          file_type?: string
          file_url?: string
          id?: string
          message_id?: string | null
          order_id?: string | null
          reminder_id?: string | null
          task_id?: string | null
          uploaded_by?: string
          uploaded_by_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "file_attachments_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "file_attachments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "client_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "file_attachments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "file_attachments_reminder_id_fkey"
            columns: ["reminder_id"]
            isOneToOne: false
            referencedRelation: "follow_up_reminders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "file_attachments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      follow_up_reminders: {
        Row: {
          assignee_email: string
          assignee_name: string | null
          company_name: string
          contact_phone: string | null
          created_at: string
          created_by: string | null
          created_by_name: string | null
          id: string
          note: string
          remind_at: string
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          assignee_email: string
          assignee_name?: string | null
          company_name: string
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          id?: string
          note: string
          remind_at: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          assignee_email?: string
          assignee_name?: string | null
          company_name?: string
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          id?: string
          note?: string
          remind_at?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: []
      }
      inventory_items: {
        Row: {
          buying_price: string | null
          buying_price_gross: string | null
          category: string
          created_at: string
          description: string | null
          id: string
          internal_note: string | null
          last_booking: string | null
          name: string
          price: string
          price_gross: string | null
          stock: number
          unit: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          buying_price?: string | null
          buying_price_gross?: string | null
          category: string
          created_at?: string
          description?: string | null
          id: string
          internal_note?: string | null
          last_booking?: string | null
          name: string
          price: string
          price_gross?: string | null
          stock?: number
          unit?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          buying_price?: string | null
          buying_price_gross?: string | null
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          internal_note?: string | null
          last_booking?: string | null
          name?: string
          price?: string
          price_gross?: string | null
          stock?: number
          unit?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      invoice_audit_logs: {
        Row: {
          actor_email: string | null
          actor_name: string | null
          actor_role: string | null
          actor_user_id: string | null
          attempt_number: number
          client_id: string | null
          client_name: string | null
          created_at: string
          error_code: string | null
          error_message: string | null
          id: string
          invoice_id: string | null
          invoice_number: string | null
          metadata: Json | null
          order_company_name: string | null
          order_contact_email: string | null
          order_currency: string | null
          order_id: string | null
          order_price: number | null
          outcome: string
          source: string | null
        }
        ComputedFields: never
        Insert: {
          actor_email?: string | null
          actor_name?: string | null
          actor_role?: string | null
          actor_user_id?: string | null
          attempt_number?: number
          client_id?: string | null
          client_name?: string | null
          created_at?: string
          error_code?: string | null
          error_message?: string | null
          id?: string
          invoice_id?: string | null
          invoice_number?: string | null
          metadata?: Json | null
          order_company_name?: string | null
          order_contact_email?: string | null
          order_currency?: string | null
          order_id?: string | null
          order_price?: number | null
          outcome: string
          source?: string | null
        }
        Update: {
          actor_email?: string | null
          actor_name?: string | null
          actor_role?: string | null
          actor_user_id?: string | null
          attempt_number?: number
          client_id?: string | null
          client_name?: string | null
          created_at?: string
          error_code?: string | null
          error_message?: string | null
          id?: string
          invoice_id?: string | null
          invoice_number?: string | null
          metadata?: Json | null
          order_company_name?: string | null
          order_contact_email?: string | null
          order_currency?: string | null
          order_id?: string | null
          order_price?: number | null
          outcome?: string
          source?: string | null
        }
        Relationships: []
      }
      invoice_line_items: {
        Row: {
          created_at: string
          discount_rate: number
          id: string
          invoice_id: string
          item_description: string
          line_total: number
          quantity: number
          unit: string | null
          unit_price: number
          updated_at: string
          vat_rate: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discount_rate?: number
          id?: string
          invoice_id: string
          item_description: string
          line_total?: number
          quantity?: number
          unit?: string | null
          unit_price?: number
          updated_at?: string
          vat_rate?: number
        }
        Update: {
          created_at?: string
          discount_rate?: number
          id?: string
          invoice_id?: string
          item_description?: string
          line_total?: number
          quantity?: number
          unit?: string | null
          unit_price?: number
          updated_at?: string
          vat_rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_line_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_payment_reminders: {
        Row: {
          created_at: string
          id: string
          invoice_id: string
          order_id: string
          reminder_number: number
          sent_at: string
          sent_to_client: string | null
          sent_to_team: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invoice_id: string
          order_id: string
          reminder_number?: number
          sent_at?: string
          sent_to_client?: string | null
          sent_to_team?: boolean | null
        }
        Update: {
          created_at?: string
          id?: string
          invoice_id?: string
          order_id?: string
          reminder_number?: number
          sent_at?: string
          sent_to_client?: string | null
          sent_to_team?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "invoice_payment_reminders_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_sequences: {
        Row: {
          created_at: string
          id: string
          last_sequence: number
          prefix: string
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_sequence?: number
          prefix?: string
          updated_at?: string
          year: number
        }
        Update: {
          created_at?: string
          id?: string
          last_sequence?: number
          prefix?: string
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      invoices: {
        Row: {
          auto_cancelled_by_order: boolean
          bill_to_address: string | null
          bill_to_city: string | null
          bill_to_country: string | null
          bill_to_email: string | null
          bill_to_name: string | null
          bill_to_zip_code: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          cc_emails: string[]
          client_id: string
          created_at: string
          currency: string
          custom_terms: string | null
          due_date: string
          id: string
          internal_notes: string | null
          invoice_number: string
          issue_date: string
          language: string | null
          last_reminder_sent_at: string | null
          net_amount: number
          next_reminder_at: string | null
          notes: string | null
          order_id: string | null
          paid_at: string | null
          payment_terms: string | null
          proposal_id: string | null
          reminder_count: number
          reminder_interval_hours: number | null
          reminders_paused: boolean
          service_date: string | null
          service_period_end: string | null
          status: string
          stripe_payment_link: string | null
          total_amount: number
          updated_at: string
          user_id: string
          vat_amount: number
          vat_enabled: boolean
          vat_rate_default: number
        }
        ComputedFields: never
        Insert: {
          auto_cancelled_by_order?: boolean
          bill_to_address?: string | null
          bill_to_city?: string | null
          bill_to_country?: string | null
          bill_to_email?: string | null
          bill_to_name?: string | null
          bill_to_zip_code?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          cc_emails?: string[]
          client_id: string
          created_at?: string
          currency?: string
          custom_terms?: string | null
          due_date: string
          id?: string
          internal_notes?: string | null
          invoice_number: string
          issue_date?: string
          language?: string | null
          last_reminder_sent_at?: string | null
          net_amount?: number
          next_reminder_at?: string | null
          notes?: string | null
          order_id?: string | null
          paid_at?: string | null
          payment_terms?: string | null
          proposal_id?: string | null
          reminder_count?: number
          reminder_interval_hours?: number | null
          reminders_paused?: boolean
          service_date?: string | null
          service_period_end?: string | null
          status?: string
          stripe_payment_link?: string | null
          total_amount?: number
          updated_at?: string
          user_id: string
          vat_amount?: number
          vat_enabled?: boolean
          vat_rate_default?: number
        }
        Update: {
          auto_cancelled_by_order?: boolean
          bill_to_address?: string | null
          bill_to_city?: string | null
          bill_to_country?: string | null
          bill_to_email?: string | null
          bill_to_name?: string | null
          bill_to_zip_code?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          cc_emails?: string[]
          client_id?: string
          created_at?: string
          currency?: string
          custom_terms?: string | null
          due_date?: string
          id?: string
          internal_notes?: string | null
          invoice_number?: string
          issue_date?: string
          language?: string | null
          last_reminder_sent_at?: string | null
          net_amount?: number
          next_reminder_at?: string | null
          notes?: string | null
          order_id?: string | null
          paid_at?: string | null
          payment_terms?: string | null
          proposal_id?: string | null
          reminder_count?: number
          reminder_interval_hours?: number | null
          reminders_paused?: boolean
          service_date?: string | null
          service_period_end?: string | null
          status?: string
          stripe_payment_link?: string | null
          total_amount?: number
          updated_at?: string
          user_id?: string
          vat_amount?: number
          vat_enabled?: boolean
          vat_rate_default?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoices_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "client_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          channel_id: string | null
          content: string
          created_at: string
          file_name: string | null
          file_type: string | null
          file_url: string | null
          id: string
          order_id: string | null
          reply_to: string | null
          sender_id: string
          sender_name: string
          sender_role: string
        }
        ComputedFields: never
        Insert: {
          channel_id?: string | null
          content: string
          created_at?: string
          file_name?: string | null
          file_type?: string | null
          file_url?: string | null
          id?: string
          order_id?: string | null
          reply_to?: string | null
          sender_id: string
          sender_name: string
          sender_role: string
        }
        Update: {
          channel_id?: string | null
          content?: string
          created_at?: string
          file_name?: string | null
          file_type?: string | null
          file_url?: string | null
          id?: string
          order_id?: string | null
          reply_to?: string | null
          sender_id?: string
          sender_name?: string
          sender_role?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_reply_to_fkey"
            columns: ["reply_to"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      monthly_billing_daily_locks: {
        Row: {
          created_at: string
          run_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          run_date: string
        }
        Update: {
          created_at?: string
          run_date?: string
        }
        Relationships: []
      }
      monthly_contracts: {
        Row: {
          assigned_to: string | null
          assigned_to_name: string | null
          billing_frequency: number
          cancel_at: string | null
          client_email: string
          client_name: string
          company_address: string | null
          company_link: string | null
          contact_phone: string | null
          created_at: string
          created_by: string | null
          currency: string
          current_period_end: string | null
          description: string | null
          duration_months: number
          id: string
          internal_notes: string | null
          inventory_items: string | null
          monthly_amount: number
          offer_id: string | null
          order_id: string | null
          payment_method: string
          priority: string | null
          renewal_notified_at: string | null
          start_date: string
          status: string
          stopped_at: string | null
          stopped_reason: string | null
          stripe_checkout_created_at: string | null
          stripe_checkout_expired_at: string | null
          stripe_checkout_url: string | null
          stripe_customer_id: string | null
          stripe_ends_at: string | null
          stripe_link_sent_at: string | null
          stripe_product_description: string | null
          stripe_product_name: string | null
          stripe_status: string | null
          stripe_subscription_id: string | null
          total_value: number
          updated_at: string
          vat_enabled: boolean | null
          vat_rate: number | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          assigned_to_name?: string | null
          billing_frequency?: number
          cancel_at?: string | null
          client_email: string
          client_name: string
          company_address?: string | null
          company_link?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          current_period_end?: string | null
          description?: string | null
          duration_months?: number
          id?: string
          internal_notes?: string | null
          inventory_items?: string | null
          monthly_amount: number
          offer_id?: string | null
          order_id?: string | null
          payment_method?: string
          priority?: string | null
          renewal_notified_at?: string | null
          start_date: string
          status?: string
          stopped_at?: string | null
          stopped_reason?: string | null
          stripe_checkout_created_at?: string | null
          stripe_checkout_expired_at?: string | null
          stripe_checkout_url?: string | null
          stripe_customer_id?: string | null
          stripe_ends_at?: string | null
          stripe_link_sent_at?: string | null
          stripe_product_description?: string | null
          stripe_product_name?: string | null
          stripe_status?: string | null
          stripe_subscription_id?: string | null
          total_value: number
          updated_at?: string
          vat_enabled?: boolean | null
          vat_rate?: number | null
          website?: string | null
        }
        Update: {
          assigned_to?: string | null
          assigned_to_name?: string | null
          billing_frequency?: number
          cancel_at?: string | null
          client_email?: string
          client_name?: string
          company_address?: string | null
          company_link?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          current_period_end?: string | null
          description?: string | null
          duration_months?: number
          id?: string
          internal_notes?: string | null
          inventory_items?: string | null
          monthly_amount?: number
          offer_id?: string | null
          order_id?: string | null
          payment_method?: string
          priority?: string | null
          renewal_notified_at?: string | null
          start_date?: string
          status?: string
          stopped_at?: string | null
          stopped_reason?: string | null
          stripe_checkout_created_at?: string | null
          stripe_checkout_expired_at?: string | null
          stripe_checkout_url?: string | null
          stripe_customer_id?: string | null
          stripe_ends_at?: string | null
          stripe_link_sent_at?: string | null
          stripe_product_description?: string | null
          stripe_product_name?: string | null
          stripe_status?: string | null
          stripe_subscription_id?: string | null
          total_value?: number
          updated_at?: string
          vat_enabled?: boolean | null
          vat_rate?: number | null
          website?: string | null
        }
        Relationships: []
      }
      monthly_cron_contract_results: {
        Row: {
          client_name: string | null
          contract_id: string | null
          created_at: string
          error_detail: string | null
          id: string
          invoice_id: string | null
          month_label: string | null
          reason: string | null
          run_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          client_name?: string | null
          contract_id?: string | null
          created_at?: string
          error_detail?: string | null
          id?: string
          invoice_id?: string | null
          month_label?: string | null
          reason?: string | null
          run_id: string
          status: string
        }
        Update: {
          client_name?: string | null
          contract_id?: string | null
          created_at?: string
          error_detail?: string | null
          id?: string
          invoice_id?: string | null
          month_label?: string | null
          reason?: string | null
          run_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "monthly_cron_contract_results_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "monthly_cron_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      monthly_cron_runs: {
        Row: {
          client_emails_sent: number
          contracts_total: number
          created_at: string
          errors_count: number
          finished_at: string | null
          id: string
          invoices_created: number
          notes: string | null
          processed: number
          started_at: string
          status: string
          team_emails_sent: number
          trigger: string
        }
        ComputedFields: never
        Insert: {
          client_emails_sent?: number
          contracts_total?: number
          created_at?: string
          errors_count?: number
          finished_at?: string | null
          id?: string
          invoices_created?: number
          notes?: string | null
          processed?: number
          started_at?: string
          status?: string
          team_emails_sent?: number
          trigger?: string
        }
        Update: {
          client_emails_sent?: number
          contracts_total?: number
          created_at?: string
          errors_count?: number
          finished_at?: string | null
          id?: string
          invoices_created?: number
          notes?: string | null
          processed?: number
          started_at?: string
          status?: string
          team_emails_sent?: number
          trigger?: string
        }
        Relationships: []
      }
      monthly_installments: {
        Row: {
          amount: number
          client_email: string | null
          client_name: string | null
          contract_id: string
          created_at: string
          currency: string
          due_date: string
          email_sent: boolean
          email_sent_at: string | null
          id: string
          invoice_id: string | null
          month_label: string
          month_number: number
          paid_at: string | null
          payment_status: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          client_email?: string | null
          client_name?: string | null
          contract_id: string
          created_at?: string
          currency?: string
          due_date: string
          email_sent?: boolean
          email_sent_at?: string | null
          id?: string
          invoice_id?: string | null
          month_label: string
          month_number: number
          paid_at?: string | null
          payment_status?: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          amount?: number
          client_email?: string | null
          client_name?: string | null
          contract_id?: string
          created_at?: string
          currency?: string
          due_date?: string
          email_sent?: boolean
          email_sent_at?: string | null
          id?: string
          invoice_id?: string | null
          month_label?: string
          month_number?: number
          paid_at?: string | null
          payment_status?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "monthly_installments_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "monthly_contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "monthly_installments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_logs: {
        Row: {
          changed_by_id: string | null
          changed_by_name: string
          created_at: string
          email_error: string | null
          email_sent: boolean
          email_subject: string
          id: string
          new_status: string | null
          old_status: string | null
          order_id: string
          recipient_emails: string[]
          sent_at: string | null
          status_change: string
        }
        ComputedFields: never
        Insert: {
          changed_by_id?: string | null
          changed_by_name: string
          created_at?: string
          email_error?: string | null
          email_sent?: boolean
          email_subject: string
          id?: string
          new_status?: string | null
          old_status?: string | null
          order_id: string
          recipient_emails: string[]
          sent_at?: string | null
          status_change: string
        }
        Update: {
          changed_by_id?: string | null
          changed_by_name?: string
          created_at?: string
          email_error?: string | null
          email_sent?: boolean
          email_subject?: string
          id?: string
          new_status?: string | null
          old_status?: string | null
          order_id?: string
          recipient_emails?: string[]
          sent_at?: string | null
          status_change?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "client_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_settings: {
        Row: {
          created_at: string
          enabled: boolean
          id: string
          notify_on_status_cancelled: boolean
          notify_on_status_complaint: boolean
          notify_on_status_created: boolean
          notify_on_status_deleted: boolean
          notify_on_status_facebook: boolean
          notify_on_status_google_deletion: boolean
          notify_on_status_in_progress: boolean
          notify_on_status_instagram: boolean
          notify_on_status_invoice_paid: boolean
          notify_on_status_invoice_sent: boolean
          notify_on_status_resolved: boolean
          notify_on_status_review: boolean
          notify_on_status_trustpilot: boolean
          notify_on_status_trustpilot_deletion: boolean
          recipient_emails: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          id?: string
          notify_on_status_cancelled?: boolean
          notify_on_status_complaint?: boolean
          notify_on_status_created?: boolean
          notify_on_status_deleted?: boolean
          notify_on_status_facebook?: boolean
          notify_on_status_google_deletion?: boolean
          notify_on_status_in_progress?: boolean
          notify_on_status_instagram?: boolean
          notify_on_status_invoice_paid?: boolean
          notify_on_status_invoice_sent?: boolean
          notify_on_status_resolved?: boolean
          notify_on_status_review?: boolean
          notify_on_status_trustpilot?: boolean
          notify_on_status_trustpilot_deletion?: boolean
          recipient_emails?: string[]
          updated_at?: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          id?: string
          notify_on_status_cancelled?: boolean
          notify_on_status_complaint?: boolean
          notify_on_status_created?: boolean
          notify_on_status_deleted?: boolean
          notify_on_status_facebook?: boolean
          notify_on_status_google_deletion?: boolean
          notify_on_status_in_progress?: boolean
          notify_on_status_instagram?: boolean
          notify_on_status_invoice_paid?: boolean
          notify_on_status_invoice_sent?: boolean
          notify_on_status_resolved?: boolean
          notify_on_status_review?: boolean
          notify_on_status_trustpilot?: boolean
          notify_on_status_trustpilot_deletion?: boolean
          recipient_emails?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          action_url: string | null
          created_at: string
          id: string
          message: string
          order_id: string | null
          read: boolean
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_url?: string | null
          created_at?: string
          id?: string
          message: string
          order_id?: string | null
          read?: boolean
          title: string
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          action_url?: string | null
          created_at?: string
          id?: string
          message?: string
          order_id?: string | null
          read?: boolean
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      offers: {
        Row: {
          client_address: string | null
          client_email: string
          client_name: string
          client_phone: string | null
          company_name: string
          confirmed_at: string | null
          created_at: string
          currency: string
          description: string | null
          expires_at: string | null
          id: string
          order_data: NonNullable<Json>
          price: number
          sent_by: string | null
          sent_by_name: string
          status: string
        }
        ComputedFields: never
        Insert: {
          client_address?: string | null
          client_email: string
          client_name: string
          client_phone?: string | null
          company_name: string
          confirmed_at?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          expires_at?: string | null
          id?: string
          order_data?: NonNullable<Json>
          price?: number
          sent_by?: string | null
          sent_by_name: string
          status?: string
        }
        Update: {
          client_address?: string | null
          client_email?: string
          client_name?: string
          client_phone?: string | null
          company_name?: string
          confirmed_at?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          expires_at?: string | null
          id?: string
          order_data?: NonNullable<Json>
          price?: number
          sent_by?: string | null
          sent_by_name?: string
          status?: string
        }
        Relationships: []
      }
      order_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: string | null
          id: string
          order_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: string | null
          id?: string
          order_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: string | null
          id?: string
          order_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_audit_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "client_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_audit_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_payment_links: {
        Row: {
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          expired_at: string | null
          id: string
          net_amount: number
          order_id: string
          paid_at: string | null
          sent_at: string | null
          status: string
          stripe_link_id: string | null
          title: string
          total_amount: number
          updated_at: string
          url: string | null
          vat_enabled: boolean
          vat_rate: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          expired_at?: string | null
          id?: string
          net_amount: number
          order_id: string
          paid_at?: string | null
          sent_at?: string | null
          status?: string
          stripe_link_id?: string | null
          title: string
          total_amount: number
          updated_at?: string
          url?: string | null
          vat_enabled?: boolean
          vat_rate?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          expired_at?: string | null
          id?: string
          net_amount?: number
          order_id?: string
          paid_at?: string | null
          sent_at?: string | null
          status?: string
          stripe_link_id?: string | null
          title?: string
          total_amount?: number
          updated_at?: string
          url?: string | null
          vat_enabled?: boolean
          vat_rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_payment_links_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "client_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_payment_links_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_status_history: {
        Row: {
          actor_id: string | null
          actor_name: string | null
          changed_at: string
          details: string | null
          id: string
          order_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          actor_name?: string | null
          changed_at?: string
          details?: string | null
          id?: string
          order_id: string
          status: string
        }
        Update: {
          actor_id?: string | null
          actor_name?: string | null
          changed_at?: string
          details?: string | null
          id?: string
          order_id?: string
          status?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          agent_name: string | null
          amount: number | null
          assigned_to: string | null
          assigned_to_name: string | null
          client_action_url: string | null
          client_id: string | null
          client_visible_update: string | null
          company_address: string | null
          company_id: string | null
          company_link: string | null
          company_name: string
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          deleted_at: string | null
          description: string | null
          id: string
          internal_notes: string | null
          inventory_items: string | null
          is_yearly_package: boolean | null
          price: number | null
          priority: string | null
          review_request_sent_at: string | null
          status: string
          status_cancelled: boolean | null
          status_complaint: boolean | null
          status_created: boolean | null
          status_date: string | null
          status_deleted: boolean | null
          status_facebook: boolean | null
          status_google_deletion: boolean | null
          status_in_progress: boolean | null
          status_instagram: boolean | null
          status_invoice_paid: boolean | null
          status_invoice_sent: boolean | null
          status_resolved: boolean | null
          status_review: boolean | null
          status_trustpilot: boolean | null
          status_trustpilot_deletion: boolean | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          agent_name?: string | null
          amount?: number | null
          assigned_to?: string | null
          assigned_to_name?: string | null
          client_action_url?: string | null
          client_id?: string | null
          client_visible_update?: string | null
          company_address?: string | null
          company_id?: string | null
          company_link?: string | null
          company_name: string
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          internal_notes?: string | null
          inventory_items?: string | null
          is_yearly_package?: boolean | null
          price?: number | null
          priority?: string | null
          review_request_sent_at?: string | null
          status: string
          status_cancelled?: boolean | null
          status_complaint?: boolean | null
          status_created?: boolean | null
          status_date?: string | null
          status_deleted?: boolean | null
          status_facebook?: boolean | null
          status_google_deletion?: boolean | null
          status_in_progress?: boolean | null
          status_instagram?: boolean | null
          status_invoice_paid?: boolean | null
          status_invoice_sent?: boolean | null
          status_resolved?: boolean | null
          status_review?: boolean | null
          status_trustpilot?: boolean | null
          status_trustpilot_deletion?: boolean | null
          updated_at?: string | null
        }
        Update: {
          agent_name?: string | null
          amount?: number | null
          assigned_to?: string | null
          assigned_to_name?: string | null
          client_action_url?: string | null
          client_id?: string | null
          client_visible_update?: string | null
          company_address?: string | null
          company_id?: string | null
          company_link?: string | null
          company_name?: string
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          internal_notes?: string | null
          inventory_items?: string | null
          is_yearly_package?: boolean | null
          price?: number | null
          priority?: string | null
          review_request_sent_at?: string | null
          status?: string
          status_cancelled?: boolean | null
          status_complaint?: boolean | null
          status_created?: boolean | null
          status_date?: string | null
          status_deleted?: boolean | null
          status_facebook?: boolean | null
          status_google_deletion?: boolean | null
          status_in_progress?: boolean | null
          status_instagram?: boolean | null
          status_invoice_paid?: boolean | null
          status_invoice_sent?: boolean | null
          status_resolved?: boolean | null
          status_review?: boolean | null
          status_trustpilot?: boolean | null
          status_trustpilot_deletion?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "client_orders"
            referencedColumns: ["company_id"]
          },
          {
            foreignKeyName: "orders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      outreach_drafts: {
        Row: {
          approved_by: string | null
          approved_by_name: string | null
          body: string
          company_name: string | null
          created_at: string
          email: string
          error: string | null
          id: string
          language: string
          last_order_at: string | null
          past_services: string | null
          reason: string | null
          resend_id: string | null
          sent_at: string | null
          status: string
          subject: string
          updated_at: string
          won_back_at: string | null
          won_back_order_id: string | null
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          approved_by_name?: string | null
          body: string
          company_name?: string | null
          created_at?: string
          email: string
          error?: string | null
          id?: string
          language?: string
          last_order_at?: string | null
          past_services?: string | null
          reason?: string | null
          resend_id?: string | null
          sent_at?: string | null
          status?: string
          subject: string
          updated_at?: string
          won_back_at?: string | null
          won_back_order_id?: string | null
        }
        Update: {
          approved_by?: string | null
          approved_by_name?: string | null
          body?: string
          company_name?: string | null
          created_at?: string
          email?: string
          error?: string | null
          id?: string
          language?: string
          last_order_at?: string | null
          past_services?: string | null
          reason?: string | null
          resend_id?: string | null
          sent_at?: string | null
          status?: string
          subject?: string
          updated_at?: string
          won_back_at?: string | null
          won_back_order_id?: string | null
        }
        Relationships: []
      }
      outreach_messages: {
        Row: {
          body: string
          created_at: string
          draft_id: string | null
          error: string | null
          id: string
          reply_id: string | null
          resend_id: string | null
          sent_by: string | null
          sent_by_name: string | null
          status: string
          subject: string
          to_email: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          draft_id?: string | null
          error?: string | null
          id?: string
          reply_id?: string | null
          resend_id?: string | null
          sent_by?: string | null
          sent_by_name?: string | null
          status?: string
          subject: string
          to_email: string
        }
        Update: {
          body?: string
          created_at?: string
          draft_id?: string | null
          error?: string | null
          id?: string
          reply_id?: string | null
          resend_id?: string | null
          sent_by?: string | null
          sent_by_name?: string | null
          status?: string
          subject?: string
          to_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "outreach_messages_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "outreach_drafts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outreach_messages_reply_id_fkey"
            columns: ["reply_id"]
            isOneToOne: false
            referencedRelation: "outreach_replies"
            referencedColumns: ["id"]
          },
        ]
      }
      outreach_opt_outs: {
        Row: {
          created_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
        }
        Update: {
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      outreach_replies: {
        Row: {
          company_name: string | null
          created_at: string
          draft_id: string | null
          followup_sent_at: string | null
          followup_status: string | null
          forwarded_at: string | null
          forwarded_to: string | null
          from_email: string
          from_name: string | null
          from_team_name: string | null
          from_team_user: string | null
          html_body: string | null
          id: string
          internet_message_id: string | null
          provider_message_id: string
          read_at: string | null
          read_by: string | null
          received_at: string
          source: string
          spam_at: string | null
          spam_by: string | null
          spam_reason: string | null
          subject: string | null
          text_body: string | null
          ticket_skip_reason: string | null
          to_address: string | null
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          created_at?: string
          draft_id?: string | null
          followup_sent_at?: string | null
          followup_status?: string | null
          forwarded_at?: string | null
          forwarded_to?: string | null
          from_email: string
          from_name?: string | null
          from_team_name?: string | null
          from_team_user?: string | null
          html_body?: string | null
          id?: string
          internet_message_id?: string | null
          provider_message_id: string
          read_at?: string | null
          read_by?: string | null
          received_at?: string
          source?: string
          spam_at?: string | null
          spam_by?: string | null
          spam_reason?: string | null
          subject?: string | null
          text_body?: string | null
          ticket_skip_reason?: string | null
          to_address?: string | null
        }
        Update: {
          company_name?: string | null
          created_at?: string
          draft_id?: string | null
          followup_sent_at?: string | null
          followup_status?: string | null
          forwarded_at?: string | null
          forwarded_to?: string | null
          from_email?: string
          from_name?: string | null
          from_team_name?: string | null
          from_team_user?: string | null
          html_body?: string | null
          id?: string
          internet_message_id?: string | null
          provider_message_id?: string
          read_at?: string | null
          read_by?: string | null
          received_at?: string
          source?: string
          spam_at?: string | null
          spam_by?: string | null
          spam_reason?: string | null
          subject?: string | null
          text_body?: string | null
          ticket_skip_reason?: string | null
          to_address?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "outreach_replies_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "outreach_drafts"
            referencedColumns: ["id"]
          },
        ]
      }
      outreach_reply_template: {
        Row: {
          body_de: string
          body_en: string
          created_at: string
          enabled: boolean
          id: number
          subject_de: string
          subject_en: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          body_de?: string
          body_en?: string
          created_at?: string
          enabled?: boolean
          id?: number
          subject_de?: string
          subject_en?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          body_de?: string
          body_en?: string
          created_at?: string
          enabled?: boolean
          id?: number
          subject_de?: string
          subject_en?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      outreach_scan_lock: {
        Row: {
          id: number
          locked_until: string
          paused_reason: string | null
        }
        ComputedFields: never
        Insert: {
          id?: number
          locked_until?: string
          paused_reason?: string | null
        }
        Update: {
          id?: number
          locked_until?: string
          paused_reason?: string | null
        }
        Relationships: []
      }
      outreach_skips: {
        Row: {
          company_name: string | null
          details: string | null
          email: string
          id: string
          reason: string
          scanned_at: string
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          details?: string | null
          email: string
          id?: string
          reason: string
          scanned_at?: string
        }
        Update: {
          company_name?: string | null
          details?: string | null
          email?: string
          id?: string
          reason?: string
          scanned_at?: string
        }
        Relationships: []
      }
      paid_change_log: {
        Row: {
          created_at: string
          entity: string
          id: string
          record_id: string | null
          user_email: string | null
          user_id: string | null
          via: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity: string
          id?: string
          record_id?: string | null
          user_email?: string | null
          user_id?: string | null
          via: string
        }
        Update: {
          created_at?: string
          entity?: string
          id?: string
          record_id?: string | null
          user_email?: string | null
          user_id?: string | null
          via?: string
        }
        Relationships: []
      }
      paid_code_attempts: {
        Row: {
          created_at: string
          id: string
          success: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          success: boolean
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          success?: boolean
          user_id?: string
        }
        Relationships: []
      }
      paid_unlock_codes: {
        Row: {
          code_hash: string
          created_at: string
          id: string
          valid_from: string
          valid_until: string
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          created_at?: string
          id?: string
          valid_from?: string
          valid_until: string
        }
        Update: {
          code_hash?: string
          created_at?: string
          id?: string
          valid_from?: string
          valid_until?: string
        }
        Relationships: []
      }
      paid_unlocks: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_reminder_logs: {
        Row: {
          action: string
          actor_id: string | null
          actor_name: string
          company_name: string | null
          created_at: string | null
          details: Json | null
          id: string
          order_id: string
          reminder_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          actor_name: string
          company_name?: string | null
          created_at?: string | null
          details?: Json | null
          id?: string
          order_id: string
          reminder_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_name?: string
          company_name?: string | null
          created_at?: string | null
          details?: Json | null
          id?: string
          order_id?: string
          reminder_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_reminder_logs_reminder_id_fkey"
            columns: ["reminder_id"]
            isOneToOne: false
            referencedRelation: "payment_reminders"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_reminders: {
        Row: {
          created_at: string
          created_by: string | null
          created_by_name: string | null
          id: string
          note: string | null
          order_id: string
          remind_at: string
          sent_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          id?: string
          note?: string | null
          order_id: string
          remind_at: string
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          id?: string
          note?: string | null
          order_id?: string
          remind_at?: string
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_reminders_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "client_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_reminders_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          invoice_id: string
          notes: string | null
          payment_date: string
          payment_method: string
          transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          invoice_id: string
          notes?: string | null
          payment_date?: string
          payment_method?: string
          transaction_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          invoice_id?: string
          notes?: string | null
          payment_date?: string
          payment_method?: string
          transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          disabled: boolean
          first_name: string
          id: string
          last_name: string
          nickname: string | null
          preferred_language: string | null
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          disabled?: boolean
          first_name?: string
          id: string
          last_name?: string
          nickname?: string | null
          preferred_language?: string | null
          role?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          disabled?: boolean
          first_name?: string
          id?: string
          last_name?: string
          nickname?: string | null
          preferred_language?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      proposal_line_items: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          id: string
          item_id: string | null
          name: string
          proposal_id: string
          quantity: number | null
          total_price: number | null
          unit: string | null
          unit_price: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          item_id?: string | null
          name: string
          proposal_id: string
          quantity?: number | null
          total_price?: number | null
          unit?: string | null
          unit_price?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          item_id?: string | null
          name?: string
          proposal_id?: string
          quantity?: number | null
          total_price?: number | null
          unit?: string | null
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "proposal_line_items_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_templates: {
        Row: {
          created_at: string
          id: string
          is_default: boolean | null
          name: string
          template_data: NonNullable<Json>
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_default?: boolean | null
          name: string
          template_data: NonNullable<Json>
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_default?: boolean | null
          name?: string
          template_data?: NonNullable<Json>
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      proposals: {
        Row: {
          amount: string
          bic: string | null
          blz_konto: string | null
          content: string | null
          created_at: string
          currency: string | null
          customer: string
          customer_address: string | null
          customer_country: string | null
          customer_email: string | null
          customer_name: string | null
          customer_ref: string | null
          delivery_terms: string | null
          footer_content: string | null
          iban: string | null
          id: string
          include_payment_data: boolean | null
          internal_contact: string | null
          logo: string | null
          logo_size: number | null
          net_amount: number | null
          number: string
          payment_terms: string | null
          pdf_language: string | null
          proposal_date: string | null
          proposal_description: string | null
          proposal_time: string | null
          proposal_title: string | null
          reference: string
          status: string
          subject: string | null
          terms_and_conditions: string | null
          total_amount: number | null
          updated_at: string | null
          user_id: string | null
          vat_amount: number | null
          vat_enabled: boolean | null
          vat_rate: number | null
          your_contact: string | null
        }
        ComputedFields: never
        Insert: {
          amount: string
          bic?: string | null
          blz_konto?: string | null
          content?: string | null
          created_at?: string
          currency?: string | null
          customer: string
          customer_address?: string | null
          customer_country?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_ref?: string | null
          delivery_terms?: string | null
          footer_content?: string | null
          iban?: string | null
          id?: string
          include_payment_data?: boolean | null
          internal_contact?: string | null
          logo?: string | null
          logo_size?: number | null
          net_amount?: number | null
          number: string
          payment_terms?: string | null
          pdf_language?: string | null
          proposal_date?: string | null
          proposal_description?: string | null
          proposal_time?: string | null
          proposal_title?: string | null
          reference: string
          status: string
          subject?: string | null
          terms_and_conditions?: string | null
          total_amount?: number | null
          updated_at?: string | null
          user_id?: string | null
          vat_amount?: number | null
          vat_enabled?: boolean | null
          vat_rate?: number | null
          your_contact?: string | null
        }
        Update: {
          amount?: string
          bic?: string | null
          blz_konto?: string | null
          content?: string | null
          created_at?: string
          currency?: string | null
          customer?: string
          customer_address?: string | null
          customer_country?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_ref?: string | null
          delivery_terms?: string | null
          footer_content?: string | null
          iban?: string | null
          id?: string
          include_payment_data?: boolean | null
          internal_contact?: string | null
          logo?: string | null
          logo_size?: number | null
          net_amount?: number | null
          number?: string
          payment_terms?: string | null
          pdf_language?: string | null
          proposal_date?: string | null
          proposal_description?: string | null
          proposal_time?: string | null
          proposal_title?: string | null
          reference?: string
          status?: string
          subject?: string | null
          terms_and_conditions?: string | null
          total_amount?: number | null
          updated_at?: string | null
          user_id?: string | null
          vat_amount?: number | null
          vat_enabled?: boolean | null
          vat_rate?: number | null
          your_contact?: string | null
        }
        Relationships: []
      }
      reactions: {
        Row: {
          created_at: string | null
          emoji: string
          entity_id: string
          entity_type: string
          id: string
          user_id: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          emoji: string
          entity_id: string
          entity_type: string
          id?: string
          user_id: string
          user_name: string
        }
        Update: {
          created_at?: string | null
          emoji?: string
          entity_id?: string
          entity_type?: string
          id?: string
          user_id?: string
          user_name?: string
        }
        Relationships: []
      }
      service_catalog: {
        Row: {
          active: boolean
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          languages: string | null
          name: string
          typical_price: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          languages?: string | null
          name: string
          typical_price?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          languages?: string | null
          name?: string
          typical_price?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      service_insights: {
        Row: {
          bought_with: string | null
          computed_at: string
          confirmed: boolean
          display_name: string | null
          hidden: boolean
          id: string
          order_count: number
          revenue: number
          revenue_share: number
          service_name: string
          typical_clients: string | null
        }
        ComputedFields: never
        Insert: {
          bought_with?: string | null
          computed_at?: string
          confirmed?: boolean
          display_name?: string | null
          hidden?: boolean
          id?: string
          order_count?: number
          revenue?: number
          revenue_share?: number
          service_name: string
          typical_clients?: string | null
        }
        Update: {
          bought_with?: string | null
          computed_at?: string
          confirmed?: boolean
          display_name?: string | null
          hidden?: boolean
          id?: string
          order_count?: number
          revenue?: number
          revenue_share?: number
          service_name?: string
          typical_clients?: string | null
        }
        Relationships: []
      }
      sidebar_config: {
        Row: {
          hidden_items: string[]
          id: string
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          hidden_items?: string[]
          id?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          hidden_items?: string[]
          id?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
      social_media_best_times: {
        Row: {
          day_of_week: number
          hour: number
          id: string
          note: string | null
          platform: string
          score: number
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          day_of_week: number
          hour: number
          id?: string
          note?: string | null
          platform: string
          score?: number
          source?: string
          updated_at?: string
        }
        Update: {
          day_of_week?: number
          hour?: number
          id?: string
          note?: string | null
          platform?: string
          score?: number
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      social_media_checklist_items: {
        Row: {
          checklist_date: string
          comments: number | null
          created_at: string
          created_by: string
          deleted_at: string | null
          description: string | null
          done_at: string | null
          done_by: string | null
          done_note: string | null
          id: string
          impressions: number | null
          is_done: boolean
          likes: number | null
          link_url: string | null
          performance_note: string | null
          performance_recorded_at: string | null
          platform: string
          priority: string
          reach: number | null
          scheduled_time: string | null
          shares: number | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          checklist_date: string
          comments?: number | null
          created_at?: string
          created_by: string
          deleted_at?: string | null
          description?: string | null
          done_at?: string | null
          done_by?: string | null
          done_note?: string | null
          id?: string
          impressions?: number | null
          is_done?: boolean
          likes?: number | null
          link_url?: string | null
          performance_note?: string | null
          performance_recorded_at?: string | null
          platform: string
          priority?: string
          reach?: number | null
          scheduled_time?: string | null
          shares?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          checklist_date?: string
          comments?: number | null
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          description?: string | null
          done_at?: string | null
          done_by?: string | null
          done_note?: string | null
          id?: string
          impressions?: number | null
          is_done?: boolean
          likes?: number | null
          link_url?: string | null
          performance_note?: string | null
          performance_recorded_at?: string | null
          platform?: string
          priority?: string
          reach?: number | null
          scheduled_time?: string | null
          shares?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      social_media_checklist_templates: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          id: string
          link_url: string | null
          platform: string
          priority: string
          scheduled_time: string | null
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          link_url?: string | null
          platform: string
          priority?: string
          scheduled_time?: string | null
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          link_url?: string | null
          platform?: string
          priority?: string
          scheduled_time?: string | null
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      social_media_content_ideas: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          id: string
          link_url: string | null
          platform: string
          status: string
          tags: string[]
          title: string
          updated_at: string
          used_item_id: string | null
          used_on_date: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          link_url?: string | null
          platform: string
          status?: string
          tags?: string[]
          title: string
          updated_at?: string
          used_item_id?: string | null
          used_on_date?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          link_url?: string | null
          platform?: string
          status?: string
          tags?: string[]
          title?: string
          updated_at?: string
          used_item_id?: string | null
          used_on_date?: string | null
        }
        Relationships: []
      }
      social_media_platform_metrics: {
        Row: {
          avg_position: number | null
          clicks: number | null
          comments: number | null
          created_at: string
          created_by: string
          ctr: number | null
          id: string
          impressions: number | null
          likes: number | null
          note: string | null
          period_end: string
          period_start: string
          period_type: string
          platform: string
          reach: number | null
          sessions: number | null
          shares: number | null
          updated_at: string
          users: number | null
        }
        ComputedFields: never
        Insert: {
          avg_position?: number | null
          clicks?: number | null
          comments?: number | null
          created_at?: string
          created_by: string
          ctr?: number | null
          id?: string
          impressions?: number | null
          likes?: number | null
          note?: string | null
          period_end: string
          period_start: string
          period_type: string
          platform: string
          reach?: number | null
          sessions?: number | null
          shares?: number | null
          updated_at?: string
          users?: number | null
        }
        Update: {
          avg_position?: number | null
          clicks?: number | null
          comments?: number | null
          created_at?: string
          created_by?: string
          ctr?: number | null
          id?: string
          impressions?: number | null
          likes?: number | null
          note?: string | null
          period_end?: string
          period_start?: string
          period_type?: string
          platform?: string
          reach?: number | null
          sessions?: number | null
          shares?: number | null
          updated_at?: string
          users?: number | null
        }
        Relationships: []
      }
      stripe_events: {
        Row: {
          id: string
          processed_at: string
          type: string
        }
        ComputedFields: never
        Insert: {
          id: string
          processed_at?: string
          type: string
        }
        Update: {
          id?: string
          processed_at?: string
          type?: string
        }
        Relationships: []
      }
      stripe_payments: {
        Row: {
          amount: number
          checkout_session_id: string | null
          client_email: string | null
          contract_id: string | null
          created_at: string
          currency: string
          dispute_status: string | null
          failure_reason: string | null
          hosted_invoice_url: string | null
          id: string
          installment_id: string | null
          invoice_pdf_url: string | null
          order_id: string | null
          paid_at: string | null
          payment_intent_id: string | null
          payment_link_id: string | null
          payment_method_label: string | null
          period_end: string | null
          period_start: string | null
          refunded_amount: number
          refunded_at: string | null
          status: string
          stripe_invoice_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          checkout_session_id?: string | null
          client_email?: string | null
          contract_id?: string | null
          created_at?: string
          currency?: string
          dispute_status?: string | null
          failure_reason?: string | null
          hosted_invoice_url?: string | null
          id?: string
          installment_id?: string | null
          invoice_pdf_url?: string | null
          order_id?: string | null
          paid_at?: string | null
          payment_intent_id?: string | null
          payment_link_id?: string | null
          payment_method_label?: string | null
          period_end?: string | null
          period_start?: string | null
          refunded_amount?: number
          refunded_at?: string | null
          status: string
          stripe_invoice_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          checkout_session_id?: string | null
          client_email?: string | null
          contract_id?: string | null
          created_at?: string
          currency?: string
          dispute_status?: string | null
          failure_reason?: string | null
          hosted_invoice_url?: string | null
          id?: string
          installment_id?: string | null
          invoice_pdf_url?: string | null
          order_id?: string | null
          paid_at?: string | null
          payment_intent_id?: string | null
          payment_link_id?: string | null
          payment_method_label?: string | null
          period_end?: string | null
          period_start?: string | null
          refunded_amount?: number
          refunded_at?: string | null
          status?: string
          stripe_invoice_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "stripe_payments_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "monthly_contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stripe_payments_installment_id_fkey"
            columns: ["installment_id"]
            isOneToOne: false
            referencedRelation: "monthly_installments"
            referencedColumns: ["id"]
          },
        ]
      }
      support_inquiries: {
        Row: {
          created_at: string | null
          id: string
          message: string
          order_id: string | null
          status: string
          subject: string
          updated_at: string | null
          user_email: string
          user_id: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          message: string
          order_id?: string | null
          status?: string
          subject: string
          updated_at?: string | null
          user_email: string
          user_id: string
          user_name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          message?: string
          order_id?: string | null
          status?: string
          subject?: string
          updated_at?: string | null
          user_email?: string
          user_id?: string
          user_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_inquiries_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "client_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_inquiries_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      support_replies: {
        Row: {
          created_at: string | null
          id: string
          inquiry_id: string
          message: string
          user_id: string
          user_name: string
          user_role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          inquiry_id: string
          message: string
          user_id: string
          user_name: string
          user_role: string
        }
        Update: {
          created_at?: string | null
          id?: string
          inquiry_id?: string
          message?: string
          user_id?: string
          user_name?: string
          user_role?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_replies_inquiry_id_fkey"
            columns: ["inquiry_id"]
            isOneToOne: false
            referencedRelation: "support_inquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      support_reply_reads: {
        Row: {
          created_at: string
          id: string
          inquiry_id: string
          last_read_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inquiry_id: string
          last_read_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          inquiry_id?: string
          last_read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_reply_reads_inquiry_id_fkey"
            columns: ["inquiry_id"]
            isOneToOne: false
            referencedRelation: "support_inquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          assigned_by: string | null
          assigned_by_name: string | null
          assigned_to: string | null
          assigned_to_name: string | null
          completed_at: string | null
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          order_id: string | null
          priority: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          assigned_by_name?: string | null
          assigned_to?: string | null
          assigned_to_name?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          order_id?: string | null
          priority?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          assigned_by?: string | null
          assigned_by_name?: string | null
          assigned_to?: string | null
          assigned_to_name?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          order_id?: string | null
          priority?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      team_activities: {
        Row: {
          activity_type: string
          created_at: string | null
          data: NonNullable<Json>
          id: string
          user_id: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          activity_type: string
          created_at?: string | null
          data?: NonNullable<Json>
          id?: string
          user_id: string
          user_name: string
        }
        Update: {
          activity_type?: string
          created_at?: string | null
          data?: NonNullable<Json>
          id?: string
          user_id?: string
          user_name?: string
        }
        Relationships: []
      }
      team_challenges: {
        Row: {
          completed_at: string | null
          created_at: string | null
          created_by: string | null
          description: string
          end_date: string
          id: string
          is_active: boolean | null
          is_completed: boolean | null
          name: string
          period: string
          start_date: string
          target: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          created_by?: string | null
          description: string
          end_date: string
          id?: string
          is_active?: boolean | null
          is_completed?: boolean | null
          name: string
          period: string
          start_date: string
          target: number
          updated_at?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string
          end_date?: string
          id?: string
          is_active?: boolean | null
          is_completed?: boolean | null
          name?: string
          period?: string
          start_date?: string
          target?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      tech_support_tickets: {
        Row: {
          action_needed: string
          attachment_name: string | null
          attachment_url: string | null
          company_name: string
          created_at: string
          created_by: string | null
          created_by_name: string
          id: string
          problem_description: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_needed: string
          attachment_name?: string | null
          attachment_url?: string | null
          company_name: string
          created_at?: string
          created_by?: string | null
          created_by_name: string
          id?: string
          problem_description: string
          status?: string
          updated_at?: string
        }
        Update: {
          action_needed?: string
          attachment_name?: string | null
          attachment_url?: string | null
          company_name?: string
          created_at?: string
          created_by?: string | null
          created_by_name?: string
          id?: string
          problem_description?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      template_fields: {
        Row: {
          calculation: string | null
          created_at: string
          default_value: string | null
          field_type: string
          font_settings: NonNullable<Json>
          height: number
          id: string
          label: string
          required: boolean
          template_id: string
          updated_at: string
          width: number
          x: number
          y: number
        }
        ComputedFields: never
        Insert: {
          calculation?: string | null
          created_at?: string
          default_value?: string | null
          field_type: string
          font_settings?: NonNullable<Json>
          height: number
          id?: string
          label: string
          required?: boolean
          template_id: string
          updated_at?: string
          width: number
          x: number
          y: number
        }
        Update: {
          calculation?: string | null
          created_at?: string
          default_value?: string | null
          field_type?: string
          font_settings?: NonNullable<Json>
          height?: number
          id?: string
          label?: string
          required?: boolean
          template_id?: string
          updated_at?: string
          width?: number
          x?: number
          y?: number
        }
        Relationships: [
          {
            foreignKeyName: "template_fields_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "background_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_attachments: {
        Row: {
          created_at: string
          height: number | null
          id: string
          mime_type: string
          original_name: string
          path: string
          size_bytes: number
          ticket_id: string
          user_id: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          height?: number | null
          id?: string
          mime_type: string
          original_name: string
          path: string
          size_bytes: number
          ticket_id: string
          user_id: string
          width?: number | null
        }
        Update: {
          created_at?: string
          height?: number | null
          id?: string
          mime_type?: string
          original_name?: string
          path?: string
          size_bytes?: number
          ticket_id?: string
          user_id?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ticket_attachments_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tech_support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      upsell_categories: {
        Row: {
          created_at: string
          created_by: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      upsell_translations: {
        Row: {
          created_at: string
          id: string
          language: string
          translated_text: string
          upsell_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          language: string
          translated_text: string
          upsell_id: string
        }
        Update: {
          created_at?: string
          id?: string
          language?: string
          translated_text?: string
          upsell_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "upsell_translations_upsell_id_fkey"
            columns: ["upsell_id"]
            isOneToOne: false
            referencedRelation: "upsells"
            referencedColumns: ["id"]
          },
        ]
      }
      upsells: {
        Row: {
          category_id: string | null
          created_at: string
          created_by: string
          description: string
          id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          created_by: string
          description: string
          id?: string
          title: string
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "upsells_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "upsell_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      user_achievements: {
        Row: {
          achievement_id: string
          id: string
          progress: number | null
          unlocked_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement_id: string
          id?: string
          progress?: number | null
          unlocked_at?: string | null
          user_id: string
        }
        Update: {
          achievement_id?: string
          id?: string
          progress?: number | null
          unlocked_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievement_definitions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: string | null
          id: string
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: string | null
          id?: string
          target_user_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: string | null
          id?: string
          target_user_id?: string | null
        }
        Relationships: []
      }
      user_permissions: {
        Row: {
          active_orders_modify: boolean
          active_orders_view: boolean
          cancelled_modify: boolean
          cancelled_view: boolean
          companies_modify: boolean
          companies_view: boolean
          complaints_modify: boolean
          complaints_view: boolean
          completed_modify: boolean
          completed_view: boolean
          created_at: string
          dashboard_access: boolean
          deleted_modify: boolean
          deleted_view: boolean
          id: string
          invoice_paid_modify: boolean
          invoice_paid_view: boolean
          invoice_sent_modify: boolean
          invoice_sent_view: boolean
          reviews_modify: boolean
          reviews_view: boolean
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active_orders_modify?: boolean
          active_orders_view?: boolean
          cancelled_modify?: boolean
          cancelled_view?: boolean
          companies_modify?: boolean
          companies_view?: boolean
          complaints_modify?: boolean
          complaints_view?: boolean
          completed_modify?: boolean
          completed_view?: boolean
          created_at?: string
          dashboard_access?: boolean
          deleted_modify?: boolean
          deleted_view?: boolean
          id: string
          invoice_paid_modify?: boolean
          invoice_paid_view?: boolean
          invoice_sent_modify?: boolean
          invoice_sent_view?: boolean
          reviews_modify?: boolean
          reviews_view?: boolean
          role?: string
          updated_at?: string
        }
        Update: {
          active_orders_modify?: boolean
          active_orders_view?: boolean
          cancelled_modify?: boolean
          cancelled_view?: boolean
          companies_modify?: boolean
          companies_view?: boolean
          complaints_modify?: boolean
          complaints_view?: boolean
          completed_modify?: boolean
          completed_view?: boolean
          created_at?: string
          dashboard_access?: boolean
          deleted_modify?: boolean
          deleted_view?: boolean
          id?: string
          invoice_paid_modify?: boolean
          invoice_paid_view?: boolean
          invoice_sent_modify?: boolean
          invoice_sent_view?: boolean
          reviews_modify?: boolean
          reviews_view?: boolean
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          api_key: string | null
          created_at: string | null
          data_encryption_enabled: boolean | null
          email_alerts_enabled: boolean | null
          id: string
          language: string | null
          max_concurrent_sessions: number | null
          notifications_enabled: boolean | null
          session_timeout_minutes: number | null
          theme: string | null
          two_factor_enabled: boolean | null
          two_factor_secret: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          api_key?: string | null
          created_at?: string | null
          data_encryption_enabled?: boolean | null
          email_alerts_enabled?: boolean | null
          id: string
          language?: string | null
          max_concurrent_sessions?: number | null
          notifications_enabled?: boolean | null
          session_timeout_minutes?: number | null
          theme?: string | null
          two_factor_enabled?: boolean | null
          two_factor_secret?: string | null
          updated_at?: string | null
        }
        Update: {
          api_key?: string | null
          created_at?: string | null
          data_encryption_enabled?: boolean | null
          email_alerts_enabled?: boolean | null
          id?: string
          language?: string | null
          max_concurrent_sessions?: number | null
          notifications_enabled?: boolean | null
          session_timeout_minutes?: number | null
          theme?: string | null
          two_factor_enabled?: boolean | null
          two_factor_secret?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      user_streaks: {
        Row: {
          created_at: string | null
          current_streak: number | null
          last_order_date: string | null
          longest_streak: number | null
          streak_freezes_used: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          current_streak?: number | null
          last_order_date?: string | null
          longest_streak?: number | null
          streak_freezes_used?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          current_streak?: number | null
          last_order_date?: string | null
          longest_streak?: number | null
          streak_freezes_used?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      work_hours: {
        Row: {
          absent: boolean
          break_time: string | null
          created_at: string
          date: string
          end_time: string | null
          id: string
          note: string | null
          start_time: string | null
          updated_at: string
          user_id: string
          working_hours: number | null
        }
        ComputedFields: never
        Insert: {
          absent?: boolean
          break_time?: string | null
          created_at?: string
          date: string
          end_time?: string | null
          id?: string
          note?: string | null
          start_time?: string | null
          updated_at?: string
          user_id: string
          working_hours?: number | null
        }
        Update: {
          absent?: boolean
          break_time?: string | null
          created_at?: string
          date?: string
          end_time?: string | null
          id?: string
          note?: string | null
          start_time?: string | null
          updated_at?: string
          user_id?: string
          working_hours?: number | null
        }
        Relationships: []
      }
      work_hours_audit_log: {
        Row: {
          action: Database["public"]["Enums"]["wh_audit_action"]
          changed_by_email: string | null
          changed_by_role: string | null
          changed_by_user_id: string | null
          created_at: string
          id: string
          new_values: Json | null
          old_values: Json | null
          reason: string | null
          source: Database["public"]["Enums"]["wh_audit_source"]
          work_hours_id: string | null
          worker_email: string | null
          worker_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: Database["public"]["Enums"]["wh_audit_action"]
          changed_by_email?: string | null
          changed_by_role?: string | null
          changed_by_user_id?: string | null
          created_at?: string
          id?: string
          new_values?: Json | null
          old_values?: Json | null
          reason?: string | null
          source?: Database["public"]["Enums"]["wh_audit_source"]
          work_hours_id?: string | null
          worker_email?: string | null
          worker_id?: string | null
        }
        Update: {
          action?: Database["public"]["Enums"]["wh_audit_action"]
          changed_by_email?: string | null
          changed_by_role?: string | null
          changed_by_user_id?: string | null
          created_at?: string
          id?: string
          new_values?: Json | null
          old_values?: Json | null
          reason?: string | null
          source?: Database["public"]["Enums"]["wh_audit_source"]
          work_hours_id?: string | null
          worker_email?: string | null
          worker_id?: string | null
        }
        Relationships: []
      }
      work_hours_v2: {
        Row: {
          admin_note: string | null
          admin_override_at: string | null
          admin_override_by: string | null
          break_minutes: number | null
          created_at: string
          created_by: string | null
          end_time: string | null
          id: string
          locked: boolean
          locked_at: string | null
          locked_reason: string | null
          start_time: string | null
          status: Database["public"]["Enums"]["wh_status"]
          submitted_at: string | null
          total_hours: number
          updated_at: string
          updated_by: string | null
          user_id: string
          work_date: string
          worker_email: string | null
          worker_note: string | null
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          admin_override_at?: string | null
          admin_override_by?: string | null
          break_minutes?: number | null
          created_at?: string
          created_by?: string | null
          end_time?: string | null
          id?: string
          locked?: boolean
          locked_at?: string | null
          locked_reason?: string | null
          start_time?: string | null
          status?: Database["public"]["Enums"]["wh_status"]
          submitted_at?: string | null
          total_hours?: number
          updated_at?: string
          updated_by?: string | null
          user_id: string
          work_date: string
          worker_email?: string | null
          worker_note?: string | null
        }
        Update: {
          admin_note?: string | null
          admin_override_at?: string | null
          admin_override_by?: string | null
          break_minutes?: number | null
          created_at?: string
          created_by?: string | null
          end_time?: string | null
          id?: string
          locked?: boolean
          locked_at?: string | null
          locked_reason?: string | null
          start_time?: string | null
          status?: Database["public"]["Enums"]["wh_status"]
          submitted_at?: string | null
          total_hours?: number
          updated_at?: string
          updated_by?: string | null
          user_id?: string
          work_date?: string
          worker_email?: string | null
          worker_note?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      client_orders: {
        Row: {
          client_action_url: string | null
          client_id: string | null
          client_user_id: string | null
          client_visible_update: string | null
          company_email: string | null
          company_id: string | null
          company_name: string | null
          contact_email: string | null
          contact_phone: string | null
          created_at: string | null
          currency: string | null
          description: string | null
          id: string | null
          linked_company_name: string | null
          price: number | null
          priority: string | null
          status: string | null
          status_cancelled: boolean | null
          status_created: boolean | null
          status_in_progress: boolean | null
          status_invoice_paid: boolean | null
          status_invoice_sent: boolean | null
          status_resolved: boolean | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      team_members_view: {
        Row: {
          email: string | null
          full_name: string | null
          id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      assert_team_or_service: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      calculate_line_total: {
        Args: {
          discount_rate_param?: number
          quantity_param: number
          unit_price_param: number
          vat_rate_param?: number
        }
        Returns: number
      }
      can_set_paid: { Args: Record<PropertyKey, never>; Returns: boolean }
      client_owns_order: {
        Args: {
          p_client_id: string
          p_company_id: string
          p_contact_email: string
        }
        Returns: boolean
      }
      generate_invoice_number: {
        Args: {
          prefix_param?: string
          sequence_param?: number
          year_param?: number
        }
        Returns: string
      }
      get_auth_user_role: { Args: Record<PropertyKey, never>; Returns: string }
      get_order_status_history: {
        Args: { order_id_param: string }
        Returns: {
          actor_name: string
          changed_at: string
          details: string
          status: string
        }[]
      }
      get_user_role:
        | { Args: Record<PropertyKey, never>; Returns: string }
        | { Args: { user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_client: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_client_of_company: {
        Args: { company_id_param: string }
        Returns: boolean
      }
      is_paid_owner: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_team: { Args: Record<PropertyKey, never>; Returns: boolean }
      portal_status_for_emails: {
        Args: { p_emails: string[] }
        Returns: {
          email: string
          has_account: boolean
          last_sign_in_at: string
        }[]
      }
      recalculate_invoice_totals: {
        Args: { invoice_id_param: string }
        Returns: undefined
      }
      restore_order: { Args: { order_id_param: string }; Returns: undefined }
      soft_delete_order: {
        Args: { order_id_param: string }
        Returns: undefined
      }
      sync_invoice_status: {
        Args: {
          p_invoice_id: string
          p_next_reminder_at?: string
          p_status: string
        }
        Returns: undefined
      }
      sync_invoice_status_by_order: {
        Args: {
          p_next_reminder_at?: string
          p_order_id: string
          p_status: string
        }
        Returns: {
          synced_invoice_id: string
          synced_invoice_number: string
        }[]
      }
      update_invoice_with_lines: {
        Args: { p_header: Json; p_invoice_id: string; p_lines: Json }
        Returns: undefined
      }
      verify_reminder_cron_secret: {
        Args: { p_secret: string }
        Returns: boolean
      }
      wh_admin_bulk_set_lock: {
        Args: { p_ids: string[]; p_lock: boolean; p_reason: string }
        Returns: number
      }
      wh_admin_unlock: {
        Args: { p_id: string; p_reason: string }
        Returns: {
          admin_note: string | null
          admin_override_at: string | null
          admin_override_by: string | null
          break_minutes: number | null
          created_at: string
          created_by: string | null
          end_time: string | null
          id: string
          locked: boolean
          locked_at: string | null
          locked_reason: string | null
          start_time: string | null
          status: Database["public"]["Enums"]["wh_status"]
          submitted_at: string | null
          total_hours: number
          updated_at: string
          updated_by: string | null
          user_id: string
          work_date: string
          worker_email: string | null
          worker_note: string | null
        }
        SetofOptions: {
          from: "*"
          to: "work_hours_v2"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      wh_admin_upsert: {
        Args: {
          p_admin_note?: string
          p_break_minutes?: number
          p_end_time?: string
          p_locked?: boolean
          p_reason?: string
          p_start_time?: string
          p_status?: Database["public"]["Enums"]["wh_status"]
          p_total_hours: number
          p_user_id: string
          p_work_date: string
        }
        Returns: {
          admin_note: string | null
          admin_override_at: string | null
          admin_override_by: string | null
          break_minutes: number | null
          created_at: string
          created_by: string | null
          end_time: string | null
          id: string
          locked: boolean
          locked_at: string | null
          locked_reason: string | null
          start_time: string | null
          status: Database["public"]["Enums"]["wh_status"]
          submitted_at: string | null
          total_hours: number
          updated_at: string
          updated_by: string | null
          user_id: string
          work_date: string
          worker_email: string | null
          worker_note: string | null
        }
        SetofOptions: {
          from: "*"
          to: "work_hours_v2"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      wh_auto_lock_today: { Args: Record<PropertyKey, never>; Returns: number }
      wh_before_deadline: { Args: Record<PropertyKey, never>; Returns: boolean }
      wh_company_now: { Args: Record<PropertyKey, never>; Returns: string }
      wh_company_today: { Args: Record<PropertyKey, never>; Returns: string }
      wh_is_super_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      wh_submit: {
        Args: {
          p_break_minutes?: number
          p_end_time?: string
          p_start_time?: string
          p_total_hours: number
          p_worker_note?: string
        }
        Returns: {
          admin_note: string | null
          admin_override_at: string | null
          admin_override_by: string | null
          break_minutes: number | null
          created_at: string
          created_by: string | null
          end_time: string | null
          id: string
          locked: boolean
          locked_at: string | null
          locked_reason: string | null
          start_time: string | null
          status: Database["public"]["Enums"]["wh_status"]
          submitted_at: string | null
          total_hours: number
          updated_at: string
          updated_by: string | null
          user_id: string
          work_date: string
          worker_email: string | null
          worker_note: string | null
        }
        SetofOptions: {
          from: "*"
          to: "work_hours_v2"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      app_role: "admin" | "agent" | "user" | "client"
      user_role: "user" | "admin" | "agent"
      wh_audit_action:
        | "created"
        | "updated"
        | "locked"
        | "auto_marked_zero"
        | "admin_override"
        | "admin_unlock"
        | "admin_correction"
      wh_audit_source: "worker_form" | "admin_panel" | "auto_lock_job" | "api"
      wh_status: "submitted" | "not_submitted" | "not_worked" | "admin_override"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "agent", "user", "client"],
      user_role: ["user", "admin", "agent"],
      wh_audit_action: [
        "created",
        "updated",
        "locked",
        "auto_marked_zero",
        "admin_override",
        "admin_unlock",
        "admin_correction",
      ],
      wh_audit_source: ["worker_form", "admin_panel", "auto_lock_job", "api"],
      wh_status: ["submitted", "not_submitted", "not_worked", "admin_override"],
    },
  },
} as const
