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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admin_invites: {
        Row: {
          created_at: string
          email: string
          role: Database["public"]["Enums"]["app_role"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          created_at?: string
          email?: string
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor: string | null
          at: string
          id: number
          row_id: string | null
          table_name: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor?: string | null
          at?: string
          id?: never
          row_id?: string | null
          table_name: string
        }
        Update: {
          action?: string
          actor?: string | null
          at?: string
          id?: never
          row_id?: string | null
          table_name?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          category: string
          country: string | null
          created_at: string
          description: NonNullable<Json>
          id: string
          is_sample: boolean
          logo_path: string | null
          name: NonNullable<Json>
          partnership_type: string | null
          published: boolean
          sort_order: number
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          country?: string | null
          created_at?: string
          description?: NonNullable<Json>
          id?: string
          is_sample?: boolean
          logo_path?: string | null
          name?: NonNullable<Json>
          partnership_type?: string | null
          published?: boolean
          sort_order?: number
          updated_at?: string
          website?: string | null
        }
        Update: {
          category?: string
          country?: string | null
          created_at?: string
          description?: NonNullable<Json>
          id?: string
          is_sample?: boolean
          logo_path?: string | null
          name?: NonNullable<Json>
          partnership_type?: string | null
          published?: boolean
          sort_order?: number
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      commercial_zones: {
        Row: {
          center_province_id: string | null
          color: string | null
          contact: string | null
          created_at: string
          description: NonNullable<Json>
          id: string
          manager_name: string | null
          name: NonNullable<Json>
          published: boolean
          sort_order: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          center_province_id?: string | null
          color?: string | null
          contact?: string | null
          created_at?: string
          description?: NonNullable<Json>
          id?: string
          manager_name?: string | null
          name?: NonNullable<Json>
          published?: boolean
          sort_order?: number
          status?: string
          updated_at?: string
        }
        Update: {
          center_province_id?: string | null
          color?: string | null
          contact?: string | null
          created_at?: string
          description?: NonNullable<Json>
          id?: string
          manager_name?: string | null
          name?: NonNullable<Json>
          published?: boolean
          sort_order?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "commercial_zones_center_province_id_fkey"
            columns: ["center_province_id"]
            isOneToOne: false
            referencedRelation: "provinces"
            referencedColumns: ["id"]
          },
        ]
      }
      company_documents: {
        Row: {
          category: string
          created_at: string
          description: NonNullable<Json>
          expiry_date: string | null
          file_path: string | null
          id: string
          is_sample: boolean
          issue_date: string | null
          issuing_authority: NonNullable<Json>
          language: string
          published: boolean
          sort_order: number
          title: NonNullable<Json>
          updated_at: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: NonNullable<Json>
          expiry_date?: string | null
          file_path?: string | null
          id?: string
          is_sample?: boolean
          issue_date?: string | null
          issuing_authority?: NonNullable<Json>
          language?: string
          published?: boolean
          sort_order?: number
          title?: NonNullable<Json>
          updated_at?: string
          verified?: boolean
        }
        Update: {
          category?: string
          created_at?: string
          description?: NonNullable<Json>
          expiry_date?: string | null
          file_path?: string | null
          id?: string
          is_sample?: boolean
          issue_date?: string | null
          issuing_authority?: NonNullable<Json>
          language?: string
          published?: boolean
          sort_order?: number
          title?: NonNullable<Json>
          updated_at?: string
          verified?: boolean
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          assigned_to: string | null
          client_token: string | null
          created_at: string
          department: string | null
          email: string
          full_name: string
          id: string
          inquiry_type: string
          internal_notes: string | null
          locale: string
          message: string
          notified_at: string | null
          organization: string | null
          phone: string | null
          product_slug: string | null
          reference: string
          status: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          client_token?: string | null
          created_at?: string
          department?: string | null
          email: string
          full_name: string
          id?: string
          inquiry_type: string
          internal_notes?: string | null
          locale?: string
          message: string
          notified_at?: string | null
          organization?: string | null
          phone?: string | null
          product_slug?: string | null
          reference?: string
          status?: string
          subject: string
        }
        Update: {
          assigned_to?: string | null
          client_token?: string | null
          created_at?: string
          department?: string | null
          email?: string
          full_name?: string
          id?: string
          inquiry_type?: string
          internal_notes?: string | null
          locale?: string
          message?: string
          notified_at?: string | null
          organization?: string | null
          phone?: string | null
          product_slug?: string | null
          reference?: string
          status?: string
          subject?: string
        }
        Relationships: []
      }
      content_blocks: {
        Row: {
          body: NonNullable<Json>
          created_at: string
          id: string
          page: string
          published: boolean
          sort_order: number
          title: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: NonNullable<Json>
          created_at?: string
          id?: string
          page: string
          published?: boolean
          sort_order?: number
          title?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          body?: NonNullable<Json>
          created_at?: string
          id?: string
          page?: string
          published?: boolean
          sort_order?: number
          title?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      cooperation_requests: {
        Row: {
          assigned_to: string | null
          attachments: string[]
          client_token: string | null
          created_at: string
          department: string | null
          details: NonNullable<Json>
          email: string
          full_name: string
          id: string
          internal_notes: string | null
          kind: string
          locale: string
          message: string | null
          notified_at: string | null
          organization: string | null
          phone: string | null
          province: string | null
          reference: string
          status: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          attachments?: string[]
          client_token?: string | null
          created_at?: string
          department?: string | null
          details?: NonNullable<Json>
          email: string
          full_name: string
          id?: string
          internal_notes?: string | null
          kind: string
          locale?: string
          message?: string | null
          notified_at?: string | null
          organization?: string | null
          phone?: string | null
          province?: string | null
          reference?: string
          status?: string
        }
        Update: {
          assigned_to?: string | null
          attachments?: string[]
          client_token?: string | null
          created_at?: string
          department?: string | null
          details?: NonNullable<Json>
          email?: string
          full_name?: string
          id?: string
          internal_notes?: string | null
          kind?: string
          locale?: string
          message?: string | null
          notified_at?: string | null
          organization?: string | null
          phone?: string | null
          province?: string | null
          reference?: string
          status?: string
        }
        Relationships: []
      }
      departments: {
        Row: {
          created_at: string
          id: string
          name: NonNullable<Json>
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name?: NonNullable<Json>
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: NonNullable<Json>
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      distribution_locations: {
        Row: {
          address: NonNullable<Json>
          city: NonNullable<Json>
          contact: string | null
          created_at: string
          id: string
          manager: string | null
          office_type: string
          province_id: string | null
          published: boolean
          representative: string | null
          sort_order: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: NonNullable<Json>
          city?: NonNullable<Json>
          contact?: string | null
          created_at?: string
          id?: string
          manager?: string | null
          office_type?: string
          province_id?: string | null
          published?: boolean
          representative?: string | null
          sort_order?: number
          status?: string
          updated_at?: string
        }
        Update: {
          address?: NonNullable<Json>
          city?: NonNullable<Json>
          contact?: string | null
          created_at?: string
          id?: string
          manager?: string | null
          office_type?: string
          province_id?: string | null
          published?: boolean
          representative?: string | null
          sort_order?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "distribution_locations_province_id_fkey"
            columns: ["province_id"]
            isOneToOne: false
            referencedRelation: "provinces"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          category: string
          created_at: string
          description: NonNullable<Json>
          event_date: string | null
          gallery_paths: string[]
          id: string
          image_path: string | null
          location: NonNullable<Json>
          published: boolean
          registration_info: NonNullable<Json>
          sort_order: number
          title: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: NonNullable<Json>
          event_date?: string | null
          gallery_paths?: string[]
          id?: string
          image_path?: string | null
          location?: NonNullable<Json>
          published?: boolean
          registration_info?: NonNullable<Json>
          sort_order?: number
          title?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: NonNullable<Json>
          event_date?: string | null
          gallery_paths?: string[]
          id?: string
          image_path?: string | null
          location?: NonNullable<Json>
          published?: boolean
          registration_info?: NonNullable<Json>
          sort_order?: number
          title?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      feedback_submissions: {
        Row: {
          assigned_to: string | null
          attachments: string[]
          client_token: string | null
          created_at: string
          department: string | null
          details: NonNullable<Json>
          email: string
          full_name: string
          id: string
          internal_notes: string | null
          kind: string
          locale: string
          message: string | null
          notified_at: string | null
          organization: string | null
          phone: string | null
          province: string | null
          reference: string
          status: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          attachments?: string[]
          client_token?: string | null
          created_at?: string
          department?: string | null
          details?: NonNullable<Json>
          email: string
          full_name: string
          id?: string
          internal_notes?: string | null
          kind?: string
          locale?: string
          message?: string | null
          notified_at?: string | null
          organization?: string | null
          phone?: string | null
          province?: string | null
          reference?: string
          status?: string
        }
        Update: {
          assigned_to?: string | null
          attachments?: string[]
          client_token?: string | null
          created_at?: string
          department?: string | null
          details?: NonNullable<Json>
          email?: string
          full_name?: string
          id?: string
          internal_notes?: string | null
          kind?: string
          locale?: string
          message?: string | null
          notified_at?: string | null
          organization?: string | null
          phone?: string | null
          province?: string | null
          reference?: string
          status?: string
        }
        Relationships: []
      }
      form_routing: {
        Row: {
          created_at: string
          department: string
          form: string
          recipient_email: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department: string
          form: string
          recipient_email?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          department?: string
          form?: string
          recipient_email?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      job_applications: {
        Row: {
          assigned_to: string | null
          attachments: string[]
          client_token: string | null
          created_at: string
          department: string | null
          details: NonNullable<Json>
          email: string
          full_name: string
          id: string
          internal_notes: string | null
          kind: string
          locale: string
          message: string | null
          notified_at: string | null
          organization: string | null
          phone: string | null
          province: string | null
          reference: string
          status: string
          vacancy_id: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          attachments?: string[]
          client_token?: string | null
          created_at?: string
          department?: string | null
          details?: NonNullable<Json>
          email: string
          full_name: string
          id?: string
          internal_notes?: string | null
          kind?: string
          locale?: string
          message?: string | null
          notified_at?: string | null
          organization?: string | null
          phone?: string | null
          province?: string | null
          reference?: string
          status?: string
          vacancy_id?: string | null
        }
        Update: {
          assigned_to?: string | null
          attachments?: string[]
          client_token?: string | null
          created_at?: string
          department?: string | null
          details?: NonNullable<Json>
          email?: string
          full_name?: string
          id?: string
          internal_notes?: string | null
          kind?: string
          locale?: string
          message?: string | null
          notified_at?: string | null
          organization?: string | null
          phone?: string | null
          province?: string | null
          reference?: string
          status?: string
          vacancy_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "job_applications_vacancy_id_fkey"
            columns: ["vacancy_id"]
            isOneToOne: false
            referencedRelation: "job_vacancies"
            referencedColumns: ["id"]
          },
        ]
      }
      job_vacancies: {
        Row: {
          created_at: string
          deadline: string | null
          department: NonNullable<Json>
          description: NonNullable<Json>
          employment_type: string
          id: string
          location: NonNullable<Json>
          published: boolean
          requirements: NonNullable<Json>
          sort_order: number
          title: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deadline?: string | null
          department?: NonNullable<Json>
          description?: NonNullable<Json>
          employment_type?: string
          id?: string
          location?: NonNullable<Json>
          published?: boolean
          requirements?: NonNullable<Json>
          sort_order?: number
          title?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          deadline?: string | null
          department?: NonNullable<Json>
          description?: NonNullable<Json>
          employment_type?: string
          id?: string
          location?: NonNullable<Json>
          published?: boolean
          requirements?: NonNullable<Json>
          sort_order?: number
          title?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      news_articles: {
        Row: {
          author: string | null
          body: NonNullable<Json>
          category: string
          created_at: string
          excerpt: NonNullable<Json>
          featured: boolean
          gallery_paths: string[]
          id: string
          image_path: string | null
          published: boolean
          published_at: string
          slug: string
          sort_order: number
          title: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          body?: NonNullable<Json>
          category?: string
          created_at?: string
          excerpt?: NonNullable<Json>
          featured?: boolean
          gallery_paths?: string[]
          id?: string
          image_path?: string | null
          published?: boolean
          published_at?: string
          slug: string
          sort_order?: number
          title?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          author?: string | null
          body?: NonNullable<Json>
          category?: string
          created_at?: string
          excerpt?: NonNullable<Json>
          featured?: boolean
          gallery_paths?: string[]
          id?: string
          image_path?: string | null
          published?: boolean
          published_at?: string
          slug?: string
          sort_order?: number
          title?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
        }
        Relationships: []
      }
      provinces: {
        Row: {
          contact: string | null
          coverage: NonNullable<Json>
          created_at: string
          id: string
          name: NonNullable<Json>
          representative: string | null
          sort_order: number
          status: string
          updated_at: string
          zone_id: string | null
        }
        ComputedFields: never
        Insert: {
          contact?: string | null
          coverage?: NonNullable<Json>
          created_at?: string
          id: string
          name?: NonNullable<Json>
          representative?: string | null
          sort_order?: number
          status?: string
          updated_at?: string
          zone_id?: string | null
        }
        Update: {
          contact?: string | null
          coverage?: NonNullable<Json>
          created_at?: string
          id?: string
          name?: NonNullable<Json>
          representative?: string | null
          sort_order?: number
          status?: string
          updated_at?: string
          zone_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "provinces_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: false
            referencedRelation: "commercial_zones"
            referencedColumns: ["id"]
          },
        ]
      }
      quality_reports: {
        Row: {
          assigned_to: string | null
          attachments: string[]
          client_token: string | null
          created_at: string
          department: string | null
          details: NonNullable<Json>
          email: string
          full_name: string
          id: string
          internal_notes: string | null
          kind: string
          locale: string
          message: string | null
          notified_at: string | null
          organization: string | null
          phone: string | null
          province: string | null
          reference: string
          status: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          attachments?: string[]
          client_token?: string | null
          created_at?: string
          department?: string | null
          details?: NonNullable<Json>
          email: string
          full_name: string
          id?: string
          internal_notes?: string | null
          kind: string
          locale?: string
          message?: string | null
          notified_at?: string | null
          organization?: string | null
          phone?: string | null
          province?: string | null
          reference?: string
          status?: string
        }
        Update: {
          assigned_to?: string | null
          attachments?: string[]
          client_token?: string | null
          created_at?: string
          department?: string | null
          details?: NonNullable<Json>
          email?: string
          full_name?: string
          id?: string
          internal_notes?: string | null
          kind?: string
          locale?: string
          message?: string | null
          notified_at?: string | null
          organization?: string | null
          phone?: string | null
          province?: string | null
          reference?: string
          status?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          created_at: string
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          updated_at?: string
          value?: string
        }
        Update: {
          created_at?: string
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      staff_members: {
        Row: {
          bio: NonNullable<Json>
          created_at: string
          department_id: string | null
          email: string | null
          id: string
          job_title: NonNullable<Json>
          level: string
          name: NonNullable<Json>
          parent_id: string | null
          phone: string | null
          photo_path: string | null
          published: boolean
          responsibilities: NonNullable<Json>
          sort_order: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bio?: NonNullable<Json>
          created_at?: string
          department_id?: string | null
          email?: string | null
          id?: string
          job_title?: NonNullable<Json>
          level?: string
          name?: NonNullable<Json>
          parent_id?: string | null
          phone?: string | null
          photo_path?: string | null
          published?: boolean
          responsibilities?: NonNullable<Json>
          sort_order?: number
          status?: string
          updated_at?: string
        }
        Update: {
          bio?: NonNullable<Json>
          created_at?: string
          department_id?: string | null
          email?: string | null
          id?: string
          job_title?: NonNullable<Json>
          level?: string
          name?: NonNullable<Json>
          parent_id?: string | null
          phone?: string | null
          photo_path?: string | null
          published?: boolean
          responsibilities?: NonNullable<Json>
          sort_order?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_members_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_members_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "staff_members"
            referencedColumns: ["id"]
          },
        ]
      }
      testimonials: {
        Row: {
          author: string
          created_at: string
          id: string
          organization: string | null
          permission_granted: boolean
          photo_path: string | null
          position: NonNullable<Json>
          published: boolean
          quote: NonNullable<Json>
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          created_at?: string
          id?: string
          organization?: string | null
          permission_granted?: boolean
          photo_path?: string | null
          position?: NonNullable<Json>
          published?: boolean
          quote?: NonNullable<Json>
          sort_order?: number
          updated_at?: string
        }
        Update: {
          author?: string
          created_at?: string
          id?: string
          organization?: string | null
          permission_granted?: boolean
          photo_path?: string | null
          position?: NonNullable<Json>
          published?: boolean
          quote?: NonNullable<Json>
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_manage: { Args: { _module: string }; Returns: boolean }
      can_view: { Args: { _module: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      new_reference: { Args: Record<PropertyKey, never>; Returns: string }
      submit_public_form: {
        Args: {
          _attachments?: string[]
          _form: string
          _locale: string
          _ref?: string
          _token?: string
          _values: Json
        }
        Returns: string
      }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "executive"
        | "content_manager"
        | "product_manager"
        | "hr_manager"
        | "distribution_manager"
        | "qa_manager"
        | "customer_service"
        | "reviewer"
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
      app_role: [
        "super_admin",
        "executive",
        "content_manager",
        "product_manager",
        "hr_manager",
        "distribution_manager",
        "qa_manager",
        "customer_service",
        "reviewer",
      ],
    },
  },
} as const
