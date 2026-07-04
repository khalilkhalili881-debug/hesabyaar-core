import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useActiveCompany } from "@/lib/active-company";
import type { FieldOption, MasterDataPageConfig } from "@/components/master-data/MasterDataPage";
import type { MasterTable } from "./tables";

// ---- shared option hooks (used inside configs via render-time hooks) ----
function useOptions(table: MasterTable, label = "name", value = "id") {
  const { companyId } = useActiveCompany();
  return useQuery({
    queryKey: ["opts", table, companyId, label, value],
    enabled: !!companyId,
    queryFn: async (): Promise<FieldOption[]> => {
      const { data, error } = await supabase
        .from(table)
        .select(`${value}, ${label}` as never)
        .eq("company_id", companyId!)
        .is("deleted_at", null)
        .order(label as never);
      if (error) throw error;
      return ((data ?? []) as unknown as Record<string, unknown>[]).map((row) => ({
        value: String(row[value]),
        label: String(row[label] ?? ""),
      }));
    },
  });
}

// Hook that returns the config; allows nested option fetches.
export function useMasterConfig(key: string): MasterDataPageConfig | null {
  const categoriesQ = useOptions("product_categories");
  const measurementsQ = useOptions("measurement_categories");
  const taxCatQ = useOptions("tax_categories");
  const warehousesQ = useOptions("warehouses");
  const departmentsQ = useOptions("departments");
  const priceListsQ = useOptions("price_lists");
  const discountGroupsQ = useOptions("discount_groups");
  const expenseParentQ = useOptions("expense_categories");
  const incomeParentQ = useOptions("income_categories");
  const productParentQ = useOptions("product_categories");
  const deptParentQ = useOptions("departments");
  const costParentQ = useOptions("cost_centers");
  const brandsQ = useOptions("brands");
  const taxGroupsQ = useOptions("tax_groups");
  const taxRatesQ = useOptions("tax_rates");
  const campaignsQ = useOptions("discount_campaigns");
  const promotionsQ = useOptions("promotions");
  const customerCatsQ = useOptions("customer_categories");

  const yesNoCol = (key: string) => ({
    key, label: "Active",
    render: (r: Record<string, unknown>) => (r[key] ? "Yes" : "No"),
  });

  const baseAudit = [
    { name: "code", label: "Code", type: "text" as const },
    { name: "name", label: "Name", type: "text" as const, required: true },
  ];
  const activeSort = [
    { name: "sort_order", label: "Sort Order", type: "number" as const, defaultValue: 0 },
    { name: "is_active", label: "Active", type: "checkbox" as const, defaultValue: true, placeholder: "Visible to users" },
  ];

  switch (key) {
    case "measurement_categories":
      return {
        table: "measurement_categories",
        title: "Measurement Categories",
        description: "Groups for units of measure (Length, Weight, Volume, ...).",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "description", label: "Description" }, yesNoCol("is_active"),
        ],
        fields: [
          { name: "code", label: "Code", type: "text", required: true },
          { name: "name", label: "Name", type: "text", required: true },
          { name: "description", label: "Description", type: "textarea" },
          ...activeSort,
        ],
      };

    case "units_of_measure":
      return {
        table: "units_of_measure",
        title: "Units of Measure",
        description: "Pieces, boxes, kg, m, L, and custom units with base-conversion factors.",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "symbol", label: "Symbol" },
          { key: "is_base", label: "Base", render: (r) => (r.is_base ? "Yes" : "No") },
          { key: "factor_to_base", label: "× Base" }, yesNoCol("is_active"),
        ],
        fields: [
          { name: "category_id", label: "Category", type: "select", options: measurementsQ.data ?? [] },
          { name: "code", label: "Code", type: "text", required: true },
          { name: "name", label: "Name", type: "text", required: true },
          { name: "symbol", label: "Symbol", type: "text" },
          { name: "is_base", label: "Base unit", type: "checkbox", placeholder: "This is the category's base unit" },
          { name: "factor_to_base", label: "Factor to base", type: "number", defaultValue: 1 },
          { name: "precision", label: "Decimal precision", type: "number", defaultValue: 2 },
          ...activeSort,
        ],
      };

    case "product_categories":
      return {
        table: "product_categories",
        title: "Product Categories",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" }, yesNoCol("is_active"),
        ],
        fields: [
          ...baseAudit,
          { name: "parent_id", label: "Parent", type: "select", options: productParentQ.data ?? [] },
          { name: "description", label: "Description", type: "textarea" },
          ...activeSort,
        ],
      };

    case "product_subcategories":
      return {
        table: "product_subcategories",
        title: "Product Subcategories",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" }, yesNoCol("is_active"),
        ],
        fields: [
          { name: "category_id", label: "Category", type: "select", required: true, options: categoriesQ.data ?? [] },
          ...baseAudit,
          { name: "description", label: "Description", type: "textarea" },
          ...activeSort,
        ],
      };

    case "brands":
      return {
        table: "brands",
        title: "Brands",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "website", label: "Website" }, yesNoCol("is_active"),
        ],
        fields: [
          ...baseAudit,
          { name: "website", label: "Website", type: "text" },
          { name: "notes", label: "Notes", type: "textarea" },
          ...activeSort,
        ],
      };

    case "manufacturers":
      return {
        table: "manufacturers",
        title: "Manufacturers",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "website", label: "Website" }, yesNoCol("is_active"),
        ],
        fields: [
          ...baseAudit,
          { name: "website", label: "Website", type: "text" },
          { name: "notes", label: "Notes", type: "textarea" },
          ...activeSort,
        ],
      };

    case "colors":
      return {
        table: "colors",
        title: "Colors",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          {
            key: "hex_value", label: "Swatch",
            render: (r) => (
              <span className="inline-flex items-center gap-2">
                <span
                  className="inline-block h-4 w-4 rounded border"
                  style={{ background: (r.hex_value as string) || "transparent" }}
                />
                {String(r.hex_value ?? "")}
              </span>
            ),
          },
          yesNoCol("is_active"),
        ],
        fields: [
          ...baseAudit,
          { name: "hex_value", label: "Hex", type: "color", defaultValue: "#000000" },
          ...activeSort,
        ],
      };

    case "sizes":
      return {
        table: "sizes",
        title: "Sizes",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "size_group", label: "Group" }, yesNoCol("is_active"),
        ],
        fields: [
          ...baseAudit,
          { name: "size_group", label: "Group (e.g. Clothing, Shoes)", type: "text" },
          ...activeSort,
        ],
      };

    case "tags":
      return {
        table: "tags",
        title: "Tags",
        columns: [
          { key: "name", label: "Name" }, { key: "color", label: "Color" }, yesNoCol("is_active"),
        ],
        fields: [
          { name: "name", label: "Name", type: "text", required: true },
          { name: "color", label: "Color", type: "color", defaultValue: "#64748b" },
          { name: "is_active", label: "Active", type: "checkbox", defaultValue: true },
        ],
      };

    case "tax_categories":
      return {
        table: "tax_categories", title: "Tax Categories",
        columns: [{ key: "code", label: "Code" }, { key: "name", label: "Name" }, yesNoCol("is_active")],
        fields: [...baseAudit, { name: "description", label: "Description", type: "textarea" }, ...activeSort],
      };

    case "tax_rates":
      return {
        table: "tax_rates",
        title: "Tax Rates",
        description: "VAT / GST / Sales / Purchase tax rates. Inclusive or exclusive.",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "rate", label: "Rate %" }, { key: "calc_type", label: "Calc" },
          yesNoCol("is_active"),
        ],
        fields: [
          { name: "category_id", label: "Category", type: "select", options: taxCatQ.data ?? [] },
          ...baseAudit,
          { name: "rate", label: "Rate (%)", type: "number", required: true, defaultValue: 0 },
          {
            name: "calc_type", label: "Calculation", type: "select", required: true,
            defaultValue: "exclusive",
            options: [
              { value: "exclusive", label: "Exclusive (added to price)" },
              { value: "inclusive", label: "Inclusive (included in price)" },
            ],
          },
          { name: "is_compound", label: "Compound", type: "checkbox" },
          { name: "applies_to_sales", label: "Applies to sales", type: "checkbox", defaultValue: true },
          { name: "applies_to_purchases", label: "Applies to purchases", type: "checkbox", defaultValue: true },
          { name: "effective_from", label: "Effective from", type: "date" },
          { name: "effective_to", label: "Effective to", type: "date" },
          ...activeSort,
        ],
      };

    case "payment_terms":
      return {
        table: "payment_terms", title: "Payment Terms",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "net_days", label: "Net Days" },
          { key: "discount_percent", label: "Disc %" }, { key: "discount_days", label: "Disc Days" },
          yesNoCol("is_active"),
        ],
        fields: [
          ...baseAudit,
          { name: "net_days", label: "Net days", type: "number", defaultValue: 0 },
          { name: "discount_percent", label: "Early-pay discount %", type: "number", defaultValue: 0 },
          { name: "discount_days", label: "Discount days", type: "number", defaultValue: 0 },
          ...activeSort,
        ],
      };

    case "payment_methods":
      return {
        table: "payment_methods", title: "Payment Methods",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "kind", label: "Kind" }, yesNoCol("is_active"),
        ],
        fields: [
          ...baseAudit,
          {
            name: "kind", label: "Kind", type: "select",
            options: [
              { value: "cash", label: "Cash" }, { value: "bank", label: "Bank" },
              { value: "card", label: "Card" }, { value: "mobile", label: "Mobile" },
              { value: "wallet", label: "Wallet" }, { value: "other", label: "Other" },
            ],
          },
          ...activeSort,
        ],
      };

    case "shipping_methods":
      return {
        table: "shipping_methods", title: "Shipping Methods",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "carrier", label: "Carrier" }, { key: "base_cost", label: "Base Cost" },
          yesNoCol("is_active"),
        ],
        fields: [
          ...baseAudit,
          { name: "carrier", label: "Carrier", type: "text" },
          { name: "base_cost", label: "Base cost", type: "number", defaultValue: 0 },
          { name: "estimated_days", label: "Estimated days", type: "number" },
          ...activeSort,
        ],
      };

    case "price_lists":
      return {
        table: "price_lists", title: "Price Lists",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "kind", label: "Kind" }, { key: "currency_code", label: "Currency" },
          yesNoCol("is_active"),
        ],
        fields: [
          ...baseAudit,
          {
            name: "kind", label: "Type", type: "select", required: true, defaultValue: "retail",
            options: [
              { value: "retail", label: "Retail" }, { value: "wholesale", label: "Wholesale" },
              { value: "dealer", label: "Dealer" }, { value: "vip", label: "VIP" },
              { value: "special", label: "Special" }, { value: "seasonal", label: "Seasonal" },
              { value: "custom", label: "Custom" },
            ],
          },
          { name: "currency_code", label: "Currency code (3 letters)", type: "text" },
          { name: "is_default", label: "Default for its type", type: "checkbox" },
          { name: "effective_from", label: "Effective from", type: "date" },
          { name: "effective_to", label: "Effective to", type: "date" },
          ...activeSort,
        ],
      };

    case "discount_groups":
      return {
        table: "discount_groups", title: "Discount Groups",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "discount_type", label: "Type" }, { key: "value", label: "Value" },
          yesNoCol("is_active"),
        ],
        fields: [
          ...baseAudit,
          {
            name: "discount_type", label: "Type", type: "select", required: true, defaultValue: "percentage",
            options: [
              { value: "percentage", label: "Percentage" },
              { value: "fixed", label: "Fixed amount" },
              { value: "buy_x_get_y", label: "Buy X get Y" },
            ],
          },
          { name: "value", label: "Value (% or amount)", type: "number", defaultValue: 0 },
          { name: "buy_qty", label: "Buy qty (for buy/get)", type: "number" },
          { name: "get_qty", label: "Get qty (for buy/get)", type: "number" },
          { name: "effective_from", label: "Effective from", type: "date" },
          { name: "effective_to", label: "Effective to", type: "date" },
          ...activeSort,
        ],
      };

    case "expense_categories":
      return {
        table: "expense_categories", title: "Expense Categories",
        columns: [{ key: "code", label: "Code" }, { key: "name", label: "Name" }, yesNoCol("is_active")],
        fields: [
          ...baseAudit,
          { name: "parent_id", label: "Parent", type: "select", options: expenseParentQ.data ?? [] },
          ...activeSort,
        ],
      };

    case "income_categories":
      return {
        table: "income_categories", title: "Income Categories",
        columns: [{ key: "code", label: "Code" }, { key: "name", label: "Name" }, yesNoCol("is_active")],
        fields: [
          ...baseAudit,
          { name: "parent_id", label: "Parent", type: "select", options: incomeParentQ.data ?? [] },
          ...activeSort,
        ],
      };

    case "supplier_categories":
      return {
        table: "supplier_categories", title: "Supplier Categories",
        columns: [{ key: "code", label: "Code" }, { key: "name", label: "Name" }, yesNoCol("is_active")],
        fields: [...baseAudit, { name: "description", label: "Description", type: "textarea" }, ...activeSort],
      };

    case "customer_categories":
      return {
        table: "customer_categories", title: "Customer Categories",
        columns: [{ key: "code", label: "Code" }, { key: "name", label: "Name" }, yesNoCol("is_active")],
        fields: [
          ...baseAudit,
          { name: "description", label: "Description", type: "textarea" },
          { name: "default_price_list_id", label: "Default price list", type: "select", options: priceListsQ.data ?? [] },
          { name: "default_discount_group_id", label: "Default discount group", type: "select", options: discountGroupsQ.data ?? [] },
          ...activeSort,
        ],
      };

    case "warehouses":
      return {
        table: "warehouses", title: "Warehouses",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "address", label: "Address" }, yesNoCol("is_active"),
        ],
        fields: [
          ...baseAudit,
          { name: "address", label: "Address", type: "textarea" },
          { name: "is_main", label: "Main warehouse", type: "checkbox" },
          ...activeSort,
        ],
      };

    case "warehouse_locations":
      return {
        table: "warehouse_locations", title: "Warehouse Locations",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "zone", label: "Zone" }, { key: "aisle", label: "Aisle" },
          { key: "rack", label: "Rack" }, { key: "bin", label: "Bin" },
        ],
        fields: [
          { name: "warehouse_id", label: "Warehouse", type: "select", required: true, options: warehousesQ.data ?? [] },
          ...baseAudit,
          { name: "zone", label: "Zone", type: "text" },
          { name: "aisle", label: "Aisle", type: "text" },
          { name: "rack", label: "Rack", type: "text" },
          { name: "shelf", label: "Shelf", type: "text" },
          { name: "bin", label: "Bin", type: "text" },
          { name: "is_active", label: "Active", type: "checkbox", defaultValue: true },
        ],
      };

    case "departments":
      return {
        table: "departments", title: "Departments",
        columns: [{ key: "code", label: "Code" }, { key: "name", label: "Name" }, yesNoCol("is_active")],
        fields: [
          ...baseAudit,
          { name: "parent_id", label: "Parent", type: "select", options: deptParentQ.data ?? [] },
          ...activeSort,
        ],
      };

    case "cost_centers":
      return {
        table: "cost_centers", title: "Cost Centers",
        columns: [{ key: "code", label: "Code" }, { key: "name", label: "Name" }, yesNoCol("is_active")],
        fields: [
          ...baseAudit,
          { name: "parent_id", label: "Parent", type: "select", options: costParentQ.data ?? [] },
          { name: "department_id", label: "Department", type: "select", options: departmentsQ.data ?? [] },
          ...activeSort,
        ],
      };

    case "projects":
      return {
        table: "projects", title: "Projects",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "status", label: "Status" }, yesNoCol("is_active"),
        ],
        fields: [
          ...baseAudit,
          { name: "description", label: "Description", type: "textarea" },
          { name: "start_date", label: "Start date", type: "date" },
          { name: "end_date", label: "End date", type: "date" },
          { name: "budget", label: "Budget", type: "number" },
          {
            name: "status", label: "Status", type: "select", defaultValue: "active",
            options: [
              { value: "active", label: "Active" }, { value: "on_hold", label: "On hold" },
              { value: "completed", label: "Completed" }, { value: "cancelled", label: "Cancelled" },
            ],
          },
          ...activeSort,
        ],
      };

    case "custom_field_definitions":
      return {
        table: "custom_field_definitions",
        title: "Custom Fields",
        description: "Define extra fields admins can add to any entity.",
        columns: [
          { key: "entity", label: "Entity" }, { key: "code", label: "Code" },
          { key: "label", label: "Label" }, { key: "field_type", label: "Type" },
          yesNoCol("is_active"),
        ],
        fields: [
          {
            name: "entity", label: "Entity", type: "select", required: true,
            options: [
              { value: "product", label: "Product" }, { value: "customer", label: "Customer" },
              { value: "supplier", label: "Supplier" }, { value: "sales_invoice", label: "Sales Invoice" },
              { value: "purchase_invoice", label: "Purchase Invoice" }, { value: "warehouse", label: "Warehouse" },
              { value: "project", label: "Project" }, { value: "other", label: "Other" },
            ],
          },
          { name: "code", label: "Code", type: "text", required: true, placeholder: "lowercase_snake" },
          { name: "label", label: "Label", type: "text", required: true },
          {
            name: "field_type", label: "Type", type: "select", required: true, defaultValue: "text",
            options: [
              { value: "text", label: "Text" }, { value: "number", label: "Number" },
              { value: "date", label: "Date" }, { value: "checkbox", label: "Checkbox" },
              { value: "dropdown", label: "Dropdown" }, { value: "multiselect", label: "Multi-select" },
            ],
          },
          { name: "is_required", label: "Required", type: "checkbox" },
          { name: "default_value", label: "Default value", type: "text" },
          { name: "help_text", label: "Help text", type: "text" },
          ...activeSort,
        ],
      };

    case "price_rules":
      return {
        table: "price_rules",
        title: "Price Rules",
        description: "Dynamic pricing rules (markup, markdown, cost+, quantity, time, branch, customer).",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "rule_type", label: "Type" }, { key: "value", label: "Value" },
          { key: "priority", label: "Priority" }, yesNoCol("is_active"),
        ],
        fields: [
          { name: "code", label: "Code", type: "text", required: true },
          { name: "name", label: "Name", type: "text", required: true },
          {
            name: "rule_type", label: "Rule type", type: "select", required: true, defaultValue: "markup_percent",
            options: [
              { value: "fixed", label: "Fixed price" },
              { value: "markup_percent", label: "Markup %" },
              { value: "markdown_percent", label: "Markdown %" },
              { value: "cost_plus_margin", label: "Cost + margin" },
              { value: "min_price", label: "Min price" },
              { value: "max_price", label: "Max price" },
              { value: "quantity_break", label: "Quantity break" },
              { value: "time_based", label: "Time-based" },
              { value: "customer_specific", label: "Customer-specific" },
              { value: "branch_specific", label: "Branch-specific" },
              { value: "warehouse_specific", label: "Warehouse-specific" },
            ],
          },
          { name: "value", label: "Value", type: "number", required: true, defaultValue: 0 },
          { name: "price_list_id", label: "Price list", type: "select", options: priceListsQ.data ?? [] },
          { name: "category_id", label: "Category", type: "select", options: categoriesQ.data ?? [] },
          { name: "brand_id", label: "Brand", type: "select", options: brandsQ.data ?? [] },
          { name: "min_qty", label: "Min qty", type: "number" },
          { name: "max_qty", label: "Max qty", type: "number" },
          { name: "min_price", label: "Min price", type: "number" },
          { name: "max_price", label: "Max price", type: "number" },
          { name: "priority", label: "Priority", type: "number", defaultValue: 100 },
          { name: "starts_at", label: "Starts at", type: "date" },
          { name: "ends_at", label: "Ends at", type: "date" },
          { name: "currency_code", label: "Currency", type: "text", placeholder: "USD" },
          { name: "notes", label: "Notes", type: "textarea" },
          ...activeSort,
        ],
      };

    case "discount_campaigns":
      return {
        table: "discount_campaigns",
        title: "Discount Campaigns",
        description: "Marketing campaigns that group promotions with a shared budget window.",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "starts_at", label: "Starts" }, { key: "ends_at", label: "Ends" },
          { key: "budget", label: "Budget" }, yesNoCol("is_active"),
        ],
        fields: [
          { name: "code", label: "Code", type: "text", required: true },
          { name: "name", label: "Name", type: "text", required: true },
          { name: "description", label: "Description", type: "textarea" },
          { name: "starts_at", label: "Starts at", type: "date" },
          { name: "ends_at", label: "Ends at", type: "date" },
          { name: "budget", label: "Budget", type: "number" },
          ...activeSort,
        ],
      };

    case "promotions":
      return {
        table: "promotions",
        title: "Promotions",
        description: "Automatic, manual, or coupon-driven promotions.",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "kind", label: "Kind" }, { key: "status", label: "Status" },
          { key: "priority", label: "Priority" }, yesNoCol("stackable"),
        ],
        fields: [
          { name: "code", label: "Code", type: "text", required: true },
          { name: "name", label: "Name", type: "text", required: true },
          { name: "description", label: "Description", type: "textarea" },
          { name: "campaign_id", label: "Campaign", type: "select", options: campaignsQ.data ?? [] },
          {
            name: "kind", label: "Kind", type: "select", required: true, defaultValue: "automatic",
            options: [
              { value: "automatic", label: "Automatic" },
              { value: "manual", label: "Manual" },
              { value: "coupon", label: "Coupon" },
            ],
          },
          {
            name: "status", label: "Status", type: "select", defaultValue: "draft",
            options: [
              { value: "draft", label: "Draft" }, { value: "scheduled", label: "Scheduled" },
              { value: "active", label: "Active" }, { value: "paused", label: "Paused" },
              { value: "expired", label: "Expired" }, { value: "archived", label: "Archived" },
            ],
          },
          { name: "starts_at", label: "Starts at", type: "date" },
          { name: "ends_at", label: "Ends at", type: "date" },
          { name: "priority", label: "Priority", type: "number", defaultValue: 100 },
          { name: "stackable", label: "Stackable", type: "checkbox" },
          { name: "requires_coupon", label: "Requires coupon", type: "checkbox" },
          { name: "applies_to_channel", label: "Channel", type: "text", placeholder: "pos|online|wholesale|all" },
          { name: "usage_limit", label: "Usage limit", type: "number" },
          ...activeSort,
        ],
      };

    case "discount_rules":
      return {
        table: "discount_rules",
        title: "Discount Rules",
        description: "Rules that resolve into a discount (percent, amount, buy-x-get-y, tier, free item).",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "scope", label: "Scope" }, { key: "calc", label: "Calc" },
          { key: "value", label: "Value" }, { key: "priority", label: "Priority" }, yesNoCol("is_active"),
        ],
        fields: [
          { name: "code", label: "Code", type: "text", required: true },
          { name: "name", label: "Name", type: "text", required: true },
          { name: "promotion_id", label: "Promotion", type: "select", options: promotionsQ.data ?? [] },
          {
            name: "scope", label: "Scope", type: "select", required: true, defaultValue: "line",
            options: [
              { value: "line", label: "Line" }, { value: "invoice", label: "Invoice" },
              { value: "product", label: "Product" }, { value: "category", label: "Category" },
              { value: "brand", label: "Brand" }, { value: "customer", label: "Customer" },
              { value: "supplier", label: "Supplier" }, { value: "seasonal", label: "Seasonal" },
              { value: "loyalty", label: "Loyalty" }, { value: "coupon", label: "Coupon" },
            ],
          },
          {
            name: "calc", label: "Calc", type: "select", required: true, defaultValue: "percent",
            options: [
              { value: "percent", label: "Percentage" }, { value: "amount", label: "Fixed amount" },
              { value: "buy_x_get_y", label: "Buy X get Y" }, { value: "free_item", label: "Free item" },
              { value: "tier", label: "Tier / volume" },
            ],
          },
          { name: "value", label: "Value", type: "number", required: true, defaultValue: 0 },
          { name: "min_qty", label: "Min qty", type: "number" },
          { name: "min_amount", label: "Min amount", type: "number" },
          { name: "max_amount", label: "Max discount cap", type: "number" },
          { name: "buy_qty", label: "Buy qty", type: "number" },
          { name: "get_qty", label: "Get qty", type: "number" },
          { name: "category_id", label: "Category", type: "select", options: categoriesQ.data ?? [] },
          { name: "brand_id", label: "Brand", type: "select", options: brandsQ.data ?? [] },
          { name: "customer_category_id", label: "Customer category", type: "select", options: customerCatsQ.data ?? [] },
          { name: "priority", label: "Priority", type: "number", defaultValue: 100 },
          { name: "stackable", label: "Stackable", type: "checkbox" },
          { name: "starts_at", label: "Starts at", type: "date" },
          { name: "ends_at", label: "Ends at", type: "date" },
          ...activeSort,
        ],
      };

    case "coupon_codes":
      return {
        table: "coupon_codes",
        title: "Coupons",
        description: "Coupon codes with usage limits, expiry, and per-customer caps.",
        columns: [
          { key: "code", label: "Code" }, { key: "scope", label: "Scope" },
          { key: "usage_limit", label: "Limit" }, { key: "usage_count", label: "Used" },
          { key: "ends_at", label: "Expires" }, yesNoCol("is_active"),
        ],
        fields: [
          { name: "code", label: "Code", type: "text", required: true, placeholder: "SUMMER25" },
          { name: "promotion_id", label: "Promotion", type: "select", options: promotionsQ.data ?? [] },
          {
            name: "scope", label: "Scope", type: "select", required: true, defaultValue: "multi_use",
            options: [
              { value: "single_use", label: "Single use" }, { value: "multi_use", label: "Multi use" },
              { value: "per_customer", label: "Per customer" },
            ],
          },
          { name: "usage_limit", label: "Usage limit", type: "number" },
          { name: "per_customer_limit", label: "Per-customer limit", type: "number" },
          { name: "min_amount", label: "Min order amount", type: "number" },
          { name: "starts_at", label: "Starts at", type: "date" },
          { name: "ends_at", label: "Expires at", type: "date" },
          ...activeSort,
        ],
      };

    case "tax_groups":
      return {
        table: "tax_groups",
        title: "Tax Groups",
        description: "Group multiple tax rates (e.g. VAT + city tax) applied together.",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "tax_kind", label: "Kind" }, { key: "direction", label: "Direction" },
          yesNoCol("is_compound"), yesNoCol("is_active"),
        ],
        fields: [
          { name: "code", label: "Code", type: "text", required: true },
          { name: "name", label: "Name", type: "text", required: true },
          { name: "description", label: "Description", type: "textarea" },
          {
            name: "tax_kind", label: "Kind", type: "select", required: true, defaultValue: "vat",
            options: [
              { value: "vat", label: "VAT" }, { value: "gst", label: "GST" },
              { value: "sales", label: "Sales tax" }, { value: "purchase", label: "Purchase tax" },
              { value: "service", label: "Service tax" }, { value: "excise", label: "Excise" },
              { value: "withholding", label: "Withholding" }, { value: "custom", label: "Custom" },
            ],
          },
          {
            name: "direction", label: "Direction", type: "select", required: true, defaultValue: "exclusive",
            options: [
              { value: "exclusive", label: "Tax-exclusive" }, { value: "inclusive", label: "Tax-inclusive" },
            ],
          },
          { name: "is_compound", label: "Compound", type: "checkbox", placeholder: "Apply on top of prior taxes" },
          ...activeSort,
        ],
      };

    case "tax_jurisdictions":
      return {
        table: "tax_jurisdictions",
        title: "Tax Jurisdictions",
        description: "Geographic scope for tax rules (country, state, city, or custom zone).",
        columns: [
          { key: "code", label: "Code" }, { key: "name", label: "Name" },
          { key: "level", label: "Level" }, { key: "priority", label: "Priority" }, yesNoCol("is_active"),
        ],
        fields: [
          { name: "code", label: "Code", type: "text", required: true },
          { name: "name", label: "Name", type: "text", required: true },
          {
            name: "level", label: "Level", type: "select", required: true, defaultValue: "country",
            options: [
              { value: "country", label: "Country" }, { value: "state", label: "State/Province" },
              { value: "city", label: "City" }, { value: "zone", label: "Zone" }, { value: "custom", label: "Custom" },
            ],
          },
          { name: "postal_code_pattern", label: "Postal code pattern", type: "text", placeholder: "e.g. 100* or 12345" },
          { name: "tax_group_id", label: "Tax group", type: "select", options: taxGroupsQ.data ?? [] },
          { name: "priority", label: "Priority", type: "number", defaultValue: 100 },
          ...activeSort,
        ],
      };

    case "tax_exemptions":
      return {
        table: "tax_exemptions",
        title: "Tax Exemptions",
        description: "Exempt specific customers, products, or categories from tax.",
        columns: [
          { key: "certificate_number", label: "Certificate" }, { key: "reason", label: "Reason" },
          { key: "starts_at", label: "Starts" }, { key: "ends_at", label: "Ends" },
          yesNoCol("is_active"),
        ],
        fields: [
          { name: "certificate_number", label: "Certificate #", type: "text" },
          { name: "reason", label: "Reason", type: "textarea" },
          { name: "tax_group_id", label: "Tax group", type: "select", options: taxGroupsQ.data ?? [] },
          { name: "tax_rate_id", label: "Tax rate", type: "select", options: taxRatesQ.data ?? [] },
          { name: "category_id", label: "Product category", type: "select", options: categoriesQ.data ?? [] },
          { name: "starts_at", label: "Starts at", type: "date" },
          { name: "ends_at", label: "Ends at", type: "date" },
          ...activeSort,
        ],
      };

    default:
      return null;
  }
}
