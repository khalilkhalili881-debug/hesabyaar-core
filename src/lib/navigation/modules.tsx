import {
  LayoutDashboard,
  BookOpen,
  Calendar,
  CircleDollarSign,
  Settings,
  Layers,
  ListTree,
  FileText,
  CheckSquare,
  Hash,
  Workflow,
  Database,
  Package,
  Warehouse,
  ArrowLeftRight,
  AlertTriangle,
  ClipboardList,
  Boxes,
  Barcode,
  Users,
  Tag,
  Percent,
  Ticket,
  Calculator,
  Wallet,
  Banknote,
  ArrowRightLeft,
  Coins,
  ScrollText,
  BarChart3,
  PieChart,
  Scale,
  ShoppingCart,
  ShoppingBag,
  Receipt,
  FilePlus,
  UserPlus,
  Building,
  TrendingUp,
  Bell,
  ShieldCheck,
  Smartphone,
  KeyRound,
  HardDrive,
  RefreshCw,
  FolderCog,
  CloudOff,
  GitMerge,
  Activity,
  BadgeCheck,
  ShieldAlert,
  GaugeCircle,
  Server,
  Info,
  SlidersHorizontal,
  Palette,
} from "lucide-react";


import { registerCategory, registerModules, type NavModule } from "./registry";

// =====================================================================
// HesabYaar Enterprise Navigation Structure (v1.6.0)
// 8 top-level categories, all existing routes retained (no new pages).
// =====================================================================
registerCategory({ id: "dashboard",      label: "Dashboard",      icon: LayoutDashboard, order: 10 });
registerCategory({ id: "finance",        label: "Finance",        icon: BookOpen,        order: 20 });
registerCategory({ id: "sales",          label: "Sales",          icon: ShoppingCart,    order: 30 });
registerCategory({ id: "purchase",       label: "Purchase",       icon: ShoppingBag,     order: 40 });
registerCategory({ id: "inventory",      label: "Inventory",      icon: Package,         order: 50 });
registerCategory({ id: "analytics",      label: "Analytics",      icon: TrendingUp,      order: 60 });
registerCategory({ id: "reports",        label: "Report Center",  icon: BarChart3,       order: 70 });
registerCategory({ id: "administration", label: "Administration", icon: Settings,        order: 80 });

