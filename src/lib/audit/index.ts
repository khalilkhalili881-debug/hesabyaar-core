export * from "./types";
export {
  listEvents,
  useAuditEvents,
  appendEvent,
  filterEvents,
  queueOffline,
  flushOfflineQueue,
  recordAccess,
  listAccess,
  clearLog,
  verifyChain,
  hashEvent,
} from "./store";
export { capture, type CaptureInput } from "./capture";
export { seedAuditIfNeeded } from "./seed";

import type { AuditEvent } from "./types";

export function toCSV(items: AuditEvent[]): string {
  const header = [
    "id","timestamp","user","role","company","branch","module","action","status","severity","description","documentId","documentType",
  ];
  const esc = (v: unknown) => {
    if (v === null || v === undefined) return "";
    const s = String(v).replace(/"/g, '""');
    return /[",\n]/.test(s) ? `"${s}"` : s;
  };
  const rows = items.map((e) => [
    e.id,
    new Date(e.timestamp).toISOString(),
    e.user,
    e.role ?? "",
    e.companyId ?? "",
    e.branchId ?? "",
    e.module,
    e.action,
    e.status,
    e.severity,
    e.description,
    e.documentId ?? "",
    e.documentType ?? "",
  ].map(esc).join(","));
  return [header.join(","), ...rows].join("\n");
}

export function downloadCSV(items: AuditEvent[], filename = "audit-log.csv") {
  if (typeof document === "undefined") return;
  const blob = new Blob([toCSV(items)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
