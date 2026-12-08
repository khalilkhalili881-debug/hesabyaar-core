// Explicit per-table allowlist of columns a caller may set through the generic save functions.
// Anything not listed here is dropped on the server. Add a column here when a form starts saving it.
export const WRITABLE_COLUMNS: Record<string, readonly string[]> = {
  brands: ["code", "name", "website", "notes", "is_active", "sort_order"],
  business_partners: ["branch_id", "partner_type", "status", "company_name", "display_name", "first_name", "last_name", "phone", "mobile", "whatsapp", "email", "website", "national_id", "tax_number", "business_license", "country_id", "state_id", "city_id", "address_line1", "address_line2", "postal_code", "default_currency_code", "default_language", "default_price_list_id", "default_payment_term_id", "category_id", "group_id", "credit_limit", "credit_days", "discount_percent", "supplier_rating", "is_preferred_supplier", "lead_time_days", "minimum_order_qty", "ar_account_id", "ap_account_id", "loyalty_enabled", "loyalty_tier", "tags", "notes", "image_url", "is_active", "is_vip", "is_blocked", "metadata"],
  colors: ["code", "name", "hex_value", "is_active", "sort_order"],
  cost_centers: ["parent_id", "code", "name", "department_id", "branch_id", "is_active", "sort_order"],
  coupon_codes: ["promotion_id", "code", "scope", "usage_limit", "usage_count", "per_customer_limit", "partner_id", "product_id", "min_amount", "starts_at", "ends_at", "is_active", "metadata", "sort_order"],
  custom_field_definitions: ["entity", "code", "label", "field_type", "options", "is_required", "default_value", "help_text", "sort_order", "is_active"],
  customer_categories: ["code", "name", "description", "default_price_list_id", "default_discount_group_id", "is_active", "sort_order"],
  departments: ["parent_id", "code", "name", "manager_user_id", "is_active", "sort_order"],
  discount_campaigns: ["code", "name", "description", "starts_at", "ends_at", "budget", "is_active", "metadata", "sort_order"],
  discount_groups: ["code", "name", "discount_type", "value", "buy_qty", "get_qty", "effective_from", "effective_to", "is_active", "sort_order"],
  discount_rules: ["promotion_id", "code", "name", "scope", "calc", "value", "min_qty", "min_amount", "max_amount", "buy_qty", "get_qty", "free_product_id", "product_id", "category_id", "brand_id", "partner_id", "customer_category_id", "branch_id", "priority", "stackable", "starts_at", "ends_at", "is_active", "metadata", "sort_order"],
  expense_categories: ["parent_id", "code", "name", "account_id", "is_active", "sort_order"],
  income_categories: ["parent_id", "code", "name", "account_id", "is_active", "sort_order"],
  manufacturers: ["code", "name", "country_id", "website", "notes", "is_active", "sort_order"],
  measurement_categories: ["code", "name", "description", "is_active", "sort_order"],
  partner_activities: ["contact_id", "kind", "subject", "body", "direction", "occurred_at", "due_at", "completed_at", "attachment_url"],
  partner_addresses: ["kind", "label", "attention_to", "address_line1", "address_line2", "country_id", "state_id", "city_id", "postal_code", "phone", "is_default", "notes"],
  partner_bank_accounts: ["bank_name", "account_name", "account_number", "iban", "swift", "branch", "currency_code", "is_default", "notes"],
  partner_contacts: ["role", "first_name", "last_name", "job_title", "department", "phone", "mobile", "whatsapp", "email", "is_primary", "notes"],
  partner_documents: ["title", "category", "url", "mime_type", "size_bytes", "expires_on", "notes"],
  partner_loyalty_transactions: ["notes"],
  partner_notes: ["body", "pinned"],
  payment_methods: ["code", "name", "kind", "account_id", "is_active", "sort_order"],
  payment_terms: ["code", "name", "net_days", "discount_percent", "discount_days", "is_active", "sort_order"],
  price_lists: ["code", "name", "kind", "currency_code", "is_default", "effective_from", "effective_to", "is_active", "sort_order"],
  price_rules: ["code", "name", "rule_type", "price_list_id", "product_id", "category_id", "brand_id", "partner_id", "branch_id", "warehouse_id", "value", "min_qty", "max_qty", "min_price", "max_price", "priority", "starts_at", "ends_at", "is_active", "currency_code", "notes", "sort_order"],
  product_barcodes: ["product_id", "variant_id", "code", "kind", "is_primary", "supplier_id", "note"],
  product_bundle_items: ["bundle_product_id", "component_product_id", "component_variant_id", "quantity", "unit_price", "is_optional", "sort_order"],
  product_categories: ["parent_id", "code", "name", "description", "is_active", "sort_order"],
  product_documents: ["product_id", "title", "url", "mime_type", "size_bytes", "category", "note"],
  product_images: ["product_id", "variant_id", "url", "thumbnail_url", "alt_text", "is_primary", "sort_order"],
  product_relationships: ["product_id", "related_product_id", "kind", "sort_order"],
  product_subcategories: ["category_id", "code", "name", "description", "is_active", "sort_order"],
  product_variants: ["product_id", "name", "sku", "barcode", "cost_price", "selling_price", "wholesale_price", "weight", "length", "width", "height", "image_url", "attributes", "status", "is_default", "sort_order"],
  products: ["branch_id", "name", "short_name", "description", "sku", "barcode", "qr_code", "category_id", "subcategory_id", "brand_id", "manufacturer_id", "unit_id", "tax_category_id", "tax_rate_id", "product_type", "status", "is_active", "is_featured", "is_sellable", "is_purchasable", "track_inventory", "cost_price", "retail_price", "wholesale_price", "dealer_price", "vip_price", "online_price", "currency_code", "weight", "weight_unit", "length", "width", "height", "dimension_unit", "hs_code", "country_of_origin", "min_stock", "max_stock", "reorder_level", "primary_image_url", "tags", "notes", "metadata", "reorder_quantity", "safety_stock", "track_batches", "track_serials", "track_expiry"],
  projects: ["code", "name", "description", "customer_id", "start_date", "end_date", "budget", "status", "is_active", "sort_order"],
  promotions: ["campaign_id", "code", "name", "description", "kind", "status", "starts_at", "ends_at", "priority", "stackable", "requires_coupon", "applies_to_channel", "usage_limit", "usage_count", "metadata", "sort_order"],
  shipping_methods: ["code", "name", "carrier", "base_cost", "estimated_days", "is_active", "sort_order"],
  sizes: ["code", "name", "size_group", "sort_order", "is_active"],
  supplier_categories: ["code", "name", "description", "is_active", "sort_order"],
  tags: ["name", "color", "is_active"],
  tax_categories: ["code", "name", "description", "is_active", "sort_order"],
  tax_exemptions: ["partner_id", "product_id", "category_id", "tax_group_id", "tax_rate_id", "certificate_number", "reason", "starts_at", "ends_at", "is_active", "sort_order"],
  tax_groups: ["code", "name", "description", "tax_kind", "direction", "is_compound", "is_active", "sort_order"],
  tax_jurisdictions: ["code", "name", "level", "country_id", "state_id", "city_id", "postal_code_pattern", "tax_group_id", "priority", "is_active", "sort_order"],
  tax_rates: ["category_id", "code", "name", "rate", "calc_type", "is_compound", "applies_to_sales", "applies_to_purchases", "account_id", "effective_from", "effective_to", "is_active", "sort_order"],
  units_of_measure: ["category_id", "code", "name", "symbol", "is_base", "factor_to_base", "precision", "is_active", "sort_order"],
  warehouse_locations: ["warehouse_id", "code", "name", "zone", "aisle", "rack", "shelf", "bin", "is_active"],
  warehouses: ["branch_id", "code", "name", "address", "city_id", "state_id", "country_id", "manager_user_id", "is_main", "is_active", "sort_order"],
};

