// Whitelist of master-data tables exposed to the generic CRUD server fns and UI.
// Adding a new master-data table = add it here + add a config in configs.tsx.
export const MASTER_TABLES = [
  "measurement_categories",
  "units_of_measure",
  "product_categories",
  "product_subcategories",
  "brands",
  "manufacturers",
  "colors",
  "sizes",
  "tags",
  "tax_categories",
  "tax_rates",
  "payment_terms",
  "payment_methods",
  "shipping_methods",
  "price_lists",
  "discount_groups",
  "expense_categories",
  "income_categories",
  "supplier_categories",
  "customer_categories",
  "warehouses",
  "warehouse_locations",
  "departments",
  "cost_centers",
  "projects",
  "custom_field_definitions",
  "price_rules",
  "discount_campaigns",
  "promotions",
  "discount_rules",
  "coupon_codes",
  "tax_groups",
  "tax_jurisdictions",
  "tax_exemptions",
] as const;

export type MasterTable = (typeof MASTER_TABLES)[number];

export function isMasterTable(v: string): v is MasterTable {
  return (MASTER_TABLES as readonly string[]).includes(v);
}
