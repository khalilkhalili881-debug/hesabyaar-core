/**
 * Notification Audit Trail (v1.9.4)
 * Ring buffer of notification lifecycle events. Local-only.
 */
export type AuditKind = "sent" | "read" | "dismissed" | "archived" | "announced";

export interface AuditEntry {
  id: string;
  kind: AuditKind;
  at: number;
  notificationId?: string;
  announcementId?: string;
  title?: string;
  category?: string;
  priority?: string;
}

const KEY = "hy.notif.audit.v1";
const MAX = 500;

export function recordAudit(entry: Omit<AuditEntry, "id" | "at">) {
  if (typeof localStorage === "undefined") return;
  try {
    const arr: AuditEntry[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    arr.unshift({
      ...entry,
      id: `a_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36)}`,
      at: Date.now(),
    });
    if (arr.length > MAX) arr.length = MAX;
    localStorage.setItem(KEY, JSON.stringify(arr));
  } catch {
    /* noop */
  }
}

export function listAudit(): AuditEntry[] {
  if (typeof localStorage === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function clearAudit() {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem(KEY);
}
