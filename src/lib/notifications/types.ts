/**
 * Notification Center — Types (v1.9.4)
 * Additive, presentation-only. No changes to certified server/schema.
 */

export type NotifPriority = "critical" | "high" | "medium" | "low";

export type NotifCategory =
  | "system"
  | "security"
  | "approval"
  | "accounting"
  | "inventory"
  | "sales"
  | "purchase"
  | "payment"
  | "backup"
  | "sync"
  | "conflict"
  | "license"
  | "authentication"
  | "monitoring"
  | "reminder"
  | "announcement";

export type NotifRole =
  | "owner"
  | "sysadmin"
  | "admin"
  | "manager"
  | "accountant"
  | "sales"
  | "purchase"
  | "inventory"
  | "cashier"
  | "auditor";

export type NotifStatus = "unread" | "read" | "archived";

export interface NotifAction {
  id: string;
  label: string;
  kind?: "primary" | "secondary" | "destructive";
  /** Route to navigate to when tapped. */
  to?: string;
  /** Client-side intent — components can wire handlers if needed. */
  intent?: "open" | "approve" | "reject" | "retry" | "dismiss" | "mark-read" | "archive";
}

export interface Notification {
  id: string;
  title: string;
  message?: string;
  category: NotifCategory;
  priority: NotifPriority;
  status: NotifStatus;
  createdAt: number;
  readAt?: number;
  archivedAt?: number;
  /** Company scope. `null` = global (all companies). */
  companyId: string | null;
  /** Branch scope. `null` = all branches within company. */
  branchId: string | null;
  /** Role scope. Empty = visible to all authenticated users. */
  audienceRoles: NotifRole[];
  actions?: NotifAction[];
  /** Optional deep link when the whole card is tapped. */
  to?: string;
  /** Reference into a source module — for audit trail. */
  source?: string;
  /** Free-form data payload (e.g. attachments). */
  attachments?: { name: string; size?: number; url?: string }[];
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  priority: NotifPriority;
  audienceRoles: NotifRole[];
  companyId: string | null;
  branchId: string | null;
  startAt: number;
  endAt: number | null;
  publishedAt: number;
  publishedBy?: string;
}

export interface NotifPreferences {
  mutedCategories: NotifCategory[];
  desktop: boolean;
  email: boolean;
  sms: boolean;
  push: boolean;
}