const modules: NavModule[] = [
  // ==================================================================
  // 1. DASHBOARD
  // ==================================================================
  { id: "dash-main",    label: "Main Dashboard",     to: "/dashboard",              icon: LayoutDashboard, categoryId: "dashboard", order: 1,  keywords: ["home", "overview"] },
  { id: "dash-exec",    label: "Executive Dashboard", to: "/reports/cfo-dashboard", icon: TrendingUp,      categoryId: "dashboard", order: 2,  keywords: ["cfo", "kpi"], roles: ["owner", "admin", "finance_manager", "auditor"] },
  { id: "dash-biz",     label: "Business Overview",   to: "/reports",               icon: BarChart3,       categoryId: "dashboard", order: 3,  keywords: ["reports hub"] },
  { id: "dash-inbox",   label: "Inbox",               to: "/inbox",                 icon: Bell,            categoryId: "dashboard", order: 4,  keywords: ["notifications", "messages", "alerts"] },
  { id: "dash-approv",  label: "Approvals",           to: "/approvals",             icon: CheckSquare,     categoryId: "dashboard", order: 5,  keywords: ["workflow", "pending", "review", "approve"] },

  // ==================================================================
  // 2. FINANCE  (Accounting + Financial Statements + Treasury)
  // ==================================================================
  // -- Accounting core
  { id: "fin-coa",  label: "Chart of Accounts", to: "/accounting/chart-of-accounts", icon: ListTree, categoryId: "finance", subcategory: "Accounting", order: 10, roles: ["owner", "admin", "finance_manager", "accountant", "auditor"] },
  { id: "fin-at",   label: "Account Types",     to: "/accounting/account-types",     icon: Layers,   categoryId: "finance", subcategory: "Accounting", order: 11, roles: ["owner", "admin", "finance_manager", "accountant"] },
  {
    id: "fin-je", label: "Journal Entries", to: "/accounting/journal-entries", icon: BookOpen,
    categoryId: "finance", subcategory: "Accounting", order: 12,
    roles: ["owner", "admin", "finance_manager", "accountant", "auditor"],
    quickActions: [{ id: "qa-je", label: "Create Journal Entry", to: "/accounting/journal-entries/new", icon: FilePlus }],
  },
  { id: "fin-rj",   label: "Recurring Journals", to: "/accounting/recurring-journals", icon: Calendar,   categoryId: "finance", subcategory: "Accounting", order: 13, roles: ["owner", "admin", "finance_manager", "accountant"] },
  { id: "fin-appr", label: "Approval Queue",     to: "/accounting/approval-queue",     icon: CheckSquare, categoryId: "finance", subcategory: "Accounting", order: 14, roles: ["owner", "admin", "finance_manager"] },
  { id: "fin-pr",   label: "Posting Rules",      to: "/accounting/posting-rules",      icon: Workflow,   categoryId: "finance", subcategory: "Accounting", order: 15, roles: ["owner", "admin", "finance_manager"] },
  { id: "fin-vs",   label: "Voucher Series",     to: "/accounting/voucher-series",     icon: Hash,       categoryId: "finance", subcategory: "Accounting", order: 16, roles: ["owner", "admin", "finance_manager"] },
  { id: "fin-fy",   label: "Fiscal Years",       to: "/accounting/fiscal-years",       icon: Calendar,   categoryId: "finance", subcategory: "Accounting", order: 17, roles: ["owner", "admin", "finance_manager"] },
  { id: "fin-per",  label: "Accounting Periods", to: "/accounting/accounting-periods", icon: Calendar,   categoryId: "finance", subcategory: "Accounting", order: 18, roles: ["owner", "admin", "finance_manager"] },
  { id: "fin-cur",  label: "Currencies",         to: "/accounting/currencies",         icon: CircleDollarSign, categoryId: "finance", subcategory: "Accounting", order: 19, roles: ["owner", "admin", "finance_manager"] },
  { id: "fin-set",  label: "Accounting Settings", to: "/accounting/settings",          icon: Settings,   categoryId: "finance", subcategory: "Accounting", order: 20, roles: ["owner", "admin"] },

  // -- Financial statements
  { id: "fin-tb",  label: "Trial Balance",     to: "/reports/trial-balance", icon: ListTree, categoryId: "finance", subcategory: "Financial Statements", order: 30, roles: ["owner", "admin", "finance_manager", "accountant", "auditor"] },
  { id: "fin-gl",  label: "General Ledger",    to: "/reports/ledger",        icon: BookOpen, categoryId: "finance", subcategory: "Financial Statements", order: 31, roles: ["owner", "admin", "finance_manager", "accountant", "auditor"] },
  { id: "fin-pnl", label: "Profit & Loss",     to: "/reports/pnl",           icon: PieChart, categoryId: "finance", subcategory: "Financial Statements", order: 32, roles: ["owner", "admin", "finance_manager", "auditor"] },
  { id: "fin-bs",  label: "Balance Sheet",     to: "/reports/balance-sheet", icon: Scale,    categoryId: "finance", subcategory: "Financial Statements", order: 33, roles: ["owner", "admin", "finance_manager", "auditor"] },
  { id: "fin-cf",  label: "Cash Flow",         to: "/reports/cash-flow",     icon: Wallet,   categoryId: "finance", subcategory: "Financial Statements", order: 34, roles: ["owner", "admin", "finance_manager", "auditor"] },
  { id: "fin-eq",  label: "Changes in Equity", to: "/reports/equity-changes", icon: Scale,   categoryId: "finance", subcategory: "Financial Statements", order: 35, roles: ["owner", "admin", "finance_manager", "auditor"] },

  // -- Treasury / Cash / Bank
  { id: "tr-hub",       label: "Treasury Hub",         to: "/treasury",          icon: Wallet,          categoryId: "finance", subcategory: "Treasury", order: 50 },
  { id: "tr-accounts",  label: "Cash & Bank Accounts", to: "/treasury/accounts", icon: Banknote,        categoryId: "finance", subcategory: "Treasury", order: 51 },
  {
    id: "tr-receipts", label: "Receipts", to: "/treasury/receipts", icon: Coins,
    categoryId: "finance", subcategory: "Treasury", order: 52,
    keywords: ["customer payment", "collection"],
    quickActions: [{ id: "qa-receipt", label: "Receive Payment", to: "/treasury/receipts/new", icon: Coins }],
  },
  {
    id: "tr-payments", label: "Payments", to: "/treasury/payments", icon: Coins,
    categoryId: "finance", subcategory: "Treasury", order: 53,
    keywords: ["supplier payment", "disbursement"],
    quickActions: [{ id: "qa-payment", label: "Make Payment", to: "/treasury/payments/new", icon: Coins }],
  },
  { id: "tr-transfers", label: "Transfers",         to: "/treasury/transfers", icon: ArrowRightLeft,    categoryId: "finance", subcategory: "Treasury", order: 54 },
  { id: "tr-fx",        label: "Currency Exchange", to: "/treasury/fx",        icon: CircleDollarSign,  categoryId: "finance", subcategory: "Treasury", order: 55 },
  { id: "tr-cheques",   label: "Cheques",           to: "/treasury/cheques",   icon: ScrollText,        categoryId: "finance", subcategory: "Treasury", order: 56 },
  { id: "tr-sessions",  label: "Cash Sessions",     to: "/treasury/sessions",  icon: ClipboardList,     categoryId: "finance", subcategory: "Treasury", order: 57 },
  { id: "tr-brc",       label: "Bank Reconciliation", to: "/reports/bank-reconciliation", icon: Banknote, categoryId: "finance", subcategory: "Treasury", order: 58, roles: ["owner", "admin", "finance_manager", "accountant", "auditor"] },

  // ==================================================================
  // 3. SALES  (Customers + Sales trade docs)
  // ==================================================================
  {
    id: "sales-customers", label: "Customers & Partners", to: "/partners", icon: Users,
    categoryId: "sales", subcategory: "Customers", order: 1,
    keywords: ["customers", "suppliers", "vendors", "clients"],
    quickActions: [{ id: "qa-new-partner", label: "Add Customer / Supplier", to: "/partners/new", icon: UserPlus }],
  },
  { id: "sales-part-dash", label: "Partner Dashboard", to: "/partners/dashboard", icon: LayoutDashboard, categoryId: "sales", subcategory: "Customers", order: 2 },
  {
    id: "sales-cust", label: "Customers", to: "/sales/customers", icon: Users,
    categoryId: "sales", subcategory: "Customers", order: 3,
    keywords: ["customer", "receivable", "AR", "statement", "aging"],
    quickActions: [{ id: "qa-new-cust", label: "New Customer", to: "/partners/new", icon: UserPlus }],
  },


  { id: "sales-hub", label: "Sales Hub", to: "/trade", icon: FileText, categoryId: "sales", subcategory: "Sales Documents", order: 10 },
  { id: "sales-quo", label: "Quotations",     to: "/trade/quotations",     icon: FileText, categoryId: "sales", subcategory: "Sales Documents", order: 11, quickActions: [{ id: "qa-quo", label: "New Quotation", to: "/trade/quotations/new", icon: FilePlus }] },
  { id: "sales-so",  label: "Sales Orders",   to: "/trade/sales-orders",   icon: FileText, categoryId: "sales", subcategory: "Sales Documents", order: 12, quickActions: [{ id: "qa-so", label: "New Sales Order", to: "/trade/sales-orders/new", icon: FilePlus }] },
  { id: "sales-dn",  label: "Delivery Notes", to: "/trade/delivery-notes", icon: FileText, categoryId: "sales", subcategory: "Sales Documents", order: 13 },
  {
    id: "sales-si", label: "Sales Invoices", to: "/trade/sales-invoices", icon: Receipt,
    categoryId: "sales", subcategory: "Sales Documents", order: 14,
    keywords: ["invoice", "billing"],
    quickActions: [{ id: "qa-si", label: "Create Sales Invoice", to: "/trade/sales-invoices/new", icon: FilePlus }],
  },
  { id: "sales-sr", label: "Sales Returns", to: "/trade/sales-returns", icon: ArrowLeftRight, categoryId: "sales", subcategory: "Sales Documents", order: 15 },
  { id: "sales-cn", label: "Credit Notes",  to: "/trade/credit-notes",  icon: FileText,        categoryId: "sales", subcategory: "Sales Documents", order: 16 },

  // ==================================================================
  // 4. PURCHASE
  // ==================================================================
  {
    id: "purch-suppliers", label: "Suppliers", to: "/purchase/suppliers", icon: Users,
    categoryId: "purchase", subcategory: "Suppliers", order: 1,
    keywords: ["supplier", "vendor", "payable", "AP", "statement", "aging"],
    quickActions: [{ id: "qa-new-supp", label: "New Supplier", to: "/partners/new", icon: UserPlus }],
  },
  { id: "purch-pr", label: "Purchase Requests", to: "/trade/purchase-requests", icon: FileText, categoryId: "purchase", subcategory: "Purchase Documents", order: 10 },
  { id: "purch-po", label: "Purchase Orders",   to: "/trade/purchase-orders",   icon: FileText, categoryId: "purchase", subcategory: "Purchase Documents", order: 11, quickActions: [{ id: "qa-po", label: "New Purchase Order", to: "/trade/purchase-orders/new", icon: FilePlus }] },
  { id: "purch-gr", label: "Goods Receipts",    to: "/trade/goods-receipts",    icon: FileText, categoryId: "purchase", subcategory: "Purchase Documents", order: 12 },
  {
    id: "purch-pi", label: "Purchase Invoices", to: "/trade/purchase-invoices", icon: Receipt,
    categoryId: "purchase", subcategory: "Purchase Documents", order: 13,
    quickActions: [{ id: "qa-pi", label: "Create Purchase Invoice", to: "/trade/purchase-invoices/new", icon: FilePlus }],
  },
  { id: "purch-pret", label: "Purchase Returns", to: "/trade/purchase-returns", icon: ArrowLeftRight, categoryId: "purchase", subcategory: "Purchase Documents", order: 14 },
  { id: "purch-dbn",  label: "Debit Notes",      to: "/trade/debit-notes",      icon: FileText,        categoryId: "purchase", subcategory: "Purchase Documents", order: 15 },

  // ==================================================================
  // 5. INVENTORY  (Products + Warehouses + Stock)
  // ==================================================================
  {
    id: "inv-products", label: "Products", to: "/products", icon: Package,
    categoryId: "inventory", subcategory: "Catalog", order: 1,
    keywords: ["items", "sku"],
    quickActions: [{ id: "qa-new-product", label: "Add Product", to: "/products/new", icon: FilePlus }],
  },
  { id: "inv-prod-dash", label: "Product Dashboard",   to: "/products/dashboard",              icon: LayoutDashboard, categoryId: "inventory", subcategory: "Catalog", order: 2 },
  { id: "inv-barcodes",  label: "Barcodes",            to: "/products/barcodes",               icon: Barcode,         categoryId: "inventory", subcategory: "Catalog", order: 3 },
  { id: "inv-cats",      label: "Product Categories",  to: "/master-data/product-categories",  icon: Layers,          categoryId: "inventory", subcategory: "Catalog", order: 4 },
  { id: "inv-subcats",   label: "Product Subcategories", to: "/master-data/product-subcategories", icon: Layers,       categoryId: "inventory", subcategory: "Catalog", order: 5 },

  { id: "inv-wh",     label: "Warehouses",          to: "/master-data/warehouses",          icon: Warehouse, categoryId: "inventory", subcategory: "Warehouses", order: 20 },
  { id: "inv-wh-loc", label: "Warehouse Locations", to: "/master-data/warehouse-locations", icon: Warehouse, categoryId: "inventory", subcategory: "Warehouses", order: 21 },

  { id: "inv-hub",   label: "Inventory Hub",   to: "/inventory",       icon: Warehouse, categoryId: "inventory", subcategory: "Stock", order: 30 },
  { id: "inv-stock", label: "Stock on Hand",   to: "/inventory/stock", icon: Boxes,     categoryId: "inventory", subcategory: "Stock", order: 31 },
  {
    id: "inv-tx", label: "Stock Movements", to: "/inventory/transactions", icon: ArrowLeftRight,
    categoryId: "inventory", subcategory: "Stock", order: 32,
    keywords: ["transfers", "adjustments"],
    quickActions: [
      { id: "qa-stock-adj",  label: "Inventory Adjustment", to: "/inventory/transactions/new", icon: ArrowLeftRight },
      { id: "qa-stock-xfer", label: "Transfer Stock",       to: "/inventory/transactions/new", icon: ArrowRightLeft },
    ],
  },
  { id: "inv-alerts",  label: "Reorder Alerts", to: "/inventory/alerts",  icon: AlertTriangle, categoryId: "inventory", subcategory: "Stock", order: 33, badge: "!" },
  { id: "inv-batches", label: "Batches",        to: "/inventory/batches", icon: Barcode,        categoryId: "inventory", subcategory: "Stock", order: 34 },
  { id: "inv-serials", label: "Serial Numbers", to: "/inventory/serials", icon: Hash,           categoryId: "inventory", subcategory: "Stock", order: 35 },
  { id: "inv-counts",  label: "Stock Counts",   to: "/inventory/counts",  icon: ClipboardList,  categoryId: "inventory", subcategory: "Stock", order: 36 },

  { id: "inv-val",      label: "Inventory Valuation", to: "/reports/inventory-valuation", icon: Warehouse, categoryId: "inventory", subcategory: "Reports", order: 50 },
  { id: "inv-settings", label: "Inventory Settings",  to: "/inventory/settings",           icon: Settings,  categoryId: "inventory", subcategory: "Settings", order: 90, roles: ["owner", "admin", "warehouse_manager"] },

  // ==================================================================
  // 6. ANALYTICS
  // ==================================================================
  { id: "an-analytics", label: "Business Analytics",  to: "/reports/analytics",           icon: BarChart3,   categoryId: "analytics", order: 1,  keywords: ["charts", "trends"] },
  { id: "an-bva",       label: "Budget vs Actual",    to: "/reports/budget-vs-actual",    icon: Scale,       categoryId: "analytics", order: 2 },
  { id: "an-fva",       label: "Forecast vs Actual",  to: "/reports/forecast-vs-actual",  icon: PieChart,    categoryId: "analytics", order: 3 },
  { id: "an-exp",       label: "Expense Analysis",    to: "/reports/expense-summary",     icon: PieChart,    categoryId: "analytics", order: 4 },
  { id: "an-trp",       label: "Treasury Position",   to: "/reports/treasury-position",   icon: Wallet,      categoryId: "analytics", order: 5 },
  { id: "an-alerts",    label: "Executive Alerts",    to: "/reports/alerts",              icon: Bell,        categoryId: "analytics", order: 6 },

  // ==================================================================
  // 7. REPORT CENTER
  // ==================================================================
  { id: "rc-hub",   label: "Report Center",       to: "/reports",                     icon: BarChart3,     categoryId: "reports", order: 1 },
  { id: "rc-aging", label: "Aging (AR/AP)",       to: "/reports/aging",               icon: AlertTriangle, categoryId: "reports", order: 10 },
  { id: "rc-tax",   label: "Tax Summary",         to: "/reports/tax-summary",         icon: Percent,       categoryId: "reports", order: 11 },
  { id: "rc-sch",   label: "Report Schedules",    to: "/reports/schedules",           icon: Calendar,      categoryId: "reports", order: 20 },
  { id: "rc-tpl",   label: "Saved Reports",       to: "/reports/templates",           icon: FileText,      categoryId: "reports", order: 21, keywords: ["export center", "exports"] },

  // ==================================================================
  // 8. ADMINISTRATION  (Master Data + Pricing/Tax + System)
  // ==================================================================
  // -- Administration Center (v1.7.2)
  { id: "adm-center", label: "Administration Center",     to: "/administration", icon: Settings, categoryId: "administration", subcategory: "Company", order: 0, roles: ["owner", "admin"], keywords: ["admin", "settings", "system", "governance"] },
  // -- Company & system
  { id: "adm-onb",    label: "Onboarding / Company Setup", to: "/onboarding",   icon: Building, categoryId: "administration", subcategory: "Company", order: 1, roles: ["owner", "admin"] },
  { id: "adm-md-hub", label: "Master Data Hub",            to: "/master-data",  icon: Database, categoryId: "administration", subcategory: "Company", order: 2 },

  // -- Reference: partner & product classifications
  { id: "adm-brands",     label: "Brands",                 to: "/master-data/brands",              icon: Tag,      categoryId: "administration", subcategory: "Reference Data", order: 10 },
  { id: "adm-colors",     label: "Colors",                 to: "/master-data/colors",              icon: Tag,      categoryId: "administration", subcategory: "Reference Data", order: 11 },
  { id: "adm-sizes",      label: "Sizes",                  to: "/master-data/sizes",               icon: Tag,      categoryId: "administration", subcategory: "Reference Data", order: 12 },
  { id: "adm-manuf",      label: "Manufacturers",          to: "/master-data/manufacturers",       icon: Building, categoryId: "administration", subcategory: "Reference Data", order: 13 },
  { id: "adm-cust-cat",   label: "Customer Categories",    to: "/master-data/customer-categories", icon: Users,    categoryId: "administration", subcategory: "Reference Data", order: 14 },
  { id: "adm-supp-cat",   label: "Supplier Categories",    to: "/master-data/supplier-categories", icon: Users,    categoryId: "administration", subcategory: "Reference Data", order: 15 },
  { id: "adm-uom",        label: "Units of Measure",       to: "/master-data/units-of-measure",    icon: Calculator, categoryId: "administration", subcategory: "Reference Data", order: 16 },
  { id: "adm-meas-cat",   label: "Measurement Categories", to: "/master-data/measurement-categories", icon: Calculator, categoryId: "administration", subcategory: "Reference Data", order: 17 },
  { id: "adm-projects",   label: "Projects",               to: "/master-data/projects",            icon: FileText, categoryId: "administration", subcategory: "Reference Data", order: 20 },
  { id: "adm-cost",       label: "Cost Centers",           to: "/master-data/cost-centers",        icon: Layers,   categoryId: "administration", subcategory: "Reference Data", order: 21 },
  { id: "adm-dept",       label: "Departments",            to: "/master-data/departments",         icon: Building, categoryId: "administration", subcategory: "Reference Data", order: 22 },
  { id: "adm-tags",       label: "Tags",                   to: "/master-data/tags",                icon: Tag,      categoryId: "administration", subcategory: "Reference Data", order: 23 },
  { id: "adm-cf",         label: "Custom Fields",          to: "/master-data/custom-fields",       icon: FileText, categoryId: "administration", subcategory: "Reference Data", order: 24 },
  { id: "adm-countries",  label: "Countries",              to: "/master-data/countries",           icon: Building, categoryId: "administration", subcategory: "Reference Data", order: 30 },
  { id: "adm-ship",       label: "Shipping Methods",       to: "/master-data/shipping-methods",    icon: ArrowRightLeft, categoryId: "administration", subcategory: "Reference Data", order: 31 },
  { id: "adm-pay-m",      label: "Payment Methods",        to: "/master-data/payment-methods",     icon: Banknote, categoryId: "administration", subcategory: "Reference Data", order: 32 },
  { id: "adm-pay-t",      label: "Payment Terms",          to: "/master-data/payment-terms",       icon: Calendar, categoryId: "administration", subcategory: "Reference Data", order: 33 },
  { id: "adm-inc-cat",    label: "Income Categories",      to: "/master-data/income-categories",   icon: CircleDollarSign, categoryId: "administration", subcategory: "Reference Data", order: 40 },
  { id: "adm-exp-cat",    label: "Expense Categories",     to: "/master-data/expense-categories",  icon: CircleDollarSign, categoryId: "administration", subcategory: "Reference Data", order: 41 },

  // -- Pricing & Tax engine
  { id: "adm-px-hub",   label: "Pricing & Tax",       to: "/pricing",                     icon: Tag,        categoryId: "administration", subcategory: "Pricing & Tax", order: 50, roles: ["owner", "admin", "finance_manager", "sales_manager"] },
  { id: "adm-px-rules", label: "Price Rules",         to: "/pricing/price-rules",         icon: Percent,    categoryId: "administration", subcategory: "Pricing & Tax", order: 51, roles: ["owner", "admin", "sales_manager"] },
  { id: "adm-px-promo", label: "Promotions",          to: "/pricing/promotions",          icon: Ticket,     categoryId: "administration", subcategory: "Pricing & Tax", order: 52, roles: ["owner", "admin", "sales_manager"] },
  { id: "adm-px-camp",  label: "Campaigns",           to: "/pricing/campaigns",           icon: Ticket,     categoryId: "administration", subcategory: "Pricing & Tax", order: 53, roles: ["owner", "admin", "sales_manager"] },
  { id: "adm-px-coup",  label: "Coupons",             to: "/pricing/coupons",             icon: Ticket,     categoryId: "administration", subcategory: "Pricing & Tax", order: 54, roles: ["owner", "admin", "sales_manager"] },
  { id: "adm-px-disc",  label: "Discount Rules",      to: "/pricing/discount-rules",      icon: Percent,    categoryId: "administration", subcategory: "Pricing & Tax", order: 55, roles: ["owner", "admin", "sales_manager"] },
  { id: "adm-px-appr",  label: "Price Approvals",     to: "/pricing/approvals",           icon: CheckSquare, categoryId: "administration", subcategory: "Pricing & Tax", order: 56, roles: ["owner", "admin", "finance_manager"] },
  { id: "adm-px-hist",  label: "Price History",       to: "/pricing/history",             icon: ScrollText, categoryId: "administration", subcategory: "Pricing & Tax", order: 57 },
  { id: "adm-px-eval",  label: "Price Evaluator",     to: "/pricing/evaluator",           icon: Calculator, categoryId: "administration", subcategory: "Pricing & Tax", order: 58 },
  { id: "adm-md-plist", label: "Price Lists",         to: "/master-data/price-lists",     icon: Tag,        categoryId: "administration", subcategory: "Pricing & Tax", order: 59 },
  { id: "adm-md-dg",    label: "Discount Groups",     to: "/master-data/discount-groups", icon: Percent,    categoryId: "administration", subcategory: "Pricing & Tax", order: 60 },
  { id: "adm-md-txc",   label: "Tax Categories",      to: "/master-data/tax-categories",  icon: Percent,    categoryId: "administration", subcategory: "Pricing & Tax", order: 61 },
  { id: "adm-md-txr",   label: "Tax Rates",           to: "/master-data/tax-rates",       icon: Percent,    categoryId: "administration", subcategory: "Pricing & Tax", order: 62 },
  { id: "adm-px-txg",   label: "Tax Groups",          to: "/pricing/tax-groups",          icon: Percent,    categoryId: "administration", subcategory: "Pricing & Tax", order: 63, roles: ["owner", "admin", "finance_manager"] },
  { id: "adm-px-txj",   label: "Tax Jurisdictions",   to: "/pricing/tax-jurisdictions",   icon: Percent,    categoryId: "administration", subcategory: "Pricing & Tax", order: 64, roles: ["owner", "admin", "finance_manager"] },
  { id: "adm-px-txe",   label: "Tax Exemptions",      to: "/pricing/tax-exemptions",      icon: Percent,    categoryId: "administration", subcategory: "Pricing & Tax", order: 65, roles: ["owner", "admin", "finance_manager"] },

  // -- System / Enterprise Operations (v1.9.1 visibility fix)
  { id: "adm-sys-cc",    label: "Control Center",       to: "/administration/control-center", icon: Activity,    categoryId: "administration", subcategory: "System", order: 70, roles: ["owner", "admin"], keywords: ["operations", "health", "monitoring"] },
  { id: "adm-sys-auth",  label: "Authentication",       to: "/administration/authentication", icon: KeyRound,    categoryId: "administration", subcategory: "System", order: 71, roles: ["owner", "admin"], keywords: ["security", "otp", "mfa"] },
  { id: "adm-sys-dev",   label: "Devices",              to: "/administration/devices",        icon: Smartphone,  categoryId: "administration", subcategory: "System", order: 72, roles: ["owner", "admin"], keywords: ["mobile", "sessions"] },
  { id: "adm-sys-lic",   label: "License",              to: "/administration/license",        icon: BadgeCheck,  categoryId: "administration", subcategory: "System", order: 73, roles: ["owner", "admin"], keywords: ["subscription", "activation"] },
  { id: "adm-sys-bkp",   label: "Backup & Recovery",    to: "/administration/backup",         icon: HardDrive,   categoryId: "administration", subcategory: "System", order: 74, roles: ["owner", "admin"], keywords: ["backup", "restore", "disaster"] },
  { id: "adm-sys-sync",  label: "Sync Engine",          to: "/administration/sync",           icon: RefreshCw,   categoryId: "administration", subcategory: "System", order: 75, roles: ["owner", "admin"] },
  { id: "adm-sys-off",   label: "Offline Mode",         to: "/administration/offline",        icon: CloudOff,    categoryId: "administration", subcategory: "System", order: 76, roles: ["owner", "admin"] },
  { id: "adm-sys-oq",    label: "Offline Queue",        to: "/administration/offline-queue",  icon: ShieldCheck, categoryId: "administration", subcategory: "System", order: 77, roles: ["owner", "admin"] },
  { id: "adm-sys-conf",  label: "Conflict Resolution",  to: "/administration/conflicts",      icon: GitMerge,    categoryId: "administration", subcategory: "System", order: 78, roles: ["owner", "admin"] },
  { id: "adm-sys-files", label: "File Storage",         to: "/administration/files",          icon: FolderCog,   categoryId: "administration", subcategory: "System", order: 79, roles: ["owner", "admin"] },
  { id: "adm-sys-notif", label: "Notification Center",  to: "/administration/notifications",  icon: Bell,        categoryId: "administration", subcategory: "System", order: 80, roles: ["owner", "admin"], keywords: ["announcements", "preferences", "audit"] },

  // -- Governance, Audit, Monitoring, Workflow (v2.0.5 visibility recovery)
  { id: "adm-audit",     label: "Audit Center",         to: "/administration/audit",         icon: ShieldAlert,      categoryId: "administration", subcategory: "Governance", order: 90, roles: ["owner", "admin", "auditor"], keywords: ["audit", "trail", "logs", "compliance"] },
  { id: "adm-gov",       label: "Data Governance",      to: "/administration/governance",    icon: ShieldCheck,      categoryId: "administration", subcategory: "Governance", order: 91, roles: ["owner", "admin"], keywords: ["retention", "archive", "policy"] },
  { id: "adm-gov-srv",   label: "Governance (Server)",  to: "/administration/governance-server", icon: Server,       categoryId: "administration", subcategory: "Governance", order: 92, roles: ["owner", "admin"], keywords: ["retention", "server-side", "enforcement"] },
  { id: "adm-mon",       label: "Monitoring",           to: "/administration/monitoring",    icon: GaugeCircle,      categoryId: "administration", subcategory: "Governance", order: 93, roles: ["owner", "admin"], keywords: ["health", "performance", "alerts"] },
  { id: "adm-wf",        label: "Workflow Engine",      to: "/administration/workflow",      icon: Workflow,         categoryId: "administration", subcategory: "Governance", order: 94, roles: ["owner", "admin"], keywords: ["approvals", "rules"] },
 { id: "adm-settings",  label: "System Settings",      to: "/administration/settings",      icon: SlidersHorizontal, categoryId: "administration", subcategory: "System", order: 81, roles: ["owner", "admin"] },
 { id: "adm-designer",  label: "Report Designer",      to: "/administration/report-designer", icon: Palette,         categoryId: "administration", subcategory: "Branding", order: 90, roles: ["owner", "admin"] },
 { id: "adm-relops",    label: "Release Operations",   to: "/administration/release-ops",   icon: ShieldAlert,      categoryId: "administration", subcategory: "Governance", order: 95, roles: ["owner", "admin"], keywords: ["release", "rollback", "checklist", "feature flags"] },
 { id: "adm-about",     label: "About HesabYaar",      to: "/administration/about",         icon: Info,             categoryId: "administration", subcategory: "System", order: 99 },

];


registerModules(modules);

export { modules };
