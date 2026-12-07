/**
 * Enterprise Administration Center (v1.7.2)
 * Presentation-only registry — every entry links to an existing certified
 * route or is marked as a future capability. No business logic is defined here.
 */
export type AdminItemStatus = "available" | "beta" | "coming-soon" | "read-only";

export interface AdminItem {
  label: string;
  description?: string;
  to?: string;
  status?: AdminItemStatus;
}

export interface AdminGroup {
  title: string;
  items: AdminItem[];
}

export interface AdminSection {
  slug: string;
  emoji: string;
  title: string;
  tagline: string;
  groups: AdminGroup[];
}

export const ADMIN_SECTIONS: AdminSection[] = [
  {
    slug: "data-governance",
    emoji: "🛡️",
    title: "Data Governance & Compliance",
    tagline:
      "Enterprise data governance — retention, archives, exports, quality, privacy and financial protection.",
    groups: [
      {
        title: "Governance",
        items: [
          { label: "Governance Overview", to: "/administration/governance" },
          { label: "Data Catalog", to: "/administration/governance" },
          { label: "Retention Policies", to: "/administration/governance" },
          { label: "Archive Management", to: "/administration/governance" },
          { label: "Data Access Control", to: "/administration/governance" },
        ],
      },
      {
        title: "Compliance",
        items: [
          { label: "Export Management", to: "/administration/governance" },
          { label: "Import Validation", to: "/administration/governance" },
          { label: "Data Quality", to: "/administration/governance" },
          { label: "Privacy Controls", to: "/administration/governance" },
          { label: "Financial Protection", to: "/administration/governance" },
          { label: "Server-Side Enforcement", to: "/administration/governance-server" },
          { label: "Release Operations & Rollback", to: "/administration/release-ops" },
        ],
      },
    ],
  },

  {
    slug: "settings-center",
    emoji: "⚙️",
    title: "Settings Center",
    tagline:
      "Unified enterprise configuration — general, security, permissions, notifications, backup, appearance and localization.",
    groups: [
      {
        title: "Configuration",
        items: [
          { label: "Open Settings Center", to: "/administration/settings" },
          { label: "General", to: "/administration/settings/general" },
          { label: "Company", to: "/administration/settings/company" },
          { label: "Branches", to: "/administration/settings/branches" },
          { label: "Localization", to: "/administration/settings/localization" },
        ],
      },
      {
        title: "People & Access",
        items: [
          { label: "Users", to: "/administration/settings/users" },
          { label: "Roles & Permissions", to: "/administration/settings/roles" },
        ],
      },
      {
        title: "Security & Audit",
        items: [
          { label: "Security", to: "/administration/settings/security" },
          { label: "Authentication", to: "/administration/settings/authentication" },
          { label: "Audit", to: "/administration/settings/audit" },
        ],
      },
      {
        title: "Operations",
        items: [
          { label: "Notifications", to: "/administration/settings/notifications" },
          { label: "Offline", to: "/administration/settings/offline" },
          { label: "Synchronization", to: "/administration/settings/sync" },
          { label: "Backup", to: "/administration/settings/backup" },
          { label: "Storage", to: "/administration/settings/storage" },
          { label: "Workflow", to: "/administration/settings/workflow" },
        ],
      },
      {
        title: "Platform & Experience",
        items: [
          { label: "License", to: "/administration/settings/license", status: "read-only" },
          { label: "Release Management", to: "/administration/settings/release", status: "read-only" },
          { label: "Appearance", to: "/administration/settings/appearance" },
        ],
      },
    ],
  },
  {
    slug: "organization",
    emoji: "🏢",
    title: "Organization",
    tagline: "Company profile, branches, currencies, fiscal calendars and regional settings.",
    groups: [
      {
        title: "Company",
        items: [
          { label: "Company Profile & Setup", to: "/administration/settings/company" },
          { label: "Business Information", to: "/onboarding" },
          { label: "Company Logo", status: "coming-soon" },
          { label: "Company Stamp", status: "coming-soon" },
          { label: "Multiple Companies", to: "/onboarding" },
        ],
      },
      {
        title: "Structure",
        items: [
          { label: "Branches", to: "/onboarding" },
          { label: "Warehouses", to: "/master-data/warehouses" },
          { label: "Warehouse Locations", to: "/master-data/warehouse-locations" },
          { label: "Departments", to: "/master-data/departments" },
          { label: "Cost Centers", to: "/master-data/cost-centers" },
        ],
      },
      {
        title: "Financial Calendar",
        items: [
          { label: "Currencies", to: "/accounting/currencies" },
          { label: "Exchange Rates", to: "/accounting/currencies" },
          { label: "Fiscal Years", to: "/accounting/fiscal-years" },
          { label: "Accounting Periods", to: "/accounting/accounting-periods" },
        ],
      },
      {
        title: "Regional",
        items: [
          { label: "Languages", status: "coming-soon" },
          { label: "Time Zone", status: "coming-soon" },
          { label: "Date Format", status: "coming-soon" },
          { label: "Number Format", status: "coming-soon" },
          { label: "Invoice Prefixes", to: "/accounting/voucher-series" },
        ],
      },
    ],
  },
  {
    slug: "finance",
    emoji: "💰",
    title: "Finance & Accounting",
    tagline: "Accounting foundations, tax setup, budgets and approval configuration.",
    groups: [
      {
        title: "Ledger",
        items: [
          { label: "Chart of Accounts", to: "/accounting/chart-of-accounts" },
          { label: "Account Types", to: "/accounting/account-types" },
          { label: "Default Accounts", to: "/accounting/settings" },
          { label: "Journal Configuration", to: "/accounting/settings" },
          { label: "Voucher Series", to: "/accounting/voucher-series" },
          { label: "Posting Rules", to: "/accounting/posting-rules", status: "read-only" },
        ],
      },
      {
        title: "Controls",
        items: [
          { label: "Approval Configuration", to: "/accounting/approval-queue" },
          { label: "Period Lock", to: "/accounting/accounting-periods" },
          { label: "Recurring Journals", to: "/accounting/recurring-journals" },
        ],
      },
      {
        title: "Tax & Budgeting",
        items: [
          { label: "Tax Groups", to: "/pricing/tax-groups" },
          { label: "Tax Rates", to: "/master-data/tax-rates" },
          { label: "Tax Jurisdictions", to: "/pricing/tax-jurisdictions" },
          { label: "Tax Exemptions", to: "/pricing/tax-exemptions" },
          { label: "Budget Settings", status: "coming-soon" },
          { label: "Forecast Settings", status: "coming-soon" },
        ],
      },
      {
        title: "Preferences",
        items: [
          { label: "Financial Preferences", to: "/accounting/settings" },
          { label: "Cost Centers", to: "/master-data/cost-centers" },
        ],
      },
    ],
  },
  {
    slug: "sales",
    emoji: "🛒",
    title: "Sales",
    tagline: "Sales numbering, pricing, discounting and customer segmentation.",
    groups: [
      {
        title: "Documents",
        items: [
          { label: "Sales Numbering", to: "/accounting/voucher-series" },
          { label: "Invoice Settings", to: "/accounting/settings" },
          { label: "Sales Approval", to: "/pricing/approvals" },
        ],
      },
      {
        title: "Customer Segmentation",
        items: [
          { label: "Customer Categories", to: "/master-data/customer-categories" },
          { label: "Customer Groups", to: "/master-data/customer-categories" },
        ],
      },
      {
        title: "Pricing",
        items: [
          { label: "Price Lists", to: "/master-data/price-lists" },
          { label: "Price Rules", to: "/pricing/price-rules" },
          { label: "Discount Rules", to: "/pricing/discount-rules" },
          { label: "Discount Groups", to: "/master-data/discount-groups" },
          { label: "Promotions", to: "/pricing/promotions" },
          { label: "Coupons", to: "/pricing/coupons" },
          { label: "Payment Terms", to: "/master-data/payment-terms" },
        ],
      },
    ],
  },
  {
    slug: "purchase",
    emoji: "📦",
    title: "Purchase",
    tagline: "Procurement numbering, supplier segmentation and purchase controls.",
    groups: [
      {
        title: "Documents",
        items: [
          { label: "Purchase Numbering", to: "/accounting/voucher-series" },
          { label: "Purchase Approval", status: "coming-soon" },
        ],
      },
      {
        title: "Supplier Segmentation",
        items: [
          { label: "Supplier Categories", to: "/master-data/supplier-categories" },
          { label: "Supplier Groups", to: "/master-data/supplier-categories" },
        ],
      },
      {
        title: "Terms & Tax",
        items: [
          { label: "Purchase Taxes", to: "/master-data/tax-rates" },
          { label: "Payment Terms", to: "/master-data/payment-terms" },
        ],
      },
    ],
  },
  {
    slug: "inventory",
    emoji: "📋",
    title: "Inventory",
    tagline: "Warehouses, valuation, reorder policy and stock control rules.",
    groups: [
      {
        title: "Catalog",
        items: [
          { label: "Product Categories", to: "/master-data/product-categories" },
          { label: "Product Subcategories", to: "/master-data/product-subcategories" },
          { label: "Units of Measure", to: "/master-data/units-of-measure" },
          { label: "Measurement Categories", to: "/master-data/measurement-categories" },
        ],
      },
      {
        title: "Warehouses",
        items: [
          { label: "Warehouses", to: "/master-data/warehouses" },
          { label: "Warehouse Locations", to: "/master-data/warehouse-locations" },
        ],
      },
      {
        title: "Policy",
        items: [
          { label: "Stock Valuation (FIFO / Average)", to: "/inventory/settings" },
          { label: "Reorder Rules", to: "/inventory/settings" },
          { label: "Transfer Rules", to: "/inventory/settings" },
          { label: "Adjustment Rules", to: "/inventory/settings" },
          { label: "Barcode Settings", status: "coming-soon" },
        ],
      },
    ],
  },
  {
    slug: "treasury",
    emoji: "🏦",
    title: "Treasury",
    tagline: "Cash & bank accounts, payment methods and cheque configuration.",
    groups: [
      {
        title: "Accounts",
        items: [
          { label: "Cash & Bank Accounts", to: "/treasury/accounts" },
          { label: "Payment Methods", to: "/master-data/payment-methods" },
        ],
      },
      {
        title: "Instruments",
        items: [
          { label: "Cheque Settings", to: "/treasury/cheques" },
          { label: "Transfer Rules", to: "/treasury/transfers" },
        ],
      },
    ],
  },
  {
    slug: "reports",
    emoji: "📊",
    title: "Reports",
    tagline: "Templates, scheduling, export defaults and branding for reports.",
    groups: [
      {
        title: "Templates & Scheduling",
        items: [
          { label: "Report Templates", to: "/reports/templates" },
          { label: "Saved Reports", to: "/reports" },
          { label: "Report Scheduler", to: "/reports/schedules" },
        ],
      },
      {
        title: "Defaults",
        items: [
          { label: "Export Defaults", status: "coming-soon" },
          { label: "Company Branding", status: "coming-soon" },
          { label: "Report Preferences", status: "coming-soon" },
        ],
      },
    ],
  },
  {
    slug: "users-security",
    emoji: "👥",
    title: "Users & Security",
    tagline: "Identity, roles, permissions and session governance.",
    groups: [
      {
        title: "Identity",
        items: [
          { label: "Users", status: "coming-soon" },
          { label: "Roles", status: "coming-soon" },
          { label: "Role Templates", status: "coming-soon" },
          { label: "Permission Matrix", status: "coming-soon" },
          { label: "Custom Role Builder", status: "coming-soon" },
        ],
      },
      {
        title: "Access Control",
        items: [
          { label: "Field Level Security", status: "coming-soon" },
          { label: "Row Level Access", status: "coming-soon" },
          { label: "Menu Management", status: "coming-soon" },
          { label: "Report Permissions", status: "coming-soon" },
          { label: "Dashboard Permissions", status: "coming-soon" },
        ],
      },
      {
        title: "Security",
        items: [
          { label: "Audit Center", to: "/administration/audit" },
          { label: "Activity Timeline", to: "/administration/audit" },
          { label: "Login History", to: "/administration/audit" },
          { label: "Activity Logs", to: "/administration/audit" },
          { label: "Access Log", to: "/administration/audit" },
          { label: "Password Policy", status: "coming-soon" },
          { label: "Session Management", status: "coming-soon" },
          { label: "Device Management", status: "coming-soon" },
        ],
      },
    ],
  },
  {
    slug: "workflow",
    emoji: "🔄",
    title: "Workflow & Automation",
    tagline: "Approval chains, recurring jobs and background automation.",
    groups: [
      {
        title: "Approvals",
        items: [
          { label: "Workflow & Approval Engine", to: "/administration/workflow" },
          { label: "Approval Inbox", to: "/approvals" },
          { label: "Approval Chains", to: "/administration/workflow" },
          { label: "Approval Matrix", to: "/administration/workflow" },
          { label: "Delegation", to: "/approvals" },
          { label: "Workflow Audit", to: "/administration/workflow" },
        ],
      },
      {
        title: "Automation",
        items: [
          { label: "Recurring Journals", to: "/accounting/recurring-journals" },
          { label: "Automation Rules", status: "coming-soon" },
          { label: "Scheduled Jobs", status: "coming-soon" },
          { label: "Background Jobs", status: "coming-soon" },
        ],
      },
    ],
  },
  {
    slug: "notifications",
    emoji: "🔔",
    title: "Notifications",
    tagline: "Channels, alert configuration and business event notifications.",
    groups: [
      {
        title: "Channels",
        items: [
          { label: "Notification Center", to: "/administration/notifications" },
          { label: "Enterprise Inbox", to: "/inbox" },
          { label: "Preferences (Categories, Mute, Desktop)", to: "/administration/notifications" },
          { label: "Email Notifications", status: "coming-soon" },
          { label: "SMS Notifications", status: "coming-soon" },
          { label: "Push Notifications", status: "coming-soon" },
        ],
      },
      {
        title: "Business Alerts",
        items: [
          { label: "Business Alerts", to: "/reports/alerts" },
          { label: "Low Stock Alerts", to: "/inventory/alerts" },
          { label: "Announcements", to: "/administration/notifications" },
          { label: "Notification Audit", to: "/administration/notifications" },
        ],
      },
    ],
  },
  {
    slug: "appearance",
    emoji: "🎨",
    title: "Appearance",
    tagline: "Theme, density, sidebar and company branding.",
    groups: [
      {
        title: "Theme",
        items: [
          { label: "Light Mode", status: "available" },
          { label: "Dark Mode", status: "available" },
          { label: "Brand Colors", status: "read-only" },
        ],
      },
      {
        title: "Layout",
        items: [
          { label: "Sidebar", status: "available" },
          { label: "Dashboard Layout", status: "available" },
          { label: "Density (Compact / Comfortable)", status: "coming-soon" },
          { label: "Company Branding", status: "coming-soon" },
        ],
      },
    ],
  },
  {
    slug: "integrations",
    emoji: "🔌",
    title: "Integrations",
    tagline: "Outbound and inbound connectors for third-party systems.",
    groups: [
      {
        title: "Communications",
        items: [
          { label: "Email Provider", status: "coming-soon" },
          { label: "SMS Provider", status: "coming-soon" },
          { label: "WhatsApp", status: "coming-soon" },
        ],
      },
      {
        title: "Commerce & API",
        items: [
          { label: "Payment Gateway", status: "coming-soon" },
          { label: "API Keys", status: "coming-soon" },
        ],
      },
    ],
  },
  {
    slug: "system",
    emoji: "⚙️",
    title: "System",
    tagline: "Environment, license, cache and diagnostic health.",
    groups: [
      {
        title: "Runtime",
        items: [
          { label: "System Health", to: "/administration/monitoring" },
          { label: "Monitoring & Observability", to: "/administration/monitoring" },
          { label: "Alert Center", to: "/administration/monitoring" },
          { label: "Performance Metrics", to: "/administration/monitoring" },
          { label: "Structured Logs", to: "/administration/monitoring" },
          { label: "Environment", to: "/administration/about" },
          { label: "Version & Release", to: "/administration/about" },
          { label: "About eKhata", to: "/administration/about" },
          { label: "Release History", to: "/administration/about" },
          { label: "License", to: "/administration/license" },
        ],
      },
      {
        title: "Diagnostics",
        items: [
          { label: "Self Health Check", to: "/administration/monitoring" },
          { label: "Cache", status: "coming-soon" },
          { label: "Feature Flags", status: "coming-soon" },
        ],
      },
    ],
  },
  {
    slug: "feature-manager",
    emoji: "🧩",
    title: "Feature Manager",
    tagline: "Enable, disable or gate modules across the enterprise.",
    groups: [
      {
        title: "Certified Modules",
        items: [
          { label: "Accounting", status: "available" },
          { label: "Reporting", status: "available" },
          { label: "Treasury", status: "available" },
          { label: "Inventory", status: "available" },
          { label: "Sales", status: "available" },
          { label: "Purchase", status: "available" },
          { label: "Analytics", status: "available" },
        ],
      },
      {
        title: "Future Modules",
        items: [
          { label: "CRM", status: "coming-soon" },
          { label: "POS", status: "coming-soon" },
          { label: "HR", status: "coming-soon" },
          { label: "Payroll", status: "coming-soon" },
          { label: "Manufacturing", status: "coming-soon" },
          { label: "Projects", status: "coming-soon" },
          { label: "Assets", status: "coming-soon" },
          { label: "AI Assistant", status: "coming-soon" },
          { label: "Document Management", status: "coming-soon" },
          { label: "Customer Portal", status: "coming-soon" },
          { label: "Supplier Portal", status: "coming-soon" },
          { label: "E-Commerce", status: "coming-soon" },
        ],
      },
    ],
  },
  {
    slug: "plugin-manager",
    emoji: "🧩",
    title: "Plugin Manager",
    tagline: "Prepared architecture for enterprise plugins and marketplace.",
    groups: [
      {
        title: "Installed Plugins",
        items: [
          { label: "No plugins installed", status: "read-only" },
        ],
      },
      {
        title: "Capabilities",
        items: [
          { label: "Enable / Disable Plugin", status: "coming-soon" },
          { label: "Plugin Dependencies", status: "coming-soon" },
          { label: "Plugin Health", status: "coming-soon" },
          { label: "Marketplace", status: "coming-soon" },
        ],
      },
    ],
  },
  {
    slug: "backup",
    emoji: "💾",
    title: "Backup & Recovery Center",
    tagline: "Enterprise backup, restore and disaster-recovery — local snapshots today, cloud targets ready to connect.",
    groups: [
      {
        title: "Backup",
        items: [
          { label: "Open Backup & Recovery Center", to: "/administration/backup" },
          { label: "Create backup now", to: "/administration/backup" },
          { label: "Automatic schedule", to: "/administration/backup" },
          { label: "Retention policy", to: "/administration/backup" },
          { label: "Download backup bundle", to: "/administration/backup" },
        ],
      },
      {
        title: "Restore & disaster recovery",
        items: [
          { label: "Restore latest / selected backup", to: "/administration/backup" },
          { label: "Preview before restore", to: "/administration/backup" },
          { label: "Health check", to: "/administration/backup" },
          { label: "Rebuild index", to: "/administration/backup" },
          { label: "Repair local storage", to: "/administration/backup" },
          { label: "Emergency export", to: "/administration/backup" },
        ],
      },
      {
        title: "Import / Export",
        items: [
          { label: "Export Settings", status: "coming-soon" },
          { label: "Import Settings", status: "coming-soon" },
          { label: "Export Roles", status: "coming-soon" },
          { label: "Import Roles", status: "coming-soon" },
          { label: "Export Permissions", status: "coming-soon" },
          { label: "Import Permissions", status: "coming-soon" },
        ],
      },
    ],
  },
  {
    slug: "audit",
    emoji: "📜",
    title: "Audit Center",
    tagline: "Immutable trail of administrative and business-critical events.",
    groups: [
      {
        title: "Tracked Events",
        items: [
          { label: "User Creation / Deletion", status: "coming-soon" },
          { label: "Role Assignment", status: "coming-soon" },
          { label: "Permission Changes", status: "coming-soon" },
          { label: "Settings Changes", status: "coming-soon" },
          { label: "Feature / Plugin Changes", status: "coming-soon" },
          { label: "Login (Success / Failure)", status: "coming-soon" },
          { label: "Critical Events", status: "coming-soon" },
        ],
      },
      {
        title: "Tools",
        items: [
          { label: "Export Audit Logs", status: "coming-soon" },
          { label: "Search History", status: "coming-soon" },
        ],
      },
    ],
  },
  {
    slug: "documentation",
    emoji: "📖",
    title: "Documentation",
    tagline: "Product guides, architecture reference and admin playbooks.",
    groups: [
      {
        title: "Guides",
        items: [
          { label: "Administration User Guide", status: "read-only" },
          { label: "Design System", status: "read-only" },
          { label: "UI Style Guide", status: "read-only" },
          { label: "Brand Guidelines", status: "read-only" },
        ],
      },
    ],
  },
  {
    slug: "offline",
    emoji: "📴",
    title: "Offline Settings",
    tagline: "Local storage, cache management, connectivity status and offline-first preferences.",
    groups: [
      {
        title: "Offline Mode",
        items: [
          { label: "Enable Offline Mode", to: "/administration/offline" },
          { label: "Automatic Synchronization", to: "/administration/offline" },
          { label: "Offline Data Retention", to: "/administration/offline" },
          { label: "Local Encryption (preview)", to: "/administration/offline" },
        ],
      },
      {
        title: "Local Storage",
        items: [
          { label: "Local Storage Status", to: "/administration/offline" },
          { label: "Cache Management", to: "/administration/offline" },
          { label: "Storage Usage", to: "/administration/offline" },
          { label: "Last Sync Information", to: "/administration/offline" },
        ],
      },
    ],
  },
  {
    slug: "offline-queue",
    emoji: "📥",
    title: "Offline Transaction Queue",
    tagline: "Business transactions captured locally and queued for synchronization.",
    groups: [
      {
        title: "Queue",
        items: [
          { label: "View queue", to: "/administration/offline-queue" },
          { label: "New offline transaction", to: "/administration/offline-queue/new" },
        ],
      },
      {
        title: "Supported transactions",
        items: [
          { label: "Sales Invoice (offline)", to: "/administration/offline-queue/new" },
          { label: "Purchase Invoice (offline)", to: "/administration/offline-queue/new" },
          { label: "Customer / Supplier Payment", to: "/administration/offline-queue/new" },
          { label: "Cash Receipt", to: "/administration/offline-queue/new" },
          { label: "Stock Movement / Transfer / Adjustment", to: "/administration/offline-queue/new" },
          { label: "Customer / Supplier upsert", to: "/administration/offline-queue/new" },
        ],
      },
    ],
  },
  {
    slug: "sync",
    emoji: "🔁",
    title: "Synchronization Center",
    tagline: "Enterprise sync engine — pending items, retries, delta sync, history and controls.",
    groups: [
      {
        title: "Engine",
        items: [
          { label: "Open Synchronization Center", to: "/administration/sync" },
          { label: "Manual sync", to: "/administration/sync" },
          { label: "Automatic sync", to: "/administration/sync" },
          { label: "Pause / Resume / Cancel", to: "/administration/sync" },
          { label: "Retry failed", to: "/administration/sync" },
        ],
      },
      {
        title: "History & Diagnostics",
        items: [
          { label: "Sync history log", to: "/administration/sync" },
          { label: "Pending, failed & conflict counts", to: "/administration/sync" },
          { label: "Last sync time", to: "/administration/sync" },
        ],
      },
    ],
  },
  {
    slug: "conflicts",
    emoji: "⚖️",
    title: "Conflict Resolution Center",
    tagline: "Detect and resolve multi-user / multi-device conflicts safely — with strict rules for financial data.",
    groups: [
      {
        title: "Review",
        items: [
          { label: "Open Conflict Center", to: "/administration/conflicts" },
          { label: "Compare local vs server versions", to: "/administration/conflicts" },
          { label: "Financial data protection", to: "/administration/conflicts" },
        ],
      },
      {
        title: "Resolution options",
        items: [
          { label: "Keep local version", to: "/administration/conflicts" },
          { label: "Keep server version", to: "/administration/conflicts" },
          { label: "Merge non-conflicting fields", to: "/administration/conflicts" },
          { label: "Manual review", to: "/administration/conflicts" },
          { label: "Administrator decision", to: "/administration/conflicts" },
        ],
      },
    ],
  },
  {
    slug: "authentication",
    emoji: "🔐",
    title: "Authentication Settings",
    tagline:
      "Enterprise authentication foundation — mobile OTP, providers, sessions and identity methods.",
    groups: [
      {
        title: "Foundation",
        items: [
          { label: "Open Authentication Settings", to: "/administration/authentication" },
          { label: "Sign-in methods", to: "/administration/authentication" },
          { label: "OTP policy", to: "/administration/authentication" },
          { label: "Session security", to: "/administration/authentication" },
          { label: "Verification providers", to: "/administration/authentication" },
          { label: "Mobile verification sandbox", to: "/administration/authentication" },
        ],
      },
      {
        title: "Multi-country readiness",
        items: [
          { label: "Afghanistan (+93)", to: "/administration/authentication" },
          { label: "Pakistan (+92)", to: "/administration/authentication" },
          { label: "India (+91)", to: "/administration/authentication" },
          { label: "United Arab Emirates (+971)", to: "/administration/authentication" },
        ],
      },
    ],
  },
  {
    slug: "devices",
    emoji: "📱",
    title: "Trusted Devices",
    tagline: "Registered devices, login history, trust management and revocation.",
    groups: [
      {
        title: "Devices",
        items: [
          { label: "Open Trusted Devices", to: "/administration/devices" },
          { label: "Trust / untrust device", to: "/administration/devices" },
          { label: "Revoke device", to: "/administration/devices" },
          { label: "Rename device", to: "/administration/devices" },
        ],
      },
      {
        title: "Audit",
        items: [
          { label: "Login & security history", to: "/administration/devices" },
        ],
      },
    ],
  },
  {
    slug: "file-storage",
    emoji: "🗂️",
    title: "File Storage Settings",
    tagline:
      "Offline-first document store — attachments, product images and receipts held locally and queued for upload.",
    groups: [
      {
        title: "Storage",
        items: [
          { label: "Open File Storage Settings", to: "/administration/files" },
          { label: "Storage used", to: "/administration/files" },
          { label: "Available space", to: "/administration/files" },
          { label: "Clear temporary files", to: "/administration/files" },
          { label: "Manage cached files", to: "/administration/files" },
          { label: "File retention policy", to: "/administration/files" },
        ],
      },
      {
        title: "Supported attachments",
        items: [
          { label: "Product Images", to: "/administration/files" },
          { label: "Customer Documents", to: "/administration/files" },
          { label: "Supplier Documents", to: "/administration/files" },
          { label: "Sales Invoice Attachments", to: "/administration/files" },
          { label: "Purchase Invoice Attachments", to: "/administration/files" },
          { label: "Payment Receipts", to: "/administration/files" },
          { label: "Expense Documents", to: "/administration/files" },
          { label: "Inventory Documents", to: "/administration/files" },
          { label: "Company Documents", to: "/administration/files" },
        ],
      },
    ],
  },
  {
    slug: "license",
    emoji: "🔑",
    title: "License Management",
    tagline:
      "Enterprise license framework — cloud, offline, enterprise and self-hosted plans with grace periods, installation tracking and audit.",
    groups: [
      {
        title: "License",
        items: [
          { label: "Open License Management", to: "/administration/license" },
          { label: "Current license & status", to: "/administration/license" },
          { label: "Activate license", to: "/administration/license" },
          { label: "Deactivate license", to: "/administration/license" },
          { label: "Change plan", to: "/administration/license" },
          { label: "Review expiration & grace", to: "/administration/license" },
        ],
      },
      {
        title: "Plans",
        items: [
          { label: "Cloud License", to: "/administration/license" },
          { label: "Offline License", to: "/administration/license" },
          { label: "Enterprise License", to: "/administration/license" },
          { label: "Self-hosted License", to: "/administration/license" },
          { label: "Trial License", to: "/administration/license" },
        ],
      },
      {
        title: "Entitlements & installations",
        items: [
          { label: "Module entitlements", to: "/administration/license" },
          { label: "Enterprise add-ons", to: "/administration/license" },
          { label: "Installations & devices", to: "/administration/license" },
          { label: "License audit log", to: "/administration/license" },
        ],
      },
    ],
  },
  {
    slug: "control-center",
    emoji: "🛰️",
    title: "Enterprise Control Center",
    tagline:
      "Unified operations dashboard — system health, sync, backup, offline, security, license and device visibility.",
    groups: [
      {
        title: "Dashboards",
        items: [
          { label: "Open Enterprise Control Center", to: "/administration/control-center" },
          { label: "System Overview", to: "/administration/control-center" },
          { label: "Operational Alerts", to: "/administration/control-center" },
          { label: "Role Permissions", to: "/administration/control-center" },
          { label: "Unified Search", to: "/administration/control-center" },
        ],
      },
      {
        title: "Deep-links",
        items: [
          { label: "Offline Status", to: "/administration/offline" },
          { label: "Synchronization", to: "/administration/sync" },
          { label: "Backup & Recovery", to: "/administration/backup" },
          { label: "File Storage", to: "/administration/files" },
          { label: "Authentication", to: "/administration/authentication" },
          { label: "Devices", to: "/administration/devices" },
          { label: "License Management", to: "/administration/license" },
          { label: "Conflicts", to: "/administration/conflicts" },
        ],
      },
    ],
  },
  {
    slug: "about",
    emoji: "ℹ️",
    title: "About eKhata",
    tagline: "Product identity, version and licensing information.",
    groups: [
      {
        title: "Product",
        items: [
          { label: "eKhata ERP", status: "read-only" },
          { label: "Version 1.9.3 — Enterprise UI Polish & Visual Excellence", status: "read-only" },
          { label: "Version 1.9.3 — Enterprise End-to-End Regression Testing", status: "read-only" },
          { label: "Version 1.9.2 — Enterprise Navigation Status Badges", status: "read-only" },
          { label: "Version 1.9.2 — Enterprise Navigation Experience Enhancement", status: "read-only" },
          { label: "Version 1.9.1 — Customer & Supplier Management Enhancement", status: "read-only" },

          { label: "Version 1.9.0 — Offline-First Enterprise Certified Edition", status: "read-only" },
          { label: "Version 1.8.9 — Enterprise Administration Center", status: "read-only" },

          { label: "Core Platform v1.0.0 (Certified)", status: "read-only" },
        ],
      },
    ],
  },
];

export function findAdminSection(slug: string): AdminSection | undefined {
  return ADMIN_SECTIONS.find((s) => s.slug === slug);
}
