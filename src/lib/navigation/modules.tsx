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
} from "lucide-react";
import { registerCategory, registerModules, type NavModule } from "./registry";

registerCategory({ id: "dashboard", label: "Dashboard", icon: LayoutDashboard, order: 10 });
registerCategory({ id: "master-data", label: "Master Data", icon: Database, order: 20 });
registerCategory({ id: "partners", label: "Business Partners", icon: Users, order: 30 });
registerCategory({ id: "products", label: "Products & Inventory", icon: Package, order: 40 });
registerCategory({ id: "sales", label: "Sales", icon: ShoppingCart, order: 50 });
registerCategory({ id: "purchasing", label: "Purchasing", icon: ShoppingBag, order: 60 });
registerCategory({ id: "treasury", label: "Treasury", icon: Wallet, order: 70 });
registerCategory({ id: "accounting", label: "Accounting", icon: BookOpen, order: 80 });
registerCategory({ id: "reports", label: "Reports & Analytics", icon: BarChart3, order: 90 });
registerCategory({ id: "administration", label: "Administration", icon: Building, order: 100 });
registerCategory({ id: "system", label: "System Settings", icon: Settings, order: 110 });

const modules: NavModule[] = [
  // Dashboard
  { id: "dash", label: "Dashboard", to: "/dashboard", icon: LayoutDashboard, categoryId: "dashboard", order: 1, keywords: ["home", "overview"] },

  // Master Data
  { id: "md-hub", label: "Master Data Hub", to: "/master-data", icon: Database, categoryId: "master-data", order: 1 },
  { id: "md-brands", label: "Brands", to: "/master-data/brands", icon: Tag, categoryId: "master-data", order: 10 },
  { id: "md-colors", label: "Colors", to: "/master-data/colors", icon: Tag, categoryId: "master-data", order: 11 },
  { id: "md-sizes", label: "Sizes", to: "/master-data/sizes", icon: Tag, categoryId: "master-data", order: 12 },
  { id: "md-manuf", label: "Manufacturers", to: "/master-data/manufacturers", icon: Building, categoryId: "master-data", order: 13 },
  { id: "md-prod-cat", label: "Product Categories", to: "/master-data/product-categories", icon: Layers, categoryId: "master-data", order: 14 },
  { id: "md-prod-sub", label: "Product Subcategories", to: "/master-data/product-subcategories", icon: Layers, categoryId: "master-data", order: 15 },
  { id: "md-cust-cat", label: "Customer Categories", to: "/master-data/customer-categories", icon: Users, categoryId: "master-data", order: 16 },
  { id: "md-supp-cat", label: "Supplier Categories", to: "/master-data/supplier-categories", icon: Users, categoryId: "master-data", order: 17 },
  { id: "md-uom", label: "Units of Measure", to: "/master-data/units-of-measure", icon: Calculator, categoryId: "master-data", order: 20 },
  { id: "md-meas-cat", label: "Measurement Categories", to: "/master-data/measurement-categories", icon: Calculator, categoryId: "master-data", order: 21 },
  { id: "md-wh", label: "Warehouses", to: "/master-data/warehouses", icon: Warehouse, categoryId: "master-data", order: 25 },
  { id: "md-wh-loc", label: "Warehouse Locations", to: "/master-data/warehouse-locations", icon: Warehouse, categoryId: "master-data", order: 26 },
  { id: "md-projects", label: "Projects", to: "/master-data/projects", icon: FileText, categoryId: "master-data", order: 30 },
  { id: "md-cost", label: "Cost Centers", to: "/master-data/cost-centers", icon: Layers, categoryId: "master-data", order: 31 },
  { id: "md-dept", label: "Departments", to: "/master-data/departments", icon: Building, categoryId: "master-data", order: 32 },
  { id: "md-tags", label: "Tags", to: "/master-data/tags", icon: Tag, categoryId: "master-data", order: 33 },
  { id: "md-cf", label: "Custom Fields", to: "/master-data/custom-fields", icon: FileText, categoryId: "master-data", order: 34 },
  { id: "md-countries", label: "Countries", to: "/master-data/countries", icon: Building, categoryId: "master-data", order: 40 },
  { id: "md-ship", label: "Shipping Methods", to: "/master-data/shipping-methods", icon: ArrowRightLeft, categoryId: "master-data", order: 41 },
  { id: "md-pay-m", label: "Payment Methods", to: "/master-data/payment-methods", icon: Banknote, categoryId: "master-data", order: 42 },
  { id: "md-pay-t", label: "Payment Terms", to: "/master-data/payment-terms", icon: Calendar, categoryId: "master-data", order: 43 },
  { id: "md-tax-cat", label: "Tax Categories", to: "/master-data/tax-categories", icon: Percent, categoryId: "master-data", order: 50 },
  { id: "md-tax-r", label: "Tax Rates", to: "/master-data/tax-rates", icon: Percent, categoryId: "master-data", order: 51 },
  { id: "md-price-l", label: "Price Lists", to: "/master-data/price-lists", icon: Tag, categoryId: "master-data", order: 55 },
  { id: "md-disc-g", label: "Discount Groups", to: "/master-data/discount-groups", icon: Percent, categoryId: "master-data", order: 56 },
  { id: "md-inc-cat", label: "Income Categories", to: "/master-data/income-categories", icon: CircleDollarSign, categoryId: "master-data", order: 60 },
  { id: "md-exp-cat", label: "Expense Categories", to: "/master-data/expense-categories", icon: CircleDollarSign, categoryId: "master-data", order: 61 },

  // Business Partners
  {
    id: "partners-list",
    label: "All Partners",
    to: "/partners",
    icon: Users,
    categoryId: "partners",
    order: 1,
    keywords: ["customers", "suppliers", "vendors"],
    quickActions: [
      { id: "qa-new-partner", label: "Add Customer / Supplier", to: "/partners/new", icon: UserPlus, keywords: ["new", "create", "add"] },
    ],
  },
  { id: "partners-dash", label: "Partner Dashboard", to: "/partners/dashboard", icon: LayoutDashboard, categoryId: "partners", order: 2 },

  // Products & Inventory
  {
    id: "prod-list",
    label: "Products",
    to: "/products",
    icon: Package,
    categoryId: "products",
    order: 1,
    keywords: ["items", "sku"],
    quickActions: [{ id: "qa-new-product", label: "Add Product", to: "/products/new", icon: FilePlus }],
  },
  { id: "prod-dash", label: "Product Dashboard", to: "/products/dashboard", icon: LayoutDashboard, categoryId: "products", order: 2 },
  { id: "prod-barcodes", label: "Barcodes", to: "/products/barcodes", icon: Barcode, categoryId: "products", order: 3 },
  { id: "inv-hub", label: "Inventory Hub", to: "/inventory", icon: Warehouse, categoryId: "products", order: 10 },
  { id: "inv-stock", label: "Stock on Hand", to: "/inventory/stock", icon: Boxes, categoryId: "products", order: 11 },
  {
    id: "inv-tx",
    label: "Stock Movements",
    to: "/inventory/transactions",
    icon: ArrowLeftRight,
    categoryId: "products",
    order: 12,
    quickActions: [
      { id: "qa-stock-adj", label: "Inventory Adjustment", to: "/inventory/transactions/new", icon: ArrowLeftRight },
      { id: "qa-stock-xfer", label: "Transfer Stock", to: "/inventory/transactions/new", icon: ArrowRightLeft },
    ],
  },
  { id: "inv-alerts", label: "Reorder Alerts", to: "/inventory/alerts", icon: AlertTriangle, categoryId: "products", order: 13, badge: "!" },
  { id: "inv-batches", label: "Batches", to: "/inventory/batches", icon: Barcode, categoryId: "products", order: 14 },
  { id: "inv-serials", label: "Serial Numbers", to: "/inventory/serials", icon: Hash, categoryId: "products", order: 15 },
  { id: "inv-counts", label: "Stock Counts", to: "/inventory/counts", icon: ClipboardList, categoryId: "products", order: 16 },
  { id: "inv-settings", label: "Inventory Settings", to: "/inventory/settings", icon: Settings, categoryId: "products", order: 99, roles: ["owner", "admin", "warehouse_manager"] },

  // Sales
  { id: "trade-hub", label: "Trade Hub", to: "/trade", icon: FileText, categoryId: "sales", order: 1 },
  { id: "quo", label: "Quotations", to: "/trade/quotations", icon: FileText, categoryId: "sales", order: 10, quickActions: [{ id: "qa-quo", label: "New Quotation", to: "/trade/quotations/new", icon: FilePlus }] },
  { id: "so", label: "Sales Orders", to: "/trade/sales-orders", icon: FileText, categoryId: "sales", order: 11, quickActions: [{ id: "qa-so", label: "New Sales Order", to: "/trade/sales-orders/new", icon: FilePlus }] },
  { id: "dn", label: "Delivery Notes", to: "/trade/delivery-notes", icon: FileText, categoryId: "sales", order: 12 },
  {
    id: "si",
    label: "Sales Invoices",
    to: "/trade/sales-invoices",
    icon: Receipt,
    categoryId: "sales",
    order: 13,
    keywords: ["invoice", "billing"],
    quickActions: [{ id: "qa-si", label: "Create Sales Invoice", to: "/trade/sales-invoices/new", icon: FilePlus }],
  },
  { id: "sr", label: "Sales Returns", to: "/trade/sales-returns", icon: ArrowLeftRight, categoryId: "sales", order: 14 },
  { id: "cn", label: "Credit Notes", to: "/trade/credit-notes", icon: FileText, categoryId: "sales", order: 15 },

  // Purchasing
  { id: "pr", label: "Purchase Requests", to: "/trade/purchase-requests", icon: FileText, categoryId: "purchasing", order: 10 },
  { id: "po", label: "Purchase Orders", to: "/trade/purchase-orders", icon: FileText, categoryId: "purchasing", order: 11, quickActions: [{ id: "qa-po", label: "New Purchase Order", to: "/trade/purchase-orders/new", icon: FilePlus }] },
  { id: "gr", label: "Goods Receipts", to: "/trade/goods-receipts", icon: FileText, categoryId: "purchasing", order: 12 },
  {
    id: "pi",
    label: "Purchase Invoices",
    to: "/trade/purchase-invoices",
    icon: Receipt,
    categoryId: "purchasing",
    order: 13,
    quickActions: [{ id: "qa-pi", label: "Create Purchase Invoice", to: "/trade/purchase-invoices/new", icon: FilePlus }],
  },
  { id: "pret", label: "Purchase Returns", to: "/trade/purchase-returns", icon: ArrowLeftRight, categoryId: "purchasing", order: 14 },
  { id: "dbn", label: "Debit Notes", to: "/trade/debit-notes", icon: FileText, categoryId: "purchasing", order: 15 },

  // Treasury
  { id: "tr-hub", label: "Treasury Hub", to: "/treasury", icon: Wallet, categoryId: "treasury", order: 1 },
  { id: "tr-accounts", label: "Cash & Bank Accounts", to: "/treasury/accounts", icon: Banknote, categoryId: "treasury", order: 10 },
  {
    id: "tr-receipts",
    label: "Receipts",
    to: "/treasury/receipts",
    icon: Coins,
    categoryId: "treasury",
    order: 11,
    quickActions: [{ id: "qa-receipt", label: "Receive Payment", to: "/treasury/receipts/new", icon: Coins }],
  },
  {
    id: "tr-payments",
    label: "Payments",
    to: "/treasury/payments",
    icon: Coins,
    categoryId: "treasury",
    order: 12,
    quickActions: [{ id: "qa-payment", label: "Make Payment", to: "/treasury/payments/new", icon: Coins }],
  },
  { id: "tr-transfers", label: "Transfers", to: "/treasury/transfers", icon: ArrowRightLeft, categoryId: "treasury", order: 13 },
  { id: "tr-fx", label: "Currency Exchange", to: "/treasury/fx", icon: CircleDollarSign, categoryId: "treasury", order: 14 },
  { id: "tr-cheques", label: "Cheques", to: "/treasury/cheques", icon: ScrollText, categoryId: "treasury", order: 15 },
  { id: "tr-sessions", label: "Cash Sessions", to: "/treasury/sessions", icon: ClipboardList, categoryId: "treasury", order: 16 },

  // Accounting
  { id: "ac-coa", label: "Chart of Accounts", to: "/accounting/chart-of-accounts", icon: ListTree, categoryId: "accounting", order: 1, roles: ["owner", "admin", "finance_manager", "accountant", "auditor"] },
  { id: "ac-at", label: "Account Types", to: "/accounting/account-types", icon: Layers, categoryId: "accounting", order: 2, roles: ["owner", "admin", "finance_manager", "accountant"] },
  {
    id: "ac-je",
    label: "Journal Entries",
    to: "/accounting/journal-entries",
    icon: BookOpen,
    categoryId: "accounting",
    order: 10,
    roles: ["owner", "admin", "finance_manager", "accountant", "auditor"],
    quickActions: [{ id: "qa-je", label: "Create Journal Entry", to: "/accounting/journal-entries/new", icon: FilePlus }],
  },
  { id: "ac-rj", label: "Recurring Journals", to: "/accounting/recurring-journals", icon: Calendar, categoryId: "accounting", order: 11, roles: ["owner", "admin", "finance_manager", "accountant"] },
  { id: "ac-appr", label: "Approval Queue", to: "/accounting/approval-queue", icon: CheckSquare, categoryId: "accounting", order: 12, roles: ["owner", "admin", "finance_manager"] },
  { id: "ac-pr", label: "Posting Rules", to: "/accounting/posting-rules", icon: Workflow, categoryId: "accounting", order: 20, roles: ["owner", "admin", "finance_manager"] },
  { id: "ac-vs", label: "Voucher Series", to: "/accounting/voucher-series", icon: Hash, categoryId: "accounting", order: 21, roles: ["owner", "admin", "finance_manager"] },
  { id: "ac-fy", label: "Fiscal Years", to: "/accounting/fiscal-years", icon: Calendar, categoryId: "accounting", order: 22, roles: ["owner", "admin", "finance_manager"] },
  { id: "ac-per", label: "Periods", to: "/accounting/accounting-periods", icon: Calendar, categoryId: "accounting", order: 23, roles: ["owner", "admin", "finance_manager"] },
  { id: "ac-cur", label: "Currencies", to: "/accounting/currencies", icon: CircleDollarSign, categoryId: "accounting", order: 24, roles: ["owner", "admin", "finance_manager"] },
  { id: "ac-set", label: "Accounting Settings", to: "/accounting/settings", icon: Settings, categoryId: "accounting", order: 99, roles: ["owner", "admin"] },

  // Reports
  { id: "rep-hub", label: "Reports Hub", to: "/reports", icon: BarChart3, categoryId: "reports", order: 1 },
  { id: "rep-cfo", label: "CFO Dashboard", to: "/reports/cfo-dashboard", icon: TrendingUp, categoryId: "reports", order: 2 },
  { id: "rep-pnl", label: "Profit & Loss", to: "/reports/pnl", icon: PieChart, categoryId: "reports", order: 10 },
  { id: "rep-bs", label: "Balance Sheet", to: "/reports/balance-sheet", icon: Scale, categoryId: "reports", order: 11 },
  { id: "rep-tb", label: "Trial Balance", to: "/reports/trial-balance", icon: ListTree, categoryId: "reports", order: 12 },
  { id: "rep-cf", label: "Cash Flow", to: "/reports/cash-flow", icon: Wallet, categoryId: "reports", order: 13 },
  { id: "rep-eq", label: "Changes in Equity", to: "/reports/equity-changes", icon: Scale, categoryId: "reports", order: 14 },
  { id: "rep-anl", label: "Interactive Analytics", to: "/reports/analytics", icon: BarChart3, categoryId: "reports", order: 20 },
  { id: "rep-age", label: "Aging (AR/AP)", to: "/reports/aging", icon: AlertTriangle, categoryId: "reports", order: 21 },
  { id: "rep-ldg", label: "Account Ledger", to: "/reports/ledger", icon: ListTree, categoryId: "reports", order: 22 },
  { id: "rep-bva", label: "Budget vs Actual", to: "/reports/budget-vs-actual", icon: Scale, categoryId: "reports", order: 23 },
  { id: "rep-fva", label: "Forecast vs Actual", to: "/reports/forecast-vs-actual", icon: PieChart, categoryId: "reports", order: 24 },
  { id: "rep-trp", label: "Treasury Position", to: "/reports/treasury-position", icon: Wallet, categoryId: "reports", order: 30 },
  { id: "rep-brc", label: "Bank Reconciliation", to: "/reports/bank-reconciliation", icon: Banknote, categoryId: "reports", order: 31 },
  { id: "rep-inv", label: "Inventory Valuation", to: "/reports/inventory-valuation", icon: Warehouse, categoryId: "reports", order: 32 },
  { id: "rep-exp", label: "Expense Analysis", to: "/reports/expense-summary", icon: PieChart, categoryId: "reports", order: 33 },
  { id: "rep-tax", label: "Tax Summary", to: "/reports/tax-summary", icon: Percent, categoryId: "reports", order: 34 },
  { id: "rep-alt", label: "Executive Alerts", to: "/reports/alerts", icon: Bell, categoryId: "reports", order: 40 },
  { id: "rep-sch", label: "Report Schedules", to: "/reports/schedules", icon: Calendar, categoryId: "reports", order: 41 },
  { id: "rep-tpl", label: "Saved Reports", to: "/reports/templates", icon: FileText, categoryId: "reports", order: 42 },

  // Pricing (Administration/Advanced)
  { id: "px-hub", label: "Pricing & Tax", to: "/pricing", icon: Tag, categoryId: "administration", order: 1, roles: ["owner", "admin", "finance_manager", "sales_manager"] },
  { id: "px-rules", label: "Price Rules", to: "/pricing/price-rules", icon: Percent, categoryId: "administration", order: 2, roles: ["owner", "admin", "sales_manager"] },
  { id: "px-promo", label: "Promotions", to: "/pricing/promotions", icon: Ticket, categoryId: "administration", order: 3, roles: ["owner", "admin", "sales_manager"] },
  { id: "px-camp", label: "Campaigns", to: "/pricing/campaigns", icon: Ticket, categoryId: "administration", order: 4, roles: ["owner", "admin", "sales_manager"] },
  { id: "px-coup", label: "Coupons", to: "/pricing/coupons", icon: Ticket, categoryId: "administration", order: 5, roles: ["owner", "admin", "sales_manager"] },
  { id: "px-disc", label: "Discount Rules", to: "/pricing/discount-rules", icon: Percent, categoryId: "administration", order: 6, roles: ["owner", "admin", "sales_manager"] },
  { id: "px-appr", label: "Price Approvals", to: "/pricing/approvals", icon: CheckSquare, categoryId: "administration", order: 7, roles: ["owner", "admin", "finance_manager"] },
  { id: "px-hist", label: "Price History", to: "/pricing/history", icon: ScrollText, categoryId: "administration", order: 8 },
  { id: "px-eval", label: "Price Evaluator", to: "/pricing/evaluator", icon: Calculator, categoryId: "administration", order: 9 },
  { id: "px-txg", label: "Tax Groups", to: "/pricing/tax-groups", icon: Percent, categoryId: "administration", order: 20, roles: ["owner", "admin", "finance_manager"] },
  { id: "px-txj", label: "Tax Jurisdictions", to: "/pricing/tax-jurisdictions", icon: Percent, categoryId: "administration", order: 21, roles: ["owner", "admin", "finance_manager"] },
  { id: "px-txe", label: "Tax Exemptions", to: "/pricing/tax-exemptions", icon: Percent, categoryId: "administration", order: 22, roles: ["owner", "admin", "finance_manager"] },

  // System
  { id: "sys-onb", label: "Onboarding", to: "/onboarding", icon: Building, categoryId: "system", order: 1, roles: ["owner", "admin"] },
];

registerModules(modules);

export { modules };
