/**
 * Seed sample notifications for first-run experience. Idempotent — only
 * seeds when the store is empty.
 */
import { pushNotification } from "./store";
import type { NotifCategory, NotifPriority, NotifRole } from "./types";

const SEED_KEY = "hy.notif.seeded.v1";

interface SeedInput {
  title: string;
  message?: string;
  category: NotifCategory;
  priority: NotifPriority;
  to?: string;
  audienceRoles?: NotifRole[];
}

const SEEDS: SeedInput[] = [
  {
    title: "Welcome to the Notification Center",
    message: "System, security, and business events land here. Adjust categories from Preferences.",
    category: "system",
    priority: "low",
    to: "/administration/notifications",
  },
  {
    title: "Backup ready",
    message: "Automatic snapshot completed. Review from the Backup & Recovery Center.",
    category: "backup",
    priority: "low",
    to: "/administration/backup",
    audienceRoles: ["owner", "sysadmin", "admin"],
  },
  {
    title: "Low stock reminder",
    message: "Items are approaching reorder level. Review inventory alerts.",
    category: "inventory",
    priority: "medium",
    to: "/inventory/alerts",
    audienceRoles: ["inventory", "manager", "owner", "admin"],
  },
  {
    title: "Approval pending",
    message: "One document is waiting for your approval.",
    category: "approval",
    priority: "high",
    to: "/pricing/approvals",
    audienceRoles: ["owner", "admin", "manager"],
  },
];

export function seedNotificationsOnce() {
  if (typeof localStorage === "undefined") return;
  if (localStorage.getItem(SEED_KEY)) return;
  for (const s of SEEDS) {
    pushNotification({
      title: s.title,
      message: s.message,
      category: s.category,
      priority: s.priority,
      to: s.to,
      companyId: null,
      branchId: null,
      audienceRoles: s.audienceRoles ?? [],
      actions: s.to
        ? [{ id: "open", label: "Open", intent: "open", to: s.to, kind: "primary" }]
        : undefined,
    });
  }
  localStorage.setItem(SEED_KEY, "1");
}
