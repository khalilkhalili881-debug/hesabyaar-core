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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      accounting_locks: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          id: string
          lock_until: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          lock_until: string
          reason?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          lock_until?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "accounting_locks_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      accounting_periods: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          end_date: string
          fiscal_year_id: string
          id: string
          name: string
          start_date: string
          status: Database["public"]["Enums"]["period_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          end_date: string
          fiscal_year_id: string
          id?: string
          name: string
          start_date: string
          status?: Database["public"]["Enums"]["period_status"]
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          end_date?: string
          fiscal_year_id?: string
          id?: string
          name?: string
          start_date?: string
          status?: Database["public"]["Enums"]["period_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounting_periods_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounting_periods_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
        ]
      }
      accounting_settings: {
        Row: {
          company_id: string
          created_at: string
          decimal_precision: number
          default_currency_code: string
          default_discount: number
          default_tax_rate: number
          fiscal_year_start_month: number
          inventory_method: Database["public"]["Enums"]["inventory_method"]
          price_approval_threshold_pct: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          decimal_precision?: number
          default_currency_code?: string
          default_discount?: number
          default_tax_rate?: number
          fiscal_year_start_month?: number
          inventory_method?: Database["public"]["Enums"]["inventory_method"]
          price_approval_threshold_pct?: number
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          decimal_precision?: number
          default_currency_code?: string
          default_discount?: number
          default_tax_rate?: number
          fiscal_year_start_month?: number
          inventory_method?: Database["public"]["Enums"]["inventory_method"]
          price_approval_threshold_pct?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounting_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      alert_configs: {
        Row: {
          branch_id: string | null
          company_id: string
          comparison: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          enabled: boolean
          extra: NonNullable<Json>
          id: string
          kind: Database["public"]["Enums"]["alert_kind"]
          name: string
          notify_email: boolean
          notify_inapp: boolean
          recipients: NonNullable<Json>
          severity: Database["public"]["Enums"]["alert_severity"]
          threshold: number | null
          updated_at: string
          updated_by: string | null
          window_days: number | null
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          company_id: string
          comparison?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          enabled?: boolean
          extra?: NonNullable<Json>
          id?: string
          kind: Database["public"]["Enums"]["alert_kind"]
          name: string
          notify_email?: boolean
          notify_inapp?: boolean
          recipients?: NonNullable<Json>
          severity?: Database["public"]["Enums"]["alert_severity"]
          threshold?: number | null
          updated_at?: string
          updated_by?: string | null
          window_days?: number | null
        }
        Update: {
          branch_id?: string | null
          company_id?: string
          comparison?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          enabled?: boolean
          extra?: NonNullable<Json>
          id?: string
          kind?: Database["public"]["Enums"]["alert_kind"]
          name?: string
          notify_email?: boolean
          notify_inapp?: boolean
          recipients?: NonNullable<Json>
          severity?: Database["public"]["Enums"]["alert_severity"]
          threshold?: number | null
          updated_at?: string
          updated_by?: string | null
          window_days?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "alert_configs_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alert_configs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      alert_events: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          branch_id: string | null
          company_id: string
          config_id: string | null
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["alert_kind"]
          message: string | null
          metric_value: number | null
          payload: NonNullable<Json>
          resolved_at: string | null
          severity: Database["public"]["Enums"]["alert_severity"]
          status: Database["public"]["Enums"]["alert_status"]
          threshold: number | null
          title: string
          triggered_at: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          branch_id?: string | null
          company_id: string
          config_id?: string | null
          created_at?: string
          id?: string
          kind: Database["public"]["Enums"]["alert_kind"]
          message?: string | null
          metric_value?: number | null
          payload?: NonNullable<Json>
          resolved_at?: string | null
          severity?: Database["public"]["Enums"]["alert_severity"]
          status?: Database["public"]["Enums"]["alert_status"]
          threshold?: number | null
          title: string
          triggered_at?: string
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          branch_id?: string | null
          company_id?: string
          config_id?: string | null
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["alert_kind"]
          message?: string | null
          metric_value?: number | null
          payload?: NonNullable<Json>
          resolved_at?: string | null
          severity?: Database["public"]["Enums"]["alert_severity"]
          status?: Database["public"]["Enums"]["alert_status"]
          threshold?: number | null
          title?: string
          triggered_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "alert_events_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alert_events_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alert_events_config_id_fkey"
            columns: ["config_id"]
            isOneToOne: false
            referencedRelation: "alert_configs"
            referencedColumns: ["id"]
          },
        ]
      }
      attachments: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          entity: string
          entity_id: string
          file_name: string
          id: string
          mime_type: string | null
          size_bytes: number | null
          storage_path: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          entity: string
          entity_id: string
          file_name: string
          id?: string
          mime_type?: string | null
          size_bytes?: number | null
          storage_path: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          entity?: string
          entity_id?: string
          file_name?: string
          id?: string
          mime_type?: string | null
          size_bytes?: number | null
          storage_path?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attachments_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_trail: {
        Row: {
          action: string
          company_id: string
          created_at: string
          details: Json | null
          entity: string
          entity_id: string | null
          id: string
          ip_address: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          company_id: string
          created_at?: string
          details?: Json | null
          entity: string
          entity_id?: string | null
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          company_id?: string
          created_at?: string
          details?: Json | null
          entity?: string
          entity_id?: string | null
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_trail_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      branches: {
        Row: {
          address: string | null
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          is_active: boolean
          is_main: boolean
          name: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          is_main?: boolean
          name: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          is_main?: boolean
          name?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "branches_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      brands: {
        Row: {
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          is_active: boolean
          name: string
          notes: string | null
          sort_order: number
          updated_at: string
          updated_by: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
          website?: string | null
        }
        Update: {
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "brands_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_lines: {
        Row: {
          account_id: string
          amount: number
          branch_id: string | null
          budget_id: string
          company_id: string
          cost_center: string | null
          created_at: string
          department: string | null
          id: string
          notes: string | null
          period_month: string
          project: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount?: number
          branch_id?: string | null
          budget_id: string
          company_id: string
          cost_center?: string | null
          created_at?: string
          department?: string | null
          id?: string
          notes?: string | null
          period_month: string
          project?: string | null
          updated_at?: string
        }
        Update: {
          account_id?: string
          amount?: number
          branch_id?: string | null
          budget_id?: string
          company_id?: string
          cost_center?: string | null
          created_at?: string
          department?: string | null
          id?: string
          notes?: string | null
          period_month?: string
          project?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budget_lines_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budget_lines_budget_id_fkey"
            columns: ["budget_id"]
            isOneToOne: false
            referencedRelation: "budgets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budget_lines_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      budgets: {
        Row: {
          branch_id: string | null
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          end_date: string
          fiscal_year_id: string | null
          id: string
          name: string
          notes: string | null
          start_date: string
          status: Database["public"]["Enums"]["budget_status"]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code: string
          deleted_at?: string | null
          end_date: string
          fiscal_year_id?: string | null
          id?: string
          name: string
          notes?: string | null
          start_date: string
          status?: Database["public"]["Enums"]["budget_status"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          branch_id?: string | null
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          end_date?: string
          fiscal_year_id?: string | null
          id?: string
          name?: string
          notes?: string | null
          start_date?: string
          status?: Database["public"]["Enums"]["budget_status"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "budgets_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budgets_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budgets_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
        ]
      }
      business_partners: {
        Row: {
          address_line1: string | null
          address_line2: string | null
          ap_account_id: string | null
          ar_account_id: string | null
          branch_id: string | null
          business_license: string | null
          category_id: string | null
          city_id: string | null
          company_id: string
          company_name: string | null
          country_id: string | null
          created_at: string
          created_by: string | null
          credit_days: number | null
          credit_limit: number | null
          default_currency_code: string | null
          default_language: string | null
          default_payment_term_id: string | null
          default_price_list_id: string | null
          deleted_at: string | null
          discount_percent: number | null
          display_name: string
          email: string | null
          first_name: string | null
          group_id: string | null
          id: string
          image_url: string | null
          is_active: boolean
          is_blocked: boolean
          is_preferred_supplier: boolean
          is_vip: boolean
          last_name: string | null
          lead_time_days: number | null
          loyalty_enabled: boolean
          loyalty_points: number
          loyalty_tier:
            | Database["public"]["Enums"]["partner_loyalty_tier"]
            | null
          metadata: NonNullable<Json>
          minimum_order_qty: number | null
          mobile: string | null
          national_id: string | null
          notes: string | null
          partner_code: string | null
          partner_type: Database["public"]["Enums"]["partner_type"]
          phone: string | null
          postal_code: string | null
          state_id: string | null
          status: Database["public"]["Enums"]["partner_status"]
          supplier_rating: number | null
          tags: string[]
          tax_number: string | null
          updated_at: string
          updated_by: string | null
          website: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          address_line1?: string | null
          address_line2?: string | null
          ap_account_id?: string | null
          ar_account_id?: string | null
          branch_id?: string | null
          business_license?: string | null
          category_id?: string | null
          city_id?: string | null
          company_id: string
          company_name?: string | null
          country_id?: string | null
          created_at?: string
          created_by?: string | null
          credit_days?: number | null
          credit_limit?: number | null
          default_currency_code?: string | null
          default_language?: string | null
          default_payment_term_id?: string | null
          default_price_list_id?: string | null
          deleted_at?: string | null
          discount_percent?: number | null
          display_name: string
          email?: string | null
          first_name?: string | null
          group_id?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_blocked?: boolean
          is_preferred_supplier?: boolean
          is_vip?: boolean
          last_name?: string | null
          lead_time_days?: number | null
          loyalty_enabled?: boolean
          loyalty_points?: number
          loyalty_tier?:
            | Database["public"]["Enums"]["partner_loyalty_tier"]
            | null
          metadata?: NonNullable<Json>
          minimum_order_qty?: number | null
          mobile?: string | null
          national_id?: string | null
          notes?: string | null
          partner_code?: string | null
          partner_type?: Database["public"]["Enums"]["partner_type"]
          phone?: string | null
          postal_code?: string | null
          state_id?: string | null
          status?: Database["public"]["Enums"]["partner_status"]
          supplier_rating?: number | null
          tags?: string[]
          tax_number?: string | null
          updated_at?: string
          updated_by?: string | null
          website?: string | null
          whatsapp?: string | null
        }
        Update: {
          address_line1?: string | null
          address_line2?: string | null
          ap_account_id?: string | null
          ar_account_id?: string | null
          branch_id?: string | null
          business_license?: string | null
          category_id?: string | null
          city_id?: string | null
          company_id?: string
          company_name?: string | null
          country_id?: string | null
          created_at?: string
          created_by?: string | null
          credit_days?: number | null
          credit_limit?: number | null
          default_currency_code?: string | null
          default_language?: string | null
          default_payment_term_id?: string | null
          default_price_list_id?: string | null
          deleted_at?: string | null
          discount_percent?: number | null
          display_name?: string
          email?: string | null
          first_name?: string | null
          group_id?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_blocked?: boolean
          is_preferred_supplier?: boolean
          is_vip?: boolean
          last_name?: string | null
          lead_time_days?: number | null
          loyalty_enabled?: boolean
          loyalty_points?: number
          loyalty_tier?:
            | Database["public"]["Enums"]["partner_loyalty_tier"]
            | null
          metadata?: NonNullable<Json>
          minimum_order_qty?: number | null
          mobile?: string | null
          national_id?: string | null
          notes?: string | null
          partner_code?: string | null
          partner_type?: Database["public"]["Enums"]["partner_type"]
          phone?: string | null
          postal_code?: string | null
          state_id?: string | null
          status?: Database["public"]["Enums"]["partner_status"]
          supplier_rating?: number | null
          tags?: string[]
          tax_number?: string | null
          updated_at?: string
          updated_by?: string | null
          website?: string | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_partners_ap_account_id_fkey"
            columns: ["ap_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_partners_ar_account_id_fkey"
            columns: ["ar_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_partners_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_partners_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "partner_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_partners_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_partners_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_partners_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_partners_default_payment_term_id_fkey"
            columns: ["default_payment_term_id"]
            isOneToOne: false
            referencedRelation: "payment_terms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_partners_default_price_list_id_fkey"
            columns: ["default_price_list_id"]
            isOneToOne: false
            referencedRelation: "price_lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_partners_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "partner_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_partners_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
      cash_sessions: {
        Row: {
          account_id: string
          branch_id: string | null
          closed_at: string | null
          closed_by: string | null
          closing_amount: number | null
          company_id: string
          counted_amount: number | null
          created_at: string
          id: string
          notes: string | null
          opened_at: string
          opened_by: string
          opening_amount: number
          session_no: string | null
          status: Database["public"]["Enums"]["cash_session_status"]
          updated_at: string
          variance: number
        }
        ComputedFields: never
        Insert: {
          account_id: string
          branch_id?: string | null
          closed_at?: string | null
          closed_by?: string | null
          closing_amount?: number | null
          company_id: string
          counted_amount?: number | null
          created_at?: string
          id?: string
          notes?: string | null
          opened_at?: string
          opened_by: string
          opening_amount?: number
          session_no?: string | null
          status?: Database["public"]["Enums"]["cash_session_status"]
          updated_at?: string
          variance?: number
        }
        Update: {
          account_id?: string
          branch_id?: string | null
          closed_at?: string | null
          closed_by?: string | null
          closing_amount?: number | null
          company_id?: string
          counted_amount?: number | null
          created_at?: string
          id?: string
          notes?: string | null
          opened_at?: string
          opened_by?: string
          opening_amount?: number
          session_no?: string | null
          status?: Database["public"]["Enums"]["cash_session_status"]
          updated_at?: string
          variance?: number
        }
        Relationships: [
          {
            foreignKeyName: "cash_sessions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "treasury_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_sessions_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_sessions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      chart_of_accounts: {
        Row: {
          account_class: Database["public"]["Enums"]["account_class"]
          branch_id: string | null
          code: string
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          description: string | null
          id: string
          is_active: boolean
          is_group: boolean
          is_system: boolean
          name: string
          normal_balance: Database["public"]["Enums"]["normal_balance"]
          parent_id: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_class: Database["public"]["Enums"]["account_class"]
          branch_id?: string | null
          code: string
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          is_group?: boolean
          is_system?: boolean
          name: string
          normal_balance: Database["public"]["Enums"]["normal_balance"]
          parent_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_class?: Database["public"]["Enums"]["account_class"]
          branch_id?: string | null
          code?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          is_group?: boolean
          is_system?: boolean
          name?: string
          normal_balance?: Database["public"]["Enums"]["normal_balance"]
          parent_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chart_of_accounts_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chart_of_accounts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chart_of_accounts_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      cheque_books: {
        Row: {
          account_id: string | null
          book_no: string
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          direction: Database["public"]["Enums"]["cheque_direction"]
          end_no: number
          id: string
          is_active: boolean
          next_no: number
          notes: string | null
          prefix: string | null
          start_no: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          book_no: string
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          direction: Database["public"]["Enums"]["cheque_direction"]
          end_no: number
          id?: string
          is_active?: boolean
          next_no?: number
          notes?: string | null
          prefix?: string | null
          start_no?: number
          updated_at?: string
        }
        Update: {
          account_id?: string | null
          book_no?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          direction?: Database["public"]["Enums"]["cheque_direction"]
          end_no?: number
          id?: string
          is_active?: boolean
          next_no?: number
          notes?: string | null
          prefix?: string | null
          start_no?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cheque_books_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "treasury_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cheque_books_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      cheques: {
        Row: {
          account_id: string | null
          amount: number
          bank_name: string | null
          book_id: string | null
          bounce_reason: string | null
          bounced_at: string | null
          branch_id: string | null
          cheque_no: string
          clear_txn_id: string | null
          cleared_at: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          direction: Database["public"]["Enums"]["cheque_direction"]
          due_date: string | null
          id: string
          issue_date: string
          notes: string | null
          partner_id: string | null
          status: Database["public"]["Enums"]["cheque_status"]
          treasury_txn_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          amount: number
          bank_name?: string | null
          book_id?: string | null
          bounce_reason?: string | null
          bounced_at?: string | null
          branch_id?: string | null
          cheque_no: string
          clear_txn_id?: string | null
          cleared_at?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code: string
          deleted_at?: string | null
          direction: Database["public"]["Enums"]["cheque_direction"]
          due_date?: string | null
          id?: string
          issue_date?: string
          notes?: string | null
          partner_id?: string | null
          status?: Database["public"]["Enums"]["cheque_status"]
          treasury_txn_id?: string | null
          updated_at?: string
        }
        Update: {
          account_id?: string | null
          amount?: number
          bank_name?: string | null
          book_id?: string | null
          bounce_reason?: string | null
          bounced_at?: string | null
          branch_id?: string | null
          cheque_no?: string
          clear_txn_id?: string | null
          cleared_at?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          direction?: Database["public"]["Enums"]["cheque_direction"]
          due_date?: string | null
          id?: string
          issue_date?: string
          notes?: string | null
          partner_id?: string | null
          status?: Database["public"]["Enums"]["cheque_status"]
          treasury_txn_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cheques_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "treasury_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cheques_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "cheque_books"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cheques_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cheques_clear_txn_id_fkey"
            columns: ["clear_txn_id"]
            isOneToOne: false
            referencedRelation: "treasury_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cheques_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cheques_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cheques_treasury_txn_id_fkey"
            columns: ["treasury_txn_id"]
            isOneToOne: false
            referencedRelation: "treasury_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      cities: {
        Row: {
          country_id: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          state_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_id: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          state_id: string
          updated_at?: string
        }
        Update: {
          country_id?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          state_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cities_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cities_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
      colors: {
        Row: {
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          hex_value: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          hex_value?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          hex_value?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "colors_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          address: string | null
          base_currency_code: string
          business_type: Database["public"]["Enums"]["business_type"]
          country: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          email: string | null
          fiscal_year_start_month: number
          id: string
          is_active: boolean
          legal_name: string | null
          logo_url: string | null
          name: string
          phone: string | null
          registration_number: string | null
          tax_id: string | null
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          base_currency_code?: string
          business_type?: Database["public"]["Enums"]["business_type"]
          country?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          email?: string | null
          fiscal_year_start_month?: number
          id?: string
          is_active?: boolean
          legal_name?: string | null
          logo_url?: string | null
          name: string
          phone?: string | null
          registration_number?: string | null
          tax_id?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          address?: string | null
          base_currency_code?: string
          business_type?: Database["public"]["Enums"]["business_type"]
          country?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          email?: string | null
          fiscal_year_start_month?: number
          id?: string
          is_active?: boolean
          legal_name?: string | null
          logo_url?: string | null
          name?: string
          phone?: string | null
          registration_number?: string | null
          tax_id?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      cost_centers: {
        Row: {
          branch_id: string | null
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          department_id: string | null
          id: string
          is_active: boolean
          name: string
          parent_id: string | null
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          department_id?: string | null
          id?: string
          is_active?: boolean
          name: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          branch_id?: string | null
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          department_id?: string | null
          id?: string
          is_active?: boolean
          name?: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cost_centers_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cost_centers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cost_centers_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cost_centers_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "cost_centers"
            referencedColumns: ["id"]
          },
        ]
      }
      countries: {
        Row: {
          created_at: string
          currency_code: string | null
          id: string
          is_active: boolean
          iso2: string
          iso3: string | null
          name: string
          phone_code: string | null
          region: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency_code?: string | null
          id?: string
          is_active?: boolean
          iso2: string
          iso3?: string | null
          name: string
          phone_code?: string | null
          region?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency_code?: string | null
          id?: string
          is_active?: boolean
          iso2?: string
          iso3?: string | null
          name?: string
          phone_code?: string | null
          region?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      coupon_codes: {
        Row: {
          code: string
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          ends_at: string | null
          id: string
          is_active: boolean
          metadata: Json | null
          min_amount: number | null
          partner_id: string | null
          per_customer_limit: number | null
          product_id: string | null
          promotion_id: string | null
          scope: Database["public"]["Enums"]["coupon_scope"]
          sort_order: number | null
          starts_at: string | null
          updated_at: string
          updated_by: string | null
          usage_count: number
          usage_limit: number | null
        }
        ComputedFields: never
        Insert: {
          code: string
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          ends_at?: string | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          min_amount?: number | null
          partner_id?: string | null
          per_customer_limit?: number | null
          product_id?: string | null
          promotion_id?: string | null
          scope?: Database["public"]["Enums"]["coupon_scope"]
          sort_order?: number | null
          starts_at?: string | null
          updated_at?: string
          updated_by?: string | null
          usage_count?: number
          usage_limit?: number | null
        }
        Update: {
          code?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          ends_at?: string | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          min_amount?: number | null
          partner_id?: string | null
          per_customer_limit?: number | null
          product_id?: string | null
          promotion_id?: string | null
          scope?: Database["public"]["Enums"]["coupon_scope"]
          sort_order?: number | null
          starts_at?: string | null
          updated_at?: string
          updated_by?: string | null
          usage_count?: number
          usage_limit?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "coupon_codes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_codes_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_codes_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_codes_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
        ]
      }
      coupon_usage: {
        Row: {
          company_id: string
          coupon_id: string
          currency_code: string | null
          discount_amount: number | null
          id: string
          partner_id: string | null
          reference_id: string | null
          reference_module: string | null
          used_at: string
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          coupon_id: string
          currency_code?: string | null
          discount_amount?: number | null
          id?: string
          partner_id?: string | null
          reference_id?: string | null
          reference_module?: string | null
          used_at?: string
          used_by?: string | null
        }
        Update: {
          company_id?: string
          coupon_id?: string
          currency_code?: string | null
          discount_amount?: number | null
          id?: string
          partner_id?: string | null
          reference_id?: string | null
          reference_module?: string | null
          used_at?: string
          used_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "coupon_usage_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_usage_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupon_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_usage_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_notes: {
        Row: {
          amount: number
          branch_id: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          doc_date: string
          doc_no: string
          exchange_rate: number
          id: string
          journal_entry_id: string | null
          notes: string | null
          partner_id: string | null
          partner_name: string | null
          posted_at: string | null
          posted_by: string | null
          reason: string | null
          sales_invoice_id: string | null
          sales_return_id: string | null
          status: Database["public"]["Enums"]["trade_doc_status"]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          doc_date?: string
          doc_no: string
          exchange_rate?: number
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          posted_at?: string | null
          posted_by?: string | null
          reason?: string | null
          sales_invoice_id?: string | null
          sales_return_id?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          amount?: number
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          doc_date?: string
          doc_no?: string
          exchange_rate?: number
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          posted_at?: string | null
          posted_by?: string | null
          reason?: string | null
          sales_invoice_id?: string | null
          sales_return_id?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "credit_notes_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_notes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_notes_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_notes_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_notes_sales_invoice_id_fkey"
            columns: ["sales_invoice_id"]
            isOneToOne: false
            referencedRelation: "sales_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_notes_sales_return_id_fkey"
            columns: ["sales_return_id"]
            isOneToOne: false
            referencedRelation: "sales_returns"
            referencedColumns: ["id"]
          },
        ]
      }
      currencies: {
        Row: {
          code: string
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          exchange_rate: number
          id: string
          is_active: boolean
          is_base: boolean
          name: string
          precision: number
          symbol: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          exchange_rate?: number
          id?: string
          is_active?: boolean
          is_base?: boolean
          name: string
          precision?: number
          symbol?: string
          updated_at?: string
        }
        Update: {
          code?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          exchange_rate?: number
          id?: string
          is_active?: boolean
          is_base?: boolean
          name?: string
          precision?: number
          symbol?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "currencies_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_field_definitions: {
        Row: {
          code: string
          company_id: string
          created_at: string
          created_by: string | null
          default_value: string | null
          deleted_at: string | null
          entity: string
          field_type: Database["public"]["Enums"]["custom_field_type"]
          help_text: string | null
          id: string
          is_active: boolean
          is_required: boolean
          label: string
          options: Json | null
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          company_id: string
          created_at?: string
          created_by?: string | null
          default_value?: string | null
          deleted_at?: string | null
          entity: string
          field_type: Database["public"]["Enums"]["custom_field_type"]
          help_text?: string | null
          id?: string
          is_active?: boolean
          is_required?: boolean
          label: string
          options?: Json | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          code?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          default_value?: string | null
          deleted_at?: string | null
          entity?: string
          field_type?: Database["public"]["Enums"]["custom_field_type"]
          help_text?: string | null
          id?: string
          is_active?: boolean
          is_required?: boolean
          label?: string
          options?: Json | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "custom_field_definitions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_categories: {
        Row: {
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          default_discount_group_id: string | null
          default_price_list_id: string | null
          deleted_at: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          default_discount_group_id?: string | null
          default_price_list_id?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          default_discount_group_id?: string | null
          default_price_list_id?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_categories_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_categories_default_discount_group_id_fkey"
            columns: ["default_discount_group_id"]
            isOneToOne: false
            referencedRelation: "discount_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_categories_default_price_list_id_fkey"
            columns: ["default_price_list_id"]
            isOneToOne: false
            referencedRelation: "price_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_price_lists: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          effective_from: string | null
          effective_to: string | null
          id: string
          is_active: boolean
          partner_id: string
          price_list_id: string
          priority: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          effective_from?: string | null
          effective_to?: string | null
          id?: string
          is_active?: boolean
          partner_id: string
          price_list_id: string
          priority?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          effective_from?: string | null
          effective_to?: string | null
          id?: string
          is_active?: boolean
          partner_id?: string
          price_list_id?: string
          priority?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_price_lists_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_price_lists_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_price_lists_price_list_id_fkey"
            columns: ["price_list_id"]
            isOneToOne: false
            referencedRelation: "price_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      debit_notes: {
        Row: {
          amount: number
          branch_id: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          doc_date: string
          doc_no: string
          exchange_rate: number
          id: string
          journal_entry_id: string | null
          notes: string | null
          partner_id: string | null
          partner_name: string | null
          posted_at: string | null
          posted_by: string | null
          purchase_invoice_id: string | null
          purchase_return_id: string | null
          reason: string | null
          status: Database["public"]["Enums"]["trade_doc_status"]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          doc_date?: string
          doc_no: string
          exchange_rate?: number
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          posted_at?: string | null
          posted_by?: string | null
          purchase_invoice_id?: string | null
          purchase_return_id?: string | null
          reason?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          amount?: number
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          doc_date?: string
          doc_no?: string
          exchange_rate?: number
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          posted_at?: string | null
          posted_by?: string | null
          purchase_invoice_id?: string | null
          purchase_return_id?: string | null
          reason?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "debit_notes_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debit_notes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debit_notes_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debit_notes_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debit_notes_purchase_invoice_id_fkey"
            columns: ["purchase_invoice_id"]
            isOneToOne: false
            referencedRelation: "purchase_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debit_notes_purchase_return_id_fkey"
            columns: ["purchase_return_id"]
            isOneToOne: false
            referencedRelation: "purchase_returns"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_note_items: {
        Row: {
          company_id: string
          created_at: string
          description: string | null
          doc_id: string
          id: string
          line_no: number
          notes: string | null
          product_id: string | null
          quantity: number
          sales_order_item_id: string | null
          uom_id: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          description?: string | null
          doc_id: string
          id?: string
          line_no: number
          notes?: string | null
          product_id?: string | null
          quantity?: number
          sales_order_item_id?: string | null
          uom_id?: string | null
          variant_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          description?: string | null
          doc_id?: string
          id?: string
          line_no?: number
          notes?: string | null
          product_id?: string | null
          quantity?: number
          sales_order_item_id?: string | null
          uom_id?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "delivery_note_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_note_items_doc_id_fkey"
            columns: ["doc_id"]
            isOneToOne: false
            referencedRelation: "delivery_notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_note_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_note_items_sales_order_item_id_fkey"
            columns: ["sales_order_item_id"]
            isOneToOne: false
            referencedRelation: "sales_order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_note_items_uom_id_fkey"
            columns: ["uom_id"]
            isOneToOne: false
            referencedRelation: "units_of_measure"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_note_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_notes: {
        Row: {
          branch_id: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          doc_date: string
          doc_no: string
          driver: string | null
          id: string
          notes: string | null
          partner_id: string | null
          partner_name: string | null
          posted_at: string | null
          posted_by: string | null
          reference: string | null
          sales_order_id: string | null
          status: Database["public"]["Enums"]["trade_doc_status"]
          stock_txn_id: string | null
          updated_at: string
          updated_by: string | null
          vehicle: string | null
          warehouse_id: string | null
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          doc_date?: string
          doc_no: string
          driver?: string | null
          id?: string
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          posted_at?: string | null
          posted_by?: string | null
          reference?: string | null
          sales_order_id?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          stock_txn_id?: string | null
          updated_at?: string
          updated_by?: string | null
          vehicle?: string | null
          warehouse_id?: string | null
        }
        Update: {
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          doc_date?: string
          doc_no?: string
          driver?: string | null
          id?: string
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          posted_at?: string | null
          posted_by?: string | null
          reference?: string | null
          sales_order_id?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          stock_txn_id?: string | null
          updated_at?: string
          updated_by?: string | null
          vehicle?: string | null
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "delivery_notes_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_notes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_notes_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_notes_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_notes_stock_txn_id_fkey"
            columns: ["stock_txn_id"]
            isOneToOne: false
            referencedRelation: "stock_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_notes_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          is_active: boolean
          manager_user_id: string | null
          name: string
          parent_id: string | null
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          manager_user_id?: string | null
          name: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          manager_user_id?: string | null
          name?: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "departments_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "departments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      discount_campaigns: {
        Row: {
          budget: number | null
          code: string
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          ends_at: string | null
          id: string
          is_active: boolean
          metadata: Json | null
          name: string
          sort_order: number | null
          starts_at: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          budget?: number | null
          code: string
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          ends_at?: string | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          name: string
          sort_order?: number | null
          starts_at?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          budget?: number | null
          code?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          ends_at?: string | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          name?: string
          sort_order?: number | null
          starts_at?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "discount_campaigns_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      discount_groups: {
        Row: {
          buy_qty: number | null
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          discount_type: Database["public"]["Enums"]["discount_type"]
          effective_from: string | null
          effective_to: string | null
          get_qty: number | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
          updated_by: string | null
          value: number
        }
        ComputedFields: never
        Insert: {
          buy_qty?: number | null
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          discount_type?: Database["public"]["Enums"]["discount_type"]
          effective_from?: string | null
          effective_to?: string | null
          get_qty?: number | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
          value?: number
        }
        Update: {
          buy_qty?: number | null
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          discount_type?: Database["public"]["Enums"]["discount_type"]
          effective_from?: string | null
          effective_to?: string | null
          get_qty?: number | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "discount_groups_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      discount_rules: {
        Row: {
          branch_id: string | null
          brand_id: string | null
          buy_qty: number | null
          calc: Database["public"]["Enums"]["discount_calc"]
          category_id: string | null
          code: string
          company_id: string
          created_at: string
          created_by: string | null
          customer_category_id: string | null
          deleted_at: string | null
          ends_at: string | null
          free_product_id: string | null
          get_qty: number | null
          id: string
          is_active: boolean
          max_amount: number | null
          metadata: Json | null
          min_amount: number | null
          min_qty: number | null
          name: string
          partner_id: string | null
          priority: number
          product_id: string | null
          promotion_id: string | null
          scope: Database["public"]["Enums"]["discount_scope"]
          sort_order: number | null
          stackable: boolean
          starts_at: string | null
          updated_at: string
          updated_by: string | null
          value: number
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          brand_id?: string | null
          buy_qty?: number | null
          calc: Database["public"]["Enums"]["discount_calc"]
          category_id?: string | null
          code: string
          company_id: string
          created_at?: string
          created_by?: string | null
          customer_category_id?: string | null
          deleted_at?: string | null
          ends_at?: string | null
          free_product_id?: string | null
          get_qty?: number | null
          id?: string
          is_active?: boolean
          max_amount?: number | null
          metadata?: Json | null
          min_amount?: number | null
          min_qty?: number | null
          name: string
          partner_id?: string | null
          priority?: number
          product_id?: string | null
          promotion_id?: string | null
          scope: Database["public"]["Enums"]["discount_scope"]
          sort_order?: number | null
          stackable?: boolean
          starts_at?: string | null
          updated_at?: string
          updated_by?: string | null
          value?: number
        }
        Update: {
          branch_id?: string | null
          brand_id?: string | null
          buy_qty?: number | null
          calc?: Database["public"]["Enums"]["discount_calc"]
          category_id?: string | null
          code?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          customer_category_id?: string | null
          deleted_at?: string | null
          ends_at?: string | null
          free_product_id?: string | null
          get_qty?: number | null
          id?: string
          is_active?: boolean
          max_amount?: number | null
          metadata?: Json | null
          min_amount?: number | null
          min_qty?: number | null
          name?: string
          partner_id?: string | null
          priority?: number
          product_id?: string | null
          promotion_id?: string | null
          scope?: Database["public"]["Enums"]["discount_scope"]
          sort_order?: number | null
          stackable?: boolean
          starts_at?: string | null
          updated_at?: string
          updated_by?: string | null
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "discount_rules_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_rules_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_rules_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_rules_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_rules_customer_category_id_fkey"
            columns: ["customer_category_id"]
            isOneToOne: false
            referencedRelation: "customer_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_rules_free_product_id_fkey"
            columns: ["free_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_rules_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_rules_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_rules_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
        ]
      }
      exchange_rates: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          currency_id: string
          effective_date: string
          id: string
          rate: number
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_id: string
          effective_date?: string
          id?: string
          rate: number
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_id?: string
          effective_date?: string
          id?: string
          rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "exchange_rates_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchange_rates_currency_id_fkey"
            columns: ["currency_id"]
            isOneToOne: false
            referencedRelation: "currencies"
            referencedColumns: ["id"]
          },
        ]
      }
      expense_categories: {
        Row: {
          account_id: string | null
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          is_active: boolean
          name: string
          parent_id: string | null
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          name: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_id?: string | null
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          name?: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expense_categories_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expense_categories_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expense_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      favorite_products: {
        Row: {
          company_id: string
          created_at: string
          id: string
          product_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          product_id: string
          user_id: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorite_products_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorite_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      fiscal_years: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          end_date: string
          id: string
          name: string
          start_date: string
          status: Database["public"]["Enums"]["period_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          end_date: string
          id?: string
          name: string
          start_date: string
          status?: Database["public"]["Enums"]["period_status"]
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          end_date?: string
          id?: string
          name?: string
          start_date?: string
          status?: Database["public"]["Enums"]["period_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fiscal_years_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      forecast_lines: {
        Row: {
          account_id: string
          amount: number
          branch_id: string | null
          company_id: string
          cost_center: string | null
          created_at: string
          department: string | null
          forecast_id: string
          id: string
          notes: string | null
          period_month: string
          project: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount?: number
          branch_id?: string | null
          company_id: string
          cost_center?: string | null
          created_at?: string
          department?: string | null
          forecast_id: string
          id?: string
          notes?: string | null
          period_month: string
          project?: string | null
          updated_at?: string
        }
        Update: {
          account_id?: string
          amount?: number
          branch_id?: string | null
          company_id?: string
          cost_center?: string | null
          created_at?: string
          department?: string | null
          forecast_id?: string
          id?: string
          notes?: string | null
          period_month?: string
          project?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "forecast_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forecast_lines_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forecast_lines_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forecast_lines_forecast_id_fkey"
            columns: ["forecast_id"]
            isOneToOne: false
            referencedRelation: "forecasts"
            referencedColumns: ["id"]
          },
        ]
      }
      forecasts: {
        Row: {
          branch_id: string | null
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          end_date: string
          fiscal_year_id: string | null
          id: string
          name: string
          notes: string | null
          scenario: string | null
          start_date: string
          status: Database["public"]["Enums"]["budget_status"]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code: string
          deleted_at?: string | null
          end_date: string
          fiscal_year_id?: string | null
          id?: string
          name: string
          notes?: string | null
          scenario?: string | null
          start_date: string
          status?: Database["public"]["Enums"]["budget_status"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          branch_id?: string | null
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          end_date?: string
          fiscal_year_id?: string | null
          id?: string
          name?: string
          notes?: string | null
          scenario?: string | null
          start_date?: string
          status?: Database["public"]["Enums"]["budget_status"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "forecasts_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forecasts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forecasts_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
        ]
      }
      goods_receipt_items: {
        Row: {
          company_id: string
          created_at: string
          description: string | null
          doc_id: string
          id: string
          line_no: number
          notes: string | null
          product_id: string | null
          purchase_order_item_id: string | null
          quantity: number
          unit_cost: number
          uom_id: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          description?: string | null
          doc_id: string
          id?: string
          line_no: number
          notes?: string | null
          product_id?: string | null
          purchase_order_item_id?: string | null
          quantity?: number
          unit_cost?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          description?: string | null
          doc_id?: string
          id?: string
          line_no?: number
          notes?: string | null
          product_id?: string | null
          purchase_order_item_id?: string | null
          quantity?: number
          unit_cost?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "goods_receipt_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipt_items_doc_id_fkey"
            columns: ["doc_id"]
            isOneToOne: false
            referencedRelation: "goods_receipts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipt_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipt_items_purchase_order_item_id_fkey"
            columns: ["purchase_order_item_id"]
            isOneToOne: false
            referencedRelation: "purchase_order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipt_items_uom_id_fkey"
            columns: ["uom_id"]
            isOneToOne: false
            referencedRelation: "units_of_measure"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipt_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      goods_receipts: {
        Row: {
          branch_id: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          doc_date: string
          doc_no: string
          id: string
          notes: string | null
          partner_id: string | null
          partner_name: string | null
          posted_at: string | null
          posted_by: string | null
          purchase_order_id: string | null
          reference: string | null
          status: Database["public"]["Enums"]["trade_doc_status"]
          stock_txn_id: string | null
          updated_at: string
          updated_by: string | null
          warehouse_id: string | null
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          doc_date?: string
          doc_no: string
          id?: string
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          posted_at?: string | null
          posted_by?: string | null
          purchase_order_id?: string | null
          reference?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          stock_txn_id?: string | null
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string | null
        }
        Update: {
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          doc_date?: string
          doc_no?: string
          id?: string
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          posted_at?: string | null
          posted_by?: string | null
          purchase_order_id?: string | null
          reference?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          stock_txn_id?: string | null
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "goods_receipts_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipts_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipts_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipts_stock_txn_id_fkey"
            columns: ["stock_txn_id"]
            isOneToOne: false
            referencedRelation: "stock_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipts_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      governance_archive_entries: {
        Row: {
          archived_at: string
          archived_by: string | null
          company_id: string
          created_at: string
          id: string
          module: string
          protected: boolean
          reason: string | null
          record_id: string
          record_label: string
          restored_at: string | null
          restored_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string
          archived_by?: string | null
          company_id: string
          created_at?: string
          id?: string
          module: string
          protected?: boolean
          reason?: string | null
          record_id: string
          record_label: string
          restored_at?: string | null
          restored_by?: string | null
          updated_at?: string
        }
        Update: {
          archived_at?: string
          archived_by?: string | null
          company_id?: string
          created_at?: string
          id?: string
          module?: string
          protected?: boolean
          reason?: string | null
          record_id?: string
          record_label?: string
          restored_at?: string | null
          restored_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "governance_archive_entries_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      governance_events: {
        Row: {
          action: string
          actor: string | null
          company_id: string
          created_at: string
          detail: string | null
          id: string
          module: string
          ok: boolean
          severity: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor?: string | null
          company_id: string
          created_at?: string
          detail?: string | null
          id?: string
          module: string
          ok?: boolean
          severity?: string
        }
        Update: {
          action?: string
          actor?: string | null
          company_id?: string
          created_at?: string
          detail?: string | null
          id?: string
          module?: string
          ok?: boolean
          severity?: string
        }
        Relationships: [
          {
            foreignKeyName: "governance_events_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      governance_retention_policies: {
        Row: {
          archive_after_days: number | null
          auto_cleanup: boolean
          company_id: string
          created_at: string
          created_by: string | null
          financial_protected: boolean
          id: string
          legal_hold: boolean
          module: string
          retention: number
          scope: string
          scope_id: string | null
          unit: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archive_after_days?: number | null
          auto_cleanup?: boolean
          company_id: string
          created_at?: string
          created_by?: string | null
          financial_protected?: boolean
          id?: string
          legal_hold?: boolean
          module: string
          retention?: number
          scope?: string
          scope_id?: string | null
          unit?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archive_after_days?: number | null
          auto_cleanup?: boolean
          company_id?: string
          created_at?: string
          created_by?: string | null
          financial_protected?: boolean
          id?: string
          legal_hold?: boolean
          module?: string
          retention?: number
          scope?: string
          scope_id?: string | null
          unit?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "governance_retention_policies_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      income_categories: {
        Row: {
          account_id: string | null
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          is_active: boolean
          name: string
          parent_id: string | null
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          name: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_id?: string | null
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          name?: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "income_categories_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "income_categories_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "income_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "income_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_balances: {
        Row: {
          avg_cost: number
          batch_id: string | null
          company_id: string
          id: string
          last_movement_at: string | null
          location_id: string | null
          product_id: string
          qty_damaged: number
          qty_expired: number
          qty_on_hand: number
          qty_reserved: number
          updated_at: string
          variant_id: string | null
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          avg_cost?: number
          batch_id?: string | null
          company_id: string
          id?: string
          last_movement_at?: string | null
          location_id?: string | null
          product_id: string
          qty_damaged?: number
          qty_expired?: number
          qty_on_hand?: number
          qty_reserved?: number
          updated_at?: string
          variant_id?: string | null
          warehouse_id: string
        }
        Update: {
          avg_cost?: number
          batch_id?: string | null
          company_id?: string
          id?: string
          last_movement_at?: string | null
          location_id?: string | null
          product_id?: string
          qty_damaged?: number
          qty_expired?: number
          qty_on_hand?: number
          qty_reserved?: number
          updated_at?: string
          variant_id?: string | null
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_balances_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "inventory_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_balances_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_balances_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "warehouse_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_balances_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_balances_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_balances_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_batches: {
        Row: {
          batch_no: string
          company_id: string
          cost_price: number | null
          created_at: string
          created_by: string | null
          expiry_date: string | null
          id: string
          mfg_date: string | null
          notes: string | null
          product_id: string
          supplier_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          batch_no: string
          company_id: string
          cost_price?: number | null
          created_at?: string
          created_by?: string | null
          expiry_date?: string | null
          id?: string
          mfg_date?: string | null
          notes?: string | null
          product_id: string
          supplier_name?: string | null
          updated_at?: string
        }
        Update: {
          batch_no?: string
          company_id?: string
          cost_price?: number | null
          created_at?: string
          created_by?: string | null
          expiry_date?: string | null
          id?: string
          mfg_date?: string | null
          notes?: string | null
          product_id?: string
          supplier_name?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_batches_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_batches_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_cost_layers: {
        Row: {
          batch_id: string | null
          company_id: string
          created_at: string
          id: string
          product_id: string
          qty_remaining: number
          source_txn_line_id: string | null
          unit_cost: number
          variant_id: string | null
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          company_id: string
          created_at?: string
          id?: string
          product_id: string
          qty_remaining: number
          source_txn_line_id?: string | null
          unit_cost: number
          variant_id?: string | null
          warehouse_id: string
        }
        Update: {
          batch_id?: string | null
          company_id?: string
          created_at?: string
          id?: string
          product_id?: string
          qty_remaining?: number
          source_txn_line_id?: string | null
          unit_cost?: number
          variant_id?: string | null
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_cost_layers_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "inventory_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_cost_layers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_cost_layers_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_cost_layers_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_cost_layers_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_serials: {
        Row: {
          batch_id: string | null
          company_id: string
          created_at: string
          id: string
          location_id: string | null
          notes: string | null
          product_id: string
          serial_no: string
          status: Database["public"]["Enums"]["serial_status"]
          updated_at: string
          variant_id: string | null
          warehouse_id: string | null
          warranty_until: string | null
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          company_id: string
          created_at?: string
          id?: string
          location_id?: string | null
          notes?: string | null
          product_id: string
          serial_no: string
          status?: Database["public"]["Enums"]["serial_status"]
          updated_at?: string
          variant_id?: string | null
          warehouse_id?: string | null
          warranty_until?: string | null
        }
        Update: {
          batch_id?: string | null
          company_id?: string
          created_at?: string
          id?: string
          location_id?: string | null
          notes?: string | null
          product_id?: string
          serial_no?: string
          status?: Database["public"]["Enums"]["serial_status"]
          updated_at?: string
          variant_id?: string | null
          warehouse_id?: string | null
          warranty_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_serials_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "inventory_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_serials_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_serials_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "warehouse_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_serials_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_serials_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_serials_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_settings: {
        Row: {
          allow_negative_stock: boolean
          auto_generate_alerts: boolean
          company_id: string
          expiry_notify_days: number
          low_stock_notify_days: number
          updated_at: string
          updated_by: string | null
          valuation_method: Database["public"]["Enums"]["valuation_method"]
        }
        ComputedFields: never
        Insert: {
          allow_negative_stock?: boolean
          auto_generate_alerts?: boolean
          company_id: string
          expiry_notify_days?: number
          low_stock_notify_days?: number
          updated_at?: string
          updated_by?: string | null
          valuation_method?: Database["public"]["Enums"]["valuation_method"]
        }
        Update: {
          allow_negative_stock?: boolean
          auto_generate_alerts?: boolean
          company_id?: string
          expiry_notify_days?: number
          low_stock_notify_days?: number
          updated_at?: string
          updated_by?: string | null
          valuation_method?: Database["public"]["Enums"]["valuation_method"]
        }
        Relationships: [
          {
            foreignKeyName: "inventory_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_entries: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          branch_id: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          fiscal_year_id: string | null
          id: string
          narration: string | null
          period_id: string | null
          posted_at: string | null
          posted_by: string | null
          posting_date: string
          reference_id: string | null
          reference_module: string | null
          reference_number: string | null
          reversed_by_id: string | null
          reverses_id: string | null
          status: Database["public"]["Enums"]["journal_status"]
          total_credit: number
          total_debit: number
          updated_at: string
          updated_by: string | null
          voucher_number: string
          voucher_type: Database["public"]["Enums"]["voucher_type"]
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          branch_id?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code: string
          deleted_at?: string | null
          fiscal_year_id?: string | null
          id?: string
          narration?: string | null
          period_id?: string | null
          posted_at?: string | null
          posted_by?: string | null
          posting_date: string
          reference_id?: string | null
          reference_module?: string | null
          reference_number?: string | null
          reversed_by_id?: string | null
          reverses_id?: string | null
          status?: Database["public"]["Enums"]["journal_status"]
          total_credit?: number
          total_debit?: number
          updated_at?: string
          updated_by?: string | null
          voucher_number: string
          voucher_type?: Database["public"]["Enums"]["voucher_type"]
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          branch_id?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          fiscal_year_id?: string | null
          id?: string
          narration?: string | null
          period_id?: string | null
          posted_at?: string | null
          posted_by?: string | null
          posting_date?: string
          reference_id?: string | null
          reference_module?: string | null
          reference_number?: string | null
          reversed_by_id?: string | null
          reverses_id?: string | null
          status?: Database["public"]["Enums"]["journal_status"]
          total_credit?: number
          total_debit?: number
          updated_at?: string
          updated_by?: string | null
          voucher_number?: string
          voucher_type?: Database["public"]["Enums"]["voucher_type"]
        }
        Relationships: [
          {
            foreignKeyName: "journal_entries_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entries_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entries_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entries_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "accounting_periods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entries_reversed_by_id_fkey"
            columns: ["reversed_by_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entries_reverses_id_fkey"
            columns: ["reverses_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_entry_lines: {
        Row: {
          account_id: string
          branch_id: string | null
          company_id: string
          cost_center: string | null
          created_at: string
          credit: number
          currency_code: string
          debit: number
          department: string | null
          description: string | null
          exchange_rate: number
          id: string
          journal_id: string
          line_no: number
          project: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          branch_id?: string | null
          company_id: string
          cost_center?: string | null
          created_at?: string
          credit?: number
          currency_code: string
          debit?: number
          department?: string | null
          description?: string | null
          exchange_rate?: number
          id?: string
          journal_id: string
          line_no: number
          project?: string | null
        }
        Update: {
          account_id?: string
          branch_id?: string | null
          company_id?: string
          cost_center?: string | null
          created_at?: string
          credit?: number
          currency_code?: string
          debit?: number
          department?: string | null
          description?: string | null
          exchange_rate?: number
          id?: string
          journal_id?: string
          line_no?: number
          project?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "journal_entry_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entry_lines_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entry_lines_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entry_lines_journal_id_fkey"
            columns: ["journal_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      manufacturers: {
        Row: {
          code: string | null
          company_id: string
          country_id: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          is_active: boolean
          name: string
          notes: string | null
          sort_order: number
          updated_at: string
          updated_by: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          company_id: string
          country_id?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
          website?: string | null
        }
        Update: {
          code?: string | null
          company_id?: string
          country_id?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "manufacturers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manufacturers_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      measurement_categories: {
        Row: {
          code: string
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          code?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "measurement_categories_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_activities: {
        Row: {
          attachment_url: string | null
          body: string | null
          company_id: string
          completed_at: string | null
          contact_id: string | null
          created_at: string
          created_by: string | null
          direction: string | null
          due_at: string | null
          id: string
          kind: Database["public"]["Enums"]["partner_activity_kind"]
          occurred_at: string
          partner_id: string
          subject: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attachment_url?: string | null
          body?: string | null
          company_id: string
          completed_at?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          direction?: string | null
          due_at?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["partner_activity_kind"]
          occurred_at?: string
          partner_id: string
          subject?: string | null
          updated_at?: string
        }
        Update: {
          attachment_url?: string | null
          body?: string | null
          company_id?: string
          completed_at?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          direction?: string | null
          due_at?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["partner_activity_kind"]
          occurred_at?: string
          partner_id?: string
          subject?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_activities_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_activities_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "partner_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_activities_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_addresses: {
        Row: {
          address_line1: string | null
          address_line2: string | null
          attention_to: string | null
          city_id: string | null
          company_id: string
          country_id: string | null
          created_at: string
          created_by: string | null
          id: string
          is_default: boolean
          kind: Database["public"]["Enums"]["partner_address_kind"]
          label: string | null
          notes: string | null
          partner_id: string
          phone: string | null
          postal_code: string | null
          state_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address_line1?: string | null
          address_line2?: string | null
          attention_to?: string | null
          city_id?: string | null
          company_id: string
          country_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_default?: boolean
          kind?: Database["public"]["Enums"]["partner_address_kind"]
          label?: string | null
          notes?: string | null
          partner_id: string
          phone?: string | null
          postal_code?: string | null
          state_id?: string | null
          updated_at?: string
        }
        Update: {
          address_line1?: string | null
          address_line2?: string | null
          attention_to?: string | null
          city_id?: string | null
          company_id?: string
          country_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_default?: boolean
          kind?: Database["public"]["Enums"]["partner_address_kind"]
          label?: string | null
          notes?: string | null
          partner_id?: string
          phone?: string | null
          postal_code?: string | null
          state_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_addresses_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_addresses_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_addresses_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_addresses_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_addresses_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_bank_accounts: {
        Row: {
          account_name: string | null
          account_number: string | null
          bank_name: string
          branch: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string | null
          iban: string | null
          id: string
          is_default: boolean
          notes: string | null
          partner_id: string
          swift: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_name?: string | null
          account_number?: string | null
          bank_name: string
          branch?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code?: string | null
          iban?: string | null
          id?: string
          is_default?: boolean
          notes?: string | null
          partner_id: string
          swift?: string | null
          updated_at?: string
        }
        Update: {
          account_name?: string | null
          account_number?: string | null
          bank_name?: string
          branch?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string | null
          iban?: string | null
          id?: string
          is_default?: boolean
          notes?: string | null
          partner_id?: string
          swift?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_bank_accounts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_bank_accounts_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_categories: {
        Row: {
          color: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          color?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_categories_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_contacts: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          department: string | null
          email: string | null
          first_name: string | null
          id: string
          is_primary: boolean
          job_title: string | null
          last_name: string | null
          mobile: string | null
          notes: string | null
          partner_id: string
          phone: string | null
          role: Database["public"]["Enums"]["partner_contact_role"]
          updated_at: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          department?: string | null
          email?: string | null
          first_name?: string | null
          id?: string
          is_primary?: boolean
          job_title?: string | null
          last_name?: string | null
          mobile?: string | null
          notes?: string | null
          partner_id: string
          phone?: string | null
          role?: Database["public"]["Enums"]["partner_contact_role"]
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          department?: string | null
          email?: string | null
          first_name?: string | null
          id?: string
          is_primary?: boolean
          job_title?: string | null
          last_name?: string | null
          mobile?: string | null
          notes?: string | null
          partner_id?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["partner_contact_role"]
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_contacts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_contacts_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_documents: {
        Row: {
          category: string | null
          company_id: string
          created_at: string
          created_by: string | null
          expires_on: string | null
          id: string
          mime_type: string | null
          notes: string | null
          partner_id: string
          size_bytes: number | null
          title: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          expires_on?: string | null
          id?: string
          mime_type?: string | null
          notes?: string | null
          partner_id: string
          size_bytes?: number | null
          title: string
          updated_at?: string
          url: string
        }
        Update: {
          category?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          expires_on?: string | null
          id?: string
          mime_type?: string | null
          notes?: string | null
          partner_id?: string
          size_bytes?: number | null
          title?: string
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_documents_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_documents_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_groups: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_groups_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_loyalty_transactions: {
        Row: {
          balance_after: number | null
          company_id: string
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          partner_id: string
          points: number
          reference_id: string | null
          reference_module: string | null
          txn_type: Database["public"]["Enums"]["partner_loyalty_txn"]
        }
        ComputedFields: never
        Insert: {
          balance_after?: number | null
          company_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          partner_id: string
          points: number
          reference_id?: string | null
          reference_module?: string | null
          txn_type: Database["public"]["Enums"]["partner_loyalty_txn"]
        }
        Update: {
          balance_after?: number | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          partner_id?: string
          points?: number
          reference_id?: string | null
          reference_module?: string | null
          txn_type?: Database["public"]["Enums"]["partner_loyalty_txn"]
        }
        Relationships: [
          {
            foreignKeyName: "partner_loyalty_transactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_loyalty_transactions_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_notes: {
        Row: {
          body: string
          company_id: string
          created_at: string
          created_by: string | null
          id: string
          partner_id: string
          pinned: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          company_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          partner_id: string
          pinned?: boolean
          updated_at?: string
        }
        Update: {
          body?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          partner_id?: string
          pinned?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_notes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_notes_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_relationships: {
        Row: {
          company_id: string
          created_at: string
          id: string
          notes: string | null
          partner_id: string
          related_partner_id: string
          relation_kind: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          notes?: string | null
          partner_id: string
          related_partner_id: string
          relation_kind: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          partner_id?: string
          related_partner_id?: string
          relation_kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_relationships_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_relationships_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_relationships_related_partner_id_fkey"
            columns: ["related_partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_tags: {
        Row: {
          color: string | null
          company_id: string
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          company_id: string
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          color?: string | null
          company_id?: string
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_tags_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_allocations: {
        Row: {
          amount: number
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          id: string
          notes: string | null
          target_id: string
          target_type: Database["public"]["Enums"]["allocation_target"]
          treasury_txn_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code: string
          id?: string
          notes?: string | null
          target_id: string
          target_type: Database["public"]["Enums"]["allocation_target"]
          treasury_txn_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          id?: string
          notes?: string | null
          target_id?: string
          target_type?: Database["public"]["Enums"]["allocation_target"]
          treasury_txn_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_allocations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_allocations_treasury_txn_id_fkey"
            columns: ["treasury_txn_id"]
            isOneToOne: false
            referencedRelation: "treasury_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_methods: {
        Row: {
          account_id: string | null
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          is_active: boolean
          kind: string | null
          name: string
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          kind?: string | null
          name: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_id?: string | null
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          kind?: string | null
          name?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_methods_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_methods_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_terms: {
        Row: {
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          discount_days: number
          discount_percent: number
          id: string
          is_active: boolean
          name: string
          net_days: number
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          discount_days?: number
          discount_percent?: number
          id?: string
          is_active?: boolean
          name: string
          net_days?: number
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          discount_days?: number
          discount_percent?: number
          id?: string
          is_active?: boolean
          name?: string
          net_days?: number
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_terms_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      posting_rules: {
        Row: {
          code: string
          company_id: string
          created_at: string
          created_by: string | null
          credit_account_id: string | null
          debit_account_id: string | null
          deleted_at: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
          voucher_type: Database["public"]["Enums"]["voucher_type"]
        }
        ComputedFields: never
        Insert: {
          code: string
          company_id: string
          created_at?: string
          created_by?: string | null
          credit_account_id?: string | null
          debit_account_id?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
          voucher_type: Database["public"]["Enums"]["voucher_type"]
        }
        Update: {
          code?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          credit_account_id?: string | null
          debit_account_id?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
          voucher_type?: Database["public"]["Enums"]["voucher_type"]
        }
        Relationships: [
          {
            foreignKeyName: "posting_rules_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posting_rules_credit_account_id_fkey"
            columns: ["credit_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posting_rules_debit_account_id_fkey"
            columns: ["debit_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      price_approvals: {
        Row: {
          change_percent: number | null
          company_id: string
          created_at: string
          effective_date: string
          entity: string
          entity_id: string
          field: string
          id: string
          new_value: number
          old_value: number | null
          price_list_id: string | null
          product_id: string | null
          reason: string | null
          requested_by: string | null
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["price_approval_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          change_percent?: number | null
          company_id: string
          created_at?: string
          effective_date?: string
          entity: string
          entity_id: string
          field: string
          id?: string
          new_value: number
          old_value?: number | null
          price_list_id?: string | null
          product_id?: string | null
          reason?: string | null
          requested_by?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["price_approval_status"]
          updated_at?: string
        }
        Update: {
          change_percent?: number | null
          company_id?: string
          created_at?: string
          effective_date?: string
          entity?: string
          entity_id?: string
          field?: string
          id?: string
          new_value?: number
          old_value?: number | null
          price_list_id?: string | null
          product_id?: string | null
          reason?: string | null
          requested_by?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["price_approval_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_approvals_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_approvals_price_list_id_fkey"
            columns: ["price_list_id"]
            isOneToOne: false
            referencedRelation: "price_lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_approvals_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      price_change_history: {
        Row: {
          approval_id: string | null
          changed_by: string | null
          company_id: string
          created_at: string
          currency_code: string | null
          effective_date: string
          entity: string
          entity_id: string
          field: string
          id: string
          new_value: number | null
          old_value: number | null
          price_list_id: string | null
          product_id: string | null
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          approval_id?: string | null
          changed_by?: string | null
          company_id: string
          created_at?: string
          currency_code?: string | null
          effective_date?: string
          entity: string
          entity_id: string
          field: string
          id?: string
          new_value?: number | null
          old_value?: number | null
          price_list_id?: string | null
          product_id?: string | null
          reason?: string | null
        }
        Update: {
          approval_id?: string | null
          changed_by?: string | null
          company_id?: string
          created_at?: string
          currency_code?: string | null
          effective_date?: string
          entity?: string
          entity_id?: string
          field?: string
          id?: string
          new_value?: number | null
          old_value?: number | null
          price_list_id?: string | null
          product_id?: string | null
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "price_change_history_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_change_history_price_list_id_fkey"
            columns: ["price_list_id"]
            isOneToOne: false
            referencedRelation: "price_lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_change_history_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      price_list_items: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string | null
          deleted_at: string | null
          discount_percent: number
          effective_from: string | null
          effective_to: string | null
          id: string
          is_active: boolean
          max_qty: number | null
          min_qty: number
          notes: string | null
          price: number
          price_list_id: string
          product_id: string
          updated_at: string
          updated_by: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code?: string | null
          deleted_at?: string | null
          discount_percent?: number
          effective_from?: string | null
          effective_to?: string | null
          id?: string
          is_active?: boolean
          max_qty?: number | null
          min_qty?: number
          notes?: string | null
          price: number
          price_list_id: string
          product_id: string
          updated_at?: string
          updated_by?: string | null
          variant_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string | null
          deleted_at?: string | null
          discount_percent?: number
          effective_from?: string | null
          effective_to?: string | null
          id?: string
          is_active?: boolean
          max_qty?: number | null
          min_qty?: number
          notes?: string | null
          price?: number
          price_list_id?: string
          product_id?: string
          updated_at?: string
          updated_by?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "price_list_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_list_items_price_list_id_fkey"
            columns: ["price_list_id"]
            isOneToOne: false
            referencedRelation: "price_lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_list_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_list_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      price_lists: {
        Row: {
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string | null
          deleted_at: string | null
          effective_from: string | null
          effective_to: string | null
          id: string
          is_active: boolean
          is_default: boolean
          kind: Database["public"]["Enums"]["price_list_kind"]
          name: string
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code?: string | null
          deleted_at?: string | null
          effective_from?: string | null
          effective_to?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          kind?: Database["public"]["Enums"]["price_list_kind"]
          name: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string | null
          deleted_at?: string | null
          effective_from?: string | null
          effective_to?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          kind?: Database["public"]["Enums"]["price_list_kind"]
          name?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "price_lists_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      price_rules: {
        Row: {
          branch_id: string | null
          brand_id: string | null
          category_id: string | null
          code: string
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string | null
          deleted_at: string | null
          ends_at: string | null
          id: string
          is_active: boolean
          max_price: number | null
          max_qty: number | null
          min_price: number | null
          min_qty: number | null
          name: string
          notes: string | null
          partner_id: string | null
          price_list_id: string | null
          priority: number
          product_id: string | null
          rule_type: Database["public"]["Enums"]["price_rule_type"]
          sort_order: number | null
          starts_at: string | null
          updated_at: string
          updated_by: string | null
          value: number
          warehouse_id: string | null
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          brand_id?: string | null
          category_id?: string | null
          code: string
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code?: string | null
          deleted_at?: string | null
          ends_at?: string | null
          id?: string
          is_active?: boolean
          max_price?: number | null
          max_qty?: number | null
          min_price?: number | null
          min_qty?: number | null
          name: string
          notes?: string | null
          partner_id?: string | null
          price_list_id?: string | null
          priority?: number
          product_id?: string | null
          rule_type: Database["public"]["Enums"]["price_rule_type"]
          sort_order?: number | null
          starts_at?: string | null
          updated_at?: string
          updated_by?: string | null
          value?: number
          warehouse_id?: string | null
        }
        Update: {
          branch_id?: string | null
          brand_id?: string | null
          category_id?: string | null
          code?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string | null
          deleted_at?: string | null
          ends_at?: string | null
          id?: string
          is_active?: boolean
          max_price?: number | null
          max_qty?: number | null
          min_price?: number | null
          min_qty?: number | null
          name?: string
          notes?: string | null
          partner_id?: string | null
          price_list_id?: string | null
          priority?: number
          product_id?: string | null
          rule_type?: Database["public"]["Enums"]["price_rule_type"]
          sort_order?: number | null
          starts_at?: string | null
          updated_at?: string
          updated_by?: string | null
          value?: number
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "price_rules_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_rules_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_rules_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_rules_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_rules_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_rules_price_list_id_fkey"
            columns: ["price_list_id"]
            isOneToOne: false
            referencedRelation: "price_lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_rules_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_rules_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      product_barcodes: {
        Row: {
          code: string
          company_id: string
          created_at: string
          created_by: string | null
          id: string
          is_primary: boolean
          kind: Database["public"]["Enums"]["barcode_kind"]
          note: string | null
          product_id: string
          supplier_id: string | null
          updated_at: string
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          company_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_primary?: boolean
          kind?: Database["public"]["Enums"]["barcode_kind"]
          note?: string | null
          product_id: string
          supplier_id?: string | null
          updated_at?: string
          variant_id?: string | null
        }
        Update: {
          code?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_primary?: boolean
          kind?: Database["public"]["Enums"]["barcode_kind"]
          note?: string | null
          product_id?: string
          supplier_id?: string | null
          updated_at?: string
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_barcodes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_barcodes_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_barcodes_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_bundle_items: {
        Row: {
          bundle_product_id: string
          company_id: string
          component_product_id: string
          component_variant_id: string | null
          created_at: string
          id: string
          is_optional: boolean
          quantity: number
          sort_order: number
          unit_price: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bundle_product_id: string
          company_id: string
          component_product_id: string
          component_variant_id?: string | null
          created_at?: string
          id?: string
          is_optional?: boolean
          quantity?: number
          sort_order?: number
          unit_price?: number | null
          updated_at?: string
        }
        Update: {
          bundle_product_id?: string
          company_id?: string
          component_product_id?: string
          component_variant_id?: string | null
          created_at?: string
          id?: string
          is_optional?: boolean
          quantity?: number
          sort_order?: number
          unit_price?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_bundle_items_bundle_product_id_fkey"
            columns: ["bundle_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_bundle_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_bundle_items_component_product_id_fkey"
            columns: ["component_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_bundle_items_component_variant_id_fkey"
            columns: ["component_variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_categories: {
        Row: {
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          parent_id: string | null
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      product_documents: {
        Row: {
          category: string | null
          company_id: string
          created_at: string
          created_by: string | null
          id: string
          mime_type: string | null
          note: string | null
          product_id: string
          size_bytes: number | null
          title: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          mime_type?: string | null
          note?: string | null
          product_id: string
          size_bytes?: number | null
          title: string
          updated_at?: string
          url: string
        }
        Update: {
          category?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          mime_type?: string | null
          note?: string | null
          product_id?: string
          size_bytes?: number | null
          title?: string
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_documents_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_documents_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          alt_text: string | null
          company_id: string
          created_at: string
          created_by: string | null
          id: string
          is_primary: boolean
          product_id: string
          sort_order: number
          thumbnail_url: string | null
          updated_at: string
          url: string
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_primary?: boolean
          product_id: string
          sort_order?: number
          thumbnail_url?: string | null
          updated_at?: string
          url: string
          variant_id?: string | null
        }
        Update: {
          alt_text?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_primary?: boolean
          product_id?: string
          sort_order?: number
          thumbnail_url?: string | null
          updated_at?: string
          url?: string
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_images_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_images_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_price_history: {
        Row: {
          changed_by: string | null
          company_id: string
          created_at: string
          currency_code: string | null
          effective_from: string
          id: string
          note: string | null
          old_price: number | null
          price: number
          product_id: string
          tier: Database["public"]["Enums"]["price_tier"]
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          company_id: string
          created_at?: string
          currency_code?: string | null
          effective_from?: string
          id?: string
          note?: string | null
          old_price?: number | null
          price: number
          product_id: string
          tier: Database["public"]["Enums"]["price_tier"]
          variant_id?: string | null
        }
        Update: {
          changed_by?: string | null
          company_id?: string
          created_at?: string
          currency_code?: string | null
          effective_from?: string
          id?: string
          note?: string | null
          old_price?: number | null
          price?: number
          product_id?: string
          tier?: Database["public"]["Enums"]["price_tier"]
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_price_history_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_price_history_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_price_history_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_relationships: {
        Row: {
          company_id: string
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["product_relation_kind"]
          product_id: string
          related_product_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["product_relation_kind"]
          product_id: string
          related_product_id: string
          sort_order?: number
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["product_relation_kind"]
          product_id?: string
          related_product_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_relationships_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_relationships_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_relationships_related_product_id_fkey"
            columns: ["related_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_subcategories: {
        Row: {
          category_id: string
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          category_id: string
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          category_id?: string
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_subcategories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_subcategories_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          attributes: NonNullable<Json>
          barcode: string | null
          company_id: string
          cost_price: number
          created_at: string
          created_by: string | null
          deleted_at: string | null
          height: number | null
          id: string
          image_url: string | null
          is_default: boolean
          length: number | null
          name: string
          product_id: string
          selling_price: number
          sku: string | null
          sort_order: number
          status: Database["public"]["Enums"]["product_status"]
          updated_at: string
          updated_by: string | null
          weight: number | null
          wholesale_price: number | null
          width: number | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          barcode?: string | null
          company_id: string
          cost_price?: number
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          height?: number | null
          id?: string
          image_url?: string | null
          is_default?: boolean
          length?: number | null
          name: string
          product_id: string
          selling_price?: number
          sku?: string | null
          sort_order?: number
          status?: Database["public"]["Enums"]["product_status"]
          updated_at?: string
          updated_by?: string | null
          weight?: number | null
          wholesale_price?: number | null
          width?: number | null
        }
        Update: {
          attributes?: NonNullable<Json>
          barcode?: string | null
          company_id?: string
          cost_price?: number
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          height?: number | null
          id?: string
          image_url?: string | null
          is_default?: boolean
          length?: number | null
          name?: string
          product_id?: string
          selling_price?: number
          sku?: string | null
          sort_order?: number
          status?: Database["public"]["Enums"]["product_status"]
          updated_at?: string
          updated_by?: string | null
          weight?: number | null
          wholesale_price?: number | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          barcode: string | null
          branch_id: string | null
          brand_id: string | null
          category_id: string | null
          company_id: string
          cost_price: number
          country_of_origin: string | null
          created_at: string
          created_by: string | null
          currency_code: string | null
          dealer_price: number | null
          deleted_at: string | null
          description: string | null
          dimension_unit: string | null
          height: number | null
          hs_code: string | null
          id: string
          is_active: boolean
          is_featured: boolean
          is_purchasable: boolean
          is_sellable: boolean
          length: number | null
          manufacturer_id: string | null
          max_stock: number | null
          metadata: NonNullable<Json>
          min_stock: number | null
          name: string
          notes: string | null
          online_price: number | null
          primary_image_url: string | null
          product_type: Database["public"]["Enums"]["product_type"]
          qr_code: string | null
          reorder_level: number | null
          reorder_quantity: number | null
          retail_price: number
          safety_stock: number | null
          short_name: string | null
          sku: string | null
          status: Database["public"]["Enums"]["product_status"]
          subcategory_id: string | null
          tags: string[]
          tax_category_id: string | null
          tax_rate_id: string | null
          track_batches: boolean
          track_expiry: boolean
          track_inventory: boolean
          track_serials: boolean
          unit_id: string | null
          updated_at: string
          updated_by: string | null
          vip_price: number | null
          weight: number | null
          weight_unit: string | null
          wholesale_price: number | null
          width: number | null
        }
        ComputedFields: never
        Insert: {
          barcode?: string | null
          branch_id?: string | null
          brand_id?: string | null
          category_id?: string | null
          company_id: string
          cost_price?: number
          country_of_origin?: string | null
          created_at?: string
          created_by?: string | null
          currency_code?: string | null
          dealer_price?: number | null
          deleted_at?: string | null
          description?: string | null
          dimension_unit?: string | null
          height?: number | null
          hs_code?: string | null
          id?: string
          is_active?: boolean
          is_featured?: boolean
          is_purchasable?: boolean
          is_sellable?: boolean
          length?: number | null
          manufacturer_id?: string | null
          max_stock?: number | null
          metadata?: NonNullable<Json>
          min_stock?: number | null
          name: string
          notes?: string | null
          online_price?: number | null
          primary_image_url?: string | null
          product_type?: Database["public"]["Enums"]["product_type"]
          qr_code?: string | null
          reorder_level?: number | null
          reorder_quantity?: number | null
          retail_price?: number
          safety_stock?: number | null
          short_name?: string | null
          sku?: string | null
          status?: Database["public"]["Enums"]["product_status"]
          subcategory_id?: string | null
          tags?: string[]
          tax_category_id?: string | null
          tax_rate_id?: string | null
          track_batches?: boolean
          track_expiry?: boolean
          track_inventory?: boolean
          track_serials?: boolean
          unit_id?: string | null
          updated_at?: string
          updated_by?: string | null
          vip_price?: number | null
          weight?: number | null
          weight_unit?: string | null
          wholesale_price?: number | null
          width?: number | null
        }
        Update: {
          barcode?: string | null
          branch_id?: string | null
          brand_id?: string | null
          category_id?: string | null
          company_id?: string
          cost_price?: number
          country_of_origin?: string | null
          created_at?: string
          created_by?: string | null
          currency_code?: string | null
          dealer_price?: number | null
          deleted_at?: string | null
          description?: string | null
          dimension_unit?: string | null
          height?: number | null
          hs_code?: string | null
          id?: string
          is_active?: boolean
          is_featured?: boolean
          is_purchasable?: boolean
          is_sellable?: boolean
          length?: number | null
          manufacturer_id?: string | null
          max_stock?: number | null
          metadata?: NonNullable<Json>
          min_stock?: number | null
          name?: string
          notes?: string | null
          online_price?: number | null
          primary_image_url?: string | null
          product_type?: Database["public"]["Enums"]["product_type"]
          qr_code?: string | null
          reorder_level?: number | null
          reorder_quantity?: number | null
          retail_price?: number
          safety_stock?: number | null
          short_name?: string | null
          sku?: string | null
          status?: Database["public"]["Enums"]["product_status"]
          subcategory_id?: string | null
          tags?: string[]
          tax_category_id?: string | null
          tax_rate_id?: string | null
          track_batches?: boolean
          track_expiry?: boolean
          track_inventory?: boolean
          track_serials?: boolean
          unit_id?: string | null
          updated_at?: string
          updated_by?: string | null
          vip_price?: number | null
          weight?: number | null
          weight_unit?: string | null
          wholesale_price?: number | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_manufacturer_id_fkey"
            columns: ["manufacturer_id"]
            isOneToOne: false
            referencedRelation: "manufacturers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "product_subcategories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_tax_category_id_fkey"
            columns: ["tax_category_id"]
            isOneToOne: false
            referencedRelation: "tax_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_tax_rate_id_fkey"
            columns: ["tax_rate_id"]
            isOneToOne: false
            referencedRelation: "tax_rates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units_of_measure"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          budget: number | null
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          customer_id: string | null
          deleted_at: string | null
          description: string | null
          end_date: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          start_date: string | null
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          budget?: number | null
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          deleted_at?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          start_date?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          budget?: number | null
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          deleted_at?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          start_date?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projects_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      promotions: {
        Row: {
          applies_to_channel: string | null
          campaign_id: string | null
          code: string
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          ends_at: string | null
          id: string
          kind: Database["public"]["Enums"]["promotion_kind"]
          metadata: Json | null
          name: string
          priority: number
          requires_coupon: boolean
          sort_order: number | null
          stackable: boolean
          starts_at: string | null
          status: Database["public"]["Enums"]["promotion_status"]
          updated_at: string
          updated_by: string | null
          usage_count: number
          usage_limit: number | null
        }
        ComputedFields: never
        Insert: {
          applies_to_channel?: string | null
          campaign_id?: string | null
          code: string
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          ends_at?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["promotion_kind"]
          metadata?: Json | null
          name: string
          priority?: number
          requires_coupon?: boolean
          sort_order?: number | null
          stackable?: boolean
          starts_at?: string | null
          status?: Database["public"]["Enums"]["promotion_status"]
          updated_at?: string
          updated_by?: string | null
          usage_count?: number
          usage_limit?: number | null
        }
        Update: {
          applies_to_channel?: string | null
          campaign_id?: string | null
          code?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          ends_at?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["promotion_kind"]
          metadata?: Json | null
          name?: string
          priority?: number
          requires_coupon?: boolean
          sort_order?: number | null
          stackable?: boolean
          starts_at?: string | null
          status?: Database["public"]["Enums"]["promotion_status"]
          updated_at?: string
          updated_by?: string | null
          usage_count?: number
          usage_limit?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "promotions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "discount_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_invoice_items: {
        Row: {
          company_id: string
          created_at: string
          description: string | null
          discount_amount: number
          discount_percent: number
          doc_id: string
          id: string
          line_no: number
          line_total: number
          notes: string | null
          product_id: string | null
          purchase_order_item_id: string | null
          quantity: number
          tax_amount: number
          tax_rate: number
          tax_rate_id: string | null
          unit_price: number
          uom_id: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          description?: string | null
          discount_amount?: number
          discount_percent?: number
          doc_id: string
          id?: string
          line_no: number
          line_total?: number
          notes?: string | null
          product_id?: string | null
          purchase_order_item_id?: string | null
          quantity?: number
          tax_amount?: number
          tax_rate?: number
          tax_rate_id?: string | null
          unit_price?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          description?: string | null
          discount_amount?: number
          discount_percent?: number
          doc_id?: string
          id?: string
          line_no?: number
          line_total?: number
          notes?: string | null
          product_id?: string | null
          purchase_order_item_id?: string | null
          quantity?: number
          tax_amount?: number
          tax_rate?: number
          tax_rate_id?: string | null
          unit_price?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_invoice_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_invoice_items_doc_id_fkey"
            columns: ["doc_id"]
            isOneToOne: false
            referencedRelation: "purchase_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_invoice_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_invoice_items_purchase_order_item_id_fkey"
            columns: ["purchase_order_item_id"]
            isOneToOne: false
            referencedRelation: "purchase_order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_invoice_items_tax_rate_id_fkey"
            columns: ["tax_rate_id"]
            isOneToOne: false
            referencedRelation: "tax_rates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_invoice_items_uom_id_fkey"
            columns: ["uom_id"]
            isOneToOne: false
            referencedRelation: "units_of_measure"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_invoice_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_invoices: {
        Row: {
          balance_due: number
          branch_id: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          discount_total: number
          doc_date: string
          doc_no: string
          due_date: string | null
          exchange_rate: number
          goods_receipt_id: string | null
          id: string
          journal_entry_id: string | null
          notes: string | null
          paid_amount: number
          partner_id: string | null
          partner_name: string | null
          payment_term_id: string | null
          posted_at: string | null
          posted_by: string | null
          purchase_order_id: string | null
          reference: string | null
          status: Database["public"]["Enums"]["trade_doc_status"]
          subtotal: number
          supplier_invoice_no: string | null
          tax_inclusive: boolean
          tax_total: number
          terms: string | null
          total: number
          updated_at: string
          updated_by: string | null
          warehouse_id: string | null
        }
        ComputedFields: never
        Insert: {
          balance_due?: number
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          discount_total?: number
          doc_date?: string
          doc_no: string
          due_date?: string | null
          exchange_rate?: number
          goods_receipt_id?: string | null
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          paid_amount?: number
          partner_id?: string | null
          partner_name?: string | null
          payment_term_id?: string | null
          posted_at?: string | null
          posted_by?: string | null
          purchase_order_id?: string | null
          reference?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          subtotal?: number
          supplier_invoice_no?: string | null
          tax_inclusive?: boolean
          tax_total?: number
          terms?: string | null
          total?: number
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string | null
        }
        Update: {
          balance_due?: number
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          discount_total?: number
          doc_date?: string
          doc_no?: string
          due_date?: string | null
          exchange_rate?: number
          goods_receipt_id?: string | null
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          paid_amount?: number
          partner_id?: string | null
          partner_name?: string | null
          payment_term_id?: string | null
          posted_at?: string | null
          posted_by?: string | null
          purchase_order_id?: string | null
          reference?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          subtotal?: number
          supplier_invoice_no?: string | null
          tax_inclusive?: boolean
          tax_total?: number
          terms?: string | null
          total?: number
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_invoices_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_invoices_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_invoices_goods_receipt_id_fkey"
            columns: ["goods_receipt_id"]
            isOneToOne: false
            referencedRelation: "goods_receipts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_invoices_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_invoices_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_invoices_payment_term_id_fkey"
            columns: ["payment_term_id"]
            isOneToOne: false
            referencedRelation: "payment_terms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_invoices_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_invoices_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_order_items: {
        Row: {
          company_id: string
          created_at: string
          description: string | null
          discount_amount: number
          discount_percent: number
          doc_id: string
          id: string
          invoiced_qty: number
          line_no: number
          line_total: number
          notes: string | null
          product_id: string | null
          quantity: number
          received_qty: number
          tax_amount: number
          tax_rate: number
          tax_rate_id: string | null
          unit_price: number
          uom_id: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          description?: string | null
          discount_amount?: number
          discount_percent?: number
          doc_id: string
          id?: string
          invoiced_qty?: number
          line_no: number
          line_total?: number
          notes?: string | null
          product_id?: string | null
          quantity?: number
          received_qty?: number
          tax_amount?: number
          tax_rate?: number
          tax_rate_id?: string | null
          unit_price?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          description?: string | null
          discount_amount?: number
          discount_percent?: number
          doc_id?: string
          id?: string
          invoiced_qty?: number
          line_no?: number
          line_total?: number
          notes?: string | null
          product_id?: string | null
          quantity?: number
          received_qty?: number
          tax_amount?: number
          tax_rate?: number
          tax_rate_id?: string | null
          unit_price?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_order_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_doc_id_fkey"
            columns: ["doc_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_tax_rate_id_fkey"
            columns: ["tax_rate_id"]
            isOneToOne: false
            referencedRelation: "tax_rates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_uom_id_fkey"
            columns: ["uom_id"]
            isOneToOne: false
            referencedRelation: "units_of_measure"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_orders: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          branch_id: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          discount_total: number
          doc_date: string
          doc_no: string
          exchange_rate: number
          expected_date: string | null
          id: string
          invoiced_qty_total: number
          notes: string | null
          partner_id: string | null
          partner_name: string | null
          payment_term_id: string | null
          purchase_request_id: string | null
          received_qty_total: number
          reference: string | null
          shipping_method_id: string | null
          shipping_total: number
          status: Database["public"]["Enums"]["trade_doc_status"]
          subtotal: number
          tax_total: number
          terms: string | null
          total: number
          updated_at: string
          updated_by: string | null
          warehouse_id: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          discount_total?: number
          doc_date?: string
          doc_no: string
          exchange_rate?: number
          expected_date?: string | null
          id?: string
          invoiced_qty_total?: number
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          payment_term_id?: string | null
          purchase_request_id?: string | null
          received_qty_total?: number
          reference?: string | null
          shipping_method_id?: string | null
          shipping_total?: number
          status?: Database["public"]["Enums"]["trade_doc_status"]
          subtotal?: number
          tax_total?: number
          terms?: string | null
          total?: number
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          discount_total?: number
          doc_date?: string
          doc_no?: string
          exchange_rate?: number
          expected_date?: string | null
          id?: string
          invoiced_qty_total?: number
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          payment_term_id?: string | null
          purchase_request_id?: string | null
          received_qty_total?: number
          reference?: string | null
          shipping_method_id?: string | null
          shipping_total?: number
          status?: Database["public"]["Enums"]["trade_doc_status"]
          subtotal?: number
          tax_total?: number
          terms?: string | null
          total?: number
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_payment_term_id_fkey"
            columns: ["payment_term_id"]
            isOneToOne: false
            referencedRelation: "payment_terms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_purchase_request_id_fkey"
            columns: ["purchase_request_id"]
            isOneToOne: false
            referencedRelation: "purchase_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_shipping_method_id_fkey"
            columns: ["shipping_method_id"]
            isOneToOne: false
            referencedRelation: "shipping_methods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_request_items: {
        Row: {
          company_id: string
          created_at: string
          description: string | null
          doc_id: string
          estimated_price: number
          id: string
          line_no: number
          notes: string | null
          product_id: string | null
          quantity: number
          uom_id: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          description?: string | null
          doc_id: string
          estimated_price?: number
          id?: string
          line_no: number
          notes?: string | null
          product_id?: string | null
          quantity?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          description?: string | null
          doc_id?: string
          estimated_price?: number
          id?: string
          line_no?: number
          notes?: string | null
          product_id?: string | null
          quantity?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_request_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_request_items_doc_id_fkey"
            columns: ["doc_id"]
            isOneToOne: false
            referencedRelation: "purchase_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_request_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_request_items_uom_id_fkey"
            columns: ["uom_id"]
            isOneToOne: false
            referencedRelation: "units_of_measure"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_request_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_requests: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          branch_id: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          department_id: string | null
          doc_date: string
          doc_no: string
          id: string
          notes: string | null
          reference: string | null
          requested_by_user: string | null
          required_by: string | null
          status: Database["public"]["Enums"]["trade_doc_status"]
          updated_at: string
          updated_by: string | null
          warehouse_id: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          department_id?: string | null
          doc_date?: string
          doc_no: string
          id?: string
          notes?: string | null
          reference?: string | null
          requested_by_user?: string | null
          required_by?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          department_id?: string | null
          doc_date?: string
          doc_no?: string
          id?: string
          notes?: string | null
          reference?: string | null
          requested_by_user?: string | null
          required_by?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_requests_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_requests_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_requests_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_requests_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_return_items: {
        Row: {
          company_id: string
          created_at: string
          description: string | null
          doc_id: string
          id: string
          invoice_item_id: string | null
          line_no: number
          line_total: number
          notes: string | null
          product_id: string | null
          quantity: number
          tax_amount: number
          tax_rate: number
          unit_price: number
          uom_id: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          description?: string | null
          doc_id: string
          id?: string
          invoice_item_id?: string | null
          line_no: number
          line_total?: number
          notes?: string | null
          product_id?: string | null
          quantity?: number
          tax_amount?: number
          tax_rate?: number
          unit_price?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          description?: string | null
          doc_id?: string
          id?: string
          invoice_item_id?: string | null
          line_no?: number
          line_total?: number
          notes?: string | null
          product_id?: string | null
          quantity?: number
          tax_amount?: number
          tax_rate?: number
          unit_price?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_return_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_return_items_doc_id_fkey"
            columns: ["doc_id"]
            isOneToOne: false
            referencedRelation: "purchase_returns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_return_items_invoice_item_id_fkey"
            columns: ["invoice_item_id"]
            isOneToOne: false
            referencedRelation: "purchase_invoice_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_return_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_return_items_uom_id_fkey"
            columns: ["uom_id"]
            isOneToOne: false
            referencedRelation: "units_of_measure"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_return_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_returns: {
        Row: {
          branch_id: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          doc_date: string
          doc_no: string
          exchange_rate: number
          id: string
          journal_entry_id: string | null
          notes: string | null
          partner_id: string | null
          partner_name: string | null
          posted_at: string | null
          posted_by: string | null
          purchase_invoice_id: string | null
          reason: string | null
          status: Database["public"]["Enums"]["trade_doc_status"]
          stock_txn_id: string | null
          subtotal: number
          tax_total: number
          total: number
          updated_at: string
          updated_by: string | null
          warehouse_id: string | null
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          doc_date?: string
          doc_no: string
          exchange_rate?: number
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          posted_at?: string | null
          posted_by?: string | null
          purchase_invoice_id?: string | null
          reason?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          stock_txn_id?: string | null
          subtotal?: number
          tax_total?: number
          total?: number
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string | null
        }
        Update: {
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          doc_date?: string
          doc_no?: string
          exchange_rate?: number
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          posted_at?: string | null
          posted_by?: string | null
          purchase_invoice_id?: string | null
          reason?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          stock_txn_id?: string | null
          subtotal?: number
          tax_total?: number
          total?: number
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_returns_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_returns_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_returns_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_returns_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_returns_purchase_invoice_id_fkey"
            columns: ["purchase_invoice_id"]
            isOneToOne: false
            referencedRelation: "purchase_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_returns_stock_txn_id_fkey"
            columns: ["stock_txn_id"]
            isOneToOne: false
            referencedRelation: "stock_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_returns_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      recently_viewed_products: {
        Row: {
          company_id: string
          id: string
          product_id: string
          user_id: string
          viewed_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          id?: string
          product_id: string
          user_id: string
          viewed_at?: string
        }
        Update: {
          company_id?: string
          id?: string
          product_id?: string
          user_id?: string
          viewed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recently_viewed_products_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recently_viewed_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      recurring_journal_lines: {
        Row: {
          account_id: string
          branch_id: string | null
          company_id: string
          cost_center: string | null
          created_at: string
          credit: number
          currency_code: string
          debit: number
          department: string | null
          description: string | null
          exchange_rate: number
          id: string
          line_no: number
          project: string | null
          recurring_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          branch_id?: string | null
          company_id: string
          cost_center?: string | null
          created_at?: string
          credit?: number
          currency_code: string
          debit?: number
          department?: string | null
          description?: string | null
          exchange_rate?: number
          id?: string
          line_no: number
          project?: string | null
          recurring_id: string
        }
        Update: {
          account_id?: string
          branch_id?: string | null
          company_id?: string
          cost_center?: string | null
          created_at?: string
          credit?: number
          currency_code?: string
          debit?: number
          department?: string | null
          description?: string | null
          exchange_rate?: number
          id?: string
          line_no?: number
          project?: string | null
          recurring_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recurring_journal_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_journal_lines_recurring_id_fkey"
            columns: ["recurring_id"]
            isOneToOne: false
            referencedRelation: "recurring_journals"
            referencedColumns: ["id"]
          },
        ]
      }
      recurring_journal_runs: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          error: string | null
          id: string
          journal_id: string | null
          recurring_id: string
          run_date: string
          status: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          error?: string | null
          id?: string
          journal_id?: string | null
          recurring_id: string
          run_date: string
          status: string
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          error?: string | null
          id?: string
          journal_id?: string | null
          recurring_id?: string
          run_date?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "recurring_journal_runs_journal_id_fkey"
            columns: ["journal_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_journal_runs_recurring_id_fkey"
            columns: ["recurring_id"]
            isOneToOne: false
            referencedRelation: "recurring_journals"
            referencedColumns: ["id"]
          },
        ]
      }
      recurring_journals: {
        Row: {
          auto_post: boolean
          branch_id: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          description: string | null
          end_date: string | null
          frequency: Database["public"]["Enums"]["recurring_frequency"]
          id: string
          interval_count: number
          last_run_date: string | null
          max_occurrences: number | null
          name: string
          narration_template: string | null
          next_run_date: string
          notify_user_ids: string[]
          occurrences_generated: number
          reference_prefix: string | null
          require_approval: boolean
          start_date: string
          status: Database["public"]["Enums"]["recurring_status"]
          total_credit: number
          total_debit: number
          updated_at: string
          updated_by: string | null
          voucher_type: Database["public"]["Enums"]["voucher_type"]
        }
        ComputedFields: never
        Insert: {
          auto_post?: boolean
          branch_id?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code: string
          deleted_at?: string | null
          description?: string | null
          end_date?: string | null
          frequency: Database["public"]["Enums"]["recurring_frequency"]
          id?: string
          interval_count?: number
          last_run_date?: string | null
          max_occurrences?: number | null
          name: string
          narration_template?: string | null
          next_run_date: string
          notify_user_ids?: string[]
          occurrences_generated?: number
          reference_prefix?: string | null
          require_approval?: boolean
          start_date: string
          status?: Database["public"]["Enums"]["recurring_status"]
          total_credit?: number
          total_debit?: number
          updated_at?: string
          updated_by?: string | null
          voucher_type?: Database["public"]["Enums"]["voucher_type"]
        }
        Update: {
          auto_post?: boolean
          branch_id?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          description?: string | null
          end_date?: string | null
          frequency?: Database["public"]["Enums"]["recurring_frequency"]
          id?: string
          interval_count?: number
          last_run_date?: string | null
          max_occurrences?: number | null
          name?: string
          narration_template?: string | null
          next_run_date?: string
          notify_user_ids?: string[]
          occurrences_generated?: number
          reference_prefix?: string | null
          require_approval?: boolean
          start_date?: string
          status?: Database["public"]["Enums"]["recurring_status"]
          total_credit?: number
          total_debit?: number
          updated_at?: string
          updated_by?: string | null
          voucher_type?: Database["public"]["Enums"]["voucher_type"]
        }
        Relationships: [
          {
            foreignKeyName: "recurring_journals_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_journals_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      report_favorites: {
        Row: {
          company_id: string
          created_at: string
          id: string
          label: string | null
          report_key: string
          sort_order: number
          template_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          label?: string | null
          report_key: string
          sort_order?: number
          template_id?: string | null
          user_id: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          label?: string | null
          report_key?: string
          sort_order?: number
          template_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_favorites_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_favorites_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "report_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      report_schedule_runs: {
        Row: {
          company_id: string
          created_at: string
          duration_ms: number | null
          error: string | null
          finished_at: string | null
          id: string
          schedule_id: string
          started_at: string
          status: string
          triggered_by: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          finished_at?: string | null
          id?: string
          schedule_id: string
          started_at?: string
          status: string
          triggered_by?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          finished_at?: string | null
          id?: string
          schedule_id?: string
          started_at?: string
          status?: string
          triggered_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "report_schedule_runs_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "report_schedules"
            referencedColumns: ["id"]
          },
        ]
      }
      report_schedules: {
        Row: {
          branch_id: string | null
          company_id: string
          created_at: string
          frequency: string
          id: string
          last_run_at: string | null
          name: string
          next_run_at: string | null
          notes: string | null
          params: NonNullable<Json>
          recipients: string[]
          report_key: string
          status: string
          template_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          company_id: string
          created_at?: string
          frequency: string
          id?: string
          last_run_at?: string | null
          name: string
          next_run_at?: string | null
          notes?: string | null
          params?: NonNullable<Json>
          recipients?: string[]
          report_key: string
          status?: string
          template_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          branch_id?: string | null
          company_id?: string
          created_at?: string
          frequency?: string
          id?: string
          last_run_at?: string | null
          name?: string
          next_run_at?: string | null
          notes?: string | null
          params?: NonNullable<Json>
          recipients?: string[]
          report_key?: string
          status?: string
          template_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_schedules_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_schedules_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "report_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      report_templates: {
        Row: {
          columns: NonNullable<Json>
          company_id: string
          created_at: string
          description: string | null
          filters: NonNullable<Json>
          grouping: NonNullable<Json>
          id: string
          is_shared: boolean
          layout: NonNullable<Json>
          name: string
          report_key: string
          sort: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          columns?: NonNullable<Json>
          company_id: string
          created_at?: string
          description?: string | null
          filters?: NonNullable<Json>
          grouping?: NonNullable<Json>
          id?: string
          is_shared?: boolean
          layout?: NonNullable<Json>
          name: string
          report_key: string
          sort?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          columns?: NonNullable<Json>
          company_id?: string
          created_at?: string
          description?: string | null
          filters?: NonNullable<Json>
          grouping?: NonNullable<Json>
          id?: string
          is_shared?: boolean
          layout?: NonNullable<Json>
          name?: string
          report_key?: string
          sort?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_templates_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_invoice_items: {
        Row: {
          company_id: string
          created_at: string
          description: string | null
          discount_amount: number
          discount_percent: number
          doc_id: string
          id: string
          line_no: number
          line_total: number
          notes: string | null
          product_id: string | null
          quantity: number
          sales_order_item_id: string | null
          tax_amount: number
          tax_rate: number
          tax_rate_id: string | null
          unit_price: number
          uom_id: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          description?: string | null
          discount_amount?: number
          discount_percent?: number
          doc_id: string
          id?: string
          line_no: number
          line_total?: number
          notes?: string | null
          product_id?: string | null
          quantity?: number
          sales_order_item_id?: string | null
          tax_amount?: number
          tax_rate?: number
          tax_rate_id?: string | null
          unit_price?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          description?: string | null
          discount_amount?: number
          discount_percent?: number
          doc_id?: string
          id?: string
          line_no?: number
          line_total?: number
          notes?: string | null
          product_id?: string | null
          quantity?: number
          sales_order_item_id?: string | null
          tax_amount?: number
          tax_rate?: number
          tax_rate_id?: string | null
          unit_price?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_invoice_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_invoice_items_doc_id_fkey"
            columns: ["doc_id"]
            isOneToOne: false
            referencedRelation: "sales_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_invoice_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_invoice_items_sales_order_item_id_fkey"
            columns: ["sales_order_item_id"]
            isOneToOne: false
            referencedRelation: "sales_order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_invoice_items_tax_rate_id_fkey"
            columns: ["tax_rate_id"]
            isOneToOne: false
            referencedRelation: "tax_rates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_invoice_items_uom_id_fkey"
            columns: ["uom_id"]
            isOneToOne: false
            referencedRelation: "units_of_measure"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_invoice_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_invoices: {
        Row: {
          balance_due: number
          branch_id: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          delivery_note_id: string | null
          discount_total: number
          doc_date: string
          doc_no: string
          due_date: string | null
          exchange_rate: number
          id: string
          journal_entry_id: string | null
          notes: string | null
          paid_amount: number
          partner_id: string | null
          partner_name: string | null
          payment_term_id: string | null
          posted_at: string | null
          posted_by: string | null
          price_list_id: string | null
          reference: string | null
          sales_order_id: string | null
          status: Database["public"]["Enums"]["trade_doc_status"]
          subtotal: number
          tax_inclusive: boolean
          tax_total: number
          terms: string | null
          total: number
          updated_at: string
          updated_by: string | null
          warehouse_id: string | null
        }
        ComputedFields: never
        Insert: {
          balance_due?: number
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          delivery_note_id?: string | null
          discount_total?: number
          doc_date?: string
          doc_no: string
          due_date?: string | null
          exchange_rate?: number
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          paid_amount?: number
          partner_id?: string | null
          partner_name?: string | null
          payment_term_id?: string | null
          posted_at?: string | null
          posted_by?: string | null
          price_list_id?: string | null
          reference?: string | null
          sales_order_id?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          subtotal?: number
          tax_inclusive?: boolean
          tax_total?: number
          terms?: string | null
          total?: number
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string | null
        }
        Update: {
          balance_due?: number
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          delivery_note_id?: string | null
          discount_total?: number
          doc_date?: string
          doc_no?: string
          due_date?: string | null
          exchange_rate?: number
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          paid_amount?: number
          partner_id?: string | null
          partner_name?: string | null
          payment_term_id?: string | null
          posted_at?: string | null
          posted_by?: string | null
          price_list_id?: string | null
          reference?: string | null
          sales_order_id?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          subtotal?: number
          tax_inclusive?: boolean
          tax_total?: number
          terms?: string | null
          total?: number
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_invoices_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_invoices_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_invoices_delivery_note_id_fkey"
            columns: ["delivery_note_id"]
            isOneToOne: false
            referencedRelation: "delivery_notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_invoices_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_invoices_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_invoices_payment_term_id_fkey"
            columns: ["payment_term_id"]
            isOneToOne: false
            referencedRelation: "payment_terms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_invoices_price_list_id_fkey"
            columns: ["price_list_id"]
            isOneToOne: false
            referencedRelation: "price_lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_invoices_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_invoices_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_order_items: {
        Row: {
          company_id: string
          created_at: string
          delivered_qty: number
          description: string | null
          discount_amount: number
          discount_percent: number
          doc_id: string
          id: string
          invoiced_qty: number
          line_no: number
          line_total: number
          notes: string | null
          product_id: string | null
          quantity: number
          reservation_id: string | null
          tax_amount: number
          tax_rate: number
          tax_rate_id: string | null
          unit_price: number
          uom_id: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          delivered_qty?: number
          description?: string | null
          discount_amount?: number
          discount_percent?: number
          doc_id: string
          id?: string
          invoiced_qty?: number
          line_no: number
          line_total?: number
          notes?: string | null
          product_id?: string | null
          quantity?: number
          reservation_id?: string | null
          tax_amount?: number
          tax_rate?: number
          tax_rate_id?: string | null
          unit_price?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          delivered_qty?: number
          description?: string | null
          discount_amount?: number
          discount_percent?: number
          doc_id?: string
          id?: string
          invoiced_qty?: number
          line_no?: number
          line_total?: number
          notes?: string | null
          product_id?: string | null
          quantity?: number
          reservation_id?: string | null
          tax_amount?: number
          tax_rate?: number
          tax_rate_id?: string | null
          unit_price?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_order_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_order_items_doc_id_fkey"
            columns: ["doc_id"]
            isOneToOne: false
            referencedRelation: "sales_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_order_items_tax_rate_id_fkey"
            columns: ["tax_rate_id"]
            isOneToOne: false
            referencedRelation: "tax_rates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_order_items_uom_id_fkey"
            columns: ["uom_id"]
            isOneToOne: false
            referencedRelation: "units_of_measure"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_orders: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          branch_id: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          company_id: string
          contact_id: string | null
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          delivered_qty_total: number
          delivery_date: string | null
          discount_total: number
          doc_date: string
          doc_no: string
          exchange_rate: number
          id: string
          invoiced_qty_total: number
          notes: string | null
          partner_id: string | null
          partner_name: string | null
          payment_term_id: string | null
          price_list_id: string | null
          quotation_id: string | null
          reference: string | null
          shipping_address: Json | null
          shipping_method_id: string | null
          shipping_total: number
          status: Database["public"]["Enums"]["trade_doc_status"]
          subtotal: number
          tax_total: number
          terms: string | null
          total: number
          updated_at: string
          updated_by: string | null
          warehouse_id: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id: string
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          delivered_qty_total?: number
          delivery_date?: string | null
          discount_total?: number
          doc_date?: string
          doc_no: string
          exchange_rate?: number
          id?: string
          invoiced_qty_total?: number
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          payment_term_id?: string | null
          price_list_id?: string | null
          quotation_id?: string | null
          reference?: string | null
          shipping_address?: Json | null
          shipping_method_id?: string | null
          shipping_total?: number
          status?: Database["public"]["Enums"]["trade_doc_status"]
          subtotal?: number
          tax_total?: number
          terms?: string | null
          total?: number
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id?: string
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          delivered_qty_total?: number
          delivery_date?: string | null
          discount_total?: number
          doc_date?: string
          doc_no?: string
          exchange_rate?: number
          id?: string
          invoiced_qty_total?: number
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          payment_term_id?: string | null
          price_list_id?: string | null
          quotation_id?: string | null
          reference?: string | null
          shipping_address?: Json | null
          shipping_method_id?: string | null
          shipping_total?: number
          status?: Database["public"]["Enums"]["trade_doc_status"]
          subtotal?: number
          tax_total?: number
          terms?: string | null
          total?: number
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_orders_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_orders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_orders_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "partner_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_orders_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_orders_payment_term_id_fkey"
            columns: ["payment_term_id"]
            isOneToOne: false
            referencedRelation: "payment_terms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_orders_price_list_id_fkey"
            columns: ["price_list_id"]
            isOneToOne: false
            referencedRelation: "price_lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_orders_quotation_id_fkey"
            columns: ["quotation_id"]
            isOneToOne: false
            referencedRelation: "sales_quotations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_orders_shipping_method_id_fkey"
            columns: ["shipping_method_id"]
            isOneToOne: false
            referencedRelation: "shipping_methods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_orders_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_quotation_items: {
        Row: {
          company_id: string
          created_at: string
          description: string | null
          discount_amount: number
          discount_percent: number
          doc_id: string
          id: string
          line_no: number
          line_total: number
          notes: string | null
          product_id: string | null
          quantity: number
          tax_amount: number
          tax_rate: number
          tax_rate_id: string | null
          unit_price: number
          uom_id: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          description?: string | null
          discount_amount?: number
          discount_percent?: number
          doc_id: string
          id?: string
          line_no: number
          line_total?: number
          notes?: string | null
          product_id?: string | null
          quantity?: number
          tax_amount?: number
          tax_rate?: number
          tax_rate_id?: string | null
          unit_price?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          description?: string | null
          discount_amount?: number
          discount_percent?: number
          doc_id?: string
          id?: string
          line_no?: number
          line_total?: number
          notes?: string | null
          product_id?: string | null
          quantity?: number
          tax_amount?: number
          tax_rate?: number
          tax_rate_id?: string | null
          unit_price?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_quotation_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_quotation_items_doc_id_fkey"
            columns: ["doc_id"]
            isOneToOne: false
            referencedRelation: "sales_quotations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_quotation_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_quotation_items_tax_rate_id_fkey"
            columns: ["tax_rate_id"]
            isOneToOne: false
            referencedRelation: "tax_rates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_quotation_items_uom_id_fkey"
            columns: ["uom_id"]
            isOneToOne: false
            referencedRelation: "units_of_measure"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_quotation_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_quotations: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          branch_id: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          company_id: string
          contact_id: string | null
          converted_to_order_id: string | null
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          discount_total: number
          doc_date: string
          doc_no: string
          exchange_rate: number
          id: string
          notes: string | null
          partner_id: string | null
          partner_name: string | null
          payment_term_id: string | null
          price_list_id: string | null
          reference: string | null
          status: Database["public"]["Enums"]["trade_doc_status"]
          subtotal: number
          tax_total: number
          terms: string | null
          total: number
          updated_at: string
          updated_by: string | null
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id: string
          contact_id?: string | null
          converted_to_order_id?: string | null
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          discount_total?: number
          doc_date?: string
          doc_no: string
          exchange_rate?: number
          id?: string
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          payment_term_id?: string | null
          price_list_id?: string | null
          reference?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          subtotal?: number
          tax_total?: number
          terms?: string | null
          total?: number
          updated_at?: string
          updated_by?: string | null
          valid_until?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id?: string
          contact_id?: string | null
          converted_to_order_id?: string | null
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          discount_total?: number
          doc_date?: string
          doc_no?: string
          exchange_rate?: number
          id?: string
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          payment_term_id?: string | null
          price_list_id?: string | null
          reference?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          subtotal?: number
          tax_total?: number
          terms?: string | null
          total?: number
          updated_at?: string
          updated_by?: string | null
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_quotations_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_quotations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_quotations_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "partner_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_quotations_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_quotations_payment_term_id_fkey"
            columns: ["payment_term_id"]
            isOneToOne: false
            referencedRelation: "payment_terms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_quotations_price_list_id_fkey"
            columns: ["price_list_id"]
            isOneToOne: false
            referencedRelation: "price_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_return_items: {
        Row: {
          company_id: string
          created_at: string
          description: string | null
          doc_id: string
          id: string
          invoice_item_id: string | null
          line_no: number
          line_total: number
          notes: string | null
          product_id: string | null
          quantity: number
          tax_amount: number
          tax_rate: number
          unit_price: number
          uom_id: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          description?: string | null
          doc_id: string
          id?: string
          invoice_item_id?: string | null
          line_no: number
          line_total?: number
          notes?: string | null
          product_id?: string | null
          quantity?: number
          tax_amount?: number
          tax_rate?: number
          unit_price?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          description?: string | null
          doc_id?: string
          id?: string
          invoice_item_id?: string | null
          line_no?: number
          line_total?: number
          notes?: string | null
          product_id?: string | null
          quantity?: number
          tax_amount?: number
          tax_rate?: number
          unit_price?: number
          uom_id?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_return_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_return_items_doc_id_fkey"
            columns: ["doc_id"]
            isOneToOne: false
            referencedRelation: "sales_returns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_return_items_invoice_item_id_fkey"
            columns: ["invoice_item_id"]
            isOneToOne: false
            referencedRelation: "sales_invoice_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_return_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_return_items_uom_id_fkey"
            columns: ["uom_id"]
            isOneToOne: false
            referencedRelation: "units_of_measure"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_return_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_returns: {
        Row: {
          branch_id: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          doc_date: string
          doc_no: string
          exchange_rate: number
          id: string
          journal_entry_id: string | null
          notes: string | null
          partner_id: string | null
          partner_name: string | null
          posted_at: string | null
          posted_by: string | null
          reason: string | null
          sales_invoice_id: string | null
          status: Database["public"]["Enums"]["trade_doc_status"]
          stock_txn_id: string | null
          subtotal: number
          tax_total: number
          total: number
          updated_at: string
          updated_by: string | null
          warehouse_id: string | null
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          doc_date?: string
          doc_no: string
          exchange_rate?: number
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          posted_at?: string | null
          posted_by?: string | null
          reason?: string | null
          sales_invoice_id?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          stock_txn_id?: string | null
          subtotal?: number
          tax_total?: number
          total?: number
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string | null
        }
        Update: {
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          doc_date?: string
          doc_no?: string
          exchange_rate?: number
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          partner_id?: string | null
          partner_name?: string | null
          posted_at?: string | null
          posted_by?: string | null
          reason?: string | null
          sales_invoice_id?: string | null
          status?: Database["public"]["Enums"]["trade_doc_status"]
          stock_txn_id?: string | null
          subtotal?: number
          tax_total?: number
          total?: number
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_returns_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_returns_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_returns_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_returns_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_returns_sales_invoice_id_fkey"
            columns: ["sales_invoice_id"]
            isOneToOne: false
            referencedRelation: "sales_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_returns_stock_txn_id_fkey"
            columns: ["stock_txn_id"]
            isOneToOne: false
            referencedRelation: "stock_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_returns_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      shipping_methods: {
        Row: {
          base_cost: number
          carrier: string | null
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          estimated_days: number | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          base_cost?: number
          carrier?: string | null
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          estimated_days?: number | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          base_cost?: number
          carrier?: string | null
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          estimated_days?: number | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shipping_methods_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      sizes: {
        Row: {
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          is_active: boolean
          name: string
          size_group: string | null
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          name: string
          size_group?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          name?: string
          size_group?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sizes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      states: {
        Row: {
          code: string | null
          country_id: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          country_id: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          code?: string | null
          country_id?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "states_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_alerts: {
        Row: {
          alert_type: Database["public"]["Enums"]["stock_alert_type"]
          batch_id: string | null
          company_id: string
          created_at: string
          current_qty: number | null
          id: string
          message: string | null
          product_id: string
          resolved_at: string | null
          status: Database["public"]["Enums"]["stock_alert_status"]
          threshold: number | null
          variant_id: string | null
          warehouse_id: string | null
        }
        ComputedFields: never
        Insert: {
          alert_type: Database["public"]["Enums"]["stock_alert_type"]
          batch_id?: string | null
          company_id: string
          created_at?: string
          current_qty?: number | null
          id?: string
          message?: string | null
          product_id: string
          resolved_at?: string | null
          status?: Database["public"]["Enums"]["stock_alert_status"]
          threshold?: number | null
          variant_id?: string | null
          warehouse_id?: string | null
        }
        Update: {
          alert_type?: Database["public"]["Enums"]["stock_alert_type"]
          batch_id?: string | null
          company_id?: string
          created_at?: string
          current_qty?: number | null
          id?: string
          message?: string | null
          product_id?: string
          resolved_at?: string | null
          status?: Database["public"]["Enums"]["stock_alert_status"]
          threshold?: number | null
          variant_id?: string | null
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_alerts_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "inventory_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_alerts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_alerts_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_alerts_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_alerts_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_count_items: {
        Row: {
          batch_id: string | null
          company_id: string
          count_id: string
          counted_qty: number
          expected_qty: number
          id: string
          location_id: string | null
          notes: string | null
          product_id: string
          variance: number | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          company_id: string
          count_id: string
          counted_qty?: number
          expected_qty?: number
          id?: string
          location_id?: string | null
          notes?: string | null
          product_id: string
          variance?: never
          variant_id?: string | null
        }
        Update: {
          batch_id?: string | null
          company_id?: string
          count_id?: string
          counted_qty?: number
          expected_qty?: number
          id?: string
          location_id?: string | null
          notes?: string | null
          product_id?: string
          variance?: never
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_count_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "inventory_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_count_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_count_items_count_id_fkey"
            columns: ["count_id"]
            isOneToOne: false
            referencedRelation: "stock_counts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_count_items_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "warehouse_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_count_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_count_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_counts: {
        Row: {
          company_id: string
          count_date: string
          created_at: string
          created_by: string | null
          doc_no: string
          id: string
          notes: string | null
          posted_txn_id: string | null
          status: Database["public"]["Enums"]["stock_count_status"]
          updated_at: string
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          count_date?: string
          created_at?: string
          created_by?: string | null
          doc_no: string
          id?: string
          notes?: string | null
          posted_txn_id?: string | null
          status?: Database["public"]["Enums"]["stock_count_status"]
          updated_at?: string
          warehouse_id: string
        }
        Update: {
          company_id?: string
          count_date?: string
          created_at?: string
          created_by?: string | null
          doc_no?: string
          id?: string
          notes?: string | null
          posted_txn_id?: string | null
          status?: Database["public"]["Enums"]["stock_count_status"]
          updated_at?: string
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_counts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_counts_posted_txn_id_fkey"
            columns: ["posted_txn_id"]
            isOneToOne: false
            referencedRelation: "stock_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_counts_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_doc_series: {
        Row: {
          company_id: string
          next_number: number
          padding: number
          prefix: string
          txn_type: Database["public"]["Enums"]["stock_txn_type"]
        }
        ComputedFields: never
        Insert: {
          company_id: string
          next_number?: number
          padding?: number
          prefix: string
          txn_type: Database["public"]["Enums"]["stock_txn_type"]
        }
        Update: {
          company_id?: string
          next_number?: number
          padding?: number
          prefix?: string
          txn_type?: Database["public"]["Enums"]["stock_txn_type"]
        }
        Relationships: [
          {
            foreignKeyName: "stock_doc_series_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_reservations: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          expires_at: string | null
          id: string
          notes: string | null
          product_id: string
          quantity: number
          reference_id: string | null
          reference_module: string | null
          status: Database["public"]["Enums"]["stock_reservation_status"]
          updated_at: string
          variant_id: string | null
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          notes?: string | null
          product_id: string
          quantity: number
          reference_id?: string | null
          reference_module?: string | null
          status?: Database["public"]["Enums"]["stock_reservation_status"]
          updated_at?: string
          variant_id?: string | null
          warehouse_id: string
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          notes?: string | null
          product_id?: string
          quantity?: number
          reference_id?: string | null
          reference_module?: string | null
          status?: Database["public"]["Enums"]["stock_reservation_status"]
          updated_at?: string
          variant_id?: string | null
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_reservations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_reservations_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_reservations_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_reservations_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_transaction_lines: {
        Row: {
          batch_id: string | null
          company_id: string
          id: string
          line_no: number
          location_id: string | null
          notes: string | null
          product_id: string
          quantity: number
          serial_id: string | null
          total_cost: number
          txn_id: string
          unit_cost: number
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          company_id: string
          id?: string
          line_no?: number
          location_id?: string | null
          notes?: string | null
          product_id: string
          quantity: number
          serial_id?: string | null
          total_cost?: number
          txn_id: string
          unit_cost?: number
          variant_id?: string | null
        }
        Update: {
          batch_id?: string | null
          company_id?: string
          id?: string
          line_no?: number
          location_id?: string | null
          notes?: string | null
          product_id?: string
          quantity?: number
          serial_id?: string | null
          total_cost?: number
          txn_id?: string
          unit_cost?: number
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_transaction_lines_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "inventory_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transaction_lines_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transaction_lines_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "warehouse_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transaction_lines_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transaction_lines_serial_id_fkey"
            columns: ["serial_id"]
            isOneToOne: false
            referencedRelation: "inventory_serials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transaction_lines_txn_id_fkey"
            columns: ["txn_id"]
            isOneToOne: false
            referencedRelation: "stock_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transaction_lines_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_transactions: {
        Row: {
          branch_id: string | null
          company_id: string
          created_at: string
          created_by: string | null
          dest_warehouse_id: string | null
          doc_no: string
          id: string
          notes: string | null
          posted_at: string | null
          posted_by: string | null
          reference_id: string | null
          reference_module: string | null
          status: Database["public"]["Enums"]["stock_txn_status"]
          txn_date: string
          txn_type: Database["public"]["Enums"]["stock_txn_type"]
          updated_at: string
          updated_by: string | null
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          dest_warehouse_id?: string | null
          doc_no: string
          id?: string
          notes?: string | null
          posted_at?: string | null
          posted_by?: string | null
          reference_id?: string | null
          reference_module?: string | null
          status?: Database["public"]["Enums"]["stock_txn_status"]
          txn_date?: string
          txn_type: Database["public"]["Enums"]["stock_txn_type"]
          updated_at?: string
          updated_by?: string | null
          warehouse_id: string
        }
        Update: {
          branch_id?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          dest_warehouse_id?: string | null
          doc_no?: string
          id?: string
          notes?: string | null
          posted_at?: string | null
          posted_by?: string | null
          reference_id?: string | null
          reference_module?: string | null
          status?: Database["public"]["Enums"]["stock_txn_status"]
          txn_date?: string
          txn_type?: Database["public"]["Enums"]["stock_txn_type"]
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_transactions_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transactions_dest_warehouse_id_fkey"
            columns: ["dest_warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transactions_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_categories: {
        Row: {
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_categories_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_price_lists: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          effective_from: string | null
          effective_to: string | null
          id: string
          is_active: boolean
          partner_id: string
          price_list_id: string
          priority: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          effective_from?: string | null
          effective_to?: string | null
          id?: string
          is_active?: boolean
          partner_id: string
          price_list_id: string
          priority?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          effective_from?: string | null
          effective_to?: string | null
          id?: string
          is_active?: boolean
          partner_id?: string
          price_list_id?: string
          priority?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_price_lists_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_price_lists_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_price_lists_price_list_id_fkey"
            columns: ["price_list_id"]
            isOneToOne: false
            referencedRelation: "price_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      tags: {
        Row: {
          color: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          color?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tags_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      tax_categories: {
        Row: {
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tax_categories_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      tax_exemptions: {
        Row: {
          category_id: string | null
          certificate_number: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          ends_at: string | null
          id: string
          is_active: boolean
          partner_id: string | null
          product_id: string | null
          reason: string | null
          sort_order: number | null
          starts_at: string | null
          tax_group_id: string | null
          tax_rate_id: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          certificate_number?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          ends_at?: string | null
          id?: string
          is_active?: boolean
          partner_id?: string | null
          product_id?: string | null
          reason?: string | null
          sort_order?: number | null
          starts_at?: string | null
          tax_group_id?: string | null
          tax_rate_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          category_id?: string | null
          certificate_number?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          ends_at?: string | null
          id?: string
          is_active?: boolean
          partner_id?: string | null
          product_id?: string | null
          reason?: string | null
          sort_order?: number | null
          starts_at?: string | null
          tax_group_id?: string | null
          tax_rate_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tax_exemptions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_exemptions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_exemptions_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_exemptions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_exemptions_tax_group_id_fkey"
            columns: ["tax_group_id"]
            isOneToOne: false
            referencedRelation: "tax_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_exemptions_tax_rate_id_fkey"
            columns: ["tax_rate_id"]
            isOneToOne: false
            referencedRelation: "tax_rates"
            referencedColumns: ["id"]
          },
        ]
      }
      tax_group_rates: {
        Row: {
          company_id: string
          id: string
          sequence: number
          tax_group_id: string
          tax_rate_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          id?: string
          sequence?: number
          tax_group_id: string
          tax_rate_id: string
        }
        Update: {
          company_id?: string
          id?: string
          sequence?: number
          tax_group_id?: string
          tax_rate_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tax_group_rates_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_group_rates_tax_group_id_fkey"
            columns: ["tax_group_id"]
            isOneToOne: false
            referencedRelation: "tax_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_group_rates_tax_rate_id_fkey"
            columns: ["tax_rate_id"]
            isOneToOne: false
            referencedRelation: "tax_rates"
            referencedColumns: ["id"]
          },
        ]
      }
      tax_groups: {
        Row: {
          code: string
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          direction: Database["public"]["Enums"]["tax_direction"]
          id: string
          is_active: boolean
          is_compound: boolean
          name: string
          sort_order: number | null
          tax_kind: Database["public"]["Enums"]["tax_kind"]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          direction?: Database["public"]["Enums"]["tax_direction"]
          id?: string
          is_active?: boolean
          is_compound?: boolean
          name: string
          sort_order?: number | null
          tax_kind?: Database["public"]["Enums"]["tax_kind"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          code?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          direction?: Database["public"]["Enums"]["tax_direction"]
          id?: string
          is_active?: boolean
          is_compound?: boolean
          name?: string
          sort_order?: number | null
          tax_kind?: Database["public"]["Enums"]["tax_kind"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tax_groups_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      tax_jurisdictions: {
        Row: {
          city_id: string | null
          code: string
          company_id: string
          country_id: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          is_active: boolean
          level: Database["public"]["Enums"]["jurisdiction_level"]
          name: string
          postal_code_pattern: string | null
          priority: number
          sort_order: number | null
          state_id: string | null
          tax_group_id: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          city_id?: string | null
          code: string
          company_id: string
          country_id?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          level?: Database["public"]["Enums"]["jurisdiction_level"]
          name: string
          postal_code_pattern?: string | null
          priority?: number
          sort_order?: number | null
          state_id?: string | null
          tax_group_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          city_id?: string | null
          code?: string
          company_id?: string
          country_id?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          level?: Database["public"]["Enums"]["jurisdiction_level"]
          name?: string
          postal_code_pattern?: string | null
          priority?: number
          sort_order?: number | null
          state_id?: string | null
          tax_group_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tax_jurisdictions_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_jurisdictions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_jurisdictions_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_jurisdictions_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_jurisdictions_tax_group_id_fkey"
            columns: ["tax_group_id"]
            isOneToOne: false
            referencedRelation: "tax_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      tax_rates: {
        Row: {
          account_id: string | null
          applies_to_purchases: boolean
          applies_to_sales: boolean
          calc_type: Database["public"]["Enums"]["tax_calc_type"]
          category_id: string | null
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          effective_from: string | null
          effective_to: string | null
          id: string
          is_active: boolean
          is_compound: boolean
          name: string
          rate: number
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          applies_to_purchases?: boolean
          applies_to_sales?: boolean
          calc_type?: Database["public"]["Enums"]["tax_calc_type"]
          category_id?: string | null
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          effective_from?: string | null
          effective_to?: string | null
          id?: string
          is_active?: boolean
          is_compound?: boolean
          name: string
          rate: number
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_id?: string | null
          applies_to_purchases?: boolean
          applies_to_sales?: boolean
          calc_type?: Database["public"]["Enums"]["tax_calc_type"]
          category_id?: string | null
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          effective_from?: string | null
          effective_to?: string | null
          id?: string
          is_active?: boolean
          is_compound?: boolean
          name?: string
          rate?: number
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tax_rates_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_rates_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "tax_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_rates_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_approvals: {
        Row: {
          company_id: string
          created_at: string
          doc_id: string
          doc_type: Database["public"]["Enums"]["trade_doc_type"]
          id: string
          notes: string | null
          requested_by: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          step: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          doc_id: string
          doc_type: Database["public"]["Enums"]["trade_doc_type"]
          id?: string
          notes?: string | null
          requested_by?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          step?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          doc_id?: string
          doc_type?: Database["public"]["Enums"]["trade_doc_type"]
          id?: string
          notes?: string | null
          requested_by?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          step?: string
        }
        Relationships: [
          {
            foreignKeyName: "trade_approvals_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_attachments: {
        Row: {
          company_id: string
          created_at: string
          doc_id: string
          doc_type: Database["public"]["Enums"]["trade_doc_type"]
          id: string
          mime_type: string | null
          name: string
          size_bytes: number | null
          uploaded_by: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          doc_id: string
          doc_type: Database["public"]["Enums"]["trade_doc_type"]
          id?: string
          mime_type?: string | null
          name: string
          size_bytes?: number | null
          uploaded_by?: string | null
          url: string
        }
        Update: {
          company_id?: string
          created_at?: string
          doc_id?: string
          doc_type?: Database["public"]["Enums"]["trade_doc_type"]
          id?: string
          mime_type?: string | null
          name?: string
          size_bytes?: number | null
          uploaded_by?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "trade_attachments_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_doc_series: {
        Row: {
          company_id: string
          created_at: string
          doc_type: Database["public"]["Enums"]["trade_doc_type"]
          id: string
          next_number: number
          padding: number
          prefix: string
          updated_at: string
          year_cursor: number | null
          yearly_reset: boolean
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          doc_type: Database["public"]["Enums"]["trade_doc_type"]
          id?: string
          next_number?: number
          padding?: number
          prefix: string
          updated_at?: string
          year_cursor?: number | null
          yearly_reset?: boolean
        }
        Update: {
          company_id?: string
          created_at?: string
          doc_type?: Database["public"]["Enums"]["trade_doc_type"]
          id?: string
          next_number?: number
          padding?: number
          prefix?: string
          updated_at?: string
          year_cursor?: number | null
          yearly_reset?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "trade_doc_series_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_status_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          company_id: string
          doc_id: string
          doc_type: Database["public"]["Enums"]["trade_doc_type"]
          from_status: Database["public"]["Enums"]["trade_doc_status"] | null
          id: string
          notes: string | null
          to_status: Database["public"]["Enums"]["trade_doc_status"]
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          company_id: string
          doc_id: string
          doc_type: Database["public"]["Enums"]["trade_doc_type"]
          from_status?: Database["public"]["Enums"]["trade_doc_status"] | null
          id?: string
          notes?: string | null
          to_status: Database["public"]["Enums"]["trade_doc_status"]
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          company_id?: string
          doc_id?: string
          doc_type?: Database["public"]["Enums"]["trade_doc_type"]
          from_status?: Database["public"]["Enums"]["trade_doc_status"] | null
          id?: string
          notes?: string | null
          to_status?: Database["public"]["Enums"]["trade_doc_status"]
        }
        Relationships: [
          {
            foreignKeyName: "trade_status_history_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      treasury_accounts: {
        Row: {
          account_number: string | null
          account_type: Database["public"]["Enums"]["treasury_account_type"]
          bank_branch: string | null
          bank_name: string | null
          branch_id: string | null
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          gl_account_id: string | null
          iban: string | null
          id: string
          is_active: boolean
          name: string
          notes: string | null
          opening_balance: number
          swift: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_number?: string | null
          account_type: Database["public"]["Enums"]["treasury_account_type"]
          bank_branch?: string | null
          bank_name?: string | null
          branch_id?: string | null
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code: string
          deleted_at?: string | null
          gl_account_id?: string | null
          iban?: string | null
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          opening_balance?: number
          swift?: string | null
          updated_at?: string
        }
        Update: {
          account_number?: string | null
          account_type?: Database["public"]["Enums"]["treasury_account_type"]
          bank_branch?: string | null
          bank_name?: string | null
          branch_id?: string | null
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          gl_account_id?: string | null
          iban?: string | null
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          opening_balance?: number
          swift?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "treasury_accounts_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treasury_accounts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treasury_accounts_gl_account_id_fkey"
            columns: ["gl_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      treasury_attachments: {
        Row: {
          company_id: string
          created_at: string
          entity: string
          entity_id: string
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          mime_type: string | null
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          entity: string
          entity_id: string
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          uploaded_by?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          entity?: string
          entity_id?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "treasury_attachments_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      treasury_doc_series: {
        Row: {
          company_id: string
          created_at: string
          doc_type: Database["public"]["Enums"]["treasury_doc_type"]
          id: string
          next_number: number
          padding: number
          prefix: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          doc_type: Database["public"]["Enums"]["treasury_doc_type"]
          id?: string
          next_number?: number
          padding?: number
          prefix: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          doc_type?: Database["public"]["Enums"]["treasury_doc_type"]
          id?: string
          next_number?: number
          padding?: number
          prefix?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "treasury_doc_series_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      treasury_transactions: {
        Row: {
          amount: number
          amount_base: number
          branch_id: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          cheque_id: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          description: string | null
          doc_date: string
          doc_no: string
          doc_type: Database["public"]["Enums"]["treasury_doc_type"]
          exchange_rate: number
          from_account_id: string | null
          fx_gain_loss: number
          id: string
          journal_entry_id: string | null
          partner_id: string | null
          payment_method_id: string | null
          posted_at: string | null
          posted_by: string | null
          reference: string | null
          status: Database["public"]["Enums"]["treasury_status"]
          to_account_id: string | null
          to_amount: number | null
          to_exchange_rate: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          amount_base?: number
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          cheque_id?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          currency_code: string
          deleted_at?: string | null
          description?: string | null
          doc_date?: string
          doc_no: string
          doc_type: Database["public"]["Enums"]["treasury_doc_type"]
          exchange_rate?: number
          from_account_id?: string | null
          fx_gain_loss?: number
          id?: string
          journal_entry_id?: string | null
          partner_id?: string | null
          payment_method_id?: string | null
          posted_at?: string | null
          posted_by?: string | null
          reference?: string | null
          status?: Database["public"]["Enums"]["treasury_status"]
          to_account_id?: string | null
          to_amount?: number | null
          to_exchange_rate?: number | null
          updated_at?: string
        }
        Update: {
          amount?: number
          amount_base?: number
          branch_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          cheque_id?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          deleted_at?: string | null
          description?: string | null
          doc_date?: string
          doc_no?: string
          doc_type?: Database["public"]["Enums"]["treasury_doc_type"]
          exchange_rate?: number
          from_account_id?: string | null
          fx_gain_loss?: number
          id?: string
          journal_entry_id?: string | null
          partner_id?: string | null
          payment_method_id?: string | null
          posted_at?: string | null
          posted_by?: string | null
          reference?: string | null
          status?: Database["public"]["Enums"]["treasury_status"]
          to_account_id?: string | null
          to_amount?: number | null
          to_exchange_rate?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "treasury_transactions_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treasury_transactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treasury_transactions_from_account_id_fkey"
            columns: ["from_account_id"]
            isOneToOne: false
            referencedRelation: "treasury_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treasury_transactions_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treasury_transactions_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "business_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treasury_transactions_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treasury_transactions_to_account_id_fkey"
            columns: ["to_account_id"]
            isOneToOne: false
            referencedRelation: "treasury_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      unit_conversions: {
        Row: {
          company_id: string
          created_at: string
          factor: number
          from_unit_id: string
          id: string
          to_unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          factor: number
          from_unit_id: string
          id?: string
          to_unit_id: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          factor?: number
          from_unit_id?: string
          id?: string
          to_unit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "unit_conversions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "unit_conversions_from_unit_id_fkey"
            columns: ["from_unit_id"]
            isOneToOne: false
            referencedRelation: "units_of_measure"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "unit_conversions_to_unit_id_fkey"
            columns: ["to_unit_id"]
            isOneToOne: false
            referencedRelation: "units_of_measure"
            referencedColumns: ["id"]
          },
        ]
      }
      units_of_measure: {
        Row: {
          category_id: string | null
          code: string
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          factor_to_base: number
          id: string
          is_active: boolean
          is_base: boolean
          name: string
          precision: number
          sort_order: number
          symbol: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          code: string
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          factor_to_base?: number
          id?: string
          is_active?: boolean
          is_base?: boolean
          name: string
          precision?: number
          sort_order?: number
          symbol?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          category_id?: string | null
          code?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          factor_to_base?: number
          id?: string
          is_active?: boolean
          is_base?: boolean
          name?: string
          precision?: number
          sort_order?: number
          symbol?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "units_of_measure_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "measurement_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "units_of_measure_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      user_company_roles: {
        Row: {
          company_id: string
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_company_roles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      voucher_series: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          next_number: number
          padding: number
          prefix: string
          updated_at: string
          voucher_type: Database["public"]["Enums"]["voucher_type"]
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          next_number?: number
          padding?: number
          prefix: string
          updated_at?: string
          voucher_type: Database["public"]["Enums"]["voucher_type"]
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          next_number?: number
          padding?: number
          prefix?: string
          updated_at?: string
          voucher_type?: Database["public"]["Enums"]["voucher_type"]
        }
        Relationships: [
          {
            foreignKeyName: "voucher_series_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      warehouse_locations: {
        Row: {
          aisle: string | null
          bin: string | null
          code: string | null
          company_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          is_active: boolean
          name: string
          rack: string | null
          shelf: string | null
          updated_at: string
          updated_by: string | null
          warehouse_id: string
          zone: string | null
        }
        ComputedFields: never
        Insert: {
          aisle?: string | null
          bin?: string | null
          code?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          name: string
          rack?: string | null
          shelf?: string | null
          updated_at?: string
          updated_by?: string | null
          warehouse_id: string
          zone?: string | null
        }
        Update: {
          aisle?: string | null
          bin?: string | null
          code?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          name?: string
          rack?: string | null
          shelf?: string | null
          updated_at?: string
          updated_by?: string | null
          warehouse_id?: string
          zone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "warehouse_locations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warehouse_locations_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      warehouses: {
        Row: {
          address: string | null
          branch_id: string | null
          city_id: string | null
          code: string | null
          company_id: string
          country_id: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          is_active: boolean
          is_main: boolean
          manager_user_id: string | null
          name: string
          sort_order: number
          state_id: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          branch_id?: string | null
          city_id?: string | null
          code?: string | null
          company_id: string
          country_id?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          is_main?: boolean
          manager_user_id?: string | null
          name: string
          sort_order?: number
          state_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          address?: string | null
          branch_id?: string | null
          city_id?: string | null
          code?: string | null
          company_id?: string
          country_id?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          is_main?: boolean
          manager_user_id?: string | null
          name?: string
          sort_order?: number
          state_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "warehouses_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warehouses_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warehouses_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warehouses_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warehouses_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      advance_recurring_date: {
        Args: {
          _d: string
          _freq: Database["public"]["Enums"]["recurring_frequency"]
          _n: number
        }
        Returns: string
      }
      fin_account_ledger: {
        Args: {
          _account: string
          _branch?: string
          _company: string
          _from: string
          _to: string
        }
        Returns: {
          credit: number
          debit: number
          description: string
          journal_id: string
          line_id: string
          narration: string
          posting_date: string
          reference_id: string
          reference_module: string
          reference_number: string
          running_balance: number
          voucher_number: string
          voucher_type: string
        }[]
      }
      fin_aging: {
        Args: {
          _as_of: string
          _branch?: string
          _company: string
          _entity: string
        }
        Returns: {
          current_bucket: number
          d_30: number
          d_60: number
          d_90: number
          over_90: number
          partner_id: string
          partner_name: string
          total: number
        }[]
      }
      fin_balance_sheet: {
        Args: { _as_of: string; _branch?: string; _company: string }
        Returns: {
          account_id: string
          balance: number
          code: string
          name: string
          section: string
        }[]
      }
      fin_bank_reconciliation: {
        Args: {
          _company: string
          _from: string
          _to: string
          _treasury_account: string
        }
        Returns: {
          difference: number
          gl_account_id: string
          gl_credit: number
          gl_debit: number
          gl_net: number
          treasury_account_id: string
          treasury_in: number
          treasury_net: number
          treasury_out: number
        }[]
      }
      fin_budget_vs_actual: {
        Args: { _branch?: string; _budget: string; _company: string }
        Returns: {
          account_class: string
          account_id: string
          actual_amount: number
          budget_amount: number
          code: string
          name: string
          period_month: string
          variance: number
          variance_pct: number
        }[]
      }
      fin_cash_flow_summary: {
        Args: { _branch?: string; _company: string; _from: string; _to: string }
        Returns: {
          inflow: number
          net: number
          outflow: number
        }[]
      }
      fin_cost_center_summary: {
        Args: { _branch?: string; _company: string; _from: string; _to: string }
        Returns: {
          amount: number
          cost_center_code: string
          cost_center_name: string
          txn_count: number
        }[]
      }
      fin_equity_changes: {
        Args: { _branch?: string; _company: string; _from: string; _to: string }
        Returns: {
          account_id: string
          closing_balance: number
          code: string
          contributions: number
          distributions: number
          name: string
          net_profit_share: number
          opening_balance: number
        }[]
      }
      fin_expense_summary: {
        Args: { _branch?: string; _company: string; _from: string; _to: string }
        Returns: {
          account_class: string
          account_id: string
          amount: number
          code: string
          name: string
          txn_count: number
        }[]
      }
      fin_forecast_vs_actual: {
        Args: { _branch?: string; _company: string; _forecast: string }
        Returns: {
          account_class: string
          account_id: string
          actual_amount: number
          code: string
          forecast_amount: number
          name: string
          period_month: string
          variance: number
          variance_pct: number
        }[]
      }
      fin_gl_lines: {
        Args: { _company: string }
        Returns: {
          account_id: string
          branch_id: string
          cost_center: string
          credit: number
          debit: number
          journal_id: string
          line_id: string
          line_no: number
          posting_date: string
        }[]
      }
      fin_inventory_valuation: {
        Args: { _company: string; _warehouse?: string }
        Returns: {
          avg_cost: number
          product_id: string
          product_name: string
          product_sku: string
          qty_on_hand: number
          value: number
          warehouse_id: string
          warehouse_name: string
        }[]
      }
      fin_kpi_snapshot: {
        Args: { _branch?: string; _company: string; _from: string; _to: string }
        Returns: Json
      }
      fin_monthly_trend: {
        Args: { _branch?: string; _company: string; _from: string; _to: string }
        Returns: {
          cash_in: number
          cash_net: number
          cash_out: number
          cogs: number
          net_profit: number
          opex: number
          other_expense: number
          other_income: number
          period_month: string
          revenue: number
        }[]
      }
      fin_pnl: {
        Args: { _branch?: string; _company: string; _from: string; _to: string }
        Returns: {
          account_id: string
          amount: number
          code: string
          name: string
          section: string
        }[]
      }
      fin_tax_summary: {
        Args: { _branch?: string; _company: string; _from: string; _to: string }
        Returns: {
          input_tax: number
          input_taxable: number
          net_tax: number
          output_tax: number
          output_taxable: number
          tax_code: string
          tax_name: string
          tax_rate: number
          tax_rate_id: string
        }[]
      }
      fin_top_n: {
        Args: {
          _branch?: string
          _company: string
          _entity: string
          _from: string
          _limit?: number
          _to: string
        }
        Returns: {
          amount: number
          id: string
          label: string
        }[]
      }
      fin_treasury_position: {
        Args: { _as_of: string; _branch?: string; _company: string }
        Returns: {
          account_id: string
          account_type: string
          closing_balance: number
          code: string
          currency_code: string
          inflow: number
          name: string
          opening_balance: number
          outflow: number
        }[]
      }
      fin_trial_balance: {
        Args: { _branch?: string; _company: string; _from: string; _to: string }
        Returns: {
          account_class: string
          account_id: string
          balance: number
          code: string
          credit: number
          debit: number
          name: string
          normal_balance: string
        }[]
      }
      generate_due_recurring_journals: {
        Args: { _as_of?: string; _company: string }
        Returns: number
      }
      generate_recurring_journal: {
        Args: { _as_of?: string; _recurring: string }
        Returns: string
      }
      governance_archive_record: {
        Args: {
          _company: string
          _module: string
          _protected?: boolean
          _reason: string
          _record_id: string
          _record_label: string
        }
        Returns: {
          archived_at: string
          archived_by: string | null
          company_id: string
          created_at: string
          id: string
          module: string
          protected: boolean
          reason: string | null
          record_id: string
          record_label: string
          restored_at: string | null
          restored_by: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "governance_archive_entries"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      governance_log_event: {
        Args: {
          _action: string
          _company: string
          _detail: string
          _module: string
          _ok?: boolean
          _severity?: string
        }
        Returns: {
          action: string
          actor: string | null
          company_id: string
          created_at: string
          detail: string | null
          id: string
          module: string
          ok: boolean
          severity: string
        }
        SetofOptions: {
          from: "*"
          to: "governance_events"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      governance_restore_archive: {
        Args: { _archive: string }
        Returns: {
          archived_at: string
          archived_by: string | null
          company_id: string
          created_at: string
          id: string
          module: string
          protected: boolean
          reason: string | null
          record_id: string
          record_label: string
          restored_at: string | null
          restored_by: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "governance_archive_entries"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      governance_validate_policy: {
        Args: {
          _auto_cleanup: boolean
          _financial_protected: boolean
          _legal_hold: boolean
          _module: string
          _retention: number
          _unit: string
        }
        Returns: undefined
      }
      has_company_role: {
        Args: {
          _company: string
          _roles: Database["public"]["Enums"]["app_role"][]
          _user: string
        }
        Returns: boolean
      }
      is_company_member: {
        Args: { _company: string; _user: string }
        Returns: boolean
      }
      next_stock_doc_no: {
        Args: {
          _company: string
          _type: Database["public"]["Enums"]["stock_txn_type"]
        }
        Returns: string
      }
      next_trade_doc_no: {
        Args: {
          _company: string
          _type: Database["public"]["Enums"]["trade_doc_type"]
        }
        Returns: string
      }
      next_treasury_doc_no: {
        Args: {
          _company: string
          _type: Database["public"]["Enums"]["treasury_doc_type"]
        }
        Returns: string
      }
      next_voucher_number: {
        Args: {
          _company: string
          _type: Database["public"]["Enums"]["voucher_type"]
        }
        Returns: string
      }
      post_journal: {
        Args: { _je_id: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          branch_id: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          fiscal_year_id: string | null
          id: string
          narration: string | null
          period_id: string | null
          posted_at: string | null
          posted_by: string | null
          posting_date: string
          reference_id: string | null
          reference_module: string | null
          reference_number: string | null
          reversed_by_id: string | null
          reverses_id: string | null
          status: Database["public"]["Enums"]["journal_status"]
          total_credit: number
          total_debit: number
          updated_at: string
          updated_by: string | null
          voucher_number: string
          voucher_type: Database["public"]["Enums"]["voucher_type"]
        }
        SetofOptions: {
          from: "*"
          to: "journal_entries"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      post_stock_transaction: {
        Args: { _txn_id: string }
        Returns: {
          branch_id: string | null
          company_id: string
          created_at: string
          created_by: string | null
          dest_warehouse_id: string | null
          doc_no: string
          id: string
          notes: string | null
          posted_at: string | null
          posted_by: string | null
          reference_id: string | null
          reference_module: string | null
          status: Database["public"]["Enums"]["stock_txn_status"]
          txn_date: string
          txn_type: Database["public"]["Enums"]["stock_txn_type"]
          updated_at: string
          updated_by: string | null
          warehouse_id: string
        }
        SetofOptions: {
          from: "*"
          to: "stock_transactions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      recompute_low_stock_alerts: {
        Args: { _company: string }
        Returns: number
      }
      release_reservation: {
        Args: { _reservation: string }
        Returns: {
          company_id: string
          created_at: string
          created_by: string | null
          expires_at: string | null
          id: string
          notes: string | null
          product_id: string
          quantity: number
          reference_id: string | null
          reference_module: string | null
          status: Database["public"]["Enums"]["stock_reservation_status"]
          updated_at: string
          variant_id: string | null
          warehouse_id: string
        }
        SetofOptions: {
          from: "*"
          to: "stock_reservations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reserve_stock: {
        Args: {
          _company: string
          _product: string
          _qty: number
          _ref_id: string
          _ref_module: string
          _variant: string
          _warehouse: string
        }
        Returns: {
          company_id: string
          created_at: string
          created_by: string | null
          expires_at: string | null
          id: string
          notes: string | null
          product_id: string
          quantity: number
          reference_id: string | null
          reference_module: string | null
          status: Database["public"]["Enums"]["stock_reservation_status"]
          updated_at: string
          variant_id: string | null
          warehouse_id: string
        }
        SetofOptions: {
          from: "*"
          to: "stock_reservations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reverse_journal: {
        Args: { _je_id: string; _narration: string; _posting_date: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          branch_id: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          company_id: string
          created_at: string
          created_by: string | null
          currency_code: string
          deleted_at: string | null
          fiscal_year_id: string | null
          id: string
          narration: string | null
          period_id: string | null
          posted_at: string | null
          posted_by: string | null
          posting_date: string
          reference_id: string | null
          reference_module: string | null
          reference_number: string | null
          reversed_by_id: string | null
          reverses_id: string | null
          status: Database["public"]["Enums"]["journal_status"]
          total_credit: number
          total_debit: number
          updated_at: string
          updated_by: string | null
          voucher_number: string
          voucher_type: Database["public"]["Enums"]["voucher_type"]
        }
        SetofOptions: {
          from: "*"
          to: "journal_entries"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      seed_default_coa: {
        Args: {
          _btype: Database["public"]["Enums"]["business_type"]
          _company_id: string
        }
        Returns: undefined
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      stock_txn_direction: {
        Args: { _type: Database["public"]["Enums"]["stock_txn_type"] }
        Returns: number
      }
      void_stock_transaction: {
        Args: { _reason: string; _txn_id: string }
        Returns: {
          branch_id: string | null
          company_id: string
          created_at: string
          created_by: string | null
          dest_warehouse_id: string | null
          doc_no: string
          id: string
          notes: string | null
          posted_at: string | null
          posted_by: string | null
          reference_id: string | null
          reference_module: string | null
          status: Database["public"]["Enums"]["stock_txn_status"]
          txn_date: string
          txn_type: Database["public"]["Enums"]["stock_txn_type"]
          updated_at: string
          updated_by: string | null
          warehouse_id: string
        }
        SetofOptions: {
          from: "*"
          to: "stock_transactions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      account_class:
        | "asset"
        | "current_asset"
        | "non_current_asset"
        | "liability"
        | "current_liability"
        | "long_term_liability"
        | "equity"
        | "revenue"
        | "cogs"
        | "operating_expense"
        | "other_income"
        | "other_expense"
        | "tax"
        | "contra"
      alert_kind:
        | "revenue_drop"
        | "expense_spike"
        | "low_cash"
        | "negative_cashflow"
        | "low_margin"
        | "low_stock"
        | "overstock"
        | "overdue_receivable"
        | "overdue_payable"
        | "inactive_customer"
        | "inactive_inventory"
        | "custom"
      alert_severity: "info" | "warning" | "critical"
      alert_status: "open" | "acknowledged" | "resolved" | "dismissed"
      allocation_target:
        | "sales_invoice"
        | "purchase_invoice"
        | "credit_note"
        | "debit_note"
        | "advance"
      app_role:
        | "owner"
        | "admin"
        | "accountant"
        | "manager"
        | "viewer"
        | "warehouse_manager"
        | "inventory_clerk"
        | "auditor"
        | "finance_manager"
        | "treasurer"
        | "cashier"
      barcode_kind:
        | "barcode"
        | "qr"
        | "internal"
        | "supplier"
        | "manufacturer"
        | "ean13"
        | "upc"
        | "isbn"
        | "other"
      budget_status: "draft" | "active" | "locked" | "archived"
      business_type:
        | "retail"
        | "wholesale"
        | "restaurant"
        | "construction"
        | "manufacturing"
        | "clothing"
        | "pharmacy"
        | "services"
        | "other"
      cash_session_status: "open" | "closed" | "reconciled"
      cheque_direction: "issued" | "received"
      cheque_status:
        | "pending"
        | "deposited"
        | "cleared"
        | "bounced"
        | "cancelled"
        | "returned"
      coupon_scope: "single_use" | "multi_use" | "per_customer"
      custom_field_type:
        | "text"
        | "number"
        | "date"
        | "checkbox"
        | "dropdown"
        | "multiselect"
      discount_calc: "percent" | "amount" | "buy_x_get_y" | "free_item" | "tier"
      discount_scope:
        | "line"
        | "invoice"
        | "product"
        | "category"
        | "brand"
        | "customer"
        | "supplier"
        | "seasonal"
        | "loyalty"
        | "coupon"
      discount_type: "percentage" | "fixed" | "buy_x_get_y"
      inventory_method: "fifo" | "weighted_average"
      journal_status:
        | "draft"
        | "pending"
        | "approved"
        | "posted"
        | "cancelled"
        | "rejected"
        | "reversed"
      jurisdiction_level: "country" | "state" | "city" | "zone" | "custom"
      normal_balance: "debit" | "credit"
      partner_activity_kind:
        | "call"
        | "email"
        | "sms"
        | "whatsapp"
        | "meeting"
        | "note"
        | "task"
        | "other"
      partner_address_kind:
        | "billing"
        | "shipping"
        | "office"
        | "warehouse"
        | "factory"
        | "custom"
      partner_contact_role:
        | "owner"
        | "manager"
        | "sales"
        | "accounts"
        | "warehouse"
        | "support"
        | "other"
      partner_loyalty_tier: "bronze" | "silver" | "gold" | "platinum" | "vip"
      partner_loyalty_txn: "earn" | "redeem" | "adjust" | "expire"
      partner_status: "active" | "inactive" | "blocked" | "vip"
      partner_type:
        | "customer"
        | "supplier"
        | "customer_supplier"
        | "employee"
        | "transport"
        | "agent"
        | "distributor"
        | "manufacturer"
        | "vendor"
        | "service_provider"
        | "government"
        | "ngo"
        | "other"
      period_status: "open" | "closed" | "locked" | "future"
      price_approval_status: "pending" | "approved" | "rejected" | "cancelled"
      price_list_kind:
        | "retail"
        | "wholesale"
        | "dealer"
        | "vip"
        | "special"
        | "seasonal"
        | "custom"
      price_rule_type:
        | "fixed"
        | "markup_percent"
        | "markdown_percent"
        | "cost_plus_margin"
        | "min_price"
        | "max_price"
        | "quantity_break"
        | "time_based"
        | "customer_specific"
        | "branch_specific"
        | "warehouse_specific"
      price_tier:
        | "cost"
        | "retail"
        | "wholesale"
        | "dealer"
        | "vip"
        | "online"
        | "seasonal"
        | "promotional"
      product_relation_kind:
        | "related"
        | "cross_sell"
        | "up_sell"
        | "accessory"
        | "substitute"
        | "required_with"
      product_status:
        | "draft"
        | "active"
        | "inactive"
        | "archived"
        | "discontinued"
      product_type:
        | "physical"
        | "service"
        | "digital"
        | "bundle"
        | "composite"
        | "variable"
      promotion_kind: "automatic" | "manual" | "coupon"
      promotion_status:
        | "draft"
        | "scheduled"
        | "active"
        | "paused"
        | "expired"
        | "archived"
      recurring_frequency:
        | "daily"
        | "weekly"
        | "monthly"
        | "quarterly"
        | "yearly"
      recurring_status:
        | "draft"
        | "active"
        | "paused"
        | "cancelled"
        | "completed"
      serial_status:
        | "in_stock"
        | "reserved"
        | "sold"
        | "returned"
        | "damaged"
        | "lost"
      stock_alert_status: "open" | "acknowledged" | "resolved"
      stock_alert_type:
        | "low_stock"
        | "out_of_stock"
        | "expiring_soon"
        | "expired"
        | "overstock"
      stock_count_status: "draft" | "in_progress" | "completed" | "cancelled"
      stock_reservation_status: "active" | "released" | "consumed" | "expired"
      stock_txn_status: "draft" | "posted" | "cancelled"
      stock_txn_type:
        | "opening"
        | "purchase_receipt"
        | "purchase_return"
        | "sales_issue"
        | "sales_return"
        | "transfer_out"
        | "transfer_in"
        | "adjustment"
        | "count"
        | "damaged"
        | "lost"
        | "expired"
        | "production_consumption"
        | "production_output"
      tax_calc_type: "inclusive" | "exclusive"
      tax_direction: "inclusive" | "exclusive"
      tax_kind:
        | "vat"
        | "gst"
        | "sales"
        | "purchase"
        | "service"
        | "excise"
        | "withholding"
        | "custom"
      trade_doc_status:
        | "draft"
        | "pending_approval"
        | "approved"
        | "rejected"
        | "ordered"
        | "picking"
        | "delivered"
        | "received"
        | "invoiced"
        | "partially_invoiced"
        | "partially_delivered"
        | "partially_received"
        | "completed"
        | "converted"
        | "cancelled"
        | "returned"
      trade_doc_type:
        | "sales_quotation"
        | "sales_order"
        | "delivery_note"
        | "sales_invoice"
        | "sales_return"
        | "credit_note"
        | "purchase_request"
        | "purchase_order"
        | "goods_receipt"
        | "purchase_invoice"
        | "purchase_return"
        | "debit_note"
      treasury_account_type:
        | "cash"
        | "petty_cash"
        | "bank_current"
        | "bank_savings"
        | "bank_fx"
      treasury_doc_type:
        | "cash_receipt"
        | "cash_payment"
        | "bank_receipt"
        | "bank_payment"
        | "cash_transfer"
        | "bank_transfer"
        | "cash_to_bank"
        | "bank_to_cash"
        | "fx_exchange"
        | "petty_cash_expense"
        | "petty_cash_topup"
        | "cash_adjustment"
      treasury_status: "draft" | "posted" | "cancelled"
      valuation_method: "fifo" | "wac"
      voucher_type:
        | "general_journal"
        | "cash_receipt"
        | "cash_payment"
        | "bank_receipt"
        | "bank_payment"
        | "sales"
        | "sales_return"
        | "purchase"
        | "purchase_return"
        | "expense"
        | "adjustment"
        | "transfer"
        | "opening_balance"
        | "closing_entry"
        | "depreciation"
        | "payroll"
        | "loan"
        | "interest"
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
      account_class: [
        "asset",
        "current_asset",
        "non_current_asset",
        "liability",
        "current_liability",
        "long_term_liability",
        "equity",
        "revenue",
        "cogs",
        "operating_expense",
        "other_income",
        "other_expense",
        "tax",
        "contra",
      ],
      alert_kind: [
        "revenue_drop",
        "expense_spike",
        "low_cash",
        "negative_cashflow",
        "low_margin",
        "low_stock",
        "overstock",
        "overdue_receivable",
        "overdue_payable",
        "inactive_customer",
        "inactive_inventory",
        "custom",
      ],
      alert_severity: ["info", "warning", "critical"],
      alert_status: ["open", "acknowledged", "resolved", "dismissed"],
      allocation_target: [
        "sales_invoice",
        "purchase_invoice",
        "credit_note",
        "debit_note",
        "advance",
      ],
      app_role: [
        "owner",
        "admin",
        "accountant",
        "manager",
        "viewer",
        "warehouse_manager",
        "inventory_clerk",
        "auditor",
        "finance_manager",
        "treasurer",
        "cashier",
      ],
      barcode_kind: [
        "barcode",
        "qr",
        "internal",
        "supplier",
        "manufacturer",
        "ean13",
        "upc",
        "isbn",
        "other",
      ],
      budget_status: ["draft", "active", "locked", "archived"],
      business_type: [
        "retail",
        "wholesale",
        "restaurant",
        "construction",
        "manufacturing",
        "clothing",
        "pharmacy",
        "services",
        "other",
      ],
      cash_session_status: ["open", "closed", "reconciled"],
      cheque_direction: ["issued", "received"],
      cheque_status: [
        "pending",
        "deposited",
        "cleared",
        "bounced",
        "cancelled",
        "returned",
      ],
      coupon_scope: ["single_use", "multi_use", "per_customer"],
      custom_field_type: [
        "text",
        "number",
        "date",
        "checkbox",
        "dropdown",
        "multiselect",
      ],
      discount_calc: ["percent", "amount", "buy_x_get_y", "free_item", "tier"],
      discount_scope: [
        "line",
        "invoice",
        "product",
        "category",
        "brand",
        "customer",
        "supplier",
        "seasonal",
        "loyalty",
        "coupon",
      ],
      discount_type: ["percentage", "fixed", "buy_x_get_y"],
      inventory_method: ["fifo", "weighted_average"],
      journal_status: [
        "draft",
        "pending",
        "approved",
        "posted",
        "cancelled",
        "rejected",
        "reversed",
      ],
      jurisdiction_level: ["country", "state", "city", "zone", "custom"],
      normal_balance: ["debit", "credit"],
      partner_activity_kind: [
        "call",
        "email",
        "sms",
        "whatsapp",
        "meeting",
        "note",
        "task",
        "other",
      ],
      partner_address_kind: [
        "billing",
        "shipping",
        "office",
        "warehouse",
        "factory",
        "custom",
      ],
      partner_contact_role: [
        "owner",
        "manager",
        "sales",
        "accounts",
        "warehouse",
        "support",
        "other",
      ],
      partner_loyalty_tier: ["bronze", "silver", "gold", "platinum", "vip"],
      partner_loyalty_txn: ["earn", "redeem", "adjust", "expire"],
      partner_status: ["active", "inactive", "blocked", "vip"],
      partner_type: [
        "customer",
        "supplier",
        "customer_supplier",
        "employee",
        "transport",
        "agent",
        "distributor",
        "manufacturer",
        "vendor",
        "service_provider",
        "government",
        "ngo",
        "other",
      ],
      period_status: ["open", "closed", "locked", "future"],
      price_approval_status: ["pending", "approved", "rejected", "cancelled"],
      price_list_kind: [
        "retail",
        "wholesale",
        "dealer",
        "vip",
        "special",
        "seasonal",
        "custom",
      ],
      price_rule_type: [
        "fixed",
        "markup_percent",
        "markdown_percent",
        "cost_plus_margin",
        "min_price",
        "max_price",
        "quantity_break",
        "time_based",
        "customer_specific",
        "branch_specific",
        "warehouse_specific",
      ],
      price_tier: [
        "cost",
        "retail",
        "wholesale",
        "dealer",
        "vip",
        "online",
        "seasonal",
        "promotional",
      ],
      product_relation_kind: [
        "related",
        "cross_sell",
        "up_sell",
        "accessory",
        "substitute",
        "required_with",
      ],
      product_status: [
        "draft",
        "active",
        "inactive",
        "archived",
        "discontinued",
      ],
      product_type: [
        "physical",
        "service",
        "digital",
        "bundle",
        "composite",
        "variable",
      ],
      promotion_kind: ["automatic", "manual", "coupon"],
      promotion_status: [
        "draft",
        "scheduled",
        "active",
        "paused",
        "expired",
        "archived",
      ],
      recurring_frequency: [
        "daily",
        "weekly",
        "monthly",
        "quarterly",
        "yearly",
      ],
      recurring_status: ["draft", "active", "paused", "cancelled", "completed"],
      serial_status: [
        "in_stock",
        "reserved",
        "sold",
        "returned",
        "damaged",
        "lost",
      ],
      stock_alert_status: ["open", "acknowledged", "resolved"],
      stock_alert_type: [
        "low_stock",
        "out_of_stock",
        "expiring_soon",
        "expired",
        "overstock",
      ],
      stock_count_status: ["draft", "in_progress", "completed", "cancelled"],
      stock_reservation_status: ["active", "released", "consumed", "expired"],
      stock_txn_status: ["draft", "posted", "cancelled"],
      stock_txn_type: [
        "opening",
        "purchase_receipt",
        "purchase_return",
        "sales_issue",
        "sales_return",
        "transfer_out",
        "transfer_in",
        "adjustment",
        "count",
        "damaged",
        "lost",
        "expired",
        "production_consumption",
        "production_output",
      ],
      tax_calc_type: ["inclusive", "exclusive"],
      tax_direction: ["inclusive", "exclusive"],
      tax_kind: [
        "vat",
        "gst",
        "sales",
        "purchase",
        "service",
        "excise",
        "withholding",
        "custom",
      ],
      trade_doc_status: [
        "draft",
        "pending_approval",
        "approved",
        "rejected",
        "ordered",
        "picking",
        "delivered",
        "received",
        "invoiced",
        "partially_invoiced",
        "partially_delivered",
        "partially_received",
        "completed",
        "converted",
        "cancelled",
        "returned",
      ],
      trade_doc_type: [
        "sales_quotation",
        "sales_order",
        "delivery_note",
        "sales_invoice",
        "sales_return",
        "credit_note",
        "purchase_request",
        "purchase_order",
        "goods_receipt",
        "purchase_invoice",
        "purchase_return",
        "debit_note",
      ],
      treasury_account_type: [
        "cash",
        "petty_cash",
        "bank_current",
        "bank_savings",
        "bank_fx",
      ],
      treasury_doc_type: [
        "cash_receipt",
        "cash_payment",
        "bank_receipt",
        "bank_payment",
        "cash_transfer",
        "bank_transfer",
        "cash_to_bank",
        "bank_to_cash",
        "fx_exchange",
        "petty_cash_expense",
        "petty_cash_topup",
        "cash_adjustment",
      ],
      treasury_status: ["draft", "posted", "cancelled"],
      valuation_method: ["fifo", "wac"],
      voucher_type: [
        "general_journal",
        "cash_receipt",
        "cash_payment",
        "bank_receipt",
        "bank_payment",
        "sales",
        "sales_return",
        "purchase",
        "purchase_return",
        "expense",
        "adjustment",
        "transfer",
        "opening_balance",
        "closing_entry",
        "depreciation",
        "payroll",
        "loan",
        "interest",
      ],
    },
  },
} as const