/** Keep only allowlisted columns for `table`; empty strings become null. Unknown tables keep nothing. */
export function pickWritable(table: string, values: Record<string, unknown>): Record<string, unknown> {
  const allowed = WRITABLE_COLUMNS[table] ?? [];
  const out: Record<string, unknown> = {};
  for (const k of allowed) {
    if (!Object.prototype.hasOwnProperty.call(values, k)) continue;
    const v = values[k];
    out[k] = v === "" ? null : v;
  }
  return out;
}

/** Fields only the server may set on sales/purchase documents (approval, posting, ownership). */
export const TRADE_SERVER_OWNED = [
  "id", "company_id", "created_at", "updated_at", "deleted_at", "created_by", "updated_by",
  "approved_at", "approved_by", "cancelled_at", "cancelled_by", "cancel_reason",
  "posted_at", "posted_by", "journal_id", "journal_entry_id", "stock_txn_id", "stock_transaction_id",
  "converted_to_order_id", "converted_to_invoice_id", "paid_amount", "amount_paid", "balance_due",
] as const;

/** Neutralise spreadsheet formulas in exported text cells (CSV injection). */
export function neutralizeCsvCell(value: unknown): string {
  const s = value === null || value === undefined ? "" : String(value);
  if (typeof value === "number") return s;
  return /^[=+\-@\t\r]/.test(s) && !/^[+-]?\d[\d.,]*$/.test(s) ? `'${s}` : s;
}
