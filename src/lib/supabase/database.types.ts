/**
 * Database types for supabase-js. Mirrors supabase/migrations/*.sql.
 * Regenerate after schema changes with:
 *   npx supabase gen types typescript --project-id <id> > src/lib/supabase/database.types.ts
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Timestamps = { created_at: string; updated_at: string };

export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  intro: string | null;
  image_url: string | null;
  image_alt: string | null;
  meta_title: string | null;
  meta_description: string | null;
  sort_order: number;
} & Timestamps;

export type ProductRow = {
  id: string;
  name: string;
  slug: string;
  category_id: string;
  tagline: string | null;
  description: string | null;
  ingredients: string | null;
  shelf_life: string | null;
  storage_tips: string | null;
  tags: string[];
  is_veg: boolean;
  is_featured: boolean;
  in_stock: boolean;
  is_published: boolean;
  meta_title: string | null;
  meta_description: string | null;
  sort_order: number;
} & Timestamps;

export type ProductVariantRow = {
  id: string;
  product_id: string;
  weight_label: string;
  price: number | null;
  sort_order: number;
};

export type ProductImageRow = {
  id: string;
  product_id: string;
  url: string;
  storage_path: string | null;
  alt_text: string;
  width: number | null;
  height: number | null;
  sort_order: number;
  created_at: string;
};

export type FaqRow = {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
  is_published: boolean;
} & Timestamps;

export type SiteSettingsRow = {
  id: number;
  whatsapp_number: string;
  instagram_url: string | null;
  profile_links: string[];
  phone: string;
  address: string;
  city: string;
  region: string;
  postal_code: string | null;
  latitude: number | null;
  longitude: number | null;
  price_range: string | null;
  opening_hours: Json;
  banner_text: string | null;
  banner_enabled: boolean;
  festive_mode: boolean;
  order_lead_days: number;
  google_site_verification: string | null;
  default_meta_title: string | null;
  default_meta_description: string | null;
  updated_at: string;
};

export type AdminRow = { user_id: string; created_at: string };
export type RedirectRow = { id: string; from_path: string; to_path: string; created_at: string };
export type RateLimitRow = { key: string; window_start: string; count: number };

type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type Database = {
  __InternalSupabase: { PostgrestVersion: "12" };
  public: {
    Tables: {
      categories: {
        Row: CategoryRow;
        Insert: Optional<
          CategoryRow,
          | "id"
          | "intro"
          | "image_url"
          | "image_alt"
          | "meta_title"
          | "meta_description"
          | "sort_order"
          | "created_at"
          | "updated_at"
        >;
        Update: Partial<CategoryRow>;
        Relationships: [];
      };
      products: {
        Row: ProductRow;
        Insert: Optional<
          ProductRow,
          | "id"
          | "tagline"
          | "description"
          | "ingredients"
          | "shelf_life"
          | "storage_tips"
          | "tags"
          | "is_veg"
          | "is_featured"
          | "in_stock"
          | "is_published"
          | "meta_title"
          | "meta_description"
          | "sort_order"
          | "created_at"
          | "updated_at"
        >;
        Update: Partial<ProductRow>;
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      product_variants: {
        Row: ProductVariantRow;
        Insert: Optional<ProductVariantRow, "id" | "price" | "sort_order">;
        Update: Partial<ProductVariantRow>;
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      product_images: {
        Row: ProductImageRow;
        Insert: Optional<
          ProductImageRow,
          "id" | "storage_path" | "alt_text" | "width" | "height" | "sort_order" | "created_at"
        >;
        Update: Partial<ProductImageRow>;
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      faqs: {
        Row: FaqRow;
        Insert: Optional<FaqRow, "id" | "sort_order" | "is_published" | "created_at" | "updated_at">;
        Update: Partial<FaqRow>;
        Relationships: [];
      };
      site_settings: {
        Row: SiteSettingsRow;
        Insert: Partial<SiteSettingsRow>;
        Update: Partial<SiteSettingsRow>;
        Relationships: [];
      };
      admins: {
        Row: AdminRow;
        Insert: Optional<AdminRow, "created_at">;
        Update: Partial<AdminRow>;
        Relationships: [];
      };
      redirects: {
        Row: RedirectRow;
        Insert: Optional<RedirectRow, "id" | "created_at">;
        Update: Partial<RedirectRow>;
        Relationships: [];
      };
      rate_limits: {
        Row: RateLimitRow;
        Insert: Optional<RateLimitRow, "window_start" | "count">;
        Update: Partial<RateLimitRow>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      is_admin: { Args: never; Returns: boolean };
      check_rate_limit: {
        Args: { p_key: string; p_max: number; p_window_seconds: number };
        Returns: boolean;
      };
      clear_rate_limit: { Args: { p_key: string }; Returns: undefined };
      reorder_products: { Args: { p_ids: string[] }; Returns: undefined };
      reorder_categories: { Args: { p_ids: string[] }; Returns: undefined };
      reorder_faqs: { Args: { p_ids: string[] }; Returns: undefined };
      reorder_product_images: { Args: { p_ids: string[] }; Returns: undefined };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
