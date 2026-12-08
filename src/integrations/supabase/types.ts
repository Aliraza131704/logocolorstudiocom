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
      ad_slots: {
        Row: {
          code: string
          enabled: boolean
          image_url: string
          label: string
          link_url: string
          position: string
          show_desktop: boolean
          show_mobile: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code?: string
          enabled?: boolean
          image_url?: string
          label: string
          link_url?: string
          position: string
          show_desktop?: boolean
          show_mobile?: boolean
          updated_at?: string
        }
        Update: {
          code?: string
          enabled?: boolean
          image_url?: string
          label?: string
          link_url?: string
          position?: string
          show_desktop?: boolean
          show_mobile?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author: string
          canonical: string
          category: string
          content: string
          cover_alt: string
          cover_image: string
          created_at: string
          excerpt: string
          id: string
          meta_description: string
          og_image: string
          published_at: string
          seo_title: string
          slug: string
          status: string
          tags: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          canonical?: string
          category?: string
          content?: string
          cover_alt?: string
          cover_image?: string
          created_at?: string
          excerpt?: string
          id?: string
          meta_description?: string
          og_image?: string
          published_at?: string
          seo_title?: string
          slug: string
          status?: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          author?: string
          canonical?: string
          category?: string
          content?: string
          cover_alt?: string
          cover_image?: string
          created_at?: string
          excerpt?: string
          id?: string
          meta_description?: string
          og_image?: string
          published_at?: string
          seo_title?: string
          slug?: string
          status?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          subject?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          subject?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          created_at: string
          id: number
          kind: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          kind: string
          name: string
        }
        Update: {
          created_at?: string
          id?: number
          kind?: string
          name?: string
        }
        Relationships: []
      }
      giveaway_entries: {
        Row: {
          created_at: string
          email: string
          id: string
          month: string
          name: string
          wallet: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          month?: string
          name: string
          wallet: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          month?: string
          name?: string
          wallet?: string
        }
        Relationships: []
      }
      giveaway_winners: {
        Row: {
          created_at: string
          email: string
          id: string
          month: string
          name: string
          wallet: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          month: string
          name: string
          wallet: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          month?: string
          name?: string
          wallet?: string
        }
        Relationships: []
      }
      pages: {
        Row: {
          content: string
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      palette_likes: {
        Row: {
          created_at: string
          id: string
          palette_slug: string
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          palette_slug: string
          visitor_id: string
        }
        Update: {
          created_at?: string
          id?: string
          palette_slug?: string
          visitor_id?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          created_at: string
          id: number
          ip: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          ip: string
        }
        Update: {
          created_at?: string
          id?: number
          ip?: string
        }
        Relationships: []
      }
      referral_clicks: {
        Row: {
          created_at: string
          id: number
          link_id: string
          referrer_host: string
          visitor_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          link_id: string
          referrer_host?: string
          visitor_hash?: string
        }
        Update: {
          created_at?: string
          id?: never
          link_id?: string
          referrer_host?: string
          visitor_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_clicks_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "referral_links"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_links: {
        Row: {
          active: boolean
          code: string
          created_at: string
          id: string
          label: string
          target_path: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          id?: string
          label: string
          target_path?: string
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          id?: string
          label?: string
          target_path?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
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
      palette_like_counts: {
        Row: {
          likes: number | null
          palette_slug: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      consume_audit_request: { Args: { _ip: string }; Returns: boolean }
      consume_audit_target: { Args: { _host: string }; Returns: boolean }
      consume_site_check: {
        Args: { _host: string; _ip: string }
        Returns: boolean
      }
      draw_giveaway_winner: {
        Args: { _month: string }
        Returns: {
          email: string
          name: string
          wallet: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      palette_like_totals: {
        Args: Record<PropertyKey, never>
        Returns: {
          likes: number
          palette_slug: string
        }[]
      }
      public_giveaway_winners: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          month: string
          name: string
          wallet: string
        }[]
      }
      record_referral_click: {
        Args: {
          _code: string
          _count?: boolean
          _referrer: string
          _visitor: string
        }
        Returns: string
      }
      referral_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          last_30d: number
          last_7d: number
          last_click: string
          link_id: string
          today: number
          top_source: string
          total: number
          unique_visitors: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
