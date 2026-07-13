/**
 * Enterprise Alert Derivation (v1.9.4)
 * ------------------------------------------------------------------
 * Turns the live EnterpriseStatus snapshot into a normalized alert list
 * for the Monitoring center. Additive; does not persist state.
 */
import type { EnterpriseStatus } from "@/lib/status/enterprise-status";

export type AlertSeverity = "info" | "warning" | "critical";

export interface MonitoringAlert {
  id: string;
  severity: AlertSeverity;
  title: string;
  detail: string;
  category: string;
  href?: string;
}

export function deriveAlerts(status: EnterpriseStatus): MonitoringAlert[] {
  const alerts: MonitoringAlert[] = [];

  if (!status.online) {
    alerts.push({
      id: "offline",
      severity: "warning",
      title: "Working offline",
      detail: "Changes are being queued locally and will sync when back online.",
      category: "Network",
      href: "/administration/offline",
    });
  }

  if (status.failedSync > 0) {
    alerts.push({
      id: "sync-failed",
      severity: "critical",
      title: `Sync failure (${status.failedSync})`,
      detail: `${status.failedSync} transaction(s) failed to sync. Review and retry from the sync center.`,
      category: "Sync",
      href: "/administration/sync",
    });
  }

  if (status.pendingSync > 20) {
    alerts.push({
      id: "sync-queue",
      severity: "warning",
      title: "Offline queue growing",
      detail: `${status.pendingSync} transactions are pending sync.`,
      category: "Sync",
      href: "/administration/sync",
    });
  }

  if (status.conflicts > 0) {
    alerts.push({
      id: "conflicts",
      severity: "warning",
      title: `Unresolved conflicts (${status.conflicts})`,
      detail: "Resolve conflicts to keep local and server data in sync.",
      category: "Sync",
      href: "/administration/conflicts",
    });
  }

  if (status.backup.tone === "critical") {
    alerts.push({
      id: "backup-overdue",
      severity: "critical",
      title: "Backup overdue",
      detail: status.backup.lastAt
        ? `Last backup ${new Date(status.backup.lastAt).toLocaleString()}. Run a new backup now.`
        : "No backups exist on this device. Create one immediately.",
      category: "Backup",
      href: "/administration/backup",
    });
  } else if (status.backup.tone === "warning") {
    alerts.push({
      id: "backup-due",
      severity: "warning",
      title: "Backup due soon",
      detail: "The next scheduled backup is due within 24 hours.",
      category: "Backup",
      href: "/administration/backup",
    });
  }

  if (status.license.status === "grace") {
    alerts.push({
      id: "license-grace",
      severity: "warning",
      title: "License in grace period",
      detail: `Renew soon — ${status.license.daysUntilExpiry} day(s) remaining.`,
      category: "License",
      href: "/administration/license",
    });
  }
  if (status.license.status === "expired" || status.license.status === "invalid") {
    alerts.push({
      id: "license-expired",
      severity: "critical",
      title: "License expired",
      detail: "Some enterprise capabilities may be restricted until renewal.",
      category: "License",
      href: "/administration/license",
    });
  }
  if (status.license.status === "active" && status.license.daysUntilExpiry <= 14) {
    alerts.push({
      id: "license-expiring",
      severity: "warning",
      title: "License expiring soon",
      detail: `${status.license.daysUntilExpiry} day(s) until expiry.`,
      category: "License",
      href: "/administration/license",
    });
  }

  if (status.unreadAlerts > 0) {
    alerts.push({
      id: "business-alerts",
      severity: "info",
      title: `${status.unreadAlerts} open business alert(s)`,
      detail: "Review open alerts in the reports center.",
      category: "Reports",
      href: "/reports/alerts",
    });
  }

  return alerts;
}
