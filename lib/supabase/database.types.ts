export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type TableShape<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

type Timestamped = {
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: TableShape<
        Timestamped & {
          id: string;
          full_name: string;
          avatar_url: string | null;
          role: Database["public"]["Enums"]["user_role"];
        },
        {
          id: string;
          full_name?: string;
          avatar_url?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          created_at?: string;
          updated_at?: string;
        },
        Partial<{
          id: string;
          full_name: string;
          avatar_url: string | null;
          role: Database["public"]["Enums"]["user_role"];
          created_at: string;
          updated_at: string;
        }>
      >;
      products: TableShape<
        Timestamped & {
          id: string;
          slug: string;
          name: string;
          category: Database["public"]["Enums"]["product_category"];
          description: string;
          long_description: string;
          features: string[];
          technologies: string[];
          installation_requirements: string;
          demo_url: string | null;
          image_path: string | null;
          version: string;
          license: string;
          price_vnd: number;
          is_featured: boolean;
          is_published: boolean;
        },
        {
          id?: string;
          slug: string;
          name: string;
          category: Database["public"]["Enums"]["product_category"];
          description?: string;
          long_description?: string;
          features?: string[];
          technologies?: string[];
          installation_requirements?: string;
          demo_url?: string | null;
          image_path?: string | null;
          version?: string;
          license?: string;
          price_vnd: number;
          is_featured?: boolean;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        },
        Partial<{
          id: string;
          slug: string;
          name: string;
          category: Database["public"]["Enums"]["product_category"];
          description: string;
          long_description: string;
          features: string[];
          technologies: string[];
          installation_requirements: string;
          demo_url: string | null;
          image_path: string | null;
          version: string;
          license: string;
          price_vnd: number;
          is_featured: boolean;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        }>
      >;
      product_versions: TableShape<
        Timestamped & {
          id: string;
          product_id: string;
          version: string;
          changelog: string;
          file_path: string;
        },
        {
          id?: string;
          product_id: string;
          version: string;
          changelog?: string;
          file_path: string;
          created_at?: string;
          updated_at?: string;
        },
        Partial<{
          id: string;
          product_id: string;
          version: string;
          changelog: string;
          file_path: string;
          created_at: string;
          updated_at: string;
        }>
      >;
      projects: TableShape<
        Timestamped & {
          id: string;
          slug: string;
          name: string;
          description: string;
          image_path: string | null;
          demo_url: string | null;
          source_url: string | null;
          display_order: number;
          is_published: boolean;
        },
        {
          id?: string;
          slug: string;
          name: string;
          description?: string;
          image_path?: string | null;
          demo_url?: string | null;
          source_url?: string | null;
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        },
        Partial<{
          id: string;
          slug: string;
          name: string;
          description: string;
          image_path: string | null;
          demo_url: string | null;
          source_url: string | null;
          display_order: number;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        }>
      >;
      orders: TableShape<
        Timestamped & {
          id: string;
          user_id: string;
          status: Database["public"]["Enums"]["order_status"];
          total_vnd: number;
          expires_at: string | null;
        },
        {
          id?: string;
          user_id: string;
          status?: Database["public"]["Enums"]["order_status"];
          total_vnd: number;
          expires_at?: string | null;
          created_at?: string;
          updated_at?: string;
        },
        Partial<{
          id: string;
          user_id: string;
          status: Database["public"]["Enums"]["order_status"];
          total_vnd: number;
          expires_at: string | null;
          created_at: string;
          updated_at: string;
        }>
      >;
      order_items: TableShape<
        Timestamped & {
          id: string;
          order_id: string;
          product_id: string;
          product_version_id: string | null;
          product_name_snapshot: string;
          version_snapshot: string;
          unit_price_vnd: number;
          quantity: number;
        },
        {
          id?: string;
          order_id: string;
          product_id: string;
          product_version_id?: string | null;
          product_name_snapshot: string;
          version_snapshot: string;
          unit_price_vnd: number;
          quantity?: number;
          created_at?: string;
          updated_at?: string;
        },
        Partial<{
          id: string;
          order_id: string;
          product_id: string;
          product_version_id: string | null;
          product_name_snapshot: string;
          version_snapshot: string;
          unit_price_vnd: number;
          quantity: number;
          created_at: string;
          updated_at: string;
        }>
      >;
      payments: TableShape<
        Timestamped & {
          id: string;
          order_id: string;
          provider: "payos";
          provider_order_code: string;
          amount_vnd: number;
          status: Database["public"]["Enums"]["payment_status"];
          reference: string | null;
          checkout_url: string | null;
          qr_code_data: string | null;
          paid_at: string | null;
        },
        {
          id?: string;
          order_id: string;
          provider?: "payos";
          provider_order_code: string;
          amount_vnd: number;
          status?: Database["public"]["Enums"]["payment_status"];
          reference?: string | null;
          checkout_url?: string | null;
          qr_code_data?: string | null;
          paid_at?: string | null;
          created_at?: string;
          updated_at?: string;
        },
        Partial<{
          id: string;
          order_id: string;
          provider: "payos";
          provider_order_code: string;
          amount_vnd: number;
          status: Database["public"]["Enums"]["payment_status"];
          reference: string | null;
          checkout_url: string | null;
          qr_code_data: string | null;
          paid_at: string | null;
          created_at: string;
          updated_at: string;
        }>
      >;
      download_grants: TableShape<
        Timestamped & {
          id: string;
          user_id: string;
          order_item_id: string;
          product_version_id: string;
          expires_at: string | null;
          revoked_at: string | null;
        },
        {
          id?: string;
          user_id: string;
          order_item_id: string;
          product_version_id: string;
          expires_at?: string | null;
          revoked_at?: string | null;
          created_at?: string;
          updated_at?: string;
        },
        Partial<{
          id: string;
          user_id: string;
          order_item_id: string;
          product_version_id: string;
          expires_at: string | null;
          revoked_at: string | null;
          created_at: string;
          updated_at: string;
        }>
      >;
      messages: TableShape<
        Timestamped & {
          id: string;
          sender_name: string;
          sender_email: string;
          body: string;
          status: Database["public"]["Enums"]["message_status"];
          ip_hash: string;
        },
        {
          id?: string;
          sender_name: string;
          sender_email: string;
          body: string;
          status?: Database["public"]["Enums"]["message_status"];
          ip_hash: string;
          created_at?: string;
          updated_at?: string;
        },
        Partial<{
          id: string;
          sender_name: string;
          sender_email: string;
          body: string;
          status: Database["public"]["Enums"]["message_status"];
          ip_hash: string;
          created_at: string;
          updated_at: string;
        }>
      >;
    };
    Views: Record<string, never>;
    Functions: {
      admin_revenue_vnd: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      submit_contact_message: {
        Args: {
          p_sender_name: string;
          p_sender_email: string;
          p_body: string;
          p_ip_hash: string;
        };
        Returns: string;
      };
    };
    Enums: {
      user_role: "customer" | "admin";
      product_category: "website_template" | "tool";
      order_status: "pending" | "paid" | "cancelled" | "expired";
      payment_status: "pending" | "paid" | "failed" | "cancelled" | "refunded";
      message_status: "new" | "read" | "replied" | "archived";
    };
    CompositeTypes: Record<string, never>;
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type Enums<T extends keyof Database["public"]["Enums"]> =
  Database["public"]["Enums"][T];
