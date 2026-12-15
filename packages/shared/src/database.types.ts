export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {

  "public": {
          Tables: {
            "cost_settings": {
                  Row: {
                    "created_at": string,"default_shipping_cost": number | null,"default_vat_rate": number | null,"id": string,"packaging_cost": number | null,"prices_include_vat": boolean | null,"stopaj_rate": number | null,"store_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"default_shipping_cost"?: number | null,"default_vat_rate"?: number | null,"id"?: string,"packaging_cost"?: number | null,"prices_include_vat"?: boolean | null,"stopaj_rate"?: number | null,"store_id": string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"default_shipping_cost"?: number | null,"default_vat_rate"?: number | null,"id"?: string,"packaging_cost"?: number | null,"prices_include_vat"?: boolean | null,"stopaj_rate"?: number | null,"store_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "cost_settings_store_id_user_id_fkey"
      columns: ["store_id","user_id"]
isOneToOne: false
      referencedRelation: "stores"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"order_items": {
                  Row: {
                    "barcode": string | null,"commission_amount": number | null,"commission_rate": number | null,"created_at": string,"discount": number | null,"id": string,"marketplace_order_item_id": string | null,"order_id": string,"product_id": string | null,"quantity": number,"store_id": string,"unit_price": number | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "barcode"?: string | null,"commission_amount"?: number | null,"commission_rate"?: number | null,"created_at"?: string,"discount"?: number | null,"id"?: string,"marketplace_order_item_id"?: string | null,"order_id": string,"product_id"?: string | null,"quantity": number,"store_id": string,"unit_price"?: number | null,"user_id"?: string
                  }
                  Update: {
                    "barcode"?: string | null,"commission_amount"?: number | null,"commission_rate"?: number | null,"created_at"?: string,"discount"?: number | null,"id"?: string,"marketplace_order_item_id"?: string | null,"order_id"?: string,"product_id"?: string | null,"quantity"?: number,"store_id"?: string,"unit_price"?: number | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_items_order_id_store_id_user_id_fkey"
      columns: ["order_id","store_id","user_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id","store_id","user_id"]
    },{
      foreignKeyName: "order_items_product_id_store_id_user_id_fkey"
      columns: ["product_id","store_id","user_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id","store_id","user_id"]
    }
                  ]
                },"orders": {
                  Row: {
                    "created_at": string,"id": string,"marketplace_order_id": string,"order_date": string,"order_number": string | null,"shipping_cost": number | null,"status": string | null,"store_id": string,"total_price": number | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"marketplace_order_id": string,"order_date": string,"order_number"?: string | null,"shipping_cost"?: number | null,"status"?: string | null,"store_id": string,"total_price"?: number | null,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"marketplace_order_id"?: string,"order_date"?: string,"order_number"?: string | null,"shipping_cost"?: number | null,"status"?: string | null,"store_id"?: string,"total_price"?: number | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "orders_store_id_user_id_fkey"
      columns: ["store_id","user_id"]
isOneToOne: false
      referencedRelation: "stores"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"products": {
                  Row: {
                    "barcode": string,"category_name": string | null,"cost_price": number | null,"created_at": string,"id": string,"marketplace_product_id": string | null,"store_id": string,"title": string | null,"user_id": string,"vat_rate": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "barcode": string,"category_name"?: string | null,"cost_price"?: number | null,"created_at"?: string,"id"?: string,"marketplace_product_id"?: string | null,"store_id": string,"title"?: string | null,"user_id"?: string,"vat_rate"?: number | null
                  }
                  Update: {
                    "barcode"?: string,"category_name"?: string | null,"cost_price"?: number | null,"created_at"?: string,"id"?: string,"marketplace_product_id"?: string | null,"store_id"?: string,"title"?: string | null,"user_id"?: string,"vat_rate"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "products_store_id_user_id_fkey"
      columns: ["store_id","user_id"]
isOneToOne: false
      referencedRelation: "stores"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"returns": {
                  Row: {
                    "created_at": string,"id": string,"marketplace_claim_id": string | null,"order_item_id": string | null,"quantity": number | null,"reason": string | null,"return_shipping_cost": number | null,"store_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"marketplace_claim_id"?: string | null,"order_item_id"?: string | null,"quantity"?: number | null,"reason"?: string | null,"return_shipping_cost"?: number | null,"store_id": string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"marketplace_claim_id"?: string | null,"order_item_id"?: string | null,"quantity"?: number | null,"reason"?: string | null,"return_shipping_cost"?: number | null,"store_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "returns_order_item_id_store_id_user_id_fkey"
      columns: ["order_item_id","store_id","user_id"]
isOneToOne: false
      referencedRelation: "order_items"
      referencedColumns: ["id","store_id","user_id"]
    },{
      foreignKeyName: "returns_store_id_user_id_fkey"
      columns: ["store_id","user_id"]
isOneToOne: false
      referencedRelation: "stores"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"stores": {
                  Row: {
                    "created_at": string,"credentials_encrypted": string | null,"display_name": string | null,"id": string,"last_synced_at": string | null,"marketplace": string,"seller_id": string,"status": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"credentials_encrypted"?: string | null,"display_name"?: string | null,"id"?: string,"last_synced_at"?: string | null,"marketplace": string,"seller_id": string,"status"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"credentials_encrypted"?: string | null,"display_name"?: string | null,"id"?: string,"last_synced_at"?: string | null,"marketplace"?: string,"seller_id"?: string,"status"?: string,"user_id"?: string
                  }
                  Relationships: [

                  ]
                },"sync_runs": {
                  Row: {
                    "created_at": string,"error": string | null,"finished_at": string | null,"id": string,"orders_imported": number | null,"started_at": string | null,"status": string | null,"store_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"error"?: string | null,"finished_at"?: string | null,"id"?: string,"orders_imported"?: number | null,"started_at"?: string | null,"status"?: string | null,"store_id": string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"error"?: string | null,"finished_at"?: string | null,"id"?: string,"orders_imported"?: number | null,"started_at"?: string | null,"status"?: string | null,"store_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "sync_runs_store_id_user_id_fkey"
      columns: ["store_id","user_id"]
isOneToOne: false
      referencedRelation: "stores"
      referencedColumns: ["id","user_id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            [_ in never]: never
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {

          }
        }
} as const
